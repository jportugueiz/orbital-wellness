/* ORBITAL Wellness · modo fácil. SOLO presentación: muestra/oculta partes de la consola original y
   los botones del panel «Movimiento» presionan los MISMOS botones originales. No toca el motor ni el círculo. */
(()=>{
  const KEY="wf_modo",q=s=>document.querySelector(s);
  let facil=true;try{facil=localStorage.getItem(KEY)!=="pro"}catch(e){}
  const aplicar=()=>{document.documentElement.classList.toggle("wf-facil",facil);const b=q("#wfModo");if(b)b.textContent=facil?"PRO ▸":"◂ FÁCIL";marcarVacias()};
  const orig=sel=>q('#pGrupos button'+sel)||q('#play button'+sel);
  const MOV=[
    ["IAH los mueve sola",'[data-g="iah"]',true],["Quietos (los muevo yo)",'[data-g="bath-manual"]',true],
    ["Girar",'[data-orbit-key="girar_der"]'],["Girar al revés",'[data-orbit-key="girar_izq"]'],
    ["Tornado",'[data-orbit-key="tornado"]'],["De lado a lado",'[data-orbit-key="pingpong"]'],
    ["Acercar todo",'[data-orbit-key="acercar"]'],["Abrir hacia afuera",'[data-orbit-key="explosion"]'],
    ["Juntar al centro",'[data-orbit-key="implosion"]'],["Subir",'[data-orbit-key="subir"]'],
    ["Frenar",'[data-orbit-key="frenar"]'],["Volver al inicio",'[data-orbit-key="volver"]']];
  function marcarVacias(){document.querySelectorAll("#pDeskTracks .play-track").forEach(t=>t.classList.toggle("wf-vacia",/vac[ií]a/i.test(t.textContent)&&!t.classList.contains("play-track-background")&&!t.classList.contains("play-track-song")))}
  function pistas(){const tl=q(".sh-song-tracks");if(!tl)return;let b=q("#wfPistas");
    if(!b){b=document.createElement("button");b.type="button";b.id="wfPistas";b.onclick=()=>{document.documentElement.classList.toggle("wf-pistas");pistas()};tl.before(b)}
    const n=tl.children.length,ab=document.documentElement.classList.contains("wf-pistas");b.classList.toggle("hay",n>0);b.textContent="";
    const s1=document.createElement("span");s1.textContent="Pistas de la canción ("+n+")";const s2=document.createElement("span");s2.textContent=ab?"▾":"▸";b.append(s1,s2)}
  function pintarEstado(){document.querySelectorAll("#wfMov button[data-o]").forEach(b=>{const o=orig(b.dataset.o);b.classList.toggle("on",!!o&&o.getAttribute("aria-pressed")==="true")})}
  function montar(){
    const aside=q("aside.play-controls"),tr=q(".play-transport");if(!aside||!tr||q("#wfMov"))return!!q("#wfMov");
    const bm=document.createElement("button");bm.id="wfModo";bm.type="button";bm.className="pbtn";bm.title="Fácil: lo esencial. Pro: la consola completa (cues, movimientos, mezcla).";
    bm.onclick=()=>{facil=!facil;try{localStorage.setItem(KEY,facil?"facil":"pro")}catch(e){}aplicar()};tr.append(bm);
    const p=document.createElement("section");p.id="wfMov";
    p.innerHTML='<h3>Movimiento</h3><p>Elige cómo se mueven los sonidos a tu alrededor.</p><div class="wf-g"></div>';
    const g=p.querySelector(".wf-g");
    MOV.forEach(([n,sel,big])=>{const b=document.createElement("button");b.type="button";b.textContent=n;b.dataset.o=sel;if(big)b.className="wf-big";
      b.onclick=()=>{const o=orig(sel);if(o){o.click();setTimeout(pintarEstado,150)}};g.append(b)});
    tr.after(p);aplicar();pintarEstado();
    let wt=0;new MutationObserver(()=>{if(wt)return;wt=setTimeout(()=>{wt=0;marcarVacias();pintarEstado();pistas()},400)}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["aria-pressed"],childList:true});
    return true;
  }
  const t=setInterval(()=>{if(montar())clearInterval(t)},500);
  aplicar();
})();
