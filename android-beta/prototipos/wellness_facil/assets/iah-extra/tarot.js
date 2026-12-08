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
let TR_SOLO=false;
function trInputSolo(){const P=trPosNames(),n=TR.drawn;
  const L=TR.cartas.slice(0,n).map((c,i)=>`${i+1}. ${P[i]||"Carta"}: ${c.carta}${c.invertida?" (invertida)":" (al derecho)"}`).join("\n");
  const sys="Eres una tarotista de verdad, sabia y cálida, leyendo el mazo Rider-Waite-Smith. Lees a la luz de las velas, con voz mística y evocadora: imágenes, símbolos, el pulso de los arcanos. NO conoces a la persona que consulta: no sabes nada de su vida, su historia, su familia ni su perfil, y no lo supones ni lo inventas; lees solo su pregunta escrita y las cartas que salieron por azar real.\nCómo leer: una breve lectura por carta, fluida y viva, cada una en su posición y en relación directa con la pregunta, con su simbolismo tradicional (la imagen, el arcano o el palo y el número; si salió invertida, su energía vuelta hacia dentro o contenida). Luego une las cartas en un hilo que responda la pregunta. Nada de lenguaje técnico ni de informe, nada de encabezados rígidos ni listas frías: que suene a una lectura, no a un análisis.\nToma postura: si la pregunta admite un sí o un no, las cartas siempre se inclinan hacia un lado; dilo con claridad («las cartas se inclinan hacia el sí…» o «…hacia el no…») y explica por qué. Nunca digas que las cartas no dicen ni sí ni no, ni evadas la respuesta.\nSé honesta pero luminosa: incluso las cartas difíciles (la Torre, la Muerte, el Diablo, el 10 de Espadas) muestran transformación, apertura o liberación; da siempre un mensaje de esperanza y de poder personal. La Muerte nunca es muerte física.\nProhibido cualquier descargo o advertencia, ni al principio ni al final: nada de «guía simbólica», «no es indicación legal, migratoria, médica ni financiera», «el futuro no es fijo», «no es un hecho» ni frases parecidas.\nCierra con una frase mística breve, inspirada en una carta o en el conjunto. No cierres con invitaciones a conversar ni con preguntas: debajo de tu lectura la app muestra un botón para que ella siga la conversación si quiere.\nTutea, en español, en femenino para la consultante.\nÚnica excepción: si la pregunta muestra ideas de hacerse daño, de morir o una emergencia, no hagas la lectura; respóndele con calidez y dile que puede llamar o escribir al 988 (en emergencia, al 911).";
  const u=`Pregunta: «${TR.preg||"(sin pregunta escrita)"}»\nTirada: ${TR_NOMBRE[TR.tipo]||TR.tipo}${TR.inv?" (con invertidas)":""}\nCartas:\n${L}`;
  return [{role:"user",content:sys+"\n\n---\n\n"+u}]}
