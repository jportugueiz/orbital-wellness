const familiasAlma = {
  meditar: "Meditar", dormir: "Dormir", viajes: "Lugares que te llaman",
  chakras: "Los siete chakras", b_iah: "La otra mitad"
};

function bibliotecaAlma(panel,reproductor) {
  const doc=panel.ownerDocument;
  const ui=new URL(".",location.href);
  if (!doc.querySelector("[data-alma-estilo]")) {
    const css=doc.createElement("link");
    css.rel="stylesheet";css.href=new URL("biblioteca-alma-fader.css",ui);css.dataset.almaEstilo="";
    doc.head.append(css);
  }
  const crear=(tag,clase,txt)=>{const e=doc.createElement(tag);if(clase)e.className=clase;if(txt)e.textContent=txt;return e};
  const boton=(clase,txt)=>{const e=crear("button",clase,txt);e.type="button";return e};
  const porId=new Map(cancionesAlma.map(p=>[p.id,p]));
  const duracion=seg=>Math.floor(seg/60)+":"+String(Math.floor(seg%60)).padStart(2,"0");
  const portadasHealing = new Set(['sh-ancestral-forest-awakening', 'sh-ancestral-resonance', 'sh-ancient-forest-meditation', 'sh-breath-of-the-sacred-mountains', 'sh-mountain-breath', 'sh-night-of-the-dunes', 'sh-ocean-of-quartz', 'sh-resonant-laboratory', 'sh-sacred-mountain-sound-bath', 'sh-the-final-resonance']);
  function imagen(p) {
    if (portadasHealing.has(p.id)) return new URL("assets/alma/" + p.id + ".webp", ui).href;
    const portada = p.fondoAlbum || p.fotoAlbum || "iah_" + p.id.toLowerCase() + ".webp";
    return new URL("assets/alma/" + portada, ui).href;
  }
  const actual=()=>porId.get(reproductor()?.pista());
  let familia=actual()?.familia||"meditar",orden=0;
  panel.classList.add("alma-biblioteca");
  const sala=crear("div","sala-musical"),aside=crear("aside","alma-colecciones"),nav=crear("nav");
  nav.setAttribute("aria-label","Colecciones de música");
  const select=crear("select","alma-elegir");select.setAttribute("aria-label","Elegir colección");
  const tituloColecciones=crear("h2","","Colecciones");
  aside.append(tituloColecciones,nav,select);
  const main=crear("div","alma-centro"),head=crear("header","alma-cabecera");
  const titulo=crear("h2"),cuenta=crear("span");head.append(titulo,cuenta);
  const grid=crear("div","alma-discos");main.append(head,grid);
  const pie=crear("footer","alma-transporte"),estado=crear("p"),parar=boton("alma-parar","Detener música");
  estado.setAttribute("role","status");estado.setAttribute("aria-live","polite");
  pie.append(estado);
  if (panel.tagName === "SECTION" && doc.body.dataset.orbital === "alma") {
    const etiqueta = crear("label", "alma-nivel", "Volumen");
    const control = crear("input"), valor = crear("output");
    control.type = "range";
    control.min = "0"; control.max = "100";
    control.value = localStorage.getItem("orbital-volumen-alma") ?? "80";
    control.setAttribute("aria-label", "Volumen de Música para el alma");
    valor.textContent = control.value + " %";
    control.oninput = () => {
      valor.textContent = control.value + " %";
      localStorage.setItem("orbital-volumen-alma", control.value);
      reproductor()?.ajustarNivel?.(Number(control.value));
    };
    etiqueta.style.cssText = "display:flex;align-items:center;gap:.6em;flex-wrap:wrap";
    etiqueta.append(control, valor); pie.append(etiqueta);
  }
  pie.append(parar);sala.append(aside,main,pie);panel.append(sala);
  function elegirFamilia(k) {familia=k;select.value=k;dibujarDiscos()}
  Object.entries(familiasAlma).forEach(([k,nombre])=>{
    const lista=cancionesAlma.filter(p=>p.familia===k);
    if(!lista.length)return;
    const b=boton("alma-familia");b.dataset.coleccion=k;
    const thumb=crear("img");thumb.src=imagen(lista[0]);thumb.alt="";b.append(thumb,crear("span","",nombre));
    b.onclick=()=>elegirFamilia(k);nav.append(b);
    const op=crear("option","",nombre);op.value=k;select.append(op);
  });
  select.onchange=()=>elegirFamilia(select.value);
  select.value=familia;
  function indicar(texto) {
    const p=actual();
    estado.textContent=texto||(p?"Sonando · "+p.nombre:"Elige una pista para escuchar.");
    parar.disabled=!p;
    for(const b of grid.querySelectorAll("[data-mu]")) {
      const activa=b.dataset.mu===p?.id;
      b.setAttribute("aria-pressed",String(activa));
      b.querySelector(".alma-play").textContent=activa?"Ⅱ":"▶";
      b.setAttribute("aria-label",(activa?"Detener ":"Escuchar ")+porId.get(b.dataset.mu).nombre);
    }
  }
  async function escuchar(p) {
    const player=reproductor();if(!player){indicar("Abriendo el reproductor…");return}
    const llamada=++orden;
    indicar(p?"Abriendo "+p.nombre+"…":"Deteniendo música…");
    try {
      await player.elegir(p);
      if(llamada!==orden)return;
      doc.dispatchEvent(new CustomEvent("estado-musica-alma",{detail:!!player.activa()}));
      indicar();
    } catch(e){if(llamada===orden)indicar("No se pudo reproducir la pista. "+e.message)}
  }
  parar.onclick=()=>escuchar(null);
  function dibujarDiscos() {
    const items=cancionesAlma.filter(p=>p.familia===familia);
    titulo.textContent=familiasAlma[familia];cuenta.textContent=items.length+" pistas";
    for(const b of nav.children)b.setAttribute("aria-pressed",String(b.dataset.coleccion===familia));
    grid.dataset.cantidad=items.length;grid.replaceChildren();
    for(const p of items) {
      const b=boton("alma-disco");b.dataset.mu=p.id;
      const img=crear("img");img.alt="";img.src=imagen(p);img.draggable=false;
      b.style.setProperty("--portada", 'url("' + img.src + '")');
      const play=crear("span","alma-play","▶");play.setAttribute("aria-hidden","true");
      const texto=crear("span","alma-ficha");
      texto.append(crear("b","",p.nombre),crear("small","",p.descripcion));
      const tiempo=crear("span","alma-duracion",p.duracion?duracion(p.duracion):"");
      b.append(img,play,tiempo,texto);b.onclick=()=>escuchar(actual()?.id===p.id?null:p);
      grid.append(b);
    }
    indicar();
  }
  dibujarDiscos();
  return ()=>indicar();
}
