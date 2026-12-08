// Voz y música comparten el mismo reloj incluso entre frases.
window.WellnessEspejo = (() => {
  let abierto=false;
  let ctx, entradas, salidaFinal, nodo, listo, vozActiva, solicitud = 0;
  const notas=[];
  const hilos=new Set(), margenRespirar=32;
  let saliendo=false;
  const fuentes = new WeakMap(), frases = new WeakMap(), consultas = new Map();
  function bytes(texto) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(texto);
    const binario=atob(texto), salida=new Uint8Array(binario.length);
    for(let i=0;i<binario.length;i++)salida[i]=binario.charCodeAt(i);
    return salida;
  }
  const niveles={voz:1,musica:1};
  function ajustarNivel(rol,valor) {
    if (!Object.hasOwn(niveles,rol)||!Number.isFinite(valor)) return;
    niveles[rol]=Math.min(1,Math.max(0,valor));
    if(entradas){
      const g=nodo?.parameters.get(rol)||entradas[rol].gain,t=ctx.currentTime;
      g.cancelAndHoldAtTime(t);
      g.linearRampToValueAtTime(niveles[rol],t+.08);
    }
  }
  function contexto() {
    if (!ctx) {
      const instrumentos=document.body.dataset.area==="instrumentos";
      ctx = new AudioContext({sampleRate:48000,latencyHint:instrumentos?.2:.08,renderSizeHint:instrumentos?128:512});
      entradas = {voz: ctx.createGain(), musica: ctx.createGain()};
      for(const rol of Object.keys(niveles)) entradas[rol].gain.value=niveles[rol];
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
  async function crearNodo(c,ajustes,paralelo){
    const modulo=paralelo?"respirar-puente.js":"espejo-procesador.js";
    await c.audioWorklet.addModule(new URL(modulo,document.baseURI));
    if(saliendo)throw new Error("La práctica terminó");
    const nuevo=new AudioWorkletNode(c,paralelo?"orbital-respirar-paralelo":"wellness-espejo-orbital",ajustes);
    const iniciados=[];
    try{
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>fallar(new Error("Orbital no confirmó el inicio de audio")),paralelo?7000:15000);
        const fallar=error=>{clearTimeout(timer);reject(error)};
        nuevo.onprocessorerror=()=>fallar(new Error("Procesador de Orbital"));
        nuevo.port.onmessage=({data})=>{
          if(data.tipo==="preparado"){clearTimeout(timer);resolve()}
          else consultas.get(data.consulta)?.(data.estado);
        };
        if(paralelo){
          const puertos=[];
          for(let rol=0;rol<2;rol++){
            const hilo=new Worker(new URL("respirar-hilo.js",document.baseURI),{type:"module"});
            hilos.add(hilo);iniciados.push(hilo);
            hilo.onerror=e=>fallar(new Error(e.message||"Hilo de audio"));
            hilo.onmessage=({data})=>{if(data.error)fallar(new Error(data.error))};
            const {port1,port2}=new MessageChannel();
            hilo.postMessage({rol,puerto:port1,opciones:ajustes.processorOptions,origen:c.currentTime},[port1]);puertos.push(port2);
          }
          nuevo.port.postMessage({tipo:"enlace",puertos},puertos);
        }
      });
      nuevo.onprocessorerror=()=>mostrarError(new Error("Procesador de Orbital"));
      iniciados.forEach(h=>{h.onerror=mostrarError});
      return nuevo;
    }catch(error){
      iniciados.forEach(h=>{h.terminate();hilos.delete(h)});nuevo.port.close();nuevo.disconnect();throw error;
    }
  }
  function preparar() {
    const c = contexto();
    if (abierto && c.state === "suspended") c.resume().catch(mostrarError);
    if (!listo) listo = (async () => {
      await c.suspend();
      const datos = window.datosEspejoOrbital;
      const modulo=await WebAssembly.compile(bytes(datos.wasm));
      const ajustes={numberOfInputs:2+notas.length,numberOfOutputs:1,outputChannelCount:[2],
        channelCount:2,channelCountMode:"explicit",
        processorOptions:{modulo,hrir:bytes(datos.hrir),alturas:datos.alturas,notas:notas.length,margenRespirar}};
      if(document.body.dataset.area==="respiracion"){
        try{nodo=await crearNodo(c,ajustes,true)}catch(error){
          if(saliendo)throw error;
          console.warn("Respirar usará el procesamiento directo de Orbital",error);
        }
      }
      if(!nodo)nodo=await crearNodo(c,ajustes,false);
      if(saliendo)throw new Error("La práctica terminó");
      if(nodo.parameters.has("voz"))for(const rol of Object.keys(niveles)){
        entradas[rol].gain.value=1;nodo.parameters.get(rol).value=niveles[rol];
      }
      if(gestoPendiente)nodo.port.postMessage({tipo:"gestoInstrumento",gesto:gestoPendiente});
      entradas.voz.connect(nodo, 0, 0);
      entradas.musica.connect(nodo, 0, 1);
      notas.forEach((nota,i)=>{
        nota.entrada.connect(nodo,0,2+i);
        if(nota.gesto)nodo.port.postMessage({tipo:"notaInstrumento",i,gesto:nota.gesto});
      });
      salidaFinal=c.createGain();salidaFinal.gain.value=0;nodo.connect(salidaFinal).connect(c.destination);
      await c.resume();abierto=true;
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
      fuente = {nodo: ctx.createMediaElementSource(medio), envolvente: ctx.createGain(), generacion:0, pausar:medio.pause.bind(medio)};
      const reproducir=medio.play.bind(medio);
      medio.play=function(){
        const pendiente=!!fuente.parada;
        cancelarParada(fuente);
        if(pendiente&&!medio.paused){const t=ctx.currentTime,g=fuente.envolvente.gain;g.cancelAndHoldAtTime(t);g.linearRampToValueAtTime(1,t+(fuente.rol==="voz"?.055:.24));}
        return reproducir();
      };
      fuente.envolvente.gain.value=0;fuente.nodo.connect(fuente.envolvente);
      medio.addEventListener("play",()=>{const g=fuente.envolvente.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(0,t);});
      medio.addEventListener("playing",()=>{
        if(fuente.parada)return;
        const voz=fuente.rol==="voz", yoga=voz && document.body.dataset.area==="yoga";
        const restante=(medio.duration-medio.currentTime)/medio.playbackRate;
        const disponible=Number.isFinite(restante)?Math.max(.001,restante):Infinity;
        const ataque=Math.min(yoga?.55:voz?.24:.35,disponible*.60);
        const t=ctx.currentTime,g=fuente.envolvente.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(0,t);
        if(yoga)g.linearRampToValueAtTime(.40,t+Math.min(.055,ataque*.25));
        g.linearRampToValueAtTime(1,t+ataque);
        if(Number.isFinite(disponible)&&!medio.loop){
          const salida=Math.min(voz?.16:.35,disponible*.20);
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
  function cancelarParada(f) {
    ++f.generacion;
    if(f.parada){clearTimeout(f.parada);f.parada=null;}
    if(f.finParada){f.finParada(false);f.finParada=null;}
  }
  function detener(medio) {
    if(!medio)return Promise.resolve(true);
    const f=fuentes.get(medio);
    if(!f){medio.pause();return Promise.resolve(true);}
    if(f.parada)return f.promesaParada;
    if(medio.paused){f.pausar();return Promise.resolve(true);}
    const turno=++f.generacion,t=ctx.currentTime,g=f.envolvente.gain;
    const duracion=f.rol==="voz"?.18:.40;
    g.cancelAndHoldAtTime(t);g.linearRampToValueAtTime(0,t+duracion);
    f.promesaParada=new Promise(resolve=>f.finParada=resolve);
    f.parada=setTimeout(()=>{
      if(turno!==f.generacion)return;
      f.parada=null;f.pausar();f.finParada?.(true);f.finParada=null;
    },Math.ceil(duracion*1000)+30);
    return f.promesaParada;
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
  window.addEventListener("pagehide", () => { saliendo=true;for(const h of hilos)h.terminate();hilos.clear();if (ctx) ctx.close().catch(() => {}); }, {once: true});
  function retardoGuiaMs(){
    if(!nodo?.parameters.has("voz"))return 0;
    const bloque=ctx.renderQuantumSize||512;
    const cola=margenRespirar;
    return Math.round(1000*(cola*bloque/ctx.sampleRate+(ctx.outputLatency||0)));
  }
  function despedir() {
    if(!salidaFinal || !ctx || ctx.state!=="running")return false;
    const t=ctx.currentTime;
    salidaFinal.gain.cancelAndHoldAtTime(t);
    salidaFinal.gain.linearRampToValueAtTime(0,t+.16);
    const presentacion=ctx.getOutputTimestamp?.().contextTime;
    const cola=Math.max(ctx.baseLatency||0,(ctx.outputLatency||0),presentacion>0?t-presentacion:0);
    return Math.ceil((.16+Math.min(1,cola)+.08)*1000);
  }
  return {contexto, preparar, destino, ajustarNivel, retardoGuiaMs, nivel:rol=>niveles[rol], conectarMedio, detener, frase, estado, despedir, orientarInstrumento,reservarNota};
})();
