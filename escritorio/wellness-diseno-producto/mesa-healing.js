import {montarGrabacion} from "./grabacion-healing.js";
const xmlns = "http://www.w3.org/2000/svg";

const familias = {"Voz principal":"voz",Coros:"coros","Batería":"bateria",Bajo:"bajo",Guitarra:"guitarra",Teclado:"teclado","Percusión":"percusion",Cuerdas:"cuerdas",Sintetizador:"sintetizador",Otros:"otros",Metales:"metales",Vientos:"vientos"};

const reloj = seg => Math.floor(seg/60) + ":" + String(Math.floor(seg)%60).padStart(2,"0");

const foto = pista => {
  const tipo=familias[pista.name];
  if(tipo==="sintetizador")return "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3CradialGradient%20id%3D%22v%22%3E%3Cstop%20stop-color%3D%22%23563786%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23100c29%22/%3E%3C/radialGradient%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2250%22%20fill%3D%22url%28%23v%29%22/%3E%3Cpath%20d%3D%22M12%2050h8V30h20v40h20V30h20v20h8%22%20stroke%3D%22%239df4ff%22%20stroke-width%3D%225%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20fill%3D%22none%22/%3E%3C/svg%3E";
  if(!tipo||tipo==="otros")return "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3CradialGradient%20id%3D%22v%22%3E%3Cstop%20stop-color%3D%22%23563786%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23100c29%22/%3E%3C/radialGradient%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2250%22%20fill%3D%22url%28%23v%29%22/%3E%3Cpath%20d%3D%22M15%2050v1M25%2040v20M35%2028v44M45%2018v64M55%2034v32M65%2025v50M75%2039v22M85%2050v1%22%20stroke%3D%22%239df4ff%22%20stroke-width%3D%225%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20fill%3D%22none%22/%3E%3C/svg%3E";
  return "assets/healing/instrumentos/" + tipo + ".webp";
};

const centro=280, vista=560;

const dentro=(v,min,max)=>Math.max(min,Math.min(max,v));

export function estiloMesa() {

  if (document.getElementById("estilo-mesa-healing")) return;

  const css = document.createElement("link");

  css.id="estilo-mesa-healing"; css.rel="stylesheet"; css.href="mesa-healing.css";

  document.head.append(css);

}



export function mostrarCanciones(catalogo, elegir, actual) {

  abrirPanel("Elegir canción", '<div class="mh-catalogo"></div>');

  const lista = document.querySelector(".mh-catalogo");

  for (const tema of catalogo) {

    const b=document.createElement("button");

    b.type="button"; b.dataset.elegirCancion=tema.name;

    b.setAttribute("aria-pressed",String(tema.id===actual));

    const nombre=document.createElement("strong"), datos=document.createElement("small");

    nombre.textContent=tema.name;

    datos.textContent=reloj(Math.max(...tema.tracks.map(t=>t.frames))/48000)+" · "+tema.tracks.length+" instrumentos";

    b.append(nombre,datos);

    b.onclick=()=>{cerrarPanel();elegir(tema)};

    lista.append(b);

  }

}



