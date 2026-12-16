import {abrirNativo} from "./motor-nativo-beta.js";

function perfilCaraNuca(az, elevacion, radio, brillo, ganancia) {

  const rad = Math.PI / 180;

  const eje = Math.cos(az * rad) * Math.cos(elevacion * rad);

  const frente = Math.max(0, eje);

  const centro = frente ** 16;

  const ancho = Math.abs(eje) ** 4;

  const punta = Math.abs(eje) ** 20;

  const nivel = Math.sign(eje) * (1.5 * ancho + .9 * punta) + 1.4 * frente ** 3 + .65 * centro;

  const agudos = Math.sign(eje) * (1.2 * ancho + .7 * punta) + .85 * centro;

  // Fixed headroom at the loudest frontal position. The user's fader remains independent.

  return [radio - Math.min(.12,radio*.5)*centro, Math.max(-1, Math.min(1, brillo + agudos / 3)),

    ganancia * 10 ** ((nivel - 4.45) / 20)];

}

import {fuenteEnVivo,retirarFuente} from "./emision-healing.js";

import {crearDireccion} from "./reproduccion-grabada.js";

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

 const grupos={voz:1,musica:1};const ajusteTema=({"ancestral-forest-awakening": 0.446684, "ancestral-resonance": 0.446684, "ancient-forest-meditation": 0.524807, "breath-of-the-sacred-mountains": 0.484172, "mountain-breath": 0.57544, "night-of-the-dunes": 0.530884, "ocean-of-quartz": 0.595662, "resonant-laboratory": 0.582103, "sacred-mountain-sound-bath": 0.416869, "the-final-resonance": 0.446684,"canopy-silence": 0.467735, "forest-rain": 0.489779, "garden-pond-nocturne": 0.380189, "high-valley-stream-version-2": 0.451856, "high-valley-stream": 0.436516, "limestone-stream": 0.501187, "nighttime-waves": 0.451856, "stream-resonance": 0.467735, "wind-through-dry-grass": 0.467735, "winter-pines-and-ice-creek": 0.506991})[song.id]??1;

 let regreso=null;

 const direccion=crearDireccion(tracks,song.id);

 const duration=Math.max(...tracks.map(t=>t.frames/SR));

 let offset=0,run=null,mode="Auto",focus=0,solo=-1,closed=false,version=0,seeking=false;

 let vueltas=0;

 const time=()=>run?.playing?Math.max(0,offset+run.ctx.currentTime-run.start)%duration:offset;

 const $=id=>document.getElementById(id);

 let avisoAnterior="";const ui=montarMesa({...song,versionGrabada:direccion.version},tracks,{

  async sonar(){if(!run&&!closed)await play();return !!run?.playing&&!closed},
  seleccionar(i){focus=i;if(solo>=0)solo=i;sync()},

  modo(m){if(m===mode)return;mode=m;if(m==="Auto"){tracks.forEach(tr=>{tr.vol=.8});solo=-1;aplicarGanancias();regreso={t:performance.now()/1000,inicio:tracks.map(tr=>[tr.az,tr.el,tr.r]),duracion:0};direccion.reiniciar(time(),time()+vueltas*duration)}else regreso=null;sync();draw()},

  ajustar(k,v){tracks[focus][k]=k==="vol"?v/100:v;aplicarGanancias();draw()},

  bus(k,v){grupos[k]=v/100;aplicarGanancias()},

  solo(){solo=solo===focus?-1:focus;aplicarGanancias();sync()},

  mover(i,az,r){if(mode!=="Manual")return;const h=tracks[i].r*Math.sin(tracks[i].el*Math.PI/180);tracks[i].az=az;tracks[i].el=Math.atan2(h,r)*180/Math.PI;tracks[i].r=Math.hypot(h,r);sync();draw()}

 });

 function sync(){ui.ajustar(focus,mode,solo);avisoSolo()}

 function avisoSolo(){

   const t=time(),k=Math.floor(t/segundosChunk);

   const nivel=run?.picos.get(k)?.[solo]?.[Math.floor((t%segundosChunk)*4)];

   const texto=solo<0?"":"Solo · "+tracks[solo].name+(!volumenFinal(solo)||+$("master").value===0?" · Volumen en cero":nivel<0.0001?" · Sin señal en este tramo":"");

   if(texto!==avisoAnterior){avisoAnterior=texto;estado(texto)}

 }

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

   if(r){r.nativo?.cerrar().catch(console.error);retirarFuente(r.master);r.abort.abort();clearInterval(r.timer);

     const ahora=r.ctx.currentTime;r.master.gain.cancelAndHoldAtTime(ahora);

     r.master.gain.linearRampToValueAtTime(0,ahora+.22);setTimeout(()=>r.ctx.close().catch(()=>{}),290)}

   controles();draw();

 }

 function volumenFinal(i){return ajusteTema*tracks[i].vol*grupos[tracks[i].grupo]*(solo===-1||solo===i?1:0)}

 function aplicarGanancias(){run?.layers.forEach(({gain},i)=>gain.gain.setTargetAtTime(volumenFinal(i),run.ctx.currentTime,.035))}

 function volumenMaestro(){if(muestraDescenso)muestraDescenso.volume=+$("master").value/100;if(run?.playing)run.master.gain.setTargetAtTime(+$("master").value/100*.8,run.ctx.currentTime,.08)}

 async function cargar(r,k){

  const list=tracks.slice(),bufs=new Array(list.length);let index=0;

  async function worker(){while(index<list.length){const i=index++,t=list[i];if(k*segundosChunk>=t.frames/SR)continue;

   const url=song.mp3Local ? "assets/healing/temas-dic15/"+t.source+"/"+String(k).padStart(3,"0")+".mp3" : "/musica-healing/"+t.source+"/"+String(k).padStart(3,"0")+".opus";

   for(let intento=0;;intento++){try{const resp=await fetch(url,{signal:r.abort.signal});if(!resp.ok)throw Error("HTTP "+resp.status);bufs[i]=await r.ctx.decodeAudioData(await resp.arrayBuffer());break}

    catch(e){if(r.abort.signal.aborted||intento>=2)throw Error(t.name+" · fragmento "+(k+1)+": "+e.message);await new Promise(ok=>setTimeout(ok,120*(intento+1)))}}}}

  await Promise.all(Array.from({length:3},worker));r.picos.set(k,Array.from(bufs,b=>{

     const p=new Float32Array(48);

     if(b)for(let c=0;c<b.numberOfChannels;c++){

       const a=b.getChannelData(c);

       for(let j=0;j<a.length;j+=16){const slot=Math.floor(j*4/b.sampleRate);if(Math.abs(a[j])>p[slot])p[slot]=Math.abs(a[j])}

     }

     return p

   }));return bufs

 }

 async function prepararFragmento(r,k){

   const bufs=await cargar(r,k);if(run!==r)return [];

   return r.nativo.preparar(bufs,k,Math.max(0,offset-k*segundosChunk));

 }

 function error(r,e){if(run!==r)return;stop(false);estado("La reproducción se detuvo. "+e.message)}

 function adelantar(r){

   if(r.fetching||!r.playing)return;

   if(r.next*segundosChunk>=duration){r.next=0;r.ciclo++}

   const k=r.next,cuando=r.start+r.ciclo*duration+k*segundosChunk-offset;

   if(cuando-r.ctx.currentTime>16)return;

   r.fetching=true;r.next++;

   cargar(r,k).then(bufs=>run===r?r.nativo.preparar(bufs,k,0):[])

    .then(items=>{if(run!==r)return;if(cuando<r.ctx.currentTime-.05)throw Error("Las pistas tardaron en cargar. Pulsa Escuchar para continuar.");return r.nativo.iniciar(items,cuando)})

    .catch(e=>error(r,e)).finally(()=>r.fetching=false);

 }

 function tick(r){

   if(run!==r)return;

   const t=time();

   const n=Math.floor(Math.max(0,offset+r.ctx.currentTime-r.start)/duration);

   if(n>r.vuelta){vueltas+=n-r.vuelta;r.vuelta=n;}
     if(mode==="Auto"){

     direccion.aplicar(t,t+vueltas*duration);

     if(regreso){

      if(!regreso.duracion){
        regreso.duracion=Math.max(0.1,...tracks.map((tr,i)=>{
          const [az,el,r]=regreso.inicio[i],da=((tr.az-az+540)%360)-180;
          return Math.max(Math.hypot(da,tr.el-el)/22,Math.abs(tr.r-r)/.2)*1.5;
        }));
      }
      const u=Math.min(1,Math.max(0,(performance.now()/1000-regreso.t)/regreso.duracion));
      if(u===1) regreso=null;
      else {
        const peso=u*u*(3-2*u),rad=Math.PI/180;
        const xyz=(a,e,r)=>[Math.cos(a*rad)*Math.cos(e*rad)*r,Math.sin(a*rad)*Math.cos(e*rad)*r,Math.sin(e*rad)*r];
        tracks.forEach((tr,i)=>{
          const a=xyz(...regreso.inicio[i]),b=xyz(tr.az,tr.el,tr.r),[x,y,z]=a.map((v,k)=>v+(b[k]-v)*peso);
          tr.az=Math.atan2(y,x)/rad;tr.el=Math.atan2(z,Math.hypot(x,y))/rad;tr.r=Math.hypot(x,y,z);
        });
      }
     }

   }

   const when=Math.max(0,r.ctx.currentTime-(r.t0??r.ctx.currentTime));

   const items=tracks.map((tr,i)=>{

     const [radio,brillo,ganancia]=perfilCaraNuca(tr.az,tr.el,tr.r,0,1);

     const params=Array(45).fill(0);params.splice(36,9,20,20000,brillo,ganancia,tr.az,tr.el,radio,.7,1);

     return {row:"w"+i,when,params};

   });

   r.nativo.tick(items,tracks.map((_,i)=>volumenFinal(i)*.8*(+$("master").value/100)*Math.max(0,Math.min(1,(r.ctx.currentTime-r.start)/1.4)))).catch(e=>error(r,e));adelantar(r);avisoSolo();draw();

 }

 async function play(){
   muestraDescenso?.pause();

   if(run||closed)return;

   const token=++version,ctx=new AudioContext({sampleRate:48000,latencyHint:"playback"});

   const r={ctx,master:ctx.createGain(),layers:[],picos:new Map(),abort:new AbortController(),playing:false};run=r;

   r.master.gain.value=0;r.master.connect(ctx.destination);

   if(new URLSearchParams(location.search).has("qaHealing")){r.medidor=ctx.createAnalyser();r.master.connect(r.medidor)}

   controles();estado("Cargando instrumentos…");

   try{

     await ctx.resume();const k=Math.floor(offset/segundosChunk);

     r.nativo=await abrirNativo(ctx,tracks.length);

     if(token!==version){await r.nativo.cerrar();return}

     await direccion.preparar();

     const inicial=await prepararFragmento(r,k);

     const ultimo=(k+1)*segundosChunk>=duration;

     const proximo=ultimo?await r.nativo.preparar(await cargar(r,0),0,0):await prepararFragmento(r,k+1);

     if(token!==version)return;

     r.start=ctx.currentTime+.35;r.playing=true;r.next=ultimo?1:k+2;r.ciclo=ultimo?1:0;r.vuelta=0;

     tick(r);await r.nativo.iniciar(inicial,r.start);

     if(proximo.length)await r.nativo.iniciar(proximo,r.start+(ultimo?duration:(k+1)*segundosChunk)-offset);

     if(token!==version)return;

     fuenteEnVivo(r.master,true);r.timer=setInterval(()=>tick(r),65);controles();estado("");avisoAnterior="";avisoSolo();

   }catch(e){error(r,e)}

 }


 let muestraDescenso=null;
 if(song.id==="night-of-the-dunes"){
   const boton=document.createElement("button");
   boton.type="button";boton.setAttribute("data-prueba-descenso","");
   const label="Probar descenso frontal · 7 s";
   boton.textContent=label;
   document.querySelector(".mh-modos").after(boton);
   muestraDescenso=new Audio("assets/healing/dunes-descenso-frontal.wav");
   muestraDescenso.preload="none";
   muestraDescenso.onended=muestraDescenso.onpause=()=>{boton.textContent=label};
   boton.onclick=async()=>{
     if(!muestraDescenso.paused){muestraDescenso.pause();return}
     if(run)stop(false);
     muestraDescenso.volume=+$("master").value/100;
     muestraDescenso.currentTime=0;
     try{await muestraDescenso.play();boton.textContent="Detener prueba"}
     catch(e){estado("No se pudo reproducir la prueba de descenso.")}
   };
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

   buscar(v){seeking=false;const seguir=!!run;stop(false);offset=v>=duration?0:v;if(mode==="Auto")direccion.reiniciar(offset,offset+vueltas*duration);draw();if(seguir)play()},

   destruir(){muestraDescenso?.pause();closed=true;stop(true);$("master").removeEventListener("input",volumenMaestro);

     seek.removeEventListener("pointerdown",marcar);seek.removeEventListener("pointercancel",soltar);seek.removeEventListener("pointerup",soltar);

     seek.removeAttribute("style");ui.destruir();if(window.medirCancionHealing)delete window.medirCancionHealing}

 };

}

