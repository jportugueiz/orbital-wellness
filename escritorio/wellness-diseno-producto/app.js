"use strict";
let bancoWellness;
const cargaRecorridos=import("../prototipos/wellness_facil/assets/iah-extra/recorridos-wellness.js").then(modulo=>bancoWellness=modulo);
const el=id=>document.getElementById(id);
const zoneNames={healing:"Sound Healing",bano:"Baño de frecuencias",estudio:"Estudio"};
const params=new URLSearchParams(location.search);
if(["mineral","tinta"].includes(params.get("skin")))document.body.dataset.skin=params.get("skin");
const panel=el("panel");
let panelTrigger;
function abrirPanel(title,html){
  if(!panel.open)panelTrigger=document.activeElement;
  el("panelTitle").textContent=title;
  el("panelContent").innerHTML=html;
  if(!panel.open)panel.showModal();
}
function cerrarPanel(){if(panel.open)panel.close()}
panel.addEventListener("close",()=>{
  if(panel.open)return;
  el("panelContent").onclick=el("panelContent").onchange=null;el("panelContent").replaceChildren();
  if(panelTrigger?.isConnected)panelTrigger.focus();
});
el("closePanel").onclick=cerrarPanel;
panel.addEventListener("click",e=>{if(e.target===panel)cerrarPanel()});
const mediaDemo=name=>"assets/"+name+".mp3";
globalThis.mediaDemo=mediaDemo;
const emisionHealing=import("./emision-healing.js");
const eventosHealing=import("./acontecimientos-healing.js");
let activeHealing=null, playing=false,busy=false,pausedAt=0,total=0,run=null,entrada=0,epoch=0;
let mesaMusica=null;
const canalIds=["music","bed","eventLevel"], capas=["musica","paisaje","sonido"];
const eventRow=document.createElement("label");eventRow.className="mixrow";eventRow.innerHTML='<span><b>Acontecimientos</b><small id="eventName"></small></span><output id="eventValue"></output><input type="range" id="eventLevel" aria-label="Volumen de acontecimientos" min="0" max="100" value="65">';document.querySelector(".mix").append(eventRow);
const lib=document.createElement("button");lib.type="button";lib.className="sessionButton";lib.textContent="Biblioteca de experiencias";el("guide").after(lib);
const preferenciasCapasHealing={};
const selectoresHealing=document.createElement("div");
selectoresHealing.className="selectores-capas-healing";
document.querySelector(".mix").before(selectoresHealing);
for(const [key,titulo] of [["musica","Música"],["paisaje","Paisaje"]]){
 const label=document.createElement("label"),selector=document.createElement("select");
 label.textContent=titulo;
 selector.dataset.capaMesa=key;
 selector.add(new Option("Elegir "+titulo.toLowerCase()+"…",""));
 selector.add(new Option(key==="musica"?"Sin música":"Sin paisaje","ninguno"));
 for(const id of new Set(experienciasHealing.map(x=>x[key])))selector.add(new Option(titulosHealing[id],id));
 label.append(selector);selectoresHealing.append(label);
 selector.onchange=async()=>{
  const valor=selector.value;
  if(!valor){delete preferenciasCapasHealing[key];return}
  preferenciasCapasHealing[key]=valor==="ninguno"?null:valor;
  const p={nombre:"Mi experiencia",intencion:"Descansar",intensidad:"Suave",minutos:10,musica:null,paisaje:null,sonidos:[],...activeHealing,...preferenciasCapasHealing};
  if(key==="paisaje"&&p.sonido){const eventos=await eventosHealing;p.sonidos=eventos.paleta({...p,sonidos:null})}
  const continuar=playing||busy, tiempo=tiempoHealing();
  aplicarPropuesta(p,continuar,tiempo);
 };
}
function reflejarCapasHealing(p){
 for(const s of selectoresHealing.querySelectorAll("select"))s.value=p[s.dataset.capaMesa]||"ninguno";
}
function tiempoHealing(){return playing&&run?Math.min(total,Math.max(0,pausedAt+run.ctx.currentTime-entrada)):pausedAt}
function formatTiempo(n){return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}
function levels(){
 canalIds.forEach((id,i)=>{const gain=+el(id).value/100;el(["musicValue","bedValue","eventValue"][i]).textContent=el(id).value+" %";if(run?.layers[i])run.layers[i].user=gain});
 if(run)run.master.gain.setTargetAtTime(el("master").value/100,run.ctx.currentTime,.04);
 if(el("nivelFoto")){const v=el(el("nivelFoto").dataset.track).value;el("nivelFoto").value=v;el("valorFoto").textContent=v+" %"}
}
[...canalIds,"master"].forEach(id=>el(id).addEventListener("input",levels));
let arrastrandoTiempo=false;el("seek").onpointerdown=()=>arrastrandoTiempo=true;el("seek").onpointerup=el("seek").onpointercancel=()=>arrastrandoTiempo=false;
let modulo;
async function abrirMotorCapas(r,numero){
 const {crearCampo}=await import("./campo-nativo.js");
 const c=await crearCampo(r.ctx,e=>console.error("Motor Wellness",e));
 if(run!==r){await c.cerrar();throw Error("La sesión terminó")}
 r.campoNativo=c;c.volumen(()=>r.master.gain.value);
 r.motor={nodoNativo:true,port:{postMessage({cmd}){if(cmd.op==="pose")c.posiciones(cmd.items.map(it=>[+it.row.slice(1),...it.params.slice(40,43)]))}}};
 return async()=>true;
}
async function prepararMotor(r){
 const [ask,bucle]=await Promise.all([abrirMotorCapas(r,5),import("./bucle-audio.js")]),node=r.motor;
 await Promise.all(capas.slice(0,2).map(async (key,i)=>{const id=activeHealing?.[key];if(!id)return;const resp=await fetch(archivoHealing(id));if(!resp.ok)throw Error(titulosHealing[id]);const buf=nivelarOrbital(await r.ctx.decodeAudioData(await resp.arrayBuffer()),resp.url||archivoHealing(id));await ask({stream:i});const src=r.ctx.createBufferSource(),g=r.ctx.createGain();src.loopStart=bucle.prepararBucle(buf,.65);src.buffer=buf;src.loop=true;await r.campoNativo.precargar(buf);g.gain.value=0;src.connect(g).connect(node,0,i);r.layers[i]={src,g,user:+el(canalIds[i]).value/100,posicionBucle:bucle.posicionBucle}}));
 const eventos=await eventosHealing;await eventos.preparar(r,activeHealing,ask);r.eventos=eventos;
}

