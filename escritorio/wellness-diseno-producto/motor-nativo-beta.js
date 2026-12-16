import {pcmDJ,abrirSalidaDJ} from "./pcm-dj.js";
const SR=48000;
async function post(ruta,cuerpo){
  const bin=cuerpo instanceof ArrayBuffer;
  const r=await fetch("/native/"+ruta,{method:"POST",headers:{"Content-Type":bin?"application/octet-stream":"application/json"},body:bin?cuerpo:JSON.stringify(cuerpo)});
  if(!r.ok)throw Error("Motor nativo: HTTP "+r.status);
  const data=await r.json();if(data.error)throw Error(data.error);return data;
}
export async function abrirNativo(ctx,capas){
  const prefijo="well-"+crypto.randomUUID()+"-", ids=Array.from({length:capas},(_,i)=>[prefijo+i]);
  const cmd=(op,data={})=>post("command",{op,...data});
  await abrirSalidaDJ(cmd);
  const antes=ctx.currentTime,st=await cmd("stats"),delta=st.frames/SR-(antes+ctx.currentTime)/2;
  let activo=true,enVuelo=false,pendiente=null;
  const tick=async(items,vol)=>{
    pendiente=[items,vol];if(enVuelo)return;enVuelo=true;
    try{while(activo&&pendiente){
      const [poses,niveles]=pendiente;pendiente=null;
      const items=poses.flatMap((it,i)=>ids[i].map(row=>({...it,row,when:ctx.currentTime+delta+.025})));
      await cmd("pose",{items});
      if(activo)await cmd("mix",{items:niveles.flatMap((v,i)=>ids[i].map(row=>({row,db:20*Math.log10(Math.max(.000001,v)),mute:false})))});
    }}finally{enVuelo=false}
  };
  return {tick,
    async preparar(bufs,k,skip){
      const items=[];for(let i=0;i<bufs.length;i++){
        const b=bufs[i];if(!b||skip>=b.duration)continue;
        const n=Math.min(b.length,12*SR);
        if(!activo)return [];
        const a=await post("asset",pcmDJ(b,n,k===0,n<12*SR));
        items.push({row:ids[i][0],asset:a.asset,token:(k>0&&skip===0?"well-cont:":"")+prefijo+k+"-"+i,offset:skip});
      }
      return items;
    },
    async iniciar(items,when){if(activo&&items.length)await cmd("start",{items,when:when+delta});},
    async cerrar(){activo=false;pendiente=null;
      const rows=ids.flat();await cmd("mix",{items:rows.map(row=>({row,db:-100}))});
      await new Promise(ok=>setTimeout(ok,100));await cmd("stop",{rows});
      await cmd("remove",{rows});
    }
  };
}
