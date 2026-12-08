// Reloj del audio: gira también durante las pausas de la narración.
import {DJ_MOVEMENT_DATA} from "./banco-movimientos-dj.js";

const borde=.12, alturaBase=6, distanciaBase=1.65;
const amplitudAltura=.7, amplitudDistancia=.38;
const familias=[...new Set(DJ_MOVEMENT_DATA.map(ruta=>ruta.family))];
const grupos=familias.map(nombre=>DJ_MOVEMENT_DATA.filter(ruta=>ruta.family===nombre));
const orbitas=grupos[0];
orbitas.push(orbitas.shift());
const banco=[];
let periodo=0,azimutDelCiclo=0;
for(let i=0;i<Math.max(...grupos.map(grupo=>grupo.length));i++) {
  for(const grupo of grupos) {
    const ruta=grupo[i];
    if(!ruta)continue;
    const frames=ruta.frames;
    // Acotar cada paso a 22°/s horizontal, 9°/s vertical y 12 cm/s radial.
    const paso=frames.slice(1).reduce((maximo,actual,j)=>{
      const anterior=frames[j];
      return Math.max(maximo,Math.abs(actual[0]-anterior[0])/22,
        amplitudAltura*Math.abs(actual[1]-anterior[1])/9,
        amplitudDistancia*Math.abs(actual[2]-anterior[2])/.12);
    },0);
    const duracion=Math.max(22,ruta.seconds*3,paso*(frames.length-1)/(1-borde));
    banco.push({ruta,inicio:periodo,duracion,baseAz:azimutDelCiclo});
    periodo+=duracion;
    azimutDelCiclo+=frames.at(-1)[0]-frames[0][0];
  }
}

function faseSuave(u) {
  if(u<borde)return u*u/(2*borde*(1-borde));
  if(u>1-borde)return 1-faseSuave(1-u);
  return (u-borde/2)/(1-borde);
}

function trayectoriaLenta(segundos) {
  const ciclo=Math.floor(segundos/periodo);
  const instante=segundos-ciclo*periodo;
  const tramo=banco.find(r=>instante<r.inicio+r.duracion)??banco.at(-1);
  const {ruta,inicio,duracion,baseAz}=tramo;
  const frames=ruta.frames, inicial=frames[0];
  const fase=faseSuave(Math.min(1,Math.max(0,(instante-inicio)/duracion)));
  const indice=fase*(frames.length-1);
  const k=Math.floor(indice), u=indice-k;
  const a=frames[k],b=frames[Math.min(k+1,frames.length-1)];
  const az=-54+ciclo*azimutDelCiclo+baseAz+a[0]+u*(b[0]-a[0])-inicial[0];
  const altura=alturaBase+amplitudAltura*(a[1]+u*(b[1]-a[1])-inicial[1]);
  const distancia=distanciaBase+amplitudDistancia*(a[2]+u*(b[2]-a[2])-inicial[2]);
  return {az,altura,distancia,movimiento:ruta.id};
}

export {trayectoriaLenta,banco,periodo,alturaBase,distanciaBase};
// Las primeras tres capas entran en fases distintas de originales del banco.
const entradasPista=[
  ["vuelta-retorno",.30, 1,-54],
  ["cruce-techo",.18,-1, 66],
  ["ocho-profundo",.10,1,186]
].map(([id,fase,sentido,azInicial])=>{
  const tramo=banco.find(t=>t.ruta.id===id);
  const inicio=tramo.inicio+tramo.duracion*fase;
  return {inicio,sentido,offset:azInicial-sentido*trayectoriaLenta(inicio).az};
});
export function recorridoPista(segundos,pista,velocidad=1){
  const inicio=entradasPista[pista]?.inicio??banco[(pista*13)%banco.length].inicio;
  const sentido=entradasPista[pista]?.sentido??(pista%2?-1:1);
  const offset=entradasPista[pista]?.offset??pista*137.508;
  const pose=trayectoriaLenta(inicio+segundos*velocidad);
  pose.az=sentido*pose.az+offset;
  return pose;
}

