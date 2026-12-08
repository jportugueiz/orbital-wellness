(() => {
  const families = [
    {title: "Cuerpo y práctica", modules: [
      ["respiracion", "Respiración"], ["movimiento", "Movimiento"],
      ["posturas", "Posturas"], ["mesa", "Mesa consciente"]
    ]},
    {title: "Sonido y energía", modules: [
      ["musica", "Música"], ["chakras", "Chakras"], ["mantras", "Mantras"]
    ]},
    {title: "Explorar", modules: [
      ["cielo", "El universo"], ["tarot", "Tarot"],
      ["constelacion", "Constelación"], ["agenda", "Agenda"]
    ]}
  ];

  // Capture the module base while the classic script is loading. Demo links
  // work even when opened directly, or when the document has a hash or query.
  const modulePage = new URL("../prototipos/wellness_facil/assets/iah-extra/index.html",
    document.currentScript?.src || document.baseURI);

  const styles = `<style>
    #panel .extras-list {display:grid;gap:.65rem}
    #panel .extras-list details {border:1px solid var(--line);border-radius:.6rem;overflow:hidden}
    #panel .extras-list summary {list-style:none;cursor:pointer;color:var(--ink);padding:.9rem 1rem;
      min-height:3.5rem;display:flex;align-items:center;justify-content:space-between;
      font-weight:600;background:var(--raised)}
    #panel .extras-list summary::-webkit-details-marker {display:none}
    #panel .extras-list summary::after {content:"+";color:var(--muted);font-size:1.25rem;font-weight:400}
    #panel .extras-list details[open]>summary::after {content:"−"}
    #panel .extras-list summary:focus-visible {outline:2px solid var(--accent);outline-offset:-3px}
    #panel .extras-modules {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.4rem;padding:.45rem}
    #panel .extras-list .choice {display:flex;justify-content:space-between;align-items:center;
      padding:.45rem .7rem;min-height:2.85rem;text-align:left}
    #panel .extras-back {min-height:2.75rem;padding:.45rem .75rem}
    #panel .extras-player {display:grid;gap:.6rem}
    #panel .extras-player iframe {display:block;width:100%;height:min(68vh,48rem);height:min(65dvh,48rem);
      border:1px solid var(--line);border-radius:.45rem;background:var(--panel)}
    #panel:has(.extras-player) {width:min(94vw,62rem);max-width:min(94vw,62rem)}
    @media(max-width:420px){#panel .extras-modules {grid-template-columns:minmax(0,1fr)}}
  </style>`;

  function catalog(activeFamily, lastRoute) {
    const items = families.map(({title, modules}, index) => {
      const buttons = modules.map(([id, label]) => `<button class="choice" type="button" data-extra="${id}">${label}<span aria-hidden="true">›</span></button>`).join("");
      return `<details ${index === activeFamily ? "open" : ""}><summary>${title}</summary><div class="extras-modules">${buttons}</div></details>`;
    }).join("");
    abrirPanel("Extras", styles + `<div class="extras-list">${items}</div>`);
    const list = document.querySelector("#panel .extras-list");
    list.querySelectorAll("details").forEach(detail => {
      detail.addEventListener("toggle", () => {
        if (detail.open) list.querySelectorAll("details[open]").forEach(other => {
          if (other !== detail) other.open = false;
        });
      });
    });
    list.addEventListener("click", event => {
      const id = event.target.closest("button[data-extra]")?.dataset.extra;
      if (!id) return;
      const index = families.findIndex(f => f.modules.some(([route]) => route === id));
      if (index >= 0) player(index, families[index].modules.find(([route]) => route === id));
    });
    if (lastRoute) list.querySelector(`[data-extra="${lastRoute}"]`)?.focus();
  }

  function player(index, [route, label]) {
    const url = new URL(modulePage);
    url.hash = route;
    abrirPanel(label, styles + `<div class="extras-player"><div><button type="button" class="choice extras-back">← Volver a Extras</button></div><iframe title="${label}" allow="fullscreen" allowfullscreen></iframe></div>`);
    const dialog = document.getElementById("panel");
    const frame = dialog.querySelector("iframe");
    frame.src = url.href;
    const back = dialog.querySelector(".extras-back");
    const onClose = () => frame.remove();
    function goBack() {
      dialog.removeEventListener("close", onClose);
      frame.remove();
      catalog(index, route);
    }
    back.addEventListener("click", goBack);
    dialog.addEventListener("close", onClose, {once:true});
    // Several restored modules use their own close button. Bring that action
    // back to this library when both pages run under the Wellness origin.
    frame.addEventListener("load", () => {
      try {
        if (frame.contentWindow.location.pathname.endsWith("/wellness_facil/extras.html")) goBack();
      } catch { /* Locally opened file pages may have distinct origins. */ }
    });
    back.focus();
  }

  window.abrirExtras = () => catalog(-1);
})();
