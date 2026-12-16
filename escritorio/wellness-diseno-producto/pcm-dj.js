export async function abrirSalidaDJ(enviar) {
  await enviar("reflector",{on:true});
  await enviar("altura",{on:true});
  await enviar("open");
  await enviar("master",{gain:1.25,post:true,tone:[0,0,0,0,0,0,0]});
}

// Formato del transporte del DJ nativo. Los dos canales viajan por separado.
export function pcmDJ(buffer, n = buffer.length, inicio = true, fin = true) {
  const channels = buffer.numberOfChannels === 2 ? 2 : 1;
  const header = channels === 2 ? 20 : 0;
  const bytes = new Uint8Array(header + 4 * n * channels);
  const samples = new Float32Array(bytes.buffer, header);
  if (header) {
    bytes.set(new TextEncoder().encode("ORBITAL_STEREO1\0"));
    new DataView(bytes.buffer).setUint32(16, n, true);
    samples.set(buffer.getChannelData(0).subarray(0,n));
    samples.set(buffer.getChannelData(1).subarray(0,n),n);
  } else {
    for (let c=0;c<buffer.numberOfChannels;c++) {
      const input = buffer.getChannelData(c);
      for (let i=0;i<n;i++) samples[i] += input[i]/buffer.numberOfChannels;
    }
  }
  const rate = buffer.sampleRate || 48000;
  const attack = Math.min(Math.round(.004*rate),Math.floor(n/3));
  const release = Math.min(Math.round(.012*rate),Math.floor(n/3));
  for (let c=0;c<channels;c++) {
    const base=c*n;
    if (inicio && Math.abs(samples[base])>.0001)
      for(let j=0;j<attack;j++) samples[base+j]*=.5-.5*Math.cos(Math.PI*j/Math.max(1,attack-1));
    if (fin && Math.abs(samples[base+n-1])>.0001)
      for(let j=0;j<release;j++) samples[base+n-1-j]*=.5-.5*Math.cos(Math.PI*j/Math.max(1,release-1));
  }
  return bytes.buffer;
}
