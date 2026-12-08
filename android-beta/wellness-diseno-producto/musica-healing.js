import {fuenteEnVivo,retirarFuente} from "./emision-healing.js";
import {crearDireccion} from "./direccion-canciones-8d.js";
import {montarMesa,mostrarCanciones,estiloMesa} from "./mesa-healing.js";
const segundosChunk=12, SR=48000;
const formato=t=>Math.floor(t/60)+":"+String(Math.floor(t)%60).padStart(2,"0");
let catalogo;
export async function abrirMusica8D(elegir, actual){
  estiloMesa();
  abrirPanel("Elegir canción",'<p data-cargando-canciones role="status">Abriendo biblioteca…</p>');
  const espera=document.querySelector("[data-cargando-canciones]");
  catalogo??=fetch("assets/healing/canciones.json").then(r=>{if(!r.ok)throw Error("Catálogo inaccesible");return r.json()}).catch(e=>{catalogo=null;throw e});
  try{const lista=await catalogo;if(espera.isConnected&&espera.closest("dialog").open)mostrarCanciones(lista,elegir,actual)}
  catch(e){if(espera.isConnected)espera.textContent="No se pudo abrir la biblioteca. "+e.message}
}
export function crearSesionMusica(song){
 const tracks=song.tracks.map((t,i)=>({...t,az:(360*i/song.tracks.length)-180,el:0,r:1.85+.25*(i%3),vol:.8,energy:0,grupo:/voz|coros/i.test(t.name)?"voz":"musica"}));
 const grupos={voz:1,musica:1};
 const direccion=crearDireccion(tracks,song.id);
 const duration=Math.max(...tracks.map(t=>t.frames/SR));
 let offset=0,run=null,mode="Auto",focus=0,solo=-1,closed=false,version=0,seeking=false;
 const time=()=>run?.playing?Math.max(0,Math.min(duration,offset+run.ctx.currentTime-run.start)):offset;
 const $=id=>document.getElementById(id);
 const ui=montarMesa(song,tracks,{
  seleccionar(i){focus=i;sync()},
  modo(m){if(m===mode)return;mode=m;if(m==="Auto")direccion.reiniciar(time());sync();draw()},
  ajustar(k,v){tracks[focus][k]=k==="vol"?v/100:v;aplicarGanancias();draw()},
  bus(k,v){grupos[k]=v/100;aplicarGanancias()},
  solo(){solo=solo===focus?-1:focus;aplicarGanancias();sync()},
  mover(i,az,r){if(mode!=="Manual")return;tracks[i].az=az;tracks[i].r=r;sync();draw()}
 });
 function sync(){ui.ajustar(focus,mode,solo)}
 function estado(texto){ui.estado(texto)}
 function draw(){
   if(closed)return;
   const t=time();ui.dibujar();
   if(!seeking)$("seek").value=t;
   $("time").textContent=formato(t)+" / "+formato(duration);
   $("seek").style.setProperty("--avance",(t/duration*100)+"%");
 }
 function controles(){
   if(closed)return;
   const cargando=run&&!run.playing, sonando=!!run?.playing;
   $("play").disabled=!!cargando;$("seek").disabled=!!cargando;
   $("playGlyph").textContent=sonando?"Ⅱ":"▶";
   $("playState").textContent=cargando?"Preparando…":sonando?"Escuchando":offset?"En pausa":"Reproducir";
   $("play").setAttribute("aria-label",sonando?"Pausar canción":"Reproducir canción");
 }
 function stop(reset){
   const r=run;offset=reset?0:time();++version;run=null;
   if(r){retirarFuente(r.master);r.abort.abort();clearInterval(r.timer);
     const ahora=r.ctx.currentTime;r.master.gain.cancelAndHoldAtTime(ahora);
     r.master.gain.linearRampToValueAtTime(0,ahora+.22);setTimeout(()=>r.ctx.close().catch(()=>{}),290)}
   controles();draw();
 }
 function volumenFinal(i){return tracks[i].vol*grupos[tracks[i].grupo]*(solo===-1||solo===i?1:0)}
 function aplicarGanancias(){run?.layers.forEach(({gain},i)=>gain.gain.setTargetAtTime(volumenFinal(i),run.ctx.currentTime,.035))}
 function volumenMaestro(){if(run?.playing)run.master.gain.setTargetAtTime(+$("master").value/100*.8,run.ctx.currentTime,.08)}
 async function cargar(r,k){
  const list=tracks.slice(),bufs=new Array(list.length);let index=0;
  async function worker(){while(index<list.length){const i=index++,t=list[i];if(k*segundosChunk>=t.frames/SR)continue;
   const url="/musica-healing/"+t.source+"/"+String(k).padStart(3,"0")+".opus";
   for(let intento=0;;intento++){try{const resp=await fetch(url,{signal:r.abort.signal});if(!resp.ok)throw Error("HTTP "+resp.status);bufs[i]=await r.ctx.decodeAudioData(await resp.arrayBuffer());break}
    catch(e){if(r.abort.signal.aborted||intento>=2)throw Error(t.name+" · fragmento "+(k+1)+": "+e.message);await new Promise(ok=>setTimeout(ok,120*(intento+1)))}}}}
  await Promise.all(Array.from({length:3},worker));return bufs
 }
 function emitir(r,bufs,k){if(run!==r)return;const desde=k*segundosChunk,skip=Math.max(0,offset-desde),when=r.start+Math.max(0,desde-offset);
 bufs.forEach((buf,i)=>{if(!buf||skip>=buf.duration)return;const src=r.ctx.createBufferSource();src.buffer=buf;const largo=Math.min(buf.duration-skip,segundosChunk-skip,tracks[i].frames/SR-desde-skip);
 if(largo<=0)return;
 // Cada archivo Opus se decodifica por separado. Llevar ambos bordes a cero
 // evita un escalón entre la última muestra de un archivo y la primera del siguiente.
 const finPista=(k+1)*segundosChunk>=tracks[i].frames/SR;
 const borde=r.ctx.createGain();
 const ataque=Math.min(.003,largo/3),salida=Math.min(finPista?.1:.003,largo/3);
 borde.gain.setValueAtTime(0,when);
 borde.gain.linearRampToValueAtTime(1,when+ataque);
 borde.gain.setValueAtTime(1,when+largo-salida);
 borde.gain.linearRampToValueAtTime(0,when+largo);
 src.connect(borde).connect(r.layers[i].gain);
 src.start(when,skip,largo);src.onended=()=>{src.disconnect();borde?.disconnect()}})}
 function error(r,e){if(run!==r)return;stop(false);estado("La reproducción se detuvo. "+e.message)}
 function adelantar(r){if(r.fetching||!r.playing||r.next*12>=duration||r.next*12-time()>16)return;r.fetching=true;const k=r.next++;
 cargar(r,k).then(bufs=>{if(run!==r)return;if(r.start+k*12-offset<r.ctx.currentTime-.05)throw Error("Las pistas tardaron en cargar. Pulsa Escuchar para continuar.");emitir(r,bufs,k)}).catch(e=>error(r,e)).finally(()=>r.fetching=false)}

 function tick(r){
   if(run!==r)return;
   const t=time();
   if(t>=duration){stop(true);if(mode==="Auto")direccion.reiniciar(0);estado("Fin de la canción.");return}
   if(mode==="Auto")direccion.aplicar(t);
   const when=Math.max(0,r.ctx.currentTime-(r.t0??r.ctx.currentTime));
   const items=tracks.map((tr,i)=>{
     const params=Array(45).fill(0);params.splice(36,9,20,20000,0,1,tr.az,tr.el,tr.r,.7,1);
     return {row:"w"+i,when,params};
   });
   r.motor.port.postMessage({cmd:{op:"pose",items}});adelantar(r);draw();
 }
 async function play(){
   if(run||closed)return;
   const token=++version,ctx=new AudioContext({sampleRate:48000,latencyHint:"playback"});
   const r={ctx,master:ctx.createGain(),layers:[],abort:new AbortController(),playing:false};run=r;
   r.master.gain.value=0;r.master.connect(ctx.destination);
   if(new URLSearchParams(location.search).has("qaHealing")){r.medidor=ctx.createAnalyser();r.master.connect(r.medidor)}
   controles();estado("Cargando instrumentos…");
   try{
     await ctx.resume();const k=Math.floor(offset/segundosChunk);
     const [ask,bufs]=await Promise.all([abrirMotorCapas(r,tracks.length),cargar(r,k),direccion.preparar()]);
     if(token!==version)return;
     // Al buscar al final de un fragmento queda menos audio que el tiempo de decodificación.
     const siguiente=(k+1)*segundosChunk;
     const contiguo=siguiente<duration && siguiente-offset<4 ? await cargar(r,k+1) : null;
     if(token!==version)return;
     for(let i=0;i<tracks.length;i++){
       await ask({stream:i});if(token!==version)return;
       const gain=ctx.createGain();
       gain.gain.value=volumenFinal(i);gain.connect(r.motor,0,i);
       r.layers.push({gain});
     }
     r.start=ctx.currentTime+.18;r.playing=true;fuenteEnVivo(r.master);r.next=contiguo?k+2:k+1;
     r.master.gain.setValueAtTime(0,r.start);r.master.gain.linearRampToValueAtTime(+$("master").value/100*.8,r.start+1.4);
     emitir(r,bufs,k);if(contiguo)emitir(r,contiguo,k+1);tick(r);r.timer=setInterval(()=>tick(r),65);controles();estado("");
   }catch(e){error(r,e)}
 }
 const seek=$("seek");
 const marcar=()=>{seeking=true},soltar=()=>{seeking=false};
 seek.max=duration;seek.value=0;seek.setAttribute("aria-label","Posición en la canción");
 seek.addEventListener("pointerdown",marcar);seek.addEventListener("pointercancel",soltar);seek.addEventListener("pointerup",soltar);
 document.querySelector(".transport-title small").textContent=song.name;
 $("master").addEventListener("input",volumenMaestro);
 if(new URLSearchParams(location.search).has("qaHealing"))window.medirCancionHealing=()=>run?.playing?{
   capas:run.layers.length,pico:(()=>{const a=new Float32Array(run.medidor.fftSize);run.medidor.getFloatTimeDomainData(a);return Math.max(...a.map(Math.abs))})(),
   t:time(),modo:mode,grupos:{...grupos},nivelesEfectivos:tracks.map((_,i)=>volumenFinal(i))
 }:null;
 sync();controles();draw();
 return {
   id:song.id,dibujar:draw,alternar:()=>run?stop(false):play(),
   buscar(v){seeking=false;const seguir=!!run;stop(false);offset=v>=duration?0:v;if(mode==="Auto")direccion.reiniciar(offset);draw();if(seguir)play()},
   destruir(){closed=true;stop(true);$("master").removeEventListener("input",volumenMaestro);
     seek.removeEventListener("pointerdown",marcar);seek.removeEventListener("pointercancel",soltar);seek.removeEventListener("pointerup",soltar);
     seek.removeAttribute("style");ui.destruir();if(window.medirCancionHealing)delete window.medirCancionHealing}
 };
}
