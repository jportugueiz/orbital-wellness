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
const PISTAS={"M01": {"t": "Cuencos tibetanos", "cat": "meditar", "d": "cuencos y cristal sobre un drone cálido", "dur": 171}, "M06": {"t": "Handpan", "cat": "meditar", "d": "melodía lenta para meditar con atención", "dur": 163}, "M05": {"t": "Cosmos", "cat": "meditar", "d": "espacio profundo, campanas lejanas", "dur": 173}, "M09": {"t": "Arpa", "cat": "meditar", "d": "arpa celta luminosa y sanadora", "dur": 174}, "M04": {"t": "Bosque al atardecer", "cat": "meditar", "d": "flauta, cuerdas suaves y pájaros", "dur": 182}, "M02": {"t": "Piano bajo la lluvia", "cat": "dormir", "d": "piano íntimo y lluvia en la ventana", "dur": 174}, "M03": {"t": "Océano nocturno", "cat": "dormir", "d": "olas lejanas y texturas cálidas", "dur": 174}, "M08": {"t": "Para dormir", "cat": "dormir", "d": "drones muy lentos, casi sin melodía", "dur": 172}, "M07": {"t": "Amanecer en los Andes", "cat": "viajes", "d": "quena y charango, viento de altura", "dur": 180}, "M11": {"t": "Noche en el Sahara", "cat": "viajes", "d": "ney, oud y viento del desierto", "dur": 145}, "M12": {"t": "Bajo el mar", "cat": "viajes", "d": "azul de Maldivas, tonos de ballena", "dur": 173}, "M10": {"t": "Noche de Shabat", "cat": "judia", "d": "oud, violín y pandero, luz de velas", "dur": 174}, "CH1": {"t": "Raíz · Muladhara", "cat": "chakras", "d": "tierra, tambor como latido", "dur": 176}, "CH2": {"t": "Sacro · Svadhisthana", "cat": "chakras", "d": "agua, movimiento", "dur": 176}, "CH3": {"t": "Plexo solar · Manipura", "cat": "chakras", "d": "fuego suave, fuerza", "dur": 173}, "CH4": {"t": "Corazón · Anahata", "cat": "chakras", "d": "cuerdas y piano tiernos", "dur": 168}, "CH5": {"t": "Garganta · Vishuddha", "cat": "chakras", "d": "aire, coro murmurado", "dur": 178}, "CH6": {"t": "Tercer ojo · Ajna", "cat": "chakras", "d": "cuencos de cristal", "dur": 173}, "CH7": {"t": "Corona · Sahasrara", "cat": "chakras", "d": "campanas y silencio", "dur": 169}, "J01": {"t": "Doina de viernes", "cat": "judia", "d": "clarinete y violín al estilo klezmer", "dur": 162}, "J02": {"t": "Recuerdos de Sefarad", "cat": "judia", "d": "oud, guitara y pandero sefardí", "dur": 143}, "J03": {"t": "Niggun", "cat": "judia", "d": "melodía sin palabras, violín y chelo", "dur": 178}, "J04": {"t": "Jerusalén al alba", "cat": "judia", "d": "ney, oud y kanun", "dur": 163}, "iah_03_veintinueve_vueltas_y_media": {"t": "Veintinueve vueltas y media", "cat": "b_iah", "d": "sereno, cíclico, luminoso", "f": "musica/banco/iah_03_veintinueve_vueltas_y_media.mp3", "lufs": -18.0, "p": "fondos/mar.jpg", "l": "escenas/hd/m12_l.jpg", "dur": 351, "vis": 0}, "iah_04_el_aria_que_vuelve": {"t": "El aria que vuelve", "cat": "b_iah", "d": "tierno, ordenado, luminoso", "f": "musica/banco/iah_04_el_aria_que_vuelve.mp3", "lufs": -18.0, "p": "fondos/loto.jpg", "l": "escenas/hd/m06_l.jpg", "dur": 349, "vis": 0}, "iah_05_ira_y_arka": {"t": "Ira y arka", "cat": "b_iah", "d": "cálido, abierto, agradecido", "f": "musica/banco/iah_05_ira_y_arka.mp3", "lufs": -18.0, "p": "escenas/portal.jpg", "l": "escenas/hd/m05_l.jpg", "dur": 349, "vis": 0}, "iah_02_antes_de_las_palabras": {"t": "Antes de las palabras (niggun)", "cat": "b_iah", "d": "anhelo, recogimiento", "f": "musica/banco/iah_02_antes_de_las_palabras.mp3", "lufs": -18.0, "p": "fondos/cosmos.jpg", "l": "escenas/hd/m01_l.jpg", "dur": 342, "vis": 0}, "iah_01_kinor_de_medianoche": {"t": "Kinor de medianoche", "cat": "b_iah", "d": "nocturno, sereno", "f": "musica/banco/iah_01_kinor_de_medianoche.mp3", "lufs": -18.0, "p": "fondos/velas.jpg", "l": "escenas/hd/m02_l.jpg", "dur": 349, "vis": 0}, "__cats": [["b_iah", "La otra mitad"]]};
let MUS={a:null,id:null,loop:true,timer:null,fin:0,vol:1};
function musRamp(a,to,ms){const from=a.volume,t0=performance.now(),rk=a._rk=(a._rk||0)+1;const st=()=>{if(a._rk!==rk)return;const k=Math.min(1,(performance.now()-t0)/ms);try{a.volume=from+(to-from)*k}catch(e){}if(k<1)requestAnimationFrame(st)};st()}
const CHK=[
 {n:"Muladhara",es:"Raíz",col:"#d8433b",y:.80,bija:"LAM",lugar:"base de la columna",tema:"seguridad, cuerpo, pertenencia, el derecho a estar aquí",pr:"Camina descalza en la arena o el pasto 10 minutos, sintiendo el peso de tu cuerpo.",q:"¿Qué te hace sentir segura hoy… y qué te quita el piso?"},
 {n:"Svadhisthana",es:"Sacro",col:"#ef8a2f",y:.68,bija:"VAM",lugar:"bajo el ombligo",tema:"placer, creatividad, emociones que fluyen, el derecho a sentir",pr:"Mueve las caderas con música, o crea algo con las manos sin juzgar el resultado.",q:"¿Qué emoción no te estás permitiendo sentir?"},
 {n:"Manipura",es:"Plexo solar",col:"#f2c230",y:.57,bija:"RAM",lugar:"boca del estómago",tema:"voluntad, autoestima, poder personal, el derecho a actuar",pr:"Haz una sola cosa que vienes postergando, pequeña, y celébrala.",q:"¿Dónde estás entregando tu poder?"},
 {n:"Anahata",es:"Corazón",col:"#4fb36b",y:.45,bija:"YAM",lugar:"centro del pecho",tema:"amor, duelo, perdón, compasión, el derecho a amar y ser amada",pr:"Escribe tres cosas que agradeces de alguien… y una de ti misma.",q:"¿A quién, o a qué parte tuya, le falta tu ternura?"},
 {n:"Vishuddha",es:"Garganta",col:"#3fa9e0",y:.34,bija:"HAM",lugar:"garganta",tema:"voz, verdad, expresión, el derecho a hablar y ser escuchada",pr:"Canta o tararea 3 minutos; o escribe lo que no has dicho (no hace falta enviarlo).",q:"¿Qué necesitas decir, y a quién?"},
 {n:"Ajna",es:"Tercer ojo",col:"#5a55c9",y:.24,bija:"OM",lugar:"entre las cejas",tema:"intuición, claridad, imaginación, el derecho a ver",pr:"Antes de dormir, anota una pregunta; al despertar, anota lo primero que llegue.",q:"¿Qué ya sabes, aunque todavía no lo quieras ver?"},
 {n:"Sahasrara",es:"Corona",col:"#a66be0",y:.13,bija:"silencio",lugar:"coronilla",tema:"sentido, conexión con lo sagrado, el derecho a saber y a confiar",pr:"Cinco minutos de silencio total, sin buscar nada. O una bendición antes de comer.",q:"¿Qué le da sentido a tu vida en este momento?"}];
