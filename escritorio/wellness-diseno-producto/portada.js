document.body.dataset.orbital='estudio';
const portada=el("portada"),inicio=el("volverInicio");
const practicas={instrumentos:"Instrumentos sagrados",respiracion:"Respirar",chakras:"Chakras",mudras:"Mudras",yoga:"Yoga"};
const nombresZona = { ...zoneNames, ...practicas, alma:"Música para el alma", universo:"El universo" };
const interior = el("zonaInterior");
let zonaActual = "", salirZona;

function mostrarArea(key) {
  const anterior = zonaActual;
  if (salirZona) salirZona();
  if (anterior === "healing") { if(document.body.hasAttribute("data-musica-mesa")) globalThis.cerrarMesaMusica?.(); pause(); }
  salirZona = null;
  const anteriorMarco=interior.querySelector("iframe:not([data-saliendo])");
  const esperaSalida=anteriorMarco?.contentWindow?.WellnessEspejo?.despedir();
  if(esperaSalida){
    anteriorMarco.hidden=true;
    anteriorMarco.dataset.saliendo="true";
    // Mantener el documento conectado hasta que termine el fade de su motor.
    for(const hijo of [...interior.children])if(!hijo.dataset.saliendo)hijo.remove();
    setTimeout(()=>anteriorMarco.remove(),typeof esperaSalida==="number"?esperaSalida:450);
  }else for(const hijo of [...interior.children])if(!hijo.dataset.saliendo)hijo.remove();
  zonaActual = key;
  document.body.dataset.orbital=key||"estudio";
  const vista = !key ? "inicio" : key === "healing" ? "sesion" : "zona";
  document.body.dataset.vista = vista;
  interior.hidden = vista !== "zona";
  inicio.hidden = !key;
  el("volverSeccion").hidden = true;
  inicio.textContent="Salir a portada";
  el("emitirHealing").hidden=key!=="healing";
  el("musicaPractica").hidden = !practicas[key];
  indicarMusica(false);
  el("nombreZona").hidden = !key;
  el("nombreZona").textContent = nombresZona[key] || "";
  if (!key) {
    portada.querySelector('[data-abrir="' + anterior + '"]')?.focus();
    return;
  }
  if (key === "healing") {
    dimensionarSonidos();
  } else if (practicas[key] || key === "alma" || key === "universo") {
    const marco = document.createElement("iframe");
    marco.title = nombresZona[key];
    marco.allowFullscreen = true;
    if(key==="universo")marco.allow="accelerometer; gyroscope; magnetometer";
    if(key==="instrumentos")marco.allow="accelerometer; gyroscope; microphone";
    marco.src = (key==="instrumentos"?"practica-instrumentos.html":key==="alma"?"practica-alma.html":"practica.html")+"?skin=" + document.body.dataset.skin + "#" + key;
    interior.prepend(marco);
    marco.addEventListener("load",()=>{observarNavegacion(marco);actualizarNavegacion()});
    if(key==="alma"){
      marco.hidden=true;
      const panel=document.createElement("section"); interior.append(panel);
      bibliotecaAlma(panel,()=>marco.contentWindow.MusicaAlma);
    }
  } else {
    const area = document.createElement("section");
    area.className = "zona-producto";
    interior.append(area);
    salirZona = mostrarZonaProducto(key, area);
  }
  inicio.focus({preventScroll:true});
}
function leerRuta() {
  const key = location.hash.slice(1);
  return Object.hasOwn(nombresZona, key) ? key : "";
}
function irAlInicio() {
  if (history.state?.desdePortada) { history.replaceState(null,"",location.pathname+location.search); mostrarArea(""); }
  else {
    history.replaceState(null, "", location.href.split("#")[0]);
    mostrarArea("");
  }
}
inicio.onclick = irAlInicio;
portada.addEventListener("click", e => {
  const key = e.target.closest("[data-abrir]")?.dataset.abrir;
  if (!key || !Object.hasOwn(nombresZona, key)) return;
  history.pushState({desdePortada:true}, "", "#" + key);
  mostrarArea(key);
});
window.addEventListener("popstate", () => mostrarArea(leerRuta()));
window.addEventListener("message", e => {
  if (e.source !== interior.querySelector("iframe:not([data-saliendo])")?.contentWindow) return;
  if (e.data?.tipo === "wellness-abrir-healing" && zonaActual === "instrumentos") {
    history.pushState({desdePortada:true}, "", "#bano");
    mostrarArea("bano");
    return;
  }
  if (e.data?.tipo === "wellness-salir-universo" && zonaActual === "universo") irAlInicio();
  else if (e.data?.tipo === "wellness-inicio") irAlInicio();
});
if (leerRuta()) mostrarArea(leerRuta());

function destinoVolver(){
 if(zonaActual==='healing'&&document.body.hasAttribute('data-musica-mesa'))return {nombre:'Volver a Sound Healing',accion:()=>globalThis.cerrarMesaMusica?.()};
 const w=interior.querySelector('iframe:not([data-saliendo])')?.contentWindow,d=w?.document;if(!d)return null;
 const visible=s=>{const e=d.querySelector(s);return e?.checkVisibility()?e:null};
 if(zonaActual==='respiracion'&&d.querySelector('#breath.open'))return {nombre:'Volver a respiraciones',accion:()=>visible('#bStop')?.click()};
 for(const [sel,nombre] of [['#tanBack','Volver a mudras'],['#ssBack','Volver a instrumentos'],['[data-a="volverCurso"]','Volver al curso'],['[data-a="salir"]','Volver a Yoga'],['[data-a="inicio"]','Volver a Yoga']]){const e=visible(sel);if(e)return {nombre,accion:()=>e.click()}}
 return null;
}
function actualizarNavegacion(){const b=el('volverSeccion'),destino=destinoVolver();b.hidden=!destino;if(destino)b.textContent=destino.nombre;}
function observarNavegacion(marco){const d=marco.contentDocument;if(!d)return;const observer=new MutationObserver(actualizarNavegacion);observer.observe(d.body,{subtree:true,attributes:true,attributeFilter:['class','hidden'],childList:true});marco.addEventListener('load',()=>observer.disconnect(),{once:true});}
el('volverSeccion').onclick=()=>{destinoVolver()?.accion();actualizarNavegacion()};
window.addEventListener('wellness-navegacion',actualizarNavegacion);
el("musicaPractica").onclick=()=>{
  const d=document.createElement("dialog"), cerrar=document.createElement("button");
  cerrar.textContent="Volver a la práctica"; cerrar.onclick=()=>d.close();
  bibliotecaAlma(d,()=>interior.querySelector("iframe:not([data-saliendo])")?.contentWindow.MusicaAlma);
  d.append(cerrar); document.body.append(d); d.onclose=()=>d.remove(); d.showModal();
};

function indicarMusica(activa) {
  const boton=el("musicaPractica");
  boton.dataset.sonando=String(activa);
  boton.textContent=activa?"♫ Música encendida":"♫ Elegir música";
}
document.addEventListener("estado-musica-alma",e=>indicarMusica(e.detail));

