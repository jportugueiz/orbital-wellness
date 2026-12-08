(() => {
  "use strict";

  // Reutiliza el marco que Sound Healing ya dibujó. Cada vista tiene sus propias fichas y rutas.
  function campoComun(contenedor, etiqueta) {
    const dial = document.getElementById("dial").cloneNode(true);
    dial.classList.add("zp-campo");
    dial.removeAttribute("id");
    dial.removeAttribute("aria-labelledby");
    dial.setAttribute("role", "group");
    dial.setAttribute("aria-label", etiqueta);
    dial.querySelector("title").textContent = etiqueta;
    const rutas = dial.querySelector("#routes"), puntos = dial.querySelector("#spots");
    for (const id of ["dialtitle", "engraving", "routes", "spots"]) dial.querySelector("#" + id).removeAttribute("id");
    rutas.style.removeProperty("display");
    rutas.replaceChildren();
    puntos.replaceChildren();
    for (const def of [...dial.querySelector("defs").children]) {
      const id = def.id;
      for (const nodo of dial.querySelectorAll("[clip-path],[fill]")) {
        for (const atributo of ["clip-path", "fill"]) {
          if (nodo.getAttribute(atributo) === "url(#" + id + ")") nodo.setAttribute(atributo, "url(#zona-" + id + ")");
        }
      }
      def.id = "zona-" + id;
    }
    contenedor.prepend(dial);
    return {dial, rutas, puntos};
  }

  let datosPendientes;
  function datosMotor() {
    if (!datosPendientes) datosPendientes = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "../prototipos/wellness_facil/assets/iah-extra/espejo-datos.js";
      script.onload = () => {
        const datos = window.datosEspejoOrbital;
        if (datos?.wasm && datos?.hrir) resolve(datos); else reject(Error("Faltan los datos del motor"));
      };
      script.onerror = () => reject(Error("No se encontró el motor de Orbital"));
      document.head.append(script);
    }).catch(error => {datosPendientes = null; throw error});
    return datosPendientes;
  }

  function motorEspacial(pistas, avisar, ataque=1.2) {
    let contexto, salida, obra, listo, cerrado = false, nivelPedido=0;
    const bytes = base64 => Uint8Array.from(atob(base64), t => t.charCodeAt(0));
    return {
      get contexto() {return contexto},
      async preparar() {
        if (cerrado) return false;
        if (listo) {const preparado=await listo;if(preparado && contexto.state==='suspended' && !cerrado)await contexto.resume();return preparado}
        if (!contexto) contexto = new AudioContext({sampleRate:48000, latencyHint:0.2});
        if (!listo) listo = (async () => {
          await contexto.suspend();
          const datos = await datosMotor();
          const [modulo] = await Promise.all([
            WebAssembly.compile(bytes(datos.wasm)),
            contexto.audioWorklet.addModule(new URL("estudio-procesador.js", document.baseURI))
          ]);
          if (cerrado) return false;
          obra = new AudioWorkletNode(contexto, "wellness-orbital-estudio", {
            numberOfInputs:pistas, numberOfOutputs:1, outputChannelCount:[2],
            channelCount:2, channelCountMode:"explicit",
            processorOptions:{modulo, hrir:bytes(datos.hrir), pistas}
          });
          const preparada=new Promise((resolver,rechazar)=>{
            const limite=setTimeout(()=>rechazar(Error("El motor no confirmó el arranque")),12000);
            obra.port.onmessage=({data})=>{if(data?.tipo==="preparado"){clearTimeout(limite);resolver()}};
            obra.onprocessorerror=()=>{clearTimeout(limite);rechazar(Error("El motor no pudo iniciar"))};
          });
          salida = contexto.createGain();
          salida.gain.value = 0;
          obra.connect(salida).connect(contexto.destination);
          await preparada;
          if(cerrado)return false;
          await contexto.resume();
          obra.onprocessorerror = () => {salida.disconnect(); avisar("El motor 8D dejó de responder. Vuelve a abrir esta vista.")};
          return true;
        })().catch(error => {listo = null; throw error});
        return listo;
      },
      conectar(nodo, pista) {nodo.connect(obra, 0, pista)},
      volumen(valor) {
        if (!salida || valor===nivelPedido) return;
        const t=contexto.currentTime, g=salida.gain;
        g.cancelAndHoldAtTime(t);
        if(nivelPedido===0 && valor>0)g.linearRampToValueAtTime(valor,t+ataque);
        else g.setTargetAtTime(valor,t,.035);
        nivelPedido=valor;
      },
      posiciones(puntos) {obra?.port.postMessage(puntos)},
      cerrar() {
        cerrado = true;
        if (!contexto || contexto.state === "closed") return;
        if (salida) {
          const t = contexto.currentTime;
          salida.gain.cancelAndHoldAtTime(t);
          salida.gain.linearRampToValueAtTime(0,t+.08);
        }
        setTimeout(()=>{obra?.disconnect();contexto.close().catch(()=>{});},180);
      }
    };
  }

  window.OrbitalBienestar = {campoComun, motorEspacial};
  window.mostrarZonaProducto = (zona, raiz) => {
    const cierres = [];
    const montar = zona === "estudio" ? montarEstudio : window.montarBanoProducto;
    montar(raiz, fn => cierres.push(fn));
    return () => { for (const cerrar of cierres.splice(0)) cerrar(); };
  };

  const colores = ["#8ce5d7","#f1c69e","#a9c6ff","#e5b3df","#d9e4a1","#f3a295"];
  const limite = colores.length;
  const centro = 280, alcance = 190;
  const radian = Math.PI / 180;
  const ajustar = (n,min,max) => Math.max(min, Math.min(max,n));

  function montarEstudio(raiz, alSalir) {
    raiz.innerHTML = '<div class="zp-layout estudio-layout">'
      + '<div class="zp-controles zp-inspector-pro estudio-biblioteca"><h1 class="bano-titulo">Tu estudio 8D</h1>'
      + '<fieldset><legend>Biblioteca</legend><div class="zp-botones" data-categorias></div>'
      + '<label data-grupo-sonidos>Familia<select data-grupo><option value="">Todas</option><option>Animales</option><option>Instrumentos</option><option>Fondos y ambientes</option></select></label><label>Subfamilia<select data-familia></select></label><div class="zp-botones" data-paisajes-rapidos aria-label="Subfamilias de paisajes"></div><label>Buscar<input data-buscar type="search" placeholder="Nombre del sonido"></label><div class="zp-agregar"><select data-biblioteca aria-label="Sonido de la biblioteca"></select>'
      + '<button type="button" class="choice" data-agregar>Agregar</button></div><button class="choice" type="button" data-probar>Escuchar muestra</button>'
      + '<label class="zp-importar estudio-importar"><span>Cargar mi audio</span>'
      + '<span class="choice">Elegir archivos</span><input type="file" data-archivo accept="audio/*,.wav,.mp3,.flac,.m4a,.ogg" multiple></label></fieldset>'
      + '<fieldset><legend>Pistas de la mezcla</legend><div class="zp-pistas" data-pistas></div></fieldset></div>'
      + '<div class="zp-monitor estudio-campo" data-campo>'
      + '<div class="estudio-transporte"><button type="button" class="primary" data-tocar>Reproducir mezcla</button>'
      + '<label>Nivel general <output data-master-out>45 %</output><input data-master type="range" min="0" max="100" value="45"></label></div>'
      + '<p class="zp-hint" data-aviso role="status">Elige un sonido o arrastra una ficha.</p></div>'
      + '<div class="zp-controles zp-inspector-pro estudio-inspector"><h2>Controles de pista</h2>'
      + '<button class="choice" data-banco-rutas>Banco de movimientos</button><button type="button" class="choice" data-ver-recorrido>Ver recorrido</button>'
      + '<p data-sin-pista hidden>Agrega una pista para editar su recorrido.</p>'
      + '<fieldset data-editar><legend data-nombre-pista>Recorrido de pista</legend>'
      + '<div class="zp-botones"><button type="button" class="choice" data-forma="quieto">Quieto</button><button type="button" class="choice" data-forma="orbita">Órbita</button>'
      + '<button type="button" class="choice" data-forma="ocho">Ocho</button><button type="button" class="choice" data-forma="dibujo">Dibujar</button></div>'
      + '<div class="zp-botones" data-trazo-acciones hidden><button type="button" class="choice" data-trazar aria-pressed="false">Trazar línea</button>'
      + '<button type="button" class="choice" data-ajustar aria-pressed="false">Editar puntos</button></div>'
      + '<label>Velocidad <output data-velocidad-out></output><input type="range" min="5" max="60" data-velocidad></label>'
      + '<label>Distancia <output data-distancia-out></output><input type="range" min="0.6" max="3.0" step="0.1" data-distancia></label>'
      + '<label>Altura <output data-altura-out></output><input type="range" min="-40" max="65" data-altura></label>'
      + '<label>Volumen de la pista <output data-vol-out></output><input type="range" min="0" max="100" data-vol></label></fieldset>'
      + '</div></div>';

    const get = n => raiz.querySelector("[data-" + n + "]");
    const {dial, rutas, puntos} = campoComun(get("campo"), "Campo de escucha del Estudio");
    const sale = mensaje => {get("aviso").textContent = mensaje};
    function mostrarCampoEnMovil() {
      if(matchMedia("(max-width:1000px)").matches)dial.scrollIntoView({block:"nearest"});
    }
    const engine = motorEspacial(limite, sale);
    const pistas = [];
    const intenciones = ["vol","altura","distancia","velocidad"];
    let categoria = "Sonidos", seleccion, modoDibujo = "", gesto;
    let activo = false, cargando = false, cerrado = false, frame, anterior = 0, ultimoEnvio = -Infinity;
    let escala = 1;

    const foto = pista => pista.foto ? "assets/" + pista.foto : "assets/tonos.webp";
    function ficha(pista) {
      const defs = dial.querySelector("defs");
      const id = "estudio-pista-" + pista.id, clip = svg(defs, "clipPath", {id});
      const recorte = svg(clip, "circle", {});
      const pieza = svg(puntos, "g", {class:"soundpoint",role:"button",tabindex:0,"aria-label":"Mover " + pista.nombre});
      const hit = svg(pieza, "circle", {"fill":"transparent", class:"hit"});
      const borde = svg(pieza, "circle", {stroke:pista.color,"stroke-width":2.6,fill:"#20373d"});
      const imagen = svg(pieza, "image", {href:foto(pista),"clip-path":"url(#" + id + ")","preserveAspectRatio":"xMidYMid slice"});
      const etiqueta = svg(pieza, "text", {class:"tag","text-anchor":"middle"}, pista.nombre);
      Object.assign(pista, {pieza, borde, imagen, etiqueta, hit, clip, recorte});
      pieza.addEventListener("keydown", e => {
        const delta = {ArrowRight:[10,0],ArrowLeft:[-10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
        if (!delta && ![" ","Enter"].includes(e.key)) return;
        e.preventDefault();
        elegir(pista);
        if (delta) moverFicha(pista, acotar(pista.actual.map((n,i) => n + delta[i])));
      });
    }
    function acotar([x,y]) {
      const norma = Math.hypot(x-centro,y-centro);
      const f = Math.min(1,alcance/(norma || 1));
      return [centro+(x-centro)*f,centro+(y-centro)*f];
    }
    let rutaSiguiente;
    function poseBanco(pista,u){
      const frames=pista.ruta.frames, n=ajustar(u,0,1)*(frames.length-1);
      const a=frames[Math.floor(n)], b=frames[Math.ceil(n)], peso=n-Math.floor(n);
      const v=i=>a[i]+(b[i]-a[i])*peso;
      return [v(0),ajustar(v(1)+pista.altura-(pista.alturaBaseRuta??0),-85,85),ajustar(v(2)*pista.distancia/(pista.distanciaBaseRuta??1.65),.6,3)];
    }
    function paso(pista,u) {
      if(pista.forma==="banco"){
        const [az,,r]=poseBanco(pista,u);
        return [centro+60*r*Math.sin(az*radian),centro-60*r*Math.cos(az*radian)];
      }
      const t = 2 * Math.PI * u, radio = 65 + pista.distancia * 34;
      if (pista.forma === "orbita") return [centro + radio * Math.sin(t),centro - radio * Math.cos(t)];
      if (pista.forma === "ocho") return [centro + radio * Math.sin(t),centro - radio * .67 * Math.sin(2*t)];
      if (pista.forma === "quieto" || pista.linea.length < 2) return pista.fija;
      const avance = (1 - Math.abs(1 - 2*u)) * pista.longitud;
      const i = pista.segmentos.findIndex(d => d >= avance);
      if (i < 1) return pista.linea[i === 0 ? 0 : pista.linea.length - 1];
      const t0 = pista.segmentos[i-1], t1 = pista.segmentos[i];
      const k = (avance-t0) / ((t1-t0) || 1);
      return pista.linea[i].map((p,j) => pista.linea[i-1][j] + (p-pista.linea[i-1][j])*k);
    }
    function memoriaLinea(pista) {
      pista.longitud = 0;
      pista.segmentos = pista.linea.map((p,i) => {
        if (i) pista.longitud += Math.hypot(p[0]-pista.linea[i-1][0],p[1]-pista.linea[i-1][1]);
        return pista.longitud;
      });
    }
    function ajustarFichas() {
      const ancho = dial.getBoundingClientRect().width;
      if (!ancho) return;
      escala = 560 / ancho;
      const r = Math.min(37, 25 * escala);
      for (const p of pistas) {
        for (const n of [p.borde,p.recorte]) n.setAttribute("r",r);
        p.hit.setAttribute("r",Math.max(r,26*escala));
        for (const a of ["x","y"]) p.imagen.setAttribute(a,-r+2);
        for (const a of ["width","height"]) p.imagen.setAttribute(a,2*r-4);
        p.etiqueta.setAttribute("y",r+14*escala);
        p.etiqueta.style.fontSize = 13 * escala + "px";
      }
      vista();
      dibujarRuta();
    }
    function vista() {
      for (const p of pistas) {
        const x = ajustar(p.actual[0], 0, 560), y = ajustar(p.actual[1], 0, 560);
        p.pieza.setAttribute("transform", "translate(" + x + " " + y + ")");
        p.pieza.setAttribute("aria-pressed", String(p === seleccion));
      }
    }
    function dibujarRuta() {
      rutas.replaceChildren();
      const ruta = svg(rutas,"path",{class:"trace zp-ruta",fill:"none"});
      if (!seleccion) return;
      const p = seleccion;
      const lineas = p.forma === "dibujo" ? p.linea
        : p.forma === "quieto" ? [] : Array.from({length:65}, (_,i) => paso(p,i/64));
      if (lineas.length) ruta.setAttribute("d","M" + lineas.map(v => v.join(" ")).join("L"));
      ruta.style.stroke = p.color;
      if (modoDibujo !== "editar") return;
      lineas.forEach(([x,y],i) => {
        const n = svg(rutas,"circle",{cx:x,cy:y,r:Math.max(6,8*escala),class:"zp-nodo-ruta","data-indice":i,
          tabindex:0,role:"button","aria-label":"Punto " + (i+1) + " de la ruta"});
        n.addEventListener("keydown", e => {
          const delta = {ArrowRight:[8,0],ArrowLeft:[-8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];
          if (!delta) return;
          e.preventDefault();
          p.linea[i] = acotar(p.linea[i].map((v,j) => v+delta[j]));
          memoriaLinea(p); dibujarRuta();
          rutas.querySelector('[data-indice="' + i + '"]').focus();
        });
      });
    }
    function posicionSonora() {
      engine.posiciones(pistas.map(p => {
        if(p.forma==="banco")return [p.id,...poseBanco(p,p.fase)];
        const dx = p.actual[0]-centro, dy = p.actual[1]-centro;
        const distancia = p.forma === "orbita" || p.forma === "ocho" ? p.distancia : ajustar(p.distancia * Math.hypot(dx,dy)/125,.6,3);
        return [p.id,Math.atan2(dx,-dy)/radian,p.altura,distancia];
      }));
    }
    function animar(ms) {
      if (!activo) return;
      const dt = Math.min(.1,(ms-anterior)/1000);
      anterior=ms;
      for (const p of pistas) {
        if (gesto?.pista === p) continue;
        p.fase=(p.fase+dt/p.velocidad)%1;
        p.actual=paso(p,p.fase);
      }
      vista();
      if (ms-ultimoEnvio>=32) {ultimoEnvio=ms; posicionSonora()}
      frame=requestAnimationFrame(animar);
    }
    function elegir(p) {
      if(p&&p!==seleccion){
        const teniaFoco=document.activeElement===p.pieza;
        puntos.append(p.pieza);
        if(teniaFoco)p.pieza.focus({preventScroll:true});
      }
      seleccion=p;modoDibujo="";controles();dibujarRuta();vista();
    }
    function moverFicha(p,xy) {
      p.fija=xy; p.actual=xy; p.forma="quieto";
      modoDibujo=""; controles(); dibujarRuta(); vista(); posicionSonora();
    }
    function controles() {
      get("pistas").replaceChildren(...pistas.map(p => {
        const linea = document.createElement("div");
        linea.className="zp-linea-pista";
        const boton = document.createElement("button");
        boton.type="button"; boton.className="choice"; boton.style.setProperty("--pista",p.color);
        boton.textContent=p.nombre; boton.setAttribute("aria-pressed", String(p===seleccion)); boton.onclick=()=>elegir(p);
        const quitar = document.createElement("button");
        quitar.type="button"; quitar.className="choice"; quitar.textContent="×";
        quitar.setAttribute("aria-label","Quitar " + p.nombre);
        quitar.onclick=()=>borrar(p);
        linea.append(boton,quitar);
        return linea;
      }));
      get("agregar").disabled=pistas.length>=limite;
      get("archivo").disabled=pistas.length>=limite;
      get("editar").hidden=false;get("editar").disabled=!seleccion;
      get("sin-pista").hidden=Boolean(seleccion);
      get("banco-rutas").textContent="Banco de movimientos"+(seleccion?.forma==="banco"?" · "+seleccion.ruta.label:rutaSiguiente&&!seleccion?" · "+rutaSiguiente.label:"");
      if (!seleccion){get("trazo-acciones").hidden=true;return}
      get("nombre-pista").textContent="Recorrido · "+seleccion.nombre;
      for (const k of intenciones) get(k).value=seleccion[k];
      for (const n of raiz.querySelectorAll("[data-forma]")) n.setAttribute("aria-pressed",String(n.dataset.forma===seleccion.forma));
      get("trazo-acciones").hidden=seleccion.forma!=="dibujo";
      get("trazar").setAttribute("aria-pressed",String(modoDibujo==="trazar"));
      get("ajustar").setAttribute("aria-pressed",String(modoDibujo==="editar"));
      get("ajustar").disabled=seleccion.linea.length<2;
      dial.dataset.edicion=modoDibujo;
      salidas();
    }
    function salidas() {
      get("velocidad-out").textContent=seleccion.velocidad+" s / ciclo";
      get("distancia-out").textContent=seleccion.distancia.toLocaleString("es")+" m";
      get("altura-out").textContent=seleccion.altura+"°";
      get("vol-out").textContent=seleccion.vol+" %";
    }
    async function conectar(p) {
      const c=engine.contexto;
      if(!p.audio){
        const respuesta=await fetch(p.url);
        if(!respuesta.ok)throw Error("No se encontró " + p.nombre);
        const [{prepararBucle,posicionBucle},buffer]=await Promise.all([
          import("./bucle-audio.js"),
          respuesta.arrayBuffer().then(bytes=>c.decodeAudioData(bytes))
        ]);
        if(cerrado || !pistas.includes(p)) return;
        p.audio={buffer,nivel:c.createGain(),source:null,offset:0,inicioBucle:prepararBucle(buffer),posicionBucle};
        engine.conectar(p.audio.nivel,p.id);
      }
      p.audio.nivel.gain.setTargetAtTime(p.vol / 100 * .45,c.currentTime,.025);
    }
    function iniciarPista(p,at) {
      if (!p.audio || p.audio.source) return;
      const c=engine.contexto, source=c.createBufferSource(), audio=p.audio;
      source.buffer=audio.buffer;
      source.loopStart=audio.inicioBucle;
      source.loop=true;
      const envolvente=c.createGain();
      envolvente.gain.setValueAtTime(0,at);
      envolvente.gain.linearRampToValueAtTime(1,at+.025);
      source.connect(envolvente).connect(audio.nivel);
      audio.envolvente=envolvente;
      source.start(at,audio.offset);
      audio.desde=at;audio.source=source;
    }
    function pararPista(p) {
      const a=p.audio;
      if(!a?.source)return;
      a.offset=a.posicionBucle(a.offset+Math.max(0,engine.contexto.currentTime-a.desde),a.buffer.duration,a.inicioBucle);
      const source=a.source, envolvente=a.envolvente, t=engine.contexto.currentTime;
      a.source=null;
      envolvente.gain.cancelAndHoldAtTime(t);
      envolvente.gain.linearRampToValueAtTime(0,t+.075);
      source.onended=()=>{source.disconnect();envolvente.disconnect()};
      source.stop(t+.08);
    }
    function mezclar() {engine.volumen(activo ? +get("master").value/100/Math.sqrt(Math.max(1,pistas.length)) : 0)}
    function agregar(datos) {
      if (pistas.length===limite) return;
      const id=colores.findIndex((_,i)=>!pistas.some(p=>p.id===i)), fase=id/limite;
      const p={...datos,id,color:colores[id],forma:"orbita",vol:54,altura:0,distancia:1.5,velocidad:20, fase, linea:[],fija:[centro+40+id*10, centro-100]};
      if(rutaSiguiente){p.forma="banco";p.ruta=rutaSiguiente;p.alturaBaseRuta=p.altura;p.distanciaBaseRuta=p.distancia;p.velocidad=Math.min(60,p.ruta.seconds*3);rutaSiguiente=null}
      p.actual=paso(p,fase);
      pistas.push(p);ficha(p);elegir(p);ajustarFichas();
      if (activo) conectar(p).then(()=>{if(activo&&pistas.includes(p)){posicionSonora();iniciarPista(p,engine.contexto.currentTime+.04);mezclar()}})
        .catch(()=>sale("No se pudo reproducir " + p.nombre));
    }
    function borrar(p) {
      pararPista(p); if(p.audio)setTimeout(()=>p.audio.nivel.disconnect(),120); p.pieza.remove(); p.clip.remove();
      if(p.archivo)URL.revokeObjectURL(p.url);
      pistas.splice(pistas.indexOf(p),1);
      if(p===seleccion)elegir(pistas[0]);else controles();
      if(!pistas.length)pausar();
      mezclar();
    }
    function pausar() {
      activo=false;cancelAnimationFrame(frame);
      for(const p of pistas)pararPista(p);
      mezclar();
      get("tocar").textContent="Reproducir mezcla";
    }
    get("tocar").onclick=async()=>{cerrarMuestra();
      if (activo) {pausar(); return}
      if (cargando || !pistas.length) {if(!pistas.length)sale("Agrega una pista antes de reproducir.");return}
      cargando=true;get("tocar").disabled=true;
      try {
        if (!await engine.preparar() || cerrado)return;
        const cargas=await Promise.allSettled([...pistas].map(conectar));
        if (cerrado)return;
        if (!pistas.some(p=>p.audio))throw Error("No se pudo abrir ninguna pista");
        posicionSonora();
        const at=engine.contexto.currentTime+.08;
        for(const p of pistas)iniciarPista(p,at);
        activo=true;mezclar();anterior=performance.now();frame=requestAnimationFrame(animar);
        get("tocar").textContent="Pausar mezcla";
        sale(cargas.some(c=>c.status==="rejected") ? "Algunas pistas no están disponibles." : "Mezcla 8D · KU100, Reflector y Altura");
      } catch(error) {
        pausar();sale("No se pudo reproducir la mezcla 8D. "+error.message);
      } finally {cargando=false;get("tocar").disabled=false}
    };
    const categorias=["Sonidos","Paisajes","Música"];
    let catalogo=[], visibles=[], muestra;
    function cerrarMuestra(){
      const m=muestra;muestra=null;
      get("probar").textContent="Escuchar muestra";
      if(!m)return;
      clearTimeout(m.fin);
      clearInterval(m.movimiento);
      if(!m.nivel){m.motor.cerrar();return}
      const t=m.motor.contexto.currentTime;
      m.nivel.gain.cancelAndHoldAtTime(t);m.nivel.gain.linearRampToValueAtTime(0,t+.14);
      setTimeout(()=>{
        m.audio.pause();m.audio.removeAttribute("src");m.audio.load();
        m.source.disconnect();m.nivel.disconnect();m.motor.cerrar();
      },180);
    }
    const familiasAnimales=new Set(["Animales","Aves","Mamíferos","Vida marina","Anfibios y reptiles","Insectos"]);
    function grupoSonido(p) {
      if(p.grupo)return p.grupo;
      if(p.categoria==="Paisajes")return "Fondos y ambientes";
      return familiasAnimales.has(p.familia)?"Animales":"Instrumentos";
    }
    function subfamilia(p){
      if(!p.grupo && categoria==="Sonidos" && p.categoria==="Paisajes" && /tormenta|trueno|thunderstorm/i.test(p.nombre))return "Tormenta";
      return p.familia;
    }
    function enGrupo(p){
      if(categoria!=="Sonidos")return p.categoria===categoria;
      return (p.categoria==="Sonidos"||p.categoria==="Paisajes") &&
        (!get("grupo").value||get("grupo").value===grupoSonido(p));
    }
    function mostrarOpciones(){
      cerrarMuestra();
      const normalizar=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es");
      const filtro=get("familia").value,busqueda=normalizar(get("buscar").value);
      for(const boton of get("paisajes-rapidos").children)boton.setAttribute("aria-pressed",String(boton.textContent===filtro));
      visibles=catalogo.filter(p=>enGrupo(p)&&(!filtro||filtro===subfamilia(p))&&normalizar(p.nombre+" "+(p.original||"")).includes(busqueda));
      get("biblioteca").replaceChildren(...visibles.map((p,i)=>new Option(p.nombre,String(i))));
      if(!visibles.length)get("biblioteca").add(new Option("Sin resultados",""));
      get("biblioteca").disabled=get("probar").disabled=!visibles.length;
      get("agregar").disabled=!visibles.length||pistas.length>=limite;
    }
    function cargarCategoria(){
      for(const b of get("categorias").children)b.setAttribute("aria-pressed",String(b.textContent===categoria));
      get("grupo-sonidos").hidden=categoria!=="Sonidos";
      const familias=[...new Set(catalogo.filter(enGrupo).map(subfamilia))].sort((a,b)=>a.localeCompare(b,"es"));
      get("familia").replaceChildren(new Option("Todas las subfamilias",""),...familias.map(f=>new Option(f,f)));
      const accesos=get("paisajes-rapidos");
      accesos.replaceChildren();
      const esPaisaje=categoria==="Paisajes" || (categoria==="Sonidos" && get("grupo").value==="Fondos y ambientes");
      accesos.hidden=!esPaisaje;
      if(esPaisaje){
        for(const f of familias){
          const boton=document.createElement("button");
          boton.type="button";boton.className="choice";boton.textContent=f;
          boton.setAttribute("aria-pressed","false");
          boton.onclick=()=>{get("familia").value=f;mostrarOpciones()};
          accesos.append(boton);
        }
      }
      get("buscar").value="";mostrarOpciones();
    }
    for(const nombre of categorias){
      const b=document.createElement("button");b.type="button";b.className="choice";b.textContent=nombre;
      b.onclick=()=>{categoria=nombre;cargarCategoria()};get("categorias").append(b);
    }
    get("grupo").onchange=cargarCategoria;get("familia").onchange=mostrarOpciones;get("buscar").oninput=mostrarOpciones;
    get("biblioteca").onchange=cerrarMuestra;
    get("probar").onclick=async()=>{
      if(muestra){cerrarMuestra();return}
      const p=visibles[+get("biblioteca").value];if(!p)return;
      const m=muestra={motor:motorEspacial(1,sale,.13)};
      get("probar").textContent="Detener muestra";
      try{
        const [preparado,{recorridoPista}]=await Promise.all([m.motor.preparar(),cargaRecorridos]);
        if(!preparado || muestra!==m)return;
        const c=m.motor.contexto;
        const audio=m.audio=new Audio(), source=m.source=c.createMediaElementSource(audio), nivel=m.nivel=c.createGain();
        nivel.gain.value=0;source.connect(nivel);m.motor.conectar(nivel,0);
        const inicio=c.currentTime;
        const posicionar=()=>{
          const {az,altura,distancia}=recorridoPista(c.currentTime-inicio,0,2);
          m.motor.posiciones([[0,az,altura,distancia]]);
        };
        posicionar();m.motor.volumen(1);
        audio.onended=()=>{if(muestra===m)cerrarMuestra()};
        audio.src=p.url;
        await audio.play();if(muestra!==m)return;
        m.movimiento=setInterval(posicionar,32);
        const t=c.currentTime,d=Math.max(.015,Math.min(12,(audio.duration-audio.currentTime)||12));
        nivel.gain.setValueAtTime(0,t);nivel.gain.linearRampToValueAtTime(.35,t+Math.min(.22,d*.35));
        nivel.gain.setValueAtTime(.35,t+d-Math.min(.18,d*.35));nivel.gain.linearRampToValueAtTime(0,t+d);
        m.fin=setTimeout(()=>{if(muestra===m)cerrarMuestra()},d*1000);
      }catch{if(muestra===m){cerrarMuestra();sale("No se pudo escuchar "+p.nombre)}}
    };
    get("agregar").onclick=()=>{const p=visibles[+get("biblioteca").value];if(p){cerrarMuestra();agregar(p)}};
    get("archivo").onchange=e=>{
      const archivos=[...e.target.files];
      for(const f of archivos.slice(0,limite-pistas.length))agregar({nombre:f.name.replace(/\.[^.]+$/,""),url:URL.createObjectURL(f),archivo:true});
      if(archivos.length&&pistas.length>=limite)sale("El Estudio admite hasta "+limite+" pistas.");
      e.target.value="";
    };
    get("master").oninput=e=>{get("master-out").textContent=e.target.value+" %";mezclar()};
    for(const k of intenciones)get(k).oninput=e=>{
      if(!seleccion)return;
      seleccion[k]=Number(e.target.value);
      if(k==="vol"&&seleccion.audio)seleccion.audio.nivel.gain.setTargetAtTime(seleccion.vol/100*.45,engine.contexto.currentTime,.025);
      if(k==="distancia"&&!activo){seleccion.actual=paso(seleccion,seleccion.fase);vista();dibujarRuta()}
      salidas();posicionSonora();
    };
    get("ver-recorrido").onclick=async()=>{
      const {banco}=await cargaRecorridos;
      const pista=seleccion;
      let ruta;
      if(pista?.forma==="banco"){const n=pista.ruta.frames.length;ruta={...pista.ruta,frames:pista.ruta.frames.map((_,i)=>poseBanco(pista,i/Math.max(1,n-1)))};}
      else if(!pista)ruta=rutaSiguiente||banco[0].ruta;
      else {
        const frames=Array.from({length:65},(_,i)=>{
          const [x,y]=paso(pista,i/64),dx=x-centro,dy=centro-y;
          const radio=pista.forma==="orbita"||pista.forma==="ocho"?pista.distancia:ajustar(pista.distancia*Math.hypot(dx,dy)/125,.6,3);
          return [Math.atan2(dx,dy)/radian,pista.altura,radio];
        });
        for(let i=1;i<frames.length;i++)frames[i][0]=frames[i-1][0]+((frames[i][0]-frames[i-1][0]+540)%360-180);
        ruta={label:pista.forma,frames,seconds:pista.velocidad/3};
      }
      const {editarRecorrido}=await import("./editor-recorrido.js");
      editarRecorrido(ruta,pista?.velocidad||Math.min(60,ruta.seconds*3),(editada,segundos)=>{
        if(pista){
          pista.ruta=editada;pista.alturaBaseRuta=pista.altura;pista.distanciaBaseRuta=pista.distancia;pista.forma="banco";pista.velocidad=segundos;
          pista.actual=paso(pista,pista.fase);modoDibujo="";dibujarRuta();vista();posicionSonora();
        }else rutaSiguiente=editada;
        controles();
      });
    };
    get("banco-rutas").onclick=async()=>{
      const [{banco},{abrirBanco}]=await Promise.all([cargaRecorridos,import("./banco-trayectorias.js")]);
      if(!raiz.isConnected)return;
      abrirBanco(banco,ruta=>{
        if(seleccion){seleccion.ruta=ruta;seleccion.alturaBaseRuta=seleccion.altura;seleccion.distanciaBaseRuta=seleccion.distancia;seleccion.forma="banco";seleccion.fase=0;seleccion.velocidad=Math.min(60,ruta.seconds*3);seleccion.actual=paso(seleccion,0);modoDibujo="";dibujarRuta();vista();posicionSonora()}
        else {rutaSiguiente=ruta;sale("Agrega una pista para usar "+ruta.label+".")}
        controles();
      },seleccion?.forma==="banco"?seleccion.ruta:rutaSiguiente);
    };
    for(const n of raiz.querySelectorAll("[data-forma]"))n.onclick=()=>{
      if(!seleccion)return;
      seleccion.forma=n.dataset.forma;
      seleccion.fija=seleccion.actual;
      modoDibujo=seleccion.forma==="dibujo"&&seleccion.linea.length<2?"trazar":"";
      seleccion.actual=paso(seleccion,seleccion.fase);
      controles();dibujarRuta();vista();posicionSonora();
      if(modoDibujo){sale("Dibuja una línea dentro del círculo.");mostrarCampoEnMovil()}
    };
    get("trazar").onclick=()=>{modoDibujo=modoDibujo==="trazar"?"":"trazar";controles();dibujarRuta();sale(modoDibujo?"Dibuja una línea dentro del círculo.":"Puedes elegir cómo se mueve cada pista.");if(modoDibujo)mostrarCampoEnMovil()};
    get("ajustar").onclick=()=>{modoDibujo=modoDibujo==="editar"?"":"editar";controles();dibujarRuta();sale(modoDibujo?"Arrastra los puntos de la línea o usa las flechas.":"Puedes elegir cómo se mueve cada pista.");if(modoDibujo)mostrarCampoEnMovil()};
    function coord(e) {
      const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.getScreenCTM().inverse());
      return acotar([p.x,p.y]);
    }
    dial.style.touchAction="none";
    dial.addEventListener("lostpointercapture", e=>{if(gesto?.id===e.pointerId)gesto=null});
    dial.onpointerdown=e=>{
      if(e.button!==0||gesto)return;
      const fichaClic=pistas.find(p=>p.pieza.contains(e.target)), indice=e.target.getAttribute("data-indice");
      if (indice!=null&&modoDibujo==="editar") gesto={tipo:"editar",pista:seleccion,indice:+indice,id:e.pointerId};
      else if (modoDibujo==="trazar"&&seleccion) gesto={tipo:"trazar",pista:seleccion,linea:[coord(e)],id:e.pointerId};
      else if (fichaClic) {
        elegir(fichaClic);
        gesto={tipo:"mover",pista:fichaClic,id:e.pointerId,origen:[e.clientX,e.clientY]};
      } else return;
      dial.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    dial.onpointermove=e=>{
      if(e.pointerId!==gesto?.id)return;
      const p=coord(e), {pista,tipo}=gesto;
      if(tipo==="mover"){if(Math.hypot(e.clientX-gesto.origen[0],e.clientY-gesto.origen[1])>4){pista.fija=p;pista.actual=p;pista.forma="quieto";gesto.movida=true;vista();posicionSonora()}return}
      if(tipo==="editar"){pista.linea[gesto.indice]=p;memoriaLinea(pista);dibujarRuta();return}
      const anterior=gesto.linea.at(-1);
      if(Math.hypot(p[0]-anterior[0],p[1]-anterior[1])<12)return;
      gesto.linea.push(p);
      rutas.firstElementChild.setAttribute("d","M"+gesto.linea.map(q=>q.join(" ")).join("L"));
    };
    dial.onpointerup=dial.onpointercancel=e=>{
      if(e.pointerId!==gesto?.id)return;
      const {pista,tipo,linea,movida}=gesto;gesto=null;
      if(movida)sale(pista.nombre+" · posición fijada.");
      if(tipo==="trazar"&&e.type!=="pointercancel"&&linea.length>1){
        const stride=Math.ceil(linea.length/22);
        pista.linea=linea.filter((_,i)=>i%stride===0||i===linea.length-1);
        memoriaLinea(pista);pista.actual=pista.linea[0];pista.fase=0;
        modoDibujo="editar";sale("Recorrido listo. Arrastra los puntos para editarlo.");
      }
      controles();dibujarRuta();vista();posicionSonora();
    };
    const observar=new ResizeObserver(ajustarFichas);
    observar.observe(dial); fetch("estudio-catalogo.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(filas=>{if(cerrado)return;catalogo=filas;cargarCategoria()}).catch(()=>{if(!cerrado)sale("No se pudo abrir la biblioteca del estudio.")});
    cargarCategoria();controles();alSalir(cerrarMuestra);
    alSalir(()=>{
      cerrado=true;pausar();observar.disconnect();engine.cerrar();
      for(const p of pistas)if(p.archivo)URL.revokeObjectURL(p.url);
    });
  }
})();

