import {trayectoriaLenta,banco,periodo,alturaBase,distanciaBase} from "./recorridos-wellness.js";
export {trayectoriaLenta,banco,periodo};
class MotorDePractica {
  constructor(modulo, hrir, filas){
    const e=this.e=new WebAssembly.Instance(modulo,{}).exports;
    const p=e.orb_scratch(hrir.length);
    new Uint8Array(e.memory.buffer,p,hrir.length).set(hrir);
    if(e.orb_init(hrir.length)!==0)throw Error("KU100");
    e.orb_reflector(1);e.orb_altura(1);
    this.frames=0;this.colaSilenciosa=0;this.enReposo=false;this.pendientes=[];
    this.ptr=Array.from({length:filas},(_,i)=>e.orb_stream(i));
    this.out=e.orb_out_ptr();
    this.actualizar();
  }
  actualizar(){
    const b=this.e.memory.buffer;
    if(this.buffer===b)return;
    this.buffer=b;
    this.canales=this.ptr.map(p=>new Float32Array(b,p,128));
    this.salida=new Float32Array(b,this.out,256);
  }
  pose(fila,t,az,el,r){
    if(this.enReposo){this.pendientes[fila]=[az,el,r];return}
    this.e.orb_pose(fila,this.frames/48000,az,el,r,.7,1,20,20000,0,1);
  }
  render(activo=true){
    if(this.enReposo){
      if(!activo)return;this.enReposo=false;this.colaSilenciosa=0;
      for(let i=0;i<this.pendientes.length;i++){const p=this.pendientes[i];if(p)this.pose(i,0,...p)}
    }
    this.e.orb_render();this.frames+=128;
    this.actualizar();
    if(activo){this.colaSilenciosa=0;return}
    let pico=0;for(let j=0;j<256;j++)pico=Math.max(pico,Math.abs(this.salida[j]));
    this.colaSilenciosa=pico<1e-9?this.colaSilenciosa+1:0;
    if(this.colaSilenciosa>=96){this.enReposo=true;this.salida.fill(0)}
  }
}
const radian=Math.PI/180;
function anclarGesto(g,t) {
  if(!g)return null;
  const base=trayectoriaLenta(t), siguiente=trayectoriaLenta(t+.25);
  const rumbo=Math.atan2(siguiente.altura-base.altura,siguiente.az-base.az);
  const giro=g.rumbo==null?0:g.rumbo-rumbo;
  return {base,az:g.az,el:g.el,r:g.r,cos:Math.cos(giro),sin:Math.sin(giro)};
}
function poseGesto(g,espacio) {
  const x=espacio.az-g.base.az,y=espacio.altura-g.base.altura;
  const inclinacion=(g.el+g.sin*x+g.cos*y)*radian;
  // Cruzar un polo conserva la continuidad del recorrido tridimensional.
  const az=g.az+g.cos*x-g.sin*y+(Math.cos(inclinacion)<0?180:0);
  return [az,Math.asin(Math.sin(inclinacion))/radian,Math.max(.35,g.r+espacio.distancia-g.base.distancia)];
}
class EspejoOrbital extends AudioWorkletProcessor{
  constructor(opciones){
    super();
    const {modulo,hrir,alturas,notas=0,salidaPorBus=false}=opciones.processorOptions;
    this.salidaPorBus=salidaPorBus;
    this.voz=new MotorDePractica(modulo,hrir,1+notas);
    this.notas=Array(notas).fill(null);
    this.mus=new MotorDePractica(modulo,hrir,2);
    this.alturas=alturas;
    this.origen=currentTime;
    this.elevacion=alturaBase;
    this.distancia=distanciaBase;
    this.relojMotor=0;
    this.limite=1;
    this.estado={};
    this.port.onmessage=({data})=>{
      if(data.tipo==="gestoInstrumento"){
        this.gesto=anclarGesto(data.gesto,currentTime-this.origen);
        this.ubicar(currentTime-this.origen);
      }else if(data.tipo==="notaInstrumento"&&Number.isInteger(data.i)&&data.i>=0&&data.i<this.notas.length){
        this.notas[data.i]=anclarGesto(data.gesto,currentTime-this.origen);
        if(this.notas[data.i])this.ubicar(currentTime-this.origen);
        else {
          this.voz.actualizar();
          this.voz.canales[data.i+1].fill(0);
        }
      }else if(data.tipo==="frase"){
        this.guia=data.activa?{id:data.id,t0:data.t0,offset:data.offset,rate:data.rate}:null;
      }else if(data.tipo==="estado"){
        const notas=this.notas.flatMap((g,i)=>g?[{i,origen:[g.az,g.el,g.r],pose:poseGesto(g,this.espacio)}]:[]);
        this.port.postMessage({consulta:data.consulta,estado:{...this.estado,notas}});
      }
    };
    // Fijar la primera pose. Los siguientes bloques llegan con el reloj real del dispositivo.
    this.ubicar(0);
    // Consume la primera cola de silencio mientras el dispositivo está suspendido.
    const vacias=Array.from({length:2+notas},()=>[]);
    const silencio=[[new Float32Array(128),new Float32Array(128)]];
    for(let i=0;i<96;i++)this.process(vacias,silencio);
    this.relojMotor=0;this.estado={};this.origen=currentTime;
    this.port.postMessage({tipo:"preparado"});
  }
  ubicar(segundos){
    const espacio=trayectoriaLenta(segundos), az=espacio.az;
    this.espacio=espacio;
    let altura=espacio.altura,r=espacio.distancia;
    const g=this.guia;
    const puntos=g&&this.alturas[g.id];
    if(puntos){
      const t=(this.origen+segundos-g.t0)*g.rate+g.offset;
      let i=1;
      while(i<puntos.length&&puntos[i][0]<t)i++;
      const a=puntos[i-1],b=puntos[Math.min(i,puntos.length-1)];
      const u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]||1)));
      const w=u*u*(3-2*u);
      altura=a[1]+w*(b[1]-a[1]);r=a[2]+w*(b[2]-a[2]);
    }
    // Entrar o salir de una frase orienta ambos lados gradualmente.
    const peso=1-Math.exp(-512/(48000*.15));
    this.elevacion+=(altura-this.elevacion)*peso;
    this.distancia+=(r-this.distancia)*peso;
    const el=this.elevacion;
    const t=this.relojMotor/48000;
    this.poseVoz=this.gesto?poseGesto(this.gesto,espacio):[az,el,this.distancia];
    this.voz.pose(0,t,...this.poseVoz);
    for(let i=0;i<this.notas.length;i++) {
      const nota=this.notas[i];
      if(nota)this.voz.pose(i+1,t,...poseGesto(nota,espacio));
    }
    const a=(az+180)*radian,h=-el*radian;
    for(let i=0;i<2;i++){
      const w=(i?10:-10)*radian;
      const x=Math.sin(a)*Math.cos(h)*Math.cos(w)+Math.cos(a)*Math.sin(w);
      const z=Math.cos(a)*Math.cos(h)*Math.cos(w)-Math.sin(a)*Math.sin(w);
      this.mus.pose(i,t,Math.atan2(x,z)/radian,Math.asin(Math.sin(h)*Math.cos(w))/radian,this.distancia);
    }
    const lado=-Math.sin(az*radian)*Math.cos(el*radian);
    this.izq=Math.sqrt(1-.72*lado);this.der=Math.sqrt(1+.72*lado);
    this.az=az;
    this.movimiento=espacio.movimiento;
  }
  process(entradas,salidas){
    const out=salidas[0];
    if(!out.length)return true;
    const n=out[0].length;
    for(let offset=0;offset<n;offset+=128){
      if(this.relojMotor%512===0)this.ubicar(currentTime-this.origen+offset/48000);
      this.voz.actualizar();this.mus.actualizar();
      const v=this.voz.canales[0], l=this.mus.canales[0], r=this.mus.canales[1];
      const vl=entradas[0][0],vr=entradas[0][1]||vl,ml=entradas[1][0],mr=entradas[1][1]||ml;
      let ev=0,em=0;
      for(let i=0;i<128;i++){
        const j=offset+i;
        v[i]=vl ? .5*(vl[j]+vr[j]) : 0;
        l[i]=ml ? .5*ml[j] : 0;r[i]=mr ? .5*mr[j] : 0;
        ev+=v[i]*v[i];em+=l[i]*l[i]+r[i]*r[i];
      }
      for(let canal=0;canal<this.notas.length;canal++){
        if(!this.notas[canal])continue;
        const entrada=entradas[canal+2],destino=this.voz.canales[canal+1];
        const izq=entrada[0],der=entrada[1]||izq;
        for(let i=0;i<128;i++){
          const j=offset+i,x=izq?.[j]??0,y=der?.[j]??x;
          destino[i]=.5*(x+y);
          ev+=destino[i]*destino[i];
        }
      }
      this.voz.render(ev>0);this.mus.render(em>0);
      const bv=this.voz.salida,bm=this.mus.salida;
      for(let i=0;i<128;i++){
        const izq=bv[2*i]+bm[2*i]*this.izq;
        const der=bv[2*i+1]+bm[2*i+1]*this.der;
        const techo=.94/Math.max(.94,Math.abs(izq),Math.abs(der));
        this.limite=Math.min(techo,this.limite+(1-this.limite)*.00025);
        const ganancia=this.salidaPorBus?1:this.limite;
        out[0][offset+i]=izq*ganancia;out[1][offset+i]=der*ganancia;
      }
      this.relojMotor+=128;
      if(this.relojMotor%2048===0)this.estado={tiempo:currentTime,azVoz:this.az,azMusica:this.az+180,
        elVoz:this.elevacion,elMusica:-this.elevacion,distancia:this.distancia,movimiento:this.movimiento,
        energiaVoz:ev/128,energiaMusica:em/128,frase:this.guia?.id||null,
        instrumento:this.gesto?this.poseVoz:null};
    }
    return true;
  }
}
registerProcessor("wellness-espejo-orbital",EspejoOrbital);
