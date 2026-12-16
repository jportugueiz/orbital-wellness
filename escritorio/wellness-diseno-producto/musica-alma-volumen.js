window.MusicaAlma = (() => {
  let actual, pendiente;
  const enBiblioteca = location.hash === "#alma";
  const claveNivel = "orbital-volumen-alma";
  function leerNivel() {
    const guardado = localStorage.getItem(claveNivel);
    const n = guardado === null ? 80 : Number(guardado);
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 80;
  }
  function ajustarNivel(n) {
    if (!enBiblioteca || !Number.isFinite(n)) return;
    const valor = Math.max(0, Math.min(100, n));
    localStorage.setItem(claveNivel, String(valor));
    if (actual) actual.nivel.gain.setTargetAtTime(valor / 100, actual.ctx.currentTime, .025);
  }
  const bucle = import(new URL("bucle-audio.js", location.href).href);

  function retirar(reproduccion, tiempo, duracion) {
    if (!reproduccion) return;
    const {fuente, volumen} = reproduccion;
    volumen.gain.cancelAndHoldAtTime(tiempo);
    volumen.gain.linearRampToValueAtTime(0, tiempo + duracion);
    fuente.stop(tiempo + duracion + .02);
  }

  async function elegir(cancion) {
    pendiente?.abort();
    pendiente = null;
    if (!cancion) {
      if (actual) retirar(actual, actual.ctx.currentTime, .35);
      actual = null;
      window.dispatchEvent(new Event("alma-detener"));
      return;
    }
    if (actual?.id === cancion.id) return;

    const motor = window.WellnessEspejo;
    if (!motor) throw Error("El audio de la práctica aún no está listo.");
    const carga = new AbortController();
    pendiente = carga;
    try {
      const [listo, respuesta, {prepararBucle}] = await Promise.all([motor.preparar(),
        fetch(new URL(cancion.archivo, document.baseURI), {signal: carga.signal}), bucle]);
      if (!listo) throw Error("El audio de la práctica aún no está listo.");
      if (!respuesta.ok) throw Error("No se encontró esta pista.");
      const ctx = motor.contexto(), buffer = nivelarOrbital(await ctx.decodeAudioData(await respuesta.arrayBuffer()),cancion.archivo);
      if (pendiente !== carga) return;
      const fuente = ctx.createBufferSource(), volumen = ctx.createGain();
      fuente.loopStart = prepararBucle(buffer, .65);
      fuente.buffer = buffer;
      fuente.loop = true;
      volumen.gain.value = 0;
      const nivel = ctx.createGain();
      nivel.gain.value = enBiblioteca ? leerNivel() / 100 : .36;
      fuente.connect(volumen).connect(nivel).connect(motor.destino("musica"));
      fuente.onended = () => {fuente.disconnect(); volumen.disconnect(); nivel.disconnect()};
      const tiempo = ctx.currentTime + .025, duracion = .5;
      volumen.gain.setValueAtTime(0, tiempo);
      volumen.gain.linearRampToValueAtTime(1, tiempo + duracion);
      fuente.start(tiempo);
      retirar(actual, tiempo, duracion);
      actual = {ctx, fuente, volumen, nivel, id: cancion.id};
      window.dispatchEvent(new Event("alma-seleccion"));
    } catch (error) {
      if (!carga.signal.aborted) throw error;
    } finally {
      if (pendiente === carga) pendiente = null;
    }
  }

  return {elegir, ajustarNivel, activa:()=>!!actual, pista:()=>actual?.id ?? null};
})();
