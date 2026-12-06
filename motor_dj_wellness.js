/* ORBITAL Wellness · MOTOR DE DJ EN EL NAVEGADOR (06-12-2026, pedido de Jorge:
   «el único motor válido para TODO ORBITAL, DJ o Wellness, es el motor actual de DJ»).

   El mismo código Rust del orbital-motor.exe (engine.rs, ku.rs, master.rs, room.rs…) compilado a WebAssembly corre
   en UN AudioWorklet («orbital-motor-dj»). Toda la espacialización 8D (KU100 C, reflector, altura, distancia, sala)
   y todo el master (sala de DJ, compresor, recorte) los hace ese motor. Nada pasa por la cadena web vieja:
   - Cada voz de Wellness (ORB.mkVoice: Mesa/Orbital Live 8D, Baño de frecuencias, pistas de Sound Healing) es una
     ENTRADA EN VIVO del nodo del motor → fila "w<k>" del motor. Las fuentes (trozos de 12 s, osciladores, muestras)
     siguen naciendo en WebAudio y se transmiten en vivo: las pistas largas no se cargan enteras en memoria.
   - Lo que antes entraba directo al master (canción de la Mesa, fondos, binaural, voz guía…) va por el BUS ESTÉREO
     del motor (fila "__metronome": sin 8D, pasa por el master de DJ).
   - ORB.M sigue existiendo solo como panel de control: sus ganancias (hd, agc, genius, vol, deck, salida DJ),
     su IR de sala y su EQ se mandan al motor con las órdenes «master» y «room» EXACTAMENTE como la página de DJ.
     ORB.M.out recibe la salida del motor (pausa/fundidos de Wellness, medidores y grabación siguen funcionando).
   - REFLECTOR y ALTURA: los del propio motor, siempre encendidos (se retiraron los parches web orbDJX/ORB_DJX).
   Diagnóstico (F12): MDJ.stat · await MDJ.stats() */
(()=>{'use strict';
const NV=24;                 // voces 8D simultáneas (entradas en vivo); la entrada NV es el bus estéreo
const SR=48000;
const SIMD=!/[?&]mdj_simd=0/.test(location.search)&&(()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}catch(e){return false}})();
const BASE=(document.currentScript&&document.currentScript.src)?new URL(".",document.currentScript.src).href:"";
const stat={simd:SIMD,wasm:null,ready:false,error:null,voices:0,voicesNow:0,stolen:0,released:0,poses:0,masters:0,room:null,fallbackOffline:0,blocked:[],t0:null};
const MDJ={on:true,NV,stat,ctx:null,node:null,M:null,bus:null,t0:null,free:[...Array(NV).keys()],live:new Map(),readyP:null};
globalThis.MDJ=MDJ;
const err=(w,e)=>{const m=w+": "+(e&&e.message||e);stat.error=m;console.error("[motor DJ]",m);banner(m)};

/* ---------- objeto «nulo» para los campos de la voz vieja que ya no existen (filtros, retardos, envíos…) ---------- */
const NUL=new Proxy(function(){},{get(t,k){if(k===Symbol.toPrimitive)return ()=>0;if(k==="value")return 0;if(k==="then"||typeof k==="symbol")return undefined;return NUL},apply(){return NUL},set(){return true}});
const FLAGS=new Set(["ab","ku","labPos","cueInput","benzai","benzaiError","compression","djx","_djxP","duck","wsR","iso","di","dx","mp","_mo"]);
const voiceProxy=v=>new Proxy(v,{get(t,k){if(k in t)return t[k];if(typeof k==="symbol"||FLAGS.has(k))return undefined;return NUL},set(t,k,x){t[k]=x;return true}});

/* ---------- carga del motor ---------- */
async function load(c){
  const name=SIMD?"orbital-motor-dj.wasm":"orbital-motor-dj-nosimd.wasm";stat.wasm=name;
  const [,module,hrirk]=await Promise.all([
    c.audioWorklet.addModule(BASE+"orbital-motor-dj-worklet.js"),
    fetch(BASE+name).then(r=>{if(!r.ok)throw Error(name+" HTTP "+r.status);return r.arrayBuffer()}).then(b=>WebAssembly.compile(b)),
    fetch(BASE+"hrirk.json").then(r=>{if(!r.ok)throw Error("hrirk.json HTTP "+r.status);return r.text()})]);
  const node=new AudioWorkletNode(c,"orbital-motor-dj",{numberOfInputs:NV+1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:"explicit",channelInterpretation:"speakers",
    processorOptions:{module,hrirk,setup:[{bus:true},{cmd:{op:"reflector",on:true}},{cmd:{op:"altura",on:true}},{cmd:{op:"open"}}]}});
  node.onprocessorerror=e=>err("procesador",e.message||"error en el worklet");
  let id=0;const wait=new Map();
  node.port.onmessage=({data})=>{if(data.t0!=null&&!MDJ.t0real){MDJ.t0real=true;MDJ.t0=stat.t0=data.t0;stat.quantum=data.quantum}if(data.id!=null&&wait.has(data.id)){wait.get(data.id)(data);wait.delete(data.id)}else if(data.error)err("motor",data.error)};
  MDJ.ask=(m,tr)=>new Promise((ok,ko)=>{m.id=++id;wait.set(m.id,d=>d.ok?ok(d.data):ko(Error(d.error)));node.port.postMessage(m,tr||[])});
  MDJ.node=node;MDJ.t0=c.currentTime;// provisional hasta que el worklet diga su primer bloque
  node.connect(MDJ.M.out);MDJ.bus.connect(node,0,NV);
  for(const v of MDJ.live.values())hook(v);
  await room();syncMaster(true);setInterval(()=>{syncMaster(false);try{if(MDJ.M.cv.cv.buffer!==roomKey)room()}catch(e){}},100);
  stat.ready=true;
}
const send=m=>{if(MDJ.node)MDJ.node.port.postMessage(m)};
const ask=m=>MDJ.ask?MDJ.ask(m):Promise.reject(Error("motor aún no listo"));

