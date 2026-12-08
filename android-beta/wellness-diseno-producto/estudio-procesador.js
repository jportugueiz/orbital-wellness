// Adaptación del ABI de espejo-procesador.js: una entrada y un recorrido por pista.
class OrbitalEstudio extends AudioWorkletProcessor {
  constructor({processorOptions: {modulo, hrir, pistas}}) {
    super();
    const motor = this.motor = new WebAssembly.Instance(modulo, {}).exports;
    const memoria = motor.orb_scratch(hrir.length);
    new Uint8Array(motor.memory.buffer, memoria, hrir.length).set(hrir);
    if (motor.orb_init(hrir.length) !== 0) throw Error("No se pudo inicializar KU100");
    motor.orb_reflector(1);
    motor.orb_altura(1);
    this.punteros = Array.from({length:pistas}, (_, i) => motor.orb_stream(i));
    this.salidaPtr = motor.orb_out_ptr();
    this.actualizar();
    this.muestras = 0;
    this.port.postMessage({tipo:"preparado"});
    this.port.onmessage = ({data}) => {
      for (const [pista, az, el, radio] of data) {
        motor.orb_pose(pista, this.muestras / 48000, az, el, radio, .7, 1, 20, 20000, 0, 1);
      }
    };
  }

  actualizar() {
    const memoria = this.motor.memory.buffer;
    if (this.memoria === memoria) return;
    this.memoria = memoria;
    this.mono = this.punteros.map(ptr => new Float32Array(memoria, ptr, 128));
    this.binaural = new Float32Array(memoria, this.salidaPtr, 256);
  }

  process(entradas, salidas) {
    const salida = salidas[0];
    for (let inicio = 0; inicio < salida[0].length; inicio += 128) {
      const longitud = Math.min(128, salida[0].length - inicio);
      for (let pista = 0; pista < this.mono.length; pista++) {
        const mono = this.mono[pista];
        const entrada = entradas[pista];
        const izq = entrada[0];
        if (!izq) {
          mono.fill(0);
          continue;
        }
        const der = entrada[1] || izq;
        if (longitud < mono.length) mono.fill(0, longitud);
        for (let i = 0; i < longitud; i++) mono[i] = (izq[inicio+i] + der[inicio+i]) / 2;
      }
      this.motor.orb_render();
      this.actualizar();
      for (let i = 0; i < longitud; i++) {
        salida[0][inicio+i] = this.binaural[i*2];
        salida[1][inicio+i] = this.binaural[i*2+1];
      }
      this.muestras += 128;
    }
    return true;
  }
}
registerProcessor("wellness-orbital-estudio", OrbitalEstudio);