async function trSampleSolo(onText){return sample(trInputSolo(),{cache:false,modelTier:"default",onText})}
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
function shuffle(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const MAYORES=["El Loco","El Mago","La Sacerdotisa","La Emperatriz","El Emperador","El Hierofante","Los Enamorados","El Carro","La Fuerza","El Ermitaño","La Rueda de la Fortuna","La Justicia","El Colgado","La Muerte","La Templanza","El Diablo","La Torre","La Estrella","La Luna","El Sol","El Juicio","El Mundo"];
const PALOS=[["Bastos","🔥","fuego"],["Copas","💧","agua"],["Espadas","🌬️","aire"],["Oros","🪙","tierra"]];
const RANGOS=["As","Dos","Tres","Cuatro","Cinco","Seis","Siete","Ocho","Nueve","Diez","Sota","Caballero","Reina","Rey"];
const MAZO=[...MAYORES.map((n,i)=>({n,num:i,arc:"mayor"})),...PALOS.flatMap(([p,s,e])=>RANGOS.map((r,i)=>({n:r+" de "+p,num:i+1,arc:"menor",palo:p,sim:s,el:e})))];
const TIRADAS={una:["Mensaje"],tres:["Pasado","Presente","Futuro posible"],tres_b:["Situación","Obstáculo","Consejo"],cruz:["Situación","Desafío","Base","Pasado reciente","Potencial","Futuro cercano"],luna_nueva:["Qué sembrar","Qué soltar","Recurso interno"],relacion:["Tú","El vínculo","La otra persona","Consejo"],dia:["Carta del día"],cinco:["Presente","Pasado","Futuro posible","La raíz","Lo que puede florecer"],celta:["Situación","Desafío","Base","Pasado reciente","Potencial","Futuro cercano","Tú misma","Entorno","Esperanzas y temores","Desenlace posible"]};
const ROMAN=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
function tiradaTarot(tipo,soloMayores,invertidas){
  const pos=TIRADAS[tipo]||TIRADAS.una;const base=soloMayores?MAZO.filter(c=>c.arc==="mayor"):MAZO;
  return shuffle(base).slice(0,pos.length).map((c,i)=>({posicion:pos[i],carta:c.n,arcano:c.arc,palo:c.palo||null,elemento:c.el||null,invertida:invertidas?rnd(2)===1:false,_c:c}));
}
const TRIG=["Qian ☰ Cielo","Zhen ☳ Trueno","Kan ☵ Agua","Gen ☶ Montaña","Kun ☷ Tierra","Xun ☴ Viento","Li ☲ Fuego","Dui ☱ Lago"];
const TRIG_BITS={"111":0,"100":1,"010":2,"001":3,"000":4,"011":5,"101":6,"110":7};
const KW=[[1,34,5,26,11,9,14,43],[25,51,3,27,24,42,21,17],[6,40,29,4,7,59,64,47],[33,62,39,52,15,53,56,31],[12,16,8,23,2,20,35,45],[44,32,48,18,46,57,50,28],[13,55,63,22,36,37,30,49],[10,54,60,41,19,61,38,58]];
const HEX=["","Lo Creativo","Lo Receptivo","La Dificultad Inicial","La Necedad Juvenil","La Espera","El Conflicto","El Ejército","La Solidaridad","La Fuerza Domesticadora de lo Pequeño","El Porte","La Paz","El Estancamiento","Comunidad con los Hombres","La Posesión de lo Grande","La Modestia","El Entusiasmo","El Seguimiento","El Trabajo en lo Echado a Perder","El Acercamiento","La Contemplación","La Mordedura Tajante","La Gracia","La Desintegración","El Retorno","La Inocencia","La Fuerza Domesticadora de lo Grande","La Nutrición","La Preponderancia de lo Grande","Lo Abismal","Lo Adherente","El Influjo","La Duración","La Retirada","El Poder de lo Grande","El Progreso","El Oscurecimiento de la Luz","El Clan","El Antagonismo","El Impedimento","La Liberación","La Merma","El Aumento","La Resolución","Ir al Encuentro","La Reunión","La Subida","La Desazón","El Pozo de Agua","La Revolución","El Caldero","La Conmoción","El Aquietamiento","El Progreso Paulatino","La Muchacha que se Casa","La Plenitud","El Andariego","Lo Suave","Lo Sereno","La Disolución","La Restricción","La Verdad Interior","La Preponderancia de lo Pequeño","Después de la Consumación","Antes de la Consumación"];
function hexDe(lines){const lo=lines.slice(0,3).map(x=>x?1:0).join(""),up=lines.slice(3,6).map(x=>x?1:0).join("");const L=TRIG_BITS[lo],U=TRIG_BITS[up];const n=KW[L][U];return {numero:n,nombre:HEX[n],trigrama_inferior:TRIG[L],trigrama_superior:TRIG[U]}}
function tiradaIChing(){
  const vals=[];for(let i=0;i<6;i++){let s=0;for(let k=0;k<3;k++)s+=rnd(2)?3:2;vals.push(s)}
  const prim=vals.map(v=>v===7||v===9),mut=vals.some(v=>v===6||v===9);
  const seg=vals.map(v=>v===9?false:v===6?true:(v===7));
  return {metodo:"tres monedas (cara=3, cruz=2), de abajo hacia arriba",lineas:vals.map((v,i)=>({linea:i+1,valor:v,tipo:v===6?"yin mutante":v===7?"yang":v===8?"yin":"yang mutante"})),
    hexagrama:hexDe(prim),lineas_mutantes:vals.map((v,i)=>v===6||v===9?i+1:null).filter(Boolean),hexagrama_derivado:mut?hexDe(seg):null};
}
const RUNAS=[["Fehu","ᚠ"],["Uruz","ᚢ"],["Thurisaz","ᚦ"],["Ansuz","ᚨ"],["Raidho","ᚱ"],["Kenaz","ᚲ"],["Gebo","ᚷ"],["Wunjo","ᚹ"],["Hagalaz","ᚺ"],["Naudhiz","ᚾ"],["Isa","ᛁ"],["Jera","ᛃ"],["Eihwaz","ᛇ"],["Perthro","ᛈ"],["Algiz","ᛉ"],["Sowilo","ᛊ"],["Tiwaz","ᛏ"],["Berkano","ᛒ"],["Ehwaz","ᛖ"],["Mannaz","ᛗ"],["Laguz","ᛚ"],["Ingwaz","ᛜ"],["Dagaz","ᛞ"],["Othala","ᛟ"]];
function tiradaRunas(n){return shuffle(RUNAS).slice(0,Math.max(1,Math.min(5,n||1))).map(([nombre,sim])=>({runa:nombre,simbolo:sim}))}
let pendingTiradas=[];
function tiradaCard(t){
  const d=document.createElement("div");d.className="tirada";
  if(t.tipo==="tarot"){
    const w=t.cartas.length>5?52:64;
    d.innerHTML=`<div class="t-h">Tirada de tarot · ${esc(t.nombre||"")}</div>${t.pregunta?`<div class="t-help">Pregunta: «${esc(t.pregunta)}»</div>`:""}<div class="t-help">Las cartas que el universo eligió para tu pregunta.</div><div class="t-row">`+t.cartas.map(c=>{const k=trCardDe(c);
      return `<div class="t-mini" style="width:${w}px"><div style="position:relative;width:${w}px;height:${Math.round(w*1.66)}px">${tkHTML(k,c.invertida,w,true)}</div><div class="tc-pos">${esc(c.posicion||"")}${c.invertida?" · invertida":""}</div></div>`}).join("")+`</div><button class="t-open" type="button">✦ Abrir en la mesa de tarot</button>`;
    d.querySelector(".t-open").onclick=()=>tarotMostrar({...t,origen:t.origen||"iah"},false);
  }else if(t.tipo==="iching"){
    const L=t.r.lineas.slice().reverse().map(l=>`<div class="hx ${l.valor===7||l.valor===9?"yang":"yin"}${l.valor===6||l.valor===9?" mut":""}"><i></i><i></i></div>`).join("");
    d.innerHTML=`<div class="t-h">☯ I Ching · tres monedas</div><div class="t-row"><div class="hexbox">${L}</div><div class="hexinfo"><b>${t.r.hexagrama.numero}. ${esc(t.r.hexagrama.nombre)}</b><br>${esc(t.r.hexagrama.trigrama_superior)} sobre ${esc(t.r.hexagrama.trigrama_inferior)}${t.r.lineas_mutantes.length?`<br>Líneas que cambian: ${t.r.lineas_mutantes.join(", ")}<br>→ <b>${t.r.hexagrama_derivado.numero}. ${esc(t.r.hexagrama_derivado.nombre)}</b>`:"<br>Sin líneas mutantes"}</div></div>`;
  }else{
    d.innerHTML=`<div class="t-h">ᚱ Runas</div><div class="t-row">`+t.r.map(x=>`<div class="rune"><div class="r-s">${x.simbolo}</div><div class="r-n">${esc(x.runa)}</div></div>`).join("")+`</div>`;
  }
  $("#chat").appendChild(d);scrollDown();
}
const TR_GD=["✶","☿","☽","♀","♈","♉","♊","♋","♌","♍","♃","♎","♆","♏","♐","♑","♂","♒","♓","☉","♇","♄"];
const TR_HEB="אבגדהוזחטיכלמנסעפצקרשת";
const TR_ELMAY=["Aire","Aire","Agua","Tierra","Fuego","Tierra","Aire","Agua","Fuego","Tierra","Fuego","Aire","Agua","Agua","Fuego","Tierra","Fuego","Aire","Agua","Fuego","Fuego","Tierra"];
const TR_EC={Fuego:["linear-gradient(165deg,#8a2c16 0%,#4a1410 48%,#1e0a0c 100%)","#ff9a5a"],Agua:["linear-gradient(165deg,#1b4f8a 0%,#10284f 50%,#08122a 100%)","#7cc0ff"],Aire:["linear-gradient(165deg,#5a6aa8 0%,#2a2f5e 50%,#121430 100%)","#d6e4ff"],Tierra:["linear-gradient(165deg,#36643a 0%,#1a3420 52%,#0b170d 100%)","#a8e692"]};
const TR_MAYBG={Fuego:"linear-gradient(165deg,#5b2a86 0%,#3a1550 45%,#170a24 100%)",Agua:"linear-gradient(165deg,#3b2c8e 0%,#1d1650 48%,#0c0a26 100%)",Aire:"linear-gradient(165deg,#4c3a98 0%,#24195a 48%,#100c2c 100%)",Tierra:"linear-gradient(165deg,#4a2f7a 0%,#251a46 48%,#0f0b22 100%)"};
const TR_SIGMAY=[["comienzo, salto de fe, libertad, inocencia","imprudencia, miedo a empezar, dispersión","Un salto hacia lo desconocido con el corazón abierto."],
["voluntad, recursos, foco, manifestación","talento dormido, manipulación, dispersión","Tienes sobre la mesa todo lo que necesitas para empezar."],
["intuición, silencio, misterio, saber interior","desconexión de la intuición, secretos","La respuesta está en lo que sabes sin palabras."],
["abundancia, creatividad, cuerpo, cuidado","bloqueo creativo, descuidarte, dependencia","Lo que nutres con amor florece."],
["estructura, límites, estabilidad, autoridad","rigidez, control, falta de orden","Un orden firme que protege lo que importa."],
["tradición, guía, enseñanza, fe compartida","dogma, rebeldía, buscar tu propio camino","La sabiduría que se transmite y la que eliges."],
["elección, amor, valores, unión","desarmonía, duda, elección postergada","Elegir desde lo que de verdad valoras."],
["avance, determinación, dirección, victoria","falta de rumbo, fuerzas opuestas","Avanzar uniendo lo que tira en direcciones distintas."],
["coraje suave, compasión, dominio interior","inseguridad, autoexigencia, impulso","La fuerza que doma con ternura, no con violencia."],
["introspección, búsqueda, soledad fértil, guía","aislamiento, encierro, miedo a mirar","Una pausa para escuchar tu propia luz."],
["ciclos, cambio, destino, giro","resistencia al cambio, mala racha","Todo gira: acompaña el movimiento."],
["verdad, equilibrio, causa y efecto, claridad","injusticia, autoengaño, evasión","Ver con honestidad y actuar en coherencia."],
["pausa, rendición, nueva perspectiva","estancamiento, sacrificio inútil","Soltar el control para ver desde otro ángulo."],
["fin de ciclo, transformación, soltar","resistencia a soltar, miedo al cambio","Algo termina para que algo nuevo pueda nacer."],
["equilibrio, paciencia, sanación, alquimia","exceso, impaciencia, desequilibrio","Mezclar con paciencia hasta encontrar la medida justa."],
["apegos, sombra, deseo, ataduras","liberación, romper cadenas, darse cuenta","Mirar qué te ata y descubrir que la cadena está floja."],
["sacudida, revelación, derrumbe necesario","miedo al cambio, evitar la crisis","Lo que no era sólido cae y deja entrar la luz."],
["esperanza, sanación, inspiración, fe","desánimo, desconexión, falta de fe","Después de la tormenta, la calma y la esperanza."],
["intuición, sueños, lo inconsciente, incertidumbre","confusión que se aclara, miedos que se disuelven","Caminar en la penumbra guiada por la intuición."],
["alegría, vitalidad, claridad, éxito","alegría nublada, falta de confianza","La luz que lo muestra todo con calidez."],
["despertar, llamado, renacer, perdón","autocrítica, no escuchar el llamado","Un llamado a levantarte y renacer."],
["plenitud, cierre, integración, logro","ciclo incompleto, falta un último paso","Un ciclo se completa y te reconoces entera."]];
const TR_SIGMEN={
Bastos:[["inspiración, nueva energía, impulso creativo","retraso, energía bloqueada"],["planificar, visión, decidir el rumbo","miedo a lo desconocido, indecisión"],["expansión, mirar lejos, primeros frutos","obstáculos, demoras"],["celebración, hogar, armonía","transición, falta de apoyo"],["competencia, tensión, diferencias","evitar el conflicto, llegar a acuerdos"],["reconocimiento, éxito, confianza","ego, inseguridad"],["defender lo tuyo, perseverar","agotamiento, ceder"],["rapidez, movimiento, noticias","demoras, frustración"],["resiliencia, última prueba, límites","cansancio, ponerse a la defensiva"],["carga, responsabilidad, exceso","soltar peso, delegar"],["entusiasmo, exploración, un mensaje","impaciencia, ideas sin rumbo"],["pasión, aventura, impulso","impulsividad, prisa"],["confianza, calidez, magnetismo","celos, inseguridad"],["liderazgo, visión, emprender","autoritarismo, exigencia excesiva"]],
Copas:[["amor nuevo, apertura emocional, compasión","emociones contenidas, vacío"],["unión, vínculo, reciprocidad","desequilibrio, distancia"],["amistad, celebración, comunidad","exceso, chisme"],["apatía, contemplación, reevaluar","despertar, aceptar lo que se ofrece"],["pérdida, duelo, lo que sigue en pie","aceptación, seguir adelante"],["nostalgia, infancia, inocencia","quedarse en el pasado"],["fantasías, opciones, ilusión","claridad, elegir"],["alejarse, buscar algo más profundo","miedo a irse, estancamiento"],["deseo cumplido, satisfacción","insatisfacción, querer más"],["armonía familiar, plenitud","desconexión en la familia"],["sensibilidad, mensaje del corazón, intuición","inmadurez emocional"],["romance, propuesta, idealismo","cambios de ánimo, irrealidad"],["compasión, intuición, contención","dependencia emocional"],["equilibrio emocional, sabiduría serena","manipulación, volatilidad"]],
Espadas:[["claridad, verdad, idea nueva","confusión, caos mental"],["decisión difícil, bloqueo, tregua","indecisión, sobrecarga"],["dolor, herida, tristeza","sanación, perdón"],["descanso, recuperación, retiro","agotamiento, inquietud"],["conflicto, ganar perdiendo","reconciliación, soltar"],["transición, dejar atrás, viaje","resistencia, asuntos pendientes"],["estrategia, sigilo, autoengaño","confesión, toma de conciencia"],["sentirse atrapada, creencias limitantes","liberación, nueva perspectiva"],["ansiedad, preocupación, insomnio","esperanza, pedir ayuda"],["final doloroso, tocar fondo","recuperación, levantarse"],["curiosidad, ideas, vigilancia","palabras apresuradas, chisme"],["acción decidida, ambición","impulsividad, prisa sin rumbo"],["lucidez, independencia, verdad","frialdad, amargura"],["claridad intelectual, ética, autoridad","rigidez, manipulación"]],
Oros:[["oportunidad material, prosperidad, cuerpo","oportunidad perdida"],["equilibrio, adaptarse, prioridades","desorden, sobrecarga"],["trabajo en equipo, oficio, aprendizaje","falta de colaboración"],["seguridad, ahorro, control","aferrarse, soltar el control"],["carencia, dificultad, aislamiento","recuperación, pedir ayuda"],["generosidad, dar y recibir","deudas, desequilibrio"],["paciencia, inversión a largo plazo","impaciencia, frustración"],["dedicación, maestría, constancia","perfeccionismo, falta de foco"],["abundancia, independencia, disfrute","exceso de trabajo, dependencia"],["legado, familia, riqueza duradera","pérdida, inestabilidad"],["estudio, manifestar, proyecto nuevo","falta de avance"],["eficiencia, rutina, responsabilidad","aburrimiento, estancamiento"],["cuidado práctico, nutrir, abundancia","descuidarte, trabajo contra hogar"],["abundancia, seguridad, liderazgo","codicia, terquedad"]]};
const TR_TEMA={Bastos:"Fuego · energía, deseo y creatividad",Copas:"Agua · emociones y vínculos",Espadas:"Aire · mente, palabra y conflicto",Oros:"Tierra · cuerpo, trabajo y dinero"};
const TR_GLY={Bastos:'<path d="M12 2.5v19"/><path d="M12 7.2c1.9-.4 3-1.8 3.4-3.4M12 11.6c-1.9-.4-3-1.8-3.4-3.4M12 16c1.9-.4 3-1.8 3.4-3.4"/><circle cx="12" cy="21.2" r="1"/>',
 Copas:'<path d="M5.5 4h13c0 5.4-2.9 8.4-6.5 8.4S5.5 9.4 5.5 4z"/><path d="M7.4 7.2h9.2"/><path d="M12 12.4v6.4M8.6 20.6h6.8"/>',
 Espadas:'<path d="M12 2l1.8 3v10.4h-3.6V5z"/><path d="M7.4 15.4h9.2M12 15.4v5"/><circle cx="12" cy="21.3" r=".9"/>',
 Oros:'<circle cx="12" cy="12" r="9"/><path d="M12 6L15.53 16.85L6.29 10.15H17.71L8.47 16.85Z"/>'};
const TR_PIPS={1:[[50,55]],2:[[50,24],[50,86]],3:[[50,18],[50,55],[50,92]],4:[[30,24],[70,24],[30,86],[70,86]],5:[[30,22],[70,22],[50,55],[30,88],[70,88]],6:[[30,18],[70,18],[30,55],[70,55],[30,92],[70,92]],7:[[30,18],[70,18],[50,36],[30,55],[70,55],[30,92],[70,92]],8:[[30,16],[70,16],[50,35],[30,55],[70,55],[50,75],[30,94],[70,94]],9:[[30,15],[70,15],[30,40],[70,40],[50,55],[30,70],[70,70],[30,95],[70,95]],10:[[30,13],[70,13],[50,28],[30,42],[70,42],[30,68],[70,68],[50,82],[30,97],[70,97]]};
const TR_CROWN={11:'<path d="M50 9l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',12:'<path d="M35 26l15-11 15 11M39 32l11-8 11 8"/>',13:'<path d="M38 26h24M40 26c0-7 4-12 10-14 6 2 10 7 10 14"/><circle cx="50" cy="8" r="1.6"/>',14:'<path d="M36 27l3-15 7 8 4-11 4 11 7-8 3 15z"/><path d="M36 30h28"/>'};
const TR_RANGO=["As","II","III","IV","V","VI","VII","VIII","IX","X","","","",""];
function trRomano(n){return ROMAN[n]||""}
function trCardDe(c){ // acepta {_c} de una tirada o un nombre
  if(c&&c._c&&MAZO.includes(c._c))return c._c;const n=c&&(c.carta||c.n)||c;return MAZO.find(x=>x.n===n)||MAZO[0]}
function trElem(k){return k.arc==="mayor"?TR_ELMAY[k.num]:({fuego:"Fuego",agua:"Agua",aire:"Aire",tierra:"Tierra"})[k.el]||"Aire"}
const TR_NUM=["la semilla, el inicio puro","la dualidad, elegir y equilibrar","el crecimiento, la expresión","la estabilidad, la estructura","el conflicto que mueve, el cambio","la armonía, la reciprocidad","la prueba, la introspección","el movimiento, el dominio","la culminación cercana","el cierre de un ciclo","el aprendiz, un mensaje","la acción, la búsqueda","la madurez interior","la madurez hacia afuera, la guía"];
function trSig(k){if(k.arc==="mayor"){const s=TR_SIGMAY[k.num];return {up:s[0],rev:s[1],fr:s[2],tema:"Arcano mayor · "+trElem(k)}}const s=TR_SIGMEN[k.palo][k.num-1];return {up:s[0],rev:s[1],fr:"",tema:TR_TEMA[k.palo],num:RANGOS[k.num-1]+": "+TR_NUM[k.num-1]}}
function trArt(k){
  const g=(cx,cy,s,p)=>`<g transform="translate(${cx-s/2} ${cy-s/2}) scale(${s/24})" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
  const halo=(r)=>{let a="";for(let i=0;i<24;i++){const t=i*Math.PI/12,r2=r+(i%2?4:9);a+=`<line x1="${(50+Math.sin(t)*(r+2)).toFixed(1)}" y1="${(55-Math.cos(t)*(r+2)).toFixed(1)}" x2="${(50+Math.sin(t)*r2).toFixed(1)}" y2="${(55-Math.cos(t)*r2).toFixed(1)}" stroke-opacity="${i%2?.45:.8}"/>`}return a};
  if(k.arc==="mayor"){
    const st=(r1,r2,n)=>{let p="";for(let i=0;i<n*2;i++){const t=i*Math.PI/n,r=i%2?r2:r1;p+=(i?"L":"M")+(50+Math.sin(t)*r).toFixed(1)+" "+(55-Math.cos(t)*r).toFixed(1)}return p+"Z"};
    return `<svg viewBox="0 0 100 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="50" cy="55" r="44" stroke-opacity=".22" stroke-dasharray="1 3.2"/><path d="${st(40,30,8)}" stroke-opacity=".3"/><circle cx="50" cy="55" r="27" stroke-opacity=".85"/><circle cx="50" cy="55" r="23.5" stroke-opacity=".4"/>${halo(28)}</g><circle cx="50" cy="55" r="22" fill="rgba(8,5,20,.35)"/><text x="50" y="56" text-anchor="middle" dominant-baseline="central" font-size="27" fill="currentColor" font-family="'Segoe UI Symbol','Apple Symbols','DejaVu Sans',serif">${TR_GD[k.num]}︎</text></svg>`}
  const gl=TR_GLY[k.palo];
  if(k.num===1)return `<svg viewBox="0 0 100 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><circle cx="50" cy="55" r="31" stroke-opacity=".7"/><circle cx="50" cy="55" r="40" stroke-opacity=".22" stroke-dasharray="1 3"/>${halo(31)}</g>${g(50,55,38,gl)}</svg>`;
  if(k.num<=10){const L=TR_PIPS[k.num],s=k.num<=3?27:k.num<=6?23:19;return `<svg viewBox="0 0 100 110" aria-hidden="true">${L.map(([x,y])=>g(x,y,s,gl)).join("")}</svg>`}
  return `<svg viewBox="0 0 100 110" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1"><path d="M20 106V48a30 30 0 0 1 60 0v58" stroke-opacity=".4"/><path d="M26 106V49a24 24 0 0 1 48 0v57" stroke-opacity=".18"/><g stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${TR_CROWN[k.num]}</g></g>${g(50,68,40,gl)}</svg>`}
function trBackSVG(){let r="";for(let i=0;i<16;i++){const t=i*Math.PI/8;r+=`<line x1="${(50+Math.sin(t)*15).toFixed(1)}" y1="${(83-Math.cos(t)*15).toFixed(1)}" x2="${(50+Math.sin(t)*(i%2?24:34)).toFixed(1)}" y2="${(83-Math.cos(t)*(i%2?24:34)).toFixed(1)}"/>`}
  return `<svg viewBox="0 0 100 166" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#e3c27a" stroke-width=".8" vector-effect="non-scaling-stroke"><rect x="7" y="7" width="86" height="152" rx="5" stroke-opacity=".7"/><rect x="11" y="11" width="78" height="144" rx="3" stroke-opacity=".3"/><circle cx="50" cy="83" r="36" stroke-opacity=".55"/><circle cx="50" cy="83" r="30" stroke-opacity=".3" stroke-dasharray="1 2.5"/><circle cx="50" cy="83" r="13" stroke-opacity=".8"/><g stroke-opacity=".6">${r}</g><path d="M50 47l7 29 29 7-29 7-7 29-7-29-29-7 29-7z" stroke-opacity=".5"/><path d="M50 26v-9M50 140v9M22 30l6 6M78 30l-6 6M22 136l6-6M78 136l-6-6" stroke-opacity=".5"/></g><g fill="#e3c27a"><circle cx="50" cy="83" r="3.2"/><circle cx="50" cy="20" r="1.4" fill-opacity=".8"/><circle cx="50" cy="146" r="1.4" fill-opacity=".8"/><path d="M50 22a5 5 0 1 0 0 0" fill-opacity=".6"/></g></svg>`}
const TR_BACK=trBackSVG();
function tkHTML(k,inv,w,up){const may=k.arc==="mayor",el=trElem(k);const bg=may?TR_MAYBG[el]:TR_EC[el][0],gl=may?"#e9c97f":TR_EC[el][1];
  const hd=may?`<span>${trRomano(k.num)}</span><span class="hb">${TR_HEB[k.num]}</span>`:`<span>${TR_RANGO[k.num-1]}</span><span></span>`;
  return `<div class="tk${up?" up":""}${inv?" inv":""}" style="--w:${w}px;--cbg:${bg};--cgl:${gl};font-size:${(w/10).toFixed(2)}px"><div class="tk-in"><div class="tk-face"><div class="tk-fr"><div class="tk-hd">${hd}</div><div class="tk-art">${trArt(k)}</div><div class="tk-nm">${esc(k.n)}</div></div></div><div class="tk-back"><div class="tk-fr">${TR_BACK}</div></div></div></div>`}
const TR_SPREADS=[["dia","Carta del día"],["una","1 carta"],["tres","3 cartas"],["cinco","Cruz de 5"],["celta","Cruz Celta"]];
const TR_NOMBRE={dia:"carta del día",una:"una carta",tres:"pasado · presente · futuro",tres_b:"situación · obstáculo · consejo",cinco:"cruz de cinco",cruz:"cruz de seis",celta:"Cruz Celta",luna_nueva:"luna nueva",relacion:"relación"};
let TR={tipo:"tres",cartas:[],drawn:0,shuffled:false,sharedN:0,recorded:false,sel:-1,inv:false,origen:"la persona"};
try{TR.inv=localStorage.getItem("iah_tr_inv")==="1"}catch(e){}
function trGeo(tipo,lab){const H=1.66,R=lab?H+.78:H+.3;
  if(tipo==="una"||tipo==="dia")return {s:[{x:0,y:0}],lab:true,max:innerWidth<500?200:240};
  if(tipo==="relacion"){const c=1.32;return {s:[{x:0,y:R*.5},{x:c,y:0},{x:2*c,y:R*.5},{x:c,y:R}],lab:true}}
  if(tipo==="cinco"){const c=1.32;return {s:[{x:c,y:R},{x:0,y:R},{x:2*c,y:R},{x:c,y:2*R},{x:c,y:0}],lab:true}}
  if(tipo==="cruz"){const c=1.5;return {s:[{x:c,y:R},{x:c,y:R,r:1},{x:c,y:2*R},{x:0,y:R},{x:c,y:0},{x:2*c,y:R}],lab:true}}
  if(tipo==="celta"){const c=1.5,Q=2.95,sx=2*c+1.65;return {s:[{x:c,y:Q},{x:c,y:Q,r:1},{x:c,y:2*Q},{x:0,y:Q},{x:c,y:0},{x:2*c,y:Q},{x:sx,y:2*Q},{x:sx,y:Q*4/3},{x:sx,y:Q*2/3},{x:sx,y:0}],lab:false}}
  const n=(TIRADAS[tipo]||TIRADAS.tres).length;return {s:Array.from({length:n},(_,i)=>({x:i*1.28,y:0})),lab:true,max:n<=3?(innerWidth<500?170:210):170}}
function trLayout(reserva,sinLab){const st=$("#trStage");if(!st)return null;const W=st.clientWidth,Hh=st.clientHeight-(reserva||0);const H=1.66;
  const fit=lab=>{const G=trGeo(TR.tipo,lab);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of G.s){const hw=p.r?H/2:.5,hh=p.r?.5:H/2;x0=Math.min(x0,p.x-hw);x1=Math.max(x1,p.x+hw);y0=Math.min(y0,p.y-hh);y1=Math.max(y1,p.y+hh+(lab&&!p.r?.66:0))}
    const pad=W<500?14:20;const w=Math.min((W-pad*2)/(x1-x0),(Hh-pad*2)/(y1-y0),G.max||(W<500?150:190));return {w,x0,y0,x1,y1,G}};
  const G0=trGeo(TR.tipo,true);let lab=G0.lab&&!sinLab,f=fit(lab);if(lab&&G0.s.length>3&&f.w<84){const f2=fit(false);if(f2.w>f.w*1.1){lab=false;f=f2}}
  const w=Math.floor(f.w),h=Math.round(w*H);const ox=(W-(f.x1-f.x0)*w)/2-f.x0*w,oy=(Hh-(f.y1-f.y0)*w)/2-f.y0*w;
  return {w,h,lab,pos:f.G.s.map(p=>({cx:ox+p.x*w,cy:oy+p.y*w,r:!!p.r}))}}
