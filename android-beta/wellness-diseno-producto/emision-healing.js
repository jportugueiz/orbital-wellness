const botones=new Set();
let fuente=null, sesion=null, panel=null;
let mensaje="Inicia una experiencia o reproduce una canción 8D.";

function actualizar(){
  for(const b of botones){
    if(!b.isConnected){botones.delete(b);continue}
    b.textContent=sesion?.conectada?"● En vivo":"Transmitir en vivo";
  }
  if(!panel)return;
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
    clearTimeout(s.plazo);s.control.abort();s.peer.close();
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
  const master=fuente, salida=master.context.createMediaStreamDestination();
  salida.channelCount=2;salida.channelCountMode="explicit";
  const s={fuente:master,salida,peer:new RTCPeerConnection({bundlePolicy:"max-bundle"}),control:new AbortController(),headers:token?{Authorization:"Bearer "+token}:{},conectada:false};
  sesion=s;
  try{
    master.connect(salida);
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
export function fuenteEnVivo(master){
  if(fuente===master)return;
  if(sesion)detener("La emisión terminó al cambiar de sesión.");
  fuente=master;
  mensaje=master?"Mezcla 8D lista para transmitir.":"Inicia una experiencia o reproduce una canción 8D.";
  actualizar();
}
export function retirarFuente(master){if(master&&fuente===master)fuenteEnVivo(null)}
export function botonEnVivo(b){
  botones.add(b);actualizar();b.onclick=()=>{
    if(panel?.open)return;
    const d=document.createElement("dialog");panel=d;
    d.setAttribute("aria-label","Transmitir en vivo");
    d.innerHTML='<form class="sheet"><header><h2>Transmitir en vivo</h2><button type="button" aria-label="Cerrar">×</button></header><p>Comparte la mezcla estéreo de Sound Healing. Usa audífonos para escuchar sus movimientos.</p><label>Destino WHIP<input type="url" required placeholder="https://…" style="display:block;width:100%"></label><label>Clave del servicio (si se requiere)<input type="password" autocomplete="off" style="display:block;width:100%"></label><p><output role="status"></output></p><button data-iniciar>Iniciar transmisión</button><button type="button" data-fin>Terminar transmisión</button></form>';
    document.body.append(d);d.showModal();actualizar();
    d.querySelector("header button").onclick=()=>d.close();
    d.querySelector("form").onsubmit=e=>{e.preventDefault();const [url,clave]=d.querySelectorAll("input");const token=clave.value.trim();clave.value="";void iniciar(url.value.trim(),token)};
    d.querySelector("[data-fin]").onclick=()=>detener("Transmisión terminada.");
    d.onclose=()=>{d.remove();panel=null};
  };
}
window.addEventListener("pagehide",()=>detener("Transmisión terminada."));
