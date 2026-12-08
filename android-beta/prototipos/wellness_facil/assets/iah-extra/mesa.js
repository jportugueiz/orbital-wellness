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
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
var MESA=null;
function mesaNuevo(){return {reg:[],dia:{},perfil:{estilos:[],organico:"",presupuesto:"",tiempo:"",alergias:"",evita:"",encanta:"",indicaciones:"",u:0},rec:[],cfg:{diaria:false,preg:"",u:0},pausa:0,del:[]}}
try{MESA=mesaNuevo();}catch(e){console.debug("IAH",e.message)}
function mesaDump(){return MESA?{mesa:MESA}:{}}
function mesaLoad(...src){const M=mesaNuevo(),reg=new Map(),rec=new Map(),del=new Set();let pu=-1,cu=-1;
  for(const s0 of src){const s=s0&&s0.mesa;if(!s||typeof s!=="object")continue;
    for(const d of (Array.isArray(s.del)?s.del:[]))del.add(d);
    for(const x of (Array.isArray(s.reg)?s.reg:[])){if(!x||!x.t)continue;const o=reg.get(x.t);if(!o||(x.u||0)>=(o.u||0))reg.set(x.t,x)}
    for(const x of (Array.isArray(s.rec)?s.rec:[])){if(!x||!x.id)continue;const o=rec.get(x.id);if(!o||(x.u||0)>=(o.u||0))rec.set(x.id,x)}
    for(const [f,v] of Object.entries(s.dia&&typeof s.dia==="object"?s.dia:{})){if(v&&(!M.dia[f]||(v.u||0)>=(M.dia[f].u||0)))M.dia[f]=v}
    if(s.perfil&&typeof s.perfil==="object"&&(s.perfil.u||0)>=pu){M.perfil={...M.perfil,...s.perfil};pu=s.perfil.u||0}
    if(s.cfg&&typeof s.cfg==="object"&&(s.cfg.u||0)>=cu){M.cfg={...M.cfg,...s.cfg};cu=s.cfg.u||0}
    M.pausa=Math.max(M.pausa,+s.pausa||0)}
  M.del=[...del].slice(-400);M.reg=[...reg.values()].filter(x=>!del.has(x.t)).sort((a,b)=>a.t-b.t).slice(-600);M.rec=[...rec.values()].filter(x=>!del.has(x.id)).slice(-80);
  if(!Array.isArray(M.perfil.estilos))M.perfil.estilos=[];MESA=M;try{if($("#mesa")&&$("#mesa").classList.contains("open"))mesaRender()}catch(e){}}
const MESA_MOM=[["desayuno","Desayuno"],["almuerzo","Almuerzo"],["once","Once"],["cena","Cena"],["picoteo","Picoteo"],["otro","Otro"]];
const MESA_HAM=["Nada","Poca","Justa","Bastante","Muchísima"],MESA_SAT=["Con ganas","Algo","Bien","Muy bien","Plena"];
const MESA_EN=[["baja","Baja"],["estable","Estable"],["alta","Alta"]],MESA_AN=[["tranquila","Tranquila"],["contenta","Contenta"],["ansiosa","Ansiosa"],["triste","Triste"],["cansada","Cansada"],["irritable","Irritable"]];
const MESA_DG=[["liviana","Liviana"],["normal","Normal"],["pesada","Pesada"],["molestias","Molestias"]],MESA_SUE=[["bien","Bien"],["regular","Regular"],["mal","Mal"]];
const MESA_EST=[["omnivora","Omnívora"],["flexitariana","Flexitariana"],["pescetariana","Pescetariana"],["vegetariana","Vegetariana"],["vegana","Vegana"],["mediterranea","Mediterránea"],["lowcarb","Baja en carbohidratos"],["keto","Keto"],["kosher","Estilo kosher"],["singluten","Sin gluten"],["sinlactosa","Sin lactosa"]];
const MESA_ORG=[["no","No es prioridad"],["puedo","Cuando se puede"],["prioridad","Prioridad"]],MESA_PRE=[["ajustado","Ajustado"],["medio","Medio"],["holgado","Holgado"]],MESA_TIE=[["casi","Casi no cocino"],["15","15 min"],["30","30 min"],["encanta","Me encanta cocinar"]];
const mesaLbl=(L,k)=>(L.find(x=>x[0]===k)||[k,""])[1];
const MESA_TCA_RX=/atrac[oó]n|v[oó]mit|me provoqu[eé]|laxante|diur[eé]tic|purg|compens(ar|é|e)|castig|culpa|no com[ií] nada|me salt[eé] (el|la|las|los)|no merezco comer|asco de m[ií]|odio mi cuerpo|gorda|quemar lo que com|me port[eé] mal|ayun\w* (de )?(\d+|dos|tres|cuatro|cinco|varios) d[ií]as|ayuno seco|solo (agua|caf[eé]) (todo|hoy)|bajar \d+ ?(kg|kilos|libras)|no quiero comer/i;
function mesaTCA(s){return MESA_TCA_RX.test(String(s||""))}
function mesaPausada(){if(MESA&&MESA.pausa&&Date.now()-MESA.pausa<14*864e5)return true;
  const lim=Date.now()-14*864e5;try{return msgs.some(m=>m.r==="u"&&!m.h&&m.t>lim&&mesaTCA(m.c))}catch(e){return false}}