const ESC_PISTA={M01:"fondos/cosmos.jpg",M02:"escenas/lluvia.jpg",M03:"escenas/noche.mp4",M04:"escenas/bosque.jpg",M05:"escenas/portal.jpg",M06:"fondos/loto.jpg",M07:"fondos/andes.jpg",M08:"fondos/noche.jpg",M09:"fondos/amanecer.jpg",M10:"escenas/hd/shabat_p.jpg",M11:"fondos/desierto.jpg",M12:"fondos/mar.jpg",J01:"escenas/hd/j01_p.jpg",J02:"escenas/hd/j02_p.jpg",J03:"escenas/hd/j03_p.jpg",J04:"escenas/hd/j04_p.jpg",CH1:"escenas/chakra_cov_1.jpg",CH2:"escenas/chakra_cov_2.jpg",CH3:"escenas/chakra_cov_3.jpg",CH4:"escenas/chakra_cov_4.jpg",CH5:"escenas/chakra_cov_5.jpg",CH6:"escenas/chakra_cov_6.jpg",CH7:"escenas/chakra_cov_7.jpg"};
const ESC_HD={M01:"escenas/hd/m01_l.jpg",M02:"escenas/hd/m02_l.jpg",M04:"escenas/hd/m04_l.jpg",M05:"escenas/hd/m05_l.jpg",M06:"escenas/hd/m06_l.jpg",M07:"escenas/hd/m07_l.jpg",M09:"escenas/hd/m09_l.jpg",M10:"escenas/hd/shabat_l.jpg",M11:"escenas/hd/m11_l.jpg",M12:"escenas/hd/m12_l.jpg",J01:"escenas/hd/j01_l.jpg",J02:"escenas/hd/j02_l.jpg",J03:"escenas/hd/j03_l.jpg",J04:"escenas/hd/j04_l.jpg"};
const medio=(u,cls="",hd)=>/\.mp4$/.test(u)?`<video class="${cls}" src="${u}" muted loop playsinline autoplay></video>`:hd?`<picture><source media="(min-aspect-ratio: 1/1)" srcset="${hd}"><img class="${cls}" src="${u}" alt="" loading="lazy"></picture>`:`<img class="${cls}" src="${u}" alt="" loading="lazy">`;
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
let CONS={figs:[],sel:null};
const CONS_COL=["#e3c27a","#b9a7f0","#8fd3c7","#f0a6c8","#7fb2f0","#ff9f7a","#9fd18b","#d4a5f5","#c9c3a3","#e88f8f"];
const consNorm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function consRol(n){const s=consNorm(n);if(/^(yo|la persona|la persona)\b|mama|madre|abuela|hermana|tia\b|hija|prima|sobrina|esposa|novia|bisabuela|suegra|nieta|amiga|ella\b/.test(s))return "♀";if(/papa|padre|abuelo|hermano|tio\b|hijo|primo|sobrino|esposo|marido|novio|bisabuelo|suegro|nieto|amigo/.test(s)&&!/^(el|la|los|las|mi)\s/.test(s))return "♂";if(/^(el|la|los|las|mi)\s/.test(s)||/dinero|trabajo|miedo|salud|amor|casa|exito|enfermedad|pais|duelo|secreto|destino|vida|muerte/.test(s))return "◇";return ""}
function consAR(){const svg=$("#cSvg");return svg&&svg.clientWidth&&svg.clientHeight?svg.clientWidth/svg.clientHeight:1.4}
function consLibre(){const ar=consAR();let best=null,bs=-1e9;
  for(let i=0;i<=10;i++)for(let j=0;j<=8;j++){const x=.12+.76*i/10,y=.14+.7*j/8;
    let md=CONS.figs.length?Math.min(...CONS.figs.map(f=>Math.hypot((f.x-x)*ar,f.y-y))):1;
    const dc=Math.hypot((x-.5)*ar,y-.5);const sc=Math.min(md,.9)-.35*Math.abs(dc-.3)+Math.random()*.02;if(sc>bs){bs=sc;best={x,y}}}
  return best}
