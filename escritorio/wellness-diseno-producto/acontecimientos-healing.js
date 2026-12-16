// Sonidos editoriales del banco Orbital. Los recortes de Extremo vienen del catálogo de Estudio e instrumentos.
const recorte=(id,nombre,tipo="paisaje")=>({nombre,url:"assets/acontecimientos/extremo/"+id+".opus",tipo,nivel:.19});
const antiguo=(archivo,nombre,nivel,tipo="paisaje")=>({nombre,url:"assets/acontecimientos/"+archivo,nivel,tipo});
export const banco={
  tormenta:antiguo("tormenta.mp3","Tormenta",.30),
  trueno:antiguo("trueno.mp3","Trueno distante",.23,"acento"),
  ave:antiguo("ave1.wav","Ave del bosque",.18,"acento"),
  brisa:antiguo("brisa.wav","Ráfaga de aire",.21),
  arroyo:antiguo("arroyo.wav","Agua entre piedras",.20),
  tingsha:antiguo("tingsha_strikes_15.mp3","Tingsha",.14,"resonancia"),
  gong:antiguo("gong_strikes_11.mp3","Gong",.14,"resonancia"),
  ribera:recorte("ribera","A orillas del río"),
  montana:recorte("montana","Arroyo de montaña"),
  arroyoBosque:recorte("arroyoBosque","Arroyo en el bosque"),
  cascada:recorte("cascada","Cascada cercana"),
  palomas:recorte("palomas","Fuente con palomas"),
  goteo:recorte("goteo","Goteo después de la tormenta"),
  lluviaLigera:recorte("lluviaLigera","Lluvia suave"),
  lluviaArroyo:recorte("lluviaArroyo","Lluvia sobre un arroyo"),
  avesCosteras:recorte("avesCosteras","Aves y lluvia en la orilla"),
  viento:recorte("viento","Viento ambiental"),
  grilloNoche:recorte("grilloNoche","Grillo nocturno"),
  grilloCerca:recorte("grilloCerca","Grillo cercano"),
  nocheCampo:recorte("nocheCampo","Noche en el campo"),
  orillaNocturna:recorte("orillaNocturna","Estanque nocturno"),
  fuego:recorte("fuego","Crepitar del fuego"),
  oleajeRocas:recorte("oleajeRocas","Olas contra las rocas"),
  mareaGuijarros:recorte("mareaGuijarros","Marea sobre guijarros"),
  olasArena:recorte("olasArena","Olas en playa de arena"),
  olasSuaves:recorte("olasSuaves","Olas suaves en la orilla"),
  olaAbierta:recorte("olaAbierta","Oleaje mar abierto"),
  cuencoClaro:recorte("cuencoClaro","Cuenco claro","resonancia"),
  cuencoGrave:recorte("cuencoGrave","Cuenco grave","resonancia"),
  tingshaSuave:recorte("tingshaSuave","Tingsha suave","resonancia"),
  gongResonante:recorte("gongResonante","Gong resonante","resonancia"),
  campana:recorte("campana","Campana de meditación","resonancia")
};
const costero=["oleajeRocas","brisa","mareaGuijarros","avesCosteras","olasArena","viento","olasSuaves","lluviaLigera","olaAbierta","goteo","tormenta","trueno"];
const bosque=["ave","brisa","arroyoBosque","cascada","viento","lluviaArroyo","grilloNoche","montana","nocheCampo","goteo","grilloCerca","arroyo"];
const paisaje={
  mar:costero,bosque,
  selva:["ave","cascada","arroyoBosque","lluviaArroyo","brisa","goteo","lluviaLigera","arroyo","grilloNoche","montana","viento","grilloCerca"],
  campo:["nocheCampo","grilloNoche","ribera","ave","viento","brisa","grilloCerca","orillaNocturna","lluviaLigera","fuego","goteo","arroyo"],
  lago_quieto:["orillaNocturna","brisa","ribera","ave","lluviaLigera","goteo","lluviaArroyo","viento","grilloNoche","arroyo","montana","grilloCerca"],
  lluvia_fina:["lluviaLigera","goteo","lluviaArroyo","arroyo","ribera","brisa","viento","avesCosteras","montana","arroyoBosque","tormenta","trueno"],
  desierto_sereno:["viento","brisa","fuego","campana","cuencoGrave","tingshaSuave","grilloNoche","gongResonante","cuencoClaro","grilloCerca","tingsha","gong"],
  templo_silencioso:["tingsha","cuencoClaro","campana","palomas","goteo","cuencoGrave","gong","brisa","tingshaSuave","lluviaLigera","gongResonante","viento"]
};
export const esExtremo=p=>p.intensidad==="Extremo";
export function opciones(p){
  if(esExtremo(p)){
    const candidatos=paisaje[p.paisaje]??bosque;
    return p.intencion==="Dormir"?candidatos.filter(id=>!["tormenta","trueno"].includes(id)):candidatos;
  }
  if(p.intencion==="Dormir")return ["mar","desierto_sereno"].includes(p.paisaje)?["brisa"]:p.paisaje==="templo_silencioso"?["tingsha"]:["arroyo","brisa"];
  if(p.paisaje==="mar")return ["brisa","tormenta","trueno"];
  if(p.paisaje==="lluvia_fina")return ["tormenta","trueno","arroyo"];
  if(["bosque","selva","campo"].includes(p.paisaje))return ["ave","brisa","arroyo"];
  if(p.paisaje==="lago_quieto")return ["arroyo","brisa","ave"];
  return p.paisaje==="desierto_sereno"?["brisa","tingsha"]:["tingsha","gong"];
}
export function paleta(p){
  if(p.sonido===null)return [];
  const ids=opciones(p);
  if(Array.isArray(p.sonidos)){
    const elegidos=[...new Set(p.sonidos)].filter(id=>ids.includes(id));
    if(elegidos.length===(esExtremo(p)?10:ids.length))return elegidos;
  }
  if(!esExtremo(p))return ids;
  const paso=Math.abs(p.semilla||0)%ids.length;
  return [...ids.slice(paso),...ids.slice(0,paso)].slice(0,10);
}