/* ---------- master y sala: las mismas órdenes que la página de DJ (LAB_DJ_NATIVE) ---------- */
let masterKey="";
function masterGain(){const m=MDJ.M;return m?[m.hd,m.agc,m.genius,m.vol,m.deckGain].reduce((a,n)=>a*(n?.gain?.value??1),ORB.djOutputGain||1):1}
function syncMaster(force){const m=MDJ.M;if(!m||!MDJ.node)return;const gain=masterGain(),tone=m.djTone?m.djTone.map(q=>+q.gain.value.toFixed(3)):null,post=(ORB.djOutputGain||1)>1,
  key=gain.toFixed(6)+"|"+(tone||[]).join(",")+"|"+post;if(key!==masterKey||force){masterKey=key;stat.masters++;send({cmd:{op:"master",gain,tone,post}})}}
let roomKey=null;
async function room(){const m=MDJ.M;try{const ir=m.cv.cv.buffer;if(!ir)throw Error("sin IR");if(roomKey===ir)return;roomKey=ir;const n=ir.length,x=new Float32Array(n*2);x.set(ir.getChannelData(0));x.set(ir.getChannelData(1)||ir.getChannelData(0),n);
  const a=await ask({asset:x.buffer},[x.buffer]),eq=m.eqR.flatMap(q=>[q.type==="lowshelf"?3:q.type==="highshelf"?4:2,q.frequency.value,q.Q.value,q.gain.value]);
  await ask({cmd:{op:"room",asset:a.asset,frames:n,eq,inputGain:m.revQ.gain.value,outputGain:m.wet.gain.value}});stat.room={frames:n,seconds:+(n/SR).toFixed(2),eq:eq.length/4,inputGain:m.revQ.gain.value,outputGain:m.wet.gain.value,key:m.cv.key}}
  catch(e){stat.room="sala por defecto del motor ("+e.message+")"}}

/* ---------- ORB.M: queda como panel; su salida pasa a ser la del motor ---------- */
MDJ.master=function(c,M){
  if(!(c instanceof AudioContext))return;// render offline / exportaciones: fuera de este cambio
  const prev=MDJ.M;MDJ.ctx=c;MDJ.M=M;
  const cut=n=>{try{n&&n.disconnect()}catch(e){}};
  cut(M.limOn);cut(M.limOff);              // la cadena web (limitador, recorte, DJ post…) ya no llega a la salida
  cut(M.rev);cut(M.wet);cut(M.erG);        // sala y reflexiones web: fuera (las hace el motor)
  const bus=MDJ.bus=c.createGain();bus.channelCount=2;bus.channelCountMode="explicit";bus.channelInterpretation="speakers";
  cut(M.in);M.in.connect(bus);             // M.dry → M.in → bus estéreo del motor (canción de la Mesa, fondos, kit de instrumentos…)
  cut(M.vol);M.vol.connect(bus);           // binaural (M.bin → M.vol), eco, voz guía…
  if(prev&&prev!==M&&MDJ.node){try{MDJ.node.disconnect()}catch(e){}MDJ.node.connect(M.out);bus.connect(MDJ.node,0,NV);roomKey=null;room();syncMaster(true)}
  if(!MDJ.readyP)MDJ.readyP=load(c).catch(e=>{err("no se pudo cargar el motor DJ",e);throw e});
  if(roomKey&&MDJ.node)room();
};