function consAdd(nombre){const i=CONS.figs.length,p=consLibre();const a=(Math.round(((Math.atan2((.5-p.x)*consAR(),-(.5-p.y))*180/Math.PI)+360)%360/15)*15)%360;
  const usados=new Set(CONS.figs.map(f=>f.c));const c=CONS_COL.find(k=>!usados.has(k))||CONS_COL[i%CONS_COL.length];
  const f={id:"f"+Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),n:String(nombre||"Figura").slice(0,24),x:p.x,y:p.y,a,c};CONS.figs.push(f);CONS.sel=f.id;CONS.nuevo=f.id;consDraw();return f}
function consGeo(){const svg=$("#cSvg");const W=svg.clientWidth||360,H=svg.clientHeight||360;return {W,H,r:Math.max(17,Math.min(27,Math.min(W,H)*.056))}}
function consFigSVG(f,G){const r=G.r,L=r*3.3,th=21*Math.PI/180,sn=Math.sin(th),cs=Math.cos(th),sel=CONS.sel===f.id,rol=consRol(f.n),k=CONS.figs.indexOf(f);
  const ini=esc((f.n.trim()[0]||"·").toUpperCase());
  return `<g class="cf" data-id="${f.id}" transform="translate(${(f.x*G.W).toFixed(1)} ${(f.y*G.H).toFixed(1)})"><g${CONS.nuevo===f.id?' class="cf-pop"':""}>
   <ellipse cx="0" cy="${(r*.95).toFixed(1)}" rx="${(r*1.15).toFixed(1)}" ry="${(r*.34).toFixed(1)}" fill="#000" opacity=".5" filter="url(#cBlur)"/>
   <g class="cf-g" transform="rotate(${f.a})">
    <path d="M${(-sn*r).toFixed(1)} ${(-cs*r).toFixed(1)}L${(-sn*L).toFixed(1)} ${(-cs*L).toFixed(1)}A${L.toFixed(1)} ${L.toFixed(1)} 0 0 1 ${(sn*L).toFixed(1)} ${(-cs*L).toFixed(1)}L${(sn*r).toFixed(1)} ${(-cs*r).toFixed(1)}Z" fill="url(#cBeam${k})"/>
    <path d="M${(-sn*L*.96).toFixed(1)} ${(-cs*L*.96).toFixed(1)}A${(L*.96).toFixed(1)} ${(L*.96).toFixed(1)} 0 0 1 ${(sn*L*.96).toFixed(1)} ${(-cs*L*.96).toFixed(1)}" fill="none" stroke="${f.c}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
    ${sel?`<line x1="0" y1="${(-r*1.4).toFixed(1)}" x2="0" y2="${(-L).toFixed(1)}" stroke="#ffe2a6" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/><g class="cf-h" data-h="1"><circle cx="0" cy="${(-L).toFixed(1)}" r="16" fill="transparent"/><circle cx="0" cy="${(-L).toFixed(1)}" r="7" fill="${f.c}" stroke="#fff" stroke-width="1.5"/></g>`:`<circle cx="0" cy="${(-L*.96).toFixed(1)}" r="2.6" fill="${f.c}"/>`}
   </g>
   <circle r="${(r*1.75).toFixed(1)}" fill="${f.c}" opacity="${sel?.3:.18}" filter="url(#cGlow)"/>
   ${sel?`<circle class="cf-sel" r="${(r*1.38).toFixed(1)}" fill="none" stroke="#ffe2a6" stroke-width="1.2" stroke-dasharray="3 5"/>`:""}
   <circle r="${r.toFixed(1)}" fill="url(#cTok${k})" stroke="${f.c}" stroke-width="1.4"/>
   <circle r="${(r*.8).toFixed(1)}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".8"/>
   <ellipse cx="${(-r*.22).toFixed(1)}" cy="${(-r*.46).toFixed(1)}" rx="${(r*.46).toFixed(1)}" ry="${(r*.2).toFixed(1)}" fill="#fff" opacity=".38"/>
   <text y="${(r*.06).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="IAHDisplay,serif" font-weight="600" font-size="${(r*1.05).toFixed(1)}" fill="#160f2e">${ini}</text>
   ${rol?`<g transform="translate(${(r*.78).toFixed(1)} ${(r*.72).toFixed(1)})"><circle r="${(r*.38).toFixed(1)}" fill="#0e0b1f" stroke="${f.c}" stroke-width="1"/><text text-anchor="middle" dominant-baseline="central" font-size="${(r*.46).toFixed(1)}" fill="${f.c}" font-family="'Segoe UI Symbol','Apple Symbols','DejaVu Sans',sans-serif">${rol}︎</text></g>`:""}
   <text y="${(r+17).toFixed(1)}" text-anchor="middle" font-family="IAHBody,sans-serif" font-size="13" font-weight="500" fill="#f4f0fb" stroke="rgba(7,6,15,.9)" stroke-width="3.5" paint-order="stroke" letter-spacing=".02em">${esc(f.n)}</text>
  </g></g>`}
