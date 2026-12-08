// Voz y música comparten el mismo reloj incluso entre frases.
window.WellnessEspejo = (() => {
  let abierto=false;
  let ctx, entradas, salidaFinal, nodo, listo, vozActiva, solicitud = 0;
  const notas=[];
  const fuentes = new WeakMap(), frases = new WeakMap(), consultas = new Map();
  function bytes(texto) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(texto);
    const binario=atob(texto), salida=new Uint8Array(binario.length);
    for(let i=0;i<binario.length;i++)salida[i]=binario.charCodeAt(i);
    return salida;
  }
  function contexto() {
    if (!ctx) {
      const previo = typeof AudioContext.prototype.setSinkId === "function"; ctx = new AudioContext({sampleRate:48000,latencyHint:.2,...(previo?{sinkId:{type:"none"}}:{})});
      entradas = {voz: ctx.createGain(), musica: ctx.createGain()};
      if(document.body.dataset.area==="instrumentos")
        for(let i=0;i<20;i++)notas.push({entrada:ctx.createGain(),gesto:null});
    }
    return ctx;
  }
  function actualizarFrase(medio) {
    if (!nodo || medio !== vozActiva) return;
    nodo.port.postMessage({tipo: "frase", activa: !medio.paused && !medio.ended && medio.readyState >= 2,
      id: frases.get(medio), t0: ctx.currentTime, offset: medio.currentTime, rate: medio.playbackRate});
  }
  function mostrarError(error) {
    console.error("Audio de la práctica", error);
    let aviso = document.getElementById("error-audio-espejo");
    if (!aviso) {
      aviso = document.createElement("p");
      aviso.id = "error-audio-espejo";
      aviso.setAttribute("role", "alert");
      document.body.prepend(aviso);
    }
    aviso.textContent = "No se pudo iniciar el audio 8D. Vuelve a abrir la práctica.";
  }
  function preparar() {
    const c = contexto();
    if (abierto && c.state === "suspended") c.resume().catch(mostrarError);
    if (!listo) listo = (async () => {
      await c.suspend();
      const datos = window.datosEspejoOrbital;
      const [modulo] = await Promise.all([WebAssembly.compile(bytes(datos.wasm)),
        c.audioWorklet.addModule(new URL("espejo-procesador.js", document.baseURI))]);
      nodo = new AudioWorkletNode(c, "wellness-espejo-orbital", {
        numberOfInputs: 2+notas.length, numberOfOutputs: 1, outputChannelCount: [2],
        channelCount: 2, channelCountMode: "explicit",
        processorOptions: {modulo, hrir: bytes(datos.hrir), alturas: datos.alturas, notas:notas.length}
      });
      const calentado = new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error("Orbital no confirmó el inicio de audio")),15000);nodo.onprocessorerror=()=>{clearTimeout(timer);const error=new Error("Orbital 8D");mostrarError(error);reject(error)};nodo.port.onmessage=({data})=>{if(data.tipo==="preparado"){clearTimeout(timer);resolve()}else consultas.get(data.consulta)?.(data.estado)};});
      if(gestoPendiente)nodo.port.postMessage({tipo:"gestoInstrumento",gesto:gestoPendiente});
      entradas.voz.connect(nodo, 0, 0);
      entradas.musica.connect(nodo, 0, 1);
      notas.forEach((nota,i)=>{
        nota.entrada.connect(nodo,0,2+i);
        if(nota.gesto)nodo.port.postMessage({tipo:"notaInstrumento",i,gesto:nota.gesto});
      });
      salidaFinal=c.createGain();salidaFinal.gain.value=0;nodo.connect(salidaFinal).connect(c.destination);
      await calentado;
      if(c.sinkId && typeof c.sinkId==="object" && c.sinkId.type==="none")await c.setSinkId(""); await c.resume();abierto=true;
      const inicio=c.currentTime;salidaFinal.gain.setValueAtTime(0,inicio);salidaFinal.gain.linearRampToValueAtTime(1,inicio+.32);
      if (vozActiva) actualizarFrase(vozActiva);
      return true;
    })().catch(error => { listo = null; mostrarError(error); return false; });
    return listo;
  }
  function destino(rol, contextoSolicitado) {
    const c = contexto();
    if (contextoSolicitado && contextoSolicitado !== c) throw Error("La práctica requiere un solo reloj de audio");
    if (!entradas[rol]) throw Error("Pista de práctica desconocida");
    preparar();
    return entradas[rol];
  }
  async function conectarMedio(medio, rol) {
    const entrada = destino(rol);
    if (!await preparar()) return false;
    let fuente = fuentes.get(medio);
    if (!fuente) {
      fuente = {nodo: ctx.createMediaElementSource(medio), envolvente: ctx.createGain()};
      fuente.envolvente.gain.value=0;fuente.nodo.connect(fuente.envolvente);
      medio.addEventListener("play",()=>{const g=fuente.envolvente.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(0,t);});
      medio.addEventListener("playing",()=>{
        if(fuente.parada){clearTimeout(fuente.parada);fuente.parada=null;}
        const voz=fuente.rol==="voz", yoga=voz && document.body.dataset.area==="yoga";
        const restante=(medio.duration-medio.currentTime)/medio.playbackRate;
        const disponible=Number.isFinite(restante)?Math.max(.001,restante):Infinity;
        const ataque=Math.min(yoga?.55:voz?.055:.24,disponible*.60);
        const t=ctx.currentTime,g=fuente.envolvente.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(0,t);
        if(yoga)g.linearRampToValueAtTime(.40,t+Math.min(.055,ataque*.25));
        g.linearRampToValueAtTime(1,t+ataque);
        if(Number.isFinite(disponible)){
          const salida=Math.min(.045,disponible*.20);
          g.setValueAtTime(1,t+disponible-salida);
          g.linearRampToValueAtTime(0,t+disponible);
        }
      });
      fuentes.set(medio, fuente);
      for (const evento of ["playing", "pause", "ended", "seeked", "ratechange", "waiting"])
        medio.addEventListener(evento, () => actualizarFrase(medio));
    }
    if (fuente.rol !== rol) {
      fuente.envolvente.disconnect();
      fuente.envolvente.connect(entrada);
      fuente.rol = rol;
    }
    return true;
  }
  function detener(medio) {
    const f=fuentes.get(medio);
    if(!f||f.rol!=="voz"||medio.paused){medio.pause();return;}
    const t=ctx.currentTime,g=f.envolvente.gain;
    g.cancelAndHoldAtTime(t);g.linearRampToValueAtTime(0,t+.06);
    clearTimeout(f.parada);f.parada=setTimeout(()=>{medio.pause();f.parada=null;},65);
  }
  function frase(id, medio) {
    vozActiva = medio;
    frases.set(medio, id);
    actualizarFrase(medio);
  }
  let gestoPendiente;
  function orientarInstrumento(gesto) {
    gestoPendiente=gesto;
    if(nodo)nodo.port.postMessage({tipo:"gestoInstrumento",gesto});
  }
  function reservarNota(gesto) {
    contexto();
    const i=notas.findIndex(nota=>!nota.gesto);
    if(i<0)return null;
    const nota=notas[i];
    nota.gesto=gesto;
    nodo?.port.postMessage({tipo:"notaInstrumento",i,gesto});
    return {entrada:nota.entrada,liberar(){
      if(nota.gesto!==gesto)return;
      nota.gesto=null;
      nodo?.port.postMessage({tipo:"notaInstrumento",i,gesto:null});
    }};
  }
  function estado() {
    if (!nodo) return Promise.resolve(null);
    const id = ++solicitud;
    return new Promise(resolve => {
      const fin = estado => { clearTimeout(timer); consultas.delete(id); resolve(estado); };
      const timer = setTimeout(() => fin(null), 2000);
      consultas.set(id, fin);
      nodo.port.postMessage({tipo: "estado", consulta: id});
    });
  }
  window.addEventListener("pagehide", () => { if (ctx) ctx.close().catch(() => {}); }, {once: true});
  function despedir() {
    if(!salidaFinal || !ctx || ctx.state!=="running")return false;
    const t=ctx.currentTime;
    salidaFinal.gain.cancelAndHoldAtTime(t);
    salidaFinal.gain.linearRampToValueAtTime(0,t+.16);
    const presentacion=ctx.getOutputTimestamp?.().contextTime;
    const cola=Math.max(ctx.baseLatency||0,(ctx.outputLatency||0),presentacion>0?t-presentacion:0);
    return Math.ceil((.16+Math.min(1,cola)+.08)*1000);
  }
  return {contexto, preparar, destino, conectarMedio, detener, frase, estado, despedir, orientarInstrumento,reservarNota};
})();
