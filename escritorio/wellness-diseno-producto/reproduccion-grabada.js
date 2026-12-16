const bolsas = new Map();
function elegirVersion(id) {
  const clave = "orbital.healing.tomas.1." + id;
  let estado = bolsas.get(clave);
  try { estado = JSON.parse(localStorage.getItem(clave)) ?? estado; } catch {}
  let cola = Array.isArray(estado?.cola) ? estado.cola.filter(n => [1,2,3].includes(n)) : [];
  if (!cola.length) {
    cola = [1,2,3];
    for (let i=2;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [cola[i],cola[j]]=[cola[j],cola[i]];
    }
    if(cola[0]===estado?.ultima) [cola[0],cola[1]]=[cola[1],cola[0]];
  }
  const ultima=cola.shift();
  bolsas.set(clave,{ultima,cola});
  try {localStorage.setItem(clave,JSON.stringify({ultima,cola}));} catch {}
  return ultima;
}
export function crearDireccion(tracks,id) {
  const version=elegirVersion(id);
  let datos, muestras, duracion, carga;
  async function cargar() {
    const res=await fetch("assets/healing/guiones-por-pista/"+encodeURIComponent(id)+"-"+version+".bin");
    if(!res.ok) throw Error("No se pudo cargar la versión "+version);
    const buffer=await res.arrayBuffer(),h=new DataView(buffer);
    muestras=h.getUint32(0,true);duracion=h.getFloat64(8,true);
    if(muestras<2 || !(duracion>0) || h.getUint32(4,true)!==tracks.length || buffer.byteLength!==16+6*muestras*tracks.length)
      throw Error("Grabación de movimientos incompleta");
    datos=new Int16Array(buffer,16);
  }
  function aplicar(t) {
    if(!datos)return;
    const fase=Math.min(1,Math.max(0,t/duracion))*(muestras-1),j=Math.floor(fase),u=fase-j;
    tracks.forEach((p,i)=>{
      const a=3*(i*muestras+j),b=j+1<muestras?a+3:a;
      const delta=((datos[b]-datos[a]+54000)%36000)-18000;
      p.az=(datos[a]+u*delta)/100;
      p.el=(datos[a+1]+u*(datos[b+1]-datos[a+1]))/100;
      p.r=(datos[a+2]+u*(datos[b+2]-datos[a+2]))/1000;
    });
  }
  return {version,preparar(){return carga??=cargar().catch(e=>{carga=null;throw e})},aplicar,reiniciar:aplicar};
}