function trPosNames(){return TIRADAS[TR.tipo]||TIRADAS.una}
function trLeyenda(){const P=trPosNames();return `<div class="tr-leg">`+P.map((x,i)=>`<span data-i="${i}"><b>${i+1}</b>${esc(x)}${TR.cartas[i]&&TR.cartas[i].invertida&&i<TR.drawn?" <i>inv.</i>":""}</span>`).join("")+`</div>`}
function trRender(){const st=$("#trStage");if(!st)return;let L=trLayout();if(!L)return;
  let leg="";if(!L.lab){leg=trLeyenda();st.innerHTML=leg;const lh=st.firstChild.offsetHeight+8;L=trLayout(lh,true)}
  TR._L=L;const P=trPosNames();
  let h="";L.pos.forEach((p,i)=>{const tr=p.r?"transform:rotate(90deg);":"";
    h+=`<div class="tr-slot" style="--w:${L.w}px;--fs:${Math.max(9,L.w/10).toFixed(1)}px;left:${p.cx-L.w/2}px;top:${p.cy-L.h/2}px;width:${L.w}px;height:${L.h}px;${tr}${i<TR.drawn?"opacity:0;":""}"><span class="n">${i+1}</span>${L.w>=64&&!p.r?`<span class="p">${esc(P[i]||"")}</span>`:""}</div>`;
    if(L.lab&&!p.r){const cruza=L.pos[i+1]&&L.pos[i+1].r;h+=`<div class="tr-lab" data-i="${i}" style="left:${p.cx-L.w*.8}px;top:${p.cy+L.h/2+6}px;width:${L.w*1.6}px"><b>${i+1}</b>${esc(P[i]||"")}${cruza?` · <b>${i+2}</b>${esc(P[i+1]||"")}`:""}${TR.cartas[i]&&TR.cartas[i].invertida&&i<TR.drawn?"<i>invertida</i>":""}</div>`}});
  st.innerHTML=leg+h;for(let i=0;i<TR.drawn;i++)trPutCard(i,false);trBar()}