function unirOrbital(a,b,u){
 if(u<=0)return a.slice();if(u>=1)return b.slice();
 const rad=Math.PI/180,xyz=([az,el,r])=>[Math.sin(az*rad)*Math.cos(el*rad)*r,Math.sin(el*rad)*r,Math.cos(az*rad)*Math.cos(el*rad)*r];
 const A=xyz(a),B=xyz(b);
 const q=u*u*(3-2*u);
 const [x,y,z]=A.map((v,i)=>v+q*(B[i]-v));return [Math.atan2(x,z)/rad,Math.atan2(y,Math.hypot(x,z))/rad,Math.hypot(x,y,z)];
}
function duracionOrbital(a,b){
 const giro=Math.abs(((b[0]-a[0])%360+540)%360-180);
 return Math.max(.35,Math.hypot(giro,b[1]-a[1])/65,Math.abs(b[2]-a[2])/1.1);
}
let controlLibre=false, fijas=[], retornos=[], relojInicio=0;
const modosHealing=document.createElement('div');
modosHealing.className='control-orbital';
modosHealing.innerHTML='<button type="button" aria-pressed="true">Auto</button><button type="button" aria-pressed="false">Manual</button>';
selectoresHealing.before(modosHealing);
function objetivoHealing(i,t){
 if(i===2){
 const e=run?.acontecimientos?.find(e=>t>=e.inicio&&t<e.inicio+e.duracion);
 if(e){const u=(t-e.inicio)/e.duracion;return [e.origen+180*u,9+23*Math.sin(Math.PI*u),1.5+.3*Math.sin(Math.PI*u)]}
 }
 const p=originalHealing(i,t);
 return [p.az*180/Math.PI,p.alt,p.dist];
}
function posicionHealing(i,t){
 if(controlLibre)return fijas[i]??objetivoHealing(i,t);
 const dest=objetivoHealing(i,t),r=retornos[i];
 if(!r)return dest;
 const u=Math.min(1,Math.max(0,t-relojInicio)/r.d);
 if(u>=1){retornos[i]=null;return dest}
 return unirOrbital(r.a,dest,u);
}
function trayectoria(i,t){
 const [az,alt,dist]=posicionHealing(i,t);
 return {az:az*Math.PI/180,alt,dist}
}
Array.from(modosHealing.children).forEach((b,k)=>b.onclick=()=>{
 if(controlLibre===!!k)return;
 const t=tiempoHealing();
 if(k)fijas=[0,1,2].map(i=>posicionHealing(i,t));
 else{relojInicio=t;retornos=fijas.map((a,i)=>({a,d:duracionOrbital(a,objetivoHealing(i,t))}))}
 controlLibre=!!k;
 Array.from(modosHealing.children).forEach((n,j)=>n.setAttribute('aria-pressed',String(k===j)));
 el('dial').classList.toggle('libre-orbital',controlLibre);
 document.querySelector('.orientation').textContent=k?'Arrastra cada sonido':'Toca una foto para ajustar';
 draw();
});
function originalHealing(i,t){
 const velocidad={"Suave":.58,"Medio":.78,"Envolvente":1,"Extremo":1}[activeHealing?.intensidad]||.58;
 const p=bancoWellness?.recorridoPista(t,i,velocidad);
 return p?{az:p.az*Math.PI/180,alt:p.altura,dist:p.distancia}:{az:0,alt:0,dist:1.65};
}
function actualizarMotor(r){
 if(r!==run)return;const t=tiempoHealing();
 if(t>=total){pause();pausedAt=total;draw();updateTransport();return}
 const items=[];r.layers.forEach((track,i)=>{if(!track)return;const p=trayectoria(i,t),params=new Array(45).fill(0);params.splice(36,9,20,20000,0,1,p.az*180/Math.PI%360,p.alt,p.dist,.7,1);items.push({row:"w"+i,when:Math.max(0,r.ctx.currentTime-(r.t0??r.ctx.currentTime)),params});
 const freq={"Suave":35,"Medio":24,"Envolvente":15}[activeHealing.intensidad],event=i===2?Math.max(0,Math.cos(t*2*Math.PI/freq))**3:1;
 const margen=activeHealing.intensidad==="Extremo"?.62:1;
 const objetivo=track.user*event*margen*Math.min(1,(total-t)/.3);
 if(r.campoNativo){
   const ahora=r.ctx.currentTime,dt=ahora-(track.ultima??ahora);
   track.ultima=ahora;
   track.real=(track.real??0)+(objetivo-(track.real??0))*(-Math.expm1(-dt/.08));track.g.nivelEn=()=>track.real;
 }else track.g.gain.setTargetAtTime(objetivo,r.ctx.currentTime,.08)});
 const eventos=r.eventos?.actualizar(r,t)||[];
 if(controlLibre||retornos[2])for(const item of eventos)item.params.splice(40,3,...posicionHealing(2,t));
 items.push(...eventos);
 r.motor.port.postMessage({cmd:{op:"pose",items}});
}
function cerrarRun(r){if(!r)return;emisionHealing.then(m=>m.retirarFuente(r.master));clearInterval(r.timer);const t=r.ctx.currentTime;r.master.gain.cancelAndHoldAtTime(t);r.master.gain.linearRampToValueAtTime(0,t+.25);setTimeout(()=>(r.campoNativo?r.campoNativo.cerrar():r.ctx.close()).catch(()=>{}),330)}
async function start(){if(busy||!activeHealing)return;busy=true;const token=++epoch;const ctx=new AudioContext({sampleRate:48000,latencyHint:"playback"}),r={ctx,master:ctx.createGain(),layers:[]};run=r;r.master.gain.value=0;r.master.connect(ctx.destination);updateTransport();
 try{await ctx.resume();await Promise.all([prepararMotor(r),cargaRecorridos]);if(token!==epoch)return;if(pausedAt>=total-.05)pausedAt=0;entrada=ctx.currentTime+.05;r.layers.forEach(x=>x.src.start(entrada,x.posicionBucle(pausedAt,x.src.buffer.duration,x.src.loopStart)));r.programarEventos?.(pausedAt,entrada);playing=true;emisionHealing.then(m=>{if(run===r)m.fuenteEnVivo(r.master,true)});levels();r.master.gain.cancelScheduledValues(ctx.currentTime);r.master.gain.setValueAtTime(0,entrada);r.master.gain.linearRampToValueAtTime(+el("master").value/100,entrada+(activeHealing.intensidad==="Extremo"?.42:1.4));actualizarMotor(r);r.timer=setInterval(()=>actualizarMotor(r),70);draw()}
 catch(e){if(token===epoch){cerrarRun(r);run=null;el("subtitle").textContent="No se pudo iniciar la escucha. "+e.message;playing=false}}
 finally{if(token===epoch){busy=false;updateTransport()}}}
