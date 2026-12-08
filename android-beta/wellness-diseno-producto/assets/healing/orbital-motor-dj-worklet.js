// ORBITAL · el motor de DJ (Rust: engine.rs, ku.rs, master.rs… el mismo código del orbital-motor.exe) en un AudioWorklet.
// Un nodo = un motor completo: filas/voces + KU100 C + reflector + altura + sala + master de DJ.
// Entradas: 0..N-1 = voces 8D en vivo (cada entrada k alimenta la fila "w<k>" del motor; estéreo → 0,5·(L+R), como el motor)
//           N     = bus estéreo SIN 8D (fila "__metronome" del motor: va directo al master de DJ)
// Salida: estéreo, ya masterizada. Requiere AudioContext a 48 kHz (engine.rs: SR = 48000).
// En AudioWorkletGlobalScope no hay TextEncoder/TextDecoder: UTF-8 a mano.
const utf8 = s => { const t = unescape(encodeURIComponent(s)), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
const deutf8 = u => { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return decodeURIComponent(escape(t)); };
const now = typeof performance !== 'undefined' && performance.now ? () => performance.now() : () => Date.now();
class OrbitalMotorDJ extends AudioWorkletProcessor {
  constructor({ numberOfInputs, processorOptions: { module, hrirk, setup } }) {
    super();
    const ex = this.ex = new WebAssembly.Instance(module, {}).exports;
    this.put(typeof hrirk === 'string' ? utf8(hrirk) : new Uint8Array(hrirk));
    if (ex.orb_init(this.n) !== 0) throw new Error('ORBITAL: HRIR KU100 inválido');
    this.nIn = numberOfInputs;
    this.streams = new Map();    // entrada → {p: puntero, ch}
    this.t0 = null; this.block = 0; this.plan = [];
    this.cpu = { n: 0, sum: 0, max: 0, over: 0, hist: new Uint32Array(12), clock: typeof performance !== 'undefined' && performance.now ? 'performance.now' : 'Date.now (1 ms)' };
    this.port.onmessage = ({ data }) => this.onmsg(data);
    for (const m of setup || []) this.onmsg(m);
  }
  // ¡Ojo! llamar primero al export (puede crecer la memoria y separar el ArrayBuffer anterior) y después tomar memory.buffer
  put(bytes) { const ex = this.ex, p = ex.orb_scratch(bytes.length); new Uint8Array(ex.memory.buffer, p, bytes.length).set(bytes); this.n = bytes.length; }
  readScratch(n) { const ex = this.ex, p = ex.orb_scratch_keep(); return deutf8(new Uint8Array(ex.memory.buffer, p, n).slice()); }
  cmd(o) { this.put(utf8(JSON.stringify(o))); const n = this.ex.orb_cmd(this.n), r = JSON.parse(this.readScratch(Math.abs(n))); if (n < 0) throw new Error(r.error); return r; }
  onmsg(m) {
    const ex = this.ex; let out;
    if (this.trace > 0 && !m.debug && !m.stats) this.tmsgs.push({ block: this.block, msg: JSON.parse(JSON.stringify(m, (k, v) => v instanceof ArrayBuffer ? '[ab ' + v.byteLength + ']' : v)) });
    try {
      if (m.cmd) out = this.cmd(m.cmd);                                   // misma orden JSON que POST /native/command
      else if (m.cmds) out = m.cmds.map(c => this.cmd(c));                 // lote
      else if (m.asset) { const b = new Uint8Array(m.asset); this.put(b); out = { asset: ex.orb_asset_bytes(b.length) }; }
      else if (m.stream !== undefined) { this.streams.set(m.stream, { p: ex.orb_stream(m.stream), ch: 1 }); out = { row: 'w' + m.stream }; }
      else if (m.end !== undefined) { ex.orb_stream_end(m.end); this.streams.delete(m.end); out = { freed: m.end }; }
      else if (m.bus) { this.streams.set(this.nIn - 1, { p: ex.orb_bus(), ch: 2 }); out = { row: '__metronome' }; }
      else if (m.plan) { this.plan = this.plan.concat(m.plan).sort((a, b) => a.block - b.block); out = { planned: this.plan.length }; }
      else if (m.debug) { Object.assign(this, m.debug); if (m.debug.capture) this.cap = {}; if (m.debug.trace) { this.tmsgs = []; this.tin = []; this.tblock0 = this.block; } out = { ok: true }; }
      else if (m.stats) { out = { engine: this.cmd({ op: 'stats' }), cpu: { ...this.cpu, hist: Array.from(this.cpu.hist), avg: this.cpu.n ? this.cpu.sum / this.cpu.n : 0 }, block: this.block, t0: this.t0, inputs: [...this.streams.keys()] };
        if (m.reset) { this.cpu.n = this.cpu.sum = this.cpu.max = this.cpu.over = this.cpu.inMs = this.cpu.renderMs = 0; this.cpu.hist.fill(0); } }
      if (m.id !== undefined) this.port.postMessage({ id: m.id, ok: true, data: out, t0: this.t0 });
    } catch (e) { if (m.id !== undefined) this.port.postMessage({ id: m.id, ok: false, error: String(e.message || e) }); else this.port.postMessage({ error: String(e.message || e) }); }
  }
  process(inputs, outputs) {
    try { return this.proc(inputs, outputs); }
    catch (e) { if (!this.errSent) { this.errSent = true; this.port.postMessage({ error: 'bloque ' + this.block + ': ' + (e.stack || e) }); } return true; }
  }
  // Chrome puede llamar con bloques de 128 o más grandes (Wellness pide renderSizeHint 2048): el motor trabaja siempre de 128 en 128.
  proc(inputs, outputs) {
    const ex = this.ex, t = now(), oL = outputs[0][0], oR = outputs[0][1] || oL, n = oL.length;
    if (this.t0 === null) { this.t0 = currentTime; this.port.postMessage({ t0: currentTime, quantum: n }); }
    if (n % 128) throw new Error('bloque de ' + n + ' muestras: el motor necesita múltiplos de 128');
    for (let off = 0; off < n; off += 128) {
      this._tIn = now();
      while (this.plan.length && this.plan[0].block <= this.block) this.onmsg(this.plan.shift().msg);
      for (const [k, s] of this.streams) {
        const ins = this.zeros ? [] : inputs[k] || [], d = new Float32Array(ex.memory.buffer, s.p, 256), L = ins[0], R = ins[1];
        if (s.ch === 2) { if (L) { d.set(L.subarray(off, off + 128), 0); d.set((R || L).subarray(off, off + 128), 128); } else d.fill(0); }
        else if (!L) d.fill(0, 0, 128);
        else if (R) for (let i = 0; i < 128; i++) d[i] = 0.5 * (L[off + i] + R[off + i]);
        else d.set(L.subarray(off, off + 128));
      }
      const tr = now(); this.cpu.inMs = (this.cpu.inMs || 0) + (tr - (this._tIn || tr));
      if (this.trace > 0) { const row = {}; for (const [k, s] of this.streams) row[k] = new Float32Array(ex.memory.buffer, s.p, 256).slice(0, s.ch * 128); this.tin.push(row); if (--this.trace === 0) this.port.postMessage({ traced: { msgs: this.tmsgs, inputs: this.tin, block0: this.tblock0, streams: [...this.streams].map(([k, s]) => [k, s.ch]) } }); }
      if (this.capture) { for (const [k, s] of this.streams) { const d = new Float32Array(ex.memory.buffer, s.p, 256); (this.cap[k] || (this.cap[k] = [])).push(d.slice(0, s.ch * 128)); } if (--this.capture === 0) this.port.postMessage({ captured: this.cap }); }
      ex.orb_render();
      const tr2 = now(); this.cpu.renderMs = (this.cpu.renderMs || 0) + (tr2 - tr);
      const o = new Float32Array(ex.memory.buffer, ex.orb_out_ptr(), 256);
      for (let i = 0; i < 128; i++) { oL[off + i] = o[2 * i]; oR[off + i] = o[2 * i + 1]; }
      this.block++;
    }
    const dt = now() - t, c = this.cpu, per = dt * 128 / n;   // ms por bloque de 128 del motor (promedio dentro de la llamada)
    c.n++; c.sum += per; if (per > c.max) c.max = per; if (dt > n * 1000 / sampleRate) c.over++; c.hist[Math.min(11, Math.floor(per / 0.25))]++;
    c.quantum = n; c.callMax = Math.max(c.callMax || 0, dt);
    return true;
  }
}
registerProcessor('orbital-motor-dj', OrbitalMotorDJ);