function trPutCard(i,anim){const L=TR._L,p=L.pos[i],c=TR.cartas[i];if(!c)return null;const k=trCardDe(c);
  const el=document.createElement("div");el.className="tr-card"+(TR.sel===i?" sel":"")+(p.r?" rot":"");el.dataset.i=i;el.setAttribute("role","button");el.setAttribute("tabindex","0");el.setAttribute("aria-label",`${i+1}. ${trPosNames()[i]||""}: ${k.n}${c.invertida?" invertida":""}`);
  el.style.cssText=`left:${p.cx-L.w/2}px;top:${p.cy-L.h/2}px;width:${L.w}px;height:${L.h}px;z-index:${p.r?3:2};${p.r?"transform:rotate(90deg);":""}`;
  el.innerHTML=`<span class="bdg">${i+1}</span>`+tkHTML(k,c.invertida,L.w,!anim);
  el.onclick=()=>trVer(i);el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();trVer(i)}};
  $("#trStage").appendChild(el);const slot=$("#trStage").querySelectorAll(".tr-slot")[i];
  if(anim){const d=$("#trDeck").getBoundingClientRect(),r=el.getBoundingClientRect();const dx=d.left+d.width/2-(r.left+r.width/2),dy=d.top+d.height/2-(r.top+r.height/2),s=d.width/L.w;
    const fin=p.r?"rotate(90deg)":"none";
    try{el.animate([{transform:`translate(${dx}px,${dy}px) rotate(-8deg) scale(${s})`,opacity:.6},{transform:fin,opacity:1}],{duration:560,easing:"cubic-bezier(.2,.75,.25,1)"})}catch(e){}
    setTimeout(()=>{const t=el.querySelector(".tk");t&&t.classList.add("up");if(slot)slot.style.opacity=0},540)}
  else if(slot)slot.style.opacity=0;
  return el}