function mesaCrisis(){try{return typeof enCrisisReciente==="function"&&enCrisisReciente()}catch(e){return false}}
function mesaGuardar(){try{persist()}catch(e){}}
const mesaHoy=()=>etParts().iso;
function mesaHoraMom(m){return ({desayuno:"08:30",almuerzo:"13:30",once:"18:00",cena:"20:30"})[m]||"12:00"}
function mesaMomAuto(){const m=minDe(etParts().hora);return m<11*60?"desayuno":m<16*60?"almuerzo":m<19*60+30?"once":"cena"}
function mesaDelDia(f){return MESA.reg.filter(x=>x.f===f)}
const MESA_ENV={baja:1,estable:2,alta:3},MESA_SV={mal:1,regular:2,bien:3};
const mesaProm=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
function mesaPistas(dias){const hoy=mesaHoy(),F=[];for(let i=(dias||14)-1;i>=0;i--)F.push(addDays(hoy,-i));const R=MESA.reg.filter(x=>F.includes(x.f)),P=[];
  if(new Set(R.map(x=>x.f)).size<4)return {pistas:[],faltan:true};
  const tarde=[],temprano=[];for(const f of F){const L=R.filter(x=>x.f===f&&(x.mom==="cena"||minDe(x.h||"12:00")>=19*60));if(!L.length)continue;const s=(MESA.dia[addDays(f,1)]||{}).sue;if(!MESA_SV[s])continue;
    (L.some(x=>minDe(x.h||"12:00")>=21*60)?tarde:temprano).push(MESA_SV[s])}
  if(tarde.length>=2&&temprano.length>=2){const d=mesaProm(temprano)-mesaProm(tarde);if(d>=.5)P.push("Las noches que comiste después de las 21\u00a0h, anotaste que dormiste peor. ¿Te suena?");else if(d<=-.5)P.push("Curioso: las noches que cenaste más tarde dormiste igual o mejor. Tu cuerpo tiene su propio ritmo.")}
  const con=[],sin=[];for(const f of F){const L=R.filter(x=>x.f===f);if(!L.length)continue;const e=mesaProm(L.filter(x=>x.mom!=="desayuno"&&MESA_ENV[x.en]).map(x=>MESA_ENV[x.en]));if(e==null)continue;(L.some(x=>x.mom==="desayuno")?con:sin).push(e)}
  if(con.length>=2&&sin.length>=2){const d=mesaProm(con)-mesaProm(sin);if(d>=.5)P.push("Los días que desayunaste, anotaste más energía durante el resto del día.");else if(d<=-.5)P.push("Los días sin desayuno tu energía no bajó: quizá a ti te acomoda empezar más tarde.")}
  const h5=R.filter(x=>x.ham>=5&&x.dg),otros=R.filter(x=>x.ham&&x.ham<5&&x.dg);
  if(P.length<2&&h5.length>=2&&otros.length>=2){const p=a=>a.filter(x=>x.dg==="pesada"||x.dg==="molestias").length/a.length;if(p(h5)-p(otros)>=.3)P.push("Cuando llegaste a comer con muchísima hambre, la digestión quedó más pesada. A veces un pequeño puente entre comidas ayuda.")}
  const pes=R.filter(x=>x.dg==="pesada"||x.dg==="molestias");if(P.length<2&&pes.length>=2){const c={};pes.forEach(x=>c[x.mom]=(c[x.mom]||0)+1);const [m,n]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(n/pes.length>=.6&&n>=2)P.push("La digestión pesada apareció sobre todo en "+({desayuno:"el desayuno",almuerzo:"el almuerzo",once:"la once",cena:"la cena",picoteo:"los picoteos",otro:"otros momentos"}[m]||m)+".")}
  return {pistas:P.slice(0,2),faltan:false}}
function mesaSemana(dias){dias=Math.max(1,Math.min(+dias||7,28));const hoy=mesaHoy(),F=[];for(let i=dias-1;i>=0;i--)F.push(addDays(hoy,-i));
  return {dias:F.map(f=>({fecha:f,sueno_noche_anterior:(MESA.dia[f]||{}).sue||null,comidas:mesaDelDia(f).map(x=>({momento:x.mom,hora:x.h,que:String(x.txt||"").slice(0,240),hambre_antes:x.ham||null,satisfaccion:x.sat||null,energia:x.en||null,animo:x.an||null,digestion:x.dg||null,nota:x.nota||undefined}))})).filter(d=>d.comidas.length||d.sueno_noche_anterior),
    pistas_de_la_app:mesaPistas(Math.max(dias,14)).pistas,perfil:mesaPerfilTxt()||"(sin perfil)",pregunta_diaria:MESA.cfg.diaria?"activada":"desactivada"}}
function mesaPerfilTxt(){const P=MESA.perfil,a=[];if(P.estilos.length)a.push("Cómo come: "+P.estilos.map(k=>mesaLbl(MESA_EST,k)).join(", "));if(P.organico)a.push("Orgánico: "+mesaLbl(MESA_ORG,P.organico));
  if(P.presupuesto)a.push("Presupuesto: "+mesaLbl(MESA_PRE,P.presupuesto));if(P.tiempo)a.push("Tiempo para cocinar: "+mesaLbl(MESA_TIE,P.tiempo));
  for(const [k,n] of [["alergias","Alergias o intolerancias"],["evita","Evita o no le gusta"],["encanta","Le encanta"],["indicaciones","Indicaciones de su médica o nutricionista"]])if(P[k])a.push(n+": "+m2L(P[k],200));return a.join(". ")}
function mesaRegistrar(o){const f=/^\d{4}-\d{2}-\d{2}$/.test(o.f||"")?o.f:mesaHoy(),n=x=>{x=Math.round(+x);return x>=1&&x<=5?x:null};
  const e={t:Date.now()+Math.floor(Math.random()*1000)/1000,u:Date.now(),f,h:/^\d{2}:\d{2}$/.test(o.h||"")?o.h:(f!==mesaHoy()?mesaHoraMom(o.mom):etParts().hora),mom:MESA_MOM.some(m=>m[0]===o.mom)?o.mom:mesaMomAuto(),
    txt:m2L(o.txt,600),ham:n(o.ham),sat:n(o.sat),en:MESA_EN.some(m=>m[0]===o.en)?o.en:"",an:MESA_AN.some(m=>m[0]===o.an)?o.an:"",dg:MESA_DG.some(m=>m[0]===o.dg)?o.dg:"",nota:m2L(o.nota,300)};
  if(!e.txt&&!e.nota)return null;MESA.reg.push(e);MESA.reg=MESA.reg.slice(-600);const tca=mesaTCA(e.txt+" "+e.nota);if(tca)MESA.pausa=Date.now();mesaGuardar();return {e,tca}}
