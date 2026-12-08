(function(){
const $=s=>document.querySelector(s);
const SKY=JSON.parse($("#SKY")?.textContent || '{"diario":{}}');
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
function stopClip(){try{if(vozAudio)(window.WellnessEspejo?.detener?WellnessEspejo.detener(vozAudio):vozAudio.pause())}catch(e){}}
let VOZ_RES=null;
function musDuck(on){try{if(MUS.a&&!MUS.a.paused)musRamp(MUS.a,on?MUS.vol*.4:MUS.vol,on?350:900)}catch(e){}}
function clipCortar(){musDuck(false);try{if(vozAudio)(window.WellnessEspejo?.detener?WellnessEspejo.detener(vozAudio):vozAudio.pause())}catch(e){}const r=VOZ_RES;VOZ_RES=null;if(r)r()}
function vozDesbloquear(){try{if(!vozAudio)vozAudio=new Audio();if(vozAudio._unl||!vozAudio.paused)return;vozAudio._unl=1;const u=typeof ambSilent==="function"?ambSilent():"";if(!u)return;vozAudio.src=u;const p=vozAudio.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function rnd(n){const a=new Uint32Array(1);const lim=Math.floor(0xFFFFFFFF/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n}
try{(function(){
const TAN_CATS=[["todas","Todas"],["asientos","Asientos"],["mudras","Mudras"],["bandhas","Bandhas"],["respiracion","Respiración"],["nyasa","Nyāsa"],["pareja","En pareja"]];
const TAN_ACC={asientos:"#e3c27a",mudras:"#efb873",bandhas:"#f0a37a",respiracion:"#f5cf8e",nyasa:"#f3c77e",pareja:"#eda98a"}; // UNIF: todo cálido (oro, ámbar, cobre)
// UNIF: chakra que trabaja cada postura y dónde está en la ilustración (fracciones; verificado en qa/unif/v2/ck_check.jpg)
const TAN_CK={"sukhasana":[0,[[0.5,0.735]]],"siddhasana":[0,[[0.5,0.735]]],"padmasana":[6,[[0.5,0.26]]],"vajrasana":[2,[[0.49,0.59]]],"silla":[0,[[0.55,0.66]]],"jnana":[5,[[0.61,0.43]]],"dhyana":[6,[[0.5,0.5]]],"anjali":[3,[[0.5,0.47]]],"shivalinga":[2,[[0.42,0.4]]],"yoni":[1,[[0.495,0.5]]],"kali":[2,[[0.5,0.42]]],"hakini":[5,[[0.5,0.46]]],"abhaya":[3,[[0.51,0.56]]],"mula":[0,[[0.5,0.73]]],"uddiyana":[2,[[0.5,0.5]]],"jalandhara":[4,[[0.52,0.395]]],"nadi":[5,[[0.5,0.295]]],"bhramari":[4,[[0.5,0.42]]],"tres":[3,[[0.5,0.5]]],"ujjayi":[4,[[0.525,0.38]]],"nyasa":[6,[[0.5,0.255]]],"kara":[3,[[0.49,0.4]]],"mirada":[5,[[0.33,0.33],[0.68,0.33]]],"espaldas":[3,[[0.5,0.5]]],"corazon":[3,[[0.3,0.47],[0.7,0.47]]],"yabyum":[6,[[0.5,0.45]]]};
const TAN_P=[
 {id:"sukhasana",cat:"asientos",sa:"Sukhāsana",es:"Postura fácil",pasos:["Siéntate en el borde de un cojín firme, de modo que las caderas queden más altas que las rodillas.","Cruza las piernas por las espinillas, con cada pie bajo la rodilla contraria.","Alarga la columna desde la base hasta la coronilla y deja caer los hombros.","Apoya las manos en las rodillas o en el regazo y suelta la mandíbula.","Cambia el cruce de las piernas de vez en cuando."],trad:"Es el asiento más sencillo para meditar. Patañjali pide un asiento «firme y cómodo» (sthira-sukham, Yoga Sūtra II.46): la comodidad es parte de la práctica, no una concesión.",cuid:"Si las rodillas quedan por encima de las caderas o duelen, sube el cojín o usa una silla. Con problemas de cadera o rodilla, no fuerces el cruce."},
 {id:"siddhasana",cat:"asientos",sa:"Siddhāsana",es:"Postura del adepto",pasos:["Siéntate sobre un cojín con las piernas extendidas.","Dobla la pierna izquierda y acerca el talón al centro del cuerpo.","Dobla la derecha y apoya ese talón delante del primero, sin apretar; los pies quedan en línea.","Deja caer las rodillas hacia el suelo (con apoyos si no llegan) y alarga la columna.","Manos en las rodillas, en jñāna mudrā."],trad:"El Haṭha Yoga Pradīpikā (siglo XV) la llama la más importante de las posturas sentadas. Siddha significa «el que ha alcanzado la perfección».",cuid:"Exige caderas abiertas. No presiones con fuerza el talón; si hay molestia en rodillas, tobillos o zona pélvica, vuelve a sukhāsana."},
 {id:"padmasana",cat:"asientos",sa:"Padmāsana",es:"Loto",pasos:["Calienta antes las caderas: nunca la hagas en frío.","Lleva el pie derecho sobre el muslo izquierdo, cerca de la ingle, girando desde la cadera y no desde la rodilla.","Solo si es cómodo, lleva el pie izquierdo sobre el muslo derecho.","Columna larga; manos en las rodillas o en el regazo.","Sal despacio, deshaciendo primero la última pierna."],trad:"Es la imagen clásica del Buda y de Śiva meditando. El loto nace del barro y florece limpio: es la mente que despierta en medio de la vida.",cuid:"Es la postura que más lesiona rodillas cuando se fuerza. Si la rodilla duele o el pie no sube sin empujar, quédate en medio loto o en sukhāsana. Nunca tires del pie con las manos."},
 {id:"vajrasana",cat:"asientos",sa:"Vajrāsana",es:"Postura del diamante",pasos:["Arrodíllate con las rodillas juntas y los empeines en el suelo.","Separa un poco los talones y siéntate sobre ellos.","Si molesta, pon un cojín entre los glúteos y los talones.","Columna erguida, manos sobre los muslos, mirada suave al frente."],trad:"Vajra es «diamante» o «rayo»: lo firme e indestructible. Es también la manera de sentarse para orar en muchas tradiciones, del seiza japonés a la oración islámica.",cuid:"Evítala con lesión de rodilla o tobillo, o usa un banquito de meditación. Si se duermen los pies, cambia de postura sin esperar."},
 {id:"silla",cat:"asientos",sa:"Āsana en silla",es:"Sentada en una silla",pasos:["Siéntate en la mitad delantera de una silla firme, sin apoyar la espalda.","Pies planos en el suelo, al ancho de las caderas; rodillas a la altura de las caderas o un poco más abajo.","Alarga la columna y relaja los hombros.","Manos sobre los muslos, con las palmas hacia arriba o hacia abajo."],trad:"La tradición no exige el suelo: exige estabilidad y comodidad. Muchos maestros contemporáneos recomiendan la silla sin dudar.",cuid:"Es la opción más segura para espalda, rodillas, embarazo y presión arterial. Si los pies no llegan bien al suelo, pon un cojín bajo ellos."},
 {id:"jnana",cat:"mudras",sa:"Jñāna · Chin mudrā",es:"Gesto del conocimiento",pasos:["Une la punta del índice con la punta del pulgar, formando un círculo.","Extiende con suavidad los otros tres dedos.","Apoya las manos en las rodillas: palmas hacia abajo es jñāna; hacia arriba, chin.","Presión mínima, como si sostuvieras una pluma."],trad:"El índice representa el yo individual y el pulgar lo universal: al tocarse, el círculo dice «no son dos». Es el gesto de Dakṣiṇāmūrti, Śiva como maestro silencioso.",cuid:"Sin contraindicaciones. Los mudras no tienen efectos médicos demostrados: su valor es de atención y de sentido."},
 {id:"dhyana",cat:"mudras",sa:"Dhyāna mudrā",es:"Gesto de la meditación",pasos:["Apoya las manos en el regazo, palmas hacia arriba.","Pon la mano derecha sobre la izquierda (en algunas escuelas, al revés).","Deja que las puntas de los pulgares se toquen apenas, formando un óvalo.","Si los pulgares se separan o se aprietan, es señal de que la mente se durmió o se tensó."],trad:"Es el gesto del Buda bajo el árbol del despertar. En el zen se llama «sello cósmico» (hokkai-jōin).",cuid:"Sin contraindicaciones."},
 {id:"anjali",cat:"mudras",sa:"Añjali mudrā",es:"Gesto de ofrenda",pasos:["Junta las palmas delante del centro del pecho, dedos hacia arriba.","Deja un pequeño hueco entre las palmas, como un capullo.","Los pulgares rozan el esternón.","Si quieres, inclina un poco la cabeza, como un saludo."],trad:"Es el gesto del saludo namaste («me inclino ante ti»). Une las dos mitades del cuerpo en el centro del corazón.",cuid:"Sin contraindicaciones. Con hombros tensos, bájalo un poco."},
 {id:"shivalinga",cat:"mudras",sa:"Śiva-liṅga mudrā",es:"Gesto de Śiva",pasos:["Pon la mano izquierda a la altura del vientre, palma hacia arriba, como un cuenco.","Cierra la mano derecha en un puño suave y apóyala sobre esa palma.","Extiende el pulgar derecho hacia arriba.","Codos sueltos; respira lento unas diez veces."],trad:"El pulgar erguido evoca el liṅga, el símbolo sin forma de Śiva, y la palma abierta, la base que lo recibe: la conciencia sostenida por la energía.",cuid:"Sin contraindicaciones. Es un gesto, no un tratamiento."},
 {id:"yoni",cat:"mudras",sa:"Yoni mudrā",es:"Gesto del origen",pasos:["Junta las palmas y entrelaza los dedos medio, anular y meñique.","Une las puntas de los índices y apúntalas hacia abajo.","Une las puntas de los pulgares y apúntalas hacia arriba: entre ellos se abre un rombo.","Descansa las manos frente al bajo vientre y respira lento."],trad:"Yoni significa «origen», «fuente». En el tantra shakta es símbolo de la Diosa como fuente de todo lo que existe. Es un gesto de recogimiento.",cuid:"Es solo un gesto de las manos. Con el mismo nombre existe otra práctica, la de cerrar ojos, oídos y nariz con los dedos (ṣaṇmukhī mudrā)."},
 {id:"kali",cat:"mudras",sa:"Kālī mudrā",es:"Gesto de Kālī",pasos:["Entrelaza los dedos de ambas manos.","Extiende los dos índices juntos hacia arriba.","Cruza los pulgares.","Sostenlo frente al pecho, o con los brazos estirados sobre la cabeza durante pocas respiraciones."],trad:"Evoca la espada de Kālī, que corta lo que ya no sirve. Muchas personas lo usan como gesto de determinación.",cuid:"Con los brazos sobre la cabeza, solo unas respiraciones; evítalo así con hombros lesionados o presión alta mal controlada."},
 {id:"hakini",cat:"mudras",sa:"Hākinī mudrā",es:"Gesto de la mente",pasos:["Abre las manos frente al pecho, palmas enfrentadas.","Une la punta de cada dedo con la del mismo dedo de la otra mano.","Deja un espacio entre las palmas, como si sostuvieras una esfera.","Mira ese espacio o cierra los ojos."],trad:"Hākinī es la diosa que preside el ājñā chakra en el Ṣaṭ-cakra-nirūpaṇa (1577). Hoy se usa como gesto de concentración.",cuid:"Sin contraindicaciones."},
 {id:"abhaya",cat:"mudras",sa:"Abhaya mudrā",es:"Gesto de no temer",pasos:["Levanta la mano derecha a la altura del hombro.","Palma hacia afuera, dedos juntos hacia arriba.","Brazo relajado, codo doblado.","Si quieres, di por dentro: «no temas»."],trad:"Abhaya significa «sin miedo». Es el gesto con que el Buda, Śiva y muchas deidades tranquilizan y protegen a quien los mira.",cuid:"Sin contraindicaciones."},
 {id:"mula",cat:"bandhas",sa:"Mūla bandha",es:"Cierre de raíz",pasos:["Siéntate cómoda, con la columna larga, y respira normal.","Al exhalar, eleva con suavidad el suelo pélvico, como si recogieras el centro hacia adentro y hacia arriba.","Usa un 20 o 30 % del esfuerzo, sin apretar glúteos ni abdomen.","Suelta por completo al inhalar. Repite de cinco a diez veces."],trad:"Mūla es «raíz». En el haṭha yoga es el primero de los tres cierres: se dice que recoge la energía y la dirige hacia arriba. Su pariente moderno son los ejercicios de suelo pélvico.",cuid:"En embarazo, solo con indicación profesional. Si hay dolor pélvico o dolor en la intimidad, apretar más puede empeorarlo: consulta a una fisioterapeuta de suelo pélvico."},
 {id:"uddiyana",cat:"bandhas",sa:"Uḍḍīyāna bandha",es:"Cierre que eleva",pasos:["Con el estómago vacío, de pie, rodillas un poco dobladas y manos sobre los muslos.","Exhala todo el aire.","Sin dejar entrar aire, haz como si inhalaras abriendo el pecho: el vientre se hunde hacia arriba bajo las costillas.","Sostén solo unos segundos, sin forzar.","Suelta el vientre y después inhala con suavidad."],trad:"Uḍḍīyāna significa «volar hacia arriba»: la tradición dice que hace subir la energía por el canal central.",cuid:"No lo hagas con embarazo, menstruación, presión arterial alta, enfermedad cardíaca, hernia, úlcera o cirugía abdominal reciente. Nunca después de comer. Si te mareas, para."},
 {id:"jalandhara",cat:"bandhas",sa:"Jālandhara bandha",es:"Cierre de la garganta",pasos:["Siéntate con la columna larga y las manos en las rodillas.","Inhala con suavidad.","Alarga la nuca y baja el mentón hacia el esternón, sin aplastar la garganta.","Sostén un instante cómodo, levanta la cabeza y exhala."],trad:"Acompaña las retenciones de aire en el prāṇāyāma; la tradición dice que «sella» la energía en el tronco.",cuid:"Sin retenciones si hay presión alta, enfermedad cardíaca, glaucoma o embarazo. Con problemas cervicales, baja el mentón muy poco o no lo hagas."},
 {id:"nadi",cat:"respiracion",sa:"Nāḍī śodhana",es:"Respiración alterna",pasos:["Siéntate cómoda. Dobla el índice y el medio de la mano derecha (viṣṇu mudrā).","Cierra la fosa derecha con el pulgar e inhala por la izquierda.","Cierra la izquierda con el anular, abre la derecha y exhala por ella.","Inhala por la derecha, cierra y exhala por la izquierda: eso es una ronda.","Haz de cinco a diez rondas, lento y sin retener el aire."],trad:"Significa «limpieza de los canales». La tradición la asocia al equilibrio de iḍā (luna) y piṅgalā (sol), los dos canales que se entrelazan alrededor del central.",cuid:"Sin retenciones si hay embarazo, presión alta o problemas cardíacos. Si la nariz está tapada, respira por ambas fosas."},
 {id:"bhramari",cat:"respiracion",sa:"Bhrāmarī",es:"La abeja",pasos:["Siéntate con la espalda larga y los ojos cerrados.","Con los pulgares, cierra suavemente la entrada de los oídos (sin presionar).","Inhala por la nariz.","Exhala con un zumbido suave y largo, boca cerrada, como una abeja.","Repite de cinco a siete veces y escucha el silencio al final."],trad:"Bhramara es la abeja negra. Es una de las respiraciones del Haṭha Yoga Pradīpikā y de las más calmantes; recuerda la meditación del sonido interior del Vijñāna Bhairava.",cuid:"No presiones los oídos. Evítala con infección de oído. Si te mareas, haz zumbidos más cortos."},
 {id:"tres",cat:"respiracion",sa:"Dīrgha prāṇāyāma",es:"Respiración en tres partes",pasos:["Siéntate o acuéstate, una mano en el vientre y la otra en el pecho.","Inhala primero hacia el vientre, luego hacia las costillas y al final hacia el pecho.","Exhala al revés: pecho, costillas, vientre.","Sin forzar; la exhalación igual o algo más larga que la inhalación.","Diez respiraciones."],trad:"Es la base de casi todas las prácticas de respiración: enseña a habitar todo el espacio del tronco.",cuid:"Muy segura. Si aparece hormigueo o mareo, vuelve a respirar normal."},
 {id:"ujjayi",cat:"respiracion",sa:"Ujjāyī",es:"Respiración victoriosa",pasos:["Siéntate cómoda y respira por la nariz.","Cierra un poco el fondo de la garganta, como al empañar un espejo con la boca cerrada.","Deja que el aire haga un roce suave, como el mar a lo lejos.","Respira lento, con la exhalación un poco más larga, durante unos minutos."],trad:"Ujjāyī significa «victoriosa». En el haṭha yoga se usa para alargar la respiración y poder escucharla.",cuid:"Suave, nunca ruidosa ni forzada. Sin retener el aire si hay presión alta o embarazo."},
 {id:"nyasa",cat:"nyasa",sa:"Aṅga-nyāsa",es:"Puntos de toque",pasos:["Siéntate y respira lento tres veces.","Con las puntas de los dedos de la mano derecha, toca una a una la coronilla, la frente, la garganta, el centro del pecho, el ombligo y cada rodilla.","En cada punto, di por dentro una palabra que elijas (luz, paz, fuerza, amor…) o un mantra que conozcas.","Al final, junta las manos en añjali ante el corazón."],trad:"Nyāsa significa «depositar». En el ritual tántrico se tocan partes del cuerpo mientras se recitan mantras, para instalar lo divino en el cuerpo y hacerlo templo. Esta es una versión sencilla, sin mantras de linaje.",cuid:"Muy segura. Si tocar alguna zona trae malestar, sáltala: el cuerpo manda."},
 {id:"kara",cat:"nyasa",sa:"Kara-nyāsa",es:"Bendición de las manos",pasos:["Frota las palmas hasta sentir calor.","Con el pulgar, toca uno a uno los demás dedos de la misma mano, del índice al meñique.","Toca después el centro de cada palma con el pulgar de la otra mano.","En cada toque, una sílaba o una palabra; termina con las palmas sobre los ojos cerrados."],trad:"Kara es «mano». Antes de un ritual se consagran las manos que van a ofrecer; las tradiciones tántricas asignan una sílaba a cada dedo.",cuid:"Sin contraindicaciones."},
 {id:"mirada",cat:"pareja",sa:"Darśana en pareja",es:"Frente a frente, mirándose",pasos:["Siéntense frente a frente, vestidos y cómodos, con las rodillas casi tocándose.","Acuerden antes que cualquiera puede parar cuando quiera.","Respiren tres veces con los ojos cerrados; luego ábranlos y mírense con suavidad.","Sostengan la mirada de 2 a 5 minutos; si viene risa o incomodidad, respiren, o bajen la vista un momento.","Al terminar, cada uno dice una frase sobre lo que sintió."],trad:"La mirada mutua es una práctica moderna, inspirada libremente en el trāṭaka (mirar fijo un punto) y en el darśana, el «ver y ser visto» de la devoción india.",cuid:"Con trauma o ansiedad, empiecen con 30 segundos o mirando el pecho del otro. Es para conectar, nunca para presionar."},
 {id:"espaldas",cat:"pareja",sa:"Espalda con espalda",es:"Respirar juntos",pasos:["Siéntense espalda contra espalda, en el suelo o en cojines.","Cierren los ojos y sientan la espalda del otro.","Noten cómo su respiración se mueve contra la propia.","Sin hablar, dejen que las respiraciones se encuentren durante 3 a 5 minutos.","Sepárense despacio y cuéntense qué notaron."],trad:"Práctica moderna de sintonía. Funciona muy bien para parejas a las que la mirada les resulta demasiado intensa al principio.",cuid:"Con dolor de espalda, pongan un cojín entre ambos o háganla en dos sillas."},
 {id:"corazon",cat:"pareja",sa:"Hṛdaya · mano en el corazón",es:"Sincronizar la respiración",pasos:["Siéntense frente a frente.","Si los dos quieren, cada uno apoya la mano derecha sobre el centro del pecho del otro, sobre el esternón.","La mano izquierda cubre la mano del otro.","Respiren lento durante diez respiraciones, sintiendo la respiración del otro bajo la palma.","Bajen las manos y quédense un momento en silencio."],trad:"Práctica moderna de los talleres de pareja. Une dos ideas antiguas: el corazón como centro (anāhata) y la respiración compartida.",cuid:"El contacto es solo sobre el esternón y siempre con permiso. Si a alguno no le resulta cómodo, cada uno puede poner la mano en su propio pecho."},
 {id:"yabyum",cat:"pareja",sa:"Yab-yum · símbolo",es:"Sabiduría y compasión",pasos:["No es una postura para imitar: es una imagen del arte sagrado tibetano.","Contémplala como un diagrama: un polo de sabiduría y otro de compasión, inseparables.","Pregúntate dónde en tu vida hay claridad sin ternura, o ternura sin claridad.","Quédate con una frase: «que la claridad y el amor no se separen»."],trad:"En tibetano significa «padre-madre». Una figura representa la compasión y los medios hábiles; la otra, la sabiduría (prajñā). Su unión simboliza el despertar más allá de la dualidad. Aquí se muestra solo como símbolo abstracto.",cuid:"Es iconografía religiosa, no una práctica de pareja. En su tradición se reserva a iniciados."}
];
const TAN_BY={};TAN_P.forEach(p=>TAN_BY[p.id]=p);

/* ---------- dibujo ---------- */
function tanRng(seed){let s=2166136261;for(const c of seed)s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function tanRGBA(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
// Constructor de silueta: primitivas en unidades (suelo y=0, arriba negativo), con pila de transformaciones; luego se ajusta al lienzo.
function TanB(){const B={ops:[],st:[{ox:0,oy:0,s:1,r:0,mx:1}],bb:[1e9,1e9,-1e9,-1e9]};
  const T=()=>B.st[B.st.length-1];
  B.tp=(x,y)=>{const t=T();x*=t.mx;const c=Math.cos(t.r),s=Math.sin(t.r);return [t.ox+t.s*(x*c-y*s),t.oy+t.s*(x*s+y*c)]};
  B.ts=v=>v*T().s;
  B.push=o=>{const t=T();const [ox,oy]=B.tp(o.x||0,o.y||0);B.st.push({ox,oy,s:t.s*(o.s||1),r:t.r+(o.r||0)*t.mx,mx:t.mx*(o.mx||1)})};
  B.pop=()=>B.st.pop();
  const bb=(x,y,r)=>{B.bb[0]=Math.min(B.bb[0],x-r);B.bb[1]=Math.min(B.bb[1],y-r);B.bb[2]=Math.max(B.bb[2],x+r);B.bb[3]=Math.max(B.bb[3],y+r)};
  B.c=(x,y,r,o={})=>{const [X,Y]=B.tp(x,y),R=B.ts(r);bb(X,Y,R);B.ops.push({t:"c",X,Y,R,...o})};
  B.e=(x,y,rx,ry,rot=0,o={})=>{const [X,Y]=B.tp(x,y),t=T();bb(X,Y,Math.max(rx,ry)*t.s);B.ops.push({t:"e",X,Y,RX:rx*t.s,RY:ry*t.s,ROT:t.r+rot*t.mx,...o})};
  B.k=(x1,y1,r1,x2,y2,r2,o={})=>{const [X1,Y1]=B.tp(x1,y1),[X2,Y2]=B.tp(x2,y2),R1=B.ts(r1),R2=B.ts(r2);if(!o.nobb){bb(X1,Y1,R1);bb(X2,Y2,R2)}B.ops.push({t:"k",X1,Y1,R1,X2,Y2,R2,...o})};
  B.limb=(pts,o)=>{for(let i=0;i<pts.length-1;i++)B.k(pts[i][0],pts[i][1],pts[i][2],pts[i+1][0],pts[i+1][1],pts[i+1][2],o)};
  B.poly=(pts,o={})=>{const P=pts.map(p=>{const q=B.tp(p[0],p[1]);bb(q[0],q[1],0);return q});B.ops.push({t:"p",P,...o})};
  B.cut=(x,y,rx,ry,rot=0)=>{const [X,Y]=B.tp(x,y),t=T();B.ops.push({t:"e",X,Y,RX:rx*t.s,RY:ry*t.s,ROT:t.r+rot*t.mx,cut:true})};
  B.ring=(x,y,r,lw)=>{const [X,Y]=B.tp(x,y);bb(X,Y,B.ts(r+lw));B.ops.push({t:"ring",X,Y,R:B.ts(r),LW:B.ts(lw)})};
  return B}
function tanPath(x,op){x.beginPath();
  if(op.t==="c")x.arc(op.X,op.Y,op.R,0,7);
  else if(op.t==="e")x.ellipse(op.X,op.Y,op.RX,op.RY,op.ROT,0,7);
  else if(op.t==="k"){const a=Math.atan2(op.Y2-op.Y1,op.X2-op.X1),d=Math.hypot(op.X2-op.X1,op.Y2-op.Y1),q=Math.max(-.99,Math.min(.99,(op.R1-op.R2)/(d||1))),b=Math.acos(q);
    x.arc(op.X1,op.Y1,op.R1,a+b,a-b+2*Math.PI);x.arc(op.X2,op.Y2,op.R2,a-b,a+b);x.closePath()}
  else if(op.t==="p"){const P=op.P,n=P.length;x.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];x.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}x.closePath()}}
function tanSil(x,B,map,ink,edge){ // pinta la silueta (B ya ajustado por map)
  const ops=B.ops.map(map);let i=0;
  const uno=op=>{if(op.t==="ring"){x.globalCompositeOperation="source-over";x.strokeStyle=ink;x.lineWidth=op.LW;x.beginPath();x.arc(op.X,op.Y,op.R,0,7);x.stroke();return}
    x.globalCompositeOperation=op.cut?"destination-out":"source-over";tanPath(x,op);x.fillStyle=ink;x.fill()};
  while(i<ops.length){const op=ops[i];
    if(op.edge&&edge){let j=i;while(j<ops.length&&ops[j].edge&&ops[j].g===op.g)j++;const grp=ops.slice(i,j);
      x.globalCompositeOperation="source-over";x.strokeStyle=edge;x.lineWidth=1.6;grp.forEach(o=>{if(o.t==="ring"){x.lineWidth=o.LW+1.6;x.beginPath();x.arc(o.X,o.Y,o.R,0,7);x.stroke();x.lineWidth=1.6}else{tanPath(x,o);x.stroke()}});grp.forEach(uno);i=j}
    else{uno(op);i++}}
  x.globalCompositeOperation="source-over"}
function tanFit(B,box){const [x0,y0,x1,y1]=B.bb,w=x1-x0,h=y1-y0;const k=Math.min(box.w/w,box.h/h);
  const ox=box.x+box.w/2-(x0+w/2)*k,oy=box.floor!=null?box.floor-y1*k:box.y+box.h/2-(y0+h/2)*k;
  const P=(X,Y)=>[ox+X*k,oy+Y*k];
  const map=op=>{const o={...op};if("X" in o){[o.X,o.Y]=P(o.X,o.Y)}if("X1" in o){[o.X1,o.Y1]=P(o.X1,o.Y1);[o.X2,o.Y2]=P(o.X2,o.Y2);o.R1*=k;o.R2*=k}
    if(o.R)o.R*=k;if(o.RX){o.RX*=k;o.RY*=k}if(o.LW)o.LW*=k;if(o.P)o.P=o.P.map(p=>P(p[0],p[1]));return o};
  return {map,P:(x,y)=>P(x,y),k}}

/* ----- figuras ----- */
const TORSO_F=[[.035,-.672],[.10,-.656],[.148,-.628],[.163,-.592],[.150,-.545],[.128,-.49],[.104,-.425],[.098,-.38],[.112,-.322],[.146,-.255],[.162,-.195],[.148,-.142],[.08,-.112]];
function tanCabezaF(B){B.e(0,-.80,.066,.082);B.c(0,-.905,.04);B.k(0,-.74,.03,0,-.65,.036)}
function tanTorsoF(B){const R=TORSO_F,L=R.map(p=>[-p[0],p[1]]).reverse();B.poly(L.concat(R))}
function tanPiernasF(B,tipo){
  if(tipo==="padma"){B.e(0,-.10,.25,.075);[1,-1].forEach(s=>{B.k(s*.10,-.17,.088,s*.385,-.07,.064);B.c(s*.39,-.066,.062);B.k(s*.385,-.06,.056,-s*.12,-.13,.04)});
    [1,-1].forEach(s=>{B.e(-s*.215,-.205,.085,.036,s*.42);B.c(-s*.285,-.245,.03)});return}
  B.e(0,-.095,.25,.075);
  [1,-1].forEach(s=>{B.k(s*.10,-.17,.088,s*.355,-.072,.062);B.c(s*.36,-.064,.062)});
  if(tipo==="siddha"){B.k(.35,-.055,.056,-.02,-.075,.042);B.k(-.35,-.05,.056,.03,-.035,.042);B.e(.02,-.03,.07,.026,.05);return}
  B.k(.35,-.055,.056,-.08,-.035,.04);B.k(-.35,-.055,.056,.08,-.035,.04);B.e(-.12,-.03,.07,.027,-.12);B.e(.12,-.03,.07,.027,.12)}
function tanManoChin(B,s){ // mano pequeña sobre la rodilla con el círculo índice-pulgar (s=1 lado derecho del lienzo)
  B.e(s*.385,-.162,.034,.022,s*.5);B.ring(s*.415,-.19,.017,.008);[[.02,.010],[.035,.0],[.045,-.012]].forEach(([dy,dx],i)=>B.k(s*(.40+dx),-.155+dy*.6,.0095,s*(.455+i*.012),-.165+dy,.006))}
function tanBrazosF(B,modo,edge){const o=edge?{edge:true}:{};
  const rod=s=>{B.limb([[s*.152,-.605,.039],[s*.25,-.385,.031],[s*.358,-.20,.024]]);tanManoChin(B,s)};
  if(modo==="rodillas"){rod(1);rod(-1);return}
  if(modo==="regazo"){[1,-1].forEach(s=>B.limb([[s*.152,-.605,.039],[s*.225,-.40,.031],[s*.07,-.205,.025]]));B.e(0,-.195,.09,.032);return}
  if(modo==="anjali"){[1,-1].forEach(s=>B.limb([[s*.152,-.605,.039],[s*.215,-.44,.031],[s*.035,-.475,.026]],o));B.e(0,-.525,.032,.085,0,o);return}
  if(modo==="nadi"){rod(1);B.limb([[-.152,-.605,.039],[-.265,-.47,.031],[-.06,-.72,.025]],o);B.e(-.04,-.755,.022,.042,.2,o);return}
  if(modo==="bhramari"){[1,-1].forEach(s=>{B.limb([[s*.152,-.605,.039],[s*.32,-.665,.031],[s*.10,-.79,.025]]);B.e(s*.08,-.80,.024,.04,s*.3)});return}
  if(modo==="tres"){B.limb([[.152,-.605,.039],[.215,-.43,.031],[.03,-.32,.025]],o);B.e(.0,-.30,.06,.026,-.15,o);B.limb([[-.152,-.605,.039],[-.20,-.47,.031],[-.03,-.555,.025]],o);B.e(.0,-.555,.058,.025,.15,o);return}
  if(modo==="corazon"){rod(1);B.limb([[-.152,-.605,.039],[-.215,-.45,.031],[-.03,-.54,.025]],o);B.e(.01,-.545,.05,.024,.1,o);return}}
function tanSentadaF(B,piernas,brazos){tanPiernasF(B,piernas);tanTorsoF(B);tanCabezaF(B);tanBrazosF(B,brazos,true)}
// perfil (mira a la derecha). base: arrodillada (vajra) o con piernas cruzadas (cruz)
const TORSO_S=[[-.055,-.645],[-.078,-.555],[-.072,-.455],[-.086,-.33],[-.112,-.215],[-.10,-.13],[0,-.11],[.085,-.15],[.074,-.27],[.058,-.36],[.07,-.44],[.08,-.515],[.062,-.605],[.03,-.66]];
function tanSuperiorS(B,o={}){B.poly(TORSO_S);
  if(o.menton){B.k(.01,-.63,.035,.05,-.69,.03);B.e(.08,-.735,.066,.078,.35);B.c(.01,-.79,.04)}
  else{B.k(.012,-.64,.035,.022,-.70,.031);B.e(.035,-.772,.066,.08);B.c(-.055,-.81,.04)}}
function tanBaseS(B,tipo){
  if(tipo==="vajra"){B.e(-.06,-.10,.085,.062);B.k(-.02,-.15,.09,.30,-.075,.056);B.c(.31,-.058,.05);B.k(.31,-.045,.045,-.04,-.034,.034);B.k(-.04,-.03,.03,-.155,-.016,.017);return}
  const q=arguments[2]||{};B.e(-.04,-.075,.10,.06,0,q);B.k(-.02,-.115,.09,.33,-.08,.06,q);B.c(.335,-.07,.056,q);B.k(.33,-.06,.05,.02,-.035,.04,q);B.e(.01,-.03,.06,.025,0,q)}
function tanBrazoS(B,a,o){B.limb(a,o)}
function tanFiguraS(B,base,brazo,o={}){const up=base==="cruz"?.03:0;tanBaseS(B,base,o.bordeBase?{edge:true,g:"base"}:{});B.push({y:up});tanSuperiorS(B,o);B.pop();
  const sh=[.0,-.598+up];
  if(brazo==="muslo")tanBrazoS(B,[[sh[0],sh[1],.037],[.065,-.40+up,.03],[.22,-.175+up,.023]],{edge:true}),B.e(.25,-.155+up,.042,.018,.25,{edge:true});
  else if(brazo==="recto")tanBrazoS(B,[[sh[0],sh[1],.037],[.17,-.33+up,.03],[.31,-.135+up,.023]],{edge:true}),B.e(.325,-.12+up,.04,.018,.6,{edge:true});
  else if(brazo&&brazo.length)tanBrazoS(B,brazo,{edge:true})}
/* ----- manos (mudras), en unidades de mano: muñeca en (0,0), dedos hacia arriba, pulgar hacia +x ----- */
const DED=[{x:.20,y:-.735,L:[.35,.22,.17],w:.118},{x:.063,y:-.78,L:[.39,.25,.18],w:.124},{x:-.073,y:-.765,L:[.36,.23,.17],w:.116},{x:-.20,y:-.70,L:[.27,.18,.14],w:.1}];
function tanDedo(B,x,y,ang,L,w,curva=0,o){let a=ang*Math.PI/180,px=x,py=y,r=w/2;const pts=[[px,py,r]];
  L.forEach((l,i)=>{px+=Math.cos(a)*l;py+=Math.sin(a)*l;r*=.87;pts.push([px,py,r]);a+=curva*Math.PI/180});B.limb(pts,o);return [px,py]}
function tanPalma(B,o){B.poly([[-.25,.02],[-.27,-.35],[-.28,-.66],[-.15,-.77],[.06,-.80],[.24,-.75],[.31,-.6],[.29,-.33],[.27,-.02],[0,.06]],o)}
function tanMano(B,cfg,o){ // cfg: d=[ángulo,curva,pliegue 0..1] por dedo; t=[ángulo,curva,largo] pulgar
  tanPalma(B,o);B.e(.19,-.25,.13,.21,-.35,o);B.k(0,.0,.215,0,.12,.21,o);if(cfg.brazo!==false)B.k(0,.1,.21,0,2.4,.26,{...o,nobb:true});
  DED.forEach((d,i)=>{const c=(cfg.d&&cfg.d[i])||[-90,0,0];const f=1-(c[2]||0);if(f<=.05){B.c(d.x,d.y+.02,d.w*.6,o);return}tanDedo(B,d.x,d.y,c[0],d.L.map(l=>l*f),d.w,c[1],o)});
  const t=cfg.t||[-55,-8,1];tanDedo(B,.27,-.2,t[0],[.27*t[2],.21*t[2],.17*t[2]],.15,t[1],o)}

const TAN_ARTE={
 sukhasana:B=>tanSentadaF(B,"sukha","rodillas"),
 siddhasana:B=>tanSentadaF(B,"siddha","rodillas"),
 padmasana:B=>tanSentadaF(B,"padma","rodillas"),
 vajrasana:B=>tanFiguraS(B,"vajra","muslo"),
 silla:B=>{B.push({x:0,y:-.32});tanSuperiorS(B);B.pop();B.k(-.02,-.47,.09,.30,-.455,.058);B.c(.305,-.45,.052);B.k(.305,-.43,.048,.31,-.04,.036);B.k(.30,-.03,.03,.43,-.016,.017);
   B.limb([[0,-.918,.037],[.07,-.72,.03],[.22,-.50,.023]],{edge:true});B.e(.25,-.485,.042,.018,.2,{edge:true})},
 mula:B=>tanSentadaF(B,"siddha","rodillas"),
 uddiyana:B=>{B.k(0,-.50,.09,.12,-.28,.062);B.c(.12,-.28,.056);B.k(.12,-.27,.054,.03,-.035,.04);B.k(.02,-.03,.032,.15,-.016,.018);
   B.push({x:-.01,y:-.39,r:.62});tanSuperiorS(B);B.cut(.115,-.31,.042,.085);B.pop();
   B.push({x:-.01,y:-.39,r:.62});const s=B.tp(0,-.60);B.pop();B.limb([[s[0],s[1],.037],[.135,-.55,.031],[.13,-.40,.024]],{edge:true});B.e(.135,-.375,.026,.044,0,{edge:true})},
 jalandhara:B=>tanFiguraS(B,"cruz","recto",{menton:true}),
 nadi:B=>tanSentadaF(B,"sukha","nadi"),
 bhramari:B=>tanSentadaF(B,"sukha","bhramari"),
 tres:B=>tanSentadaF(B,"sukha","tres"),
 ujjayi:B=>tanFiguraS(B,"vajra","muslo"),
 nyasa:B=>tanSentadaF(B,"sukha","corazon"),
 mirada:B=>{B.push({x:-.40});tanFiguraS(B,"cruz","muslo");B.pop();B.push({x:.40,mx:-1});tanFiguraS(B,"cruz","muslo");B.pop()},
 espaldas:B=>{B.push({x:-.088,mx:-1});tanFiguraS(B,"cruz","muslo");B.pop();B.push({x:.088});tanFiguraS(B,"cruz","muslo");B.pop()},
 corazon:B=>{B.push({x:-.27});tanFiguraS(B,"cruz",[[0,-.568,.037],[.13,-.53,.03],[.235,-.525,.024]]);B.e(.255,-.522,.04,.02,0,{edge:true});B.pop();
   B.push({x:.27,mx:-1});tanFiguraS(B,"cruz",[[0,-.568,.037],[.12,-.47,.03],[.235,-.485,.024]],{bordeBase:true});B.e(.255,-.487,.04,.02,0,{edge:true});B.pop()},
 // manos
 jnana:B=>{tanMano(B,{d:[[-62,58,.5],[-86,-2,0],[-97,0,0],[-108,2,0]],t:[-62,-8,.92]});B.ring(.50,-.80,.085,.075)},
 abhaya:B=>{tanMano(B,{d:[[-84,0,0],[-89,0,0],[-94,0,0],[-99,0,0]],t:[-58,-6,1]})},
 kara:B=>{tanMano(B,{d:[[-72,0,0],[-86,0,0],[-100,0,0],[-114,0,0]],t:[-22,-8,1]})},
 dhyana:B=>{B.k(.6,.04,.2,1.5,1.6,.26,{nobb:true});B.push({x:.56,y:.04,r:-1.5708});tanMano(B,{brazo:false,d:[[-90,0,0],[-90,0,0],[-90,0,0],[-90,0,0]],t:[-8,-36,1.05]});B.pop();
   B.k(-.6,-.04,.2,-1.5,1.6,.26,{nobb:true,edge:true,g:2});B.push({x:-.56,y:-.04,r:1.5708,mx:-1});tanMano(B,{brazo:false,d:[[-90,0,0],[-90,0,0],[-90,0,0],[-90,0,0]],t:[-8,-36,1.05]},{edge:true,g:2});B.pop()},
 anjali:B=>{[1,-1].forEach(s=>{B.push({x:s*.21,y:.25,r:-s*.06,mx:-s});tanMano(B,{d:[[-88,0,0],[-90,0,0],[-92,0,0],[-94,0,0]],t:[-80,-4,.95]},{edge:true,g:s});B.pop()})},
 shivalinga:B=>{B.k(-.6,.1,.2,-1.5,1.7,.26,{nobb:true});B.push({x:-.55,y:.10,r:1.5708,mx:-1});tanMano(B,{brazo:false,d:[[-90,-10,0],[-90,-10,0],[-90,-10,0],[-90,-10,0]],t:[-160,0,.01]});B.pop();
   B.push({x:.08,y:.02,s:.95});B.e(0,-.38,.33,.26,0,{edge:true,g:3});[0,1,2,3].forEach(i=>B.c(-.21+i*.135,-.60,.085,{edge:true,g:3}));B.k(0,.0,.22,.25,2.4,.26,{edge:true,g:3,nobb:true});
   B.limb([[.27,-.42,.085],[.28,-.72,.075],[.27,-.98,.06]],{edge:true,g:3});B.pop()},
 yoni:B=>{[1,-1].forEach(s=>{B.push({x:s*.42,y:-.15,mx:s});
     B.e(.0,0,.2,.27,0);B.k(.05,.15,.14,.75,2.4,.2,{nobb:true});
     B.limb([[-.08,.12,.05],[-.25,.36,.043],[-.40,.56,.036]]);
     B.limb([[-.06,-.15,.052],[-.24,-.40,.045],[-.40,-.60,.038]]);
     [0,1,2].forEach(i=>B.c(.17,-.12+i*.11,.06));B.pop()})},
 kali:B=>{B.e(0,-.05,.32,.24);[1,-1].forEach(s=>{B.k(s*.2,.1,.17,s*.8,2.4,.22,{nobb:true});[0,1,2].forEach(i=>B.c(s*(.09+i*.085),-.27+i*.02,.058))});
   B.limb([[-.03,-.25,.055],[-.03,-.70,.046],[-.03,-1.05,.036]],{edge:true});B.limb([[.03,-.25,.055],[.03,-.70,.046],[.03,-1.05,.036]],{edge:true});
   B.k(.24,-.02,.055,-.06,-.15,.045,{edge:true});B.k(-.24,.02,.055,.08,-.10,.045,{edge:true})},
 hakini:B=>{[1,-1].forEach(s=>{B.push({x:s*.93,y:.10,r:-s*.45,mx:-s});tanMano(B,{d:[[-76,7,0],[-84,7,0],[-92,7,0],[-100,7,0]],t:[-18,-6,1.05]},{edge:true,g:s});B.pop()})},
 yabyum:null
};
const TAN_MANOS={jnana:1,abhaya:1,kara:1,dhyana:1,anjali:1,shivalinga:1,yoni:1,kali:1,hakini:1};

// fondo: halo, estrellas, loto de líneas, suelo con raíces de luz (lenguaje de las pantallas de chakras)
function tanFondo(x,w,h,acc,id,suelo){const R=tanRng(id);
  x.fillStyle="#06050c";x.fillRect(0,0,w,h);
  let g=x.createRadialGradient(w/2,h*.44,0,w/2,h*.44,w*.62);g.addColorStop(0,tanRGBA(acc,.42));g.addColorStop(.35,tanRGBA(acc,.16));g.addColorStop(1,"rgba(6,5,12,0)");x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<Math.round(w*h/2600);i++){const sx=R()*w,sy=R()*h*(suelo?.7:1),r=R()<.08?1.3:.55;x.fillStyle=`rgba(255,250,240,${.25+R()*.55})`;x.beginPath();x.arc(sx,sy,r*w/360,0,7);x.fill()}
  for(let i=0;i<3;i++){const sx=w*(.1+R()*.8),sy=h*(.06+R()*.42),L=w*(.012+R()*.012);x.strokeStyle="rgba(255,250,235,.8)";x.lineWidth=w/700;x.beginPath();x.moveTo(sx-L,sy);x.lineTo(sx+L,sy);x.moveTo(sx,sy-L);x.lineTo(sx,sy+L);x.stroke()}
  tanLoto(x,w/2,h*(suelo?.43:.47),w*.43,acc);
  if(suelo)tanSuelo(x,w,h,acc,R)}
function tanLoto(x,cx,cy,Rr,acc){x.save();x.lineCap="round";x.shadowColor=acc;x.shadowBlur=Rr*.06;
  const ring=(n,r0,r1,wd,al,off)=>{x.strokeStyle=tanRGBA(acc,al);x.lineWidth=Math.max(.8,Rr/160);for(let i=0;i<n;i++){const a=-Math.PI/2+(i+off)*2*Math.PI/n,da=Math.PI/n*wd;
    const p=(ang,r)=>[cx+Math.cos(ang)*r,cy+Math.sin(ang)*r];const [ax,ay]=p(a-da,r0),[bx,by]=p(a+da,r0),[tx,ty]=p(a,r1),[c1x,c1y]=p(a-da*1.15,r0+(r1-r0)*.55),[c2x,c2y]=p(a+da*1.15,r0+(r1-r0)*.55);
    x.beginPath();x.moveTo(ax,ay);x.quadraticCurveTo(c1x,c1y,tx,ty);x.quadraticCurveTo(c2x,c2y,bx,by);x.stroke();
    const [vx,vy]=p(a,r0+(r1-r0)*.18),[wx,wy]=p(a,r0+(r1-r0)*.72);x.globalAlpha=.55;x.beginPath();x.moveTo(vx,vy);x.lineTo(wx,wy);x.stroke();x.globalAlpha=1}};
  ring(12,Rr*.62,Rr,.92,.5,0);ring(12,Rr*.55,Rr*.84,.8,.42,.5);ring(16,Rr*.47,Rr*.62,.85,.35,0);
  x.strokeStyle=tanRGBA(acc,.45);x.lineWidth=Math.max(.8,Rr/130);[.47,.43,.30].forEach(f=>{x.beginPath();x.arc(cx,cy,Rr*f,0,7);x.stroke()});
  x.fillStyle=tanRGBA(acc,.7);for(let i=0;i<24;i++){const a=i/24*2*Math.PI;x.beginPath();x.arc(cx+Math.cos(a)*Rr*.385,cy+Math.sin(a)*Rr*.385,Rr/150,0,7);x.fill()}
  const g=x.createRadialGradient(cx,cy,0,cx,cy,Rr*.42);g.addColorStop(0,"rgba(255,250,240,.38)");g.addColorStop(.5,tanRGBA(acc,.16));g.addColorStop(1,"rgba(0,0,0,0)");x.shadowBlur=0;x.fillStyle=g;x.beginPath();x.arc(cx,cy,Rr*.42,0,7);x.fill();x.restore()}
function tanSuelo(x,w,h,acc,R){const y0=h*.78;x.save();x.lineCap="round";x.shadowColor=acc;x.shadowBlur=w*.02;
  const g=x.createLinearGradient(0,y0-h*.04,0,h);g.addColorStop(0,"rgba(6,5,12,0)");g.addColorStop(.25,tanRGBA(acc,.10));g.addColorStop(1,"rgba(6,5,12,.2)");x.fillStyle=g;x.fillRect(0,y0-h*.04,w,h);
  for(let i=0;i<7;i++){const t=i/6,y=y0+(h-y0)*(t*t*.95+.02);x.strokeStyle=tanRGBA(acc,.22+.3*(1-t));x.lineWidth=Math.max(.7,w/420*(1+t));x.beginPath();
    for(let k=0;k<=24;k++){const xx=k/24*w,yy=y+Math.sin(k*.9+i*1.7+R()*.4)*h*.006*(1+t*2);k?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}
  x.strokeStyle=tanRGBA(acc,.75);for(let i=0;i<9;i++){const dir=(i-4)/4;let px=w/2+dir*w*.05,py=y0+h*.01;x.lineWidth=Math.max(.9,w/300*(1-Math.abs(dir)*.4));x.beginPath();x.moveTo(px,py);
    for(let k=0;k<6;k++){px+=dir*w*(.05+R()*.04)+(R()-.5)*w*.03;py+=(h-y0)*(.14+R()*.06);x.lineTo(px,py)}x.stroke()}
  x.restore()}
function tanPunto(x,X,Y,r,col,fuerte=1){const g=x.createRadialGradient(X,Y,0,X,Y,r*4);g.addColorStop(0,`rgba(255,255,255,${.95*fuerte})`);g.addColorStop(.18,tanRGBA(col,.9*fuerte));g.addColorStop(.5,tanRGBA(col,.25*fuerte));g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;x.beginPath();x.arc(X,Y,r*4,0,7);x.fill();x.strokeStyle=tanRGBA(col,.55*fuerte);x.lineWidth=Math.max(.7,r*.18);x.beginPath();x.arc(X,Y,r*2.1,0,7);x.stroke()}
function tanCurva(x,pts,col,lw,al=1){x.save();x.strokeStyle=tanRGBA(col,al);x.lineWidth=lw;x.lineCap="round";x.shadowColor=col;x.shadowBlur=lw*6;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];x.quadraticCurveTo(pts[i][0],pts[i][1],m[0],m[1])}const l=pts[pts.length-1];x.lineTo(l[0],l[1]);x.stroke();x.restore()}
// detalles de luz sobre la figura (u = función unidades→px)
const TAN_LUZ={
 mula:(x,u,s,a)=>{const [X,Y]=u(0,-.135);tanPunto(x,X,Y,s*.014,a);[0,1].forEach(i=>tanCurva(x,[[X-s*.02,Y-s*(.035+i*.03)],[X,Y-s*(.05+i*.03)],[X+s*.02,Y-s*(.035+i*.03)]],"#fff3d6",s*.004,.7))},
 siddhasana:(x,u,s,a)=>{const [X,Y]=u(0,-.13);tanPunto(x,X,Y,s*.008,a,.6)},
 uddiyana:(x,u,s,a)=>{const [X,Y]=u(.17,-.66);tanPunto(x,X,Y,s*.013,a)},
 jalandhara:(x,u,s,a)=>{const [X,Y]=u(.045,-.665);tanPunto(x,X,Y,s*.012,a)},
 ujjayi:(x,u,s,a)=>{const [X,Y]=u(.03,-.665);tanPunto(x,X,Y,s*.011,a);for(let i=0;i<3;i++){const p=[];for(let k=0;k<=10;k++)p.push(u(.12+k*.035,-.70+Math.sin(k*1.1+i)*.012+i*.03));tanCurva(x,p,a,s*.003,.55-i*.12)}},
 nadi:(x,u,s,a)=>{const top=-.76,bot=-.15;[["#b9c6ff",1],["#ffd27a",-1]].forEach(([c,sg])=>{const p=[];for(let k=0;k<=24;k++){const t=k/24,y=bot+(top-bot)*t;p.push(u(sg*Math.sin(t*Math.PI*3)*.045*(1-t*.5),y))}tanCurva(x,p,c,s*.004,.85)});
   const p=[];for(let k=0;k<=12;k++)p.push(u(0,-.15-k*.05));tanCurva(x,p,"#ffffff",s*.002,.5);[-.15,-.32,-.53,-.66].forEach(y=>{const [X,Y]=u(0,y);tanPunto(x,X,Y,s*.006,a,.8)})},
 bhramari:(x,u,s,a)=>{const [X,Y]=u(0,-.80);x.save();x.shadowColor=a;x.shadowBlur=s*.02;[1,2,3].forEach(i=>{x.strokeStyle=tanRGBA(a,.6-i*.13);x.lineWidth=s*.004;[0,Math.PI].forEach(o=>{x.beginPath();x.arc(X,Y,s*(.14+i*.045),o-.55,o+.55);x.stroke()})});x.restore()},
 tres:(x,u,s,a)=>{[[-.30,.95],[-.43,.75],[-.555,.6]].forEach(([y,f])=>{const [X,Y]=u(0,y);x.save();x.strokeStyle=tanRGBA(a,.55*f);x.lineWidth=s*.004;x.shadowColor=a;x.shadowBlur=s*.02;x.beginPath();x.ellipse(X,Y,s*.13,s*.03,0,0,7);x.stroke();x.restore()})},
 nyasa:(x,u,s,a)=>{[[0,-.905],[0,-.83],[0,-.67],[0,-.54],[0,-.36],[.36,-.07],[-.36,-.07]].forEach(([px,py])=>{const [X,Y]=u(px,py);tanPunto(x,X,Y,s*.009,a)})},
 kara:(x,u,s,a,B)=>{B.pts.forEach(([X,Y])=>tanPunto(x,X,Y,s*.009,a))},
 mirada:(x,u,s,a)=>{const A=u(-.31,-.745),C=u(.31,-.745);x.save();const g=x.createLinearGradient(A[0],0,C[0],0);g.addColorStop(0,tanRGBA(a,.0));g.addColorStop(.5,tanRGBA("#ffffff",.85));g.addColorStop(1,tanRGBA(a,.0));
   x.strokeStyle=g;x.lineWidth=s*.006;x.shadowColor=a;x.shadowBlur=s*.02;x.beginPath();x.moveTo(A[0],A[1]);x.quadraticCurveTo((A[0]+C[0])/2,A[1]-s*.02,C[0],C[1]);x.stroke();x.restore();
   [-.36,.36].forEach(px=>{const [X,Y]=u(px,-.52);tanPunto(x,X,Y,s*.008,a,.7)})},
 espaldas:(x,u,s,a)=>{const p=[];for(let k=0;k<=10;k++)p.push(u(0,-.16-k*.05));tanCurva(x,p,"#ffffff",s*.004,.8);[-.25,-.45].forEach(y=>{const [X,Y]=u(0,y);tanPunto(x,X,Y,s*.008,a,.7)})},
 corazon:(x,u,s,a)=>{[[-.215,-.52],[.215,-.50]].forEach(([px,py])=>{const [X,Y]=u(px,py);tanPunto(x,X,Y,s*.012,a)})},
 jnana:(x,u,s,a,B)=>{const [X,Y]=B.u2(.50,-.80);tanPunto(x,X,Y,s*.008,a,.8)},
 anjali:(x,u,s,a,B)=>{const [X1,Y1]=B.u2(0,-.55),[X2,Y2]=B.u2(0,-1.4);tanCurva(x,[[X1,Y1],[X2,Y2]],"#ffffff",s*.003,.7)},
 hakini:(x,u,s,a,B)=>{const [X,Y]=B.u2(0,-.70);tanPunto(x,X,Y,s*.016,a,.8)},
 kali:(x,u,s,a,B)=>{const [X,Y]=B.u2(0,-1.1);tanPunto(x,X,Y,s*.01,a)},
 yoni:(x,u,s,a,B)=>{const [X,Y]=B.u2(0,-.13);tanPunto(x,X,Y,s*.012,a,.85)},
 shivalinga:(x,u,s,a,B)=>{const [X,Y]=B.u2(.337,-.91);tanPunto(x,X,Y,s*.01,a)},
 abhaya:(x,u,s,a,B)=>{const [X,Y]=B.u2(.02,-.42);tanPunto(x,X,Y,s*.012,a,.8)}
};
function tanYabyum(x,w,h,a){const cx=w/2,cy=h*.47,r=w*.17;x.save();x.lineCap="round";
  const ln=(c,al,lw)=>{x.strokeStyle=tanRGBA(c,al);x.lineWidth=lw;x.shadowColor=c;x.shadowBlur=lw*7};
  // trono de loto
  ln(a,.8,w/260);for(let i=-3;i<=3;i++){const px=cx+i*w*.06,top=h*.75-Math.cos(i/3*1.2)*h*.035;x.beginPath();x.moveTo(px-w*.035,h*.78);x.quadraticCurveTo(px-w*.03,top+h*.01,px,top);x.quadraticCurveTo(px+w*.03,top+h*.01,px+w*.035,h*.78);x.stroke()}
  x.beginPath();x.moveTo(cx-w*.26,h*.785);x.lineTo(cx+w*.26,h*.785);x.stroke();
  // dos círculos que se cruzan (sabiduría lavanda, compasión oro) y la llama-bindu en el centro
  ln("#b9a7f0",.95,w/180);x.beginPath();x.arc(cx-r*.5,cy,r,0,7);x.stroke();
  ln("#e3c27a",.95,w/180);x.beginPath();x.arc(cx+r*.5,cy,r,0,7);x.stroke();
  x.shadowBlur=0;const g=x.createRadialGradient(cx,cy,0,cx,cy,r*.9);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.4,tanRGBA(a,.25));g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*.9,0,7);x.fill();
  ln("#fff3dc",.95,w/220);x.beginPath();x.moveTo(cx,cy-r*.62);x.quadraticCurveTo(cx+r*.3,cy-r*.05,cx,cy+r*.32);x.quadraticCurveTo(cx-r*.3,cy-r*.05,cx,cy-r*.62);x.stroke();
  tanPunto(x,cx,cy+r*.08,w*.012,"#ffffff");
  x.font=`italic ${Math.round(w*.042)}px IAHDisplay, Georgia, serif`;x.textAlign="center";x.shadowBlur=w*.02;x.shadowColor="#000";
  x.fillStyle="rgba(206,196,245,.95)";x.fillText("sabiduría",cx-r*1.05,cy+r*1.42);x.fillStyle="rgba(240,214,150,.95)";x.fillText("compasión",cx+r*1.05,cy+r*1.42);x.restore()}

// Ilustraciones de Runway: escenas/posturas/<id>.jpg (1080) y escenas/posturas/t/<id>.jpg (600), generadas con
// qa/work/tan/posturas_pipeline.py. Si falta el archivo, se dibuja la versión en canvas (tanDibujarCanvas).
const TAN_IMG={};
function tanImg(url){let o=TAN_IMG[url];if(o)return o;o=TAN_IMG[url]={st:0,cb:[],im:new Image()};o.im.decoding="async";
  o.im.onload=()=>{o.st=1;o.cb.splice(0).forEach(f=>f())};o.im.onerror=()=>{o.st=-1;o.cb.splice(0).forEach(f=>f())};o.im.src=url;return o}
function tanDibujar(cv,id,css){const p=TAN_BY[id];if(!p)return;const d=Math.min(2,devicePixelRatio||1);const k=id+":"+css;if(cv._k===k)return;
  const url="escenas/posturas/"+(css*d<=620?"t/":"")+id+".jpg",o=tanImg(url);cv._k=k;
  const pinta=()=>{if(cv._k!==k)return;if(o.st===1){cv.width=Math.round(css*d);cv.height=Math.round(css*d);const x=cv.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(o.im,0,0,cv.width,cv.height);cv.classList.add("tan-foto")}
    else{cv._k=null;cv.classList.remove("tan-foto");tanDibujarCanvas(cv,id,css)}};
  if(o.st)pinta();else o.cb.push(pinta)}
function tanDibujarCanvas(cv,id,css){const p=TAN_BY[id];if(!p)return;const d=Math.min(2,devicePixelRatio||1);const w=css,h=css;
  if(cv._k===id+":"+w)return;cv._k=id+":"+w;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const x=cv.getContext("2d");x.setTransform(d,0,0,d,0,0);
  const acc=TAN_ACC[p.cat],manos=!!TAN_MANOS[id];tanFondo(x,w,h,acc,id,!manos&&id!=="yabyum");
  if(id==="yabyum"){tanYabyum(x,w,h,acc);return}
  const B=TanB();TAN_ARTE[id](B);
  const pareja=p.cat==="pareja",box=manos?{x:w*.16,y:h*.12,w:w*.68,h:h*.74}:{x:w*(pareja?.05:.1),w:w*(pareja?.9:.8),h:h*(pareja?.6:.7),floor:h*.785};
  const F=tanFit(B,box);
  if(id==="silla"){const P=F.P,L=(pts,al)=>{x.save();x.strokeStyle=tanRGBA(acc,al);x.lineWidth=Math.max(1.2,w/170);x.lineCap="round";x.lineJoin="round";x.shadowColor=acc;x.shadowBlur=w*.03;x.beginPath();pts.forEach((q,i)=>{const [X,Y]=P(q[0],q[1]);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke();x.restore()};
    L([[-.20,-.95],[-.17,-.40],[.28,-.40],[.28,0]],.9);L([[-.17,-.40],[-.17,0]],.9);L([[-.19,-.70],[-.12,-.70]],.5);L([[-.10,-.34],[.24,-.34]],.35)}
  // silueta en un lienzo aparte, con borde interior sutil donde un brazo o una mano cruzan el cuerpo
  const S=document.createElement("canvas");S.width=cv.width;S.height=cv.height;const sx=S.getContext("2d");sx.setTransform(d,0,0,d,0,0);
  const g=sx.createLinearGradient(0,h*.15,0,h*.85);g.addColorStop(0,"#0b0915");g.addColorStop(1,"#040309");tanSil(sx,B,F.map,g,tanRGBA(acc,.42));
  const Rm=document.createElement("canvas");Rm.width=cv.width;Rm.height=cv.height;const rx=Rm.getContext("2d");rx.drawImage(S,0,0);rx.globalCompositeOperation="source-in";rx.fillStyle=tanRGBA(acc,1);rx.fillRect(0,0,Rm.width,Rm.height);
  x.save();x.setTransform(1,0,0,1,0,0);
  x.shadowColor=tanRGBA(acc,.95);x.shadowBlur=26*d*w/360;x.drawImage(Rm,0,0);x.shadowBlur=10*d*w/360;x.shadowColor="rgba(255,248,230,.6)";x.drawImage(Rm,0,0);x.shadowBlur=0;
  // borde de luz: el contorno teñido asoma arriba y a los lados
  x.globalAlpha=.85;const o=Math.max(1,1.3*d*w/360);x.drawImage(Rm,0,-o);x.drawImage(Rm,o*.8,0);x.drawImage(Rm,-o*.8,0);x.globalAlpha=1;
  x.drawImage(S,0,0);x.restore();
  const L=TAN_LUZ[id];if(L){const s=F.k,u=(ux,uy)=>F.P(ux,uy);const B2={u2:u,pts:B.ops.filter(o=>o.tip).map(o=>F.P(o.X2,o.Y2))};
    try{L(x,u,s,acc,B2)}catch(e){console.warn(e)}}}
// índice-pulgar de jñāna: marca la punta del pulgar para la luz
// puntas de luz: en jñāna, la punta del pulgar (donde se encuentra con el índice); en kara-nyāsa, las cinco yemas.
// En tanMano los "k" van: antebrazo, 4 dedos × 3 falanges, pulgar × 3.
(function(){const marca=(id,idx)=>{const prev=TAN_ARTE[id];TAN_ARTE[id]=B=>{prev(B);const t=B.ops.filter(o=>o.t==="k");idx.forEach(i=>{if(t[i])t[i].tip=true})}};
  marca("kara",[4,7,10,13,16])})();

/* ---------- interfaz ---------- */
const TAN_CSS=`
#posturas{--acc:#e3c27a;--acc2:#f0a37a}
#posturas .tan-aura{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(70% 45% at 50% -8%,rgba(227,194,122,.16),transparent 70%),radial-gradient(60% 40% at 100% 90%,rgba(240,163,122,.13),transparent 70%),radial-gradient(50% 40% at 0% 55%,rgba(120,70,140,.12),transparent 70%)}
.tan-intro{color:#cfc6e6;font-size:14.5px;line-height:1.55;margin:8px 0 14px;max-width:640px}
.tan-fil{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 10px;margin:0 -2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.tan-fil::-webkit-scrollbar{display:none}
.tan-fil .chip{flex:none;min-height:36px;padding:7px 15px;font-size:13.5px;background:rgba(14,11,31,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.tan-fil .chip.on{background:linear-gradient(120deg,rgba(227,194,122,.30),rgba(240,163,122,.20));border-color:rgba(227,194,122,.75);color:#fff}
.tan-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:4px}
@media(min-width:720px){.tan-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}
.tan-card{position:relative;border-radius:20px;border:1px solid rgba(227,194,122,.16);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.012));padding:7px 7px 12px;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:transform .35s,border-color .35s,box-shadow .35s;overflow:hidden}
.tan-card:hover,.tan-card:focus-visible{border-color:color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 14px 36px -14px var(--c);transform:translateY(-2px);outline:none}
.tan-card canvas{width:100%;aspect-ratio:1/1;display:block;border-radius:14px;background:#06050c}
.tan-card b{display:block;font-family:IAHDisplay,serif;font-size:19px;font-weight:600;color:#fff;margin:8px 4px 0;line-height:1.1}
.tan-card small{display:block;color:#a59fbd;font-size:12.5px;line-height:1.3;margin:3px 4px 0}
.tan-card i{display:block;margin:9px 4px -4px;font-style:normal;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--c);opacity:.9}
.tan-nota{margin:18px 0 6px;font-size:12.5px;line-height:1.5;color:#8f88aa;max-width:640px}
.tan-det{position:fixed;inset:0;z-index:31;background:radial-gradient(80% 50% at 50% 0%,color-mix(in srgb,var(--c) 14%,#05040b),#05040b 70%);overflow-y:auto;display:none;overscroll-behavior:contain}
.tan-det.on{display:block;animation:tanIn .45s ease}
@keyframes tanIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.tan-dw{max-width:980px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))}
.tan-dt{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.tan-dt span{flex:1;font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--c)}
.tan-dg{display:grid;gap:18px}
@media(min-width:820px){.tan-dg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start;gap:28px}.tan-art{position:sticky;top:12px}}
.tan-art{position:relative;border-radius:24px;overflow:hidden;border:1px solid color-mix(in srgb,var(--c) 30%,transparent);box-shadow:0 30px 80px -30px var(--c)}
.tan-art canvas{width:100%;aspect-ratio:1/1;display:block;animation:tanRes 7s ease-in-out infinite alternate}
@keyframes tanRes{from{filter:brightness(.94) saturate(.95)}to{filter:brightness(1.1) saturate(1.08)}}
@media(prefers-reduced-motion:reduce){.tan-art canvas{animation:none}.tan-det.on{animation:none}}
.tan-tx h2{font-family:IAHDisplay,serif;font-weight:600;font-size:34px;line-height:1.05;color:#fff;margin:2px 0 4px;text-shadow:0 0 26px color-mix(in srgb,var(--c) 55%,transparent)}
.tan-tx .es{font-family:IAHDisplay,serif;font-style:italic;font-size:21px;color:var(--c);margin-bottom:14px}
.tan-tx h4{font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:#a59fbd;margin:18px 0 8px;font-weight:600}
.tan-tx ol{margin:0;padding:0;list-style:none;counter-reset:p}
.tan-tx ol li{counter-increment:p;position:relative;padding:0 0 10px 38px;color:#ece7fb;font-size:15.5px;line-height:1.5}
.tan-tx ol li::before{content:counter(p);position:absolute;left:0;top:-1px;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;color:#0b0915;background:var(--c);box-shadow:0 0 14px color-mix(in srgb,var(--c) 70%,transparent)}
.tan-tx p{color:#d9d3ec;font-size:15px;line-height:1.55;margin:0}
.tan-cu{margin-top:16px;border-radius:16px;padding:12px 14px;border:1px solid rgba(240,163,122,.35);background:linear-gradient(120deg,rgba(240,163,122,.10),rgba(14,11,31,.4))}
.tan-cu h4{margin:0 0 6px;color:#f3b48f}
.tan-acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.tan-acts .enter{margin-top:0;padding:10px 20px}
.tan-nav{display:flex;gap:8px}
.tan-rb{width:40px;height:40px;border-radius:50%;border:1px solid color-mix(in srgb,var(--c) 45%,transparent);background:rgba(14,11,31,.55);color:var(--c);font-size:18px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}
.tan-chk{margin-left:8px}

/* UNIF · capas vivas de Posturas (solo transform/opacity; se pausan fuera de pantalla y con «reduced motion») */
.tan-fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit}
.tan-fx i{position:absolute;display:block;will-change:transform,opacity}
.tan-fx .tf-halo{left:50%;top:41%;width:104%;aspect-ratio:1;margin:-52% 0 0 -52%;background:radial-gradient(circle,transparent 0 12%,rgba(255,190,110,.20) 30%,rgba(240,150,80,.10) 48%,transparent 70%);opacity:.38;animation:tfRes 8s ease-in-out infinite}
.tan-fx .tf-man{left:50%;top:41%;width:90%;aspect-ratio:1;margin:-45% 0 0 -45%;background:url(escenas/luz/mantras/geo/flor_loto_anillo_a_768.webp) center/contain no-repeat;opacity:.30;animation:tfGiro 140s linear infinite}
.tan-fx .tf-ck{left:var(--x);top:var(--y);width:26%;aspect-ratio:1;margin:-13% 0 0 -13%;border-radius:50%;
 background:radial-gradient(circle,#fff 0 4%,color-mix(in srgb,var(--k) 85%,#fff) 9%,color-mix(in srgb,var(--k) 55%,transparent) 22%,transparent 62%);animation:tfLate 2.6s ease-in-out infinite}
.tan-fx .tf-ck::after{content:"";position:absolute;inset:30%;border-radius:50%;border:2px solid color-mix(in srgb,var(--k) 70%,#fff);animation:tfOnda 2.6s ease-out infinite}
.tan-fx .tf-s{left:var(--x);top:var(--y);width:var(--z,26px);height:var(--z,26px);margin:calc(var(--z,26px)/-2) 0 0 calc(var(--z,26px)/-2);
 background:url(escenas/luz/comun/destellos_atlas_a_1024x128.webp) calc(var(--cel)*100%/7) 0/800% 100% no-repeat;opacity:0;animation:tfTw var(--d,6s) ease-in-out var(--w,0s) infinite}
.tan-fx .tf-m{left:var(--x);bottom:6%;width:14px;height:14px;margin-left:-7px;background:url(escenas/luz/comun/floracion_a_64.webp) center/contain no-repeat;opacity:0;animation:tfSube var(--d,11s) linear var(--w,0s) infinite}
@keyframes tfRes{0%,100%{transform:scale(.9);opacity:.28}50%{transform:scale(1.08);opacity:.62}}
@keyframes tfGiro{to{transform:rotate(360deg)}}
@keyframes tfLate{0%,100%{transform:scale(.82);opacity:.75}45%{transform:scale(1.12);opacity:1}}
@keyframes tfOnda{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}
@keyframes tfTw{0%,100%{opacity:0;transform:scale(.6) rotate(0)}50%{opacity:.95;transform:scale(1) rotate(25deg)}}
@keyframes tfSube{0%{opacity:0;transform:translateY(0)}12%{opacity:.85}80%{opacity:.5}100%{opacity:0;transform:translate(var(--dx,0px),-62vmin)}}
.tan-det:not(.on) .tan-fx i,.tan-fx.dorm i{animation-play-state:paused}
.tan-ckt{display:inline-flex;align-items:center;gap:8px;margin:-6px 0 6px;font-size:13px;color:#eadfc8;letter-spacing:.02em}
.tan-ckt b{width:12px;height:12px;border-radius:50%;background:var(--k);box-shadow:0 0 12px var(--k),0 0 3px #fff inset;animation:tfLate 2.6s ease-in-out infinite}
/* tarjetas: un destello que titila y el arte que respira, solo en las visibles */
.tan-card::after{content:"";position:absolute;top:12px;right:12px;width:26px;height:26px;background:url(escenas/luz/comun/destellos_atlas_a_1024x128.webp) calc(var(--cel,0)*100%/7) 0/800% 100% no-repeat;opacity:0;pointer-events:none}
.tan-card.vis::after{animation:tfTw var(--tw,7s) ease-in-out var(--twd,0s) infinite}
@media(max-width:767px){.tan-fx .tf-m:nth-of-type(n+4),.tan-fx .tf-s:nth-of-type(n+5){display:none}.tan-art canvas{animation:none}}
@media(prefers-reduced-motion:reduce){.tan-fx i,.tan-card.vis::after,.tan-ckt b{animation:none!important}.tan-fx .tf-s{opacity:.6}.tan-fx .tf-m{display:none}.tan-fx .tf-halo{opacity:.45}}
`;
const TAN={f:"todas",i:null,listo:false};
function tanCrear(){if($("#posturas"))return;const st=document.createElement("style");st.id="tanCSS";st.textContent=TAN_CSS;document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend",`
<section class="agenda" id="posturas" aria-label="Posturas"><div class="tan-aura"></div>
 <div class="ag-wrap">
  <div class="ag-top"><h3>Posturas</h3><button class="iconbtn" id="tanClose" aria-label="Cerrar">✕</button></div>
  <div class="ag-sub">Asientos, mudras, bandhas y respiraciones del yoga y el tantra, dibujados en luz.</div>
  <p class="tan-intro">Toca una tarjeta para ver cómo hacerla, qué dice la tradición y qué cuidar. Las prácticas en pareja son vestidas y sin contacto sexual.</p>
  <div class="tan-fil" id="tanFil" role="tablist" aria-label="Filtrar posturas">${TAN_CATS.map(([k,n])=>`<button class="chip" role="tab" data-tanf="${k}">${n}</button>`).join("")}</div>
  <div class="tan-grid" id="tanGrid"></div>
  <p class="tan-nota">Ilustraciones simbólicas, no fotografías. Los mudras y bandhas son prácticas de atención con sentido tradicional; no son tratamientos médicos. Ante dolor, embarazo, presión alta o problemas cardíacos, consulta antes de practicar retenciones o cierres.</p>
 </div>
 <div class="tan-det" id="tanDet" role="dialog" aria-modal="true" aria-labelledby="tanDN"><div class="tan-dw">
  <div class="tan-dt"><button class="tan-rb" id="tanBack" aria-label="Volver a la galería">‹</button><span id="tanDC"></span><div class="tan-nav"><button class="tan-rb" id="tanPrev" aria-label="Anterior">←</button><button class="tan-rb" id="tanNext" aria-label="Siguiente">→</button></div></div>
  <div class="tan-dg"><div class="tan-art"><canvas id="tanCv"></canvas><div class="tan-fx" id="tanFx" aria-hidden="true"></div></div>
   <div class="tan-tx"><h2 id="tanDN"></h2><div class="es" id="tanDE"></div><div class="tan-ckt" id="tanCkT" hidden></div><h4>Cómo hacerla</h4><ol id="tanDP"></ol><h4>Qué dice la tradición</h4><p id="tanDT"></p><div class="tan-cu"><h4>Cuidados</h4><p id="tanDK"></p></div>
    <div class="tan-acts"><button class="enter" id="tanGuia" hidden>Respiración guiada · 30 s</button><button class="enter" id="tanAsk">Practicarla con IAH</button></div><span id="tanGuiaAviso" role="status"></span></div></div>
 </div></div>
</section>`);
  $("#tanGrid").innerHTML=TAN_P.map(p=>`<button class="tan-card" data-tan="${p.id}" data-cat="${p.cat}" style="--c:${TAN_ACC[p.cat]}" aria-label="${p.sa}, ${p.es}"><canvas width="10" height="10" aria-hidden="true"></canvas><i>${TAN_CATS.find(c=>c[0]===p.cat)[1]}</i><b>${p.sa}</b><small>${p.es}</small></button>`).join("");
  document.querySelectorAll("[data-tan]").forEach(b=>b.onclick=()=>tanVer(b.dataset.tan));
  document.querySelectorAll("[data-tanf]").forEach(b=>b.onclick=()=>tanFiltro(b.dataset.tanf));
  $("#tanClose").onclick=tanCerrar;$("#tanBack").onclick=tanVolver;$("#tanPrev").onclick=()=>tanPaso(-1);$("#tanNext").onclick=()=>tanPaso(1);
  $("#tanGuia").onclick=()=>sesionMudra?pararGuiaMudra():iniciarGuiaMudra();
  addEventListener("pagehide",pararGuiaMudra);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pararGuiaMudra()});
  $("#tanAsk").onclick=()=>{const p=TAN_BY[TAN.i];if(!p)return;tanCerrar();try{send(`Quiero practicar ${p.sa} (${p.es}) de la galería de Posturas. ¿Me guías paso a paso?`)}catch(e){}};
  document.addEventListener("keydown",e=>{const s=$("#posturas");if(!s||!s.classList.contains("open"))return;
    if(e.key==="Escape"){if(TAN.i)tanVolver();else tanCerrar()}else if(TAN.i&&(e.key==="ArrowRight"||e.key==="ArrowLeft"))tanPaso(e.key==="ArrowRight"?1:-1)});
  addEventListener("resize",()=>{if($("#posturas").classList.contains("open")){tanMinis();if(TAN.i)tanArte()}});
  tanVivas();TAN.listo=true}
function tanVisibles(){return TAN_P.filter(p=>TAN.f==="todas"||p.cat===TAN.f)}
function tanFiltro(f){TAN.f=TAN_CATS.some(c=>c[0]===f)?f:"todas";document.querySelectorAll("[data-tanf]").forEach(b=>{const on=b.dataset.tanf===TAN.f;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
  document.querySelectorAll("#tanGrid [data-tan]").forEach(b=>b.hidden=!(TAN.f==="todas"||b.dataset.cat===TAN.f));tanMinis()}
function tanMinis(){const cards=[...document.querySelectorAll("#tanGrid [data-tan]")].filter(b=>!b.hidden);let i=0;
  const lote=()=>{const t=performance.now();while(i<cards.length&&performance.now()-t<14){const b=cards[i++],cv=b.querySelector("canvas");const w=Math.round(cv.clientWidth||170);if(w>20)tanDibujar(cv,b.dataset.tan,w)}if(i<cards.length)requestAnimationFrame(lote)};requestAnimationFrame(lote)}
function tanArte(){const cv=$("#tanCv");const w=Math.round(cv.clientWidth||Math.min(innerWidth-32,520));cv._k=null;tanDibujar(cv,TAN.i,w)}
let sesionMudra=null, vozMudra=null, musicaMudra=null;
window.addEventListener("alma-seleccion",()=>{if(musicaMudra)(window.WellnessEspejo?.detener?WellnessEspejo.detener(musicaMudra):musicaMudra.pause());});
function pararGuiaMudra(){
  if(!sesionMudra)return;
  clearTimeout(sesionMudra.timer);
  sesionMudra=null;
  if(window.WellnessEspejo?.detener)WellnessEspejo.detener(vozMudra);else vozMudra.pause();
  if(musicaMudra)(window.WellnessEspejo?.detener?WellnessEspejo.detener(musicaMudra):musicaMudra.pause());
  $("#tanGuia").textContent="Respiración guiada · 30 s";
}
async function iniciarGuiaMudra(){
  const espejo=window.WellnessEspejo;
  if(!espejo||TAN_BY[TAN.i]?.cat!=="mudras")return;
  const sesion={timer:0};
  sesionMudra=sesion;
  vozMudra ||= new Audio();
  musicaMudra ||= new Audio("musica/M01.mp3");
  $("#tanGuia").textContent="Detener respiración guiada";
  $("#tanGuiaAviso").textContent="";
  const error=()=>{
    if(sesionMudra!==sesion)return;
    pararGuiaMudra();
    $("#tanGuiaAviso").textContent="No se pudo iniciar el audio de esta práctica.";
  };
  try{
    if(!await espejo.preparar())return error();
    if(sesionMudra!==sesion)return;
    const conexiones=await Promise.all([espejo.conectarMedio(vozMudra,"voz"),espejo.conectarMedio(musicaMudra,"musica")]);
    if(sesionMudra!==sesion)return;
    if(!conexiones.every(Boolean))return error();
    musicaMudra.volume=.45;
    musicaMudra.currentTime=0;
    musicaMudra.onerror=vozMudra.onerror=error;
    if(!window.MusicaAlma?.activa())await musicaMudra.play();
    if(sesionMudra!==sesion)return;
    const inicio=performance.now()+900;
    function fase(indice){
      if(sesionMudra!==sesion)return;
      if(indice===6)return pararGuiaMudra();
      const inhala=indice%2===0, id=inhala?"C02":"C06";
      vozMudra.src="voz/mudra-"+id+".wav";
      espejo.frase?.(id,vozMudra);
      vozMudra.play().catch(error);
      const siguiente=Math.floor(indice/2)*10000+(inhala?4000:10000);
      sesion.timer=setTimeout(()=>fase(indice+1),Math.max(0,inicio+siguiente-performance.now()));
    }
    sesion.timer=setTimeout(()=>fase(0),900);
  }catch(e){error()}
}
function tanVer(id){const p=TAN_BY[id];if(!p)return;pararGuiaMudra();TAN.i=id;const det=$("#tanDet");det.style.setProperty("--c",TAN_ACC[p.cat]);
  $("#tanGuia").hidden=p.cat!=="mudras"||!window.WellnessEspejo;
  $("#tanGuiaAviso").textContent="";
  $("#tanDC").textContent=TAN_CATS.find(c=>c[0]===p.cat)[1];$("#tanDN").textContent=p.sa;$("#tanDE").textContent=p.es;
  $("#tanDP").innerHTML=p.pasos.map(s=>`<li>${s}</li>`).join("");$("#tanDT").textContent=p.trad;$("#tanDK").textContent=p.cuid;
  $("#tanAsk").textContent=p.id==="yabyum"?"Conversarlo con IAH":"Practicarla con IAH";
  try{tanFx(p)}catch(e){console.warn("posturas fx",e)}
  det.classList.add("on");det.scrollTop=0;requestAnimationFrame(tanArte);setTimeout(()=>{try{$("#tanBack").focus({preventScroll:true})}catch(e){}},50)}
// UNIF: capas vivas del detalle: halo que respira, mandala de oro que gira, destellos en las raíces, motas que suben y el chakra que trabaja la postura, latiendo
const TAN_CKN=["Muladhara · raíz","Svadhisthana · sacro","Manipura · plexo solar","Anahata · corazón","Vishuddha · garganta","Ajna · tercer ojo","Sahasrara · corona"];
const TAN_CKC=["#d8433b","#ef8a2f","#f2c230","#4fb36b","#3fa9e0","#5a55c9","#a66be0"];
function tanFx(p){const fx=$("#tanFx"),t=$("#tanCkT");if(!fx)return;const R=tanRng(p.id+"fx"),ck=TAN_CK[p.id];let h='<i class="tf-halo"></i><i class="tf-man"></i>';
  const S=[[.18,.86,5],[.34,.93,0],[.5,.84,6],[.66,.92,1],[.82,.87,5],[.42,.97,7]];
  S.forEach(([x,y,c],i)=>{h+=`<i class="tf-s" style="--x:${(x+(R()-.5)*.06)*100}%;--y:${y*100}%;--cel:${c};--z:${18+Math.round(R()*18)}px;--d:${(5+R()*4).toFixed(1)}s;--w:${(-R()*6).toFixed(1)}s"></i>`});
  for(let i=0;i<5;i++)h+=`<i class="tf-m" style="--x:${(30+R()*40).toFixed(1)}%;--dx:${Math.round((R()-.5)*60)}px;--d:${(9+R()*6).toFixed(1)}s;--w:${(-R()*12).toFixed(1)}s"></i>`;
  if(ck){const k=TAN_CKC[ck[0]];ck[1].forEach(([x,y])=>{h+=`<i class="tf-ck" style="--x:${x*100}%;--y:${y*100}%;--k:${k}"></i>`});
    if(t){t.hidden=false;t.style.setProperty("--k",k);t.innerHTML=`<b></b>Despierta el chakra ${TAN_CKN[ck[0]]}`}}
  else if(t)t.hidden=true;
  fx.innerHTML=h}
// tarjetas: solo las visibles titilan (IntersectionObserver); destello y ritmo distintos por tarjeta
let TAN_IO=null;
function tanVivas(){try{if(!("IntersectionObserver" in window))return;if(!TAN_IO)TAN_IO=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("vis",e.isIntersecting)),{rootMargin:"40px"});
  document.querySelectorAll("#tanGrid [data-tan]").forEach((b,i)=>{if(b._io)return;b._io=1;const R=tanRng(b.dataset.tan);b.style.setProperty("--cel",[0,1,5,6,7][i%5]);b.style.setProperty("--tw",(6+R()*4).toFixed(1)+"s");b.style.setProperty("--twd",(-R()*8).toFixed(1)+"s");TAN_IO.observe(b)})}catch(e){}}
function tanVolver(){pararGuiaMudra();TAN.i=null;$("#tanDet").classList.remove("on")}
function tanPaso(d){const v=tanVisibles(),L=v.length?v:TAN_P;let k=L.findIndex(p=>p.id===TAN.i);k=(k+d+L.length)%L.length;tanVer(L[k].id)}
function tanAbrir(o={}){tanCrear();try{document.querySelectorAll("#panel.open").forEach(e=>e.classList.remove("open"))}catch(e){}
  try{const c=$("#chakras");if(c&&c.classList.contains("open"))c.classList.remove("open")}catch(e){}
  const p=o.id&&TAN_BY[o.id];$("#posturas").classList.add("open");$("#posturas").scrollTop=0;tanFiltro(p?p.cat:(o.filtro||TAN.f));if(p)tanVer(p.id);else tanVolver()}
function tanCerrar(){tanVolver();const s=$("#posturas");if(s)s.classList.remove("open")}
// entradas: panel lateral y pantalla de chakras
(function(){try{const r=$("#intPanelBtn");const row=document.createElement("div");row.className="row";row.innerHTML='<button id="tanPanelBtn">🪷 Posturas · asientos, mudras y respiración</button>';
  if(r&&r.closest(".row"))r.closest(".row").after(row);else{const pn=$("#panel");pn&&pn.querySelector("h4")&&pn.insertBefore(row,pn.querySelector("h4"))}
  $("#tanPanelBtn").onclick=()=>tanAbrir();
  const m=$("#chMedC");if(m&&m.parentNode){const b=document.createElement("button");b.className="iconbtn";b.id="tanChBtn";b.style.cssText="width:auto;border-radius:999px;padding:0 14px";b.textContent="🪷 Posturas y mudras";b.onclick=()=>tanAbrir({filtro:"asientos"});m.after(b)}}catch(e){console.warn("posturas: entradas",e)}})();
tools.push({name:"postura",description:"Galería visual «Posturas» (ilustraciones luminosas en silueta, sin fotos): asientos de meditación, mudras, bandhas, respiraciones, nyāsa y prácticas de pareja VESTIDAS y sin contacto sexual. Cada tarjeta trae nombre sánscrito y español, pasos, qué dice la tradición y cuidados. accion=mostrar con id muestra una tarjeta bajo tu mensaje para abrir esa postura; accion=abrir con filtro (asientos, mudras, bandhas, respiracion, nyasa, pareja) abre la galería. Se abre cuando la persona toca la tarjeta. ids: "+TAN_P.map(p=>p.id+" ("+p.sa+")").join(", ")+". No hay ni habrá posiciones sexuales: si las pide, dile con calidez que quedaron fuera a propósito y ofrece las prácticas de pareja (mirada, espalda con espalda, mano en el corazón). Antes de bandhas o retenciones, pregunta por embarazo, presión alta, glaucoma o corazón (tomo tantra).",
  inputSchema:{type:"object",properties:{accion:{type:"string",enum:["mostrar","abrir"]},id:{type:"string",enum:TAN_P.map(p=>p.id)},filtro:{type:"string",enum:TAN_CATS.map(c=>c[0])}},required:["accion"]},
  execute:({accion,id,filtro})=>{const p=id&&TAN_BY[id];
    if(accion==="mostrar"&&!p)return {ok:false,nota:"id desconocido. Usa uno de: "+TAN_P.map(q=>q.id).join(", ")};
    const f=TAN_CATS.some(c=>c[0]===filtro)?filtro:"todas",fn=TAN_CATS.find(c=>c[0]===(p?p.cat:f))[1];
    pendingAbrir.push({t:p?`🪷 ${p.sa} · ${p.es}`:`🪷 Posturas${f!=="todas"?" · "+fn:""}`,d:p?(p.pasos[0]+" Con pasos, tradición y cuidados."):"Asientos, mudras, bandhas y respiraciones, dibujados en luz.",btn:"Abrir",fn:()=>tanAbrir(p?{id:p.id}:{filtro:f})});
    return p?{ok:true,nota:"Aparece una tarjeta bajo tu mensaje; se abre cuando la persona la toca.",postura:{sanscrito:p.sa,espanol:p.es,pasos:p.pasos,tradicion:p.trad,cuidados:p.cuid}}:{ok:true,nota:"Aparece una tarjeta para abrir la galería."}}});
window.IAH_POSTURAS={abrir:tanAbrir,cerrar:tanCerrar,ver:tanVer,ids:TAN_P.map(p=>p.id),_dib:tanDibujar};
})();}catch(e){console.debug("IAH",e.message)}
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
IAH_POSTURAS.abrir();
})();