export function montarMesa(tema, pistas, acciones) {

  const dial=document.getElementById("dial"), inspector=document.querySelector(".inspector");

  const capa=document.createElementNS(xmlns,"g");

  capa.id="instrumentosMesa";

  dial.append(capa);

  const panel=document.createElement("section");

  panel.className="mh-mesa";

  panel.innerHTML='<header><h1></h1><button type="button" data-cambiar>Cambiar canción</button></header>'+

    '<div class="mh-modos" role="group" aria-label="Quién mueve los instrumentos"><button type="button" data-mode="Auto">Auto</button><button type="button" data-mode="Manual">Manual</button></div>'+

    '<div class="mh-buses"><label>Voz <output>100 %</output><input data-bus="voz" type="range" min="0" max="100" value="100" aria-label="Volumen de voz"></label><label>Música <output>100 %</output><input data-bus="musica" type="range" min="0" max="100" value="100" aria-label="Volumen de música"></label></div>'+

    '<p data-ayuda></p><div class="mh-ajuste"><div class="mh-actual"><img alt=""><label>Instrumento<select data-track aria-label="Instrumento seleccionado"></select></label></div>'+

    '<label>Volumen del instrumento<input type="range" data-vol min="0" max="100"></label>'+

    '<div class="mh-coordenadas" hidden><label>Dirección<input data-az type="range" min="-180" max="180"></label><label>Altura<input data-el type="range" min="-70" max="70"></label><label>Distancia<input data-r type="range" min=".6" max="4" step=".05"></label></div>'+

    '<button type="button" data-solo aria-pressed="false">Solo este instrumento</button></div><p data-info role="status"></p>';

  inspector.prepend(panel);

  const q=s=>panel.querySelector(s);

  q("h1").textContent=tema.name;

  const selector=q("[data-track]");

  const banco=document.createElement("div");

  banco.className="mh-directos";banco.setAttribute("role","group");banco.setAttribute("aria-label","Instrumentos");

  q(".mh-actual").after(banco);

  pistas.forEach((t,i)=>{

    const b=document.createElement("button");b.type="button";b.textContent=t.name;b.title=t.name;

    b.onclick=()=>{selector.value=i;selector.onchange()};

    banco.append(b);

  });

  pistas.forEach((t,i)=>selector.add(new Option(t.name,i)));

  selector.onchange=()=>{

    const i=+selector.value;

    acciones.seleccionar(i);

    capa.insertBefore(fichas[i].g,rotulos);

    rotulos.append(fichas[i].label);

  };

  for(const fader of panel.querySelectorAll("[data-bus]")){

    const existe=pistas.some(t=>t.grupo===fader.dataset.bus);

    fader.disabled=!existe;

    if(!existe)fader.previousElementSibling.textContent="Sin pista";

    fader.oninput=()=>{fader.previousElementSibling.textContent=fader.value+" %";acciones.bus(fader.dataset.bus,+fader.value)};

  }

  q("[data-cambiar]").onclick=()=>document.getElementById("musica8dBoton").click();

  panel.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>acciones.modo(b.dataset.mode));

  q("[data-solo]").onclick=acciones.solo;

  for(const key of ["vol","az","el","r"])q("[data-"+key+"]").oninput=e=>acciones.ajustar(key,+e.target.value);

  let factor=1,ancho=0,radio=0,compacto=false,huellas=[],arrastre=null,manual=false,actual=0;

  function svg(tag,attrs,padre) {

    const n=document.createElementNS(xmlns,tag);

    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);

    padre.append(n);return n;

  }

  const rotulos=svg("g",{class:"mh-rotulos","aria-hidden":"true","pointer-events":"none"},capa);

  const fichas=pistas.map((t,i)=>{

    const g=svg("g",{"data-pista-mesa":i,role:"button",tabindex:"0","aria-label":t.name,class:"mh-ficha"},capa);

    const linea=svg("line",{class:"mh-lazo"},g);

    const origen=svg("circle",{class:"mh-origen",r:3},g);

    const defs=svg("defs",{},g), clip=svg("clipPath",{id:"mh-clip-"+i},defs), mask=svg("circle",{},clip);

    const toque=svg("rect",{class:"mh-toque",fill:"transparent"},g);

    const punto=svg("circle",{class:"mh-aro"},g), img=svg("image",{href:foto(t),"clip-path":"url(#mh-clip-"+i+")",preserveAspectRatio:"xMidYMid slice"},g);

    const label=svg("text",{class:"mh-nombre","text-anchor":"middle","data-rotulo-pista":i},rotulos);

    label.textContent=t.name;

    g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();acciones.seleccionar(i)}};

    g.onclick=e=>{if(e.detail===0)acciones.seleccionar(i)};

    g.onpointerdown=e=>{

      if((e.pointerType==="mouse"&&e.button!==0)||!e.isPrimary||arrastre)return;

      acciones.seleccionar(i);

      

      const pt=local(e), origen=proyectar(t);

      arrastre={i,id:e.pointerId,x:e.clientX,y:e.clientY,dx:origen.x-pt.x,dy:origen.y-pt.y,desplazado:false};

      dial.setPointerCapture(e.pointerId);

      e.preventDefault();

    };

    return {g,linea,origen,punto,img,mask,label,toque};

  });

  capa.append(rotulos);

  const eventos=new AbortController();

  function soltar(e){

    if(!arrastre||e&&e.pointerId!==arrastre.id)return;

    const id=arrastre.id;arrastre=null;

    if(dial.hasPointerCapture(id))dial.releasePointerCapture(id);

  }

  dial.addEventListener("pointermove",e=>{

    if(arrastre?.id!==e.pointerId)return;

    if(!arrastre.desplazado&&Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<4)return;

    if(!manual)acciones.modo("Manual");
      arrastre.desplazado=true;

    const p=local(e),x=p.x+arrastre.dx-centro,y=centro-p.y-arrastre.dy;

    acciones.mover(arrastre.i,Math.atan2(x,y)*180/Math.PI,dentro(Math.hypot(x,y)/54,0,4));

  },{signal:eventos.signal});

  for(const evento of ["pointerup","pointercancel","lostpointercapture"])

    dial.addEventListener(evento,soltar,{signal:eventos.signal});

  function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.getScreenCTM().inverse())}

  function alturaCalibrada(grados){
    const e=Math.max(-90, Math.min(90, grados));
    if(e>=45)return e;
    const inferior=e<0, ancho=inferior?90:45, u=inferior?(e+90)/90:e/45, v=1-u;
    const desde=inferior?-90:-38, hasta=inferior?-38:45;
    const m0=inferior?52/90:.6868, m1=inferior?.6868:1;
    return v*v*(1+2*u)*desde + u*u*(3-2*u)*hasta + ancho*u*v*(v*m0-u*m1);
  }
  function proyectar(t){
    const a=t.az*Math.PI/180;
    const altura=manual?t.el:alturaCalibrada(t.el);
    const horizontal=54*t.r*Math.cos(altura*Math.PI/180);
    return {x:280+horizontal*Math.sin(a), y:280-horizontal*Math.cos(a)};
  }

  function dibujar(){

    if(!ancho)return;

    const posiciones=pistas.map(proyectar);

    // Las fichas pueden compartir la misma posición y cruzarse libremente.

    const visibles=posiciones;

    fichas.forEach(({g,linea,origen,label},i)=>{

      const real=posiciones[i],p=visibles[i],transform="translate("+p.x+" "+p.y+")";g.setAttribute("transform",transform);

      label.setAttribute("transform",transform);

      const x=real.x-p.x,y=real.y-p.y,separados=Math.hypot(x,y)>radio;

      linea.setAttribute("x2",x);linea.setAttribute("y2",y);

      origen.setAttribute("cx",x);origen.setAttribute("cy",y);

      origen.style.display=separados?"":"none";

      linea.style.display=separados?"":"none";

    });

  }

  function ajustarTamano(){

    ancho=dial.getBoundingClientRect().width; if(!ancho)return;

    factor=560/ancho;compacto=ancho<460||matchMedia("(pointer: coarse)").matches;

    const r=radio=(compacto?(ancho<365?23:25):Math.min(38,Math.max(29,ancho*.047)))*factor;



    huellas=fichas.map(({punto,img,mask,label,toque})=>{

      punto.setAttribute("r",r);mask.setAttribute("r",r-2*factor);

      for(const k of ["x","y"])img.setAttribute(k,-r);

      for(const k of ["width","height"])img.setAttribute(k,2*r);

      label.setAttribute("y",r+13*factor);label.style.fontSize=(compacto?11.5:13)*factor+"px";

      const lado=Math.max(r+2*factor,label.getComputedTextLength()/2+5*factor);

      const arriba=r+2*factor,abajo=r+17*factor;

      toque.setAttribute("x",-lado);toque.setAttribute("y",-arriba);

      toque.setAttribute("width",2*lado);toque.setAttribute("height",arriba+abajo);

      return {lado,arriba,abajo};

    });

    dibujar();

  }

  const obs=new ResizeObserver(ajustarTamano);obs.observe(dial);ajustarTamano();

  function ajustar(i,modo,solo){

    actual=i; manual=modo==="Manual";

    dial.toggleAttribute("data-mesa-manual",manual);

    if(!manual)soltar();

    Array.from(banco.children).forEach((b,n)=>b.setAttribute("aria-pressed",String(n===i)));

    selector.value=i;q(".mh-actual img").src=foto(pistas[i]);

    q("[data-vol]").value=100*pistas[i].vol;

    for(const k of ["az","el","r"])q("[data-"+k+"]").value=pistas[i][k];

    q("[data-solo]").textContent=solo===i?"Volver a la mezcla":"Solo este instrumento";q("[data-solo]").setAttribute("aria-pressed",String(solo===i));

    q(".mh-coordenadas").hidden=!manual;

    q("[data-ayuda]").textContent=manual?"Arrastra cada instrumento a donde quieras escucharlo.":"Versión "+tema.versionGrabada+" de 3 · Recorrido grabado.";

    for(const b of panel.querySelectorAll("[data-mode]"))b.setAttribute("aria-pressed",String(b.dataset.mode===modo));

    fichas.forEach(({g},n)=>g.setAttribute("aria-pressed",String(n===actual)));

  }

  const recorder=montarGrabacion(panel,acciones);
  return {dibujar,ajustar,estado:texto=>q("[data-info]").textContent=texto,

    destruir(){recorder.cerrar();soltar();eventos.abort();obs.disconnect();dial.removeAttribute("data-mesa-manual");capa.remove();panel.remove()}};

}

