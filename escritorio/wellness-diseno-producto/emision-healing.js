const botones=new Set();
let fuente=null, sesion=null, panel=null;
let nativa=false;
let modoWeb=true,web="",link="",destinoSesion="";
function pagina(web){
 const u=new URL(web);
 if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash||u.pathname!=="/")throw Error();
 return u.origin;
}
async function entradaNativa(s){
 const ctx=s.ctx;
 const r=await fetch('/wellness/emision/pcm',{method:'POST',signal:s.control.signal,cache:'no-store'});
 if(!r.ok||!r.body||!r.headers.get('Content-Type')?.includes('octet-stream'))throw Error("El puente de audio nativo no está disponible.");
 await ctx.audioWorklet.addModule(new URL('./entrada-orbital.js',import.meta.url));
 if(sesion!==s)return;
 const nodo=new AudioWorkletNode(ctx,"orbital-pcm",{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
 s.nodo=nodo;nodo.connect(s.salida);
 const trozos=r.headers.get('X-Orbital-Chunk')==='1';
 if(trozos)s.control.signal.addEventListener("abort",()=>fetch('/wellness/emision/pcm',{method:"DELETE",keepalive:true}).catch(()=>{}),{once:true});
 let ok,fail;
 const sonido=new Promise((a,b)=>{ok=a;fail=b});
 const timer=setTimeout(()=>fail(Error("No se detecta audio de Wellness. Comprueba la reproducción.")),8000);
 nodo.port.onmessage=()=>ok();
 s.control.signal.addEventListener('abort',()=>fail(Error("Cancelado")),{once:true});
 (async()=>{try{
   let respuesta=r;
   while(sesion===s){
    if(!respuesta.ok||!respuesta.body)throw Error();
    const reader=respuesta.body.getReader();
    while(sesion===s){const {value,done}=await reader.read();if(done)break;
      nodo.port.postMessage(value,[value.buffer]);}
    if(!trozos||sesion!==s)break;
    respuesta=await fetch('/wellness/emision/pcm',{method:'POST',signal:s.control.signal,cache:'no-store'});
   }
   if(sesion===s)detener("Se interrumpió la entrada del motor.");
 }catch{if(sesion===s)detener("No se pudo leer la mezcla del motor.")}})();
 try{await sonido}finally{clearTimeout(timer)}
}
let mensaje="Inicia una experiencia o reproduce una canción 8D.";

function actualizar(){
  for(const b of botones){
    if(!b.isConnected){botones.delete(b);continue}
    b.textContent=sesion?.conectada?"● En vivo":"Transmitir en vivo";
  }
  if(!panel)return;
  for(const e of panel.querySelectorAll("input,[data-web],[data-pro]"))e.disabled=!!sesion;
  panel.querySelector("output").textContent=mensaje;
  panel.querySelector("[data-iniciar]").disabled=!fuente||!!sesion;
  panel.querySelector("[data-fin]").disabled=!sesion;
}
function borrarRemota(s){
  if(!s.recurso)return;
  const url=s.recurso;s.recurso=null;
  fetch(url,{method:"DELETE",headers:s.headers,credentials:"omit",redirect:"error",keepalive:true}).catch(()=>{});
}
function detener(texto){
  const s=sesion;sesion=null;
  if(s){
    clearTimeout(s.plazo);s.control.abort();s.peer.close();s.nodo?.disconnect();if(s.ctx!==s.fuente.context)s.ctx.close().catch(()=>{});
    try{s.fuente.disconnect(s.salida)}catch{}
    s.salida.stream.getTracks().forEach(t=>t.stop());
    borrarRemota(s);
  }
  mensaje=texto;actualizar();
}
function esperarCandidatos(peer,signal){
  if(peer.iceGatheringState==="complete")return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const limpiar=()=>{peer.removeEventListener("icegatheringstatechange",cambio);signal.removeEventListener("abort",cancelar)};
    const cancelar=()=>{limpiar();reject(new Error("Cancelado"))};
    const cambio=()=>{if(peer.iceGatheringState==="complete"){limpiar();resolve()}};
    peer.addEventListener("icegatheringstatechange",cambio);signal.addEventListener("abort",cancelar,{once:true});
    if(signal.aborted)cancelar();else cambio();
  });
}
async function iniciar(destino,token){
  if(sesion||!fuente)return;
  let url;
  try{url=new URL(destino);if(url.protocol!=="https:"||url.username||url.password)throw Error()}
  catch{mensaje="Escribe la dirección HTTPS de entrada WHIP de tu servicio.";actualizar();return}
  const master=fuente, ctx=nativa?new AudioContext({sampleRate:48000}):master.context, salida=ctx.createMediaStreamDestination();
  salida.channelCount=2;salida.channelCountMode="explicit";
  const s={ctx,fuente:master,salida,peer:new RTCPeerConnection({bundlePolicy:"max-bundle"}),control:new AbortController(),headers:token?{Authorization:"Bearer "+token}:{},conectada:false};
  sesion=s;
  try{
    if(nativa){
      mensaje="Comprobando el audio de Orbital…";actualizar();
      s.plazo=setTimeout(()=>{if(sesion===s)detener("Sin respuesta del motor.")},12000);
      await ctx.resume();await entradaNativa(s);if(sesion!==s)return;clearTimeout(s.plazo);
    }else master.connect(salida);
    const peer=s.peer;
    peer.addTransceiver(salida.stream.getAudioTracks()[0],{direction:"sendonly",streams:[salida.stream]});
    peer.onconnectionstatechange=()=>{
      if(sesion!==s)return;
      if(peer.connectionState==="connected"){clearTimeout(s.plazo);s.conectada=true;mensaje="En vivo · mezcla 8D estéreo";actualizar()}
      if(peer.connectionState==="failed")detener("Conexión perdida. Comprueba el destino y vuelve a iniciar.");
    };
    mensaje="Conectando al servicio…";actualizar();
    s.plazo=setTimeout(()=>{if(sesion===s)detener("Tiempo de conexión agotado. Revisa la dirección y el servicio.")},25000);
    await peer.setLocalDescription(await peer.createOffer());
    await esperarCandidatos(peer,s.control.signal);
    const r=await fetch(url,{method:"POST",headers:{...s.headers,"Content-Type":"application/sdp"},body:peer.localDescription.sdp,credentials:"omit",redirect:"error",signal:s.control.signal});
    if(r.status!==201)throw Error("El servicio respondió "+r.status);
    const ubicacion=r.headers.get("Location");
    if(!ubicacion)throw Error("El servicio no devolvió la ubicación de la sesión");
    const recurso=new URL(ubicacion,url);
    if(recurso.origin!==url.origin)throw Error("El servicio devolvió una sesión en otro origen");
    s.recurso=recurso.href;
    if(sesion!==s){borrarRemota(s);return}
    const sdp=await r.text();
    if(!/^a=fmtp:\d+ .*\bstereo=1\b/m.test(sdp))throw Error("El receptor debe admitir Opus estéreo para conservar el 8D");
    await peer.setRemoteDescription({type:"answer",sdp});
  }catch(error){if(sesion===s)detener(error.message==="Failed to fetch"?"No se pudo conectar. Revisa el servidor y su permiso de acceso WHIP.":error.message)}
}
export function fuenteEnVivo(master,usaMotor=false){
  if(fuente===master)return;
  if(sesion)detener("La emisión terminó al cambiar de sesión.");
  fuente=master;nativa=usaMotor;
  mensaje=master?"Mezcla 8D lista para transmitir.":"Inicia una experiencia o reproduce una canción 8D.";
  actualizar();
}
export function retirarFuente(master){if(master&&fuente===master)fuenteEnVivo(null)}
export function botonEnVivo(b){
  botones.add(b);actualizar();b.onclick=()=>{
    if(panel?.open)return;
    const d=document.createElement("dialog");panel=d;
    d.setAttribute("aria-label","Transmitir en vivo");
    d.className="orbital-live";
    d.innerHTML=`<form class="sheet"><header><h2>Transmitir en vivo</h2><button type="button" aria-label="Cerrar"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4L16 16M4 16L16 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
    <div class="live-tabs"><button type="button" data-web>Mi web</button><button type="button" data-pro>Servidor WHIP</button></div>
    <label><span data-label></span><input type="url" required autocomplete="off" spellcheck="false"></label>
    <small data-nota></small>
    <div data-share><a target="_blank" rel="noopener noreferrer"></a><button type="button" data-copy>Copiar enlace</button></div>
    <label>Clave de emisión (opcional)<input type="password" autocomplete="off"></label>
    <output role="status"></output><div class="live-tabs"><button data-iniciar>Iniciar transmisión</button><button type="button" data-fin>Terminar transmisión</button></div></form>`;
    const q=k=>d.querySelector('[data-'+k+']'),[url,clave]=d.querySelectorAll('input');
    function enlace(){
      link="";if(modoWeb)try{link=pagina(url.value.trim())+"/escuchar/"}catch{}
      q('share').hidden=!link;const a=d.querySelector('a');a.textContent=link;a.href=link;q('copy').textContent="Copiar enlace";
    }
    function modo(valor){url.setCustomValidity("");
      modoWeb=valor;q("web").setAttribute("aria-pressed",valor);q("pro").setAttribute("aria-pressed",!valor);
      q("label").textContent=valor?"Dominio de tu web":"Dirección privada de entrada WHIP";
      url.placeholder=valor?"https://tudominio.com":"https://servidor.com/orbital/whip";
      url.value=valor?web:destinoSesion;
      q("nota").textContent=valor?"Requiere instalar el reproductor y el servidor de Orbital en tu dominio. Comparte solo el enlace de escucha.":"Usa un servidor compatible con WHIP y Opus estéreo.";
      enlace();
    }
    url.oninput=()=>{if(modoWeb)web=url.value;else destinoSesion=url.value;url.setCustomValidity("");enlace()};
    q('web').onclick=()=>modo(true);q('pro').onclick=()=>modo(false);
    q('copy').onclick=async()=>{try{await navigator.clipboard.writeText(link);q('copy').textContent="Copiado"}catch{q('copy').textContent="Copia la dirección visible"}};
    modo(modoWeb);
    document.body.append(d);d.showModal();actualizar();
    d.querySelector("header button").onclick=()=>d.close();
    d.querySelector("form").onsubmit=e=>{
      e.preventDefault();let destino=url.value.trim();
      if(modoWeb)try{destino=pagina(destino)+"/orbital/whip"}catch{url.setCustomValidity("Usa solo el dominio HTTPS, sin rutas ni claves.");url.reportValidity();return}
      const token=clave.value.trim();clave.value="";void iniciar(destino,token)
    };
    d.querySelector("[data-fin]").onclick=()=>detener("Transmisión terminada.");
    d.onclose=()=>{d.remove();panel=null};
  };
}
window.addEventListener("pagehide",()=>detener("Transmisión terminada."));