export function plan(p,duraciones){
  const ids=paleta(p),salida=[];
  if(!ids.length)return salida;
  const extremo=esExtremo(p),total=p.minutos*60,libres=[0,0,0],semilla=Math.abs(p.semilla||0);
  const primeros=[.05,1.45,3.1,5.45,8.35,12.4,17.15,23.35,31.8,41.7];
  const paso=p.intensidad==="Envolvente"?23:p.intensidad==="Medio"?35:49;
  let columna=0,previo="",t=extremo?primeros[0]:3;
  for(let i=0;t<total-1;i++) {
    // Por vuelta suenan las diez pistas aprobadas una vez; las vueltas siguientes rotan el orden.
    if(i%ids.length===0&&i>0)columna=(columna+Math.max(1,Math.floor(ids.length/2)-2))%ids.length;
    if(i%ids.length===0&&ids[columna]===previo&&ids.length>1)columna=(columna+1)%ids.length;
    const id=ids[(i+columna)%ids.length];
    const slot=libres.findIndex(tiempo=>tiempo<=t);
    const canal=slot>=0?slot:libres.indexOf(Math.min(...libres));
    const inicio=Math.max(t,libres[canal]);
    const archivo=duraciones[id]||8;
    const duracion=Math.min(archivo,extremo?4.8+(i%4)*.8:id==="tormenta"?17:11,total-inicio);
    if(duracion<.25)break;
    const offset=extremo&&banco[id].tipo==="paisaje"?Math.max(0,archivo-duracion)*((i*7+semilla)%11)/13:0;
    salida.push({id,slot:canal,origen:(i*137.5+semilla*37)%360-180,
      inicio,duracion,offset,entrada:Math.min(extremo?.23:.65,duracion/4),salida:Math.min(extremo?.7:1.2,duracion/3)});
    libres[canal]=inicio+duracion+.06;
    previo=id;
    t=extremo?(i+1<primeros.length?primeros[i+1]:inicio+12+(i*13+semilla)%9):inicio+paso+(semilla%3)*1.5;
  }
  return salida;
}