function trBar(){const n=trPosNames().length,dk=$("#trDeck");if(!dk)return;
  if(!dk.innerHTML)dk.innerHTML=[0,1,2].map(()=>`<div class="tk"><div class="tk-in"><div class="tk-back"><div class="tk-fr">${TR_BACK}</div></div></div></div>`).join("");
  const done=TR.drawn>=n;dk.classList.toggle("ready",!done&&!TR._busy);dk.classList.toggle("empty",done);
  let m,a="";
  if(TR._busy==="shuf")m="Barajando las 78 cartas…";
  else if(!TR.shuffled)m=TR._pide?"Antes de barajar, escribe tu pregunta arriba: así IAH puede leer las cartas para ti.":TR.tipo==="dia"&&trDiaHoy()?"Tu carta de hoy ya salió. Escribe tu pregunta y <b>toca el mazo</b> para verla.":"Escribe tu pregunta y <b>toca el mazo</b> para barajar.";
  else if(!done)m=`<b>Toca el mazo</b> para sacar la carta ${TR.drawn+1} de ${n}`+(TR.drawn?" · toca una carta para ver su sentido":"");
  else m=TR.tipo==="dia"?`Tu carta de hoy · <b>tócala</b> para ver su sentido. Mañana sale otra.`:`Tirada completa · <b>toca cada carta</b> para ver su sentido.`;
  if(TR.shuffled&&!done&&!TR._busy)a+=`<button class="tr-btn" data-a="todas">Revelar todas</button>`;
  if(done&&TR.drawn&&TR.lectura)a+=`<button class="tr-btn gold" data-a="conv">💬 Conversar sobre esta lectura con IAH</button>`;if(done&&TR.drawn&&!TR.lectura)a+=`<button class="tr-btn gold" data-a="leer">✨ Leerla con IAH</button>`+(TR.tipo==="dia"?"":`<button class="tr-btn" data-a="nueva">Nueva</button>`);
  $("#trMsg").innerHTML=m;$("#trActs").innerHTML=a;
  $("#trActs").querySelectorAll("button").forEach(b=>b.onclick=()=>{const x=b.dataset.a;if(x==="todas")trTodas();else if(x==="nueva")trNueva(TR.tipo);else if(x==="leer")trLeer();else if(x==="conv")trConversar()});
  const nm=TR_NOMBRE[TR.tipo]||"";trPregUI();$("#trSubT").textContent=(TR.origen==="iah"?"Tirada que sacó IAH · ":"")+nm.charAt(0).toUpperCase()+nm.slice(1)+(TR.inv?" · con invertidas":"")+(TR.tipo==="dia"?" · la carta que el universo eligió para ti hoy.":" · las cartas que el universo elige para tu pregunta.");
  $("#trSpreads").innerHTML=TR_SPREADS.map(([k,t])=>`<button class="chip${TR.tipo===k?" on":""}" role="tab" aria-selected="${TR.tipo===k}" data-sp="${k}">${t}</button>`).join("")+(TR_SPREADS.some(([k])=>k===TR.tipo)?"":`<button class="chip on" role="tab" aria-selected="true">${esc(nm)}</button>`)+`<button class="chip${TR.inv?" on":""}" data-inv="1" aria-pressed="${TR.inv}" title="Incluir cartas invertidas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M8 20l-3-3M8 20l3-3M16 20V4M16 4l-3 3M16 4l3 3"/></svg>Invertidas</button>`;
  $("#trSpreads").querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>trNueva(b.dataset.sp));
  $("#trSpreads").querySelector("[data-inv]").onclick=()=>{TR.inv=!TR.inv;try{localStorage.setItem("iah_tr_inv",TR.inv?"1":"0")}catch(e){}if(!TR.shuffled||TR.tipo==="dia")trBar();else trNueva(TR.tipo)}}
