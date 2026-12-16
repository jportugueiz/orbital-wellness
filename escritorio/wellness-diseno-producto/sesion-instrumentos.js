(() => {
  const app=window.SantuarioOriginal;
  const button=(label,action)=>{const b=document.createElement("button");b.className="chip";b.type="button";b.textContent=label;b.onclick=action;return b};
  const db=new Promise((resolve,reject)=>{
    const request=indexedDB.open("orbital-instrumentos",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("tomas",{keyPath:"id"});
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });
  async function guardar(row){
    const tx=(await db).transaction("tomas","readwrite");
    tx.objectStore("tomas").put(row);
    return new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)});
  }
  async function leer(){
    const r=(await db).transaction("tomas").objectStore("tomas").getAll();
    return new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
  }
  let recorder,pending;
  function stop(){if(recorder?.state==="recording")recorder.stop();return pending}
  const rec=button("Grabar instrumento",async()=>{
    if(recorder?.state==="recording"){await stop();return}
    try {
      const node=app.grabable(), stream=node.context.createMediaStreamDestination();
      node.connect(stream);
      const r=new MediaRecorder(stream.stream), partes=[], nombre=app.actual();
      r.ondataavailable=e=>{if(e.data.size)partes.push(e.data)};
      pending=new Promise(resolve=>{
        r.onstop=async()=>{
          node.disconnect(stream);stream.stream.getTracks().forEach(t=>t.stop());
          try{await guardar({id:crypto.randomUUID(),nombre:nombre+" · "+new Date().toLocaleTimeString("es"),blob:new Blob(partes,{type:r.mimeType})});rec.textContent="Grabar otra toma"}
          catch(e){rec.textContent="Error al guardar la toma"}
          recorder=null;rec.disabled=false;resolve();
        };
      });
      recorder=r;r.start(200);rec.textContent="Detener y guardar";
    }catch(e){rec.textContent="No se pudo grabar"}
  });
  document.querySelector("#ssBack").addEventListener("click",stop,true);
  const style=document.createElement("style");
  style.textContent=`
    .ins-session{position:fixed;inset:0;width:min(1100px,96vw);max-height:94dvh;margin:auto;padding:20px;border:1px solid #54676d;border-radius:18px;background:#101b20;color:#edf7f4;overflow:auto}
    .ins-session::backdrop{background:#060b10da}.ins-session header,.ins-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ins-session header{justify-content:space-between}
    .ins-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,27%);gap:18px}.ins-field{position:relative;align-self:center;aspect-ratio:1}.ins-field svg{width:100%;height:100%;display:block}
    .ins-point{position:absolute;transform:translate(-50%,-50%);border:2px solid #85d4c7;border-radius:50%;width:clamp(46px,7vw,68px);height:clamp(46px,7vw,68px);background:#22393b center/cover;color:white;touch-action:none;cursor:pointer}
    .ins-point span{position:absolute;top:100%;left:50%;transform:translateX(-50%);background:#102023ee;border-radius:6px;padding:2px 5px;font-size:12px;white-space:nowrap}
    .ins-session label{display:block;padding:7px}.ins-session aside select{width:100%;min-height:42px}.ins-tools button,.ins-session button.chip{min-height:40px}
    @media(max-width:650px){.ins-grid{grid-template-columns:1fr}.ins-session{padding:12px}}
  `;document.head.append(style);
  async function abrir(){
    rec.disabled=true;await stop();rec.disabled=false;
    const {recorridoPista}=await import(new URL("recorridos-wellness.js",document.baseURI));
    const d=document.createElement("dialog");d.className="ins-session";document.body.append(d);
    d.innerHTML='<header><h2>Mi sesión 8D</h2><button class="chip" data-close>Volver a instrumentos</button></header><div class="ins-grid"><div class="ins-field"></div><aside><label>Instrumentos y tomas<select></select></label><button class="chip" data-add>Agregar al círculo</button><p role="status">Agrega un instrumento. Tócalo para hacerlo sonar.</p><div class="ins-tools"></div></aside></div>';
    const q=s=>d.querySelector(s), field=q(".ins-field"), select=q("select"), info=q("[role=status]"), tools=q(".ins-tools");
    parent.OrbitalBienestar.campoComun(field,"Círculo de instrumentos sagrados");
    const engine=parent.OrbitalBienestar.motorEspacial(6,m=>info.textContent=m);
    const items=[...app.muestras(),...await leer()], tracks=[], sources=new Set();
    items.forEach((x,i)=>select.add(new Option(x.nombre,i)));
    let closed=false,raf,selected;
    const quiet=button("Dejar aquí",()=>{
      if(!selected)return;
      const p=selected;
      p.auto=!p.auto;
      if(p.auto){
        const ruta=recorridoPista(p.t,p.slot,1.5);
        const az=((p.az-ruta.az+180)%360+360)%360-180;
        p.retorno={az,alt:p.alt-ruta.altura,r:p.r-ruta.distancia,t:p.t};
      }
      show(p);
    });
    const remove=button("Quitar del círculo",()=>{if(!selected)return;const p=selected;tracks.splice(tracks.indexOf(p),1);p.el.remove();if(p.bus){const t=p.bus.context.currentTime;p.bus.gain.setTargetAtTime(0,t,.012);setTimeout(()=>p.bus.disconnect(),100)}show(tracks.at(-1))});
    tools.append(quiet,remove);
    function show(p){selected=p;quiet.disabled=remove.disabled=!p;quiet.textContent=p?.auto?"Dejar aquí":"Mover en 8D";if(p)info.textContent=p.item.nombre}
    async function play(p){
      try{
        if(!await engine.preparar()||closed||!tracks.includes(p))return;
        const ctx=engine.contexto;
        if(!p.bus){p.bus=ctx.createGain();p.bus.gain.value=.58;engine.conectar(p.bus,p.slot)}
        p.buffer??=(p.item.blob?p.item.blob.arrayBuffer():fetch(p.item.url).then(r=>{if(!r.ok)throw Error("Archivo no disponible");return r.arrayBuffer()})).then(b=>ctx.decodeAudioData(b)).then(b=>nivelarOrbital(b,p.item.url));
        const buffer=await p.buffer;if(closed||!tracks.includes(p))return;
        const src=ctx.createBufferSource(),env=ctx.createGain(),t=ctx.currentTime+.008,end=t+buffer.duration,borde=Math.min(.006,buffer.duration/3);
        src.buffer=buffer;env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(1,t+borde);env.gain.setValueAtTime(1,end-borde);env.gain.linearRampToValueAtTime(0,end);
        src.connect(env).connect(p.bus);src.onended=()=>{sources.delete(src);src.disconnect();env.disconnect()};sources.add(src);
        pose();engine.volumen(.72);src.start(t);
      }catch(e){p.buffer=null;info.textContent="No se pudo tocar "+p.item.nombre+". "+e.message}
    }
    function pose(){engine.posiciones(tracks.map(p=>[p.slot,p.az,p.alt,p.r]))}
    let last=performance.now(),enviado=-Infinity;
    function frame(now){if(closed)return;const dt=Math.min(.1,(now-last)/1000);last=now;
      for(const p of tracks){
        if(p.auto){
          p.t+=dt;
          const ruta=recorridoPista(p.t,p.slot,1.5);
          p.az=ruta.az;p.alt=ruta.altura;p.r=ruta.distancia;
          if(p.retorno){
            const u=Math.min(1,(p.t-p.retorno.t)/10),peso=1-u*u*(3-2*u);
            p.az+=p.retorno.az*peso;p.alt+=p.retorno.alt*peso;
            p.r=Math.max(.6,Math.min(2.8,p.r+p.retorno.r*peso));
            if(u===1)p.retorno=null;
          }
        }
        const a=p.az*Math.PI/180;
        p.el.style.left=(50+Math.sin(a)*p.r*14)+"%";p.el.style.top=(50-Math.cos(a)*p.r*14)+"%";
      }
      if(now-enviado>=32){pose();enviado=now}
      raf=requestAnimationFrame(frame);
    }
    function add(){
      if(tracks.length===6){info.textContent="El círculo está completo. Quita un instrumento para agregar otro.";return}
      const item=items[select.value],slot=[0,1,2,3,4,5].find(i=>!tracks.some(p=>p.slot===i));
      const el=button("",()=>{});el.className="ins-point";el.setAttribute("aria-label","Tocar "+item.nombre);
      if(item.foto)el.style.backgroundImage='url("'+item.foto+'")';
      const label=document.createElement("span");label.textContent=item.nombre;el.append(label);field.append(el);
      const ruta=recorridoPista(0,slot);
      const p={item,slot,el,az:ruta.az,alt:ruta.altura,r:ruta.distancia,t:0,auto:true};tracks.push(p);show(p);
      let drag;
      el.onpointerdown=e=>{if(e.button!==0)return;show(p);drag={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)};
      el.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
        const box=field.getBoundingClientRect(),x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
        drag.movido=true;p.auto=false;p.retorno=null;p.az=Math.atan2(x,-y)*180/Math.PI;p.r=Math.max(.6,Math.min(2.8,Math.hypot(x,y)/.14));show(p)};
      el.onpointerup=e=>{if(drag?.id===e.pointerId&&!drag.movido)play(p);drag=null};el.onlostpointercapture=()=>drag=null;
      el.onclick=e=>{if(!e.detail){show(p);play(p)}};
    }
    q("[data-add]").onclick=add;q("[data-close]").onclick=()=>d.close();
    function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);engine.cerrar();setTimeout(()=>{for(const src of sources)try{src.stop()}catch{}},120);d.remove();window.removeEventListener("pagehide",close)}
    d.onclose=close;window.addEventListener("pagehide",close);show(null);d.showModal();raf=requestAnimationFrame(frame);
  }
  const menu=button("Mi sesión 8D",abrir);document.querySelector("#ssGrid").before(menu);
  const nav=document.querySelector("#ssHerramientas");
  function attach(){const n=document.querySelector("#ssHerramientas");if(n&&!n.contains(rec)){n.style.flexWrap="wrap";n.append(rec,button("Mi sesión 8D",abrir))}}
  if(nav)attach();else new MutationObserver((_,obs)=>{if(document.querySelector("#ssHerramientas")){attach();obs.disconnect()}}).observe(document.body,{childList:true,subtree:true});
})();
