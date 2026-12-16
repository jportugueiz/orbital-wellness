window.montarBanoProducto = function montarBanoProducto(raiz, alSalir) {
  if (!document.getElementById("estilos-bano-producto")) {
    const estilos = document.createElement("link");
    estilos.id = "estilos-bano-producto";
    estilos.rel = "stylesheet";
    estilos.href = "bano-controles.css";
    document.head.append(estilos);
  }
  const frecuencias = [
    [85,"Descansar","El grave más profundo, para acompañar una escucha tranquila a bajo volumen."],
    [136.1,"Meditar con un tono Om","Grave sostenido asociado al Om en algunas prácticas. Elige esta nota como referencia para meditar."],
    [174,"Escuchar en calma","Grave definido para acompañar un paisaje sonoro sin competir con él."],
    [285,"Respirar a tu ritmo","Grave claro para seguirlo con atención mientras respiras a tu ritmo."],
    [396,"Volver a la escucha","Tono medio bajo que se reconoce con facilidad sobre un fondo suave."],
    [417,"Enfocarte en un tono","Una nota estable y definida para sesiones de escucha atenta."],
    [432,"Meditar con un La suave","Afinación alternativa de la nota La. Puedes elegirla por su color junto a la música."],
    [528,"Explorar un tono brillante","Nota clara para reconocer cómo cambia su presencia al desplazarse por el círculo."],
    [639,"Seguir la ruta del sonido","Nota de presencia definida para prestar atención a la dirección del sonido."],
    [741,"Explorar los agudos","Tono alto y fino. Prueba primero a volumen bajo."],
    [852,"Escuchar detalles","Tono agudo para seguir sus cambios de posición con un fondo discreto."],
    [963,"Probar el registro alto","El tono más agudo del baño, pensado para una escucha breve y a volumen bajo."]
  ];
  const numero = hz => hz.toLocaleString("es", {maximumFractionDigits:1});
  const botones = frecuencias.map(([hz,nombre]) => '<button type="button" class="choice zp-frecuencia" data-hz="' + hz +
    '" aria-pressed="false"><strong>' + numero(hz) + '<small> Hz</small></strong><span>' + nombre + '</span></button>').join("");
  const fader = (id, etiqueta, nivel, lectura) => '<label class="bano-fader"><span>' + etiqueta +
    '</span><output data-' + lectura + '>' + nivel + ' %</output><input type="range" data-' + id +
    ' min="0" max="100" value="' + nivel + '"></label>';
  raiz.innerHTML = '<div class="zp-layout bano-layout" data-bano-demo>'
    + '<section class="zp-controles zp-inspector-pro bano-tonos" aria-labelledby="bano-frecuencias-titulo">'
    + '<h1 class="bano-titulo" id="bano-frecuencias-titulo">Frecuencias</h1>'
    + '<div class="zp-frecuencias" role="group" aria-labelledby="bano-frecuencias-titulo">' + botones + '</div>'
    + '<p class="zp-detalle-tono" data-detalle aria-live="polite"></p>'
    + '<label>Timbre del tono <select data-timbre><option value="puro">Puro</option><option value="resonante">Resonante</option></select></label>'
    + fader('vol','Volumen de la frecuencia',45,'nivel') + '</section>'
    + '<div class="zp-monitor bano-campo" data-campo><button type="button" class="primary bano-play" data-tocar>Comenzar mi baño</button><p class="zp-hint" data-aviso role="status">Elige una frecuencia para empezar.</p></div>'
    + '<section class="zp-controles zp-inspector-pro bano-mezcla" aria-labelledby="bano-mezcla-titulo">'
    + '<h2 class="bano-titulo" id="bano-mezcla-titulo">Mezcla</h2>'
    + '<section class="bano-canal bano-musica"><h3>Música</h3><select data-musica aria-label="Canción"></select>'
    + fader('vol-musica','Volumen de la música',18,'nivel-musica') + '</section>'
    + '<section class="bano-canal bano-fondo"><h3>Fondo sonoro</h3><select data-fondo aria-label="Paisaje sonoro"></select>'
    + fader('vol-fondo','Volumen del fondo',14,'nivel-fondo') + '</section>'
    + '<section class="bano-canal bano-movimiento"><h3>Movimiento del tono</h3><div class="zp-botones">'
    + '<button type="button" class="choice" data-modo="auto">Que se mueva solo</button>'
    + '<button type="button" class="choice" data-modo="manual">Moverlo yo</button></div>'
    + '<div class="bano-rutas" data-rutas-rapidas role="group" aria-label="Recorridos del tono"></div><button type="button" class="choice bano-mas" data-mas-rutas>Más movimientos</button>'
    + '<div class="bano-posicion" data-ajustes hidden><label>De lado a lado<input type="range" min="-100" max="100" value="0" data-lado></label>'
    + '<label>Frente y atrás<input type="range" min="-100" max="100" value="65" data-frente></label>'
    + '<label>Altura<input type="range" min="-40" max="65" value="0" data-altura></label></div></section></section></div>';
  const get = n => raiz.querySelector("[data-" + n + "]");
  const {dial,rutas,puntos} = OrbitalBienestar.campoComun(get("campo"),"Campo de escucha del Baño");
  const aviso = texto => {get("aviso").textContent = texto};
  const motor = OrbitalBienestar.motorEspacial(3,aviso);
  const elegirMusica=get("musica"), elegirFondo=get("fondo");
  elegirMusica.add(new Option("Sin música",""));
  for(const [familia,nombre] of Object.entries(familiasAlma)){
    const grupo=document.createElement("optgroup");
    grupo.label=nombre;
    for(const p of cancionesAlma.filter(p=>p.familia===familia))grupo.append(new Option(p.nombre,p.id));
    elegirMusica.append(grupo);
  }
  elegirFondo.add(new Option("Sin fondo",""));
  for(const id of ["mar","bosque","lago_quieto","desierto_sereno","lluvia_fina","templo_silencioso","selva","campo"])
    elegirFondo.add(new Option(titulosHealing[id],id));
  const capas=[
    {nombre:"Música",campo:"musica",id:1,radio:.91,color:"#f1c69e",url:id=>{
      const pista=cancionesAlma.find(p=>p.id===id);
      return new URL("../prototipos/wellness_facil/assets/iah-extra/"+pista.archivo,location.href);
    }},
    {nombre:"Fondo",campo:"fondo",id:2,radio:.85,color:"#b5a7f5",url:archivoHealing}
  ];
  const defs = dial.querySelector("defs");
  const clip=svg(defs,"clipPath",{id:"bano-tono-corte"});
  const recorte=svg(clip,"circle",{});
  const punto=svg(puntos,"g",{class:"soundpoint",role:"button",tabindex:0,"aria-label":"Mover el tono"});
  const hit=svg(punto,"circle",{fill:"transparent",class:"hit"});
  const borde=svg(punto,"circle",{fill:"#152a28",stroke:"#8ce5d7","stroke-width":2.6});
  const foto=svg(punto,"image",{href:"assets/portada-bano.webp","clip-path":"url(#bano-tono-corte)","preserveAspectRatio":"xMidYMid slice"});
  const rotulo=svg(punto,"text",{class:"tag","text-anchor":"middle"});
  const trazo=svg(rutas,"circle",{class:"trace",cx:280,cy:280,r:126,fill:"none",style:"stroke:#8ce5d7"});
  for(const capa of capas){
    capa.marca=svg(puntos,"g",{"aria-hidden":"true",display:"none",class:"bano-punto-capa"});
    svg(capa.marca,"circle",{r:10,fill:capa.color,stroke:"#152a28","stroke-width":2});
    svg(capa.marca,"text",{y:29,class:"tag","text-anchor":"middle"}).textContent=capa.nombre;
    get(capa.campo).onchange=()=>void reproducirCapa(capa);
  }
  let actual = frecuencias[2], modo="auto", enMarcha=false, retirado=false;
  let tono, nivel, frame, anterior, dedo, recorrido=0, comenzo=false;
  let x=0,y=.70;
  let tramoElegido, inicioTramo=0, anclaTramo, poseReal={az:0,altura:0,distancia:1.4};
  const limitar=(n,min,max)=>Math.min(max,Math.max(min,n));
  const favoritos=[
    ["orbita-plana","Vuelta"],["orbita-inversa","Vuelta inversa"],["ola-vertical","Ola vertical"],["frente-espalda","Frente y atrás"],
    ["ocho-diagonal","Ocho"],["elipse-amplia","Elipse"],["helice-sube","Hélice"],["arco-medio","Media vuelta"]
  ];
  const elegirRuta=ruta=>{
    tramoElegido=bancoWellness.banco.find(b=>b.ruta.id===ruta.id);
    anclaTramo={...poseReal};inicioTramo=recorrido;modo="ruta";marcar();ubicarTono(enMarcha);
    aviso(ruta.label);
  };
  Promise.all([cargaRecorridos,import("./banco-trayectorias.js")]).then(([{banco},{fichaTrayectoria,abrirBanco}])=>{
    if(retirado)return;
    for(const [id,nombre] of favoritos){
      const {ruta}=banco.find(b=>b.ruta.id===id);
      const b=fichaTrayectoria(ruta,elegirRuta,nombre);b.classList.add("choice");get("rutas-rapidas").append(b);
    }
    get("mas-rutas").onclick=()=>abrirBanco(banco,elegirRuta,modo==="ruta"?tramoElegido.ruta:null);
    marcar();
  }).catch(e=>aviso("No se pudo abrir el banco de movimientos. "+e.message));

  function marcar() {
    for(const b of raiz.querySelectorAll("[data-hz]"))b.setAttribute("aria-pressed",String(+b.dataset.hz===actual[0]));
    for(const b of raiz.querySelectorAll("[data-modo]"))b.setAttribute("aria-pressed",String(b.dataset.modo===modo));
    for(const b of raiz.querySelectorAll("[data-ruta]"))b.setAttribute("aria-pressed",String(modo==="ruta"&&b.dataset.ruta===tramoElegido?.ruta.id));
    const fuera=modo==="ruta"&&!favoritos.some(([id])=>id===tramoElegido.ruta.id);
    get("mas-rutas").textContent=fuera?"Más movimientos · "+tramoElegido.ruta.label:"Más movimientos";
    rotulo.textContent=numero(actual[0])+" Hz";
    const detalle=get("detalle");
    const titulo=document.createElement("strong");
    titulo.textContent=actual[1]+" · "+numero(actual[0])+" Hz";
    detalle.replaceChildren(titulo,document.createTextNode(" "+actual[2]));
    get("tocar").textContent=enMarcha?"Pausar mi baño":comenzo?"Continuar mi baño":"Comenzar mi baño";
    get("tocar").classList.toggle("bano-play-activo",enMarcha);
    get("ajustes").hidden=modo!=="manual";
    trazo.style.display="none";
    punto.style.cursor=modo==="manual"?"grab":"default";
    dial.dataset.edicion=modo==="manual"?"mover":"";
  }
  function ubicar(px,py,actualizarAudio=false,tono=null) {
    const f=Math.min(1,1/(Math.hypot(px,py)||1));
    x=px*f;y=py*f;
    punto.setAttribute("transform","translate("+(280+180*x*Math.cos((tono?.altura??+get("altura").value)*Math.PI/180))+" "+(280-180*y*Math.cos((tono?.altura??+get("altura").value)*Math.PI/180))+")");
    const posiciones=[[0,Math.atan2(x,y)*180/Math.PI,tono?.altura??+get("altura").value,tono?.distancia??limitar(Math.hypot(x,y)*2, 0, 2)]];
    poseReal={az:posiciones[0][1],altura:posiciones[0][2],distancia:posiciones[0][3]};
    for(const capa of capas){
      const pos=bancoWellness?.recorridoPista(recorrido,capa.id,.58);if(!pos)continue;
      const angulo=pos.az*Math.PI/180;
      capa.marca.setAttribute("transform","translate("+(280+90*pos.distancia*Math.cos(pos.altura*Math.PI/180)*Math.sin(angulo))+" "+(280-90*pos.distancia*Math.cos(pos.altura*Math.PI/180)*Math.cos(angulo))+")");
      posiciones.push([capa.id,angulo*180/Math.PI,pos.altura,pos.distancia]);
    }
    if(actualizarAudio)motor.posiciones(posiciones);
  }
  function ubicarTono(actualizarAudio) {
    if(modo==="ruta"&&tramoElegido){
      const {inicio,duracion}=tramoElegido;
      const fase=(recorrido-inicioTramo)*.78/duracion;
      const u=1-Math.abs(fase%2-1);
      const origen=bancoWellness.trayectoriaLenta(inicio), p=bancoWellness.trayectoriaLenta(inicio+Math.min(duracion-.000001,u*duracion));
      const az=(anclaTramo.az+p.az-origen.az)*Math.PI/180;
      const distancia=limitar(anclaTramo.distancia+p.distancia-origen.distancia,0,2);
      const altura=limitar(anclaTramo.altura+p.altura-origen.altura,-90,90);
      ubicar(distancia/2*Math.sin(az),distancia/2*Math.cos(az),actualizarAudio,{altura,distancia});
    }else if(modo==="auto"&&bancoWellness){
      const p=bancoWellness.recorridoPista(recorrido,0,.58),a=p.az*Math.PI/180;
      ubicar(p.distancia/2*Math.sin(a),p.distancia/2*Math.cos(a),actualizarAudio,p);
    } else ubicar(x,y,actualizarAudio);
  }
  function adaptar() {
    const escala=560/(dial.getBoundingClientRect().width||560), radio=Math.min(40,27*escala);
    for(const n of [recorte,borde])n.setAttribute("r",radio);
    hit.setAttribute("r",radio+3*escala);
    for(const a of ["x","y"])foto.setAttribute(a,-radio+2);
    for(const a of ["width","height"])foto.setAttribute(a,2*radio-4);
    rotulo.setAttribute("y",radio+15*escala);
    rotulo.style.fontSize=14*escala+"px";
  }
  function actualizarRecorrido() {
    if (!enMarcha) return;
    const ahora = motor.contexto.currentTime;
    recorrido += 1.5 * Math.max(0, ahora - anterior);
    anterior = ahora;
    ubicarTono(true);
  }
  function iniciarDibujo() {
    clearInterval(frame);
    if (enMarcha) {
      anterior = motor.contexto.currentTime;
      frame = setInterval(actualizarRecorrido, 48);
    }
  }
  function configurarTimbre(oscilador) {
    if(get("timbre").value==="puro"){oscilador.type="sine";return}
    const ctx=motor.contexto;
    const parcial=new Float32Array(Math.min(96,Math.floor(9500/actual[0]))+1);
    parcial[1]=1;
    for(let n=2;n<parcial.length;n++){
      const hz=n*actual[0];
      parcial[n]=(.22/n+.012*Math.exp(-((hz-4800)**2)/5000000))*(1-hz/10000);
    }
    oscilador.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(parcial.length),parcial));
  }
  function actualizarTimbre() {
    if(!tono||!enMarcha)return;
    const ctx=motor.contexto,t=ctx.currentTime,nuevo=ctx.createOscillator(),entrada=ctx.createGain();
    configurarTimbre(nuevo);nuevo.frequency.value=actual[0];entrada.gain.value=0;
    nuevo.connect(entrada);motor.conectar(entrada,0);
    fundir();tono=nuevo;nivel=entrada;nuevo.start(t);volumen();
  }
  get("timbre").onchange=actualizarTimbre;
  function volumen() {
    get("nivel").textContent=get("vol").value+" %";
    if(nivel)nivel.gain.setTargetAtTime(.045 * +get("vol").value / 100,motor.contexto.currentTime,.04);
  }
  function volumenCapa(capa) {
    const valor=+get("vol-"+capa.campo).value;
    get("nivel-"+capa.campo).textContent=valor+" %";
    if(capa.activa)capa.activa.ganancia.gain.setTargetAtTime(valor/100*.53,motor.contexto.currentTime,.045);
  }
  function pararCapa(capa) {
    capa.pendiente?.abort();
    capa.pendiente=null;
    capa.marca.setAttribute("display","none");
    if(!capa.activa)return;
    const {fuente,ganancia,inicio,desfase}=capa.activa, t=motor.contexto.currentTime;
    capa.desfase=capa.bucle.posicionBucle(desfase+Math.max(0,t-inicio),fuente.buffer.duration,fuente.loopStart);
    capa.activa=null;
    ganancia.gain.cancelAndHoldAtTime(t);
    ganancia.gain.linearRampToValueAtTime(0,t+.22);
    fuente.stop(t+.25);
  }
  async function reproducirCapa(capa) {
    pararCapa(capa);
    const id=get(capa.campo).value;
    if(!enMarcha||!id)return;
    const carga=new AbortController(), ctx=motor.contexto;
    capa.pendiente=carga;
    try {
      if(capa.archivo!==id){
        const [bucle,respuesta]=await Promise.all([import("./bucle-audio.js"),fetch(capa.url(id),{signal:carga.signal})]);
        if(!respuesta.ok)throw Error("No se pudo abrir el audio.");
        const buffer=nivelarOrbital(await ctx.decodeAudioData(await respuesta.arrayBuffer()),capa.url(id));
        if(capa.pendiente!==carga)return;
        capa.inicioBucle=bucle.prepararBucle(buffer,.65);
        Object.assign(capa,{archivo:id,buffer,bucle,desfase:0});
      }
      if(!enMarcha||retirado)return;
      const fuente=ctx.createBufferSource(),ganancia=ctx.createGain(),inicio=ctx.currentTime+.025;
      fuente.buffer=capa.buffer;
      fuente.loopStart=capa.inicioBucle;
      fuente.loop=true;
      ganancia.gain.value=0;
      fuente.connect(ganancia);
      motor.conectar(ganancia,capa.id);
      fuente.onended=()=>{fuente.disconnect();ganancia.disconnect()};
      capa.activa={fuente,ganancia,inicio,desfase:capa.desfase};
      fuente.start(inicio,capa.desfase);
      capa.marca.removeAttribute("display");
      volumenCapa(capa);
    } catch(error) {
      if(!carga.signal.aborted)aviso("No se pudo reproducir "+capa.nombre.toLowerCase()+". "+error.message);
    } finally {
      if(capa.pendiente===carga)capa.pendiente=null;
    }
  }
  function fundir() {
    if(!tono)return;
    const osc=tono, ranura=nivel, t=motor.contexto.currentTime;
    ranura.gain.cancelAndHoldAtTime(t);
    ranura.gain.linearRampToValueAtTime(0,t+.22);
    osc.stop(t+.25);
    osc.onended=()=>{osc.disconnect();ranura.disconnect()};
    tono=null;nivel=null;
  }
  get("tocar").onclick=async()=>{
    if(enMarcha){fundir();capas.forEach(pararCapa);clearInterval(frame);enMarcha=false;marcar();return}
    const b=get("tocar");b.disabled=true;
    try {
      if(!await motor.preparar() || retirado)return;
      await cargaRecorridos;
      if(retirado)return;
      const ctx=motor.contexto;
      tono=ctx.createOscillator();nivel=ctx.createGain();
      configurarTimbre(tono);tono.frequency.value=actual[0];nivel.gain.value=0;
      tono.connect(nivel);motor.conectar(nivel,0);
      ubicarTono(true);motor.volumen(1);
      tono.start();volumen();enMarcha=true;comenzo=true;
      capas.forEach(capa=>void reproducirCapa(capa));
      aviso("Baño 8D · KU100, Reflector y Altura");
      iniciarDibujo();marcar();
    } catch(error) {aviso("No se pudo iniciar el baño 8D. "+error.message)}
    finally {b.disabled=false}
  };
  raiz.onclick=e=>{
    const b=e.target.closest("button");
    if(b?.dataset.hz){
      actual=frecuencias.find(([hz])=>hz===+b.dataset.hz);
      actualizarTimbre();
      marcar();
    }
    if(b?.dataset.modo&&b.dataset.modo!==modo){
      modo=b.dataset.modo;
      get("altura").value=poseReal.altura;
      get("lado").value=Math.round(100*x);get("frente").value=Math.round(100*y);
      iniciarDibujo();marcar();
    }
  };
  raiz.oninput=e=>{
    if(e.target===get("vol"))volumen();
    else if(e.target===get("vol-musica"))volumenCapa(capas[0]);
    else if(e.target===get("vol-fondo"))volumenCapa(capas[1]);
    else if(modo==="manual")ubicar(+get("lado").value/100,+get("frente").value/100,true);
  };
  function colocar(px,py) {
    ubicar(px,py,true);
    get("lado").value=Math.round(100*x);get("frente").value=Math.round(100*y);
  }
  function mover(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.getScreenCTM().inverse());
    colocar((p.x-280)/180,(280-p.y)/180);
  }
  dial.onpointerdown=e=>{
    if(modo!=="manual"||dedo!=null||e.button!==0)return;
    dedo=e.pointerId;dial.setPointerCapture(dedo);e.preventDefault();mover(e);
  };
  dial.onpointermove=e=>{if(e.pointerId===dedo)mover(e)};
  dial.onpointerup=dial.onpointercancel=e=>{if(e.pointerId===dedo)dedo=null};
  punto.addEventListener("keydown",e=>{
    const d={ArrowLeft:[-.07,0],ArrowRight:[.07,0],ArrowUp:[0,.07],ArrowDown:[0,-.07]}[e.key];
    if(!d)return;
    e.preventDefault();
    if(modo!=="manual")get("modo").parentElement.querySelector('[data-modo="manual"]').click();
    colocar(x+d[0],y+d[1]);
  });
  const cambio=new ResizeObserver(adaptar);cambio.observe(dial);
  adaptar();ubicar(x,y);marcar();
  alSalir(()=>{
    retirado=true;enMarcha=false;cambio.disconnect();clearInterval(frame);fundir();capas.forEach(pararCapa);motor.cerrar();
  });
};