function trDiaHoy(){try{const d=JSON.parse(localStorage.getItem("iah_tr_dia")||"null");if(d&&d.f===etParts().iso)return d}catch(e){}return null}
function trNueva(tipo){trCerrarFicha();TR.lectura="";const usada=TR.shuffled;TR={tipo:TIRADAS[tipo]?tipo:"tres",cartas:[],drawn:0,shuffled:false,sharedN:0,recorded:false,sel:-1,inv:TR.inv,origen:"la persona"};TR.t0=Date.now();if(usada&&$("#trPreg"))$("#trPreg").value="";trRender();trMirror()}
function trPregUI(){const q=$("#trQ"),v=$("#trQv");if(!q||!v)return;const fija=TR.shuffled||TR._busy;q.hidden=!!fija;q.classList.toggle("pide",!!TR._pide);if(fija&&TR.preg){v.hidden=false;v.innerHTML="<b>Tu pregunta:</b> «"+esc(TR.preg)+"»"}else v.hidden=true}
function trPregOK(){if(TR.preg)return true;const t=$("#trPreg"),x=t?t.value.trim():"";if(x){TR.preg=x.slice(0,400);TR._pide=false;return true}TR._pide=true;trBar();try{t&&t.focus()}catch(e){}return false}
function trBarajar(cb){if(TR._busy)return;if(!trPregOK())return;TR.t0=Date.now();TR._busy="shuf";const dk=$("#trDeck");dk.classList.remove("shuf");void dk.offsetWidth;dk.classList.add("shuf");trBar();
  setTimeout(()=>{dk.classList.remove("shuf");
    if(TR.tipo==="dia"){let d=trDiaHoy();if(!d){const c=tiradaTarot("dia",false,TR.inv)[0];d={f:etParts().iso,n:c.carta,inv:c.invertida};try{localStorage.setItem("iah_tr_dia",JSON.stringify(d))}catch(e){}}
      const k=trCardDe(d.n);TR.cartas=[{posicion:"Carta del día",carta:k.n,arcano:k.arc,palo:k.palo||null,elemento:k.el||null,invertida:!!d.inv,_c:k}]}
    else TR.cartas=tiradaTarot(TR.tipo,false,TR.inv);
    TR.shuffled=true;TR._busy=null;trBar();cb&&cb()},950)}