function mesaBorrar(t){MESA.reg=MESA.reg.filter(x=>x.t!==t);MESA.rec=MESA.rec.filter(x=>x.id!==t);if(!MESA.del.includes(t))MESA.del.push(t);MESA.del=MESA.del.slice(-400);mesaGuardar()}
function mesaSetDiaria(v){MESA.cfg.diaria=!!v;MESA.cfg.u=Date.now();mesaGuardar();try{mesaRender()}catch(e){}try{mesaBrujula()}catch(e){}}
const MESA_CSS=`
#mesa .ag-wrap{max-width:760px;margin:0 auto}
.ms-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.ms-tabs button{flex:none;background:rgba(255,255,255,.03);border:1px solid rgba(185,167,240,.25);color:var(--lav);border-radius:999px;padding:8px 14px;font:inherit;font-size:13.5px;cursor:pointer;min-height:38px}
.ms-tabs button.on{background:linear-gradient(135deg,rgba(227,194,122,.24),rgba(185,167,240,.14));border-color:#e3c27a;color:#ffe9b8}
.ms-card{margin-top:12px;padding:16px;border-radius:20px;border:1px solid rgba(227,194,122,.16);background:linear-gradient(160deg,rgba(40,30,85,.42),rgba(12,9,28,.62));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 10px 40px rgba(0,0,0,.25)}
.ms-card h4{font-family:IAHDisplay,IAHSerif,serif;font-weight:500;font-size:22px;color:#e3c27a;margin:0 0 4px;letter-spacing:.02em}
.ms-card .exp{font-size:12.5px;color:var(--mute);line-height:1.5;margin:0 0 10px}
.ms-l{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--lav);margin:14px 0 7px;opacity:.9}
.ms-chips{display:flex;flex-wrap:wrap;gap:7px}
.ms-c{background:rgba(255,255,255,.03);border:1px solid rgba(185,167,240,.28);color:var(--ink);border-radius:999px;padding:7px 13px;font:inherit;font-size:13.5px;cursor:pointer;min-height:36px}
.ms-c.on{background:linear-gradient(135deg,rgba(227,194,122,.26),rgba(185,167,240,.16));border-color:#e3c27a;color:#ffe9b8}
.ms-sc{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.ms-sc button{width:40px;height:40px;border-radius:50%;border:1px solid rgba(227,194,122,.35);background:rgba(255,255,255,.03);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
.ms-sc button.on{background:radial-gradient(circle at 35% 30%,#ffe9b8,#e3c27a 60%,#a8873f);color:#1a1230;border-color:transparent;box-shadow:0 0 18px rgba(227,194,122,.45)}
.ms-sc small{font-size:12px;color:var(--mute);margin-left:4px;min-width:70px}
#mesa textarea,#mesa input[type=text]{width:100%;background:rgba(8,6,20,.55);color:var(--ink);border:1px solid rgba(185,167,240,.25);border-radius:14px;padding:11px 13px;font:inherit;font-size:16px;box-sizing:border-box}
#mesa textarea{min-height:84px;resize:vertical;line-height:1.45}
.ms-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;align-items:center}
.ms-b{background:linear-gradient(135deg,#e3c27a,#c9a45c);color:#1a1230;border:none;border-radius:999px;padding:11px 20px;font:inherit;font-size:14.5px;font-weight:500;cursor:pointer;min-height:42px}
.ms-b.gh{background:rgba(255,255,255,.04);color:var(--ink);border:1px solid var(--line);font-weight:400}
.ms-b:disabled{opacity:.45;cursor:default}
.ms-ok{font-size:13px;color:#e3c27a}
.ms-ent{border-top:1px solid rgba(255,255,255,.07);padding:11px 0;display:flex;gap:10px;align-items:flex-start}
.ms-ent:first-child,.ms-card h4+.ms-ent{border-top:none}
.ms-ent .tx{flex:1;min-width:0;font-size:14.5px;line-height:1.45;white-space:pre-wrap;word-break:break-word}
.ms-ent .mt{display:block;font-size:11.5px;color:var(--lav);letter-spacing:.06em;margin-bottom:3px}
.ms-ent .tg{display:block;font-size:12px;color:var(--mute);margin-top:3px}
.ms-x{flex:none;background:none;border:1px solid rgba(240,182,164,.3);color:#f0b6a4;border-radius:10px;width:34px;height:34px;cursor:pointer;font:inherit}
.ms-x.ask{background:rgba(240,120,100,.18);width:auto;padding:0 10px}
.ms-week{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.ms-day{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;border:1px solid rgba(185,167,240,.18);border-radius:14px;padding:8px 2px;text-align:center;background:rgba(255,255,255,.02);cursor:pointer;min-height:88px;color:var(--ink);font:inherit;min-width:0}
.ms-day.on{border-color:#e3c27a;background:rgba(227,194,122,.08)}
.ms-day b{display:block;font-family:IAHDisplay,serif;font-size:17px;color:#fff;font-weight:500}
.ms-day small{display:block;font-size:10.5px;color:var(--mute);text-transform:capitalize;white-space:nowrap}
.ms-day small.su{margin-top:auto;font-size:10px;text-transform:none}.ms-day small.su.mal{color:#f0b6a4}.ms-day small.su.bien{color:#e3c27a}
.ms-dots{display:flex;justify-content:center;flex-wrap:wrap;gap:3px;margin:6px 0 3px;min-height:9px}
.ms-dots i{width:8px;height:8px;border-radius:50%;background:rgba(185,167,240,.55)}
.ms-dots i.alta{background:#e3c27a;box-shadow:0 0 6px rgba(227,194,122,.7)}.ms-dots i.baja{background:rgba(255,255,255,.22)}
.ms-pista{font-family:IAHDisplay,IAHSerif,serif;font-size:19px;line-height:1.35;color:#fff6e0;padding:10px 0 10px 14px;border-left:2px solid #e3c27a;margin:8px 0}
.ms-cuidado{margin-top:16px;padding:13px 15px;border-radius:16px;border:1px solid rgba(185,167,240,.22);background:rgba(60,45,120,.22);font-size:12.5px;line-height:1.55;color:var(--ink)}
.ms-cuidado b{color:#e3c27a;font-weight:500}
.ms-tca{border-color:rgba(227,194,122,.45);background:linear-gradient(135deg,rgba(80,60,130,.45),rgba(20,14,40,.6));font-size:14px}
.ms-sw{display:flex;align-items:center;gap:12px;font-size:14px;line-height:1.4;cursor:pointer;padding:4px 0}
.ms-sw span{flex:1}.ms-sw small{display:block;color:var(--mute);font-size:12px;margin-top:2px}
.ms-sw i{flex:none;width:46px;height:28px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);position:relative}
.ms-sw i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#cfc8e6;transition:transform .2s}
.ms-sw.on i{background:linear-gradient(135deg,#e3c27a,#c9a45c);border-color:transparent}.ms-sw.on i::after{transform:translateX(18px);background:#1a1230}
.mesa-bc{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding:10px 12px;border-radius:14px;border:1px dashed rgba(227,194,122,.35);font-size:13.5px}
.mesa-bc span{flex:1;min-width:150px}.mesa-bc button{background:none;border:1px solid rgba(227,194,122,.5);color:#ffe9b8;border-radius:999px;padding:7px 13px;font:inherit;font-size:13px;cursor:pointer}
@media (min-width:900px){.ms-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:14px;align-items:start}.ms-grid>.ms-card{margin-top:12px}}
`;
let MS_TAB="hoy",MS_DIA=null,MS_F={};
function mesaCrear(){if($("#mesa"))return;const st=document.createElement("style");st.id="mesaCSS";st.textContent=MESA_CSS;document.head.appendChild(st);
  const s=document.createElement("section");s.className="agenda";s.id="mesa";s.setAttribute("role","dialog");s.setAttribute("aria-label","Mesa consciente");
  s.innerHTML=`<div class="ag-wrap"><div class="ag-top"><h3>Mesa consciente</h3><button class="iconbtn" data-x aria-label="Cerrar">✕</button></div>
   <div class="ag-sub">Un cuaderno amable de lo que comes y de cómo te sientes. Sin calorías, sin peso, sin juicio: solo atención.</div>
   <div class="ms-tabs" role="tablist">${[["hoy","🍽️ Hoy"],["semana","☽ Mi semana"],["perfil","✦ Mi forma de comer"],["recetas","📖 Recetas"]].map(([k,l])=>`<button role="tab" data-tab="${k}">${l}</button>`).join("")}</div>
   <div id="msBody"></div></div>`;
  s.querySelector("[data-x]").onclick=()=>s.classList.remove("open");
  s.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{MS_TAB=b.dataset.tab;mesaRender();s.scrollTop=0});document.body.appendChild(s)}
