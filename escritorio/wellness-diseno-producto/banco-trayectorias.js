export function fichaTrayectoria(ruta, seleccionar, etiqueta=ruta.label){
  const boton=document.createElement("button");
  boton.type="button";boton.dataset.ruta=ruta.id;boton.setAttribute("aria-label",ruta.label);
  const nombre=document.createElement("span");nombre.textContent=etiqueta;boton.append(nombre);
  const dibujo=svg(boton,"svg",{viewBox:"0 0 100 64","aria-hidden":"true"});
  const rad=Math.PI/180;
  const d=ruta.frames.map(([az,el,r],i)=>(i?"L":"M")+(50+13*r*Math.sin(az*rad)).toFixed(1)+" "+(32-8*r*Math.cos(az*rad)-el*.19).toFixed(1)).join("");
  svg(dibujo,"path",{d,fill:"none",stroke:"currentColor","stroke-width":2});
  const [az,alt,r]=ruta.frames[0];
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){
    svg(dibujo,"circle",{r:3,fill:"currentColor",cx:50+13*r*Math.sin(az*rad),cy:32-8*r*Math.cos(az*rad)-alt*.19});
  }else{
    const dot=svg(dibujo,"circle",{r:3,fill:"currentColor"});
    svg(dot,"animateMotion",{path:d,dur:"6s",repeatCount:"indefinite"});
  }
  boton.onclick=()=>seleccionar(ruta);return boton;
}
export function abrirBanco(banco,seleccionar,actual){
  abrirPanel("Banco de movimientos",'<div class="estudio-banco"><label>Familia <select data-familias></select></label><div class="estudio-figuras"></div></div>');
  const contenedor=document.querySelector(".estudio-banco"),filtro=contenedor.querySelector("select"),lista=contenedor.lastElementChild;
  for(const familia of new Set(banco.map(b=>b.ruta.family)))filtro.add(new Option(familia,familia));
  if(actual)filtro.value=actual.family;
  function dibujar(){
    const botones=banco.filter(b=>b.ruta.family===filtro.value).map(({ruta})=>{
      const b=fichaTrayectoria(ruta,r=>{seleccionar(r);cerrarPanel()});
      b.setAttribute("aria-pressed",String(actual?.id===ruta.id));return b;
    });
    lista.replaceChildren(...botones);
  }
  filtro.onchange=dibujar;dibujar();
}