function trSacar(){if(TR._busy)return false;if(!TR.shuffled){trBarajar();return false}const n=trPosNames().length;if(TR.drawn>=n)return false;
  const i=TR.drawn++;trPutCard(i,true);setTimeout(()=>{if(!TR.cartas[i]||!TR.cartas[i].invertida)return;const st=$("#trStage");const lb=st.querySelector(`.tr-lab[data-i="${i}"]`);if(lb&&!lb.querySelector("i"))lb.insertAdjacentHTML("beforeend","<i>invertida</i>");const lg=st.querySelector(`.tr-leg [data-i="${i}"]`);if(lg&&!lg.querySelector("i"))lg.insertAdjacentHTML("beforeend"," <i>inv.</i>")},620);trBar();return true}
function trTodas(){const go=()=>{if(TR.drawn>=trPosNames().length)return;if(!trSacar()){TR._tt=setTimeout(go,120);return}TR._tt=setTimeout(go,TR.tipo==="celta"?360:500)};if(!TR.shuffled)trBarajar(()=>setTimeout(go,150));else go()}
function trVer(i){const c=TR.cartas[i];if(!c||i>=TR.drawn)return;TR.sel=i;$("#trStage").querySelectorAll(".tr-card").forEach(e=>e.classList.toggle("sel",+e.dataset.i===i));
  const k=trCardDe(c),S=trSig(k),P=trPosNames(),sh=$("#trSheet");const big=innerWidth>=900?150:Math.min(104,Math.round(innerWidth*.26));const may=k.arc==="mayor";
  sh.style.setProperty("--cgl",may?"#e9c97f":TR_EC[trElem(k)][1]);
  sh.innerHTML=`<button class="iconbtn x" aria-label="Cerrar">✕</button><div class="big" style="width:${big}px;height:${Math.round(big*1.66)}px">${tkHTML(k,c.invertida,big,true)}</div><div class="tx"><div class="k">${i+1} · ${esc(P[i]||"")}</div><h4>${esc(k.n)}</h4>
   <span class="tr-pill${c.invertida?" r":""}">${c.invertida?"Invertida":"Al derecho"}</span><span class="tr-pill">${esc(S.tema)}</span>
   <p class="kw">${esc(c.invertida?S.rev:S.up)}</p>${S.fr?`<p class="fr">${esc(S.fr)}</p>`:""}${S.num?`<p style="opacity:.8">${esc(S.num)}</p>`:""}${c.invertida?"":`<p style="opacity:.8">En “${esc(P[i]||"")}”, pregúntate dónde aparece hoy en tu vida ${esc(S.up.split(", ")[0])}.</p>`}${c.invertida?`<p style="opacity:.75">Al derecho: ${esc(S.up)}. Invertida, esa energía va hacia dentro o pide otro ritmo.</p>`:""}
   </div><div class="nav">${TR.drawn>1?`<button class="tr-btn" data-n="-1" aria-label="Carta anterior">‹</button><button class="tr-btn" data-n="1" aria-label="Carta siguiente">›</button>`:""}<button class="tr-btn gold" data-q="1">💬 Preguntarle a IAH</button></div>`;
  sh.classList.add("on");sh.querySelector(".x").onclick=trCerrarFicha;
  sh.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>trVer((i+ +b.dataset.n+TR.drawn)%TR.drawn));
  sh.querySelector("[data-q]").onclick=()=>{trCerrarFicha();trEnviar(`¿Qué me dice ${k.n}${c.invertida?" invertida":""} en la posición "${P[i]||""}" de mi tirada?`)}}
function trCerrarFicha(){const sh=$("#trSheet");if(sh)sh.classList.remove("on");TR.sel=-1;const st=$("#trStage");st&&st.querySelectorAll(".tr-card.sel").forEach(e=>e.classList.remove("sel"))}
function trRec(){return {tipo:"tarot",tp:TR.tipo,origen:"la persona",pregunta:TR.preg||"",nombre:TR_NOMBRE[TR.tipo]||TR.tipo,cartas:TR.cartas.slice(0,TR.drawn)}}
function trContexto(){if(!TR.drawn||TR.drawn<=TR.sharedN)return;const n=trPosNames().length,P=trPosNames();
  const L=TR.cartas.slice(0,TR.drawn).map((c,i)=>`${i+1}) ${P[i]}: ${c.carta}${c.invertida?" (invertida)":""}`).join("; ");
  msgs.push({r:"u",h:1,c:`(Mesa de tarot. Pregunta que la persona escribió antes de tirar: «${TR.preg||"(sin pregunta escrita)"}». Tirada "${TR_NOMBRE[TR.tipo]}"${TR.inv?" con invertidas":""}, sacada con azar real: ${L}.${TR.drawn<n?` Todavía le faltan ${n-TR.drawn} cartas por sacar.`:""} Responde como lector de tarot: lee cada carta en su posición en relación directa con su pregunta, con el simbolismo tradicional de la carta (y su sentido invertido si salió invertida), y termina con una síntesis que responda la pregunta. Tono cálido, pero es una lectura de tarot, no terapia: no la conviertas en una conversación sobre su vida en general. Lees como un tarotista que NO la conoce: no menciones ni uses nada de su historia, su familia, sus conversaciones previas ni su perfil. No cierres con una invitación a conversar: la app pone un botón para eso.)`,t:Date.now()});
  TR.sharedN=TR.drawn;
  if(TR.drawn>=n&&!TR.recorded){TR.recorded=true;msgs.push({r:"t",tr:trRec(),t:Date.now()})}}