function mesaAbrir(tab){mesaCrear();if(tab)MS_TAB=tab;try{$("#panel").classList.remove("open")}catch(e){}mesaRender();$("#mesa").classList.add("open");$("#mesa").scrollTop=0}
function mesaCerrar(){const s=$("#mesa");if(s)s.classList.remove("open")}
function mesaCuidado(fuerte){return `<div class="ms-cuidado${fuerte?" ms-tca":""}">${fuerte?"<b>Gracias por anotarlo con honestidad.</b> Lo que escribiste merece cuidado, no juicio. Si la comida, la culpa o el cuerpo te están pesando, no tienes que resolverlo sola: ":"<b>Si la comida se vuelve una carga</b> (culpa, miedo a ciertos alimentos, saltarte comidas para compensar), hay ayuda sin dietas: "}la línea de <b>ANAD</b> <a href="tel:18883757767" style="color:#ffe9b8">1-888-375-7767</a>, tu médica o una nutricionista especializada; en Chile, <b>Salud Responde</b> <a href="tel:6003607777" style="color:#ffe9b8">600 360 7777</a>. Si estás en peligro: <b>988</b> o <b>911</b>.</div>`}
function mesaSwHtml(){const on=!!MESA.cfg.diaria;return `<div class="ms-sw${on?" on":""}" role="switch" tabindex="0" aria-checked="${on}" data-msw><span>Pregunta diaria «¿qué comiste hoy?»<small>${on?"Activada: IAH puede preguntarte una vez al día, nunca en un momento difícil.":"Desactivada: IAH no te pregunta por la comida si tú no la traes."}</small></span><i></i></div>`}
function mesaWireSw(root){root.querySelectorAll("[data-msw]").forEach(b=>{const fn=()=>mesaSetDiaria(!MESA.cfg.diaria);b.onclick=fn;b.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();fn()}}})}
function mesaChips(L,sel,attr,multi){return `<div class="ms-chips">${L.map(([k,l])=>{const on=multi?sel.includes(k):sel===k;return `<button class="ms-c${on?" on":""}" ${attr}="${k}" aria-pressed="${on}">${l}</button>`}).join("")}</div>`}
function mesaEscala(k,v,L){return `<div class="ms-sc" role="radiogroup">${[1,2,3,4,5].map(n=>`<button role="radio" aria-checked="${v===n}" aria-label="${n}: ${L[n-1]}" class="${v===n?"on":""}" data-sc="${k}" data-v="${n}">${n}</button>`).join("")}<small>${v?L[v-1]:""}</small></div>`}
function mesaEntHtml(x,conFecha){const tg=[x.ham?"hambre "+x.ham+"/5":"",x.sat?"satisfacción "+x.sat+"/5":"",x.en?"energía "+mesaLbl(MESA_EN,x.en).toLowerCase():"",x.an?mesaLbl(MESA_AN,x.an).toLowerCase():"",x.dg?"digestión "+mesaLbl(MESA_DG,x.dg).toLowerCase():""].filter(Boolean).join(" · ");
  return `<div class="ms-ent"><div class="tx"><span class="mt">${conFecha?esc(fechaCorta(Date.parse(x.f+"T12:00:00Z")))+" · ":""}${esc(mesaLbl(MESA_MOM,x.mom))} · ${esc(x.h||"")}</span>${esc(String(x.txt||""))}${x.nota?`<span class="tg">“${esc(String(x.nota))}”</span>`:""}${tg?`<span class="tg">${esc(tg)}</span>`:""}</div><button class="ms-x" data-del="${x.t}" aria-label="Borrar">✕</button></div>`}