function pause(){const t=tiempoHealing();++epoch;busy=false;playing=false;pausedAt=t;const r=run;run=null;cerrarRun(r);updateTransport();draw()}
function updateTransport(){el("play").disabled=!activeHealing||!capas.some(k=>activeHealing[k])||busy;el("seek").disabled=!activeHealing;el("playGlyph").textContent=playing?"Ⅱ":"▶";el("playState").textContent=busy?"Preparando audio…":playing?"Escuchando":!activeHealing?"Sin experiencia":pausedAt>=total?"Terminada":pausedAt?"En pausa":"Escuchar";el("play").setAttribute("aria-label",playing?"Pausar":"Escuchar experiencia")}
el("play").onclick=()=>mesaMusica?mesaMusica.alternar():playing?pause():start();el("seek").onchange=e=>{if(mesaMusica){mesaMusica.buscar(+e.target.value);return}const resume=playing;pause();pausedAt=+e.target.value;draw();if(resume)start()};
function aplicarPropuesta(p,reproducir=true,posicion=0){pause();retornos=[];reflejarCapasHealing(p);activeHealing={...p,sonidos:[...(p.sonidos??[])]};pausedAt=posicion;total=p.minutos*60;el("seek").max=total;document.querySelector(".sessionhead h1").textContent=p.nombre;el("subtitle").textContent=[p.intencion,p.minutos+" min",p.intensidad].join(" · ");document.querySelector(".transport-title small").textContent=p.nombre;
 canalIds.forEach((id,i)=>{el(id).closest("label").hidden=!p[capas[i]];el(id).closest("label").querySelector("small").textContent=titulosHealing[p[capas[i]]]||""});
 el("waveform").style.visibility="visible";document.querySelector(".cover").hidden=false;document.querySelector(".cover img").src=portadaFotoHealing(p.paisaje);levels();draw();updateTransport();if(reproducir)start()}
