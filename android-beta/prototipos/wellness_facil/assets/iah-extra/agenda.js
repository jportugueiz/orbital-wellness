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
const TIPOS={sonido:["Sonido","#e3c27a"],luna:["Luna","#cfd6ff"],meditacion:["Meditación","#b9a7f0"],respiracion:["Respiración","#8fd3c7"],
  yoga:["Yoga","#9fd18b"],circulo:["Círculos","#f0a6c8"],astrologia_tarot:["Astrología y tarot","#f5b971"],constelaciones:["Constelaciones","#e88f8f"],
  danza:["Danza","#ff9f7a"],retiro:["Retiros","#7fb2f0"],charla:["Charlas","#c9c3a3"],feria:["Ferias","#d4a5f5"],judaismo:["Judaísmo","#9ec5ff"],otro:["Otros","#a59fbd"]};
let AG={actualizado:"",eventos:[]};
try{const a=JSON.parse(document.getElementById("AGD").textContent);if(a&&a.eventos)AG=a;}catch(e){}
function agFuturos(){const hoy=etParts().iso;return AG.eventos.filter(e=>e.fecha>=hoy).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))}
async function loadAgendaRemote(){
  try{const d=window.claude?await claude.use("db"):null;if(!d)return;
    const snap=await Promise.race([d.doc("agenda/actual").get(),new Promise((_,j)=>setTimeout(()=>j(0),10000))]);
    if(snap&&snap.exists){const b=snap.data()||{};if(b.eventos&&(b.actualizado||"")>=(AG.actualizado||"")){AG=b;if($("#agenda").classList.contains("open"))agRender();}}
  }catch(e){}
}
function mapsUrl(e){const q=e.direccion||((e.lugar||"")+", "+(e.ciudad||"")+", FL");return "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(q)}
let agMonth=null, agSel=null, agTipo="todos";
function agRender(){
  const hoy=etParts().iso;
  if(!agMonth)agMonth=hoy.slice(0,7);
  const [Y,M]=agMonth.split("-").map(Number);
  $("#mTitle").textContent=MESES[M-1]+" "+Y;
  const first=new Date(Date.UTC(Y,M-1,1)),start=(first.getUTCDay()+6)%7,nd=new Date(Date.UTC(Y,M,0)).getUTCDate();
  const byDay={};for(const e of AG.eventos){(byDay[e.fecha]=byDay[e.fecha]||[]).push(e)}
  const jud={};for(const [f,n] of SKY.hebreo){(jud[f]=jud[f]||[]).push(n)}
  const velas={};for(const [f,v,h] of SKY.shabat){velas[f]=v}
  const MO_N='<svg viewBox="0 0 16 16" aria-label="Luna nueva"><circle cx="8" cy="8" r="6" fill="#1b1638" stroke="#cfd6ff" stroke-width="1.2"/></svg>',MO_L='<svg viewBox="0 0 16 16" aria-label="Luna llena"><circle cx="8" cy="8" r="6.4" fill="#fff1c9" style="filter:drop-shadow(0 0 3px #ffe2a6)"/></svg>';
  const lunas={};for(const [tm,tx] of SKY.eventos){if(/Luna Nueva/.test(tx))lunas[tm.slice(0,10)]=MO_N;else if(/Luna Llena/.test(tx))lunas[tm.slice(0,10)]=MO_L;}
  const INT=(MUNDO.experiencias||[]).filter(e=>e&&/^\d{4}-\d{2}-\d{2}/.test(e.desde||"")).map((e,ix)=>({...e,desde:e.desde.slice(0,10),hasta:(e.hasta&&/^\d{4}-\d{2}-\d{2}/.test(e.hasta)?e.hasta.slice(0,10):e.desde.slice(0,10)),_ix:ix}));
  const verInt=agTipo==="todos"||agTipo==="internacional";
  let g=["L","M","M","J","V","S","D"].map(x=>`<div class="dn">${x}</div>`).join("");
  for(let i=0;i<start;i++)g+='<div class="d out"></div>';
  for(let d=1;d<=nd;d++){const iso=`${agMonth}-${String(d).padStart(2,"0")}`;const evs=(byDay[iso]||[]).filter(e=>agTipo==="todos"||e.tipo===agTipo);
    const nd8=evs.length>8?7:8,dots=evs.slice(0,nd8).map(e=>{const c=(TIPOS[e.tipo]||TIPOS.otro)[1];return `<i style="background:${c};color:${c}"></i>`}).join("")+(evs.length>8?`<span class="mas">+${evs.length-7}</span>`:"");
    const col=(start+d-1)%7,ints=verInt?INT.filter(e=>e.desde<=iso&&e.hasta>=iso).slice(0,2):[];
    const bands=ints.map((e,k)=>`<span class="intl c${k+1}${e.desde===iso||col===0?" s":""}${e.hasta===iso||col===6||d===nd?" e":""}" title="🌍 ${esc(e.nombre||"")}"></span>`).join("");
    g+=`<button class="d${iso===hoy?" today":""}${iso===agSel?" sel":""}${iso<hoy?" out":""}" data-d="${iso}" aria-label="${d} de ${MESES[M-1]}${evs.length?", "+evs.length+" eventos":""}${ints.length?", "+ints.length+" internacionales":""}">${lunas[iso]?`<span class="mo">${lunas[iso]}</span>`:""}${jud[iso]?`<span class="jw" title="${esc(jud[iso].join(" · "))}">✡</span>`:""}<span class="num">${d}</span>${dots?`<span class="dots" style="--n:${Math.min(4,Math.min(evs.length,8))}">${dots}</span>`:""}${bands}</button>`;}
  $("#grid").innerHTML=g;
  $("#grid").querySelectorAll("button.d").forEach(b=>b.onclick=()=>{if(b.classList.contains("out"))return;agSel=agSel===b.dataset.d?null:b.dataset.d;agRender()});
  const usados=[...new Set([...AG.eventos.map(e=>e.tipo),"judaismo"])];
  $("#legend").innerHTML='<span style="color:#9ec5ff">✡ <span style="color:inherit;opacity:.85">fiestas judías</span></span>'+usados.map(k=>`<span><i style="background:${(TIPOS[k]||TIPOS.otro)[1]}"></i>${(TIPOS[k]||TIPOS.otro)[0]}</span>`).join("")+(INT.length?'<span><i class="intl-k"></i>Internacional 🌍</span>':"")+`<span style="display:inline-flex;gap:3px;align-items:center"><span style="width:12px;height:12px;display:inline-flex">${MO_N}</span><span style="width:12px;height:12px;display:inline-flex">${MO_L}</span> lunas</span>`;
  $("#agFilter").innerHTML=['<button data-t="todos" class="'+(agTipo==="todos"?"on":"")+'">Todo</button>'].concat(INT.length?[`<button data-t="internacional" class="${agTipo==="internacional"?"on":""}">Internacional 🌍</button>`]:[]).concat(usados.map(k=>`<button data-t="${k}" class="${agTipo===k?"on":""}">${(TIPOS[k]||TIPOS.otro)[0]}</button>`)).join("");
  $("#agFilter").querySelectorAll("button").forEach(b=>b.onclick=()=>{agTipo=b.dataset.t;agRender()});
  let L=agFuturos().filter(e=>agTipo==="todos"||e.tipo===agTipo);
  if(agTipo==="todos"||agTipo==="judaismo"){const lim=addDays(hoy,45);for(const [f,n] of SKY.hebreo){if(f>=hoy&&f<=(agSel||lim))L.push({id:"heb"+f+n,nombre:n,fecha:f,hora:"",tipo:"judaismo",lugar:"Calendario hebreo",descripcion:"Comienza la víspera al atardecer."+(velas[addDays(f,-1)]?"":""),_heb:1})}
    for(const [f,v,h] of SKY.shabat){if(f>=hoy&&f<=(agSel||addDays(hoy,14)))L.push({id:"sh"+f,nombre:"Shabat · encendido de velas "+v+" · havdalá (sáb) ~"+h,fecha:f,hora:v,tipo:"judaismo",lugar:"Hallandale Beach",_heb:1})}
    L.sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")))}
  if(verInt){for(const e of INT){if(e.hasta<hoy)continue;if(agSel&&!(e.desde<=agSel&&e.hasta>=agSel))continue;L.push({...e,id:"int"+e._ix,fecha:agSel||(e.desde>hoy?e.desde:hoy),hora:"",_int:1})}
    L.sort((a,b)=>(a.fecha+(a._int?"0":"1")+(a.hora||"")).localeCompare(b.fecha+(b._int?"0":"1")+(b.hora||"")))}
  if(agSel)L=L.filter(e=>e._int||e.fecha===agSel);
  const sub=AG.actualizado?`Actualizada el ${AG.actualizado.slice(0,10).split("-").reverse().join("/")} · distancias y tiempos aproximados en auto desde el centro de Hallandale Beach · toca "Cómo llegar" para la ruta exacta desde donde estés`:"Todavía no hay eventos cargados.";
  $("#agSub").textContent=sub;
  if(!L.length){$("#agList").innerHTML=`<div class="empty">${agSel?"No hay eventos ese día.":"No hay eventos próximos con este filtro."}</div>`;return}
  let h="",last="";
  for(const e of L){if(e.fecha!==last){const p=new Date(e.fecha+"T12:00:00Z");h+=`<div class="ag-day">${DIAS[p.getUTCDay()]} ${p.getUTCDate()} de ${MESES[p.getUTCMonth()]}</div>`;last=e.fecha}
    const col=(TIPOS[e.tipo]||TIPOS.otro)[1];
    if(e._heb){h+=`<div class="ev" style="border-left:3px solid ${col}"><h5>✡ ${esc(e.nombre)}</h5>${e.descripcion?`<p>${esc(e.descripcion)}</p>`:""}</div>`;continue;}
    if(e._int){const fd=x=>{const p=new Date(x+"T12:00:00Z");return `${p.getUTCDate()} ${MESES[p.getUTCMonth()].slice(0,3)} ${p.getUTCFullYear()}`};
      h+=`<div class="ev intl"><div class="k">🌍 Internacional · ${esc(e.pais||"")}${e.lugar?" · "+esc(e.lugar):""}</div><h5 style="margin-top:4px">${esc(e.nombre||"")}</h5>
      <div class="meta"><span>🗓️ <b>${fd(e.desde)}${e.hasta!==e.desde?" → "+fd(e.hasta):""}</b></span>${e.precio?`<span>💲 <b>${esc(e.precio)}</b></span>`:""}</div>
      ${e.descripcion?`<p>${esc(e.descripcion)}</p>`:""}${e.por_que_paula?`<p class="why">${esc(e.por_que_paula)}</p>`:""}
      <div class="acts">${e.url?`<a class="go" href="${esc(e.url)}" target="_blank" rel="noopener">🔗 Sitio oficial</a>`:""}<button data-askint="${e._ix}">💬 Preguntarle a IAH</button></div></div>`;continue;}
    h+=`<div class="ev" style="border-left:3px solid ${col}">
      <h5>${e.recomendado?'<span class="star">⭐ </span>':""}${esc(e.nombre||"")}${e.espanol?" 🇪🇸":""}</h5>
      <div class="meta"><span>🕰️ <b>${esc(e.hora||"hora por confirmar")}${e.hora_fin?"–"+esc(e.hora_fin):""}</b></span>
        <span>💲 <b>${esc(e.precio||"precio no publicado")}</b></span>
        <span>🚗 <b>~${e.distancia_mi??"?"} mi · ~${e.tiempo_min??"?"} min</b></span></div>
      <div class="meta"><span>📍 ${esc(e.lugar||"")}${e.direccion?" — "+esc(e.direccion):(e.ciudad?", "+esc(e.ciudad):"")}</span></div>
      ${e.descripcion?`<p>${esc(e.descripcion)}</p>`:""}${e.por_que_paula?`<p class="why">${esc(e.por_que_paula)}</p>`:""}
      <div class="acts"><a class="go" href="${esc(mapsUrl(e))}" target="_blank" rel="noopener">🧭 Cómo llegar</a>
        ${e.url?`<a href="${esc(e.url)}" target="_blank" rel="noopener">🔗 Ver evento / reservar</a>`:""}
        <button data-ask="${esc(e.id||"")}">💬 Preguntarle a IAH</button></div></div>`;}
  $("#agList").innerHTML=h;
  $("#agList").querySelectorAll("button[data-askint]").forEach(b=>b.onclick=()=>{const e=(MUNDO.experiencias||[])[+b.dataset.askint];if(!e)return;
    $("#agenda").classList.remove("open");send(`Cuéntame de la experiencia "${e.nombre}" en ${e.lugar?e.lugar+", ":""}${e.pais||""} (${e.desde||""}${e.hasta&&e.hasta!==e.desde?" a "+e.hasta:""}). ¿Crees que me haría bien?`)});
  $("#agList").querySelectorAll("button[data-ask]").forEach(b=>b.onclick=()=>{const e=AG.eventos.find(x=>x.id===b.dataset.ask);if(!e)return;
    $("#agenda").classList.remove("open");send(`Cuéntame del evento "${e.nombre}" del ${e.fecha}. ¿Crees que me hace bien ir?`)});
}
function openAgenda(){agRender();$("#agenda").classList.add("open");loadAgendaRemote();loadMundo()}
function agendaContexto(){const f=agFuturos();if(!f.length)return "Agenda holística: sin eventos cargados.";
  const hoy=etParts().iso,lim=addDays(hoy,7);const sem=f.filter(e=>e.fecha<=lim);
  return `Agenda holística (actualizada ${AG.actualizado||"?"}): ${f.length} eventos próximos; ${sem.length} en los próximos 7 días. Próximos: `+
    f.slice(0,5).map(e=>`${e.fecha} ${e.hora} ${e.nombre} (${e.ciudad}, ${e.precio})`).join(" | ");}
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
try{$("#mPrev").onclick=()=>shiftM(-1);}catch(e){console.debug("IAH",e.message)}
try{$("#mNext").onclick=()=>shiftM(1);}catch(e){console.debug("IAH",e.message)}
openAgenda();
})();