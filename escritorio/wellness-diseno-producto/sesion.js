/* Sound Healing — catálogo editorial, títulos de la biblioteca Orbital. */
const titulosHealing = {
  "high-valley":"High Valley", m331:"Cuencos tibetanos",m332:"Handpan",m333:"Cosmos",m334:"Arpa",m335:"Bosque al atardecer",
  m336:"Piano bajo la lluvia",m337:"Océano nocturno",m338:"Para dormir",m339:"Amanecer en los Andes",m340:"Noche en el Sahara",m341:"Bajo el mar",
  mar:"Mar",bosque:"Bosque",lago_quieto:"Lago quieto",desierto_sereno:"Desierto sereno",lluvia_fina:"Lluvia fina",templo_silencioso:"Templo silencioso",
  selva:"Selva",campo:"Campo",cuenco:"Cuenco frotado",handpan:"Handpan",acontecimientos:"Acontecimientos del paisaje"
};
const archivoHealing = id => ["high-valley","mar","bosque","cuenco","handpan"].includes(id)?mediaDemo(id):mediaDemo("healing/"+id);
const experienciasHealing = [
 ["Dormir","Noche junto al mar","m337","mar"],["Dormir","La última lluvia","m338","lluvia_fina"],
 ["Dormir","El lago en calma","m334","lago_quieto"],["Dormir","Bajo las dunas","m340","desierto_sereno"],
 ["Dormir","Cuando calla el bosque","m335","bosque"],["Dormir","La noche profunda","m333","campo"],
 ["Descansar","Agua entre piedras","high-valley","lago_quieto"],["Descansar","Después de la lluvia","m336","lluvia_fina"],
 ["Descansar","La sombra de los árboles","m335","selva"],["Descansar","Una pausa en el campo","m332","campo"],
 ["Descansar","Orilla tranquila","m341","mar"],["Descansar","Hora azul","m338","bosque"],
 ["Meditar","El jardín del templo","m331","templo_silencioso"],["Meditar","Valle interior","high-valley","bosque"],
 ["Meditar","Reflejos de arpa","m334","lago_quieto"],["Meditar","Arena y cielo","m333","desierto_sereno"],
 ["Meditar","Pulso de la tierra","m332","selva"],["Meditar","La primera luz","m339","campo"],
 ["Viaje sonoro","Los Andes despiertan","m339","lago_quieto"],["Viaje sonoro","Océano abierto","m341","mar"],
 ["Viaje sonoro","Cruzar el Sahara","m340","desierto_sereno"],["Viaje sonoro","La selva al atardecer","m335","selva"],
 ["Viaje sonoro","Sendero de lluvia","m336","bosque"],["Viaje sonoro","Cielo de agua","m333","lluvia_fina"]
].map(([intencion,nombre,musica,paisaje])=>({intencion,nombre,musica,paisaje}));
const preguntasHealing=[["intencion","¿Qué te gustaría hacer?",["Dormir","Descansar","Meditar","Viaje sonoro"]],["minutos","¿Cuánto tiempo tienes?",[5,10,20,30,45]],["intensidad","¿Cómo quieres sentir el movimiento?",["Suave","Medio","Envolvente","Extremo"]]];
const portadaFotoHealing = id=>id==="mar"?"assets/mar-foto.png":["selva","campo","bosque"].includes(id)?"assets/bosque-foto.png":id==="cuenco"?"assets/vista-cuenco.png":id==="handpan"?"assets/vista-handpan.png":"assets/valle.webp";
// Perfiles editoriales del catálogo existente: orientan, no diagnostican ni analizan audio con IA.
const perfilesMusicaHealing={
 "high-valley":{caracter:"Instrumentos andinos y agua",energia:2},m331:{caracter:"Cuencos, resonancia sostenida",energia:1},
 m332:{caracter:"Handpan, pulso melódico",energia:2},m333:{caracter:"Textura espacial sostenida",energia:0},
 m334:{caracter:"Arpa, frases delicadas",energia:1},m335:{caracter:"Flauta, cuerdas y bosque",energia:1},
 m336:{caracter:"Piano íntimo y lluvia",energia:1},m337:{caracter:"Olas y texturas cálidas",energia:0},
 m338:{caracter:"Drones lentos, poca melodía",energia:0},m339:{caracter:"Quena y charango, pulso andino",energia:2},
 m340:{caracter:"Ney, oud y viento",energia:1},m341:{caracter:"Ambiente acuático envolvente",energia:1}
};
const criteriosHealing={Dormir:{descripcion:"Texturas sostenidas y entradas discretas",energiaSuave:1},Descansar:{descripcion:"Frases tranquilas y paisaje con espacio",energiaSuave:1},Meditar:{descripcion:"Resonancias, pulso sereno y atención",energiaSuave:2},"Viaje sonoro":{descripcion:"Contrastes instrumentales y paisaje narrativo",energiaSuave:2}};
let muestrasHealing,historialHealing={propuestas:[],aprobadas:[]};
try{const h=JSON.parse(localStorage.getItem("orbital.healing.seleccion.2")||"null");if(h&&Array.isArray(h.propuestas)&&Array.isArray(h.aprobadas))historialHealing=h}catch{}
function guardarHistorialHealing(){try{localStorage.setItem("orbital.healing.seleccion.2",JSON.stringify(historialHealing))}catch{}}
function candidatasHealing(form){const max=form.intensidad==="Suave"?criteriosHealing[form.intencion].energiaSuave:2;return experienciasHealing.filter(x=>x.intencion===form.intencion&&(perfilesMusicaHealing[x.musica]?.energia??2)<=max)}
function elegirPropuestaHealing(form){
 const pool=candidatasHealing(form),vistos=historialHealing.propuestas.filter(x=>x.intencion===form.intencion);
 const cuenta=x=>vistos.filter(v=>v.musica===x.musica).length,ultima=historialHealing.propuestas.at(-1)?.musica;
 const disponibles=pool.length>1?pool.filter(x=>x.musica!==ultima):pool;
 const minimo=Math.min(...disponibles.map(cuenta));let opciones=disponibles.filter(x=>cuenta(x)===minimo);
 const ficha=opciones[Math.floor(Math.random()*opciones.length)];
 const semilla=vistos.length;
 const propuesta={...ficha,...form,sonido:"acontecimientos",semilla,perfil:criteriosHealing[form.intencion].descripcion};
 historialHealing.propuestas.push({intencion:form.intencion,musica:ficha.musica,paisaje:ficha.paisaje,semilla});
 historialHealing.propuestas=historialHealing.propuestas.slice(-512);guardarHistorialHealing();return propuesta;
}
function aprobarPropuestaHealing(p){historialHealing.aprobadas.push({...p,sonidos:[...p.sonidos],aprobadaEn:new Date().toISOString()});historialHealing.aprobadas=historialHealing.aprobadas.slice(-128);guardarHistorialHealing()}
function cerrarMuestraHealing(){
 const m=muestrasHealing;
 if(!m)return;
 muestrasHealing=null;
 m.abort.abort();
 m.b.textContent="Escuchar";
 if(!m.campo){m.ctx.close().catch(()=>{});return}
 const inicio=m.ctx.currentTime;
 m.salida=inicio;
 setTimeout(()=>{
   clearInterval(m.reloj);
   m.campo.cerrar().catch(e=>console.error("Cierre muestra 8D",e));
 },190);
}
async function cargarMuestra8D(ctx,url,signal){
 for(let i=0;;i++){
   signal.throwIfAborted();
   try{
     const r=await fetch(url,{signal,cache:i?"reload":"default"});
     if(!r.ok)throw Error("Audio no disponible");
     const buffer=await ctx.decodeAudioData(await r.arrayBuffer());
     const sr=buffer.sampleRate,len=Math.min(buffer.length,sr*12);
     const canales=Array.from({length:buffer.numberOfChannels},(_,c)=>buffer.getChannelData(c));
     let pico=0,offset=0;
     for(let k=0;k<buffer.length;k+=sr/4){
       let energia=0;
       for(const a of canales)for(let j=k;j<Math.min(buffer.length,k+sr/4);j+=8)energia+=a[j]*a[j];
       if(energia>pico){pico=energia;offset=Math.min(buffer.length-len,Math.max(0,k-Math.round(.75*sr)))}
     }
     if(!pico)throw Error("El archivo no contiene señal");
     const clip=ctx.createBuffer(canales.length,len,sr);
     canales.forEach((a,i)=>clip.copyToChannel(a.subarray(offset,offset+len),i));
     // Nivel fijo de preescucha, antes de la entrada binaural. Conservar la dinámica.
     let maximo=0,total=0;
     for(let c=0;c<canales.length;c++){
       const a=clip.getChannelData(c);
       for(const v of a){maximo=Math.max(maximo,Math.abs(v));total+=v*v}
     }
     const ajuste=Math.min(.65/maximo,.055/Math.sqrt(total/(len*canales.length)));
     for(let c=0;c<canales.length;c++){
       const a=clip.getChannelData(c);
       for(let j=0;j<len;j++)a[j]*=ajuste;
     }
     return clip;
   }catch(e){
     if(signal.aborted||i>=2)throw e;
     await new Promise(ok=>setTimeout(ok,120*(i+1)));
   }
 }
}
async function escucharMuestraHealing(b,root,eventos,reintento=0,desde=0){
 const id=b.dataset.audio,url=b.dataset.tipo==="evento"?eventos.banco[id].url:archivoHealing(id);
 const anterior=muestrasHealing?.url;
 cerrarMuestraHealing();
 if(anterior===url)return;
 const ctx=new AudioContext({sampleRate:48000,latencyHint:"playback"});
 const m=muestrasHealing={url,b,ctx,abort:new AbortController()};
 const estado=root.querySelector("[role=status]");
 if(estado)estado.textContent="";
 b.textContent="Detener · preparando 8D";
 function fallo(e){
   if(muestrasHealing!==m)return;
   const offset=m.inicio==null?desde:Math.max(desde,desde+ctx.currentTime-m.inicio);
   cerrarMuestraHealing();
   if(reintento<2 && b.isConnected && (m.duracion==null||offset<m.duracion-.05)){
     escucharMuestraHealing(b,root,eventos,reintento+1,offset);return;
   }
   if(estado)estado.textContent="No se pudo iniciar la muestra 8D. "+e.message;
 }
 try{
   const [,{crearCampo},rutas,buf]=await Promise.all([ctx.resume(),import("./campo-nativo.js"),cargaRecorridos,
     cargarMuestra8D(ctx,url,m.abort.signal)]);
   if(muestrasHealing!==m)return;
   const campo=m.campo=await crearCampo(ctx,fallo,m.abort.signal);
   if(muestrasHealing!==m){await campo.cerrar();return}
   const src=ctx.createBufferSource(),nivel=ctx.createGain();
   src.buffer=buf;src.connect(nivel);campo.conectar(nivel,0);
   await campo.precargar(buf);
   if(muestrasHealing!==m)return;
   const inicio=m.inicio=ctx.currentTime+.06;m.duracion=buf.duration;
   const mover=()=>{
     const {az,altura,distancia}=rutas.recorridoPista(desde+Math.max(0,ctx.currentTime-inicio),0,1);
     campo.posiciones([[0,az,altura,distancia]]);
   };
   campo.volumen(()=>{
     const t=ctx.currentTime-inicio;
     const envolvente=Math.max(0,Math.min(1,t/Math.min(.45,buf.duration/4),(buf.duration-desde-t)/.18,
       m.salida==null?1:1-(ctx.currentTime-m.salida)/.16));
     return envolvente*Number(el("master").value)/100;
   });
   mover();m.reloj=setInterval(mover,32);
   src.alError=fallo;
   src.alIniciar=()=>{if(muestrasHealing===m)b.textContent="Detener · 8D"};
   src.onended=()=>{if(muestrasHealing===m)cerrarMuestraHealing()};
   src.start(inicio,desde);
 }catch(e){fallo(e)}
}