/* ---------- voces 8D → filas en vivo del motor ---------- */
function hook(v){if(!MDJ.node||v.hooked||v.dead)return;v.hooked=true;v.lvl.connect(MDJ.node,0,v.row);send({stream:v.row});if(v.last)pose(v,v.last,MDJ.ctx.currentTime)}
MDJ.mkVoice=function(c,m,o){
  if(c!==MDJ.ctx){stat.fallbackOffline++;return null}
  let row=MDJ.free.shift();
  if(row==null){const old=[...MDJ.live.values()].sort((a,b)=>a.born-b.born)[0];stat.stolen++;MDJ.release(old,.02,true);row=old.row}
  const v={__mdj:true,c,m,row,__raw:null,born:performance.now(),k:o.k==null?1:o.k,reverb:o.reverb??1,dj:o.dj===true,ren:"motor-dj",originalMix:0,ab:false,last:null,hooked:false,dead:false};
  v.__raw=v;v.src=c.createGain();v.lvl=c.createGain();v.lvl.gain.value=o.gain==null?1:o.gain;v.src.connect(v.lvl);v.mono=v.lvl;
  MDJ.live.set(row,v);stat.voices++;stat.voicesNow=MDJ.live.size;hook(v);
  return voiceProxy(v);
};
const posQ=new Map();let posT=0;
function flushPoses(){posT=0;if(!posQ.size||!MDJ.node)return;const items=[...posQ.values()];posQ.clear();stat.poses+=items.length;send({cmd:{op:"pose",items}})}
function pose(v,P,t){if(MDJ.noPose)return;const az=+P[0],el=+P[1],r=+P[2];if(!(isFinite(az)&&isFinite(el)&&isFinite(r)))return;
  const when=Math.max(0,(t??MDJ.ctx.currentTime)-(MDJ.t0??MDJ.ctx.currentTime));
  const p=new Array(45).fill(0);p[36]=20;p[37]=20000;p[38]=0;p[39]=1;p[40]=az;p[41]=el;p[42]=Math.max(.1001,r);p[43]=.7;p[44]=Math.max(1e-4,(globalThis.ORB_DJ_SALA||1)*(v.reverb??1));
  /* Suelos (06-12): el motor suaviza el envío a la sala y la ganancia direccional hacia su objetivo (×0,99/muestra, f32). Con objetivo 0
     («sala seca» de Healing, o r ≤ 0,1 m) el valor se queda atascado en un desnormal: el .exe lo anula con FTZ, wasm no puede, y la sala
     del master pasa a costar ×4. Con sala ≥ 1e-4 (reverb a −80 dB de la sala completa) y r ≥ 0,1001 m nunca se apunta a 0. */
  posQ.set(v.row,{row:"w"+v.row,when,params:p});if(!posT){posT=1;queueMicrotask(flushPoses)}}
MDJ.voicePos=function(v,t,P,k,ramp){v=v.__raw||v;v.last=P;if(!v.dead&&v.hooked)pose(v,P,t)};
MDJ.voiceMix=function(v,t,depth,inten,ab){v=v.__raw||v;v.k=Math.max(.05,depth/.7)*inten;v.ab=!!ab};// «Original» (A/B) no existe en el motor de DJ: siempre 8D
MDJ.release=function(v,fade=.05,now){v=v&&(v.__raw||v);if(!v||v.dead)return;v.dead=true;stat.released++;const c=MDJ.ctx,t=c.currentTime;
  try{v.lvl.gain.cancelScheduledValues(t);v.lvl.gain.setValueAtTime(v.lvl.gain.value,t);v.lvl.gain.setTargetAtTime(0,t,Math.max(.005,fade))}catch(e){}
  const done=()=>{try{v.lvl.disconnect()}catch(e){}send({end:v.row});if(MDJ.live.get(v.row)===v)MDJ.live.delete(v.row);stat.voicesNow=MDJ.live.size;if(!now)MDJ.free.push(v.row)};
  if(now)done();else setTimeout(done,Math.max(60,fade*6000))};
MDJ.stats=reset=>ask({stats:1,reset:!!reset});

/* ---------- motores web viejos: apagados ---------- */
function apagarViejos(){
  try{if(typeof HEALING_KU100!=="undefined"){const K=HEALING_KU100;Object.defineProperty(K,"disponible",{configurable:true,get(){return false}});K.prepare=()=>Promise.resolve();K.voice=()=>null;K.voiceW=null}}catch(e){stat.blocked.push("HEALING_KU100: "+e.message)}
}
const f0=window.fetch;window.fetch=function(u,o){const s=typeof u==="string"?u:u&&u.url||"";if(/orbital-spatial\.wasm/.test(s)){stat.blocked.push("fetch "+s);return Promise.reject(Error("motor web viejo retirado"))}return f0.apply(this,arguments)};
document.addEventListener("DOMContentLoaded",apagarViejos);apagarViejos();

/* ---------- aviso visible si el motor no carga (nunca vuelve en silencio al motor web viejo) ---------- */
let bn=null;function banner(m){try{if(!document.body)return;if(!bn){bn=document.createElement("div");bn.setAttribute("role","alert");
  bn.style.cssText="position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483647;background:#3a1010;color:#ffd9d9;border:1px solid #ff6b6b;border-radius:10px;padding:8px 14px;font:600 13px system-ui;max-width:80vw";document.body.append(bn)}
  bn.textContent="Motor DJ: "+m;bn.hidden=false}catch(e){}}
})();
