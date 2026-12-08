// Los hilos calculan la espacialización. El hilo del dispositivo solamente mezcla
// bloques emparejados, aplica niveles y usa el mismo limitador del procesador.
class PuenteRespirar extends AudioWorkletProcessor {
 static get parameterDescriptors(){return ["voz","musica"].map(name=>({name,defaultValue:1,minValue:0,maxValue:1,automationRate:"a-rate"}))}
 constructor(opciones){
  super();
  this.siguiente=0;this.margen=opciones.processorOptions.margenRespirar;this.puertos=[];this.colas=[new Map(),new Map()];
  this.ordenes=[];this.estado={};this.limite=1;this.tardios=0;this.ausentes=0;this.listos=0;
  this.port.onmessage=({data:d})=>{
   if(d.tipo==="enlace"){
    this.puertos=d.puertos;
    this.puertos.forEach((puerto,i)=>{puerto.onmessage=({data:r})=>{
     if(r.listo){if(++this.listos===2)this.port.postMessage({tipo:"preparado"});return}
     if(r.id<this.siguiente-this.margen){this.tardios++;return}
     this.colas[i].set(r.id,r);
    }});
   }else if(d.tipo==="estado"){
    this.port.postMessage({consulta:d.consulta,estado:{...this.estado,procesamiento:"buses-paralelos",bloquesAusentes:this.ausentes,bloquesTardios:this.tardios,bloques:this.siguiente}});
   }else this.ordenes.push(d);
  };
 }
 process(entradas,salidas,niveles){
  const out=salidas[0];if(!out.length||this.listos!==2)return true;
  const n=out[0].length,id=this.siguiente++,esperado=id-this.margen,ordenes=this.ordenes;this.ordenes=[];
  this.puertos.forEach((p,i)=>{
   const e=entradas[i],izq=e[0]?e[0].slice():null,der=e[1]?e[1].slice():null;
   const transferir=[];if(izq)transferir.push(izq.buffer);if(der)transferir.push(der.buffer);
   p.postMessage({id,n,t:currentTime,izq,der,ordenes},transferir);
  });
  if(esperado<0)return true;
  const v=this.colas[0].get(esperado),m=this.colas[1].get(esperado);
  this.colas[0].delete(esperado);this.colas[1].delete(esperado);
  if(!v||!m){this.ausentes++;return true}
  this.estado={...v.estado,energiaMusica:m.estado.energiaMusica};
  const voz=niveles.voz,mus=niveles.musica;
  for(let j=0;j<n;j++){
   const gv=voz.length===1?voz[0]:voz[j],gm=mus.length===1?mus[0]:mus[j];
   const iz=v.izq[j]*gv+m.izq[j]*gm,de=v.der[j]*gv+m.der[j]*gm;
   const techo=.94/Math.max(.94,Math.abs(iz),Math.abs(de));
   this.limite=Math.min(techo,this.limite+(1-this.limite)*.00025);
   out[0][j]=iz*this.limite;out[1][j]=de*this.limite;
  }
  return true;
 }
}
registerProcessor("orbital-respirar-paralelo",PuenteRespirar);