function mesaRender(){const B=$("#msBody");if(!B||!MESA)return;$("#mesa").querySelectorAll("[data-tab]").forEach(b=>{const on=b.dataset.tab===MS_TAB;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
  const hoy=mesaHoy(),pz=mesaPausada();let h="";
  if(MS_TAB==="hoy"){const F=MS_F;if(!F.mom)F.mom=mesaMomAuto();const L=mesaDelDia(hoy).slice().reverse(),su=(MESA.dia[hoy]||{}).sue||"";
    h=`<div class="ms-grid"><div class="ms-card"><h4>¿Qué comiste?</h4><div class="exp">Con tus palabras, como te salga. Nada de cantidades.</div>
      ${mesaChips(MESA_MOM,F.mom,"data-mom")}
      <div class="ms-l">Cuándo</div><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${mesaChips([["hoy","Hoy"],["ayer","Ayer"]],F.dia||"hoy","data-mdia")}<label class="exp" style="margin:0;display:flex;gap:6px;align-items:center">a las <input type="time" id="msHora" value="${esc(F.h||(F.dia==="ayer"?mesaHoraMom(F.mom):etParts().hora))}" aria-label="Hora de la comida" style="width:auto;color-scheme:dark;background:rgba(255,255,255,.04);color:#f4ecd8;border:1px solid var(--line);border-radius:10px;padding:6px 8px;font:inherit"></label></div>
      <textarea id="msTxt" maxlength="600" placeholder="Por ejemplo: porotos con riendas y ensalada chilena, con mi mamá por videollamada" style="margin-top:10px" aria-label="Qué comiste">${esc(F.txt||"")}</textarea>
      <div class="ms-l">Hambre antes de comer</div>${mesaEscala("ham",F.ham,MESA_HAM)}
      <div class="ms-l">Satisfacción después</div>${mesaEscala("sat",F.sat,MESA_SAT)}
      <div class="ms-l">Energía</div>${mesaChips(MESA_EN,F.en||"","data-en")}
      <div class="ms-l">Ánimo</div>${mesaChips(MESA_AN,F.an||"","data-an")}
      <div class="ms-l">Digestión</div>${mesaChips(MESA_DG,F.dg||"","data-dg")}
      <div class="ms-l">Una nota, si quieres</div><input type="text" id="msNota" maxlength="300" placeholder="Comí apurada, la disfruté, era Shabat…" value="${esc(F.nota||"")}">
      <div class="ms-acts"><button class="ms-b" id="msSave">Guardar en mi mesa</button><span class="ms-ok" id="msOk"></span></div><div id="msTcaBox"></div></div>
     <div><div class="ms-card"><h4>Hoy</h4><div class="ms-l" style="margin-top:4px">¿Cómo dormiste anoche?</div>${mesaChips(MESA_SUE,su,"data-sue")}
       <div style="margin-top:12px">${L.length?L.map(x=>mesaEntHtml(x)).join(""):'<div class="exp" style="margin:6px 0 0">Todavía nada anotado hoy. No hace falta anotar todo: una comida que quieras mirar ya basta.</div>'}</div></div>
      <div class="ms-card">${mesaSwHtml()}<div class="exp" style="margin:8px 0 0">También está en ✦ Santuario → Tu maestro. Se guarda solo.</div></div></div></div>${mesaCuidado(pz)}`}
  else if(MS_TAB==="semana"){const F=[];for(let i=6;i>=0;i--)F.push(addDays(hoy,-i));if(!MS_DIA||!F.includes(MS_DIA))MS_DIA=hoy;const pi=mesaPistas(14);
    h=`<div class="ms-card"><h4>Tus últimos siete días</h4><div class="exp">Cada punto es una comida anotada; el dorado, cuando sentiste energía alta. Abajo, cómo dormiste la noche anterior.</div>
      <div class="ms-week">${F.map(f=>{const d=new Date(f+"T12:00:00Z"),L=mesaDelDia(f),s=(MESA.dia[f]||{}).sue;return `<button class="ms-day${f===MS_DIA?" on":""}" data-dia="${f}" aria-label="${esc(bcFechaSafe(f))}"><small>${DIAS[d.getUTCDay()].slice(0,3)}</small><b>${d.getUTCDate()}</b><div class="ms-dots">${L.map(x=>`<i class="${x.en||""}"></i>`).join("")}</div><small class="su ${s||""}">${s?"☾ "+(s==="regular"?"reg.":mesaLbl(MESA_SUE,s).toLowerCase()):"&nbsp;"}</small></button>`}).join("")}</div>
      <div style="margin-top:12px">${mesaDelDia(MS_DIA).map(x=>mesaEntHtml(x,true)).join("")||'<div class="exp">Ese día no hay comidas anotadas, y está bien.</div>'}</div></div>
     <div class="ms-card"><h4>Pistas de la semana</h4><div class="exp">No son reglas: son cosas que quizá quieras mirar. Tú sabes si te hacen sentido.</div>
      ${pz?'<div class="exp">Esta semana dejamos las pistas en pausa, para cuidarte. Si quieres conversar de cómo estás con la comida, IAH está aquí.</div>':pi.pistas.length?pi.pistas.map(p=>`<div class="ms-pista">${esc(p)}</div>`).join(""):`<div class="exp">${pi.faltan?"Con unos días más de registros aparecerán pistas, si las hay.":"Por ahora no aparece ningún patrón claro. Eso también es información."}</div>`}
      <div class="ms-acts"><button class="ms-b" id="msRefl" ${mesaCrisis()?"disabled":""}>✦ Mirar la semana con IAH</button></div></div>${mesaCuidado(pz)}`}
  else if(MS_TAB==="perfil"){const P=MESA.perfil;
    h=`<div class="ms-card"><h4>Mi forma de comer</h4><div class="exp">IAH lo lee para proponerte ideas a tu medida. Nada es obligatorio y lo cambias cuando quieras.</div>
      <div class="ms-l">Cómo comes (puedes elegir varias)</div>${mesaChips(MESA_EST,P.estilos,"data-est",true)}
      ${P.estilos.includes("keto")?'<div class="exp" style="margin-top:8px">La keto puede subir el colesterol y no conviene con algunos medicamentos: vale la pena conversarla con tu médica.</div>':""}
      <div class="ms-l">Orgánico</div>${mesaChips(MESA_ORG,P.organico,"data-org")}
      <div class="ms-l">Presupuesto</div>${mesaChips(MESA_PRE,P.presupuesto,"data-pre")}
      <div class="ms-l">Tiempo para cocinar</div>${mesaChips(MESA_TIE,P.tiempo,"data-tie")}
      ${[["alergias","Alergias o intolerancias","Maní, mariscos, lactosa…"],["evita","Lo que evitas o no te gusta","Cerdo, cilantro, picante…"],["encanta","Lo que te encanta","Palta, pastel de choclo, shakshuka…"],["indicaciones","Indicaciones de tu médica o nutricionista (opcional)","Por ejemplo: poca sal"]].map(([k,l,ph])=>`<div class="ms-l">${l}</div><input type="text" data-pf="${k}" maxlength="200" placeholder="${ph}" value="${esc(String(P[k]||""))}">`).join("")}
      <div class="ms-acts"><button class="ms-b" id="msPfOk">Guardar</button><span class="ms-ok" id="msOk"></span></div></div>`}
  else{const R=MESA.rec.slice().reverse();
    h=`<div class="ms-card"><h4>Guardar una receta o idea</h4><input type="text" id="msRT" maxlength="80" placeholder="Nombre: charquicán con quínoa…">
      <textarea id="msRX" maxlength="2000" placeholder="Ingredientes y pasos, o una idea suelta" style="margin-top:8px"></textarea>
      <div class="ms-acts"><button class="ms-b" id="msRSave">Guardar</button><button class="ms-b gh" id="msRIdeas" ${mesaCrisis()?"disabled":""}>✦ Pedirle ideas a IAH</button><span class="ms-ok" id="msOk"></span></div></div>
     <div class="ms-card"><h4>Tus recetas</h4>${R.length?R.map(r=>`<div class="ms-ent"><div class="tx"><span class="mt">${r.origen==="iah"?"De IAH":"Tuya"}${r.tags&&r.tags.length?" · "+esc(r.tags.join(", ")):""}</span><b style="font-family:IAHDisplay,serif;font-size:19px;font-weight:500;color:#fff">${esc(String(r.titulo||""))}</b>\n${esc(String(r.txt||""))}</div><button class="ms-x" data-del="${r.id}" aria-label="Borrar">✕</button></div>`).join(""):'<div class="exp">Aún no hay recetas. Puedes pedirle a IAH ideas según tu forma de comer, y él las guarda aquí si se lo pides.</div>'}</div>`}
  B.innerHTML=h;mesaWire(B)}
function bcFechaSafe(f){try{return bcFecha(f)}catch(e){return f}}
function mesaOk(t){const o=$("#msOk");if(o){o.textContent=t;setTimeout(()=>{if(o.isConnected)o.textContent=""},3500)}}
function mesaWire(B){const F=MS_F,re=()=>mesaRender();
  const keep=()=>{const t=$("#msTxt"),n=$("#msNota");if(t)F.txt=t.value;if(n)F.nota=n.value};
  B.querySelectorAll("[data-mom]").forEach(b=>b.onclick=()=>{keep();F.mom=b.dataset.mom;re()});
  B.querySelectorAll("[data-mdia]").forEach(b=>b.onclick=()=>{keep();F.dia=b.dataset.mdia;re()});
  {const hr=$("#msHora");if(hr)hr.onchange=()=>{F.h=/^\d{2}:\d{2}$/.test(hr.value)?hr.value:""}}
  B.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{keep();const k=b.dataset.sc,v=+b.dataset.v;F[k]=F[k]===v?null:v;re()});
  for(const k of ["en","an","dg"])B.querySelectorAll(`[data-${k}]`).forEach(b=>b.onclick=()=>{keep();F[k]=F[k]===b.dataset[k]?"":b.dataset[k];re()});
  B.querySelectorAll("[data-sue]").forEach(b=>b.onclick=()=>{keep();const f=mesaHoy(),v=b.dataset.sue,c=(MESA.dia[f]||{}).sue;MESA.dia[f]={sue:c===v?"":v,u:Date.now()};mesaGuardar();re()});
  B.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(!b.classList.contains("ask")){b.classList.add("ask");b.textContent="¿Borrar?";setTimeout(()=>{if(b.isConnected){b.classList.remove("ask");b.textContent="✕"}},3500);return}mesaBorrar(+b.dataset.del);keep();re()});
  B.querySelectorAll("[data-dia]").forEach(b=>b.onclick=()=>{MS_DIA=b.dataset.dia;re()});
  mesaWireSw(B);
  const sv=$("#msSave");if(sv)sv.onclick=()=>{keep();const hr=$("#msHora"),hv=hr&&/^\d{2}:\d{2}$/.test(hr.value)?hr.value:"";
    const r=mesaRegistrar({mom:F.mom,txt:F.txt,ham:F.ham,sat:F.sat,en:F.en,an:F.an,dg:F.dg,nota:F.nota,f:F.dia==="ayer"?addDays(mesaHoy(),-1):undefined,h:hv||undefined});
    if(!r){const t=$("#msTxt");if(t)t.focus();mesaOk("Escribe qué comiste, aunque sea una palabra");return}
    MS_F={};re();mesaOk("Guardado ✓");if(r.tca){const bx=$("#msTcaBox");if(bx)bx.innerHTML=mesaCuidado(true)}};
  const rf=$("#msRefl");if(rf)rf.onclick=()=>{if(mesaCrisis())return;mesaCerrar();
    msgs.push({r:"u",h:1,c:"(Mesa consciente: la persona pide mirar su semana de comidas contigo. Usa la herramienta alimentacion con accion=ver_semana y refleja como mucho 2 o 3 pistas en condicional, ligadas a cómo se sintió (energía, ánimo, digestión, sueño). Sin calorías, peso, porciones ni juicios; nada de \"bueno/malo\". Si ves señales de restricción, compensación o culpa, aplica el Protocolo TCA del tomo alimentacion.)",t:Date.now()});
    send("¿Me ayudas a mirar mi semana en la mesa? 🍽️")};
  const pf=$("#msPfOk"),P=MESA.perfil,pk=()=>{B.querySelectorAll("[data-pf]").forEach(i=>P[i.dataset.pf]=m2L(i.value,200))};
  B.querySelectorAll("[data-est]").forEach(b=>b.onclick=()=>{pk();const k=b.dataset.est,i=P.estilos.indexOf(k);i>=0?P.estilos.splice(i,1):P.estilos.push(k);P.u=Date.now();mesaGuardar();re()});
  for(const [a,k] of [["org","organico"],["pre","presupuesto"],["tie","tiempo"]])B.querySelectorAll(`[data-${a}]`).forEach(b=>b.onclick=()=>{pk();P[k]=P[k]===b.dataset[a]?"":b.dataset[a];P.u=Date.now();mesaGuardar();re()});
  if(pf)pf.onclick=()=>{pk();P.u=Date.now();mesaGuardar();mesaOk("Guardado ✓")};
  const rs=$("#msRSave");if(rs)rs.onclick=()=>{const t=m2L($("#msRT").value,80),x=String($("#msRX").value||"").trim().slice(0,2000);if(!t&&!x){$("#msRT").focus();return}
    MESA.rec.push({id:Date.now(),u:Date.now(),titulo:t||"Idea",txt:x,tags:[],origen:"la persona"});mesaGuardar();re();mesaOk("Guardada ✓")};
  const ri=$("#msRIdeas");if(ri)ri.onclick=()=>{if(mesaCrisis())return;mesaCerrar();
    msgs.push({r:"u",h:1,c:"(Mesa consciente: la persona pide ideas de recetas. Lee su perfil con alimentacion accion=perfil y propone 2 o 3 ideas simples a su medida (cultura chilena y judía, tiempo, presupuesto, alergias), sin calorías ni lenguaje de dieta. Ofrece guardarlas con accion=guardar_receta solo si ella quiere.)",t:Date.now()});
    send("¿Me das ideas de recetas para mi forma de comer?")}}