function consDraw(){
  const svg=$("#cSvg");if(!svg)return;const G=consGeo(),{W,H}=G,cx=W/2,cy=H/2,R=Math.min(W,H)*.47;
  svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  let fl=`<defs><radialGradient id="cFloor" cx="50%" cy="50%" r="65%"><stop offset="0" stop-color="#231a4d"/><stop offset=".45" stop-color="#110c27"/><stop offset="1" stop-color="#050409"/></radialGradient>
   <filter id="cGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="${(G.r*.45).toFixed(1)}"/></filter><filter id="cBlur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>`+
   CONS.figs.map((f,k)=>`<radialGradient id="cTok${k}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="${f.c}"/><stop offset="1" stop-color="#1a1236"/></radialGradient><linearGradient id="cBeam${k}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${(-G.r*3.3).toFixed(1)}"><stop offset="0" stop-color="${f.c}" stop-opacity=".55"/><stop offset="1" stop-color="${f.c}" stop-opacity="0"/></linearGradient>`).join("")+`</defs>`;
  fl+=`<rect width="${W}" height="${H}" fill="url(#cFloor)"/><g fill="none" stroke="#e3c27a">`;
  for(let k=1;k<=6;k++)fl+=`<circle cx="${cx}" cy="${cy}" r="${(R*k/6).toFixed(1)}" stroke-opacity="${(.04+k*.013).toFixed(3)}"${k%2?' stroke-dasharray="2 6"':""}/>`;
  for(let k=0;k<12;k++){const t=k*Math.PI/6;fl+=`<line x1="${(cx+Math.sin(t)*R*.17).toFixed(1)}" y1="${(cy-Math.cos(t)*R*.17).toFixed(1)}" x2="${(cx+Math.sin(t)*R).toFixed(1)}" y2="${(cy-Math.cos(t)*R).toFixed(1)}" stroke-opacity=".045"/>`}
  for(let k=0;k<8;k++){const t=k*45,pr=R*.36;fl+=`<path transform="translate(${cx} ${cy}) rotate(${t})" d="M0 ${(-R*.08).toFixed(1)}Q${(pr*.32).toFixed(1)} ${(-pr*.55).toFixed(1)} 0 ${(-pr).toFixed(1)}Q${(-pr*.32).toFixed(1)} ${(-pr*.55).toFixed(1)} 0 ${(-R*.08).toFixed(1)}Z" stroke-opacity=".09"/>`}
  for(let k=0;k<72;k++){const t=k*Math.PI/36,l=k%6?.015:.04;fl+=`<line x1="${(cx+Math.sin(t)*R).toFixed(1)}" y1="${(cy-Math.cos(t)*R).toFixed(1)}" x2="${(cx+Math.sin(t)*R*(1+l)).toFixed(1)}" y2="${(cy-Math.cos(t)*R*(1+l)).toFixed(1)}" stroke-opacity=".18"/>`}
  fl+=`</g><circle cx="${cx}" cy="${cy}" r="2.5" fill="#e3c27a" opacity=".45"/>`;
  if(!CONS.figs.length)fl+=`<text x="${cx}" y="${cy+R*.62}" text-anchor="middle" font-family="IAHBody,sans-serif" font-size="13" fill="rgba(236,231,247,.5)">Agrega la primera figura arriba</text>`;
  const ord=CONS.figs.filter(f=>f.id!==CONS.sel).concat(CONS.figs.filter(f=>f.id===CONS.sel));
  svg.innerHTML=fl+ord.map(f=>consFigSVG(f,G)).join("");CONS.nuevo=null;consBarra()}
