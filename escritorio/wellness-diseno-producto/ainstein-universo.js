globalThis.AInsteinWellness=(()=>{function dirigirCampo8D({pistas,banco,bpm,energiaAnterior=0,frase=0}){
  if(!Array.isArray(pistas)||pistas.length>36||!Array.isArray(banco)||banco.length>128||
    !Number.isFinite(bpm)||bpm<=0||!Number.isSafeInteger(frase)||frase<0)throw Error('Estado de campo inválido.');
  const activas=pistas.filter(t=>Number.isFinite(t.nivel)&&t.nivel>.002&&!t.mute);
  if(!activas.length)return {autor:'AInstein',movimientos:[],espera:.35,energia:0};
  const energia=Math.sqrt(activas.reduce((s,t)=>s+t.nivel*t.nivel,0));
  const subida=energiaAnterior>.005&&energia>energiaAnterior*1.4;
  const suave=!subida&&(energia<.12||energia<energiaAnterior*.8);
  const elegibles=banco.filter(m=>typeof m.id==='string'&&Number.isFinite(m.seconds)&&m.seconds>0);
  const familias=suave?['Profundidad','Altura','Órbitas']:['Órbitas','Altura'];
  const preferidos=elegibles.filter(m=>familias.includes(m.family));
  const pool=preferidos.length?preferidos:elegibles;
  if(!pool.length)throw Error('El banco de movimientos está vacío.');
  const principal=pool[frase%pool.length],voz=activas.find(t=>/voz|vocal|voice/i.test(t.rol));
  const figura=voz&&frase%2?voz:subida?[...activas].sort((a,b)=>b.nivel-a.nivel)[0]:null;
  const gesto=elegibles.find((m,i)=>i>=frase%elegibles.length&&m.id!==principal.id)||principal;
  const movimientos=activas.map(t=>({id:t.id,preset:(t===figura?gesto:principal).id}));
  return {autor:'AInstein',energia,movimientos,espera:Math.max(principal.seconds,240/bpm*(suave?4:2))};
}
;function formacion(act,expuesto,ventaja,umbral){if(!act.length)return "reposo";return act.length===1||expuesto||ventaja>=umbral?"solo:"+act[0]:"bloques"}function planificarPad(disponibles,banco,perfil,bpm,frase,historial){
  if(!disponibles.length)return null;
  const destacados=disponibles.filter(s=>/cuenco|bowl|didg|didj|quena|charango/i.test(s.label+" "+s.inst));
  const candidatos=perfil==="healing"&&destacados.length&&frase%2===0?destacados:disponibles;
  const ultimoTurno=id=>historial.map(h=>h.source).lastIndexOf(id);
  const fuente=candidatos.reduce((a,b)=>ultimoTurno(a.id)<=ultimoTurno(b.id)?a:b);
  const formas=banco.filter(m=>perfil!=="frequency"||["Altura","Profundidad","Órbitas"].includes(m.family));
  const suaves=formas.filter(m=>["Profundidad","Altura","Órbitas"].includes(m.family));
  const lista=suaves.length?suaves:formas;
  if(!lista.length)return null;
  const figura=lista[frase%lista.length];
  return {fuente,id:figura.id,seconds:Math.max(perfil==="frequency"?48:32,figura.seconds,960/bpm)};
}
function bloques(orden){
  const grupos=[[],[]];
  orden.forEach((pista,i)=>grupos[i%2].push(pista));
  return grupos.filter(g=>g.length);
}
return Object.freeze({dirigirCampo8D,formacion,planificarPad,bloques})})();