/* Controles de práctica: la vista ampliada contiene únicamente la posición. */
(()=>{
 const iniciar=()=>{
 const stage=document.getElementById('chStage');
 if(stage&&!document.getElementById('chakra-ampliar')){
 const b=document.createElement('button');b.id='chakra-ampliar';b.type='button';b.textContent='Ampliar posición';b.className='iconbtn';b.style.cssText='width:auto;padding:10px 18px;margin:10px 0';
 b.onclick=()=>{
   if(document.getElementById('chakra-escena-ampliada'))return;
   const anchor=document.createComment('posición original de la escena chakra');
   stage.before(anchor);
   const previousStyle=stage.getAttribute('style');
   const d=document.createElement('dialog');d.id='chakra-escena-ampliada';
   d.setAttribute('aria-label','Escena viva de Chakras ampliada');
   d.style.cssText='border:0;padding:0;background:#080e18;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;overflow:hidden;color:white';
   const toolbar=document.createElement('div');toolbar.style.cssText='height:56px;display:flex;align-items:center;justify-content:flex-end;padding:0 20px;box-sizing:border-box';
   const close=document.createElement('button');close.type='button';close.textContent='Cerrar ampliación';close.style.cssText='padding:10px 20px';close.onclick=()=>d.close();toolbar.append(close);
   const viewport=document.createElement('div');viewport.style.cssText='height:calc(100% - 56px);display:flex;align-items:center;justify-content:center';
   // Move the renderer itself: cloning a canvas loses its live lights and identity.
   stage.style.cssText='position:relative;flex:none;width:min(100vw,calc(100dvh - 56px));height:min(100vw,calc(100dvh - 56px));max-width:none;aspect-ratio:1;margin:0;overflow:hidden';
   viewport.append(stage);d.append(toolbar,viewport);document.body.append(d);
   d.addEventListener('close',()=>{anchor.replaceWith(stage);if(previousStyle===null)stage.removeAttribute('style');else stage.setAttribute('style',previousStyle);d.remove();b.focus();},{once:true});
   d.showModal();
 };stage.after(b);
 }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
 const indicador=setInterval(()=>{
 const b=document.getElementById('chMus');if(!b)return;
 const e=window.IAH_DBG?.(),sonando=!!e?.musOn;
 b.style.borderColor=sonando?'#54d69b':'#b95d63';b.style.boxShadow=sonando?'inset 4px 0 #54d69b':'inset 4px 0 #b95d63';
 b.setAttribute('aria-pressed',String(sonando));b.title=sonando?'Música sonando. Pulsa para detener.':'Música detenida. Pulsa para escuchar.';
 },250);
 window.addEventListener('pagehide',()=>clearInterval(indicador),{once:true});
})();
if(document.body.dataset.area==="respiracion"){
  const claves=["Dos inhalaciones y una salida larga","Inhala y exhala al mismo ritmo","Dedica más tiempo a soltar el aire","Inhala 4 · sostén 7 · exhala 8","Cuatro fases de cuatro segundos","Exhala con un zumbido suave","Siente el apoyo de tus pies"];
  const completar=()=>{
    const botones=[...document.querySelectorAll(".respiraciones button")];
    if(botones.length!==claves.length)return false;
    botones.forEach((b,i)=>{if(b.querySelector(".resp-clave"))return;const detalle=document.createElement("span");detalle.className="resp-clave";detalle.textContent=claves[i];b.querySelector("small").before(detalle)});
    return true;
  };
  if(!completar()){const observar=new MutationObserver(()=>{if(completar())observar.disconnect()});observar.observe(document.body,{childList:true,subtree:true})}
}
(()=>{
 const zona=document.body.dataset.area;
 const destinos={yoga:".mv-ply-top",mudras:"#tanGuia",chakras:"#chInfo .drow, #chakra-escena-ampliada > div:first-child",respiracion:".b-ctrl"};
 if(!destinos[zona])return;
 function actualizar(){
   const id=window.MusicaAlma?.pista();
   document.querySelectorAll(".elegir-musica-local").forEach(b=>{
     b.textContent=id?"Cambiar música":"Elegir música";
     b.setAttribute("aria-pressed",String(!!id));
   });
 }
 function abrir(){
   const d=document.createElement("dialog");d.className="selector-musica-practica";
   const cerrar=document.createElement("button");cerrar.textContent="Volver a la práctica";cerrar.onclick=()=>d.close();
   parent.bibliotecaAlma(d,()=>window.MusicaAlma);
   d.append(cerrar);(document.fullscreenElement||document.body).append(d);
   d.onclose=()=>{d.remove();actualizar();parent.document.dispatchEvent(new CustomEvent("estado-musica-alma",{detail:!!window.MusicaAlma?.activa()}))};
   d.showModal();
 }
 function montar(destino){
   const alLado=destino.matches("#chMedC,#tanGuia");
   if(alLado?destino.nextElementSibling?.classList.contains("elegir-musica-local"):destino.querySelector(".elegir-musica-local"))return;
   const b=document.createElement("button");b.type="button";b.className="iconbtn elegir-musica-local";b.onclick=abrir;
   if(alLado)destino.after(b);else destino.append(b);
   const panel=document.createElement("div");panel.className="niveles-practica";
   for(const [rol,nombre] of [["voz","Voz"],["musica","Música"]]){
     const label=document.createElement("label"),control=document.createElement("input"),titulo=document.createElement("span"),valor=document.createElement("output");
     titulo.textContent=nombre;control.type="range";control.min="0";control.max="100";control.step="1";control.dataset.nivel=rol;
     control.setAttribute("aria-label","Volumen de "+nombre.toLowerCase());
     control.value=Math.round((window.WellnessEspejo?.nivel(rol)??1)*100);valor.value=control.value+"%";
     control.oninput=()=>{
       window.WellnessEspejo?.ajustarNivel(rol,Number(control.value)/100);
       document.querySelectorAll(".niveles-practica input[data-nivel='"+rol+"']").forEach(otro=>{
         otro.value=control.value;otro.nextElementSibling.value=control.value+"%";
       });
     };
     label.append(titulo,control,valor);panel.append(label);
   }
   b.after(panel);
   actualizar();
 }
 const selector=destinos[zona];
 document.querySelectorAll(selector).forEach(montar);
 new MutationObserver(changes=>{for(const c of changes)for(const n of c.addedNodes){
   if(n.nodeType!==1||n.classList.contains("elegir-musica-local"))continue;
   if(n.matches(selector))montar(n);n.querySelectorAll(selector).forEach(montar);
 }}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener("alma-seleccion",actualizar);
})();