function nivelDelRecorte(audio,id,p){
  if(!esExtremo(p))return banco[id].nivel;
  let pico=0,suma=0,n=0;
  for(let c=0;c<audio.numberOfChannels;c++){
    const muestras=audio.getChannelData(c);
    for(let i=0;i<muestras.length;i++){
      const v=Math.abs(muestras[i]);pico=Math.max(pico,v);
      if(i%8===0){suma+=v*v;n++}
    }
  }
  const rms=Math.sqrt(suma/Math.max(1,n));
  const limite=p.intencion==="Dormir"?.038:.064;
  return Math.min(3,.24/Math.max(.001,pico),limite/Math.max(.001,rms));
}

export async function preparar(r,p,ask){
  const ids=paleta(p);
  r.acontecimientos=[];r.historialEventos=[];
  if(!ids.length)return;
  const entradas=await Promise.all(ids.map(async id=>{
    const resp=await fetch(banco[id].url);
    if(!resp.ok)throw Error("Falta el sonido "+banco[id].nombre);
    const audio=nivelarOrbital(await r.ctx.decodeAudioData(await resp.arrayBuffer()),banco[id].url);
    return [id,{audio,nivel:nivelDelRecorte(audio,id,p)}];
  }));
  const buffers=Object.fromEntries(entradas);
  const canales=[];
  for(let slot=0;slot<3;slot++){
    await ask({stream:2+slot});
    const g=r.ctx.createGain();g.gain.value=+document.getElementById("eventLevel").value/100;
    g.connect(r.motor,0,2+slot);canales.push(g);
  }
  r.fadersEventos=canales;
  r.planEventos=plan(p,Object.fromEntries(entradas.map(([id,{audio}])=>[id,audio.duration])));
  r.programarEventos=(offset,zero)=>{
    let indice=0;
    r.agendar=()=>{
    while(indice<r.planEventos.length){
      const e=r.planEventos[indice];
      if(e.inicio-offset+zero>r.ctx.currentTime+2)break;
      indice++;
      if(e.inicio+e.duracion<=offset)continue;
      const src=r.ctx.createBufferSource(),forma=r.ctx.createGain();
      src.buffer=buffers[e.id].audio;
      src.connect(forma).connect(canales[e.slot]);
      const salto=Math.max(0,offset-e.inicio),inicio=zero+Math.max(0,e.inicio-offset),dur=e.duracion-salto;
      const nivel=buffers[e.id].nivel;
      if(r.campoNativo){
        const subida=Math.max(.001,Math.min(e.entrada,dur/4)),bajada=Math.max(.001,Math.min(e.salida,dur/3));
        forma.nivelEn=t=>nivel*Math.max(0,Math.min(1,(t-inicio)/subida,(inicio+dur-t)/bajada));
      }
      forma.gain.setValueAtTime(0,inicio);
      forma.gain.linearRampToValueAtTime(nivel,inicio+Math.min(e.entrada,dur/4));
      forma.gain.setValueAtTime(nivel,inicio+dur-Math.min(e.salida,dur/3));
      forma.gain.linearRampToValueAtTime(0,inicio+dur);
      src.start(inicio,salto+e.offset,dur);
      src.onended=()=>{src.disconnect();forma.disconnect()};
      r.acontecimientos.push({...e,s:src});
    }
    };
    r.agendar();

  };
}

export function actualizar(r,t){
  r.agendar?.();
  const nivel=+document.getElementById("eventLevel").value/100;
  for(const g of r.fadersEventos??[]){
    if(r.campoNativo)g.gain.value+=(nivel-g.gain.value)*.58;
    else g.gain.setTargetAtTime(nivel,r.ctx.currentTime,.08);
  }
  const items=[];
  for(const e of r.acontecimientos){
    if(t<e.inicio-.07||t>=e.inicio+e.duracion)continue;
    if(t>=e.inicio&&!e.notificado){
      e.notificado=true;
      r.historialEventos.push({id:e.id,segundo:t});
    }
    const u=Math.max(0,(t-e.inicio)/e.duracion),params=new Array(45).fill(0);
    params.splice(36,9,20,20000,0,1,e.origen+180*u,9+23*Math.sin(Math.PI*u),1.5+.3*Math.sin(Math.PI*u),.7,1);
    items.push({row:"w"+(2+e.slot),when:Math.max(0,r.ctx.currentTime-(r.t0??r.ctx.currentTime)),params});
  }
  return items;
}