el("guide").onclick=()=>{pause();mostrarGuia()};lib.onclick=()=>{pause();mostrarGuia(true)};
el("info").onclick=()=>abrirPanel("Cómo escuchar","<p>Elige una experiencia o crea la tuya. Puedes probar cada capa antes de aprobarla. Durante la escucha, toca su foto para ajustar el volumen.</p>");
const NS="http://www.w3.org/2000/svg";
function svg(parent,tag,attrs,text){
  const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(text)n.textContent=text;parent.append(n);return n;
}
const marks=el("engraving"),toRad=Math.PI/180;
function polar(a,r){return [280+Math.sin(a*toRad)*r,280-Math.cos(a*toRad)*r]}
for(let i=0;i<180;i++){const a=polar(i*2,249),b=polar(i*2,i%15===0?236:i%5===0?241:245);svg(marks,"line",{class:"tick",x1:a[0],y1:a[1],x2:b[0],y2:b[1],opacity:i%5===0?.85:.42})}
for(const r of [65,117,172,225,256])svg(marks,"circle",{class:"ring",cx:280,cy:280,r,opacity:r===256?.8:.4,"stroke-dasharray":r===172?"2 5":"none"});
for(let i=0;i<8;i++){const a=polar(i*45,54),b=polar(i*45,225);svg(marks,"line",{class:"gridline",x1:a[0],y1:a[1],x2:b[0],y2:b[1]})}
for(const [s,x,y] of [["FRENTE",280,62],["ATRÁS",280,507],["I",65,284],["D",495,284]])svg(marks,"text",{class:"axistxt",x,y,"text-anchor":"middle"},s);
const ink=document.body.dataset.skin==="mineral"?["#e3cb91","#8edac3"]:["#8ce5d7","#f1c69e"];
const routes=el("routes"),spots=el("spots");
el("dial").setAttribute("role","group");
document.querySelector(".orientation").textContent="Toca una foto para ajustar";
const fotoFondo=()=>portadaFotoHealing(activeHealing?.paisaje);
function abrirSonido(i){
  if(!activeHealing?.[capas[i]])return;const id=canalIds[i],nombre=titulosHealing[activeHealing[capas[i]]];
  abrirPanel(nombre,'<div class="fotoajuste"><img src="'+portadaFotoHealing(activeHealing[capas[i]])+'" alt=""><label for="nivelFoto">Volumen de '+nombre+'</label><output id="valorFoto">'+el(id).value+' %</output><input id="nivelFoto" data-track="'+id+'" type="range" min="0" max="100" value="'+el(id).value+'"><button class="primary" id="listoFoto">Listo</button></div>');
  el("nivelFoto").oninput=e=>{el(id).value=e.target.value;levels()};
  el("listoFoto").onclick=cerrarPanel;
}
ink.push("#c5a6ea");
const nodes=ink.map((color,i)=>{
  const trace=svg(routes,"path",{class:"trace",style:"stroke:"+color,opacity:i?.58:.83,"stroke-dasharray":i?"3 5":"none"});
  const g=svg(spots,"g",{class:"soundpoint",role:"button",tabindex:0});
  const hit=svg(g,"circle",{fill:"transparent",class:"hit"});
  const rim=svg(g,"circle",{fill:"#213334",stroke:color,"stroke-width":2.5,class:"rim"});
  const clip=svg(el("dial").querySelector("defs"),"clipPath",{id:"fotoclip"+i});
  const mask=svg(clip,"circle",{});
  const pic=svg(g,"image",{href:i?fotoFondo():"assets/valle.webp","clip-path":"url(#fotoclip"+i+")",preserveAspectRatio:"xMidYMid slice"});
  const name=i?"Mar":"High Valley",label=svg(g,"text",{class:"tag","text-anchor":"middle"},name);
  g.setAttribute("aria-label","Ajustar volumen de "+name);
  let toque;
  g.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    toque={id:e.pointerId,x:e.clientX,y:e.clientY};g.setPointerCapture(e.pointerId);
  };
  g.onpointermove=e=>{
    if(!controlLibre||!toque||toque.id!==e.pointerId)return;
    if(!toque.movida&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<4)return;
    toque.movida=true;
    const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(el('dial').getScreenCTM().inverse());
    const dx=q.x-280,dy=280-q.y;
    fijas[i]=[Math.atan2(dx,dy)*180/Math.PI,fijas[i][1],Math.min(3,Math.hypot(dx,dy)/65)];
    draw();
  };
  g.onpointercancel=g.onlostpointercapture=()=>{toque=null};
  g.onpointerup=e=>{
    if(!toque||e.pointerId!==toque.id)return;
    const pulsado=!toque.movida&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<14;
    toque=null;if(pulsado&&!panel.open)abrirSonido(i);
  };
  g.onclick=e=>{if(!e.detail&&!panel.open)abrirSonido(i)};
  g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();abrirSonido(i)}};
  return {g,label,pic,mask,rim,hit,trace};
});
let escala=1,separacion=62;
function dimensionarSonidos(){
  const w=el("dial").getBoundingClientRect().width;if(!w)return;
  escala=560/w;
  const radio=(w<430?25:28)*escala;
  separacion=2*radio+12*escala;
  for(const {pic,mask,rim,hit,label} of nodes){
    hit.setAttribute("r",Math.max(radio+3*escala,30*escala));rim.setAttribute("r",radio);mask.setAttribute("r",radio-2*escala);
    for(const a of ["x","y"])pic.setAttribute(a,-radio);
    for(const a of ["width","height"])pic.setAttribute(a,2*radio);
    label.setAttribute("y",radio+14*escala);label.style.fontSize=(13*escala)+"px";
  }
  draw();
}
const bars=globalThis.ondaValle||[];
const wave=el("waveform");
bars.forEach((v,i)=>{const h=1+v*32;svg(wave,"rect",{x:i*720/bars.length,y:(40-h)/2,width:Math.max(1,720/bars.length-1),height:h,rx:1,fill:"currentColor",opacity:.64})});
const playhead=svg(wave,"line",{x1:0,x2:0,y1:0,y2:40,stroke:"var(--accent)","stroke-width":3});
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let animFrame=0;
function draw(){
  cancelAnimationFrame(animFrame);
  if(mesaMusica){mesaMusica.dibujar();return}
  const t=tiempoHealing();
  const move=t;
  const pos=nodes.map((_,i)=>{const q=trayectoria(i,move),r=q.dist*65*Math.cos(q.alt*toRad);return [280+Math.sin(q.az)*r,280-Math.cos(q.az)*r]});
  const ventana=Math.floor(move/4)*4;
  if(activeHealing && bancoWellness)nodes.forEach((n,i)=>{
    const clave=ventana+"-"+activeHealing.intensidad;
    if(n.trace.dataset.ventana===clave)return;
    n.trace.dataset.ventana=clave;
    const puntos=Array.from({length:33},(_,k)=>{
      const p=originalHealing(i,ventana+k*.75), r=p.dist*65*Math.cos(p.alt*toRad);
      return [(280+Math.sin(p.az)*r).toFixed(1),(280-Math.cos(p.az)*r).toFixed(1)].join(" ");
    });
    n.trace.setAttribute("d","M"+puntos.join("L"));
  });
  // Al cruzarse dos fichas, el rótulo de la superior se lee por encima de ambas.
  const radio = (separacion - 12 * escala) / 2;
  const proximas = Math.abs(pos[0][0] - pos[1][0]) < radio + 58 * escala
    && Math.abs(pos[0][1] - pos[1][1]) < 2 * radio + 20 * escala;
  const superior = pos[0][1] <= pos[1][1] ? 0 : 1;
  nodes.forEach(({g,label,pic},i)=>{
    const id=activeHealing?.[capas[i]];const activos=i===2?(run?.acontecimientos||[]).filter(e=>t>=e.inicio&&t<e.inicio+e.duracion):[];g.style.display=id&&(i!==2||activos.length)?"":"none";if(!id)return;const nombre=i===2&&activos.length?activos.map(e=>run.eventos.banco[e.id].nombre).join(" · "):titulosHealing[id];label.textContent=nombre;pic.setAttribute("href",portadaFotoHealing(id));g.setAttribute("aria-label","Ajustar "+nombre);g.setAttribute("transform","translate("+pos[i].join(" ")+")");
    const alturaRotulo = proximas && i===superior ? -radio-6*escala : radio+14*escala;
    label.setAttribute("y", Math.max(18*escala-pos[i][1],Math.min(560-5*escala-pos[i][1],alturaRotulo)));

  });
  el("time").textContent=formatTiempo(t)+" / "+formatTiempo(total);if(!arrastrandoTiempo)el("seek").value=t;
  playhead.setAttribute("x1",(total?t/total:0)*720);playhead.setAttribute("x2",(total?t/total:0)*720);
  if(playing)animFrame=requestAnimationFrame(draw);
}
document.querySelector(".sessionhead h1").textContent="Sound Healing";el("subtitle").textContent="Elige una experiencia para empezar.";document.querySelector(".transport-title small").textContent="";document.querySelector(".cover").hidden=true;canalIds.forEach(id=>{el(id).closest("label").hidden=true;el(id).closest("label").style.display="none"});const obs=new MutationObserver(()=>canalIds.forEach(id=>{const row=el(id).closest("label");row.style.display=row.hidden?"none":""}));canalIds.forEach(id=>obs.observe(el(id).closest("label"),{attributes:true,attributeFilter:["hidden"]}));wave.querySelectorAll("rect").forEach(n=>n.remove());el("waveform").style.visibility="hidden";el("music").value=38;el("bed").value=55;routes.style.display="none";updateTransport();levels();draw();dimensionarSonidos();new ResizeObserver(dimensionarSonidos).observe(el("dial"));