function mesaPuedePreguntar(){return !!(MESA&&MESA.cfg.diaria&&!mesaCrisis()&&!mesaPausada()&&MESA.cfg.preg!==mesaHoy()&&!mesaDelDia(mesaHoy()).length)}
function mesaOfrecer(){try{if(!mesaPuedePreguntar()||busy||!storeOk)return;const w=$("#welcome");if(w&&!w.classList.contains("hide"))return;
  if(document.querySelector(".agenda.open,#panel.open,.breath.open,#tarot.open,#rito.open"))return;const m=minDe(etParts().hora);if(m<12*60+30||m>21*60+30)return;
  if(document.querySelector(".mesa-bc"))return; // ya se ofrece dentro de la Brújula de la noche
  if(typeof aperLibre==="function"&&!aperLibre("mesa"))return; // árbitro de bienvenida
  const vis=msgs.filter(x=>!x.h&&(x.r==="u"||x.r==="a"));if(!vis.length||vis.at(-1).r!=="a"||Date.now()-vis.at(-1).t<20000)return;
  try{aperMarcar("mesa")}catch(e){}
  MESA.cfg.preg=mesaHoy();MESA.cfg.u=Date.now();mesaGuardar();
  const d=document.createElement("div");d.className="bcard mesa-oferta";d.innerHTML=`<b>🍽️ Mesa consciente</b><p>¿Quieres contarme qué comiste hoy y cómo te sentiste? Solo si te nace; «hoy no» también está perfecto.</p><div class="drow" style="gap:8px;margin-top:8px"><button data-a="1">Anotar</button><button data-a="0" style="background:none;border:1px solid var(--line);color:var(--mute)">Hoy no</button><button data-a="off" style="background:none;border:none;color:var(--mute);text-decoration:underline;font-size:12.5px">No volver a preguntar</button></div>`;
  d.querySelector('[data-a="1"]').onclick=()=>{d.remove();mesaAbrir("hoy")};d.querySelector('[data-a="0"]').onclick=()=>d.remove();d.querySelector('[data-a="off"]').onclick=()=>{d.remove();mesaSetDiaria(false)};
  $("#chat").appendChild(d);scrollDown()}catch(e){console.warn("mesa",e)}}
function mesaBrujula(){try{const hoy=mesaHoy(),ok=MESA&&MESA.cfg.diaria&&!mesaCrisis()&&!mesaPausada();
  document.querySelectorAll("#chat .bc.noche").forEach(el=>{const r=el.querySelector(".mesa-bc"),vivo=(el.dataset.bc||"").endsWith(hoy)&&el.querySelector("[data-cn]");
    if(!ok||!vivo){if(r)r.remove();return}if(r)return;const n=mesaDelDia(hoy).length;const x=document.createElement("div");x.className="mesa-bc";
    x.innerHTML=`<span>🍽️ ${n?"Hoy anotaste "+(n===1?"una comida":n+" comidas")+". ¿Algo más?":"¿Qué comiste hoy? Si quieres, anótalo."}</span><button type="button">Mesa consciente</button>`;
    x.querySelector("button").onclick=()=>mesaAbrir("hoy");const acts=el.querySelector(".bc-acts");acts?acts.parentNode.insertBefore(x,acts):el.appendChild(x)})}catch(e){}}
