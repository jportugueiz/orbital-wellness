/* Plan musical por pista, calculado con el análisis original de cada canción. */
export function crearDireccion(tracks, id) {
  let carga, poses, frecuencia, muestras;
  async function cargar() {
    const respuesta = await fetch("assets/healing/planes/" + encodeURIComponent(id) + ".bin");
    if (!respuesta.ok) throw Error("Falta el recorrido de esta canción");
    const datos = await respuesta.arrayBuffer();
    const cabecera = new DataView(datos);
    frecuencia = cabecera.getUint32(0, true);
    muestras = cabecera.getUint32(4, true);
    if (!frecuencia || !muestras || cabecera.getUint32(8, true) !== tracks.length ||
        datos.byteLength !== 12 + 12 * muestras * tracks.length) throw Error("Recorrido incompleto");
    poses = new Float32Array(datos, 12);
  }
  function aplicar(t) {
    if (!poses) return;
    const frame = Math.max(0, Math.min(muestras - 1, t * frecuencia));
    const indice = Math.floor(frame), u = frame - indice;
    tracks.forEach((pista, i) => {
      const a = (i * muestras + indice) * 3, b = indice + 1 < muestras ? a + 3 : a;
      const delta = ((poses[b] - poses[a] + 540) % 360) - 180;
      pista.az = ((poses[a] + u * delta + 540) % 360) - 180;
      pista.el = poses[a+1] + u * (poses[b+1] - poses[a+1]);
      pista.r = poses[a+2] + u * (poses[b+2] - poses[a+2]);
    });
  }
  return { preparar() { return carga ??= cargar().catch(error => { carga = null; throw error; }); },
    aplicar, reiniciar: aplicar };
}
