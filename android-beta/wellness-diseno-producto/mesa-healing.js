const xmlns = "http://www.w3.org/2000/svg";
const familias = {"Voz principal":"voz",Coros:"coros","Batería":"bateria",Bajo:"bajo",Guitarra:"guitarra",Teclado:"teclado","Percusión":"percusion",Cuerdas:"cuerdas",Sintetizador:"sintetizador",Otros:"otros",Metales:"metales",Vientos:"vientos"};
const reloj = seg => Math.floor(seg/60) + ":" + String(Math.floor(seg)%60).padStart(2,"0");
const foto = pista => "assets/healing/instrumentos/" + familias[pista.name] + ".webp";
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
    '<div class="mh-modos" role="group" aria-label="Quién mueve los instrumentos"><button type="button" data-mode="Auto">Auto · AInstein</button><button type="button" data-mode="Manual">Manual</button></div>'+
    '<div class="mh-buses"><label>Voz <output>100 %</output><input data-bus="voz" type="range" min="0" max="100" value="100" aria-label="Volumen de voz"></label><label>Música <output>100 %</output><input data-bus="musica" type="range" min="0" max="100" value="100" aria-label="Volumen de música"></label></div>'+
    '<p data-ayuda></p><div class="mh-ajuste"><div class="mh-actual"><img alt=""><label>Instrumento<select data-track aria-label="Instrumento seleccionado"></select></label></div>'+
    '<label>Volumen del instrumento<input type="range" data-vol min="0" max="100"></label>'+
    '<div class="mh-coordenadas" hidden><label>Dirección<input data-az type="range" min="-180" max="180"></label><label>Altura<input data-el type="range" min="-70" max="70"></label><label>Distancia<input data-r type="range" min=".6" max="4" step=".05"></label></div>'+
    '<button type="button" data-solo aria-pressed="false">Solo este instrumento</button></div><p data-info role="status"></p>';
  inspector.prepend(panel);
  const q=s=>panel.querySelector(s);
  q("h1").textContent=tema.name;
  const selector=q("[data-track]");
  pistas.forEach((t,i)=>selector.add(new Option(t.name,i)));
  selector.onchange=()=>acciones.seleccionar(+selector.value);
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
  let ancho=0,arrastre=null,manual=false,actual=-1;
  function svg(tag,attrs,padre) {
    const n=document.createElementNS(xmlns,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    padre.append(n);return n;
  }
  const rotulos=svg("g",{class:"mh-rotulos","aria-hidden":"true","pointer-events":"none"},capa);
  const fichas=pistas.map((t,i)=>{
    const g=svg("g",{"data-pista-mesa":i,role:"button",tabindex:"0","aria-label":t.name,class:"mh-ficha"},capa);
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
      if(!manual)return;
      const pt=local(e), origen=proyectar(t);
      arrastre={i,id:e.pointerId,x:e.clientX,y:e.clientY,dx:origen.x-pt.x,dy:origen.y-pt.y,desplazado:false};
      dial.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    return {g,punto,img,mask,label,toque,lado:0};
  });
  capa.append(rotulos);
  const eventos=new AbortController();
  function soltar(e){
    if(!arrastre||e&&e.pointerId!==arrastre.id)return;
    const id=arrastre.id;arrastre=null;
    if(dial.hasPointerCapture(id))dial.releasePointerCapture(id);
  }
  dial.addEventListener("pointermove",e=>{
    if(!manual||arrastre?.id!==e.pointerId)return;
    if(!arrastre.desplazado&&Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<4)return;
    arrastre.desplazado=true;
    const p=local(e),x=p.x+arrastre.dx-centro,y=centro-p.y-arrastre.dy;
    acciones.mover(arrastre.i,Math.atan2(x,y)*180/Math.PI,dentro(Math.hypot(x,y)/54,.6,4));
  },{signal:eventos.signal});
  for(const evento of ["pointerup","pointercancel","lostpointercapture"])
    dial.addEventListener(evento,soltar,{signal:eventos.signal});
  function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.getScreenCTM().inverse())}
  function proyectar(t){const a=t.az*Math.PI/180;return {x:centro+54*t.r*Math.sin(a),y:centro-54*t.r*Math.cos(a)}}
  function dibujar(){
    if(!ancho)return;
    fichas.forEach(({g,label,lado},i)=>{
      const {x,y}=proyectar(pistas[i]);
      g.setAttribute("transform","translate("+x+" "+y+")");
      const xRotulo=dentro(x,lado,vista-lado);
      label.setAttribute("transform","translate("+xRotulo+" "+y+")");
    });
  }
  function ajustarTamano(){
    ancho=dial.getBoundingClientRect().width; if(!ancho)return;
    const factor=vista/ancho,compacto=ancho<460||matchMedia("(pointer: coarse)").matches;
    const r=(compacto?(ancho<365?23:25):Math.min(38,Math.max(29,ancho*.047)))*factor;

    for(const ficha of fichas){
      const {punto,img,mask,label,toque}=ficha;
      punto.setAttribute("r",r);mask.setAttribute("r",r-2*factor);
      for(const k of ["x","y"])img.setAttribute(k,-r);
      for(const k of ["width","height"])img.setAttribute(k,2*r);
      label.setAttribute("y",r+13*factor);label.style.fontSize=(compacto?11.5:13)*factor+"px";
      const lado=Math.max(r+2*factor,label.getComputedTextLength()/2+5*factor);
      const arriba=r+2*factor,abajo=r+17*factor;
      toque.setAttribute("x",-lado);toque.setAttribute("y",-arriba);
      toque.setAttribute("width",2*lado);toque.setAttribute("height",arriba+abajo);
      ficha.lado=lado;
    }
    dibujar();
  }
  const obs=new ResizeObserver(ajustarTamano);obs.observe(dial);ajustarTamano();
  function ajustar(i,modo,solo){
    if(actual!==i){
      const {g,label}=fichas[i],teniaFoco=document.activeElement===g;
      capa.insertBefore(g,rotulos);rotulos.append(label);
      if(teniaFoco)g.focus({preventScroll:true});
      actual=i;
    }
    manual=modo==="Manual";
    dial.toggleAttribute("data-mesa-manual",manual);
    if(!manual)soltar();
    selector.value=i;q(".mh-actual img").src=foto(pistas[i]);
    q("[data-vol]").value=100*pistas[i].vol;
    for(const k of ["az","el","r"])q("[data-"+k+"]").value=pistas[i][k];
    q("[data-solo]").setAttribute("aria-pressed",String(solo===i));
    q(".mh-coordenadas").hidden=!manual;
    q("[data-ayuda]").textContent=manual?"Arrastra cada instrumento a donde quieras escucharlo.":"AInstein mueve los instrumentos durante la canción.";
    for(const b of panel.querySelectorAll("[data-mode]"))b.setAttribute("aria-pressed",String(b.dataset.mode===modo));
    fichas.forEach(({g},n)=>g.setAttribute("aria-pressed",String(n===actual)));
  }
  return {dibujar,ajustar,estado:texto=>q("[data-info]").textContent=texto,
    destruir(){soltar();eventos.abort();obs.disconnect();dial.removeAttribute("data-mesa-manual");capa.remove();panel.remove()}};
}