try{(function(){try{const ch=$("#chat");if(ch&&window.MutationObserver){let p=0;new MutationObserver(()=>{if(p)return;p=requestAnimationFrame(()=>{p=0;mesaBrujula()})}).observe(ch,{childList:true,subtree:true})}}catch(e){}})();}catch(e){console.debug("IAH",e.message)}
try{setInterval(mesaOfrecer,60000);}catch(e){console.debug("IAH",e.message)}
function mesaContexto(){if(!MESA||mesaCrisis())return "";const hoy=mesaHoy(),n7=MESA.reg.filter(x=>x.f>=addDays(hoy,-6)).length,pf=mesaPerfilTxt();
  if(mesaPausada())return "Mesa consciente (comida): hubo señales que piden el Protocolo TCA (tomo alimentacion, Parte 0). No propongas temas de comida, ni registros, ni números (calorías, kilos, horas de ayuno, porciones), ni planes o dietas. Si ella trae la comida, acompaña con calidez, sin juicio, y deriva con suavidad (ANAD 1-888-375-7767, su médica o una nutricionista especializada; en Chile, Salud Responde 600 360 7777).";
  let s="Mesa consciente (diario de comida opcional, sección 🍽️; tomo alimentacion): ";
  s+=MESA.cfg.diaria?`la persona ACTIVÓ la pregunta diaria: puedes preguntarle una vez al día, con naturalidad y con salida ("¿quieres contarme qué comiste hoy, o hoy no?"), si viene al caso y no hay duelo ni tema delicado${mesaDelDia(hoy).length?"; hoy ya anotó, así que no vuelvas a preguntar":MESA.cfg.preg===hoy?"; la app ya le ofreció anotar hoy, no insistas":""}.`:"la pregunta diaria está DESACTIVADA: no preguntes qué comió ni propongas registrar comida por iniciativa tuya; si ella trae la comida, acompáñala.";
  s+=` Registros en 7 días: ${n7}.`;if(pf)s+=" Su forma de comer: "+m2San(pf).slice(0,500)+".";
  return s+" Sin calorías, peso ni juicios (\"bueno/malo\"); marcos, no prescripciones; condiciones médicas, medicamentos o embarazo → nutricionista registrada o su médica."}
{const _ctx=contextoHoy;contextoHoy=function(){let s=_ctx.apply(this,arguments);try{const m=mesaContexto();if(m)s+="\n"+m}catch(e){}return s}}
if(typeof maestroRender==="function"){const _mr=maestroRender;maestroRender=function(){_mr.apply(this,arguments);try{const B=$("#tmBody");if(!B||B.querySelector("[data-msw]"))return;
  const c=document.createElement("div");c.className="tm-card";c.id="tmMesa";c.innerHTML=`<h4>Mesa consciente</h4><div class="exp">Tu cuaderno de comida, sin calorías ni peso. Viene apagada: tú decides si IAH te pregunta.</div>${mesaSwHtml()}<div class="exp" style="margin:8px 0 0"><a href="#" data-mabrir style="color:var(--lav)">Abrir Mesa consciente ›</a></div>`;
  const acts=B.querySelector(".md-acts");acts?B.insertBefore(c,acts):B.appendChild(c);
  c.querySelectorAll("[data-msw]").forEach(b=>{const fn=()=>{mesaSetDiaria(!MESA.cfg.diaria);const o=$("#tmMesa");if(o){o.remove();maestroRender()}};b.onclick=fn;b.onkeydown=e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();fn()}}});
  c.querySelector("[data-mabrir]").onclick=e=>{e.preventDefault();$("#maestro").classList.remove("open");mesaAbrir()}}catch(e){console.warn("mesa",e)}}}
if(typeof misDatosRender==="function"){const _md=misDatosRender;misDatosRender=function(){_md.apply(this,arguments);try{const B=$("#mdBody"),z=B&&B.querySelector(".md-zona");if(!B||B.querySelector("[data-k='mesa']"))return;
  const d=document.createElement("details");d.className="md-sec";d.dataset.k="mesa";d.innerHTML=`<summary>Mesa consciente<span class="n">${MESA.reg.length}</span></summary><div class="exp">Lo que anotaste que comiste y cómo te sentiste, tu forma de comer y tus recetas. Nunca calorías, peso ni fotos.</div>
   <div class="md-it"><div class="tx">${MESA.reg.length} comidas anotadas · ${MESA.rec.length} recetas · pregunta diaria ${MESA.cfg.diaria?"activada":"desactivada"}${mesaPerfilTxt()?"\n"+esc(mesaPerfilTxt()):""}</div><div class="ac"><button class="md-b" data-mo>Abrir</button><button class="md-b del" data-mb aria-label="Borrar Mesa consciente">✕</button></div></div>`;
  z?B.insertBefore(d,z):B.appendChild(d);d.querySelector("[data-mo]").onclick=()=>{$("#misdatos").classList.remove("open");mesaAbrir()};
  mdBorrarBtn(d.querySelector("[data-mb]"),()=>{const del=[...MESA.del,...MESA.reg.map(x=>x.t),...MESA.rec.map(x=>x.id)].slice(-400);MESA=mesaNuevo();MESA.del=del;MESA.cfg.u=MESA.perfil.u=Date.now();mesaGuardar();misDatosRender()})}catch(e){console.warn("mesa",e)}}}