async function mostrarGuia(biblioteca=false){
 const eventos=await eventosHealing;
 let paso=0,form={intencion:"Meditar",minutos:10,intensidad:"Suave"},propuesta,estado="";
 function ajustarPaleta(){propuesta.sonidos=eventos.paleta({...propuesta,sonidos:null})}
 function generar(){propuesta={...elegirPropuestaHealing(form),...preferenciasCapasHealing};ajustarPaleta();estado="";return true;}
 function pintar(){
  cerrarMuestraHealing();
  const q=preguntasHealing[paso],ver=paso===3;
  let html="";
  if(biblioteca){html='<label>¿Qué te gustaría hacer? <select id="filtroH">'+preguntasHealing[0][2].map(v=>'<option '+(v===form.intencion?'selected':'')+'>'+v+'</option>').join('')+'</select></label><div class="guia-opciones">'+experienciasHealing.map((x,i)=>x.intencion===form.intencion?'<button class="choice" data-ficha="'+i+'">'+x.nombre+'</button>':'').join('')+'</div>'}
  else if(!ver){html='<p class="eyebrow">Pregunta '+(paso+1)+' de 3</p><div class="guia-opciones">'+q[2].map((v,i)=>'<button class="choice" data-o="'+i+'" aria-pressed="'+(form[q[0]]===v)+'">'+v+(q[0]==='minutos'?' minutos':'')+'</button>').join('')+'</div>'}
  else{
   html='<h3>'+propuesta.nombre+'</h3><p>'+form.intencion+' · '+form.minutos+' min · '+form.intensidad+'</p><p>'+criteriosHealing[form.intencion].descripcion+'. '+(perfilesMusicaHealing[propuesta.musica]?.caracter||'Sin música')+'. Puedes cambiar las capas antes de aprobar.</p>';
   for(const [key,label] of [["musica","Música"],["paisaje","Fondo"],["sonido","Sonidos del paisaje"]]){
    const id=propuesta[key],options=[...new Set(key==="sonido"?["acontecimientos"]:experienciasHealing.map(v=>v[key]))];
    html+='<div class="guia-fila"><label>'+label+' <select data-capa="'+key+'"><option value="">Ninguno</option>'+options.map(v=>'<option value="'+v+'" '+(v===id?'selected':'')+'>'+titulosHealing[v]+'</option>').join('')+'</select></label>'+(id&&key!=="sonido"?'<button class="choice" data-audio="'+id+'">Escuchar</button>':'')+'</div>';
   }
   if(propuesta.sonido&&propuesta.sonidos.length){
    html+='<fieldset class="guia-sonidos"><legend>Sonidos que viajarán</legend>';
    for(const [i,id] of propuesta.sonidos.entries()){
     const opciones=eventos.opciones(propuesta).filter(v=>v===id||!propuesta.sonidos.includes(v));
     html+='<div class="guia-fila"><label>Sonido '+(i+1)+' <select data-evento="'+i+'">'+
       opciones.map(v=>'<option value="'+v+'" '+(v===id?'selected':'')+'>'+eventos.banco[v].nombre+'</option>').join('')+
       '</select></label><button type="button" class="choice" data-tipo="evento" data-audio="'+id+'">Escuchar</button></div>';
    }
    html+='</fieldset>';
   }
   html+='<button class="choice" data-otra>Hacer otra propuesta</button>';
  }
  html+='<p role="status" aria-live="polite">'+estado+'</p>';
  if(!biblioteca)html+='<div class="guia-acciones">'+(paso?'<button class="choice" data-volver>Volver</button>':'')+'<button class="primary" data-next '+(ver&&!propuesta.musica&&!propuesta.paisaje&&!propuesta.sonido?'disabled':'')+'>'+(ver?'Aprobar y escuchar':paso===2?'Ver propuesta':'Continuar')+'</button></div>';
  abrirPanel(biblioteca?'Biblioteca de experiencias':ver?'Tu propuesta':q[1],'<div class="guia-wellness">'+html+'</div>');
  const root=el("panelContent");panel.addEventListener("close",cerrarMuestraHealing,{once:true});
  root.onchange=e=>{
   const {capa,evento}=e.target.dataset;
   if(e.target.id==="filtroH")form.intencion=e.target.value;
   else if(capa){
    propuesta[capa]=e.target.value||null;
    if(capa==="paisaje"||capa==="sonido")ajustarPaleta();
   }else if(evento!==undefined)propuesta.sonidos[+evento]=e.target.value;
   pintar();
  };
  root.onclick=e=>{const b=e.target.closest("button");if(!b)return;
   if(b.dataset.o!==undefined){form[q[0]]=q[2][+b.dataset.o];pintar()}
   else if(b.dataset.ficha!==undefined){const x=experienciasHealing[+b.dataset.ficha];propuesta={...form,...x,...preferenciasCapasHealing,sonido:"acontecimientos",semilla:Math.floor(Math.random()*6)};ajustarPaleta();biblioteca=false;paso=3;pintar()}
   else if(b.dataset.audio)escucharMuestraHealing(b,root,eventos)
   else if(b.hasAttribute("data-volver")){paso--;estado="";pintar()}
   else if(b.hasAttribute("data-otra")){generar();pintar()}
   else if(b.hasAttribute("data-next")){if(ver){cerrarMuestraHealing();root.onclick=root.onchange=null;cerrarPanel();aprobarPropuestaHealing(propuesta);aplicarPropuesta(propuesta)}else{if(paso!==2||generar())paso++;pintar()}}
  };
 }
 pintar();
}