function consBarra(){const f=CONS.figs.find(z=>z.id===CONS.sel);const dir=a=>["arriba","arriba a la derecha","la derecha","abajo a la derecha","abajo","abajo a la izquierda","la izquierda","arriba a la izquierda"][Math.round(a/45)%8];
  $("#cSelName").innerHTML=f?`<i style="color:${f.c};background:${f.c}"></i>${esc(f.n)} <small>· mira hacia ${dir(f.a)}</small>`:`<small>${CONS.figs.length?"Toca una figura para elegirla":"Aún no hay figuras"}</small>`;
  ["#cL","#cR","#cDel"].forEach(s=>{const b=$(s);if(b)b.disabled=!f});if(f)$("#cDel").title=`Quitar a ${f.n} (Supr)`}
function consPos(f){const svg=$("#cSvg"),G=consGeo(),g=svg.querySelector(`.cf[data-id="${f.id}"]`);if(!g)return;g.setAttribute("transform",`translate(${(f.x*G.W).toFixed(1)} ${(f.y*G.H).toFixed(1)})`);const b=g.querySelector(".cf-g");b&&b.setAttribute("transform",`rotate(${f.a})`)}
function consRot(d){const f=CONS.figs.find(z=>z.id===CONS.sel);if(f){f.a=((f.a+d)%360+360)%360;consPos(f);consBarra()}}
function consDel(){if(!CONS.sel)return;CONS.figs=CONS.figs.filter(z=>z.id!==CONS.sel);CONS.sel=null;consDraw()}
try{(function(){const svg=$("#cSvg");if(!svg)return;let D=null;
  const pt=e=>{const r=svg.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,r}};
  svg.addEventListener("pointerdown",e=>{const g=e.target.closest(".cf");const p=pt(e);
    if(!g){if(CONS.sel){CONS.sel=null;consDraw()}return}
    e.preventDefault();const f=CONS.figs.find(z=>z.id===g.dataset.id);if(!f)return;try{svg.setPointerCapture(e.pointerId)}catch(_){}
    const rot=!!e.target.closest(".cf-h");if(CONS.sel!==f.id){CONS.sel=f.id;consDraw()}
    D={f,rot,id:e.pointerId,dx:f.x-p.x,dy:f.y-p.y,sx:e.clientX,sy:e.clientY,mov:false};const gg=svg.querySelector(`.cf[data-id="${f.id}"]`);gg&&gg.classList.add("drag");try{svg.focus({preventScroll:true})}catch(_){}});
  svg.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.id)return;const p=pt(e);if(Math.hypot(e.clientX-D.sx,e.clientY-D.sy)>3)D.mov=true;if(!D.mov)return;
    if(D.rot){const ang=Math.atan2((p.x-D.f.x)*p.r.width,-(p.y-D.f.y)*p.r.height)*180/Math.PI;D.f.a=((Math.round(ang/5)*5)%360+360)%360;consPos(D.f);consBarra();return}
    const G=consGeo(),mx=(G.r*1.2)/G.W,my=(G.r*1.2)/G.H,myb=(G.r+24)/G.H;D.f.x=Math.max(mx,Math.min(1-mx,p.x+D.dx));D.f.y=Math.max(my,Math.min(1-myb,p.y+D.dy));consPos(D.f)});
  const fin=e=>{if(!D||e.pointerId!==D.id)return;try{svg.releasePointerCapture(e.pointerId)}catch(_){}const gg=svg.querySelector(".cf.drag");gg&&gg.classList.remove("drag");D=null};
  svg.addEventListener("pointerup",fin);svg.addEventListener("pointercancel",fin);
  document.addEventListener("keydown",e=>{if(!$("#cons").classList.contains("open"))return;const t=document.activeElement&&document.activeElement.tagName;if(/INPUT|TEXTAREA|SELECT/.test(t))return;
    if((e.key==="Delete"||e.key==="Backspace")&&CONS.sel){e.preventDefault();consDel()}
    else if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&CONS.sel){e.preventDefault();consRot((e.key==="ArrowLeft"?-1:1)*(e.shiftKey?45:15))}
    else if(e.key==="Escape"&&CONS.sel){e.preventDefault();CONS.sel=null;consDraw()}});
  addEventListener("resize",()=>{if($("#cons").classList.contains("open"))consDraw()});
})();}catch(e){console.debug("IAH",e.message)}
function consDescribir(){
  const dir=a=>["arriba","arriba-derecha","derecha","abajo-derecha","abajo","abajo-izquierda","izquierda","arriba-izquierda"][Math.round(a/45)%8];const ar=consAR();
  const F=CONS.figs.map(f=>({figura:f.n,x:Math.round(f.x*100),y:Math.round(f.y*100),mira_hacia:dir(f.a),angulo:Math.round(f.a)}));
  const rel=[];for(let i=0;i<CONS.figs.length;i++)for(let j=i+1;j<CONS.figs.length;j++){const a=CONS.figs[i],b=CONS.figs[j];const d=Math.hypot((a.x-b.x)*ar,a.y-b.y)/Math.max(1,ar)*1.15;
    const ang=v=>(Math.atan2(v.x*ar,-v.y)*180/Math.PI+360)%360;const toB=ang({x:b.x-a.x,y:b.y-a.y}),toA=ang({x:a.x-b.x,y:a.y-b.y});
    const look=(f,t)=>{const dd=Math.abs(((f.a-t)+540)%360-180);return dd<=35?"mira de frente a":dd>=145?"da la espalda a":"mira de lado a"};
    rel.push(`${a.n} ${look(a,toB)} ${b.n}; ${b.n} ${look(b,toA)} ${a.n}; distancia ${d<.18?"muy cerca":d<.35?"cerca":d<.55?"media":"lejos"}`)}
  return {figuras:F,relaciones:rel,nota:"Coordenadas 0-100 (x izquierda→derecha, y arriba→abajo); ángulo 0 = mira hacia arriba, 90 = derecha."};
}
function openCons(){$("#cons").classList.add("open");setTimeout(consDraw,50)}
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
try{$("#cAdd").onclick=()=>{const n=$("#cNom").value.trim();if(n){consAdd(n);$("#cNom").value=""}};}catch(e){console.debug("IAH",e.message)}
try{$("#cNom").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#cAdd").click()}});}catch(e){console.debug("IAH",e.message)}
try{$("#cL").onclick=()=>consRot(-45);}catch(e){console.debug("IAH",e.message)}
try{$("#cR").onclick=()=>consRot(45);}catch(e){console.debug("IAH",e.message)}
try{$("#cDel").onclick=consDel;}catch(e){console.debug("IAH",e.message)}
try{$("#cClr").onclick=()=>{CONS={figs:[],sel:null};consDraw()};}catch(e){console.debug("IAH",e.message)}
openCons();
})();