(function(){
const $=s=>document.querySelector(s);
const SKY=JSON.parse($("#SKY").textContent);
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function etParts(d=new Date()){
  const f=new Intl.DateTimeFormat("en-CA",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false,weekday:"short"});
  const o={};for(const p of f.formatToParts(d))o[p.type]=p.value;
  const iso=`${o.year}-${o.month}-${o.day}`;const dt=new Date(iso+"T12:00:00Z");
  return {iso,hora:`${o.hour==="24"?"00":o.hour}:${o.minute}`,dow:dt.getUTCDay(),dia:+o.day,mes:+o.month-1,anio:+o.year};
}
function largo(p){return `${DIAS[p.dow]} ${p.dia} de ${MESES[p.mes]} de ${p.anio}`}
function addDays(iso,n){const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function lunaHoy(iso){const d=SKY.diario[iso];if(!d)return null;return {signo:d.pos.Luna.replace(/^[^ ]+ /,""),fase:d.fase,ilum:d.ilum,heb:d.heb}}
function esc(s){return s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function minDe(h){const [a,b]=h.split(":").map(Number);return a*60+b}
const MUS_COMPLETA={"url": "https://claude.ai/artifact/9Pn581djJBG2W6MeLVtWBM", "n": 5, "cats": [["b_iah", "La otra mitad"]], "pistas": [["iah_01_kinor_de_medianoche", "Kinor de medianoche", "b_iah"], ["iah_02_antes_de_las_palabras", "Antes de las palabras (niggun)", "b_iah"], ["iah_03_veintinueve_vueltas_y_media", "Veintinueve vueltas y media", "b_iah"], ["iah_04_el_aria_que_vuelve", "El aria que vuelve", "b_iah"], ["iah_05_ira_y_arka", "Ira y arka", "b_iah"]]};
function musCompletaUrl(o){const M=MUS_COMPLETA;if(!M||!M.url)return "";o=o||{};let h="";
  if(o.pista){const q=String(o.pista).toLowerCase();const p=M.pistas.find(x=>x[0]===o.pista)||M.pistas.find(x=>x[1].toLowerCase().includes(q));if(p)h=p[0].replace(/_/g,"-")}
  else if(o.categoria){const q=String(o.categoria).toLowerCase();const c=M.cats.find(x=>x[0]===o.categoria)||M.cats.find(x=>x[1].toLowerCase().includes(q));if(c)h="cat-"+c[0].replace(/^b_/,"").replace(/_/g,"-")}
  return M.url+(h?"#"+h:"")}
function musCompletaCard(o,txt){const u=musCompletaUrl(o);if(!u)return null;return {t:"🎵 La música completa",d:txt||`Las ${MUS_COMPLETA.n} pistas del banco, en buena calidad, en una página aparte (se abre fuera de la app).`,btn:"Abrir la música completa",href:u}}
function musCompletaPinta(){try{const M=MUS_COMPLETA,c=$("#muCompleta");if(!c||!M||!M.url)return;const aqui=Object.values(PISTAS).filter(p=>p&&p.f&&String(p.f).startsWith("musica/banco/")).length;
  $("#muCompletaTxt").textContent=(aqui<M.n?`Aquí suenan ${aqui} del banco. `:"")+`Las ${M.n} pistas, por categorías y en buena calidad, están en una página aparte que se abre fuera de la app.`;$("#muCompletaBtn").href=M.url;c.hidden=false}catch(e){}}
const PISTAS={"M01": {"t": "Cuencos tibetanos", "cat": "meditar", "d": "cuencos y cristal sobre un drone cálido", "dur": 171}, "M06": {"t": "Handpan", "cat": "meditar", "d": "melodía lenta para meditar con atención", "dur": 163}, "M05": {"t": "Cosmos", "cat": "meditar", "d": "espacio profundo, campanas lejanas", "dur": 173}, "M09": {"t": "Arpa", "cat": "meditar", "d": "arpa celta luminosa y sanadora", "dur": 174}, "M04": {"t": "Bosque al atardecer", "cat": "meditar", "d": "flauta, cuerdas suaves y pájaros", "dur": 182}, "M02": {"t": "Piano bajo la lluvia", "cat": "dormir", "d": "piano íntimo y lluvia en la ventana", "dur": 174}, "M03": {"t": "Océano nocturno", "cat": "dormir", "d": "olas lejanas y texturas cálidas", "dur": 174}, "M08": {"t": "Para dormir", "cat": "dormir", "d": "drones muy lentos, casi sin melodía", "dur": 172}, "M07": {"t": "Amanecer en los Andes", "cat": "viajes", "d": "quena y charango, viento de altura", "dur": 180}, "M11": {"t": "Noche en el Sahara", "cat": "viajes", "d": "ney, oud y viento del desierto", "dur": 145}, "M12": {"t": "Bajo el mar", "cat": "viajes", "d": "azul de Maldivas, tonos de ballena", "dur": 173}, "M10": {"t": "Noche de Shabat", "cat": "judia", "d": "oud, violín y pandero, luz de velas", "dur": 174}, "CH1": {"t": "Raíz · Muladhara", "cat": "chakras", "d": "tierra, tambor como latido", "dur": 176}, "CH2": {"t": "Sacro · Svadhisthana", "cat": "chakras", "d": "agua, movimiento", "dur": 176}, "CH3": {"t": "Plexo solar · Manipura", "cat": "chakras", "d": "fuego suave, fuerza", "dur": 173}, "CH4": {"t": "Corazón · Anahata", "cat": "chakras", "d": "cuerdas y piano tiernos", "dur": 168}, "CH5": {"t": "Garganta · Vishuddha", "cat": "chakras", "d": "aire, coro murmurado", "dur": 178}, "CH6": {"t": "Tercer ojo · Ajna", "cat": "chakras", "d": "cuencos de cristal", "dur": 173}, "CH7": {"t": "Corona · Sahasrara", "cat": "chakras", "d": "campanas y silencio", "dur": 169}, "J01": {"t": "Doina de viernes", "cat": "judia", "d": "clarinete y violín al estilo klezmer", "dur": 162}, "J02": {"t": "Recuerdos de Sefarad", "cat": "judia", "d": "oud, guitara y pandero sefardí", "dur": 143}, "J03": {"t": "Niggun", "cat": "judia", "d": "melodía sin palabras, violín y chelo", "dur": 178}, "J04": {"t": "Jerusalén al alba", "cat": "judia", "d": "ney, oud y kanun", "dur": 163}, "iah_03_veintinueve_vueltas_y_media": {"t": "Veintinueve vueltas y media", "cat": "b_iah", "d": "sereno, cíclico, luminoso", "f": "musica/banco/iah_03_veintinueve_vueltas_y_media.mp3", "lufs": -18.0, "p": "fondos/mar.jpg", "l": "escenas/hd/m12_l.jpg", "dur": 351, "vis": 0}, "iah_04_el_aria_que_vuelve": {"t": "El aria que vuelve", "cat": "b_iah", "d": "tierno, ordenado, luminoso", "f": "musica/banco/iah_04_el_aria_que_vuelve.mp3", "lufs": -18.0, "p": "fondos/loto.jpg", "l": "escenas/hd/m06_l.jpg", "dur": 349, "vis": 0}, "iah_05_ira_y_arka": {"t": "Ira y arka", "cat": "b_iah", "d": "cálido, abierto, agradecido", "f": "musica/banco/iah_05_ira_y_arka.mp3", "lufs": -18.0, "p": "escenas/portal.jpg", "l": "escenas/hd/m05_l.jpg", "dur": 349, "vis": 0}, "iah_02_antes_de_las_palabras": {"t": "Antes de las palabras (niggun)", "cat": "b_iah", "d": "anhelo, recogimiento", "f": "musica/banco/iah_02_antes_de_las_palabras.mp3", "lufs": -18.0, "p": "fondos/cosmos.jpg", "l": "escenas/hd/m01_l.jpg", "dur": 342, "vis": 0}, "iah_01_kinor_de_medianoche": {"t": "Kinor de medianoche", "cat": "b_iah", "d": "nocturno, sereno", "f": "musica/banco/iah_01_kinor_de_medianoche.mp3", "lufs": -18.0, "p": "fondos/velas.jpg", "l": "escenas/hd/m02_l.jpg", "dur": 349, "vis": 0}, "__cats": [["b_iah", "La otra mitad"]]};
const BANCO_CATS=PISTAS.__cats||[];
try{delete PISTAS.__cats;}catch(e){console.debug("IAH",e.message)}
const CATS=[["meditar","Meditar"],["dormir","Dormir"],["viajes","Lugares que te llaman"],["judia","Shabat y música judía"],["chakras","Los siete chakras"],...BANCO_CATS];
try{const TM=tools.find(t=>t.name==="musica"),B=Object.entries(PISTAS).filter(([,p])=>p.f);if(TM&&B.length)TM.description+=" Banco de música (pista = id): "+BANCO_CATS.map(([c,n])=>n+": "+B.filter(([,p])=>p.cat===c).map(([k,p])=>k+" ("+p.t+")").join(", ")).join(" · ")+". «La otra mitad» son canciones elegidas por ti.";}catch(e){}
let MUS={a:null,id:null,loop:true,timer:null,fin:0,vol:1};
function musPlay(id){const P=PISTAS[id];if(!P)return;
  if(MUS.id===id&&MUS.a&&!MUS.a.paused){MUS.a.pause();musUI();return}
  if(MUS.id===id&&MUS.a){MUS.a.play();musUI();return}
  musFade(MUS.a);const a=musPool(MUS.a);a.src=P.f||("musica/"+id+".mp3");a.loop=MUS.loop;a.volume=0;MUS.a=a;MUS.id=id;MUS.sec=musSeccionActual();
  a.play().then(()=>{musRamp(a,MUS.vol,2500);musUI()}).catch(()=>{});a.onended=()=>musUI();musUI();}
function musRamp(a,to,ms){const from=a.volume,t0=performance.now(),rk=a._rk=(a._rk||0)+1;const st=()=>{if(a._rk!==rk)return;const k=Math.min(1,(performance.now()-t0)/ms);try{a.volume=from+(to-from)*k}catch(e){}if(k<1)requestAnimationFrame(st)};st()}
function musFade(a){if(!a)return;musRamp(a,0,1800);setTimeout(()=>{try{if(a!==MUS.a)a.pause()}catch(e){}},1900)}
const MUS_POOL=[];
function musPool(evita){if(!MUS_POOL.length){for(let i=0;i<3;i++){const a=new Audio();a.preload="auto";a.setAttribute("playsinline","");MUS_POOL.push(a)}}
  for(const a of MUS_POOL)if(!a._unl&&a.paused&&a!==MUS.a){a._unl=1;try{const u=typeof ambSilent==="function"?ambSilent():"";if(u){a.src=u;const p=a.play();if(p&&p.then)p.then(()=>{if(a!==MUS.a)a.pause()}).catch(()=>{})}}catch(e){}}
  if(evita===undefined)return null;return MUS_POOL.find(a=>a!==evita&&a.paused)||MUS_POOL.find(a=>a!==evita)}
function musSeccionActual(){const op=id=>{const e=document.getElementById(id);return !!(e&&e.classList.contains("open"))};if(op("chakras"))return "chakras";if(op("musica"))return "musica";if(document.body.classList.contains("skymode"))return "cielo";return null}
function musStop(){musFade(MUS.a);MUS.a=null;MUS.id=null;MUS.sec=null;clearTimeout(MUS.timer);MUS.fin=0;musUI()}
function musTimer(min){clearTimeout(MUS.timer);MUS.tm=min||0;if(!min){MUS.fin=0;musUI();return}MUS.fin=Date.now()+min*60000;MUS.timer=setTimeout(()=>{musStop();capasStop()},min*60000);musUI()}
function musUI(){const L=$("#muList");if(!L)return;
  const cur=MUS.id&&PISTAS[MUS.id];const sc=cur?(ESC_PISTA[MUS.id]||"escenas/portal.jpg"):"escenas/portal.jpg";const play=MUS.a&&!MUS.a.paused;
  let h=`<div class="mu-hero">${medio(sc,"",cur?ESC_HD[MUS.id]:null)}<div class="cap"><b>${cur?esc(cur.t):"Elige un lugar para tu alma"}</b><span>${cur?esc(cur.d)+(MUS.fin?" · se apaga en "+Math.max(1,Math.round((MUS.fin-Date.now())/60000))+" min":"")+(play?" · deja la pantalla quieta y la música te lleva a su paisaje":""):"Toca una pista. Si dejas de tocar la pantalla unos segundos, la música te lleva a su paisaje."}</span></div></div>`;
  h+=CATS.map(([c,n])=>{const ps=Object.entries(PISTAS).filter(([,p])=>p.cat===c);if(!ps.length)return"";
    return `<div class="mu-cat${c.startsWith("b_")?" mu-banco":""}">${n}</div><div class="mu-row">`+ps.map(([id,p])=>{const on=MUS.id===id&&play;return `<div class="mu-t${MUS.id===id?" on":""}" data-mu="${id}"><div class="th">${medio(p.m||ESC_PISTA[id]||"escenas/portal.jpg")}<i>${on?"❚❚":"▶"}</i></div><b>${esc(p.t)}</b><small>${esc(p.d)}${p.dur?" · "+Math.round(p.dur/60)+" min":""}</small></div>`}).join("")+`</div>`}).join("");
  L.innerHTML=h;try{L.querySelectorAll(".mu-row").forEach(r=>{const n={};r.querySelectorAll(".mu-t .th img").forEach(im=>{const s=im.getAttribute("src");const k=n[s]=(n[s]||0)+1;if(k>1){const v=k-1;im.style.objectPosition=["50% 50%","18% 30%","82% 70%","30% 85%","70% 15%"][v%5];im.style.transform="scale("+(1.25+.12*(v%3))+")";im.style.filter="hue-rotate("+(v*38)+"deg) saturate(1.08)";im.dataset.var=v}})})}catch(e){}L.querySelectorAll("[data-mu]").forEach(e=>e.onclick=()=>musPlay(e.dataset.mu));
  $("#muNow").textContent=cur?("Sonando: "+cur.t):"Música original de IAH, más capas de sonido para mezclar.";
  document.querySelectorAll("[data-cap]").forEach(b=>b.classList.toggle("on",!!CAPAS[b.dataset.cap]));
  document.querySelectorAll("#musica [data-tm]").forEach(b=>b.classList.toggle("on",MUS.fin?+b.dataset.tm===MUS.tm:false));
  if(cur&&!/\.mp4$/.test(sc))setEscena("musica",sc);inmArmar()}
function openMusica(){musUI();musCompletaPinta();$("#musica").classList.add("open")}
try{(function(){let prev={};const mira=()=>{const ab={musica:!!($("#musica")&&$("#musica").classList.contains("open")),chakras:!!($("#chakras")&&$("#chakras").classList.contains("open")),cielo:document.body.classList.contains("skymode")};
    for(const k of Object.keys(ab)){if(prev[k]&&!ab[k]){if(k==="chakras"&&CHMED)chMedStop();if(MUS.sec===k&&MUS.a){musStop()}if(k==="musica"){try{capasStop();musTimer(0)}catch(e){}}}}prev=ab};
  const ob=new MutationObserver(mira);const go=()=>{["musica","chakras"].forEach(id=>{const e=document.getElementById(id);if(e)ob.observe(e,{attributes:true,attributeFilter:["class"]})});ob.observe(document.body,{attributes:true,attributeFilter:["class"]});mira()};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else setTimeout(go,0)})();}catch(e){console.debug("IAH",e.message)}
const CAPAS={};
let cctx=null,cmaster=null;
function cInit(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){} // iPhone: que las capas suenen aunque el interruptor de silencio esté activo
  cctx=cctx||new (window.AudioContext||window.webkitAudioContext)();if(cctx.state==="suspended")cctx.resume();if(!cmaster){cmaster=cctx.createGain();cmaster.gain.value=.55;cmaster.connect(cctx.destination)}}
function ruido(tipo){const n=cctx.sampleRate*4,b=cctx.createBuffer(2,n,cctx.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(tipo==="marron"){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w}}const s=cctx.createBufferSource();s.buffer=b;s.loop=true;return s}
function capaOn(k){cInit();if(CAPAS[k])return;const g=cctx.createGain();g.gain.value=0;g.connect(cmaster);const nodes=[];
  if(k==="lluvia"){const s=ruido("blanco"),f=cctx.createBiquadFilter();f.type="bandpass";f.frequency.value=2500;f.Q.value=.6;const f2=cctx.createBiquadFilter();f2.type="lowpass";f2.frequency.value=6000;s.connect(f);f.connect(f2);f2.connect(g);s.start();nodes.push(s);var tgt=.35}
  if(k==="oceano"){const s=ruido("blanco"),f=cctx.createBiquadFilter();f.type="bandpass";f.frequency.value=520;f.Q.value=.45;const lfo=cctx.createOscillator(),lg=cctx.createGain(),vg=cctx.createGain();vg.gain.value=.5;lfo.frequency.value=.085;lg.gain.value=.48;lfo.connect(lg);lg.connect(vg.gain);s.connect(f);f.connect(vg);vg.connect(g);s.start();lfo.start();nodes.push(s,lfo);var tgt=.9}
  if(k==="marron"){const s=ruido("marron"),f=cctx.createBiquadFilter();f.type="lowpass";f.frequency.value=1100;const gg=cctx.createGain();gg.gain.value=2.6;s.connect(f);f.connect(gg);gg.connect(g);s.start();nodes.push(s);var tgt=1}
  if(k==="theta"||k==="delta"){const beat=k==="theta"?6:2.5,base=k==="theta"?200:150;const m=cctx.createChannelMerger(2);[[base,0],[base+beat,1]].forEach(([fq,ch])=>{const o=cctx.createOscillator();o.frequency.value=fq;const og=cctx.createGain();og.gain.value=.32;o.connect(og);og.connect(m,0,ch);o.start();nodes.push(o)});m.connect(g);var tgt=.5}
  if(k==="cuenco"){const fs=[174.6,349.2,523.9,698.5];fs.forEach((fq,i)=>{const o=cctx.createOscillator();o.type="sine";o.frequency.value=fq*(1+(i?.003*i:0));const og=cctx.createGain();og.gain.value=[.45,.22,.12,.07][i];const l=cctx.createOscillator(),lg=cctx.createGain();l.frequency.value=.15+i*.07;lg.gain.value=og.gain.value*.6;l.connect(lg);lg.connect(og.gain);o.connect(og);og.connect(g);o.start();l.start();nodes.push(o,l)});var tgt=.45}
  g.gain.linearRampToValueAtTime(0,cctx.currentTime);g.gain.linearRampToValueAtTime(tgt,cctx.currentTime+3);CAPAS[k]={g,nodes};musUI()}
function capaOff(k){const c=CAPAS[k];if(!c)return;c.g.gain.linearRampToValueAtTime(0,cctx.currentTime+2);setTimeout(()=>c.nodes.forEach(n=>{try{n.stop()}catch(e){}}),2200);delete CAPAS[k];musUI()}
function capasStop(){Object.keys(CAPAS).forEach(capaOff)}
const CAP_INFO={delta:"<b>Ondas delta.</b> Son tonos binaurales: cada oído recibe un tono un poco distinto y el cerebro percibe un pulso lento, parecido al del sueño profundo. Úsalas con audífonos y a volumen bajo; son una ayuda suave para dormir, no un tratamiento.",
 theta:"<b>Ondas theta.</b> Tonos binaurales: cada oído recibe un tono un poco distinto y el cerebro percibe un pulso lento, como el de la meditación profunda. Con audífonos y a volumen bajo."};
let capInfoT=0;
function capInfo(k){const el=$("#capInfo");if(!el||!CAP_INFO[k])return;let n=0;try{n=+(localStorage.getItem("iah_capinfo_"+k)||0)}catch(e){}
  if(n>=2&&capInfo["s"+k])return;capInfo["s"+k]=1;try{localStorage.setItem("iah_capinfo_"+k,n+1)}catch(e){}
  el.innerHTML=CAP_INFO[k];el.hidden=false;clearTimeout(capInfoT);capInfoT=setTimeout(()=>{el.hidden=true},14000)}
const CHK=[
 {n:"Muladhara",es:"Raíz",col:"#d8433b",y:.80,bija:"LAM",lugar:"base de la columna",tema:"seguridad, cuerpo, pertenencia, el derecho a estar aquí",pr:"Camina descalza en la arena o el pasto 10 minutos, sintiendo el peso de tu cuerpo.",q:"¿Qué te hace sentir segura hoy… y qué te quita el piso?"},
 {n:"Svadhisthana",es:"Sacro",col:"#ef8a2f",y:.68,bija:"VAM",lugar:"bajo el ombligo",tema:"placer, creatividad, emociones que fluyen, el derecho a sentir",pr:"Mueve las caderas con música, o crea algo con las manos sin juzgar el resultado.",q:"¿Qué emoción no te estás permitiendo sentir?"},
 {n:"Manipura",es:"Plexo solar",col:"#f2c230",y:.57,bija:"RAM",lugar:"boca del estómago",tema:"voluntad, autoestima, poder personal, el derecho a actuar",pr:"Haz una sola cosa que vienes postergando, pequeña, y celébrala.",q:"¿Dónde estás entregando tu poder?"},
 {n:"Anahata",es:"Corazón",col:"#4fb36b",y:.45,bija:"YAM",lugar:"centro del pecho",tema:"amor, duelo, perdón, compasión, el derecho a amar y ser amada",pr:"Escribe tres cosas que agradeces de alguien… y una de ti misma.",q:"¿A quién, o a qué parte tuya, le falta tu ternura?"},
 {n:"Vishuddha",es:"Garganta",col:"#3fa9e0",y:.34,bija:"HAM",lugar:"garganta",tema:"voz, verdad, expresión, el derecho a hablar y ser escuchada",pr:"Canta o tararea 3 minutos; o escribe lo que no has dicho (no hace falta enviarlo).",q:"¿Qué necesitas decir, y a quién?"},
 {n:"Ajna",es:"Tercer ojo",col:"#5a55c9",y:.24,bija:"OM",lugar:"entre las cejas",tema:"intuición, claridad, imaginación, el derecho a ver",pr:"Antes de dormir, anota una pregunta; al despertar, anota lo primero que llegue.",q:"¿Qué ya sabes, aunque todavía no lo quieras ver?"},
 {n:"Sahasrara",es:"Corona",col:"#a66be0",y:.13,bija:"silencio",lugar:"coronilla",tema:"sentido, conexión con lo sagrado, el derecho a saber y a confiar",pr:"Cinco minutos de silencio total, sin buscar nada. O una bendición antes de comer.",q:"¿Qué le da sentido a tu vida en este momento?"}];
let CHS=0;
let chFlip=false;
function chImagen(i){const A=$("#chImgA"),B=$("#chImgB");if(!A)return;try{chGlow(i)}catch(e){}const u=chlBase(i);const [vis,hid]=chFlip?[B,A]:[A,B];if(vis.getAttribute("src")===u)return;hid.src=u;hid.style.opacity=1;vis.style.opacity=0;chFlip=!chFlip;
  $("#chakras").style.setProperty("--acc",CHK[i].col);setEscena("chakras",u)}
function chDraw(){const c=CHK[CHS];chImagen(CHS);
  $("#chDots").innerHTML=CHK.map((k,i)=>`<button data-ch="${i}" class="${i===CHS?"on":""}" style="background:${k.col};color:${k.col}" title="${k.es}"></button>`).join("");
  $("#chDots").querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>chIr(+b.dataset.ch));
  $("#chInfo").innerHTML=`<div style="color:${c.col};font-family:IAHDisplay,serif;font-weight:600;font-size:1.9rem;text-shadow:0 0 18px ${c.col}">${CHS+1}. ${c.es} · ${c.n}</div>
  <div class="small" style="margin:4px 0 10px">${c.lugar} · mantra semilla: <b>${c.bija}</b></div>
  <p>${esc(c.tema)}</p><p class="small" style="margin-top:8px"><b>Práctica:</b> ${esc(c.pr)}</p><p class="small" style="margin-top:6px"><b>Pregunta:</b> <i>${esc(c.q)}</i></p>
  <div class="drow"><button class="chip" id="chMus">♫ Música de ${c.es}</button><button class="chip" id="chAsk">Conversarlo con IAH</button></div>`;
  $("#chMus").onclick=()=>{musPlay("CH"+(CHS+1));$("#chMus").classList.add("on")};
  $("#chAsk").onclick=()=>{$("#chakras").classList.remove("open");send(`Quiero trabajar mi chakra ${c.es} (${c.n}). ${c.q}`)};}
function openChakras(){chDraw();$("#chakras").classList.add("open")}
let CHMED=null,CHMED_IR=null;
const CK_TXT_=0;
function chCap(s){let c=$("#chCap");if(!c){const st=$("#chStage");if(!st)return;c=document.createElement("div");c.id="chCap";c.className="ch-cap";c.setAttribute("aria-live","polite");st.appendChild(c)}c.textContent=s||"";c.classList.toggle("on",!!s)}
async function chMeditar(larga){if(CHMED){chMedStop();return}vozDesbloquear();try{musPool()}catch(e){}const tok={};CHMED=tok;CHMED_IR=null;$("#chMed").textContent="⏹ Detener meditación";$("#chMedC").textContent=larga?"Versión corta (5 min)":"⏹ Detener";
  const pausa=larga?55000:22000;const ok=()=>CHMED===tok;
  // espera que se corta si ella cambia de chakra
  const wait=ms=>new Promise(r=>{const t0=Date.now();const iv=setInterval(()=>{if(!ok()||CHMED_IR!=null||Date.now()-t0>=ms){clearInterval(iv);r()}},150)});
  const dice=async k=>{chCap((typeof VOZ_SKIP!=="undefined"&&VOZ_SKIP.has(k))?(window.CK_TXT||{})[k]||"":"");await clip(k,"");chCap("")};
  musPlay("CH1");await wait(2500);if(!ok())return;if(CHMED_IR==null){await dice("CK0");if(!ok())return;await wait(4000)}
  let i=0;while(i<7){if(!ok())return;if(CHMED_IR!=null){i=CHMED_IR;CHMED_IR=null}
    CHS=i;chDraw();if(MUS.id!=="CH"+(i+1)){musPlay("CH"+(i+1));await wait(2000);if(CHMED_IR!=null)continue}
    if(!ok())return;await dice("CK"+(i+1));if(!ok())return;if(CHMED_IR!=null)continue;await wait(pausa);if(CHMED_IR!=null)continue;i++}
  if(!ok())return;CHS=0;chDraw();await dice("CK8");await wait(6000);if(ok()){musStop();CHMED=null;$("#chMed").textContent="🧘 Meditación guiada (10 min)";$("#chMedC").textContent="Versión corta (5 min)";
    msgs.push({r:"u",h:1,c:"(la persona terminó la meditación guiada de los 7 chakras.)",t:Date.now()});persist();}}
function chMedStop(){CHMED=null;CHMED_IR=null;clipCortar();stopClip();chCap("");musStop();try{chlMedReset()}catch(e){}$("#chMed").textContent="🧘 Meditación guiada (10 min)";const c=$("#chMedC");if(c)c.textContent="Versión corta (5 min)"}
try{window.IAH_DBG=()=>({CHS,mus:MUS.id,sec:MUS.sec,med:!!CHMED,cap:(($("#chCap")||{}).textContent||""),voz:vozAudio?String(vozAudio.src).split("/").pop().slice(0,24):null,vozOn:!!(vozAudio&&!vozAudio.paused),musOn:!!(MUS.a&&!MUS.a.paused),pool:MUS_POOL.map(a=>a.paused)});}catch(e){console.debug("IAH",e.message)}
function chIr(i){CHS=i;chDraw();if(CHMED){CHMED_IR=i;clipCortar();chCap("")}else if(MUS.a&&!MUS.a.paused&&/^CH\d$/.test(MUS.id||""))musPlay("CH"+(i+1))}
const ICO={dBtn:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
 cBtn:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="19" cy="17" r="2"/><path d="M12 7v4M12 11l-6 4.5M12 11l6 4.5"/>',
 mBtn:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 muBtn:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 chBtn:'<path d="M12 21c-4-3-7-6-7-10a7 7 0 0 1 14 0c0 4-3 7-7 10z"/><circle cx="12" cy="9" r="1.2"/><circle cx="12" cy="13" r="1.2"/>',
 skyBtn:'<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 ichBtn:'<path d="M6 5h12M6 8.5h12M6 12h4.5M13.5 12H18M6 15.5h12M6 19h4.5M13.5 19H18"/>',
 trBtn:'<rect x="3.5" y="5.5" width="10" height="15" rx="1.6" transform="rotate(-12 8.5 13)"/><rect x="10.5" y="3.5" width="10" height="15" rx="1.6" transform="rotate(10 15.5 11)"/><path d="M15.4 8.6l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z"/>',
 agBtn:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 menuBtn:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'};
for(const [id,p] of Object.entries(ICO)){const b=document.getElementById(id);if(b)b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`}
const ESCENA_SEC={agenda:"escenas/agenda.jpg",diario:"escenas/diario.jpg",cons:"escenas/constelacion.jpg",mundo:"escenas/tierra.jpg",musica:"escenas/portal.jpg",chakras:"escenas/chakra_base_1.jpg",rito:"fondos/velas.jpg"};
for(const [id,u] of Object.entries(ESCENA_SEC)){const s=document.getElementById(id);if(!s)continue;s.insertAdjacentHTML("afterbegin",`<div class="sbg" style="background-image:url(${u})"></div><div class="saura"></div><div class="sveil"></div>`)}
function setEscena(id,u){const s=document.getElementById(id);const b=s&&s.querySelector(".sbg");if(b&&u)b.style.backgroundImage=`url(${u})`}
const ESC_PISTA={M01:"fondos/cosmos.jpg",M02:"escenas/lluvia.jpg",M03:"escenas/noche.mp4",M04:"escenas/bosque.jpg",M05:"escenas/portal.jpg",M06:"fondos/loto.jpg",M07:"fondos/andes.jpg",M08:"fondos/noche.jpg",M09:"fondos/amanecer.jpg",M10:"escenas/hd/shabat_p.jpg",M11:"fondos/desierto.jpg",M12:"fondos/mar.jpg",J01:"escenas/hd/j01_p.jpg",J02:"escenas/hd/j02_p.jpg",J03:"escenas/hd/j03_p.jpg",J04:"escenas/hd/j04_p.jpg",CH1:"escenas/chakra_cov_1.jpg",CH2:"escenas/chakra_cov_2.jpg",CH3:"escenas/chakra_cov_3.jpg",CH4:"escenas/chakra_cov_4.jpg",CH5:"escenas/chakra_cov_5.jpg",CH6:"escenas/chakra_cov_6.jpg",CH7:"escenas/chakra_cov_7.jpg"};
const ESC_HD={M01:"escenas/hd/m01_l.jpg",M02:"escenas/hd/m02_l.jpg",M04:"escenas/hd/m04_l.jpg",M05:"escenas/hd/m05_l.jpg",M06:"escenas/hd/m06_l.jpg",M07:"escenas/hd/m07_l.jpg",M09:"escenas/hd/m09_l.jpg",M10:"escenas/hd/shabat_l.jpg",M11:"escenas/hd/m11_l.jpg",M12:"escenas/hd/m12_l.jpg",J01:"escenas/hd/j01_l.jpg",J02:"escenas/hd/j02_l.jpg",J03:"escenas/hd/j03_l.jpg",J04:"escenas/hd/j04_l.jpg"};
for(const [k,p] of Object.entries(PISTAS))if(p.f){if(p.p)ESC_PISTA[k]=p.p;if(p.l)ESC_HD[k]=p.l}
const medio=(u,cls="",hd)=>/\.mp4$/.test(u)?`<video class="${cls}" src="${u}" muted loop playsinline autoplay></video>`:hd?`<picture><source media="(min-aspect-ratio: 1/1)" srcset="${hd}"><img class="${cls}" src="${u}" alt="" loading="lazy"></picture>`:`<img class="${cls}" src="${u}" alt="" loading="lazy">`;
try{window.IAH_ANALYSER=window.IAH_ANALYSER||(()=>{const S={id:null,t:-1,oi:0,e:0,p:0,last:0};
  const get=()=>{const now=performance.now(),dt=S.last?Math.min(.1,(now-S.last)/1000):.016;S.last=now;let et=0,hit=0;
    try{const a=MUS.a;if(a&&!a.paused&&MUS.id){const id=MUS.id,mt=a.currentTime,R=typeof CHL_D!=="undefined"&&CHL_D.rit?CHL_D.rit[id]:null;
      if(R&&R.e){et=chlAt(chlSeq("e"+id,R.e),mt*10);const on=chlOns(id);
        if(id!==S.id||mt<S.t-.5||mt>S.t+2){S.oi=0;while(S.oi<on.length&&on[S.oi][0]<mt)S.oi++}
        else while(S.oi<on.length&&on[S.oi][0]<=mt){hit=Math.max(hit,on[S.oi][1]);S.oi++}}
      else et=.4+.12*Math.sin(now/1100);S.id=id;S.t=mt}}catch(e){}
    S.e+=(et-S.e)*(1-Math.exp(-dt/(et>S.e?.12:.6)));S.p=Math.max(S.p*Math.exp(-dt/.32),hit);return {e:S.e,p:S.p,hit}};
  return {get}})();}catch(e){console.debug("IAH",e.message)}
function musAnalyser(){return window.IAH_ANALYSER.get()}
let INM={t:null,on:false,raf:0};
function inmArmar(){clearTimeout(INM.t);if(!MUS.a||MUS.a.paused||!$("#musica").classList.contains("open"))return;INM.t=setTimeout(inmEntrar,9000)}
function inmEntrar(){if(!MUS.id||!MUS.a||MUS.a.paused)return;const id=MUS.id,P=PISTAS[id];const u=ESC_PISTA[id]||"escenas/portal.jpg";const el=$("#inmersivo");
  if(P&&P.vis&&window.MUSV){ // banco de música: su propio visual (Ken Burns, brillo que respira, partículas del estilo; luces orbitales al tiempo de la canción)
    el.innerHTML=`<canvas class="mv" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div class="v"></div><div class="t">${esc(P.t)}<small>toca para volver</small></div>`;el.classList.add("on");INM.on=true;INM.rs=null;
    INM.stopV=MUSV.iniciar(el.querySelector("canvas.mv"),id,()=>MUS.a&&MUS.id===id?MUS.a.currentTime:null,()=>{const A=musAnalyser();return Math.min(1,.35+.9*A.e+.6*A.p)});
    setTimeout(()=>{const tt=el.querySelector(".t");if(tt)tt.style.opacity=".25"},7000);return}
  el.innerHTML=`<div class="kb">${medio(u,"",ESC_HD[id])}</div><div class="luz"></div><canvas></canvas><div class="v"></div>`+`<div class="t">${esc(P.t)}<small>toca para volver</small></div>`;el.classList.add("on");INM.on=true;
  const cv=el.querySelector("canvas"),g=cv.getContext("2d"),kb=el.querySelector(".kb"),luz=el.querySelector(".luz");let dpr=1,W=0,H=0;
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.width=Math.round(innerWidth*dpr);H=cv.height=Math.round(innerHeight*dpr)};size();INM.rs=size;
  const tint=/CH\d/.test(id)&&typeof CHK!=="undefined"?CHK[+id.slice(2)-1].col:/^J|M10/.test(id)?"#ffd79a":"#ffe2a6";
  // sprite de brillo (una vez) para dibujar partículas sin crear gradientes por cuadro
  const sp=document.createElement("canvas");sp.width=sp.height=64;{const sg=sp.getContext("2d"),gr=sg.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"#fff");gr.addColorStop(.18,tint);gr.addColorStop(.45,tint+"55");gr.addColorStop(1,tint+"00");sg.fillStyle=gr;sg.fillRect(0,0,64,64)}
  let sd=[...id].reduce((a,c)=>a*31+c.charCodeAt(0),7)%2147483647||7;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const ph=[rr()*6.28,rr()*6.28,rr()*6.28],dir=rr()<.5?-1:1;
  const N=Math.round(Math.min(150,Math.max(60,innerWidth*innerHeight/9000)));
  const ps=Array.from({length:N},()=>{const z=.25+Math.pow(rr(),1.6)*.75;return {x:rr(),y:rr(),z,r:.6+z*2.6,v:.00025+z*.0011,a:rr()*6.28}});
  const t0=performance.now();let last=t0;
  const loop=t=>{if(!INM.on)return;const s=(t-t0)/1000,dt=Math.min(.05,(t-last)/1000);last=t;
    const A=musAnalyser(),e=A.e,p=A.p;
    // Ken Burns más vivo + paralaje; el pulso de la música empuja un poco el zoom
    const z=1.07+.05*(.5+.5*Math.sin(s/8.5+ph[0]))+.022*e+.018*p,tx=dir*Math.sin(s/10+ph[1])*2.4+Math.sin(s/3.7)*.25,ty=Math.cos(s/12.5+ph[2])*1.7;
    kb.style.transform=`translate3d(${tx.toFixed(3)}%,${ty.toFixed(3)}%,0) scale(${z.toFixed(4)})`;
    luz.style.opacity=(.10+.42*e+.38*p).toFixed(3);
    g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";const sp2=1+1.6*e+2.6*p;
    for(const q of ps){q.y-=q.v*sp2*dt*60;q.x+=(Math.sin(s*.6+q.a)*.00022+dir*.00008)*q.z*dt*60;if(q.y<-.03){q.y=1.03;q.x=rr()}if(q.x<-.03)q.x=1.03;if(q.x>1.03)q.x=-.03;
      const px=(q.x+tx*.004*q.z)*W,py=(q.y+ty*.004*q.z)*H,al=Math.max(0,(.22+.3*Math.sin(s*1.3+q.a*3))*(.55+.45*q.z)*(.7+.6*e+.8*p)),R=q.r*dpr*(4+3*p)*(1+.2*e);
      g.globalAlpha=Math.min(1,al);g.drawImage(sp,px-R,py-R,R*2,R*2)}
    g.globalAlpha=1;g.globalCompositeOperation="source-over";INM.raf=requestAnimationFrame(loop)};INM.raf=requestAnimationFrame(loop);
  setTimeout(()=>{const tt=el.querySelector(".t");if(tt)tt.style.opacity=".25"},7000)}
try{addEventListener("resize",()=>{if(INM.on&&INM.rs)INM.rs()});}catch(e){console.debug("IAH",e.message)}
function inmSalir(){if(!INM.on)return;INM.on=false;cancelAnimationFrame(INM.raf);try{INM.stopV&&INM.stopV()}catch(e){}INM.stopV=null;const el=$("#inmersivo");el.classList.remove("on");el.innerHTML="";inmArmar()}
try{["pointerdown","pointermove","wheel","touchstart","keydown"].forEach(ev=>document.addEventListener(ev,()=>{if(INM.on)return;if($("#musica")&&$("#musica").classList.contains("open"))inmArmar()},{passive:true}));}catch(e){console.debug("IAH",e.message)}
try{$("#inmersivo").addEventListener("click",inmSalir);}catch(e){console.debug("IAH",e.message)}
try{(function(){const cv=$("#eclipse");if(!cv)return;const g=cv.getContext("2d");const W=cv.width,C=W/2,R=W*.17;
  let sd=11;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const rays=Array.from({length:90},()=>({a:rr()*6.283,l:.6+rr()*1.9,w:.02+rr()*.07,s:(rr()-.5)*.00004,o:.05+rr()*.13}));
  let ecOn=false;const ecGo=()=>{if(!ecOn){ecOn=true;requestAnimationFrame(f)}};
  try{const w=$("#welcome");if(w)new MutationObserver(()=>{if(!w.classList.contains("hide"))ecGo()}).observe(w,{attributes:true,attributeFilter:["class"]})}catch(e){}
  function f(t){if(!document.getElementById("welcome")||$("#welcome").classList.contains("hide")){ecOn=false;return}
    g.clearRect(0,0,W,W);g.save();g.globalCompositeOperation="lighter";
    const h=g.createRadialGradient(C,C,R*.9,C,C,R*3.4);h.addColorStop(0,"rgba(255,236,190,.55)");h.addColorStop(.25,"rgba(227,194,122,.22)");h.addColorStop(.6,"rgba(185,167,240,.07)");h.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=h;g.fillRect(0,0,W,W);
    const ca=LUZ.img("cielo/corona_a_680.webp"),cb=LUZ.img("cielo/corona_b_680.webp");
    if(ca&&cb){const z=R/(1.02*.1632),ts=LUZ.RM?0:t/1000,aa=.5+.5*Math.sin(ts*.25);g.save();g.translate(C,C);g.rotate(.0087*Math.sin(ts*.1));g.globalAlpha=aa;g.drawImage(ca,-z/2,-z/2,z,z);g.globalAlpha=1-aa;g.drawImage(cb,-z/2,-z/2,z,z);g.restore();g.globalAlpha=1}
    else for(const r of rays){const a=r.a+t*r.s;const len=R*(1+r.l*(.85+.15*Math.sin(t/2600+r.a*5)));g.save();g.translate(C,C);g.rotate(a);
      const lg=g.createLinearGradient(R,0,len*1.4,0);lg.addColorStop(0,`rgba(255,240,205,${r.o})`);lg.addColorStop(1,"rgba(255,240,205,0)");g.fillStyle=lg;
      g.beginPath();g.moveTo(R*.98,-R*r.w);g.quadraticCurveTo(len*.8,-R*r.w*.3,len*1.4,0);g.quadraticCurveTo(len*.8,R*r.w*.3,R*.98,R*r.w);g.closePath();g.fill();g.restore()}
    // cromosfera rosada fina
    const cr=g.createRadialGradient(C,C,R*.98,C,C,R*1.1);cr.addColorStop(0,"rgba(255,170,190,.0)");cr.addColorStop(.35,"rgba(255,150,170,.55)");cr.addColorStop(1,"rgba(255,150,170,0)");g.fillStyle=cr;g.beginPath();g.arc(C,C,R*1.12,0,6.283);g.fill();
    // anillo de diamante que respira
    const da=-.8+Math.sin(t/7000)*.15,dx=C+Math.cos(da)*R*1.01,dy=C+Math.sin(da)*R*1.01,p=.75+.25*Math.sin(t/1400);
    const dg=g.createRadialGradient(dx,dy,0,dx,dy,R*.9);dg.addColorStop(0,`rgba(255,255,255,${.95*p})`);dg.addColorStop(.12,`rgba(255,244,214,${.6*p})`);dg.addColorStop(1,"rgba(255,244,214,0)");g.fillStyle=dg;g.fillRect(0,0,W,W);
    g.strokeStyle=`rgba(255,250,235,${.35*p})`;g.lineWidth=1.2;g.beginPath();g.moveTo(dx-R*.9,dy);g.lineTo(dx+R*.9,dy);g.moveTo(dx,dy-R*.9);g.lineTo(dx,dy+R*.9);g.stroke();
    g.restore();
    // la Luna: disco oscuro con borde apenas iluminado por la Tierra
    const m=g.createRadialGradient(C-R*.25,C-R*.25,R*.1,C,C,R);m.addColorStop(0,"#151027");m.addColorStop(1,"#07050f");g.fillStyle=m;g.beginPath();g.arc(C,C,R,0,6.283);g.fill();
    g.strokeStyle="rgba(255,236,190,.55)";g.lineWidth=1.4;g.beginPath();g.arc(C,C,R,0,6.283);g.stroke();
    requestAnimationFrame(f)}ecGo()})();}catch(e){console.debug("IAH",e.message)}
let AG={actualizado:"",eventos:[]};
const VOZ={};
let vozAudio=null;
function clip(id,fallbackTxt){
  try{if(TDX.bloquea(id))return new Promise(r=>setTimeout(r,(VOZ_DUR[id]||2)*1000))}catch(e){} // recorrido: las pantallas que se muestran mientras habla IAH no la interrumpen
  if(!bVoiceOn&&$("#breath").classList.contains("open"))return Promise.resolve();
  // un solo <audio> para la voz, desbloqueado en el primer toque: en iPhone un audio nuevo creado tras una espera queda mudo (8-nov: «versión corta» en silencio)
  if(id&&VOZ[id]){return new Promise(res=>{const fin=()=>{if(VOZ_RES===fin)VOZ_RES=null;res()};VOZ_RES=fin;try{if(!vozAudio)vozAudio=new Audio();try{vozAudio.pause()}catch(e){}
    vozAudio.onended=()=>{musDuck(false);fin()};vozAudio.onerror=()=>{musDuck(false);say(fallbackTxt);fin()};vozAudio.src=VOZ[id];vozAudio.volume=1;musDuck(true);try{window.RVZ&&RVZ.voz(id,vozAudio)}catch(e){}const p=vozAudio.play();if(p&&p.catch)p.catch(()=>{say(fallbackTxt);fin()})}catch(e){say(fallbackTxt);fin()}})}
  say(fallbackTxt);
  if(id&&typeof VOZ_SKIP!=="undefined"&&VOZ_SKIP.has(id)&&!fallbackTxt&&VOZ_DUR[id])return new Promise(r=>{const fin=()=>{clearTimeout(tm);if(VOZ_RES===fin)VOZ_RES=null;r()};const tm=setTimeout(fin,Math.min(30,VOZ_DUR[id])*1000);VOZ_RES=fin});
  return Promise.resolve();
}
function stopClip(){try{if(vozAudio)vozAudio.pause()}catch(e){}}
let VOZ_RES=null;
function musDuck(on){try{if(MUS.a&&!MUS.a.paused)musRamp(MUS.a,on?MUS.vol*.4:MUS.vol,on?350:900)}catch(e){}}
function clipCortar(){musDuck(false);try{if(vozAudio)vozAudio.pause()}catch(e){}const r=VOZ_RES;VOZ_RES=null;if(r)r()}
function vozDesbloquear(){try{if(!vozAudio)vozAudio=new Audio();if(vozAudio._unl||!vozAudio.paused)return;vozAudio._unl=1;const u=typeof ambSilent==="function"?ambSilent():"";if(!u)return;vozAudio.src=u;const p=vozAudio.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function rnd(n){const a=new Uint32Array(1);const lim=Math.floor(0xFFFFFFFF/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n}
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
try{$("#muStop").onclick=()=>{musStop();capasStop()};}catch(e){console.debug("IAH",e.message)}
try{document.querySelectorAll("[data-cap]").forEach(b=>b.onclick=()=>{const k=b.dataset.cap;if(CAPAS[k])capaOff(k);else{capaOn(k);capInfo(k)}});}catch(e){console.debug("IAH",e.message)}
try{document.querySelectorAll("[data-tm]").forEach(b=>b.onclick=()=>musTimer(+b.dataset.tm));}catch(e){console.debug("IAH",e.message)}
openMusica();
})();