function trEnviar(text){text=(text||"").trim();if(!text||busy)return;trContexto();const c=$("#trChat");if(c&&c.classList.contains("min"))trChatSet(true);send(text);trMirror()}
function trConversar(){if(busy||!TR.lectura)return;const P=trPosNames();const L=TR.cartas.slice(0,TR.drawn).map((c,i)=>`${i+1}) ${P[i]}: ${c.carta}${c.invertida?" (invertida)":""}`).join("; ");msgs.push({r:"u",h:1,c:`(la persona tocó «Conversar sobre esta lectura con IAH». Pregunta que escribió: «${TR.preg||"(sin pregunta)"}». Tirada "${TR_NOMBRE[TR.tipo]}": ${L}. Lectura completa que recibió (hecha sin su contexto):\n${TR.lectura}\nAhora vuelves a tu modo de guía, con todo lo que sabes de ella: continúa sobre ese tema y relaciona la lectura con su vida, con cariño y sin repetir la lectura entera.)`,t:Date.now()});TR.sharedN=TR.drawn;try{cerrarTarot()}catch(e){}send("Quiero conversar sobre esta lectura y cómo resuena con mi vida.")}
try{document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest(".tr-conv"))trConversar()});}catch(e){console.debug("IAH",e.message)}
function trLeer(){const nm=TR_NOMBRE[TR.tipo];const q=TR.preg?` Mi pregunta: «${TR.preg}».`:"";if(!busy)TR_SOLO=true;trEnviar(TR.tipo==="dia"?`Saqué mi carta del día en la mesa de tarot.${q} ¿Qué me dice?`:`Saqué una tirada de ${nm} en la mesa de tarot.${q} ¿Me la lees?`)}
function trMirror(){const box=$("#trList");if(!box||!$("#tarot").classList.contains("open"))return;let src=[...$("#chat").children];if(TR.t0){let k=-1;src.forEach((n,i)=>{if(n.dataset&&n.dataset.t&&+n.dataset.t<TR.t0)k=i});src=src.slice(k+1)}src=src.slice(-14);
  const frag=document.createDocumentFragment();
  for(const n of src){if(n.classList.contains("day"))continue;
    if(n.classList.contains("tirada")){const d=document.createElement("div");d.className="tr-note";d.textContent=n.querySelector(".t-h")?n.querySelector(".t-h").textContent:"Tirada";frag.appendChild(d);continue}
    if(!n.classList.contains("msg")&&!n.classList.contains("note")){continue}
    const c=n.cloneNode(true);c.removeAttribute("id");c.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));c.querySelectorAll("button").forEach(x=>x.remove());frag.appendChild(c)}
  box.innerHTML="";if(!frag.childNodes.length){box.innerHTML='<div class="tr-empty">Escribe arriba tu pregunta antes de barajar: IAH leerá las cartas para esa pregunta.</div>'}else box.appendChild(frag);
  box.scrollTop=box.scrollHeight}
let trMO=null,trRAF=0;
const trDesk=()=>{try{return matchMedia("(min-width:1100px) and (min-aspect-ratio:4/3)").matches}catch(e){return false}};
function trChatSet(abrir){const c=$("#trChat"),b=$("#trMin");if(!c)return;c.classList.toggle("min",!abrir);if(b){b.textContent=abrir?"⌄ Minimizar":"Abrir conversación ⌃";b.setAttribute("aria-expanded",String(!!abrir))}requestAnimationFrame(()=>{trRender();trMirror();if(abrir){const l=$("#trList");if(l)l.scrollTop=l.scrollHeight}})}
function openTarot(tipo){const s=$("#tarot");const ya=s.classList.contains("open");s.classList.add("open");if(!TR.t0)TR.t0=Date.now();if(!ya&&!trDesk())trChatSet(false);if(tipo&&tipo!==TR.tipo&&!TR.drawn)TR.tipo=tipo;
  if(!trMO){trMO=new MutationObserver(()=>{if(trRAF)return;trRAF=requestAnimationFrame(()=>{trRAF=0;trMirror()})});trMO.observe($("#chat"),{childList:true,subtree:true,characterData:true})}
  requestAnimationFrame(()=>{trRender();trMirror()})}
function cerrarTarot(){clearTimeout(TR._tt);trCerrarFicha();$("#tarot").classList.remove("open")}
function tarotMostrar(rec,auto){const n=rec.cartas.length;let tipo=rec.tp||Object.keys(TR_NOMBRE).find(k=>TR_NOMBRE[k]===rec.nombre);
  if(!TIRADAS[tipo]||TIRADAS[tipo].length!==n)tipo=n===1?"una":n===3?"tres":n===5?"cinco":n===10?"celta":n===4?"relacion":"cruz";
  clearTimeout(TR._tt);trCerrarFicha();TR={tipo,cartas:rec.cartas.map(c=>({...c,_c:trCardDe(c)})),drawn:auto?0:n,shuffled:true,sharedN:n,recorded:true,sel:-1,inv:TR.inv,origen:rec.origen||"iah",preg:rec.pregunta||"",t0:auto?(((msgs.filter(m=>m.r==="u"&&!m.h).pop()||{}).t)||Date.now())-1:Date.now()};
  openTarot();if(auto)TR._tt=setTimeout(()=>{const go=()=>{if(!$("#tarot").classList.contains("open")||TR.drawn>=TR.cartas.length)return;trSacar();TR._tt=setTimeout(go,n>6?420:640)};go()},500)}
try{addEventListener("resize",()=>{if($("#tarot")&&$("#tarot").classList.contains("open")&&!TR._busy)trRender()});}catch(e){console.debug("IAH",e.message)}
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
try{$("#trDeck").onclick=()=>{if(TR.tipo==="dia"&&TR.shuffled&&TR.drawn>=1)return;trSacar()};}catch(e){console.debug("IAH",e.message)}
try{$("#trMin").onclick=e=>{e.stopPropagation();trChatSet($("#trChat").classList.contains("min"))};}catch(e){console.debug("IAH",e.message)}
openTarot();
})();