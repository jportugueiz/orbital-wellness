export function prepararBucle(buffer, segundos=.35) {
  const muestras=Math.min(Math.round(segundos*buffer.sampleRate),Math.floor(buffer.length/3));
  if(muestras<2)return 0;
  const ultimo=buffer.length-muestras;
  const curva=Float32Array.from({length:muestras},(_,i)=>
    .5-.5*Math.cos(Math.PI*i/(muestras-1)));
  for(let canal=0;canal<buffer.numberOfChannels;canal++) {
    const pcm=buffer.getChannelData(canal);
    for(let i=0;i<muestras;i++) {
      const ganancia=curva[i];
      pcm[ultimo+i]=pcm[ultimo+i]*(1-ganancia)+pcm[i]*ganancia;
    }
  }
  // Al repetir, el final ya incorpora el inicio. La primera pasada empieza en cero.
  return muestras/buffer.sampleRate;
}

export function posicionBucle(posicion, duracion, comienzo) {
  if(posicion<duracion)return Math.max(0,posicion);
  return comienzo+(posicion-comienzo)%(duracion-comienzo);
}
