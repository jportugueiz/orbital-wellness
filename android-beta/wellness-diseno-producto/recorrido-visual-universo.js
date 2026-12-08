import {banco} from "../prototipos/wellness_facil/assets/iah-extra/recorridos-wellness.js";

const escalaAltura=.58, escalaCampo=24, borde=.12, recuadre=.32;
const limitesAltura=[-20,85], limitesCampo=[12,97];
const limitar=(v,min,max)=>Math.max(min,Math.min(max,v));

function geometria({ruta}) {
  const inicial=ruta.frames[0];
  const puntos=ruta.frames.map(([az,alt,r])=>[
    az-inicial[0], (alt-inicial[1])*escalaAltura, (r-inicial[2])*escalaCampo
  ]);
  const saltos=puntos.slice(1).map((p,i)=>{
    const a=puntos[i];
    return Math.max(Math.abs(p[0]-a[0])/17,Math.abs(p[1]-a[1])/7,Math.abs(p[2]-a[2])/6);
  });
  return {
    id:ruta.id, familia:ruta.family, puntos,
    segundos:Math.max(16,ruta.seconds*2.5,Math.max(...saltos)*(puntos.length-1)/(1-borde))
  };
}

export const bancoVisual=banco.map(geometria);
const familias=[...new Set(bancoVisual.map(ruta=>ruta.familia))];

export function crearSelectorVisual(dirigir) {
  const usados=new Set();
  let indice=0,frase=0,energiaAnterior=0;
  return function elegir(nivel) {
    if(usados.size===bancoVisual.length)usados.clear();
    const disponibles=bancoVisual.filter(ruta=>!usados.has(ruta.id));
    while(!disponibles.some(ruta=>ruta.familia===familias[indice]))indice=(indice+1)%familias.length;
    const grupo=disponibles.filter(ruta=>ruta.familia===familias[indice]);
    indice=(indice+1)%familias.length;
    const plan=dirigir({
      pistas:[{id:"camara",rol:"paisaje visual",nivel}],
      banco:grupo.map(ruta=>({id:ruta.id,family:ruta.familia,seconds:ruta.segundos})),
      bpm:60,energiaAnterior,frase:frase++
    });
    energiaAnterior=plan.energia;
    const identificador=plan.movimientos.find(m=>m.id==="camara")?.preset;
    const ruta=grupo.find(p=>p.id===identificador);
    if(!ruta)throw Error("AInstein no pudo elegir una figura del banco.");
    usados.add(ruta.id);
    return {ruta,autor:plan.autor,segundos:Math.max(plan.espera,ruta.segundos)};
  };
}

function centrar(valor,limites,puntos,eje) {
  const deltas=puntos.map(p=>p[eje]);
  return limitar(valor,limites[0]-Math.min(...deltas),limites[1]-Math.max(...deltas));
}

export function crearTramoVisual(eleccion,origen,t) {
  const {ruta,segundos}=eleccion;
  const alt=centrar(origen.alt,limitesAltura,ruta.puntos,1);
  const fov=centrar(origen.fov,limitesCampo,ruta.puntos,2);
  const masTiempo=Math.max(Math.abs(alt-origen.alt),Math.abs(fov-origen.fov))*1.5/(7*recuadre);
  return {ruta,origen,t,alt,fov,duracion:Math.max(segundos,masTiempo)*1000};
}

function fase(u) {
  if(u<borde)return u*u/(2*borde*(1-borde));
  if(u>1-borde)return 1-fase(1-u);
  return (u-borde/2)/(1-borde);
}

export function poseVisual(tramo,t) {
  const u=limitar((t-tramo.t)/tramo.duracion,0,1);
  const puntos=tramo.ruta.puntos, indice=fase(u)*(puntos.length-1);
  const i=Math.floor(indice), a=puntos[i], b=puntos[Math.min(i+1,puntos.length-1)];
  const delta=a.map((valor,j)=>valor+(b[j]-valor)*(indice-i));
  const w=limitar(u/recuadre,0,1), encuadre=w*w*(3-2*w);
  const {origen}=tramo;
  return {
    az:origen.az+delta[0],
    alt:limitar(origen.alt+(tramo.alt-origen.alt)*encuadre+delta[1],-25,89.5),
    fov:limitar(origen.fov+(tramo.fov-origen.fov)*encuadre+delta[2],2,100),
    terminado:u===1
  };
}
