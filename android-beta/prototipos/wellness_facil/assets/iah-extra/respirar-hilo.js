// Cada hilo ejecuta el procesador original con un solo bus activo.
globalThis.currentTime=0;
globalThis.AudioWorkletProcessor=class {constructor(){this.port={postMessage(){}}}};
let Procesador;
globalThis.registerProcessor=(_,clase)=>{Procesador=clase};
self.onmessage=async({data:{rol,puerto,opciones,origen}})=>{
 try{
  globalThis.currentTime=origen;
  await import("./espejo-procesador.js");
  const motor=new Procesador({processorOptions:{...opciones,salidaPorBus:true}});
  puerto.onmessage=({data:d})=>{
   globalThis.currentTime=d.t;
   for(const orden of d.ordenes)motor.port.onmessage({data:orden});
   const entradas=[[],[]];
   if(d.izq)entradas[rol]=[d.izq,d.der||d.izq];
   const canal=[new Float32Array(d.n),new Float32Array(d.n)];
   motor.process(entradas,[canal]);
   puerto.postMessage({id:d.id,izq:canal[0],der:canal[1],estado:motor.estado},canal.map(c=>c.buffer));
  };
  puerto.postMessage({listo:true});
 }catch(e){self.postMessage({error:String(e.message||e)})}
};
