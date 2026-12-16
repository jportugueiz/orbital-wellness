let propietario=null,pendiente=false;
export function montarGrabacion(panel,acciones){
 const bloque=document.createElement('div');
 bloque.className='mh-grabacion';
 bloque.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;grid-column:1/-1';
 bloque.innerHTML='<button type="button" data-rec aria-pressed="false">● Grabar</button><button type="button" data-download disabled>Descargar</button><small style="grid-column:1/-1" role="status"></small>';
 panel.querySelector('.mh-ajuste').after(bloque);
 const [rec,desc,aviso]=bloque.children;
 let cerrado=false,ocupado=false,timer;
 async function captura(op){
   const r=await fetch('/wellness/grabar/'+op,{method:'POST'});
   if(!r.ok)throw Error('Grabación no disponible. Revisa si hay una transmisión activa.');
   return r.text();
 }
 function actualizar(mensaje){
   const activo=propietario===bloque;
   rec.disabled=ocupado;
   rec.textContent=activo?'■ Finalizar':'● Grabar';
   rec.setAttribute('aria-pressed',String(activo));
   desc.disabled=activo||ocupado||!listo;
   aviso.textContent=mensaje;
 }
 let listo=false;
 function ventana(){
   abrirPanel('Descargar sesión','<div class="descarga-estudio"><label>Formato <select data-formato><option value="mp3">MP3 · 320 kb/s</option><option value="wav">WAV · 24 bits</option></select></label><button type="button" data-guardar>Descargar</button><p role="status">Guardar en Descargas</p></div>');
   const box=document.querySelector('.descarga-estudio'),[sel,btn,info]=box.querySelectorAll('select,button,p');
   btn.onclick=async()=>{
     if(ocupado)return;
     ocupado=btn.disabled=sel.disabled=true;actualizar('Preparando descarga…');info.textContent=aviso.textContent;
     try{const nombre=await captura('descargar-'+sel.value);pendiente=false;info.textContent='En Descargas · '+nombre}
     catch{info.textContent='No se pudo descargar. Vuelve a intentarlo.'}
     finally{ocupado=btn.disabled=sel.disabled=false;actualizar(info.textContent)}
   };
 }
 desc.onclick=ventana;
 function terminada(msg,abrir){
   clearInterval(timer);propietario=null;listo=pendiente=msg==='Lista';ocupado=false;
   actualizar(listo?'Sesión lista para descargar':msg);
   if(listo&&abrir&&!cerrado)ventana();
 }
 async function fin(abrir=true){
   if(propietario!==bloque||ocupado)return;
   ocupado=true;actualizar('Finalizando…');
   try{terminada(await captura('fin'),abrir)}
   catch(e){ocupado=false;actualizar(e.message)}
 }
 rec.onclick=async()=>{
   if(ocupado)return;
   if(propietario===bloque)return fin();
   ocupado=true;actualizar('Preparando…');
   try{
     const estado=await captura('estado');
     if(estado==='Grabando')throw Error('Ya hay otra grabación en curso.');
     if(estado==='Lista'&&(pendiente||!listo)&&!confirm('¿Reemplazar la grabación anterior?'))return;
     if(cerrado)return;
     if(!await acciones.sonar())throw Error('Inicia la canción para grabar.');
     if(cerrado)return;
     const msg=await captura('wav');
     if(msg!=='Grabando')throw Error(msg);
     propietario=bloque;listo=pendiente=false;ocupado=false;actualizar('Grabando…');
     if(cerrado)return fin(false);
     timer=setInterval(async()=>{
       if(ocupado)return;
       try{const m=await captura('estado');if(!ocupado&&propietario===bloque&&m!=='Grabando')terminada(m,true)}catch{}
     },1000);
   }catch(e){aviso.textContent=e.message}
   finally{if(propietario!==bloque){ocupado=false;actualizar(aviso.textContent==='Preparando…'?'':aviso.textContent)}}
 };
 captura('estado').then(m=>{if(!ocupado&&!propietario&&m==='Lista'){listo=true;pendiente=true;actualizar('Sesión disponible')}}).catch(()=>{});
 return {cerrar(){cerrado=true;clearInterval(timer);fin(false)}};
}
