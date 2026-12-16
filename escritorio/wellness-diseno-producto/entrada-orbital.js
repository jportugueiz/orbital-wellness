class FlujoOrbital extends AudioWorkletProcessor {
 constructor(){
  super();
  const ring=this.ring=new Float32Array(96000);
  this.r=this.w=0;this.listo=false;this.aviso=false;
  let resto=new Uint8Array(0);
  this.port.onmessage=({data})=>{
   const bytes=new Uint8Array(resto.length+data.length);bytes.set(resto);bytes.set(data,resto.length);
   const n=bytes.length-(bytes.length%8);resto=bytes.slice(n);
   for(const x of new Float32Array(bytes.buffer,0,n/4))ring[this.w++%ring.length]=x;
   if(this.w-this.r>ring.length)this.r=this.w-24000;
  }
 }
 process(_,outputs){
  const [l,r]=outputs[0];
  if(!this.listo&&this.w-this.r>=14400)this.listo=true;
  if(this.w-this.r<l.length*2)this.listo=false;
  if(this.listo)for(let i=0;i<l.length;i++){
   l[i]=this.ring[this.r++%this.ring.length];r[i]=this.ring[this.r++%this.ring.length];
   if(!this.aviso&&Math.max(Math.abs(l[i]),Math.abs(r[i]))>.0001){this.aviso=true;this.port.postMessage(true)}
  }
  return true;
 }
}
registerProcessor('orbital-pcm',FlujoOrbital);
