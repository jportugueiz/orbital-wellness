import {pcmDJ,abrirSalidaDJ} from "./pcm-dj.js";
function perfilCaraNuca(az, elevacion, radio, brillo, ganancia) {
  const rad = Math.PI / 180;
  const eje = Math.cos(az * rad) * Math.cos(elevacion * rad);
  const frente = Math.max(0, eje);
  const centro = frente ** 16;
  const ancho = Math.abs(eje) ** 4;
  const punta = Math.abs(eje) ** 20;
  const nivel = Math.sign(eje) * (1.5 * ancho + .9 * punta) + 1.4 * frente ** 3 + .65 * centro;
  const agudos = Math.sign(eje) * (1.2 * ancho + .7 * punta) + .85 * centro;
  // Fixed headroom at the loudest frontal position. The user's fader remains independent.
  return [radio, Math.max(-1, Math.min(1, brillo + agudos / 3)),
    ganancia * 10 ** ((nivel - 4.45) / 20)];
}

async function solicitudCampo(url,options,puedeRepetir=true){
  for(let intento=0;;intento++){
    try{
      const respuesta=await fetch(url,options);
      if(respuesta.status<500||!puedeRepetir||intento>=3)return respuesta;
    }catch(e){if(!puedeRepetir||intento>=3||options.signal?.aborted)throw e}
    await new Promise(ok=>setTimeout(ok,80*2**intento));
    options.signal?.throwIfAborted();
  }
}
export async function crearCampo(ctx,reportar,signal){
  const enviar=async(op,datos={})=>{
    const r=await solicitudCampo("/native/command",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op,...datos}),signal:["stop","remove","mix","pose"].includes(op)?undefined:signal},op!=="start");
    if(!r.ok)throw Error("Motor nativo "+r.status);const v=await r.json();if(v.error)throw Error(v.error);return v;
  };
  await ctx.resume();await abrirSalidaDJ(enviar);
  const a=ctx.currentTime,estado=await enviar("stats"),delta=estado.frames/48000-(a+ctx.currentTime)/2;
  const id="beta-"+crypto.randomUUID(), end=new Map(),next=new WeakMap(),cache=new WeakMap(),voces=new Set(),ondas=new WeakMap(),pose=new Map();
  let seq=0,master=0,closed=false,busy=false;
  const ff=ctx.createGain.bind(ctx),fb=ctx.createBufferSource.bind(ctx),fo=ctx.createOscillator.bind(ctx),fw=ctx.createPeriodicWave.bind(ctx);
  const fallo=e=>{if(!closed)reportar(e.message)};
  function seguir(n){const con=n.connect.bind(n);n.connect=(b,...args)=>{next.set(n,b);if(b.nodoNativo){end.set(n,args[1]||0);return b}return con(b,...args)};return n}
  ctx.createGain=()=>seguir(ff());
  ctx.createPeriodicWave=(r,i,o)=>{const w=fw(r,i,o);ondas.set(w,[r,i,o]);return w};
  function inspeccionar(n){let nivel=1,i;
    for(let k=0;n&&k<32;k++,n=next.get(n)){if(n.gain)nivel*=n.nivelEn?n.nivelEn(ctx.currentTime):n.gain.value;if(end.has(n)){i=end.get(n);break}}
    return [i,nivel*(typeof master==="function"?master(i):master)];
  }
  async function asset(b){
    if(cache.has(b))return cache.get(b);
    const job=(async()=>{
      const res=await solicitudCampo("/native/asset",{signal,method:"POST",headers:{"Content-Type":"application/octet-stream"},body:pcmDJ(b)});
      if(!res.ok)throw Error("No se pudo cargar la pista en KU100");return (await res.json()).asset})();
    cache.set(b,job);try{return await job}catch(e){cache.delete(b);throw e}
  }
  async function tono(src,wave){const f=src.frequency.value,frames=Math.max(128,Math.round(48000*100/f));
    const c=new OfflineAudioContext(1,frames,48000),s=c.createOscillator();s.frequency.value=48000*100/frames;
    if(wave){const datos=ondas.get(wave);s.setPeriodicWave(c.createPeriodicWave(...datos))}else s.type=src.type;
    s.connect(c.destination);s.start();return c.startRendering();
  }
  function items(v){
    const [i,vol]=inspeccionar(v.src);const p=pose.get(i)||[0,0,1.6];const [radio,br,g]=perfilCaraNuca(...p,0,1);
    return [{row:v.row,when:ctx.currentTime+delta+.02,params:Array(36).fill(0).concat([20,20000,br,g,p[0],p[1],radio,.7,1])},
      {row:v.row,db:20*Math.log10(Math.max(.000001,vol)),mute:vol<=0||i===undefined}];
  }
  async function enviarNivel(){if(busy||closed)return;busy=true;
    try{const data=[...voces].filter(v=>v.listo).map(items);if(data.length){
      await enviar("pose",{items:data.map(v=>v[0])});await enviar("mix",{items:data.map(v=>v[1])})}}
    catch(e){fallo(e)}finally{busy=false}
  }
  const timer=setInterval(enviarNivel,32);
  function fuente(osc){
    const src=seguir(osc?fo():fb()),row=id+"-"+(++seq),v={src,row,listo:false};let wave,fin=Infinity;
    if(osc)src.setPeriodicWave=w=>{wave=w};
    async function retirar(){if(!voces.delete(v))return;
      try{await enviar("stop",{rows:[row]});await enviar("remove",{rows:[row]})}catch(e){fallo(e)}
      if(typeof src.onended==="function")src.onended();
    }
    src.stop=(t=ctx.currentTime)=>{fin=Math.min(fin,t);setTimeout(retirar,Math.max(0,(fin-ctx.currentTime)*1000))};
    src.start=(t=ctx.currentTime,offset=0,duracion)=>{voces.add(v);
      (async()=>{const b=osc?await tono(src,wave):src.buffer;const key=await asset(b);
        if(closed||!voces.has(v)||ctx.currentTime>=fin)return;
        const [p,m]=items(v);await enviar("pose",{items:[p]});await enviar("mix",{items:[m]});
        if(closed||!voces.has(v))return;
        await enviar("start",{when:Math.max(t,ctx.currentTime)+delta,items:[{row,asset:key,token:row,offset,loop:osc||src.loop,loopStart:src.loopStart||0,loopEnd:src.loopEnd||b.duration}]});
        if(closed||!voces.has(v)){await enviar("stop",{rows:[row]});return}
        v.listo=true;src.alIniciar?.();if(duracion!=null||(!osc&&!src.loop))src.stop(ctx.currentTime+(duracion??(b.duration-offset)));
      })().catch(e=>{if(src.alError)src.alError(e);else fallo(e)})};
    return src;
  }
  ctx.createBufferSource=()=>fuente(false);ctx.createOscillator=()=>fuente(true);
  return {precargar:asset,conectar(n,i){end.set(n,i)},posiciones(ps){for(const [i,az,el,r] of ps)pose.set(i,[az,el,r])},
    volumen(v){master=v},async cerrar(){closed=true;clearInterval(timer);const rows=[...voces].map(v=>v.row);voces.clear();
      if(rows.length){await enviar("mix",{items:rows.map(row=>({row,db:-100}))});await new Promise(r=>setTimeout(r,100));await enviar("stop",{rows});await enviar("remove",{rows})}
      await ctx.close()}};
}