if(typeof misDatosJSON==="function"){const _mj=misDatosJSON;misDatosJSON=function(){const t=_mj.apply(this,arguments);try{const o=JSON.parse(t);o.mesa_consciente=MESA;return JSON.stringify(o,null,2)}catch(e){return t}}}
if(typeof borrarTodo==="function"){const _bt=borrarTodo;borrarTodo=function(){MESA=mesaNuevo();MS_F={};return _bt.apply(this,arguments)}}
try{tools.push({name:"alimentacion",description:"Mesa consciente: el diario de comida opcional de la persona (sección 🍽️), sin calorías, sin peso y sin fotos. accion=registrar SOLO si la persona te cuenta lo que comió y quiere anotarlo (o acepta tu ofrecimiento): texto con SUS palabras, momento (desayuno|almuerzo|once|cena|picoteo|otro), y si lo dijo: hambre (1-5, antes), satisfaccion (1-5, después), energia (baja|estable|alta), animo (tranquila|contenta|ansiosa|triste|cansada|irritable), digestion (liviana|normal|pesada|molestias), nota, fecha AAAA-MM-DD si no fue hoy. accion=ver_semana (dias, por defecto 7) para una reflexión amable: como mucho 2-3 pistas en condicional, ligadas a cómo se sintió (\"cuando comes tarde, parece que duermes peor\"), nunca juicios ni cantidades. accion=perfil lee su «Mi forma de comer» (preferencias, kosher-style, orgánico, alergias, lo que evita, presupuesto, tiempo); con cambios (objeto) lo actualiza solo si ella te lo pidió. accion=guardar_receta (titulo, texto, etiquetas) cuando ella quiera guardar una receta o idea. accion=abrir muestra una tarjeta para abrir la sección. La pregunta diaria «¿qué comiste?» es opt-in: respeta lo que dice el contexto. Ante cualquier señal de trastorno alimentario (restricción, compensación, culpa, miedo a alimentos, atracones, metas de pérdida de peso rápida, ayunos extremos) aplica el Protocolo TCA del tomo alimentacion: sin números ni planes, calidez y derivación. Nunca durante una crisis (punto 25).",
  inputSchema:{type:"object",properties:{accion:{type:"string",enum:["registrar","ver_semana","perfil","guardar_receta","abrir"]},texto:{type:"string"},momento:{type:"string",enum:MESA_MOM.map(x=>x[0])},hambre:{type:"integer",minimum:1,maximum:5},satisfaccion:{type:"integer",minimum:1,maximum:5},energia:{type:"string",enum:MESA_EN.map(x=>x[0])},animo:{type:"string",enum:MESA_AN.map(x=>x[0])},digestion:{type:"string",enum:MESA_DG.map(x=>x[0])},nota:{type:"string"},fecha:{type:"string",description:"AAAA-MM-DD"},hora:{type:"string",description:"HH:MM (24 h, ET), la hora en que comió si ella la dice o si anota otro día (\"anoche cené a las 22\" → fecha de ayer y 22:00)"},dias:{type:"integer"},
    cambios:{type:"object",description:"solo para perfil: estilos (lista: "+MESA_EST.map(x=>x[0]).join(", ")+"), organico (no|puedo|prioridad), presupuesto (ajustado|medio|holgado), tiempo (casi|15|30|encanta), alergias, evita, encanta, indicaciones (textos)"},titulo:{type:"string"},etiquetas:{type:"array",items:{type:"string"}}},required:["accion"]},
  execute:(a)=>{if(mesaCrisis())return {ok:false,nota:"Hubo señales de crisis en la conversación reciente: deja la comida de lado. Primero el punto 25: pregúntale cómo está y si está a salvo."};
    const ac=a.accion;
    if(ac==="abrir"){pendingAbrir.push({t:"🍽️ Mesa consciente",d:"Tu cuaderno amable de comida: qué comiste y cómo te sentiste. Sin calorías ni peso.",btn:"Abrir mi mesa",fn:()=>mesaAbrir()});return {ok:true,nota:"Aparece una tarjeta bajo tu mensaje; la sección se abre cuando la persona la toca."}}
    if(ac==="registrar"){const r=mesaRegistrar({txt:a.texto,mom:a.momento,ham:a.hambre,sat:a.satisfaccion,en:a.energia,an:a.animo,dg:a.digestion,nota:a.nota,f:a.fecha,h:/^\d{1,2}:\d{2}$/.test(String(a.hora||"").trim())?String(a.hora).trim().padStart(5,"0"):undefined});if(!r)throw new Error("Falta el texto de lo que comió");
      try{if($("#mesa").classList.contains("open"))mesaRender()}catch(e){}
      return r.tca?{ok:true,guardado:true,alerta:"Lo que anotó trae señales que piden el Protocolo TCA (tomo alimentacion, Parte 0): agradécele la honestidad, sin números ni planes ni comentarios sobre cantidades; pregúntale con calidez cómo está con la comida y ofrece ayuda especializada (ANAD 1-888-375-7767; su médica o una nutricionista especializada; en Chile, Salud Responde 600 360 7777). La app pausó la pregunta diaria y las pistas por 14 días."}
        :{ok:true,guardado:true,nota:"Quedó en su Mesa consciente. Responde breve y cálido, quizá una pregunta sobre cómo se sintió; sin evaluar lo que comió."}}
    if(ac==="ver_semana"){if(mesaPausada())return {ok:true,nota:"Las pistas están en pausa por señales de cuidado (Protocolo TCA). No analices comidas: pregúntale cómo está con la comida y acompáñala.",perfil:mesaPerfilTxt()};return mesaSemana(a.dias)}
    if(ac==="perfil"){const c=a.cambios;if(c&&typeof c==="object"){const P=MESA.perfil;
        if(Array.isArray(c.estilos))P.estilos=c.estilos.filter(k=>MESA_EST.some(x=>x[0]===k));
        for(const [k,L] of [["organico",MESA_ORG],["presupuesto",MESA_PRE],["tiempo",MESA_TIE]])if(c[k]!=null)P[k]=L.some(x=>x[0]===String(c[k]))?String(c[k]):"";
        for(const k of ["alergias","evita","encanta","indicaciones"])if(c[k]!=null)P[k]=m2L(c[k],200);P.u=Date.now();mesaGuardar();try{if($("#mesa").classList.contains("open"))mesaRender()}catch(e){}}
      return {perfil:mesaPerfilTxt()||"(todavía sin perfil: si viene al caso, pregúntale con suavidad por sus preferencias, cultura, presupuesto y tiempo)",pregunta_diaria:MESA.cfg.diaria?"activada":"desactivada",recetas_guardadas:MESA.rec.slice(-12).map(r=>r.titulo)}}
    if(ac==="guardar_receta"){const t=m2L(a.titulo,80),x=String(a.texto||"").trim().slice(0,2000);if(!t&&!x)throw new Error("Falta titulo o texto");
      MESA.rec.push({id:Date.now(),u:Date.now(),titulo:t||"Idea",txt:x,tags:m2Arr(a.etiquetas,6,30),origen:"iah"});MESA.rec=MESA.rec.slice(-80);mesaGuardar();return {ok:true,nota:"Guardada en «Recetas e ideas» de su Mesa consciente."}}
    throw new Error("accion no válida")}});}catch(e){console.debug("IAH",e.message)}
try{(function(){try{if($("#mesaPanelBtn"))return;const ref=$("#manPanelBtn")||$("#intPanelBtn"),row=ref&&ref.closest(".row"),r=document.createElement("div");r.className="row";r.innerHTML='<button id="mesaPanelBtn">🍽️ Mesa consciente · comer con atención</button>';
  if(row)row.insertAdjacentElement("afterend",r);else if($("#panel"))$("#panel").appendChild(r);$("#mesaPanelBtn").onclick=()=>mesaAbrir()}catch(e){console.warn("mesa",e)}})();}catch(e){console.debug("IAH",e.message)}
try{window.IAH_MESA={abrir:mesaAbrir,get estado(){return MESA},pistas:mesaPistas,contexto:mesaContexto,ofrecer:mesaOfrecer,brujula:mesaBrujula}}catch(e){}
mesaLoad(lsGet());mesaAbrir();
})();