const musica8dBoton=document.createElement("button");musica8dBoton.type="button";musica8dBoton.className="sessionButton";musica8dBoton.textContent="Música 8D";lib.after(musica8dBoton);
musica8dBoton.id="musica8dBoton";
const crearEnMovil=document.createElement("button");
crearEnMovil.type="button";
crearEnMovil.id="crearHealingMovil";
crearEnMovil.textContent="Crear experiencia";
el("nombreZona").after(crearEnMovil);
crearEnMovil.onclick=()=>{cerrarMesaMusica();el("guide").click()};
const reglasCrear=document.createElement("style");
reglasCrear.textContent="#crearHealingMovil{display:none}@media(max-width:900px){body[data-vista=sesion] #crearHealingMovil{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:6px 12px;border-radius:9px;background:#abdcca;color:#132e2b;font-weight:700;flex-shrink:0}body[data-vista=sesion] .topbar{display:flex;flex-wrap:wrap;align-content:center;gap:4px}body[data-vista=sesion] .topbar .brand{display:none}}";
document.head.append(reglasCrear);
function cerrarMesaMusica(){
  if(!mesaMusica)return;
  mesaMusica.destruir();mesaMusica=null;delete document.body.dataset.musicaMesa;
  document.querySelector(".transport-title small").textContent=activeHealing?.nombre||"";
  el("seek").max=total;el("seek").setAttribute("aria-label","Posición en la experiencia");updateTransport();draw();
  window.dispatchEvent(new Event("wellness-navegacion"));
}
musica8dBoton.onclick=async()=>{
  try{
    const musica=await import("./musica-healing.js");
    if(document.body.dataset.vista!=="sesion")return;
    await musica.abrirMusica8D(tema=>{
      if(mesaMusica?.id===tema.id)return;
      if(mesaMusica)cerrarMesaMusica();else pause();
      document.body.dataset.musicaMesa="";
      try{mesaMusica=musica.crearSesionMusica(tema)}catch(e){delete document.body.dataset.musicaMesa;throw e}
      window.dispatchEvent(new Event("wellness-navegacion"));requestAnimationFrame(()=>el("play").focus({preventScroll:true}));
    },mesaMusica?.id);
  }catch(e){abrirPanel("Música 8D","<p>No se pudo abrir la biblioteca de canciones.</p>");console.error(e)}
};
window.addEventListener("pagehide",cerrarMesaMusica);

const emitirHealing=document.createElement("button");emitirHealing.type="button";emitirHealing.className="extra";emitirHealing.id="emitirHealing";emitirHealing.hidden=true;el("volverSeccion").before(emitirHealing);emisionHealing.then(m=>m.botonEnVivo(emitirHealing));
