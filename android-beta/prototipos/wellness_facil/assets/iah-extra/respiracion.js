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
const RESP={
 suspiro:{nombre:"Suspiro fisiológico",para:"ansiedad o agitación aguda: baja la activación en 1-2 minutos",
   ciclo:[["in",2.2,"Inhala por la nariz"],["in2",1,"Un poquito más"],["out",6,"Suelta lento por la boca"]],min:2,
   intro:"Vamos a hacer el suspiro fisiológico. Es la forma más rápida que tiene tu cuerpo de soltar tensión. Dos inhalaciones por la nariz, una larga y una cortita, y luego sueltas todo, lento, por la boca.",
   tips:["Deja que la exhalación sea más larga que la inhalación.","Afloja la mandíbula.","Siente cómo bajan los hombros con cada exhalación.","No hace falta esforzarse: suave."]},
 coherente:{nombre:"Respiración coherente",para:"estrés general, mente acelerada: equilibra el sistema nervioso",
   ciclo:[["in",5.5,"Inhala"],["out",5.5,"Exhala"]],min:5,
   intro:"Vamos a respirar a un ritmo lento y parejo, unas cinco respiraciones y media por minuto. Inhala por la nariz, llevando el aire hacia la panza, y exhala igual de suave.",
   tips:["Pon una mano en tu pecho y otra en tu vientre. Que se mueva más la de abajo.","Imagina una ola que sube y baja.","Si la mente se va, no pasa nada. Vuelve al ritmo.","Siente el apoyo de tu espalda y de tus pies.","Tu corazón va encontrando su ritmo con la respiración."]},
 exhalacion:{nombre:"Exhalación larga",para:"ansiedad, enojo o nudo en el pecho: activa el freno del cuerpo",
   ciclo:[["in",4,"Inhala por la nariz"],["out",7,"Exhala despacio, como soplando una vela sin apagarla"]],min:4,
   intro:"Vamos a alargar la exhalación. Cuando exhalas más largo de lo que inhalas, tu nervio vago le avisa al cuerpo que está a salvo. Inhala en cuatro y exhala en siete.",
   tips:["Exhala por la boca, con los labios apenas entreabiertos.","Deja que la exhalación vacíe también tus hombros.","Nota la pausa natural al final de la exhalación.","Ablanda la frente y los ojos."]},
 cuatro78:{nombre:"4-7-8 para dormir",para:"insomnio o rumiación de noche",
   ciclo:[["in",4,"Inhala por la nariz"],["hold",7,"Sostén, suave"],["out",8,"Exhala por la boca, largo"]],min:3,
   intro:"Esta es la respiración cuatro siete ocho, para preparar el sueño. Inhalas en cuatro, sostienes en siete y sueltas en ocho. Si sostener te incomoda, acórtalo: lo importante es la exhalación larga.",
   tips:["La lengua puede apoyarse detrás de los dientes de arriba.","Si te mareas, vuelve a respirar normal.","Siente cómo la cama te sostiene.","Deja que cada exhalación te hunda un poco más."]},
 caja:{nombre:"Respiración cuadrada",para:"antes de algo importante: enfoque y calma alerta",
   ciclo:[["in",4,"Inhala"],["hold",4,"Sostén"],["out",4,"Exhala"],["hold2",4,"Pausa vacía"]],min:3,
   intro:"Vamos con la respiración cuadrada: cuatro tiempos para inhalar, cuatro para sostener, cuatro para exhalar y cuatro de pausa. Te ayuda a llegar enfocada y tranquila.",
   tips:["Imagina que recorres los lados de un cuadrado.","Mantén los hombros sueltos al sostener.","Sin forzar: si cuatro es mucho, usa tres."]},
 abeja:{nombre:"Zumbido de abeja (Bhramari)",para:"mente ruidosa, tensión en la cabeza: el tarareo calma el vago",
   ciclo:[["in",4,"Inhala por la nariz"],["hum",7,"Exhala tarareando: mmmm"]],min:3,
   intro:"Vamos a respirar con zumbido. Inhalas por la nariz y al exhalar tarareas con la boca cerrada, mmmm, como una abeja. Siente cómo vibra tu cara y tu pecho.",
   tips:["Puedes tapar suavemente tus oídos con los dedos.","Siente la vibración en los labios y el pecho.","Que el sonido sea cómodo, no fuerte.","Como un cuenco que vibra por dentro."]},
 somatica:{nombre:"Volver al cuerpo (orientación somática)",para:"desconexión, entumecimiento, sensación de irrealidad o mucha angustia: con ojos abiertos y sin retener",
   ciclo:[["in",4,"Inhala, tranquila"],["out",6,"Exhala, larga"]],min:4,
   intro:"Vamos a volver al cuerpo, despacio y con los ojos abiertos. No hay que respirar profundo ni hacer nada especial. Solo vamos a notar dónde estás.",
   tips:["Mira a tu alrededor y nombra en silencio tres cosas que ves.","Siente tus pies en el suelo. Empuja un poquito hacia abajo.","Nota el peso de tu cuerpo en la silla.","Escucha un sonido cercano y uno lejano.","Puedes poner tu mano en el pecho, como un abrazo.","Busca con la mirada algo que te guste mirar, y quédate ahí un momento.","Estás aquí. Estás a salvo en este momento."]}
};
const VOZ_IDS=["A01", "A02", "A03", "A04", "A05", "C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10", "CK0", "CK1", "CK2", "CK3", "CK4", "CK5", "CK6", "CK7", "CK8", "E01", "E02", "E03", "E04", "E05", "F01", "F02", "H00", "H01", "H02", "H03", "H04", "H05", "H06", "H07", "I01", "I02", "I03", "I04", "I05", "I06", "I07", "K00", "K01", "K02", "K03", "K04", "K05", "K06", "K07", "K08", "K09", "K10", "K11", "K12", "K13", "K14", "KR1", "KR2", "KR3", "M01", "M02", "M03", "M04", "M05", "Q01", "Q02", "Q03", "Q04", "S00", "S01", "S02", "S03", "S04a", "S04b", "S04c", "S04d", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14", "S15", "T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08", "T09", "T10", "T11", "T12", "T13", "T14", "T15", "T16", "T17", "U01", "U02", "U03", "U04", "U05", "U06", "U07", "U08", "U09", "U10", "U11", "U12", "U13", "U14", "U15", "U16", "U17", "U18", "U19", "U20", "U21", "U22", "U23", "U24", "U25", "U26", "U27", "U28", "U29", "U30", "U31", "U32", "U33", "W01", "W02", "W03", "W04", "W05", "Z01", "Z02"];
const VOZ_DUR={"U08": 10.68, "E03": 8.28, "K11": 7.39, "Q04": 2.85, "H03": 7.63, "M03": 9.8, "H05": 11.65, "T09": 2.69, "U26": 9.72, "W03": 4.05, "C06": 1.49, "U28": 7.71, "U16": 8.44, "K09": 5.49, "K03": 3.71, "S00": 9.87, "U14": 9.09, "U09": 9.48, "E05": 8.99, "M05": 8.75, "CK6": 19.15, "T16": 3.71, "K13": 18.21, "H00": 7.16, "T03": 3.55, "I03": 11.81, "T14": 5.15, "U11": 9.95, "S13": 23.56, "U27": 6.69, "U06": 10.68, "I07": 10.19, "U24": 9.33, "S06": 3.0, "C07": 3.16, "E04": 6.84, "T05": 6.43, "C02": 1.41, "Z02": 5.8, "A01": 6.53, "F01": 9.25, "S14": 15.88, "K12": 9.56, "S15": 14.03, "S04b": 2.27, "U01": 16.77, "S02": 15.65, "M04": 9.8, "T06": 4.28, "U10": 10.19, "K14": 11.55, "H07": 7.81, "S10": 7.55, "CK5": 17.48, "KR2": 1.31, "S12": 14.11, "W01": 11.39, "U05": 10.61, "W04": 5.41, "CK0": 22.05, "M01": 12.43, "S03": 15.07, "S11": 32.76, "T01": 1.96, "S04d": 2.85, "U25": 9.4, "W05": 3.71, "S07": 45.4, "A05": 4.83, "U20": 9.48, "U02": 17.08, "CK4": 21.47, "CK8": 27.79, "U33": 13.56, "C04": 2.43, "E02": 6.61, "T07": 4.28, "A02": 9.95, "KR3": 1.07, "A03": 6.11, "T11": 3.97, "I01": 12.2, "K08": 3.16, "H02": 15.49, "H06": 21.08, "C05": 5.15, "U13": 9.4, "U29": 10.45, "Z01": 4.83, "U19": 9.25, "U04": 12.28, "CK3": 19.33, "S04a": 2.19, "K01": 23.33, "Q02": 3.47, "C08": 3.0, "K02": 2.85, "K07": 5.25, "T02": 3.97, "Q01": 5.07, "T17": 4.36, "I06": 8.67, "U22": 6.77, "U30": 14.47, "S09": 30.75, "I02": 10.68, "K05": 3.47, "Q03": 5.96, "H04": 11.39, "K06": 4.44, "S05": 26.59, "F02": 6.61, "A04": 6.53, "T04": 3.24, "K00": 11.65, "U17": 7.81, "W02": 4.6, "C01": 1.96, "S01": 14.84, "U07": 8.59, "U32": 12.33, "E01": 7.89, "C09": 3.0, "U31": 11.78, "H01": 19.57, "T10": 3.32, "K10": 6.61, "M02": 8.75, "S08": 11.39, "KR1": 5.72, "C10": 1.57, "I04": 12.36, "T08": 3.63, "U03": 17.24, "CK2": 19.23, "U15": 7.0, "CK7": 19.07, "U21": 8.12, "U18": 9.25, "T12": 3.87, "U12": 8.75, "I05": 10.19, "K04": 4.99, "T15": 4.99, "S04c": 2.43, "CK1": 26.44, "U23": 7.89, "T13": 3.32, "C03": 1.57};
const VOZ={};
try{VOZ_IDS.forEach(id=>VOZ[id]="voz/"+id+".mp3");}catch(e){console.debug("IAH",e.message)}
const VOZ_TXT={W01:"Hola, la persona. Soy Ía, tu consejero espiritual.",W02:"Buenos días, la persona.",W03:"Buenas tardes, la persona.",W04:"Buenas noches, la persona.",W05:"Qué alegría verte de nuevo, la persona.",
 E01:"Siento mucho que estés pasando por esto. Aquí estoy, contigo.",E02:"Lo que sientes tiene sentido. No hay apuro.",E03:"El duelo es amor que no sabe a dónde ir. Yo te acompaño.",E04:"Hoy no tienes que resolver nada.",E05:"Estoy aquí. Lo que sientes es muy intenso y va a pasar. Paso a paso, juntos.",
 A01:"¡Qué maravilla! Celébralo, te lo mereces.",A02:"¡Feliz cumpleaños, la persona!",A03:"Mira lo lejos que has llegado. Estoy orgulloso de ti.",A04:"Confía en tu proceso. Todo, a su tiempo.",A05:"Un paso pequeño sigue siendo un paso.",
 M01:"Esta noche la Luna está llena.",M02:"Hoy es Luna nueva: momento de sembrar una intención.",M03:"Hay un eclipse en el cielo: un portal de cambio.",M04:"Eres polvo de estrellas que aprendió a sentir.",M05:"Shabat Shalom, la persona.",
 Q01:"¿Cómo estás de verdad?",Q02:"¿Qué tienes en el corazón en este momento?",Q03:"¿Quieres que hagamos una respiración juntos?",Q04:"¿Qué intención quieres ponerle a tu día?",Z01:"Gracias por este momento. Aquí estaré.",Z02:"Que descanses, la persona."};
let vozAudio=null;
function clip(id,fallbackTxt){
  try{if(TDX.bloquea(id))return new Promise(r=>setTimeout(r,(VOZ_DUR[id]||2)*1000))}catch(e){} // recorrido: las pantallas que se muestran mientras habla IAH no la interrumpen
  if(!bVoiceOn&&$("#breath").classList.contains("open"))return Promise.resolve();
  // un solo <audio> para la voz, desbloqueado en el primer toque: en iPhone un audio nuevo creado tras una espera queda mudo (8-nov: «versión corta» en silencio)
  if(id&&VOZ[id]) return new Promise(resolver=>{
    clipCortar();
    const fin=()=>{if(VOZ_RES===fin){VOZ_RES=null}resolver()};
    VOZ_RES=fin;
    if(!vozAudio||(!vozAudio.paused&&!vozAudio.ended))vozAudio=new Audio();
    const audio=vozAudio;
    const fallo=()=>{if(VOZ_RES===fin){say(fallbackTxt);fin()}};
    audio.onended=fin;audio.onerror=fallo;
    audio.src=VOZ[id];audio.volume=1;
    
    const espejo=window.WellnessEspejo;
    if(espejo)espejo.frase(id,audio);
    const listo=espejo?espejo.conectarMedio(audio,"voz"):Promise.resolve(true);
    listo.then(ok=>{
      if(VOZ_RES!==fin)return;
      if(!ok)return fallo();
      return audio.play();
    }).catch(fallo);
  });
  say(fallbackTxt);
  if(id&&typeof VOZ_SKIP!=="undefined"&&VOZ_SKIP.has(id)&&!fallbackTxt&&VOZ_DUR[id])return new Promise(r=>{const fin=()=>{clearTimeout(tm);if(VOZ_RES===fin)VOZ_RES=null;r()};const tm=setTimeout(fin,Math.min(30,VOZ_DUR[id])*1000);VOZ_RES=fin});
  return Promise.resolve();
}
function stopClip(){try{if(vozAudio)(window.WellnessEspejo?.detener?WellnessEspejo.detener(vozAudio):vozAudio.pause())}catch(e){}}
let VOZ_RES=null;

function clipCortar(){try{if(vozAudio)(window.WellnessEspejo?.detener?WellnessEspejo.detener(vozAudio):vozAudio.pause())}catch(e){}const r=VOZ_RES;VOZ_RES=null;if(r)r()}
function vozDesbloquear(){try{if(!vozAudio)vozAudio=new Audio();if(vozAudio._unl||!vozAudio.paused)return;vozAudio._unl=1;const u=typeof ambSilent==="function"?ambSilent():"";if(!u)return;vozAudio.src=u;const p=vozAudio.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
try{["pointerdown","touchend","keydown"].forEach(ev=>document.addEventListener(ev,()=>{vozDesbloquear();try{musPool()}catch(e){}},{capture:true,passive:true}));}catch(e){console.debug("IAH",e.message)}
const INTRO_ID={exhalacion:"I01",coherente:"I02",suspiro:"I03",cuatro78:"I04",caja:"I05",abeja:"I06",somatica:"I07"};
const CUE_ID={"Inhala por la nariz":"C01","Inhala":"C02","Un poquito más":"C03","Sostén, suave":"C04","Exhala despacio, como soplando una vela sin apagarla":"C05","Exhala":"C06","Suelta lento por la boca":"C07","Exhala por la boca, largo":"C08","Exhala tarareando: mmmm":"C09","Pausa vacía":"C10","Inhala, tranquila":"C02","Exhala, larga":"C06","Sostén":"C04"};
const TIP_SET={exhalacion:["T01","T02","T03","T04"],coherente:["T05","T06","T07","T08"],suspiro:["T02","T01","T07"],cuatro78:["T09","T10","T02"],caja:["T11","T01","T07"],abeja:["T12","T13","T01"],somatica:["T14","T15","T16","T17"]};
for (const id of [...Object.values(INTRO_ID), ...Object.values(CUE_ID), ...Object.values(TIP_SET).flat(), "F01", "F02"]) {
  VOZ[id] = (window.WellnessEspejo ? "voz/" : "voz/orbital-8d/") + id + ".mp3";
}
const TIP_TXT={T01:"Afloja la mandíbula.",T02:"Deja que los hombros bajen con cada exhalación.",T03:"Nota la pausa natural al final del aire.",T04:"Ablanda la frente y los ojos.",T05:"Pon una mano en tu pecho y otra en tu vientre. Que se mueva más la de abajo.",T06:"Imagina una ola que sube y baja.",T07:"Si la mente se va, no pasa nada. Vuelve al ritmo.",T08:"Siente el apoyo de tu espalda y de tus pies.",T09:"Siente cómo la cama te sostiene.",T10:"Si te mareas, vuelve a respirar normal.",T11:"Imagina que recorres los lados de un cuadrado.",T12:"Puedes tapar suavemente tus oídos con los dedos.",T13:"Como un cuenco que vibra por dentro.",T14:"Mira a tu alrededor y nombra en silencio tres cosas que ves.",T15:"Siente tus pies en el suelo. Empuja un poquito hacia abajo.",T16:"Escucha un sonido cercano y uno lejano.",T17:"Estás aquí. Estás a salvo en este momento."};
for(const k in RESP){if(TIP_SET[k])RESP[k].tipIds=TIP_SET[k];}
try{RESP.caja.ciclo[1][2]="Sostén";}catch(e){console.debug("IAH",e.message)}
let bVoiceOn=true,bAmbOn=true,bVoices=[],bVoice=null,bRun=null;
const VOZ_K="iah_voz";
function pickVoices(){bVoices=[];bVoice=null}
function say(txt){}
let actx=null,amb=null;
function ambStart(){if(window.MusicaAlma?.activa())return;try{actx=actx||(window.WellnessEspejo?WellnessEspejo.contexto():new (window.AudioContext||window.webkitAudioContext)());if(!window.WellnessEspejo && actx.state==="suspended")actx.resume();
  const g=actx.createGain();g.gain.value=0;g.connect(window.WellnessEspejo?WellnessEspejo.destino("musica",actx):actx.destination);
  const f=actx.createBiquadFilter();f.type="lowpass";f.frequency.value=700;f.connect(g);
  const os=[110,164.8,220.4].map((hz,i)=>{const o=actx.createOscillator();o.type=i===2?"triangle":"sine";o.frequency.value=hz;const og=actx.createGain();og.gain.value=i===2?.05:.18;o.connect(og);og.connect(f);o.start();return o});
  g.gain.linearRampToValueAtTime(.12,actx.currentTime+3);amb={g,os};bowl(220);}catch(e){}}
function bowl(hz){try{if(!actx)return;const t=actx.currentTime;[1,2.76,5.4].forEach((m,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=hz*m;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12/(i+1),t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+6/(i+1));o.connect(g);g.connect(window.WellnessEspejo?WellnessEspejo.destino("musica",actx):actx.destination);o.start(t);o.stop(t+6.5)});}catch(e){}}
function ambSwell(up,s){try{if(amb&&bAmbOn){const t=actx.currentTime;amb.g.gain.cancelScheduledValues(t);amb.g.gain.setValueAtTime(amb.g.gain.value,t);amb.g.gain.linearRampToValueAtTime(up?.16:.09,t+s);}}catch(e){}}
function ambStop(){try{if(amb){const t=actx.currentTime;amb.g.gain.linearRampToValueAtTime(0,t+2.5);const a=amb;setTimeout(()=>a.os.forEach(o=>o.stop()),2800);amb=null;}}catch(e){}}
let bVozP=null;
function bVoz(run,id,txt,espera){const t0=Date.now();
  const go=()=>{if(run.stop||bRun!==run)return;if(bVozP&&bVozP.run===run&&!bVozP.fin){if(Date.now()-t0>espera)return;return bVozP.p.then(go)}
    const dur=((id&&VOZ_DUR[id])||3)*1000+4000;const o={run,fin:false};
    o.p=Promise.race([clip(id,txt),new Promise(r=>setTimeout(r,dur))]).then(()=>{o.fin=true});bVozP=o;return o.p};
  return go()}
function startBreath(tipo,minutos,esc0){
  window.WellnessEspejo?.preparar();
  const R=RESP[tipo]||RESP.coherente;const total=Math.max(1,Math.min(15,+minutos||R.min))*60;
  pickVoices();$("#breath").classList.add("open");$("#bName").textContent=R.nombre;
  $("#bVoice").textContent=bVoiceOn?"🔊 Voz":"🔇 Voz";$("#bAmb").textContent=bAmbOn?"🎵 Sonido":"🔕 Sonido";
  escena=ESCENAS[esc0]?esc0:(ESCENA_POR_TIPO[tipo]||"mar");
  $("#bScene").innerHTML=Object.entries(ESCENAS).map(([k,v])=>`<option value="${k}" ${k===escena?"selected":""}>${v}</option>`).join("");
  bTarget=0;bVal=0;scStart();

  
  const orb=$("#orb");orb.style.transitionDuration="2s";orb.style.transform="scale(.55)";orb.classList.remove("inh");
  $("#bPhase").textContent="Ponte cómoda";$("#bTip").textContent=R.intro;
  const run={tipo,R,total,el:0,stop:false,cyc:0,timers:[]};bRun=run;
  const esperaVoz=3600;
  run.timers.push(setTimeout(()=>{if(bRun===run&&!run.stop&&bAmbOn&&!mus)musStart()},1500));
  run.timers.push(setTimeout(()=>{if(bRun===run&&!run.stop&&bVoiceOn)bVoz(run,INTRO_ID[tipo],R.intro,0)},esperaVoz));
  const introMs=VOZ[INTRO_ID[tipo]]?(VOZ_DUR[INTRO_ID[tipo]]*1000+1800):Math.min(14000,3500+R.intro.length*55);
  const tick=setInterval(()=>{if(run.stop)return;run.el++;$("#bBar").style.width=Math.min(100,run.el/total*100)+"%"},1000);run.timers.push(tick);
  const phase=(i)=>{
    if(run.stop)return;
    if(run.el>=total&&i===0){return endBreath(true)}
    const [f,s,txt]=R.ciclo[i];
    if(i===0)run.cyc++;
    const inhalar=f==="in"||f==="in2",exhalar=f==="out"||f==="hum";
    if(inhalar||exhalar)musSwell(inhalar,s);
    // Presentar la fase cuando el bloque de música llega a la salida.
    const presentar=()=>{
      if(run.stop)return;
      orb.style.transitionDuration=s+"s";orb.style.setProperty("--fd",s+"s");if(f==="in"||f==="in2")orb.classList.add("inh");else if(f==="out"||f==="hum")orb.classList.remove("inh");
      if(f==="in")orb.style.transform="scale(1)";else if(f==="in2")orb.style.transform="scale(1.1)";
      else if(f==="out"||f==="hum")orb.style.transform="scale(.55)";
      $("#bPhase").textContent=txt;
      if(inhalar)bTarget=1;else if(exhalar)bTarget=0;
    };
    const espera=window.WellnessEspejo?.retardoGuiaMs?.()||0;
    if(espera)run.timers.push(setTimeout(presentar,espera));else presentar();
    const speakFull=run.cyc<=2||run.cyc%4===0;
    if(speakFull)bVoz(run,CUE_ID[txt],txt,s*600);else if(i===0&&run.cyc%2===0&&f==="in")bVoz(run,"C02","Inhala",s*600);
    if(i===R.ciclo.length-1&&run.cyc>=2&&run.cyc%3===0){const ids=R.tipIds||[];const tid=ids.length?ids[(run.cyc/3|0)%ids.length]:null;const tip=tid?TIP_TXT[tid]:R.tips[(run.cyc/3|0)%R.tips.length];$("#bTip").textContent=tip;
      const td=(tid&&VOZ_DUR[tid])||2.5;run.timers.push(setTimeout(()=>{if(!run.stop)bVoz(run,tid,tip,2500)},Math.max(400,(s-td-.3)*1000)));}
    run.timers.push(setTimeout(()=>phase((i+1)%R.ciclo.length),s*1000));
  };
  run.timers.push(setTimeout(()=>{$("#bTip").textContent="";phase(0)},introMs+esperaVoz));
}
function endBreath(completo){
  const run=bRun;if(!run||run.stop)return;run.stop=true;run.timers.forEach(x=>{clearTimeout(x);clearInterval(x)});
  const fin=completo?"Muy bien. Quédate un momento así, sin hacer nada. Respira normal. Cuando quieras, vuelve conmigo.":"Está bien. Lo que hiciste ya cuenta. Respira normal un momento.";
  $("#bPhase").textContent="Respira a tu ritmo";$("#bTip").textContent=fin;$("#orb").style.transitionDuration="3s";$("#orb").style.transform="scale(.7)";
   stopClip(); clip(completo?"F01":"F02",fin); bell(196,.1,mus?mus.bus:null);bTarget=.4;
  setTimeout(()=>{bMusStop();scStop();$("#breath").classList.remove("open");
    const min=Math.round(run.el/60*10)/10;
    msgs.push({r:"u",h:1,c:`(la persona ${completo?"completó":"detuvo a los "+min+" min"} la respiración guiada "${run.R.nombre}". Pregúntale con suavidad cómo se siente ahora en el cuerpo, compara con cómo estaba antes y no la apures.)`,t:Date.now()});
    persist();},completo?9000:3500);
}
try{$("#bStop").onclick=()=>endBreath(false);}catch(e){console.debug("IAH",e.message)}
try{$("#bScene").onchange=e=>{escena=e.target.value;scInit();if(mus)ajustarOlas(mus,escena==="mar"?.05:0,.45)};}catch(e){console.debug("IAH",e.message)}
try{$("#bVoice").onclick=()=>{bVoiceOn=!bVoiceOn;$("#bVoice").textContent=bVoiceOn?"🔊 Voz":"🔇 Voz";if(!bVoiceOn)stopClip()};}catch(e){console.debug("IAH",e.message)}
try{$("#bAmb").onclick=()=>{bAmbOn=!bAmbOn;$("#bAmb").textContent=bAmbOn?"🎵 Sonido":"🔕 Sonido";if(bAmbOn){if(!mus)musStart()}else bMusStop()};}catch(e){console.debug("IAH",e.message)}
const ESCENAS={mar:"🌊 Mar bajo la luna",bosque:"🌿 Bosque al atardecer",cosmos:"✨ Cosmos",desierto:"🏜️ Dunas y estrellas"};
const ESCENA_POR_TIPO={suspiro:"mar",coherente:"mar",exhalacion:"bosque",cuatro78:"mar",caja:"desierto",abeja:"cosmos",somatica:"bosque"};
let escena="mar", bTarget=.0, bVal=0, scAnim=null, scT0=0, scStars=[], scFlies=[], scParts=[];
function scInit(){
  const c=$("#scene"),D=Math.min(2,window.devicePixelRatio||1),cw=c.clientWidth||innerWidth,ch=c.clientHeight||innerHeight;
  const W=Math.round(cw*D),H=Math.round(ch*D);if(c._cw===cw && c._ch===ch && c._D===D && c.width===W && c.height===H && scParts.length)return; c.width=W;c.height=H;c._D=D;c._cw=cw;c._ch=ch;
  if(!scStars.length){let sd=7;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    scStars=Array.from({length:520},()=>{const m=Math.pow(rr(),3.6);return {x:rr(),y:Math.pow(rr(),1.35),m,r:.3+m*1.1,p:rr()*6.283,f:.6+rr()*2.4,h:rr()}});
    scClouds=Array.from({length:7},(_,i)=>({x:rr(),y:.38+rr()*.42,w:.22+rr()*.35,h:.012+rr()*.02,v:.0018+rr()*.003,a:.35+rr()*.5}))}
  scFlies=Array.from({length:38},()=>({x:Math.random()*W,y:H*.45+Math.random()*H*.5,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,p:Math.random()*6.28}));
  scParts=Array.from({length:420},()=>{const a=Math.random()*6.283,d=.15+Math.random()*.85;return {a,d,s:.4+Math.random()*1.6,h:Math.random()}});
}
let scClouds=[];
try{addEventListener("resize",()=>{if(scAnim)scInit()});}catch(e){console.debug("IAH",e.message)}
function scStart(){scInit();scT0=performance.now();cancelAnimationFrame(scAnim);const loop=t=>{scDraw(t);scAnim=requestAnimationFrame(loop)};scAnim=requestAnimationFrame(loop)}
function scStop(){cancelAnimationFrame(scAnim);scAnim=null}
function lerp(a,b,k){return a+(b-a)*k}
const fotoAlma=n=>new URL("assets/"+n,location.href).href;
const SC_IMG={mar:[fotoAlma("mar-foto.png"),fotoAlma("mar-foto.png")],bosque:[fotoAlma("bosque-foto.png"),fotoAlma("bosque-foto.png")],cosmos:["fondos/cosmos.jpg","escenas/hd/m01_l.jpg"],desierto:[fotoAlma("desierto-foto.webp"),fotoAlma("desierto-foto.webp")]},SC_IM={};
function scImg(k){const L=SC_IMG[k];if(!L)return null;const u=innerWidth>innerHeight?L[1]:L[0];let im=SC_IM[u];if(!im){im=SC_IM[u]=new Image();im.decoding="async";im.src=u}return im.complete&&im.naturalWidth?im:null}
function scCover(x,im,W,H,t){const z=1.04+.025*Math.sin(t*.05),s=Math.max(W/im.naturalWidth,H/im.naturalHeight)*z,w=im.naturalWidth*s,h=im.naturalHeight*s;x.globalCompositeOperation="source-over";x.drawImage(im,(W-w)/2+Math.sin(t*.031)*W*.01,(H-h)/2,w,h);const v=x.createLinearGradient(0,0,0,H);v.addColorStop(0,"rgba(6,4,14,.18)");v.addColorStop(.45,"rgba(6,4,14,.38)");v.addColorStop(1,"rgba(6,4,14,.22)");x.fillStyle=v;x.fillRect(0,0,W,H)}
function scHash(i,k){const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)}
function scDraw(now){
  const c=$("#scene");if(c._cw!==c.clientWidth||c._ch!==c.clientHeight)scInit();
  const x=c.getContext("2d"),W=c.width,H=c.height,t=(now-scT0)/1000,D=c._D||1,S=Math.min(W,H);
  bVal+= (bTarget-bVal)*.025; const b=bVal;
  x.globalCompositeOperation="source-over";
  // estrellas: coordenadas normalizadas (no se deforman al cambiar el tamaño), centelleo individual, se apagan cerca del horizonte
  const stars=(alpha,hz)=>{hz=hz||H*.62;for(const s of scStars){const sy=s.y*hz;const fade=Math.min(1,(hz-sy)/(hz*.3));if(fade<=0)continue;
      const tw=.62+.38*Math.sin(t*s.f+s.p)*Math.sin(t*s.f*.37+s.p*2.1);const a=alpha*fade*(.18+.82*s.m)*tw;if(a<.02)continue;
      const sx=s.x*W,r=s.r*D;x.fillStyle=s.h<.12?`rgba(200,215,255,${a})`:s.h>.92?`rgba(255,226,190,${a})`:`rgba(255,252,240,${a})`;
      if(s.m>.6){const R4=r*3,gg=x.createRadialGradient(sx,sy,0,sx,sy,R4);gg.addColorStop(0,`rgba(255,253,245,${Math.min(1,a*1.3)})`);gg.addColorStop(.18,`rgba(235,240,255,${a*.45})`);gg.addColorStop(1,"rgba(220,230,255,0)");x.fillStyle=gg;x.fillRect(sx-R4,sy-R4,R4*2,R4*2)}
      else{x.beginPath();x.arc(sx,sy,r,0,6.283);x.fill()}}};
  const foto=escena!=="cosmos"&&scImg(escena);
  if(foto){scCover(x,foto,W,H,t);return;}
  if(escena==="mar"){
    const port=H>W,hz=H*(port?.56:.6);
    // cielo en capas: cénit casi negro, azul profundo, bruma clara en el horizonte
    let g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,"#01020a");g.addColorStop(.32,"#050a22");g.addColorStop(.66,"#0f1a44");g.addColorStop(.9,"#24305e");g.addColorStop(1,"#3b4475");x.fillStyle=g;x.fillRect(0,0,W,hz+1);
    // vía láctea muy tenue
    x.save();x.globalCompositeOperation="lighter";x.translate(W*.32,hz*.42);x.rotate(-.42);x.scale(1,.16);
    let mw=x.createRadialGradient(0,0,0,0,0,Math.max(W,H)*.75);mw.addColorStop(0,"rgba(160,170,235,.09)");mw.addColorStop(.5,"rgba(160,170,235,.04)");mw.addColorStop(1,"rgba(160,170,235,0)");x.fillStyle=mw;x.fillRect(-W*2,-H*5,W*4,H*10);x.restore();
    stars(1,hz);
    const mx=W*(port?.76:.73),my=port?H*.085:hz*.3,mr=S*(port?.058:.052);
    // halo de la luna que respira
    x.save();x.globalCompositeOperation="lighter";
    let hg=x.createRadialGradient(mx,my,mr*.9,mx,my,mr*(26+b*6));hg.addColorStop(0,`rgba(190,200,255,${.10+b*.05})`);hg.addColorStop(1,"rgba(190,200,255,0)");x.fillStyle=hg;x.fillRect(0,0,W,hz);
    hg=x.createRadialGradient(mx,my,mr*.95,mx,my,mr*(5.5+b*2.5));hg.addColorStop(0,`rgba(255,244,220,${.36+b*.14})`);hg.addColorStop(.35,`rgba(255,240,210,${.10+b*.05})`);hg.addColorStop(1,"rgba(255,240,210,0)");x.fillStyle=hg;x.fillRect(0,0,W,hz);x.restore();
    // disco lunar: gradiente, mares y oscurecimiento del borde
    x.save();x.beginPath();x.arc(mx,my,mr,0,6.283);x.clip();
    let md=x.createRadialGradient(mx-mr*.3,my-mr*.35,mr*.1,mx,my,mr);md.addColorStop(0,"#fffdf6");md.addColorStop(.7,"#f4ecd8");md.addColorStop(1,"#d9cdb2");x.fillStyle=md;x.fillRect(mx-mr,my-mr,mr*2,mr*2);
    [[-.3,-.15,.5],[.15,-.32,.34],[.3,.15,.4],[-.08,.36,.3],[-.48,.28,.22]].forEach(([dx,dy,rr])=>{const cx=mx+dx*mr,cy=my+dy*mr,mg=x.createRadialGradient(cx,cy,0,cx,cy,rr*mr);mg.addColorStop(0,"rgba(165,158,145,.2)");mg.addColorStop(1,"rgba(150,142,128,0)");x.fillStyle=mg;x.fillRect(cx-rr*mr,cy-rr*mr,rr*mr*2,rr*mr*2)});
    md=x.createRadialGradient(mx,my,mr*.6,mx,my,mr);md.addColorStop(0,"rgba(90,80,70,0)");md.addColorStop(1,"rgba(90,80,70,.28)");x.fillStyle=md;x.fillRect(mx-mr,my-mr,mr*2,mr*2);x.restore();
    // nubes finas que derivan; se iluminan cerca de la luna
    for(const cl of scClouds){const cx=((cl.x+t*cl.v*.12)%1.4-.2)*W,cy=cl.y*hz,cwid=cl.w*Math.max(W,H)*.6,ch=cl.h*H;const near=Math.max(0,1-Math.hypot(cx-mx,cy-my)/(S*.6));
      x.save();x.translate(cx,cy);x.scale(1,ch/cwid);const cg=x.createRadialGradient(0,0,0,0,0,cwid);cg.addColorStop(0,`rgba(${150+near*90|0},${160+near*80|0},${200+near*45|0},${(.06+near*.08)*cl.a})`);cg.addColorStop(1,"rgba(120,130,180,0)");x.fillStyle=cg;x.beginPath();x.arc(0,0,cwid,0,6.283);x.fill();x.restore()}
    // bruma del horizonte
        // mar: gradiente con perspectiva
    g=x.createLinearGradient(0,hz,0,H);g.addColorStop(0,"#333d6c");g.addColorStop(.05,"#18214b");g.addColorStop(.14,"#111a40");g.addColorStop(.35,"#0a1131");g.addColorStop(1,"#03050f");x.fillStyle=g;x.fillRect(0,hz,W,H-hz);
    // bruma del horizonte (cruza cielo y mar: sin línea dura)
    g=x.createLinearGradient(0,hz-H*.08,0,hz+H*.035);g.addColorStop(0,"rgba(70,82,135,0)");g.addColorStop(.62,"rgba(98,110,168,.34)");g.addColorStop(.72,"rgba(110,120,175,.30)");g.addColorStop(1,"rgba(60,70,120,0)");x.fillStyle=g;x.fillRect(0,hz-H*.08,W,H*.115);
    // reflejo amplio de la luna (columna suave)
    x.save();x.globalCompositeOperation="lighter";x.translate(mx,hz);x.scale(1,5.5);let rg=x.createRadialGradient(0,0,0,0,0,W*.09);rg.addColorStop(0,`rgba(255,236,200,${.16+b*.08})`);rg.addColorStop(1,"rgba(255,236,200,0)");x.fillStyle=rg;x.fillRect(-W*.2,0,W*.4,(H-hz)/5.5);x.restore();
    // olas en perspectiva: líneas de cresta que se separan y crecen hacia el frente
    const N=port?54:64,amp0=(.65+b*.55);
    for(let i=0;i<N;i++){const p=(i+1)/N,y0=hz+(H-hz)*Math.pow(p,2.1),lam=(18+p*300)*D,am=(.4+p*9)*D*amp0,sp=.5+p*.9,st=Math.max(5*D,lam/7);
      x.beginPath();for(let px=-st;px<=W+st;px+=st){const y=y0+Math.sin(px/lam+t*sp+i*1.7)*am+Math.sin(px/(lam*.43)-t*sp*1.31+i)*am*.35;px<0?x.moveTo(px,y):x.lineTo(px,y)}
      x.strokeStyle=`rgba(${110+p*40|0},${128+p*40|0},${190+p*30|0},${.05+p*.11})`;x.lineWidth=(.5+p*2.2)*D;x.stroke();
      x.translate(0,(1+p*3)*D);x.strokeStyle=`rgba(2,4,14,${.10+p*.18})`;x.stroke();x.setTransform(1,0,0,1,0,0)}
    // destellos especulares de la luna sobre el agua (camino de luz que titila)
    x.globalCompositeOperation="lighter";
    for(let i=0;i<N;i++){const p=(i+1)/N,y0=hz+(H-hz)*Math.pow(p,2.1),spread=(S*.03+p*W*.22)*(.85+b*.3),K=4+(p*10|0);
      for(let k=-K;k<=K;k++){const u=k/K,hsh=scHash(i,k),fl=Math.pow(Math.max(0,Math.sin(t*(1.2+hsh*2.6)+hsh*40)),3);if(fl<.05)continue;
        const gx=mx+u*spread+Math.sin(t*.8+i*1.3+k)*p*12*D,a=fl*Math.exp(-u*u*2.6)*(.22+.5*p)*(.75+b*.5),w=(1.2+p*13*(.35+hsh))*D,h=(.6+p*1.8)*D;
        const gy=y0+Math.sin(gx/((18+p*300)*D)+t*(.5+p*.9)+i*1.7)*(.4+p*9)*D*amp0;x.fillStyle=`rgba(255,${236+hsh*14|0},${200+hsh*30|0},${Math.min(.75,a)})`;x.beginPath();x.ellipse(gx,gy,w/2,h/2,0,0,6.283);x.fill();if(a>.35){x.fillStyle=`rgba(255,240,210,${a*.18})`;x.beginPath();x.ellipse(gx,gy,w,h*2.2,0,0,6.283);x.fill()}}}
    // la orilla: una lámina de espuma que sube al inhalar y se retira al exhalar
    x.globalCompositeOperation="source-over";
    const yF=H-(H-hz)*(.05+.17*b),wv=px=>yF+Math.sin(px/(W*.17)+t*.55)*H*.007+Math.sin(px/(W*.061)-t*.8)*H*.0035;
    x.beginPath();x.moveTo(0,H);for(let px=0;px<=W+8*D;px+=8*D)x.lineTo(px,wv(px));x.lineTo(W,H);x.closePath();
    g=x.createLinearGradient(0,yF,0,H);g.addColorStop(0,"rgba(170,190,235,.16)");g.addColorStop(.25,"rgba(60,80,130,.10)");g.addColorStop(1,"rgba(10,14,30,.0)");x.fillStyle=g;x.fill();
    x.beginPath();for(let px=0;px<=W+8*D;px+=8*D){const y=wv(px);px?x.lineTo(px,y):x.moveTo(px,y)}x.strokeStyle=`rgba(235,242,255,${.22+b*.18})`;x.lineWidth=1.6*D;x.stroke();
    x.translate(0,3*D);x.strokeStyle="rgba(235,242,255,.08)";x.lineWidth=4*D;x.stroke();x.setTransform(1,0,0,1,0,0);
  } else if(escena==="bosque"){const im=scImg("bosque");
    if(im){scCover(x,im,W,H,t);x.globalCompositeOperation="lighter";let sg=x.createRadialGradient(W*.5,H*.62,10,W*.5,H*.62,H*(.42+b*.14));sg.addColorStop(0,`rgba(255,196,130,${.16+b*.12})`);sg.addColorStop(1,"rgba(255,196,130,0)");x.fillStyle=sg;x.fillRect(0,0,W,H)}else{
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0d1730");g.addColorStop(.45,"#3b3a63");g.addColorStop(.7,"#c58a6a");g.addColorStop(1,"#2a1d2e");x.fillStyle=g;x.fillRect(0,0,W,H);
    stars(.35);
    let sg=x.createRadialGradient(W*.5,H*.72,10,W*.5,H*.72,H*(.45+b*.12));sg.addColorStop(0,"rgba(255,200,140,.55)");sg.addColorStop(1,"rgba(255,200,140,0)");x.fillStyle=sg;x.fillRect(0,0,W,H);
    const tree=(bx,base,h,w,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(bx,base-h);x.lineTo(bx-w,base);x.lineTo(bx+w,base);x.closePath();x.fill();x.fillRect(bx-w*.06,base-2,w*.12,H)};
    const layers=[["#3a2f4f",.78,.30,.07,13],["#2a2140",.84,.38,.09,9],["#170f26",.92,.5,.12,6]];
    layers.forEach(([col,yb,hh,ww,n],li)=>{for(let i=0;i<n;i++){const bx=((i+.5)/n)*W+Math.sin(i*7.3+li)*W*.04;const sway=Math.sin(t*.4+i+li)*2*D;tree(bx+sway,H*yb,H*hh*(.75+.25*Math.sin(i*3.1+li)),W*ww,col)}
      x.fillStyle=col;x.fillRect(0,H*yb,W,H)});}
    x.globalCompositeOperation="lighter";
    for(const f of scFlies){f.x+=f.vx*D+Math.sin(t+f.p)*.2;f.y+=f.vy*D+Math.cos(t*.7+f.p)*.2;if(f.x<0)f.x=W;if(f.x>W)f.x=0;if(f.y<H*.4)f.y=H*.95;if(f.y>H)f.y=H*.45;
      const a=(.35+.65*(.5+.5*Math.sin(t*1.7+f.p)))*(.5+b*.6),r=(2+b*1.5)*D;let fg=x.createRadialGradient(f.x,f.y,0,f.x,f.y,r*5);fg.addColorStop(0,`rgba(255,240,170,${a})`);fg.addColorStop(1,"rgba(255,240,170,0)");x.fillStyle=fg;x.beginPath();x.arc(f.x,f.y,r*5,0,6.283);x.fill()}
  } else if(escena==="cosmos"){const im=scImg("cosmos");
    if(im){scCover(x,im,W,H,t);stars(.35,H)}else{x.fillStyle="#04030c";x.fillRect(0,0,W,H);stars(.8,H)}
    const cx=W/2,cy=H*.42,R=Math.min(W,H)*.55;
    x.globalCompositeOperation="lighter";
    [[ "rgba(125,90,220,.22)",.9,.11],["rgba(227,160,120,.16)",.7,-.08],["rgba(90,160,230,.14)",.8,.05]].forEach(([col,k,sp],i)=>{
      const a=t*sp+i*2,ox=Math.cos(a)*R*.18,oy=Math.sin(a*1.3)*R*.12;let ng=x.createRadialGradient(cx+ox,cy+oy,0,cx+ox,cy+oy,R*k*(.8+b*.35));ng.addColorStop(0,col);ng.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=ng;x.fillRect(0,0,W,H)});
    for(const p of scParts){const rr=R*p.d*(.55+b*.6),ang=p.a+t*.05*p.s;const px=cx+Math.cos(ang)*rr,py=cy+Math.sin(ang)*rr*.62;
      x.fillStyle=p.h<.5?`rgba(227,194,122,${.5*p.s/2})`:`rgba(185,167,240,${.5*p.s/2})`;x.fillRect(px,py,1.6*D,1.6*D)}
  } else {const im=scImg("desierto");
    if(im){scCover(x,im,W,H,t);stars(.45,H*.55);x.globalCompositeOperation="lighter";let mg=x.createRadialGradient(W*.5,H*.3,0,W*.5,H*.3,W*.9);mg.addColorStop(0,`rgba(200,190,255,${.04+b*.05})`);mg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=mg;x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over"}else{
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#020312");g.addColorStop(.6,"#1a1638");g.addColorStop(1,"#3a2433");x.fillStyle=g;x.fillRect(0,0,W,H);
    stars(1);
    x.save();x.translate(W*.5,H*.3);x.rotate(-.5);x.globalCompositeOperation="lighter";
    for(let i=0;i<5;i++){let mg=x.createRadialGradient(0,0,0,0,0,W*.8);mg.addColorStop(0,`rgba(200,190,255,${.05+b*.03})`);mg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=mg;x.fillRect(-W,-H*.06*(i+1)/2,W*2,H*.06*(i+1))}
    x.restore();x.globalCompositeOperation="source-over";
    const dune=(yb,amp,f,ph,col)=>{x.beginPath();x.moveTo(0,H);for(let px=0;px<=W;px+=10*D){x.lineTo(px,yb+Math.sin(px/W*f*6.283+ph)*amp+Math.sin(px/W*f*2.1*6.283+ph*1.7)*amp*.4)}x.lineTo(W,H);x.closePath();x.fillStyle=col;x.fill()};
    dune(H*.72,H*.03,1.2,1+t*.01,"#4a2c3d");dune(H*.8,H*.04,.9,2+t*.015,"#33202f");dune(H*.9,H*.05,.7,3+t*.02,"#1d1220");}
  }
  x.globalCompositeOperation="source-over";
  let vg=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");x.fillStyle=vg;x.fillRect(0,0,W,H);
}
let mus=null, retirando=null;

function ajustarOlas(m,valor,segundos){if(!m?.wave)return;const g=m.wave.wg.gain,t=actx.currentTime;g.cancelAndHoldAtTime(t);g.linearRampToValueAtTime(valor,t+segundos)}
function makeReverb(ctx,sec){const len=ctx.sampleRate*sec,buf=ctx.createBuffer(2,len,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}const cv=ctx.createConvolver();cv.buffer=buf;return cv}
window.addEventListener("alma-seleccion",()=>{bMusStop();});
let acompanamientoCargado;
function precargarAcompanamiento(){
 if(!acompanamientoCargado)acompanamientoCargado=fetch(new URL("musica/respirar-acompanamiento.opus",document.baseURI)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(bytes=>new OfflineAudioContext(2,1,48000).decodeAudioData(bytes)).catch(e=>{acompanamientoCargado=null;throw e});
 return acompanamientoCargado;
}
precargarAcompanamiento().catch(()=>{});
function musStart(){
 if(window.MusicaAlma?.activa()||mus)return;
  if(retirando){mus=retirando;retirando=null;clearTimeout(mus.retirar);const t=actx.currentTime;mus.out.gain.cancelAndHoldAtTime(t);mus.out.gain.linearRampToValueAtTime(.9,t+1.5);ajustarOlas(mus,escena==="mar"?.05:0,.45);return}
  try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
  try{actx=actx||(window.WellnessEspejo?WellnessEspejo.contexto():new (window.AudioContext||window.webkitAudioContext)());if(!window.WellnessEspejo && actx.state==="suspended")actx.resume();
    const ctx=actx,out=ctx.createGain(),atenuador=ctx.createGain();
    out.gain.value=0;atenuador.gain.value=1;
    out.connect(atenuador).connect(window.WellnessEspejo?WellnessEspejo.destino("musica",ctx):ctx.destination);
    const dry=ctx.createGain();dry.gain.value=.6;dry.connect(out);
    const bus=dry, nodes=[];
    const fuente=ctx.createBufferSource();fuente.connect(out);nodes.push(fuente);
    let wave=null;
    {const len=ctx.sampleRate*4,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
      const nCruce=Math.round(ctx.sampleRate*.025);for(let i=0;i<nCruce;i++){const a=.5-.5*Math.cos(Math.PI*i/(nCruce-1));d[len-nCruce+i]=d[len-nCruce+i]*(1-a)+d[i]*a}const src=ctx.createBufferSource();src.buffer=buf;src.loopStart=nCruce/ctx.sampleRate;src.loopEnd=len/ctx.sampleRate;src.loop=true;const wf=ctx.createBiquadFilter();wf.type="lowpass";wf.frequency.value=500;const wg=ctx.createGain();wg.gain.value=escena==="mar"?.05:0;src.connect(wf);wf.connect(wg);wg.connect(dry);src.start();wave={src,wg}}
    out.gain.setValueAtTime(0,ctx.currentTime);out.gain.linearRampToValueAtTime(.9,ctx.currentTime+5);
    const sesion=mus={out,atenuador,nodes,wave,bus}; precargarAcompanamiento().then(buf=>{if(mus!==sesion && retirando!==sesion)return;fuente.buffer=buf;fuente.loop=true;fuente.loopStart=2;fuente.loopEnd=buf.duration;fuente.start()}).catch(e=>console.error("Acompañamiento de Respirar",e));

  }catch(e){mus=null}
}
function bell(hz,v,dest){try{const t=actx.currentTime;[1,2.76,5.4,8.9].forEach((m,i)=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=hz*m;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v/(i+1),t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+7/(i*.6+1));o.connect(g);g.connect(dest||(window.WellnessEspejo?WellnessEspejo.destino("musica",actx):actx.destination));o.start(t);o.stop(t+7.5)});}catch(e){}}
function musSwell(up,s){if(mus&&escena==="mar")ajustarOlas(mus,up?.14:.04,s)}
function bMusStop(){
 if(!mus)return;
 const m=mus,t=actx.currentTime;mus=null;retirando=m;
 m.out.gain.cancelAndHoldAtTime(t);m.out.gain.linearRampToValueAtTime(0,t+3);
 m.retirar=setTimeout(()=>{
   if(retirando!==m)return;retirando=null;
   m.nodes.forEach(n=>{try{n.stop()}catch{}});try{m.wave?.src.stop()}catch{}m.out.disconnect();m.atenuador.disconnect();
 },3500);
}
function rnd(n){const a=new Uint32Array(1);const lim=Math.floor(0xFFFFFFFF/n)*n;let x;do{crypto.getRandomValues(a);x=a[0]}while(x>=lim);return x%n}
const shiftM=n=>{const [y,m]=agMonth.split("-").map(Number);const d=new Date(Date.UTC(y,m-1+n,1));agMonth=d.toISOString().slice(0,7);agSel=null;agRender()};
respMenu(RESP,startBreath);
})();
