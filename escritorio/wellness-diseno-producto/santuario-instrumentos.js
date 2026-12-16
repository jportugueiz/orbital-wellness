(()=>{const $=s=>document.querySelector(s);const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
/* ---------- SOUND HEALING ---------- */
// Dos secciones que comparten un motor de audio:
//  · «Santuario sonoro» (#santuario): instrumentos para tocar con las manos (síntesis modal/aditiva, granos, fricción).
//  · «Sound Healing» (#sonido): baño de sonido 3D para audífonos (PannerNode HRTF, trayectorias, arcos, paletas).
// Todo es Web Audio sin archivos. Contexto compartido con las capas de Música (cInit/cctx) para iOS.
const SH_NOMBRE="Sound Healing",SH_SUB="Sanación con sonido · baños de sonido envolventes";
const SS_NOMBRE="Santuario sonoro",SS_SUB="Instrumentos para tocar con tus manos";
const CREDITOS=["Tibetan Singing Bowl hit 11inch.flac — דג בלי מלח · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Tibetan_Singing_Bowl_hit_11inch.flac", "Tibetan Bowl Struck #1 — Joseph Sardin · BigSoundBank #1110 · CC0 1.0 · https://bigsoundbank.com/tibetan-bowl-struck-s1110.html", "Small tibetan singing bowl.ogg — Cassa342 · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Small_tibetan_singing_bowl.ogg", "Tibetan Singing Bowl hit 4.5inch.flac — דג בלי מלח · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Tibetan_Singing_Bowl_hit_4.5inch.flac", "Tibetan bowl singing — Joseph Sardin · BigSoundBank #1109 · CC0 1.0 · https://bigsoundbank.com/tibetan-bowl-singing-s1109.html", "Tibetan Singing Bowl 4.5inch.flac — דג בלי מלח · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Tibetan_Singing_Bowl_4.5inch.flac", "Binaural Cuencos de Cuarzo.ogg — Lufke · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Binaural_Cuencos_de_Cuarzo.ogg", "Gong, sweet — Joseph Sardin · BigSoundBank #1482 · CC0 1.0 · https://bigsoundbank.com/gong-sweet-s1482.html", "Gong, strong #1 — Joseph Sardin · BigSoundBank #1483 · CC0 1.0 · https://bigsoundbank.com/gong-strong-1-s1483.html", "Gong, very strong — Joseph Sardin · BigSoundBank #1485 · CC0 1.0 · https://bigsoundbank.com/gong-very-strong-s1485.html", "240382 the-very-real-horst chinese-gong-finish-session-2014-06-10-29-143.wav — the_very_Real_Horst · CC0 · https://commons.wikimedia.org/wiki/File:240382_the-very-real-horst_chinese-gong-finish-session-2014-06-10-29-143.wav", "Nepalese cymbal #1 — Joseph Sardin · BigSoundBank #2366 · CC0 1.0 · https://bigsoundbank.com/nepalese-cymbal-1-s2366.html", "Finger Cymbals #1 — Joseph Sardin · BigSoundBank #2274 · CC0 1.0 · https://bigsoundbank.com/finger-cymbals-1-s2274.html", "Hang 2007 vertical.ogg — Michael Paschko (Ixkeys), hangblog.org · CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Hang_2007_vertical.ogg", "Hang 2005 horizontal.ogg — Michael Paschko (Ixkeys), hangblog.org · CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Hang_2005_horizontal.ogg", "Mbira, note #1 — Joseph Sardin · BigSoundBank #2285 · CC0 1.0 · https://bigsoundbank.com/mbira-note-1-s2285.html", "Mbira, note #2 — Joseph Sardin · BigSoundBank #2286 · CC0 1.0 · https://bigsoundbank.com/mbira-note-2-s2286.html", "Mbira, note #3 — Joseph Sardin · BigSoundBank #2287 · CC0 1.0 · https://bigsoundbank.com/mbira-note-3-s2287.html", "Mbira, note #4 — Joseph Sardin · BigSoundBank #2288 · CC0 1.0 · https://bigsoundbank.com/mbira-note-4-s2288.html", "Mbira, note #5 — Joseph Sardin · BigSoundBank #2289 · CC0 1.0 · https://bigsoundbank.com/mbira-note-5-s2289.html", "Bęben obręczowy uderzenia pojedyncze.flac — Swietliste · CC0 · https://commons.wikimedia.org/wiki/File:Bęben_obręczowy_uderzenia_pojedyncze.flac", "Nl-bendir.ogg — Marcel Coenders · CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Nl-bendir.ogg", "Rain stick — Joseph Sardin · BigSoundBank #464 · CC0 1.0 · https://bigsoundbank.com/rain-stick-s0464.html", "Rainstick.ogg — BambooBeast · Public domain · https://commons.wikimedia.org/wiki/File:Rainstick.ogg", "Rainstick - Slow - Overtones.ogg — Hubertl · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Rainstick_-_Slow_-_Overtones.ogg", "Windglockenspiel.Koshi.ogg — Membeth · CC0 · https://commons.wikimedia.org/wiki/File:Windglockenspiel.Koshi.ogg", "4 sjofar tonen.ogg — Tfursten · CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:4_sjofar_tonen.ogg", "Cluster Chimes #1 — Joseph Sardin · BigSoundBank #2687 · CC0 1.0 · https://bigsoundbank.com/cluster-chimes-1-s2687.html", "Windchime.ogg — stephan · Public domain · https://commons.wikimedia.org/wiki/File:Windchime.ogg", "Kalimba de coco (notas sueltas) 04.wav — Luis Alvaz · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Kalimba_de_coco_(notas_sueltas)_04.wav", "Tambor oceánico (generado con IA: Runway · ElevenLabs Text to SFX) · «steady circles» — Generado para IAH en Runway · Generado con IA (sin grabación de origen) · https://app.runwayml.com/", "Foto: inst/cuenco.webp — «Tibetan bowl 14 cm», Praewjarat · CC0 · https://commons.wikimedia.org/wiki/File:Tibetan_bowl_14_cm.jpg", "Foto: inst/gong.webp — «Gong from Nipali», Serg Childed · CC BY-SA 4.0 · https://commons.wikimedia.org/wiki/File:Gong_from_Nipali.jpg", "Foto: inst/shofar.webp — «Liten askenasisk sjofar 5380» · CC BY-SA 2.5 · https://commons.wikimedia.org/wiki/File:Liten_askenasisk_sjofar_5380.jpg", "Foto: inst/lluvia.webp — «Rainstick», Foamposite · CC BY-SA 3.0 · https://commons.wikimedia.org/wiki/File:Rainstick.JPG", "Foto: inst/cuarzo.webp — cuenco de cuarzo esmerilado blanco (la app lo tiñe por chakra; aplastado ×0,75 en vertical para que el aro coincida con la elipse táctil) · generado con IA (Runway)", "Foto: inst/handpan.webp — handpan visto desde arriba (girado 22,5° para que los 8 campos coincidan con las zonas táctiles) · generado con IA (Runway)", "Foto: inst/kalimba.webp — kalimba de 17 láminas vista desde arriba (girada 180°, parte superior fundida a negro) · generado con IA (Runway)", "Foto: inst/tambor.webp — tambor chamánico de cuero con espiral ocre · generado con IA (Runway)", "Foto: inst/oceano.webp — tambor oceánico visto desde arriba (se borraron las cuentas pintadas: las dibuja la app en movimiento) · generado con IA (Runway)", "Foto: inst/tingsha_l.webp, inst/tingsha_r.webp — par de tingsha de bronce con cordón de cuero (un címbalo por archivo) · generado con IA (Runway)", "Foto: inst/campanas_varilla.webp, inst/campanas_barra.webp — varilla de aluminio y barra de madera de unas campanas de viento · generado con IA (Runway)"];
const SH_SPEC=(()=>{try{const e=document.getElementById("SONIDO");const o=e?JSON.parse(e.textContent):{};return o&&typeof o==="object"?o:{}}catch(e){return {}}})();
const SHX=(function(){
const TAU=Math.PI*2,IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),pick=L=>L[Math.floor(Math.random()*L.length)];
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};let A4=440;
function midi(s){if(typeof s==="number")return s;const m=/^([A-G])(#|b)?(-?\d)$/.exec(String(s).trim());if(!m)return 57;return 12*(+m[3]+1)+NN[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)}
const hz=s=>typeof s==="number"&&s>20?s:A4*Math.pow(2,(midi(s)-69)/12);
const NOMBRE_NOTA=m=>["Do","Do♯","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si♭","Si"][((m%12)+12)%12];
function semilla(s){let v=(s|0)||1;return ()=>{v=(v*16807)%2147483647;return v/2147483647}}

/* ===== MOTOR DE AUDIO (común) ===== */
function mkIR(c,sec,t60){const sr=c.sampleRate,n=Math.floor(sr*sec),b=c.createBuffer(2,n,sr),pre=Math.floor(sr*.022);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let lp=0,lp2=0;
    for(let i=pre;i<n;i++){const t=(i-pre)/sr,w=Math.random()*2-1,k=Math.min(.94,.18+t/sec*.8);lp+=(1-k)*(w-lp);lp2+=.5*(lp-lp2);
      const fi=Math.min(1,t/.06);d[i]=(lp*.7+lp2*.6)*Math.exp(-t*6.9/t60)*fi}
    for(let r=0;r<14;r++){const i=pre+Math.floor(sr*(.006+r*.0075+Math.random()*.006));if(i<n)d[i]+=(Math.random()<.5?-1:1)*.35*Math.exp(-r*.18)}
    for(let i=n-Math.floor(sr*.2);i<n;i++)d[i]*=(n-i)/(sr*.2)}
  return b}
function mkNoise(c,sec){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function mkGrains(c){const sr=c.sampleRate,L=[];
  for(let k=0;k<36;k++){const n=Math.floor(sr*.035),b=c.createBuffer(1,n,sr),d=b.getChannelData(0);
    const f=k<8?rnd(450,1300):rnd(1700,7800),q=k<8?5:rnd(7,20),w=TAU*f/sr,r=Math.exp(-w/(2*q)),a1=2*r*Math.cos(w),a2=-r*r,ex=Math.max(2,Math.floor(sr*rnd(.0004,.0014)));
    let y1=0,y2=0,pk=1e-9;for(let i=0;i<n;i++){const x=i<ex?(Math.random()*2-1)*(1-i/ex):0;const y=x+a1*y1+a2*y2;y2=y1;y1=y;d[i]=y;if(Math.abs(y)>pk)pk=Math.abs(y)}
    const fo=Math.floor(sr*.006);for(let i=0;i<n;i++){d[i]/=pk;if(i>n-fo)d[i]*=(n-i)/fo}L.push(b)}
  return L}
function curva(){const n=4096,c=new Float32Array(n),K=.6,C=.891;for(let i=0;i<n;i++){const x=i/(n-1)*2-1,a=Math.abs(x);c[i]=Math.sign(x)*(a<=K?a:K+(C-K)*Math.tanh((a-K)/(C-K)))}return c} // soft-clip: lineal hasta −4,4 dBFS, rodilla tanh hasta el techo de −1 dBFS
// cadena maestra (spec §6): HP 30 Hz → LP 14 kHz → maestro → limitador (−6/20:1) → −1,5 dB → soft-clip ×4 → destino
function mkGraph(c,o={}){const G={ctx:c,voces:[],rt:(typeof AudioContext!=="undefined"&&c instanceof AudioContext)||(typeof webkitAudioContext!=="undefined"&&c instanceof webkitAudioContext)};
  G.ruido=mkNoise(c,3);G.granos=mkGrains(c);
  const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=30;hp.Q.value=.707;const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=14000;lp.Q.value=.707;
  G.master=c.createGain();G.master.gain.value=o.master||1;G.vol=c.createGain();G.vol.gain.value=o.vol==null?1:o.vol;
  const lim=c.createDynamicsCompressor();lim.threshold.value=-6;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.003;lim.release.value=.25;
  const post=c.createGain();post.gain.value=Math.pow(10,-2.5/20);const sh=c.createWaveShaper();sh.curve=curva();sh.oversample="4x";
  const ls=c.createBiquadFilter();ls.type="lowshelf";ls.frequency.value=90;ls.gain.value=2.5;const mud=c.createBiquadFilter();mud.type="peaking";mud.frequency.value=300;mud.Q.value=1;mud.gain.value=-2;
  hp.connect(ls);ls.connect(mud);mud.connect(lp);lp.connect(G.master);G.master.connect(lim);lim.connect(post);post.connect(sh);sh.connect(G.vol);G.out=G.vol;G.in=hp;G.lim=lim;
  if(!o.sinSalida)G.vol.connect(window.WellnessEspejo.destino("voz",c));
  G.bus=c.createGain();G.bus.connect(hp);
  G.rev=c.createConvolver();G.rev.buffer=mkIR(c,o.irSeg||6,o.t60||5.2);G.wet=c.createGain();G.wet.gain.value=o.wet==null?.5:o.wet;G.rev.connect(G.wet);G.wet.connect(hp);
  G.send=c.createGain();G.send.connect(G.rev);
  G.def={dry:G.bus,wet:G.send};
  if(G.rt){G.an=c.createAnalyser();G.an.fftSize=1024;G.an.smoothingTimeConstant=.6;G.vol.connect(G.an);G.anBuf=new Float32Array(G.an.fftSize)}
  return G}
const E={G:null};
function ctxRT(){return window.WellnessEspejo.contexto()}
function motor(){const c=ctxRT();if(!E.G||E.G.ctx!==c)E.G=mkGraph(c);return E.G}
function captura(G) {
  if(G.captura)return G.captura;
  const entrada=G.ctx.createGain(),lim=G.ctx.createWaveShaper();
  lim.curve=curva();
  entrada.connect(lim);G.vol.connect(entrada);
  if(G.an){G.vol.disconnect(G.an);lim.connect(G.an)}
  G.captura={entrada,salida:lim};
  return G.captura;
}
function nivel(){const G=E.G;if(!G||!G.an)return 0;G.an.getFloatTimeDomainData(G.anBuf);let s=0;for(let i=0;i<G.anBuf.length;i+=2)s+=G.anBuf[i]*G.anBuf[i];return Math.sqrt(s/(G.anBuf.length/2))}
// salida de una voz: ganancia → (paneo) → seco + envío a la reverb compartida
function salida(G,o={}){const c=G.ctx,g=c.createGain();g.gain.value=o.gain==null?1:o.gain;let n=g;const D=o.D||G.def;
  if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);g.connect(p);n=p}
  n.connect(D.dry);if(D.wet){const s=c.createGain();s.gain.value=o.send==null?.4:o.send;n.connect(s);s.connect(D.wet)}return g}
function salidaNota(G,gesto){
  const canal=window.WellnessEspejo.reservarNota(gesto);
  if(!canal)return {entrada:salida(G,{gain:.35,send:0})};
  const entrada=G.ctx.createGain();
  entrada.gain.value=.55;
  entrada.connect(canal.entrada);
  entrada.connect(captura(G).entrada);
  return {entrada,liberar(){entrada.disconnect();canal.liberar()}};
}
// polifonía: cada golpe es una voz; si un grupo excede su máximo se apaga suave la más vieja
function voz(G,v,grupo,max){const now=G.ctx.currentTime;G.voces=G.voces.filter(x=>x.fin>now);v.grupo=grupo;
  const mis=G.voces.filter(x=>x.grupo===grupo);if(max&&mis.length>=max)apagar(G,mis[0],.12);
  if(G.voces.length>40)apagar(G,G.voces[0],.15);G.voces.push(v);
  limpiarVoz(G,v);return v}
function limpiarVoz(G,v){
  if(!G.rt||!v.g)return;
  clearTimeout(v.limpieza);
  v.limpieza=setTimeout(()=>{v.g.disconnect();v.ruta?.liberar?.()},Math.max(0,(v.fin-G.ctx.currentTime+.16)*1000));
}
function apagar(G,v,tau=.08){const t=G.ctx.currentTime;try{
    const g=(v.ruta?.entrada||v.g).gain;
    g.cancelAndHoldAtTime(t);g.setTargetAtTime(0,t,tau);
  }catch(e){}
  (v.oscs||[]).forEach(o=>{try{o.stop(t+tau*9)}catch(e){}});v.fin=Math.min(v.fin,t+tau*9);G.voces=G.voces.filter(x=>x!==v);limpiarVoz(G,v)}
function silencio(G,tau=.35){if(!G)return;[...G.voces].forEach(v=>apagar(G,v,tau))}
/* modal: banco de parciales (con dobletes que baten, como un cuenco real). p={f,a,d:T60,b:batido Hz,att,bloom,glide} */
let MINATT=0;
function conAtaque(ms,fn){const o=MINATT;MINATT=ms/1000;try{return fn()}finally{MINATT=o}}
function modal(G,dest,t,parts,o={}){const c=G.ctx,g=c.createGain();g.gain.value=o.vel==null?1:o.vel;g.connect(dest);const oscs=[];let fin=t+.05;
  for(const p of parts){const pk=p.a;if(!(pk>1e-4))continue;const att=Math.max(p.att||.003,MINATT),T=p.d;
    const fs=p.b?[[p.f-p.b/2,.6],[p.f+p.b/2,.4]]:[[p.f,1]];
    for(const [f,w] of fs){if(f>c.sampleRate*.45||f<15)continue;const os=c.createOscillator(),e=c.createGain();
      if(p.glide){os.frequency.setValueAtTime(f*p.glide,t);os.frequency.exponentialRampToValueAtTime(f,t+(p.gt||.07))}else os.frequency.value=f;
      e.gain.setValueAtTime(0,t);
      if(p.bloom){e.gain.linearRampToValueAtTime(pk*w*(p.b0||.08),t+att);e.gain.setTargetAtTime(pk*w,t+att,p.bloom/2.5);e.gain.setTargetAtTime(0,t+att+p.bloom,T/6.9)}
      else{e.gain.linearRampToValueAtTime(pk*w,t+att);e.gain.setTargetAtTime(0,t+att,T/6.9)}
      os.connect(e);e.connect(g);os.start(t);const st=t+att+(p.bloom||0)+T*1.12;os.stop(st);oscs.push(os);if(st>fin)fin=st}}
  return {g,oscs,fin}}
function ruidoGolpe(G,dest,t,{f=3000,q=1,dur=.03,a=.2,tipo="bandpass",att=.0015}={}){att=Math.max(att,MINATT);const c=G.ctx,s=c.createBufferSource();s.buffer=G.ruido;
  const bf=c.createBiquadFilter();bf.type=tipo;bf.frequency.value=f;bf.Q.value=q;const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a,t+att);e.gain.setTargetAtTime(0,t+att,dur/4);
  s.connect(bf);bf.connect(e);e.connect(dest);s.start(t,Math.random()*2);s.stop(t+att+dur*2.5+.02);return s}
function grano(G,dest,t,a,rate){const c=G.ctx,s=c.createBufferSource();s.buffer=pick(G.granos);s.playbackRate.value=rate||1;const g=c.createGain();g.gain.value=a;s.connect(g);g.connect(dest);s.start(t);return s}
// voz frotada (cuencos): osciladores permanentes cuya ganancia sigue la energía del roce
function frotado(G,dest,parts,ruidoF){const c=G.ctx,out=c.createGain();out.connect(dest);
  const vs=parts.map(p=>{const g=c.createGain();g.gain.value=0;g.connect(out);const os=(p.b?[[p.f-p.b/2,.6],[p.f+p.b/2,.4]]:[[p.f,1]]).map(([f,w])=>{const o=c.createOscillator();o.frequency.value=f;const gw=c.createGain();gw.gain.value=w;o.connect(gw);gw.connect(g);o.start();return o});return {g,os}});
  const ns=c.createBufferSource();ns.buffer=G.ruido;ns.loop=true;const nf=c.createBiquadFilter();nf.type="bandpass";nf.frequency.value=ruidoF||2400;nf.Q.value=1.4;const ng=c.createGain();ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(out);ns.start();
  let vivo=true;
  return {set(L,nz,tau=.045){if(!vivo)return;const t=c.currentTime;vs.forEach((v,i)=>v.g.gain.setTargetAtTime(L[i]||0,t,tau));ng.gain.setTargetAtTime(nz||0,t,tau)},
    stop(tau=.25){if(!vivo)return;vivo=false;const t=c.currentTime;out.gain.setTargetAtTime(0,t,tau);vs.forEach(v=>v.os.forEach(o=>{try{o.stop(t+tau*10)}catch(e){}}));try{ns.stop(t+tau*10)}catch(e){}setTimeout(()=>{try{out.disconnect()}catch(e){}},tau*10000+300)}}}

/* ===== SINTETIZADORES (los usan el Santuario y el baño 3D) ===== */
const SYN={
  // cuenco tibetano martillado: modos (2,0)…(6,0) con dobletes que baten; T60 largos en el grave
  cuenco(G,dest,t,o={}){const f=o.f||216,v=o.vel==null?.8:o.vel,br=o.borde?1.35:1;
    const R=[1,2.74,5.1,8.06,11.6],A=[1,.46,.25,.11,.05],D=[34,15,7,3.6,1.9],B=[.75,1.6,2.3,3.2,4.1];
    const parts=R.map((r,i)=>({f:f*r,a:.2*A[i]*(i?Math.pow(br,i)*(.55+v*.55):1),d:D[i]*(o.corto?.55:1)*(.75+.25*v),b:B[i],att:i?.002:.004}));
    const m=modal(G,dest,t,parts,{vel:v});ruidoGolpe(G,dest,t,{f:o.borde?3600:1500,q:.9,dur:.035,a:.06*v});return m},
  cuarzo(G,dest,t,o={}){const f=o.f||261.63,v=o.vel==null?.6:o.vel;
    const parts=[{f,a:.26,d:o.d||44,b:.24,att:o.att||.012},{f:f*2,a:.012,d:16},{f:f*2.83,a:.025,d:9,b:.5},{f:f*5.4,a:.008,d:3.5}];
    const m=modal(G,dest,t,parts,{vel:v});ruidoGolpe(G,dest,t,{f:900,q:.7,dur:.05,a:.025*v});return m},
  tingsha(G,dest,t,o={}){const v=o.vel==null?.8:o.vel,f1=o.f||2280,f2=f1*(1+(o.beat||2.6)/f1);
    const P=f=>[{f:f*.52,a:.05,d:3.2},{f,a:.16,d:11},{f:f*2.31,a:.08,d:4.5},{f:f*3.93,a:.05,d:2.2},{f:f*5.62,a:.025,d:1.1}];
    const m=modal(G,dest,t,[...P(f1),...P(f2).map(p=>({...p,a:p.a*.85}))],{vel:v});ruidoGolpe(G,dest,t,{f:6500,q:.6,dur:.03,a:.12*v,tipo:"highpass"});return m},
  // gong de viento: muchos parciales inarmónicos; los agudos «florecen» después del golpe
  gong(G,dest,t,o={}){const v=o.vel==null?.8:o.vel,f0=o.f||64,cen=o.centro==null?.7:o.centro,R=semilla(7),parts=[];
    for(let k=0;k<(o.repetido?8:34);k++){const r=k===0?1:1+k*(.62+R()*.5)+Math.pow(k,1.32)*.18;const f=f0*r;if(f>9000)break;const lr=Math.log2(r)/Math.log2(60);
      parts.push({f,a:.18/(1+k*.16)*(k<3?(.6+cen*.6):(.5+(1-cen)*.9)),d:Math.max(3.5,36/(1+k*.22))*(.7+.3*v),b:R()*1.4+.2,att:.005,bloom:k<2?0:(.15+2.6*Math.pow(lr,1.25))*(.6+.6*v)})}
    const m=modal(G,dest,t,parts,{vel:v});ruidoGolpe(G,dest,t,{f:180,q:.7,dur:.09,a:.22*v,tipo:"lowpass"});
    // brillo de ruido que crece y se apaga (el «shhh» del gong abierto)
    const c=G.ctx,s=c.createBufferSource();s.buffer=G.ruido;s.loop=true;const bf=c.createBiquadFilter();bf.type="bandpass";bf.frequency.value=3200;bf.Q.value=.6;const e=c.createGain();
    e.gain.setValueAtTime(0,t);e.gain.setTargetAtTime(.018*v,t+.1,.9);e.gain.setTargetAtTime(0,t+2.4,2.2);s.connect(bf);bf.connect(e);e.connect(m.g);s.start(t,Math.random());s.stop(t+16);m.oscs.push(s);return m},
  // varilla de campana (barra libre-libre): 1 · 2.756 · 5.404
  campana(G,dest,t,o={}){const f=o.f||880,v=o.vel==null?.6:o.vel;
    const m=modal(G,dest,t,[{f,a:.12,d:5.5,b:.4},{f:f*2.756,a:.06,d:2.4,b:.9},{f:f*5.404,a:.03,d:.9},{f:f*8.93,a:.012,d:.35}],{vel:v});ruidoGolpe(G,dest,t,{f:5000,q:1,dur:.012,a:.03*v});return m},
  // handpan: fundamental + octava + quinta compuesta (afinación de los campos)
  handpan(G,dest,t,o={}){const f=o.f||220,v=o.vel==null?.75:o.vel,ding=!!o.ding;
    const m=modal(G,dest,t,[{f,a:.2,d:ding?5:3.6,att:.004},{f:f*2.002,a:.11,d:2.3,att:.003},{f:f*3.003,a:.05,d:1.2},{f:f*4.1,a:.015,d:.25}],{vel:v});
    ruidoGolpe(G,dest,t,{f:1100,q:.8,dur:.03,a:.05*v});ruidoGolpe(G,dest,t,{f:160,q:.5,dur:.06,a:.06*v,tipo:"lowpass"});return m},
  // kalimba: lámina en voladizo (1 · 6.27 · 17.5) + caja de madera
  kalimba(G,dest,t,o={}){const f=o.f||523,v=o.vel==null?.7:o.vel;
    const m=modal(G,dest,t,[{f,a:.17,d:2.6},{f:f*2,a:.012,d:.9},{f:f*6.27,a:.05,d:.22},{f:f*17.5,a:.015,d:.06}],{vel:v});
    ruidoGolpe(G,dest,t,{f:2800,q:1.5,dur:.006,a:.06*v});ruidoGolpe(G,dest,t,{f:330,q:2,dur:.05,a:.05*v});return m},
  // tambor de marco: modos de membrana circular, caída de afinación en el ataque
  tambor(G,dest,t,o={}){const f=o.f||74,v=o.vel==null?.8:o.vel,cen=o.centro==null?.8:o.centro;const R=[1,1.594,2.136,2.296,2.653,2.918,3.156],D=[1.1,.6,.48,.42,.36,.3,.26];
    const parts=R.map((r,i)=>({f:f*r,a:(i?.09*(1.2-cen)*(1/(1+i*.3)):.32*(.4+cen*.7)),d:D[i],glide:i<2?1.07:0,gt:.08,att:.0025}));
    const m=modal(G,dest,t,parts,{vel:v});ruidoGolpe(G,dest,t,{f:900+(1-cen)*1400,q:.7,dur:.025,a:.12*v});ruidoGolpe(G,dest,t,{f:120,q:.6,dur:.12,a:.25*v,tipo:"lowpass"});return m},
  // tanpura: pulsación rica (jawari) con brillo que se mueve
  tanpura(G,dest,t,o={}){const c=G.ctx,f=o.f||110,v=o.vel==null?.5:o.vel,T=o.d||6;const n=24,re=new Float32Array(n+1),im=new Float32Array(n+1);
    for(let k=1;k<=n;k++)im[k]=(1/Math.pow(k,.85))*(k>6&&k<16?1.6:1)*(k%2?1:.8);
    const w=c.createPeriodicWave(re,im),os=c.createOscillator();os.setPeriodicWave(w);os.frequency.value=f;os.detune.value=rnd(-3,3);
    const lp=c.createBiquadFilter();lp.type="lowpass";lp.Q.value=4;lp.frequency.setValueAtTime(f*3,t);lp.frequency.linearRampToValueAtTime(f*14,t+.5);lp.frequency.setTargetAtTime(f*4,t+.6,T/2.5);
    const e=c.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.07*v,t+.03);e.gain.setTargetAtTime(0,t+.04,T/5);
    os.connect(lp);lp.connect(e);e.connect(dest);os.start(t);os.stop(t+T*1.4);return {g:e,oscs:[os],fin:t+T*1.4}}
};

/* ===== MUESTRAS REALES =====
   Grabaciones con licencia libre (créditos en sonidos/CREDITOS.md), recortadas, normalizadas y en MP3 (se cargan por instrumento, al abrirlo).
   SONIDOS: {instrumento:{strikes:[…], sustain_loops:[…], notes:[…], grains:[…], <toque>:[…]}}, cada archivo {u:url, f0:Hz|null, g:ganancia, loop:[ini,fin]|null}
   — lo genera qa/work/sh/muestras.py en sonidos/meta.json y se incrusta aquí al armar el bloque.
   IMAGENES: {instrumento:{u:"escenas/inst/x.webp", caja:[x,y,w,h] (fracción de la vista), ...}} — fotos reales recortadas sobre negro.
   La síntesis modal queda como capa sutil de continuidad y como respaldo si un archivo no carga. */
const SONIDOS={"cuenco":{"strikes":[{"u":"sonidos/cuenco_strikes_0.mp3","lufs":-20.0,"tilt":0.75,"f0":100.6,"g":0.34},{"u":"sonidos/cuenco_strikes_1.mp3","lufs":-20.0,"tilt":-0.75,"f0":305.0,"g":0.34},{"u":"sonidos/cuenco_strikes_2.mp3","lufs":-20.0,"tilt":-0.75,"f0":351.0,"g":0.32},{"u":"sonidos/cuenco_strikes_3.mp3","lufs":-20.0,"tilt":-0.75,"f0":361.0,"g":0.3}],"sustain_loops":[{"u":"sonidos/cuenco_sustain_loops_4.mp3","loop":[4.4,8.8],"lufs":-20.0,"tilt":0.75,"f0":305.0,"g":0.32},{"u":"sonidos/cuenco_sustain_loops_5.mp3","loop":[9.0,18.0],"lufs":-20.0,"tilt":0.75,"f0":523.9,"g":0.3},{"u":"sonidos/cuenco_sustain_loops_6.mp3","loop":[9.0,18.0],"lufs":-20.0,"tilt":0.75,"f0":100.6,"g":0.32}]},"cuarzo":{"sustain_loops":[{"u":"sonidos/cuarzo_sustain_loops_7.mp3","loop":[16.0,32.0],"lufs":-20.0,"tilt":0.75,"f0":220.9,"g":0.3},{"u":"sonidos/cuarzo_sustain_loops_8.mp3","loop":[16.0,32.0],"lufs":-20.0,"tilt":0.75,"f0":195.5,"g":0.3}],"strikes":[{"u":"sonidos/cuarzo_strikes_9.mp3","lufs":-20.0,"tilt":0.75,"f0":220.9,"g":0.3},{"u":"sonidos/cuarzo_strikes_10.mp3","lufs":-20.0,"tilt":0.75,"f0":195.5,"g":0.3}]},"gong":{"strikes":[{"u":"sonidos/gong_strikes_11.mp3","lufs":-20.0,"tilt":0.75,"g":0.4},{"u":"sonidos/gong_strikes_12.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/gong_strikes_13.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/gong_strikes_14.mp3","lufs":-20.0,"tilt":0.75,"g":0.4}]},"tingsha":{"strikes":[{"u":"sonidos/tingsha_strikes_15.mp3","lufs":-22.3,"tilt":-0.75,"g":0.32},{"u":"sonidos/tingsha_strikes_16.mp3","lufs":-25.6,"tilt":-0.75,"g":0.3}]},"handpan":{"notes":[{"u":"sonidos/handpan_notes_17.mp3","lufs":-20.6,"tilt":0.75,"f0":294,"g":0.36},{"u":"sonidos/handpan_notes_18.mp3","lufs":-20.0,"tilt":0.75,"f0":147,"g":0.36},{"u":"sonidos/handpan_notes_19.mp3","lufs":-21.0,"tilt":0.75,"f0":294,"g":0.36},{"u":"sonidos/handpan_notes_20.mp3","lufs":-20.5,"tilt":0.75,"f0":278,"g":0.36},{"u":"sonidos/handpan_notes_21.mp3","lufs":-20.0,"tilt":0.75,"f0":415,"g":0.36},{"u":"sonidos/handpan_notes_22.mp3","lufs":-20.4,"tilt":0.75,"f0":279,"g":0.36}]},"kalimba":{"notes":[{"u":"sonidos/kalimba_notes_23.mp3","lufs":-20.9,"tilt":0.75,"f0":347.22,"g":0.34},{"u":"sonidos/kalimba_notes_24.mp3","lufs":-20.6,"tilt":-0.75,"f0":520.5,"g":0.34},{"u":"sonidos/kalimba_notes_25.mp3","lufs":-25.2,"tilt":-0.75,"f0":692.76,"g":0.34},{"u":"sonidos/kalimba_notes_26.mp3","lufs":-27.5,"tilt":-0.75,"f0":824.32,"g":0.34},{"u":"sonidos/kalimba_notes_27.mp3","lufs":-25.9,"tilt":-0.75,"f0":1039.65,"g":0.34},{"u":"sonidos/kalimba_notes_55.mp3","lufs":-22.9,"tilt":0.75,"f0":256.38,"g":0.34},{"u":"sonidos/kalimba_notes_56.mp3","lufs":-23.1,"tilt":0.75,"f0":288.17,"g":0.34},{"u":"sonidos/kalimba_notes_57.mp3","lufs":-20.0,"tilt":0.75,"f0":328.04,"g":0.34},{"u":"sonidos/kalimba_notes_58.mp3","lufs":-20.0,"tilt":0.75,"f0":393.15,"g":0.34},{"u":"sonidos/kalimba_notes_59.mp3","lufs":-20.0,"tilt":0.75,"f0":445.64,"g":0.34},{"u":"sonidos/kalimba_notes_60.mp3","lufs":-20.0,"tilt":0.75,"f0":485.34,"g":0.34},{"u":"sonidos/kalimba_notes_61.mp3","lufs":-23.9,"tilt":0.75,"f0":568.78,"g":0.34}]},"tambor":{"strikes":[{"u":"sonidos/tambor_strikes_28.mp3","lufs":-20.0,"tilt":0.75,"g":0.4},{"u":"sonidos/tambor_strikes_29.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/tambor_strikes_30.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/tambor_strikes_31.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/tambor_strikes_32.mp3","lufs":-20.0,"tilt":0.75,"g":0.38}]},"lluvia":{"grains":[{"u":"sonidos/lluvia_grains_33.mp3","lufs":-25.2,"tilt":-0.75,"g":0.4},{"u":"sonidos/lluvia_grains_34.mp3","lufs":-21.4,"tilt":-0.75,"g":0.4},{"u":"sonidos/lluvia_grains_35.mp3","lufs":-20.9,"tilt":-0.75,"g":0.4},{"u":"sonidos/lluvia_grains_36.mp3","lufs":-20.0,"tilt":-0.75,"g":0.4},{"u":"sonidos/lluvia_grains_37.mp3","lufs":-24.7,"tilt":-0.75,"g":0.4}]},"campanas":{"sustain_loops":[{"u":"sonidos/campanas_sustain_loops_38.mp3","loop":[18.0,36.0],"lufs":-22.9,"tilt":-0.75,"g":0.34}],"grains":[{"u":"sonidos/campanas_grains_39.mp3","lufs":-22.5,"tilt":-0.75,"g":0.4}],"notes":[{"u":"sonidos/campanas_notes_45.mp3","lufs":-20.0,"tilt":-0.75,"f0":744.07,"g":0.34},{"u":"sonidos/campanas_notes_46.mp3","lufs":-20.0,"tilt":-0.75,"f0":830.88,"g":0.34},{"u":"sonidos/campanas_notes_47.mp3","lufs":-20.4,"tilt":-0.75,"f0":1008.36,"g":0.34},{"u":"sonidos/campanas_notes_48.mp3","lufs":-20.0,"tilt":-0.75,"f0":1022.49,"g":0.34},{"u":"sonidos/campanas_notes_49.mp3","lufs":-20.0,"tilt":-0.75,"f0":1187.69,"g":0.34},{"u":"sonidos/campanas_notes_50.mp3","lufs":-20.0,"tilt":0.65,"f0":1215.62,"g":0.34},{"u":"sonidos/campanas_notes_51.mp3","lufs":-20.0,"tilt":-0.75,"f0":1504.97,"g":0.34},{"u":"sonidos/campanas_notes_52.mp3","lufs":-20.0,"tilt":-0.29,"f0":1591.94,"g":0.34},{"u":"sonidos/campanas_notes_53.mp3","lufs":-20.0,"tilt":-0.75,"f0":1829.65,"g":0.34},{"u":"sonidos/campanas_notes_54.mp3","lufs":-20.0,"tilt":0.54,"f0":1885.33,"g":0.34}]},"shofar":{"tekia":[{"u":"sonidos/shofar_tekia_40.mp3","lufs":-20.0,"tilt":0.04,"g":0.4}],"shevarim":[{"u":"sonidos/shofar_shevarim_41.mp3","lufs":-20.0,"tilt":-0.24,"g":0.4}],"terua":[{"u":"sonidos/shofar_terua_42.mp3","lufs":-20.0,"tilt":0.75,"g":0.4}],"guedola":[{"u":"sonidos/shofar_guedola_43.mp3","lufs":-20.0,"tilt":0.47,"g":0.4}],"sustain_loops":[{"u":"sonidos/shofar_sustain_loops_44.mp3","loop":[2.3,4.6],"lufs":-20.0,"tilt":-0.75,"g":0.4}]},"oceano":{"sustain_loops":[{"u":"sonidos/oceano_sustain_loops_62.mp3","loop":[12.0,24.0],"lufs":-20.0,"tilt":0.75,"g":0.34},{"u":"sonidos/oceano_sustain_loops_63.mp3","loop":[15.5,31.0],"lufs":-20.0,"tilt":0.75,"g":0.34}]}};const SMETA=SONIDOS;
const IMAGENES={"gong":{"u":"escenas/inst/gong.webp","a":[0.5185,0.463,0.4185]},"cuenco":{"u":"escenas/inst/cuenco.webp","a":[0.4683,0.3616,0.4476]},"shofar":{"u":"escenas/inst/shofar.webp","a":[0.5,0.3389,0.5],"boca":[0.79,0.07,0.08],"ang":-1.1},"lluvia":{"u":"escenas/inst/lluvia.webp","sprite":true},"tambor":{"u":"escenas/inst/tambor.webp","a":[0.4967,0.4939,0.4633]},"oceano":{"u":"escenas/inst/oceano.webp","a":[0.4991,0.4995,0.4657]},"handpan":{"u":"escenas/inst/handpan.webp","a":[0.4999,0.4986,0.5301]},"kalimba":{"u":"escenas/inst/kalimba.webp","a":[0.5134,0.544,0.4815],"lam":[0.351,20]},"cuarzo":{"u":"escenas/inst/cuarzo.webp","a":[0.4994,0.243,0.4752]},"tingsha":{"u":"escenas/inst/tingsha_l.webp","u2":"escenas/inst/tingsha_r.webp","disco":true},"campanas":{"u":"escenas/inst/campanas_varilla.webp","u2":"escenas/inst/campanas_barra.webp","varilla":true}};
const SMP={b:{},p:{}};
/* QA audio (ORBITAL): carga con presupuesto, en cola y liberable. Antes cada instrumento decodificaba TODOS sus archivos (la sesión, los 332 del banco ≈ 900 MB de PCM → el móvil se quedaba sin memoria y sin audio). Ahora, por instrumento y tipo, solo los primeros del manifiesto hasta SMP_BUD s (mín. 2; siempre los mismos → render determinista), 3 descargas a la vez; los errores se registran (SMP.err) y se avisan; SMP.liberar(keep,tope) suelta los instrumentos que no suenan. */const SMP_BUD=48,SMP_MIN=2,SMP_PAR=3;SMP.q=[];SMP.act=0;SMP.err=[];SMP.uso={};function smpElige(L){const o=[];let s=0;for(const x of L){if(o.length>=SMP_MIN&&s>=SMP_BUD)break;o.push(x);s+=x.dur||8}return o}function smpCola(){while(SMP.act<SMP_PAR&&SMP.q.length){const j=SMP.q.shift();SMP.act++;j().finally(()=>{SMP.act--;smpCola()})}}function smpTab(){if(SMP.st===undefined){try{SMP.st=JSON.parse(document.getElementById("SPRITES").textContent)}catch(e){SMP.st=null}}return SMP.st}function smpDec(c,u){return fetch(u).then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.arrayBuffer()}).then(a=>new Promise((ok2,ko)=>c.decodeAudioData(a,ok2,ko)))}function smpBuf(c,u){const T=smpTab(),m=T&&T.map[u];if(!m)return smpDec(c,u);const F=T.files[m[0]];SMP.sp=SMP.sp||{};let P=SMP.sp[F.f];if(!P){P=SMP.sp[F.f]=smpDec(c,F.f);P.catch(()=>{delete SMP.sp[F.f]})}clearTimeout(P.t);P.t=setTimeout(()=>{if(SMP.sp[F.f]===P)delete SMP.sp[F.f]},20000);return P.then(b=>{const k=b.sampleRate/F.sr,ex=b.length-Math.round(F.n*k),sh=ex>256?Math.min(ex,Math.round(1105*k)):0,s0=Math.min(b.length-1,Math.max(0,Math.round(m[1]*k)+sh)),n=Math.max(1,Math.min(b.length-s0,Math.round(m[2]*k))),o=c.createBuffer(b.numberOfChannels,n,b.sampleRate);for(let h=0;h<b.numberOfChannels;h++)o.copyToChannel(b.getChannelData(h).subarray(s0,s0+n),h);return o})}function smpUna(c,x){return new Promise(ok=>{SMP.q.push(()=>smpBuf(c,x.u).then(b=>{if(SMP.p[x.u])SMP.b[x.u]=nivelarOrbital(b,x.u)}).catch(e=>{SMP.b[x.u]=null;SMP.err.push(x.u);console.warn("sonido no cargado:",x.u,e&&e.message||e)}).finally(ok));smpCola()})}
function smpCargar(inst){const M=SMETA[inst];if(!M)return Promise.resolve();const c=ctxRT();const L=[];SMP.uso[inst]=Date.now();
  for(const k in M)for(const x of smpElige(M[k])){if(SMP.b[x.u]||SMP.p[x.u]){if(SMP.p[x.u])L.push(SMP.p[x.u]);continue}const pending=smpUna(c,x).finally(()=>{if(SMP.p[x.u]===pending&&!SMP.b[x.u])delete SMP.p[x.u]});SMP.p[x.u]=pending;L.push(pending)}return Promise.all(L)}
SMP.bytes=()=>{let n=0;for(const u in SMP.b){const b=SMP.b[u];if(b)n+=b.length*b.numberOfChannels*4}return n};SMP.liberar=(keep,tope=0)=>{const K=keep instanceof Set?keep:new Set(keep||[]);const ids=Object.keys(SMETA).filter(i=>!K.has(i)&&SMP.uso[i]!=null).sort((a,b)=>SMP.uso[a]-SMP.uso[b]);let n=0;for(const i of ids){if(tope&&SMP.bytes()<=tope)break;for(const k in SMETA[i])for(const x of SMETA[i][k]){if(x.u in SMP.b||SMP.p[x.u]){delete SMP.b[x.u];delete SMP.p[x.u];n++}}delete SMP.uso[i]}return n};function smpTodo(ids){return Promise.all((ids||Object.keys(SMETA)).map(smpCargar))}
function smp(inst,k){const M=SMETA[inst]||{},L=k==="strikes"?[...(M.notes||[]),...(M.strikes||[])]:M[k];if(!L)return null;const o=L.filter(x=>SMP.b[x.u]).map(x=>({...x,buf:SMP.b[x.u]}));return o.length?o:null}
// la muestra más cercana en altura (y algo de azar entre las equivalentes, para que no se repita idéntica)
function smpNota(L,f){if(!f||!L[0].f0)return {x:pick(L),rate:1};let best=null,bd=1e9;for(const x of L){const d=Math.abs(Math.log2(f/x.f0))+Math.random()*.02;if(d<bd){bd=d;best=x}}return {x:best,rate:f/best.f0}}
function smpPlay(G,dest,t,x,o={}){const c=G.ctx,s=c.createBufferSource();s.buffer=x.buf;s.playbackRate.value=o.rate||1;const g=c.createGain(),a=Math.max(o.att||.005,MINATT,.005),v=(o.gain==null?1:o.gain)*(x.g||1);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);const off=o.off||0,dur=o.dur||((x.buf.duration-off)/(o.rate||1));
  if(o.dur||o.fade){g.gain.setValueAtTime(v,t+Math.max(a,dur-(o.fade||.08)));g.gain.linearRampToValueAtTime(0,t+dur)}
  s.connect(g);g.connect(dest);s.start(t,off);s.stop(t+dur+.05);return {g,oscs:[s],fin:t+dur+.05}}
// lazo continuo (canto del cuenco, oleaje): la muestra ya viene con el lazo preparado sin costura; su ganancia la maneja quien la usa
function smpLazo(G,dest,x,rate){const c=G.ctx,s=c.createBufferSource();s.buffer=x.buf;s.loop=true;if(x.loop){s.loopStart=x.loop[0];s.loopEnd=x.loop[1]}s.playbackRate.value=rate||1;const g=c.createGain();g.gain.value=0;s.connect(g);g.connect(dest);s.start(c.currentTime,x.loop?x.loop[0]+Math.random()*(x.loop[1]-x.loop[0]):0);return {s,g,k:x.g||1}}
// granos tomados de una grabación (palo de lluvia, tambor oceánico): ventanas cortas en posiciones al azar
function smpGrano(G,dest,t,x,dur,gain,rate){const c=G.ctx,s=c.createBufferSource();s.buffer=x.buf;s.playbackRate.value=rate||1;const g=c.createGain();const D=Math.min(dur,x.buf.duration*.5),off=Math.random()*(x.buf.duration-D*(rate||1));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain*(x.g||1),t+D*.3);g.gain.linearRampToValueAtTime(0,t+D);s.connect(g);g.connect(dest);s.start(t,Math.max(0,off));s.stop(t+D+.02);return s}
const SYN0={...SYN};
// cada instrumento: si hay muestras, suena la grabación real (afinada por velocidad de reproducción) + una capa modal muy suave
function conMuestra(inst,k,syn,capa){SYN[syn]=function(G,dest,t,o={}){const L=smp(inst,k);if(!L)return SYN0[syn](G,dest,t,o);const v=o.vel==null?.75:o.vel,n=smpNota(L,o.f);
  // la fuerza del golpe también cambia el brillo, como en el instrumento real
  const lp=G.ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=Math.min(18000,1400+Math.pow(v,1.6)*15000)*(o.borde?1.3:1);lp.Q.value=.5;lp.connect(dest);
  const m=smpPlay(G,lp,t,n.x,{rate:n.rate,gain:Math.pow(v,1.3)*(syn==="gong"?.8:2),fade:syn==="gong"?.35:undefined,att:o.att});
  if(syn==="gong"){const c=G.ctx,f=o.f&&o.f<130?o.f:58,sg=c.createGain();sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.16*v,t+Math.max(.25,MINATT));sg.gain.setTargetAtTime(0,t+.4,3.2);sg.connect(dest);
    [[1,1],[2,.45],[3,.2]].forEach(([k,a])=>{const os=c.createOscillator();os.frequency.value=f*k;os.detune.value=rnd(-6,6);const og=c.createGain();og.gain.value=a;os.connect(og);og.connect(sg);os.start(t);os.stop(t+16);m.oscs.push(os)});m.fin=Math.max(m.fin,t+16)}if(capa>0 && !(syn==="gong" && o.repetido)){try{const m2=SYN0[syn](G,dest,t,{...o,vel:v*capa});m.oscs.push(...m2.oscs);m.fin=Math.max(m.fin,m2.fin);m2.g.connect&&0}catch(e){}}return m}}
[["cuenco","strikes","cuenco",.12],["cuarzo","strikes","cuarzo",.15],["gong","strikes","gong",.08],["tingsha","strikes","tingsha",0],["campanas","strikes","campana",0],["handpan","strikes","handpan",.22],["kalimba","strikes","kalimba",0],["tambor","strikes","tambor",0]].forEach(a=>conMuestra(...a));

// fotos reales (si existen): se cargan al abrir el instrumento; mientras tanto, el dibujo actual
const IMG={};function imgCargar(inst){const m=IMAGENES[inst];if(!m||IMG[inst]!==undefined)return;const im=new Image();im.decoding="async";im.onload=()=>{IMG[inst]=im;if(V.on===inst)vistaTam();const c=document.querySelector(`#ssGrid [data-ss="${inst}"] canvas`);if(c){c._w=0;miniaturas()}};im.onerror=()=>{IMG[inst]=false};im.src=m.u;IMG[inst]=null}
// coloca la foto de modo que su «ancla» (centro y radio del objeto, en fracción del ancho de la imagen) caiga sobre la geometría táctil del instrumento
function fotoDibuja(x,im,M,T){const a=M.a||[.5,.5,.4],k=T.r/(a[2]*im.naturalWidth);x.save();x.globalAlpha=1;x.drawImage(im,T.x-a[0]*im.naturalWidth*k,T.y-a[1]*im.naturalWidth*k,im.naturalWidth*k,im.naturalHeight*k);x.restore()}
function imgDe(inst){return IMG[inst]||null}
// segunda imagen de un instrumento (címbalo derecho de las tingsha, barra de las campanas): se carga aparte y redibuja al llegar
const IMG2={};function imgExtra(inst,k){const M=IMAGENES[inst];if(!M||!M[k])return null;const key=inst+"·"+k;let im=IMG2[key];if(!im){im=IMG2[key]=new Image();im.decoding="async";im.onload=()=>{try{if(V.on===inst)vistaTam();const c=document.querySelector(`#ssGrid [data-ss="${inst}"] canvas`);if(c){c._w=0;miniaturas()}}catch(e){}};im.src=M[k]}return im.complete&&im.naturalWidth?im:null}
// foto blanca teñida de un color (cuencos de cuarzo por chakra): multiplica el color y conserva el alfa; se guarda en caché
const TIN={};function tinte(im,col,k){k=k==null?.6:k;const key=col+k;const t=TIN[key];if(t&&t.im===im)return t.c;const c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);x.globalCompositeOperation="multiply";x.globalAlpha=k;x.fillStyle=col;x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation="destination-in";x.drawImage(im,0,0);c.naturalWidth=c.width;c.naturalHeight=c.height;TIN[key]={im,c};return c}

// nombres de instrumento de la especificación → carpeta de muestras
const SPEC_INST={tibetan_bowl:"cuenco",crystal_bowl:"cuarzo",handpan:"handpan",kalimba:"kalimba",chimes:"campanas",tingsha:"tingsha",rainstick:"lluvia",ocean_drum:"oceano",shaman_drum:"tambor",gong:"gong",shofar:"shofar"};

/* ===== HÁPTICA ===== */
// Android: navigator.vibrate. iPhone (iOS 18+): un <input type=checkbox switch> oculto + clic en su <label> da un "tic" del sistema.
const HAP={t:0,lab:null};
function haptic(ms){const now=performance.now();if(now-HAP.t<(IOS?90:45))return;HAP.t=now;
  try{if(navigator.vibrate&&!IOS){navigator.vibrate(ms||8);return}}catch(e){}
  if(!IOS)return;try{if(!HAP.lab){const l=document.createElement("label");l.setAttribute("aria-hidden","true");l.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden";
      const i=document.createElement("input");i.type="checkbox";i.setAttribute("switch","");i.tabIndex=-1;l.appendChild(i);l.addEventListener("click",e=>e.stopPropagation());document.body.appendChild(l);HAP.lab=l}
    HAP.lab.click()}catch(e){}}

/* ===== SENSORES Y MICRÓFONO ===== */
const MOV={estado:"nada",g:{x:0,y:0},acc:0,ultimo:0,orient:false,_on:false};
function movNecesitaPermiso(){return !!((window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function")||(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==="function"))}
function movSoportado(){return ("ondeviceorientation" in window||"DeviceOrientationEvent" in window)&&(navigator.maxTouchPoints>0)}
function gravedadPantalla(x,y) {
  const ang=((screen.orientation&&screen.orientation.angle)||window.orientation||0)*Math.PI/180;
  if(ang){const c=Math.cos(ang),s=Math.sin(ang);[x,y]=[x*c+y*s,-x*s+y*c]}
  MOV.g.x=lerp(MOV.g.x,clamp(x,-1,1),.35);MOV.g.y=lerp(MOV.g.y,clamp(y,-1,1),.35);
  MOV.ultimo=performance.now();
  if(MOV.estado!=="activo"){MOV.estado="activo";movAviso()}
}
function onOri(e){
  if(!Number.isFinite(e.beta)&&!Number.isFinite(e.gamma))return;
  const b=(e.beta||0)*Math.PI/180,g=(e.gamma||0)*Math.PI/180;
  MOV.orient=performance.now();
  gravedadPantalla(Math.cos(b)*Math.sin(g),Math.sin(b));
}
function onMot(e) {
  const a=e.acceleration,g=e.accelerationIncludingGravity;
  if(Number.isFinite(a?.x))MOV.acc=Math.max(MOV.acc*.9,Math.hypot(a.x,a.y||0,a.z||0));
  if(!Number.isFinite(g?.x)||!Number.isFinite(g?.y)||!Number.isFinite(g?.z))return;
  const fuerza=Math.hypot(g.x,g.y,g.z);
  if(fuerza<1)return;
  if(!MOV.orient||performance.now()-MOV.orient>500)gravedadPantalla(g.x/fuerza,-g.y/fuerza);
}
function movEscuchar(){if(MOV._on)return;MOV._on=true;addEventListener("deviceorientation",onOri);addEventListener("devicemotion",onMot);
  setTimeout(()=>{if(MOV.estado!=="activo"){MOV.estado="sinDatos";movAviso()}},1500)}
async function movPedir(){ // debe llamarse desde un toque
  try{if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==="function"){const r=await DeviceOrientationEvent.requestPermission();if(r!=="granted"){MOV.estado="denegado";movAviso();return false}}
    if(window.DeviceMotionEvent&&typeof DeviceMotionEvent.requestPermission==="function"){try{await DeviceMotionEvent.requestPermission()}catch(e){}}}
  catch(e){MOV.estado="bloqueado";movAviso();return false} // dentro de un iframe sin permiso: el navegador lo bloquea
  MOV.estado="esperando";movEscuchar();return true}
function movActivo(){return MOV.estado==="activo"&&performance.now()-MOV.ultimo<1500}
function movAuto(){if(!movSoportado())return;if(!movNecesitaPermiso()){MOV.estado="esperando";movEscuchar()}}
let movAviso=()=>{};
const MIC={st:null,an:null,buf:null,src:null,estado:"nada"};
async function micPedir(){if(MIC.st)return true;const G=motor(),c=G.ctx;
  try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw 0;try{if(navigator.audioSession)navigator.audioSession.type="play-and-record"}catch(e){}
    const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    MIC.st=st;MIC.src=c.createMediaStreamSource(st);MIC.an=c.createAnalyser();MIC.an.fftSize=1024;MIC.buf=new Float32Array(1024);MIC.src.connect(MIC.an);MIC.estado="activo";return true}
  catch(e){MIC.estado="bloqueado";try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(_){}return false}}
function micRMS(){if(!MIC.an)return 0;MIC.an.getFloatTimeDomainData(MIC.buf);let s=0;for(let i=0;i<MIC.buf.length;i++)s+=MIC.buf[i]*MIC.buf[i];return Math.sqrt(s/MIC.buf.length)}
function micSoltar(){try{MIC.st&&MIC.st.getTracks().forEach(t=>t.stop())}catch(e){}try{MIC.src&&MIC.src.disconnect()}catch(e){}MIC.st=MIC.an=MIC.src=null;if(MIC.estado==="activo")MIC.estado="nada";try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}}

/* ===== DIBUJO: utilidades ===== */
function rg(x,cx,cy,r0,r1,S,ox,oy){const g=x.createRadialGradient(ox==null?cx:ox,oy==null?cy:oy,r0,cx,cy,r1);S.forEach(([o,c])=>g.addColorStop(o,c));return g}
function lg(x,x0,y0,x1,y1,S){const g=x.createLinearGradient(x0,y0,x1,y1);S.forEach(([o,c])=>g.addColorStop(o,c));return g}
function elip(x,cx,cy,rx,ry,rot){x.beginPath();x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,TAU)}
function hexA(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function martillado(x,cx,cy,rx,ry,n,seed,al,tono){const R=semilla(seed);const t=tono||"255,232,185";
  for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*.97,px=cx+Math.cos(a)*d*rx,py=cy+Math.sin(a)*d*ry,s=(2.5+R()*6)*rx/140;
    x.fillStyle=rg(x,px,py,0,s,[[0,`rgba(${t},${al})`],[.55,`rgba(${t},${al*.25})`],[1,"rgba(0,0,0,0)"]],px-s*.35,py-s*.35);elip(x,px,py,s,s*ry/rx);x.fill();
    x.strokeStyle=`rgba(30,14,4,${al*.7})`;x.lineWidth=Math.max(.4,s*.14);x.beginPath();x.ellipse(px,py,s*.8,s*.8*ry/rx,0,.3,2);x.stroke()}}
function fondo(x,W,H,acc,acc2){x.fillStyle="#05040b";x.fillRect(0,0,W,H);
  x.fillStyle=rg(x,W/2,H*.46,0,Math.max(W,H)*.8,[[0,hexA(acc,.22)],[.45,hexA(acc,.06)],[1,"rgba(5,4,11,0)"]]);x.fillRect(0,0,W,H);
  if(acc2){x.fillStyle=rg(x,W*.85,H*.05,0,Math.max(W,H)*.6,[[0,hexA(acc2,.12)],[1,"rgba(0,0,0,0)"]]);x.fillRect(0,0,W,H)}}
// anillos de luz que irradian y partículas (compartido por todas las vistas)
function anillos(V,x){const t=V.t;V.rings=V.rings.filter(r=>t-r.t0<r.life);x.save();x.globalCompositeOperation="lighter";
  for(const r of V.rings){const k=(t-r.t0)/r.life,R=r.r0+(r.r1-r.r0)*(1-Math.pow(1-k,2));x.strokeStyle=hexA(r.col,(1-k)*(1-k)*r.a);x.lineWidth=(r.w||2)*(1-k*.5);elip(x,r.x,r.y,R,R*(r.e||1));x.stroke()}
  V.parts=V.parts.filter(p=>t-p.t0<p.life);for(const p of V.parts){const k=(t-p.t0)/p.life;p.x+=p.vx*V.dt;p.y+=p.vy*V.dt;p.vy+=(p.g||0)*V.dt;
    x.fillStyle=hexA(p.col,(1-k)*p.a);x.beginPath();x.arc(p.x,p.y,p.s*(1-k*.6),0,TAU);x.fill()}x.restore()}
function anillo(V,o){V.rings.push({t0:V.t,life:2.4,a:.6,col:"#e3c27a",...o});if(V.rings.length>60)V.rings.shift()}
function chispas(V,cx,cy,n,col,sp){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(sp||60)*(.3+Math.random());V.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:V.t,life:.8+Math.random()*1.4,s:1+Math.random()*2.2,col:col||"#ffe7b0",a:.8})}if(V.parts.length>400)V.parts.splice(0,V.parts.length-400)}
function motas(V,x){x.save();x.globalCompositeOperation="lighter";for(const m of V.motas){m.y-=m.v*V.dt;m.x+=Math.sin(V.t*.3+m.p)*4*V.dt;if(m.y<-5){m.y=V.H+5;m.x=Math.random()*V.W}
    x.fillStyle=`rgba(255,240,210,${m.a*(.6+.4*Math.sin(V.t*m.f+m.p))})`;x.beginPath();x.arc(m.x,m.y,m.s,0,TAU);x.fill()}x.restore()}

// cuenco visto en 3/4: pared exterior, interior cóncavo, borde. mat=0 bronce martillado, mat=1 cuarzo esmerilado (col = color del chakra)
function cuencoArte(x,cx,cy,R,ry,mat,col,sinCojin){const h=R*.74,q=mat===1;
  if(!sinCojin){const cy2=cy+h*.98;
    if(q){x.fillStyle=rg(x,cx,cy2,0,R*1.25,[[0,"rgba(0,0,0,.55)"],[1,"rgba(0,0,0,0)"]]);elip(x,cx,cy2,R*1.2,R*.3);x.fill()}
    else{x.fillStyle=rg(x,cx,cy2-R*.05,R*.1,R*1.3,[[0,"#8e2433"],[.65,"#561321"],[.92,"#2c0810"],[1,"rgba(20,4,8,0)"]]);elip(x,cx,cy2,R*1.28,R*.42);x.fill();
      x.strokeStyle="rgba(227,194,122,.6)";x.lineWidth=Math.max(.6,R*.012);x.setLineDash([R*.035,R*.025]);elip(x,cx,cy2,R*1.1,R*.34);x.stroke();x.setLineDash([]);
      x.fillStyle="rgba(255,210,150,.08)";elip(x,cx-R*.3,cy2-R*.12,R*.5,R*.1);x.fill()}}
  // pared exterior
  x.save();x.beginPath();x.ellipse(cx,cy,R,ry,0,0,Math.PI);x.bezierCurveTo(cx-R*.97,cy+h*.75,cx-R*.62,cy+h,cx,cy+h);x.bezierCurveTo(cx+R*.62,cy+h,cx+R*.97,cy+h*.75,cx+R,cy);x.closePath();
  x.fillStyle=q?lg(x,cx-R,0,cx+R,0,[[0,"#b9b4c6"],[.2,"#e9e6f0"],[.38,"#ffffff"],[.55,"#dcd8e6"],[.85,"#a9a3b8"],[1,"#8a84a0"]])
    :lg(x,cx-R,0,cx+R,0,[[0,"#2e1a0a"],[.14,"#6f4519"],[.3,"#c99446"],[.38,"#f6d898"],[.46,"#b88134"],[.7,"#6a4317"],[.9,"#3a220c"],[1,"#1e1206"]]);x.fill();x.clip();
  x.fillStyle=lg(x,0,cy,0,cy+h,[[0,"rgba(0,0,0,0)"],[.6,"rgba(0,0,0,.1)"],[1,q?"rgba(40,30,60,.35)":"rgba(10,5,0,.6)"]]);x.fillRect(cx-R,cy,R*2,h*1.05);
  if(q){if(col){x.fillStyle=rg(x,cx,cy+h*.5,0,R,[[0,hexA(col,.28)],[1,hexA(col,0)]]);x.fillRect(cx-R,cy,R*2,h)}
    const Rn=semilla(5);for(let i=0;i<500;i++){x.fillStyle=`rgba(255,255,255,${Rn()*.12})`;x.fillRect(cx-R+Rn()*R*2,cy+Rn()*h,1,1)}}
  else{martillado(x,cx,cy+h*.5,R,h*.55,90,3,.12);x.strokeStyle="rgba(255,225,160,.32)";x.lineWidth=Math.max(.5,R*.007);
    for(const k of [.1,.15,.5]){x.beginPath();x.ellipse(cx,cy+h*k,R*(1-k*k*.3),ry*(1-k*.05),0,.1,Math.PI-.1);x.stroke()}}
  x.restore();
  // interior cóncavo
  const ir=R*.955,iry=ry*.94;x.save();elip(x,cx,cy,ir,iry);x.clip();
  x.fillStyle=q?lg(x,0,cy-iry,0,cy+iry,[[0,"#ffffff"],[.35,"#e4e0ee"],[.7,"#c7c1d6"],[1,"#efedf5"]])
    :lg(x,0,cy-iry,0,cy+iry,[[0,"#d9a65c"],[.25,"#9c6a2a"],[.55,"#3f2610"],[.85,"#2a190a"],[1,"#5e3c17"]]);x.fillRect(cx-R,cy-ry,R*2,ry*2);
  x.fillStyle=rg(x,cx,cy+iry*.25,0,ir*.75,q?[[0,col?hexA(col,.35):"rgba(200,190,230,.3)"],[1,"rgba(255,255,255,0)"]]:[[0,"rgba(0,0,0,.35)"],[1,"rgba(0,0,0,0)"]]);x.fillRect(cx-R,cy-ry,R*2,ry*2);
  if(!q)martillado(x,cx,cy-iry*.25,ir,iry*.7,140,11,.14);
  x.fillStyle=rg(x,cx-ir*.32,cy-iry*.45,0,ir*.55,[[0,q?"rgba(255,255,255,.55)":"rgba(255,232,180,.32)"],[1,"rgba(255,232,180,0)"]]);x.fillRect(cx-R,cy-ry,R*2,ry*2);
  x.restore();
  // borde
  x.lineWidth=Math.max(1,R*.045);x.strokeStyle=q?lg(x,cx-R,cy-ry,cx+R,cy+ry,[[0,"#ffffff"],[.4,"#d6d1e2"],[.7,"#ffffff"],[1,"#aaa3bd"]])
    :lg(x,cx-R,cy-ry,cx+R,cy+ry,[[0,"#f8dea0"],[.35,"#a8732e"],[.62,"#ffe6aa"],[1,"#5d3c14"]]);elip(x,cx,cy,R*.977,ry*.97);x.stroke();
  x.lineWidth=Math.max(.5,R*.007);x.strokeStyle="rgba(255,250,230,.75)";x.beginPath();x.ellipse(cx,cy,R*.997,ry*.995,0,Math.PI*1.08,Math.PI*1.62);x.stroke()}
/* ===== INSTRUMENTOS DEL SANTUARIO ===== */
const INST={};const ORDEN=[];
function def(id,o){INST[id]={id,...o};ORDEN.push(id)}

// controlador de roce (cuencos): velocidad angular suavizada → energía que crece despacio y decae como el metal
function frote(){return {E:0,om:0,th:0,rub:null,acc:0,spawn:0}}
function froteDown(F,p,g,t){F.rub={id:p.id,th:Math.atan2((p.y-g.cy)/g.ry,(p.x-g.cx)/g.R),t,tot:0,x:p.x,y:p.y,t0:t}}
function froteMove(F,p,g,t){const r=F.rub;if(!r||r.id!==p.id)return;const th=Math.atan2((p.y-g.cy)/g.ry,(p.x-g.cx)/g.R);let d=th-r.th;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;
  const dt=Math.max(.008,t-r.t);r.th=th;r.t=t;r.tot+=Math.abs(d);r.x=p.x;r.y=p.y;const w=Math.abs(d)/dt/TAU;F.om=lerp(F.om,Math.min(w,4),1-Math.exp(-dt/.12));F.th=th;F.acc+=Math.abs(d);if(F.acc>Math.PI/2){F.acc=0;haptic(5)}}
function froteStep(F,V,subir,bajar){const dt=V.dt;if(!F.rub||V.t-F.rub.t>.12)F.om*=Math.exp(-dt/.18);const rub=!!F.rub&&F.om>.12,tgt=rub?clamp(F.om/1.05,0,1.3):0;
  F.E+=(tgt-F.E)*(1-Math.exp(-dt/(tgt>F.E?(subir||1.5):(bajar||6))));return rub}
function froteLuz(V,x,F,g,col){const L=Math.min(1,V.lvl*5+F.E*.6);x.save();x.globalCompositeOperation="lighter";
  x.fillStyle=rg(x,g.cx,g.cy,0,g.R*1.7,[[0,hexA(col,.2*L)],[.6,hexA(col,.06*L)],[1,hexA(col,0)]]);x.fillRect(0,0,V.W,V.H);
  x.save();elip(x,g.cx,g.cy,g.R*.93,g.ry*.91);x.clip();for(let i=0;i<5;i++){const k=((V.t*.55+i/5)%1);x.strokeStyle=hexA(col,.3*L*(1-k));x.lineWidth=1.5;elip(x,g.cx,g.cy+g.ry*.1,g.R*.88*k,g.ry*.8*k);x.stroke()}x.restore();
  if(F.E>.02){x.strokeStyle=hexA(col,Math.min(.9,F.E));x.lineWidth=g.R*.03;x.shadowColor=col;x.shadowBlur=18;x.beginPath();x.ellipse(g.cx,g.cy,g.R*.977,g.ry*.97,0,F.th-.9*F.E-.1,F.th+.1);x.stroke();x.shadowBlur=0}
  if(F.rub){x.fillStyle=rg(x,F.rub.x,F.rub.y,0,g.R*.18,[[0,"rgba(255,250,232,.9)"],[1,hexA(col,0)]]);x.beginPath();x.arc(F.rub.x,F.rub.y,g.R*.18,0,TAU);x.fill()}
  x.restore();F.spawn-=V.dt;if(F.E>.08&&F.spawn<=0){F.spawn=.5-F.E*.25;anillo(V,{x:g.cx,y:g.cy,r0:g.R,r1:g.R*(1.6+F.E),e:g.ry/g.R,life:2.6,a:.5*F.E,w:2,col})}}
const DET432=Math.pow(2,-31.77/1200);let AF432=false;try{AF432=localStorage.getItem("jsh_432")==="1"}catch(e){}
const afin=f=>AF432?f*DET432:f;
const SHOFAR={};

/* 1 · CUENCO TIBETANO */
(function(){
  const TAM={grande:{f:100.6,n:"Grande · grave"},mediano:{f:305,n:"Mediano"},pequeno:{f:351,n:"Pequeño · agudo"}};let S={tam:"mediano"};
  const geo=(W,H)=>{if(activa("cuenco")){const {s,y}=caja(W,H);return {cx:W/2,cy:y+s*0.39,R:s*0.44,ry:s*0.28}}const R=Math.min(W*.43,H*.29);return {cx:W/2,cy:H*.44,R,ry:R*.42}};
  def("cuenco",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Cuenco tibetano",d:"Bronce martillado: gíralo o golpéalo.",acc:"#e3a95a",geo,
    hint:"Gira tu dedo por el borde, despacio y parejo… o toca el centro para golpearlo.",
    arte(x,W,H){const g=geo(W,H);cuencoArte(x,g.cx,g.cy,g.R,g.ry,0)},
    opts(){return Object.entries(TAM).map(([k,v])=>`<button class="chip${S.tam===k?" on":""}" data-o="${k}">${v.n}</button>`).join("")},
    opt(k){if(!TAM[k])return;this.off();S.tam=k;this.init()},
    init(){S={tam:S.tam,F:frote(),v:null};S.f=afin(TAM[S.tam].f)},
    golpe(V,vel,borde){const G=motor();const m=SYN.cuenco(G,salida(G,{send:.45}),G.ctx.currentTime+.005,{f:S.f,vel,borde});voz(G,m,"cuenco",5);haptic(12);
      const g=geo(V.W,V.H);anillo(V,{x:g.cx,y:g.cy,r0:g.R*.3,r1:g.R*2.2,e:g.ry/g.R,life:3.5,w:3});anillo(V,{x:g.cx,y:g.cy,r0:g.R*.97,r1:g.R*2.7,e:g.ry/g.R,life:4.5,col:"#fff1cf",a:.4})},
    down(V,p){const g=geo(V.W,V.H),d=Math.hypot((p.x-g.cx)/g.R,(p.y-g.cy)/g.ry);
      if(d<.74){this.golpe(V,.5+.4*(1-d));chispas(V,p.x,p.y,14,"#ffd98a",70);return}
      if(d<1.35){froteDown(S.F,p,g,V.t);if(!S.v){const G=motor(),f=S.f,out=salida(G,{send:.45});S.v=frotado(G,out,[{f,b:.75},{f:f*2.74,b:1.6},{f:f*5.1,b:2.3}],f*9);const L=smp("cuenco","sustain_loops");if(L){const n=smpNota(L,f);S.lz=smpLazo(G,out,n.x,n.rate)}}}},
    move(V,p){froteMove(S.F,p,geo(V.W,V.H),V.t)},
    up(V,p){const r=S.F.rub;if(!r||r.id!==p.id)return;S.F.rub=null;if(r.tot<.35&&V.t-r.t0<.35)this.golpe(V,.6,true)},
    frame(V,x){const F=S.F,rub=froteStep(F,V);if(S.v){const E=F.E,wah=1+.22*Math.cos(2*F.th);
        const k=S.lz?.25:1;S.v.set([.3*k*Math.pow(E,1.3)*wah,.13*k*Math.pow(Math.max(0,E-.42),1.3),.05*k*Math.max(0,E-.85)],rub?.0045*Math.min(F.om,2.2):0);if(S.lz)S.lz.g.gain.setTargetAtTime(1.1*Math.pow(E,1.4)*wah*(S.lz.k||1),S.lz.g.context.currentTime,.05);
        if(E<.002&&!F.rub){S.v.stop();S.v=null;if(S.lz){try{S.lz.s.stop()}catch(e){}S.lz=null}}}
      froteLuz(V,x,F,geo(V.W,V.H),"#ffd28a")},
    off(){if(S.v){S.v.stop();S.v=null}if(S.lz){try{S.lz.g.gain.setTargetAtTime(0,S.lz.g.context.currentTime,.2);S.lz.s.stop(S.lz.g.context.currentTime+1.5)}catch(e){}S.lz=null}}});
})();

/* 2 · CUENCOS DE CUARZO (7 chakras) */
(function(){
  const NOT=["C3","D3","E3","F3","G3","A3","B3"],SOL=["Do","Re","Mi","Fa","Sol","La","Si"];
  const CK=()=>{try{if(typeof CHK!=="undefined")return CHK}catch(e){}return [{es:"Raíz",n:"Muladhara",col:"#d8433b"},{es:"Sacro",n:"Svadhisthana",col:"#ef8a2f"},{es:"Plexo solar",n:"Manipura",col:"#f2c230"},{es:"Corazón",n:"Anahata",col:"#4fb36b"},{es:"Garganta",n:"Vishuddha",col:"#3fa9e0"},{es:"Tercer ojo",n:"Ajna",col:"#5a55c9"},{es:"Corona",n:"Sahasrara",col:"#a66be0"}]};
  let S={sel:3};
  const geo=(W,H)=>{if(activa("cuarzo")){const b=fila(W,H)[S.sel||0];return {cx:b.x,cy:b.y,R:b.r,ry:b.r*.9}}const R=Math.min(W*.36,H*.21);return {cx:W/2,cy:H*.34,R,ry:R*.42}};
  const fila=(W,H)=>{if(activa("cuarzo")){const {x,y,s}=caja(W,H);return [[.20,.21],[.50,.21],[.80,.21],[.20,.49],[.50,.49],[.80,.49],[.50,.78]].map(([a,b])=>({x:x+a*s,y:y+b*s,r:s*.14}))}const sp=Math.min(W/7.4,92),r=sp*.4,g=geo(W,H),y0=Math.max(H*.66,g.cy+g.R*1.16+100);return Array.from({length:7},(_,i)=>{const k=i-3;return {x:W/2+k*sp,y:y0-Math.cos(k/3.6)*sp*.5+sp*.5,r}})};
  def("cuarzo",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Cuencos de cuarzo",d:"Siete cuencos, uno por chakra.",acc:"#b9a7f0",geo,
    hint:"Gira el dedo por el borde del cuenco grande. Toca los pequeños para elegir y hacerlos cantar.",
    sobre(x,W,H,o){this.arte(x,W,H,o)},
    arte(x,W,H,o){const C=CK(),g=geo(W,H),im=imgDe("cuarzo"),MF=IMAGENES.cuarzo;if(im)fotoDibuja(x,tinte(im,C[S.sel].col,.5),MF,{x:g.cx,y:g.cy,r:g.R});else cuencoArte(x,g.cx,g.cy,g.R,g.ry,1,C[S.sel].col);
      fila(W,H).forEach((b,i)=>{if(im)fotoDibuja(x,tinte(im,C[i].col,.7),MF,{x:b.x,y:b.y,r:b.r});else cuencoArte(x,b.x,b.y,b.r,b.r*.42,1,C[i].col,false);if(!o||!o.thumb){x.fillStyle=i===S.sel?"#fff":"rgba(255,255,255,.55)";x.font=`500 ${Math.max(10,b.r*.42)}px IAHBody,sans-serif`;x.textAlign="center";x.fillText(SOL[i],b.x,b.y+b.r*1.25)}});
      if(!o||!o.thumb){const c=C[S.sel];x.textAlign="center";x.fillStyle="#fff";x.font=`600 ${Math.min(26,W*.06)}px IAHDisplay,serif`;x.fillText(`${S.sel+1} · ${c.es} · ${SOL[S.sel]}`,W/2,g.cy+g.R*.74+g.R*.42+28);
        x.fillStyle=hexA(c.col.length===7?c.col:"#b9a7f0",.95);x.font=`400 ${Math.min(15,W*.038)}px IAHBody,sans-serif`;x.fillText(c.n+(AF432?" · 432 Hz":""),W/2,g.cy+g.R*1.16+48)}},
    opts(){return `<button class="chip${AF432?" on":""}" data-o="432" title="Afinación alternativa por preferencia o creencia; la de concierto es La = 440 Hz">${AF432?"✓ ":""}Afinación 432 Hz (preferencia)</button>`},
    opt(k){if(k==="432"){AF432=!AF432;try{localStorage.setItem("jsh_432",AF432?"1":"0")}catch(e){}this.off();this.init();vistaTam()}},
    sel(i){if(i===S.sel)return;this.off();S.sel=i;S.F=frote();vistaTam()},
    f(i){return afin(hz(NOT[i]))},
    init(){S={sel:S.sel,F:frote(),v:null}},
    golpe(V,i,vel,x,y,r){const G=motor();const m=SYN.cuarzo(G,salida(G,{send:.5}),G.ctx.currentTime+.005,{f:this.f(i),vel});voz(G,m,"cuarzo",7);haptic(10);
      const col=CK()[i].col;anillo(V,{x,y,r0:r*.3,r1:r*3,e:.42,life:4,w:3,col});anillo(V,{x,y,r0:r,r1:r*4,e:.42,life:6,col:"#ffffff",a:.35})},
    down(V,p){const fl=fila(V.W,V.H);for(let i=0;i<7;i++){const b=fl[i];if(Math.hypot((p.x-b.x)/b.r,(p.y-b.y)/(b.r*.75))<1.3){this.sel(i);if(activa("cuarzo")&&Math.hypot(p.x-b.x,p.y-b.y)>b.r*.76)break;this.golpe(V,i,.55,b.x,b.y,b.r);return}}
      const g=geo(V.W,V.H),d=Math.hypot((p.x-g.cx)/g.R,(p.y-g.cy)/g.ry);
      if(d<.74){this.golpe(V,S.sel,.4+.4*(1-d),g.cx,g.cy,g.R);return}
      if(d<1.35){froteDown(S.F,p,g,V.t);if(!S.v){const G=motor(),f=this.f(S.sel),out=salida(G,{send:.55});S.v=frotado(G,out,[{f,b:.24},{f:f*2},{f:f*2.83,b:.5}],f*4);const L=smp("cuarzo","sustain_loops");if(L){const n=smpNota(L,f);S.lz=smpLazo(G,out,n.x,n.rate)}}}},
    move(V,p){froteMove(S.F,p,geo(V.W,V.H),V.t)},
    up(V,p){const r=S.F.rub;if(!r||r.id!==p.id)return;S.F.rub=null;if(r.tot<.35&&V.t-r.t0<.35){const g=geo(V.W,V.H);this.golpe(V,S.sel,.5,g.cx,g.cy,g.R)}},
    frame(V,x){const F=S.F,rub=froteStep(F,V,2.2,9);if(S.v){const E=F.E,k=S.lz?.3:1;S.v.set([.3*k*Math.pow(E,1.2),.018*E*k,.025*k*Math.max(0,E-.6)],rub?.0018*Math.min(F.om,2):0);if(S.lz)S.lz.g.gain.setTargetAtTime(1.1*Math.pow(E,1.3)*(S.lz.k||1),S.lz.g.context.currentTime,.06);
        if(E<.002&&!F.rub){S.v.stop();S.v=null;if(S.lz){try{S.lz.s.stop()}catch(e){}S.lz=null}}}
      froteLuz(V,x,F,geo(V.W,V.H),CK()[S.sel].col)},
    off(){if(S.v){S.v.stop();S.v=null}if(S.lz){try{S.lz.g.gain.setTargetAtTime(0,S.lz.g.context.currentTime,.2);S.lz.s.stop(S.lz.g.context.currentTime+1.5)}catch(e){}S.lz=null}}});
})();

/* 3 · GONG */
(function(){let S={};
  const geo=(W,H)=>{if(activa("gong")){const {s,y}=caja(W,H);return {cx:W/2,cy:y+s*0.46,R:s*0.4,ry:s*0}}const R=Math.min(W*.36,H*.27);return {cx:W/2,cy:H*.46,R}};
  def("gong",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Gong",d:"Golpéalo y deja que florezca.",acc:"#d9894a",geo,
    hint:"Toca el gong y deja que florezca. Cerca del centro suena más profundo.",
    arte(x,W,H){const {cx,cy,R}=geo(W,H);const pw=R*.12,top=cy-R*1.42,bot=cy+R*1.5,lx=cx-R*1.2,rx=cx+R*1.2;
      // bastidor de madera lacada
      const wood=(x0,y0,w,h,v)=>{x.fillStyle=v?lg(x,x0,0,x0+w,0,[[0,"#1c0d08"],[.4,"#5a2a17"],[.6,"#6d3620"],[1,"#1a0b06"]]):lg(x,0,y0,0,y0+h,[[0,"#6d3620"],[.5,"#4a2112"],[1,"#1a0b06"]]);x.fillRect(x0,y0,w,h)};
      wood(lx-pw/2,top,pw,bot-top,1);wood(rx-pw/2,top,pw,bot-top,1);wood(lx-pw*1.6,top-pw*.2,rx-lx+pw*3.2,pw*1.15,0);
      x.fillStyle="#c79a4a";for(const X of [lx,rx]){x.fillRect(X-pw*.7,top-pw*.45,pw*1.4,pw*.3);x.fillRect(X-pw*.75,bot-pw*.3,pw*1.5,pw*.3)}
      x.strokeStyle="rgba(220,190,140,.75)";x.lineWidth=Math.max(1,R*.012);for(const s of [-1,1]){x.beginPath();x.moveTo(cx+s*R*.35,top+pw*.9);x.lineTo(cx+s*R*.25,cy-R*.97);x.stroke()}
      // disco
      x.fillStyle=rg(x,cx,cy,R*.1,R,[[0,"#e2b46c"],[.25,"#b4782f"],[.55,"#8a5420"],[.85,"#a26a2b"],[.93,"#5b3512"],[1,"#2b1707"]],cx-R*.25,cy-R*.3);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
      for(let i=0;i<34;i++){const r=R*(.18+i*.022);x.strokeStyle=i%2?"rgba(255,226,170,.10)":"rgba(40,18,4,.18)";x.lineWidth=R*.011;x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke()}
      x.save();x.beginPath();x.arc(cx,cy,R*.93,0,TAU);x.clip();martillado(x,cx,cy,R*.93,R*.93,160,21,.1);x.restore();
      x.fillStyle=rg(x,cx,cy,0,R*.18,[[0,"#f7d793"],[.7,"#c08a3c"],[1,"#7a4b1a"]],cx-R*.05,cy-R*.06);x.beginPath();x.arc(cx,cy,R*.17,0,TAU);x.fill();
      x.strokeStyle="rgba(255,230,180,.55)";x.lineWidth=R*.012;x.beginPath();x.arc(cx,cy,R*.985,Math.PI*1.1,Math.PI*1.6);x.stroke();
      x.fillStyle=rg(x,cx-R*.35,cy-R*.4,0,R*.6,[[0,"rgba(255,240,205,.22)"],[1,"rgba(255,240,205,0)"]]);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill()},
    init(){S={E:0,golpes:[],maz:null}},
    down(V,p){const {cx,cy,R}=geo(V.W,V.H),d=Math.hypot(p.x-cx,p.y-cy)/R;if(d>1.05)return;const G=motor(),now=G.ctx.currentTime;
      const intervalo=now-(S.ultimoGolpe??-Infinity);
      if(intervalo<.035)return;
      S.ultimoGolpe=now;
      const repetido=intervalo<.45,vel=.85,cen=clamp(1-d,0,1);
      const entrada=salida(G,{send:.55,gain:repetido?.32:.58});
      const m=SYN.gong(G,entrada,now+.005,{f:afin(61.74),vel,centro:cen,repetido});
      m.ruta={entrada,liberar:()=>entrada.disconnect()};
      const anteriores=G.voces.filter(v=>v.grupo==="gong"&&v.fin>now);
      if(anteriores.length>=3)apagar(G,anteriores[0],.025);
      voz(G,m,"gong",3);haptic(18);
      S.golpes.push({t:V.t,v:vel});S.maz={x:p.x,y:p.y,t:V.t};anillo(V,{x:cx,y:cy,r0:R*.2,r1:R*1.9,life:5,w:4,col:"#ffcf8a"});
      for(let i=1;i<4;i++)setTimeout(()=>{if(V.on==="gong")anillo(V,{x:cx,y:cy,r0:R*.95,r1:R*(2+i*.3),life:5+i,col:"#ffe2b0",a:.35})},400+i*650)},
    frame(V,x){const {cx,cy,R}=geo(V.W,V.H),t=V.t;S.golpes=S.golpes.filter(g=>t-g.t<40);
      let E=0;for(const g of S.golpes){const k=t-g.t;E+=g.v*(1-Math.exp(-k/1.1))*Math.exp(-k/9)}E=Math.min(1.2,E);
      x.save();x.globalCompositeOperation="lighter";
      x.fillStyle=rg(x,cx,cy,0,R*2,[[0,`rgba(255,190,110,${.22*E})`],[.5,`rgba(255,150,80,${.08*E})`],[1,"rgba(0,0,0,0)"]]);x.fillRect(0,0,V.W,V.H);
      for(let i=0;i<6;i++){const k=((t*.18+i/6)%1);x.strokeStyle=`rgba(255,220,160,${.25*E*Math.sin(Math.PI*k)})`;x.lineWidth=R*.02;x.beginPath();x.arc(cx,cy,R*(.2+.78*k),0,TAU);x.stroke()}
      if(S.maz&&t-S.maz.t<.45){const k=(t-S.maz.t)/.45;x.globalCompositeOperation="source-over";x.globalAlpha=1-k;x.fillStyle=rg(x,S.maz.x,S.maz.y,0,R*.12,[[0,"#7a2d36"],[.8,"#4a1820"],[1,"#2a0c12"]]);x.beginPath();x.arc(S.maz.x+k*R*.15,S.maz.y-k*R*.1,R*.1,0,TAU);x.fill();x.globalAlpha=1}
      x.restore()},
    off(){}});
})();

/* 4 · HANDPAN */
(function(){
  const ESC={kurd:{n:"D Kurd",d:"D3",t:["A3","Bb3","C4","D4","E4","F4","G4","A4"]},celta:{n:"Celta menor",d:"D3",t:["A3","C4","D4","E4","F4","G4","A4","C5"]},
    hijaz:{n:"Hijaz · Freygish",d:"D3",t:["A3","Bb3","C#4","D4","E4","F4","G4","A4"]},pygmy:{n:"Pygmy",d:"F3",t:["G3","Ab3","C4","Eb4","F4","G4","Ab4","C5"]}};
  const ANG=[112.5,67.5,157.5,22.5,202.5,337.5,247.5,292.5].map(a=>a*Math.PI/180);let S={esc:"kurd"};
  const geo=(W,H)=>{if(activa("handpan")){const {s,y}=caja(W,H);return {cx:W/2,cy:y+s*0.49,R:s*0.45,ry:s*0}}const R=Math.min(W*.46,H*.31);return {cx:W/2,cy:H*.45,R}};
  const campos=(W,H)=>{const {cx,cy,R}=geo(W,H);return [{x:cx,y:cy,rx:R*.25,ry:R*.25,ding:true,i:-1},...ANG.map((a,i)=>{const r=R*(.215-i*.011);return {x:cx+Math.cos(a-(activa("handpan")?Math.PI/8:0))*R*.71,y:cy+Math.sin(a-(activa("handpan")?Math.PI/8:0))*R*.71,rx:r,ry:r*.8,rot:a+Math.PI/2,i}})]};
  const nota=i=>i<0?ESC[S.esc].d:ESC[S.esc].t[i];
  def("handpan",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Handpan",d:"Acero templado, siempre afinado.",acc:"#c98b4e",geo,
    hint:"Toca los campos con las yemas; puedes usar varios dedos a la vez.",
    sobre(x,W,H,o){if(o&&o.thumb)return;const {R}=geo(W,H);x.save();x.textAlign="center";x.font=`500 ${Math.max(10,R*.055)}px IAHBody,sans-serif`;x.shadowColor="rgba(0,0,0,.9)";x.shadowBlur=4;x.fillStyle="rgba(255,230,190,.78)";
      for(const c of campos(W,H))x.fillText(nota(c.i).replace("b","♭").replace("#","♯"),c.x,c.y+c.ry*.72+4);x.restore()},
    arte(x,W,H,o){const {cx,cy,R}=geo(W,H);
      x.fillStyle=rg(x,cx,cy+R*.06,R*.8,R*1.12,[[0,"rgba(0,0,0,.6)"],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(cx,cy+R*.06,R*1.12,0,TAU);x.fill();
      x.fillStyle=rg(x,cx,cy,R*.05,R,[[0,"#5c4636"],[.45,"#3e2f26"],[.8,"#2a201b"],[.96,"#4a372a"],[1,"#1a1411"]],cx-R*.3,cy-R*.35);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
      const Rn=semilla(9);for(let i=0;i<900;i++){const a=Rn()*TAU,d=Math.sqrt(Rn())*R*.98;x.fillStyle=`rgba(${Rn()<.5?"255,210,160":"20,12,8"},${Rn()*.07})`;x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.5,1.5)}
      x.fillStyle=rg(x,cx-R*.35,cy-R*.4,0,R*.75,[[0,"rgba(255,200,140,.18)"],[1,"rgba(255,200,140,0)"]]);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
      x.strokeStyle="rgba(210,160,110,.35)";x.lineWidth=R*.012;x.beginPath();x.arc(cx,cy,R*.985,0,TAU);x.stroke();
      for(const c of campos(W,H)){x.save();x.translate(c.x,c.y);x.rotate(c.rot||0);
        x.fillStyle=rg(x,0,0,c.rx*.2,c.rx*1.05,[[0,"#4b392d"],[.75,"#33271f"],[.9,"#6b5240"],[1,"rgba(40,30,24,0)"]],-c.rx*.25,-c.ry*.3);elip(x,0,0,c.rx,c.ry);x.fill();
        x.strokeStyle="rgba(230,185,130,.32)";x.lineWidth=Math.max(.6,c.rx*.04);elip(x,0,0,c.rx*.97,c.ry*.97);x.stroke();
        x.fillStyle=rg(x,0,0,0,c.rx*.42,[[0,"#6a5140"],[.8,"#3a2c23"],[1,"#22190f"]],-c.rx*.1,-c.rx*.12);elip(x,0,0,c.rx*.4,c.ry*.42);x.fill();
        x.strokeStyle="rgba(255,215,160,.4)";x.lineWidth=Math.max(.5,c.rx*.025);x.beginPath();x.ellipse(0,0,c.rx*.4,c.ry*.42,0,Math.PI*1.1,Math.PI*1.7);x.stroke();x.restore();
        if(!o||!o.thumb){x.fillStyle="rgba(255,226,180,.55)";x.font=`500 ${Math.max(10,R*.055)}px IAHBody,sans-serif`;x.textAlign="center";x.fillText(nota(c.i).replace("b","♭").replace("#","♯"),c.x,c.y+c.ry*.72+4)}}},
    opts(){return Object.entries(ESC).map(([k,v])=>`<button class="chip${S.esc===k?" on":""}" data-o="${k}">${v.n}</button>`).join("")},
    opt(k){if(ESC[k]){S.esc=k;vistaTam()}},
    init(){S={esc:S.esc,glow:{}}},
    down(V,p){const L=campos(V.W,V.H);let best=null,bd=1.35;for(const c of L){const dx=p.x-c.x,dy=p.y-c.y,a=-(c.rot||0),X=dx*Math.cos(a)-dy*Math.sin(a),Y=dx*Math.sin(a)+dy*Math.cos(a),d=Math.hypot(X/c.rx,Y/c.ry);if(d<bd){bd=d;best=c}}
      if(!best)return;
      const G=motor(),f=afin(hz(nota(best.i))),ruta=salidaNota(G,gestoToque(p,null));
      const m=SYN.handpan(G,ruta.entrada,G.ctx.currentTime+.012,{f,vel:.6+.3*(1-bd/1.35),ding:best.ding});
      m.ruta=ruta;voz(G,m,"handpan",14);haptic(8);
      S.glow[best.i]=V.t;anillo(V,{x:best.x,y:best.y,r0:best.rx*.4,r1:best.rx*2.6,e:best.ry/best.rx,life:1.8,w:2.5,col:"#ffcf96"})},
    frame(V,x){x.save();x.globalCompositeOperation="lighter";for(const c of campos(V.W,V.H)){const t0=S.glow[c.i];if(t0==null)continue;const k=(V.t-t0)/2.5;if(k>1)continue;
      x.fillStyle=rg(x,c.x,c.y,0,c.rx*1.3,[[0,`rgba(255,205,140,${.45*(1-k)})`],[1,"rgba(255,180,100,0)"]]);x.beginPath();x.arc(c.x,c.y,c.rx*1.3,0,TAU);x.fill()}x.restore()},
    off(){}});
})();

/* 5 · TINGSHA */
(function(){let S={};
  const geo=(W,H)=>{const r=Math.min(W*.17,H*.11);return {cx:W/2,cy:H*.47,r,d:Math.min(W*.27,r*2.6)}};
  function disco(x,X,Y,r,rot,i){const im=imgDe("tingsha"),im2=imgExtra("tingsha","u2");
    // foto real (Runway): un címbalo por lado; el recorte trae 6 px de margen alrededor del disco
    if(im&&im2){const f=i?im2:im,s=2*r*f.naturalWidth/(f.naturalWidth-12);x.save();x.translate(X,Y);x.rotate(rot*.35);x.drawImage(f,-s/2,-s/2,s,s);x.restore();return}
    x.save();x.translate(X,Y);x.rotate(rot);
    x.fillStyle=rg(x,0,0,r*.1,r,[[0,"#e7bf74"],[.35,"#b07a33"],[.7,"#8c5a22"],[.9,"#c08d43"],[1,"#4d300f"]],-r*.3,-r*.35);x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
    x.strokeStyle="rgba(60,30,6,.5)";x.lineWidth=r*.02;for(const k of [.62,.86]){x.beginPath();x.arc(0,0,r*k,0,TAU);x.stroke()}
    for(let i=0;i<8;i++){const a=i/8*TAU;x.fillStyle="rgba(70,36,8,.45)";x.beginPath();x.arc(Math.cos(a)*r*.74,Math.sin(a)*r*.74,r*.045,0,TAU);x.fill();x.strokeStyle="rgba(255,226,170,.35)";x.lineWidth=r*.012;x.beginPath();x.arc(Math.cos(a)*r*.74,Math.sin(a)*r*.74,r*.07,0,TAU);x.stroke()}
    x.fillStyle=rg(x,0,0,0,r*.45,[[0,"#ffe3a1"],[.6,"#c99446"],[1,"#7a4c18"]],-r*.12,-r*.15);x.beginPath();x.arc(0,0,r*.42,0,TAU);x.fill();
    x.fillStyle="#1a0e05";x.beginPath();x.arc(0,0,r*.05,0,TAU);x.fill();
    x.fillStyle=rg(x,-r*.35,-r*.4,0,r*.6,[[0,"rgba(255,245,215,.35)"],[1,"rgba(255,245,215,0)"]]);x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.restore()}
  function dibuja(x,W,H,sep,sw){const {cx,cy,r,d}=geo(W,H),dd=r*.92+(d-r*.92)*sep;const L={x:cx-dd,y:cy+sw*r*.1},R={x:cx+dd,y:cy-sw*r*.1};
    x.strokeStyle="#5b3418";x.lineWidth=Math.max(2,r*.07);x.lineCap="round";x.beginPath();x.moveTo(L.x,L.y);x.bezierCurveTo(L.x+r*.2,cy-r*2.4,R.x-r*.2,cy-r*2.4,R.x,R.y);x.stroke();
    x.strokeStyle="rgba(200,150,100,.4)";x.lineWidth=Math.max(1,r*.02);x.stroke();
    x.fillStyle="#6a3d1c";x.beginPath();x.arc(cx,cy-r*1.78,r*.09,0,TAU);x.fill();
    disco(x,L.x,L.y,r,-.3+sw*.2,0);disco(x,R.x,R.y,r,.4-sw*.2,1);return {L,R,r}}
  def("tingsha",{n:"Tingsha",d:"Dos címbalos que se encuentran.",acc:"#e0b25c",geo,
    hint:"Toca para que se encuentren, o júntalas con dos dedos.",
    arte(x,W,H,o){if(o&&o.thumb)dibuja(x,W,H,1,0)},
    init(){S={sep:1,v:0,anim:null,pin:null}},
    choque(V,vel){const G=motor();const m=SYN.tingsha(G,salida(G,{send:.5}),G.ctx.currentTime+.004,{vel});voz(G,m,"tingsha",3);haptic(14);
      const {cx,cy,r}=geo(V.W,V.H);anillo(V,{x:cx,y:cy,r0:r*.3,r1:r*5,life:3,w:2,col:"#fff2c8"});anillo(V,{x:cx,y:cy,r0:r,r1:r*7,life:6,col:"#ffd98a",a:.35});chispas(V,cx,cy,22,"#fff0c0",120)},
    down(V,p){if(V.ptr.size>=2){const P=[...V.ptr.values()];S.pin={d0:Math.max(40,Math.abs(P[0].x-P[1].x)),last:1,t:V.t};S.anim=null;return}
      if(!S.anim&&!S.pin)S.anim={t0:V.t}},
    move(V,p){if(!S.pin||V.ptr.size<2)return;const P=[...V.ptr.values()];const s=clamp(Math.abs(P[0].x-P[1].x)/S.pin.d0,0,1.1);
      const vel=(S.pin.last-s)/Math.max(.008,V.t-S.pin.t);if(s<.1&&S.pin.last>=.1&&vel>0)this.choque(V,clamp(.35+vel*.12,.3,1));S.pin.last=s;S.pin.t=V.t;S.sep=s},
    up(V,p){if(V.ptr.size<2)S.pin=null},
    frame(V,x){if(S.anim){const k=V.t-S.anim.t0;if(k<.11)S.sep=1-k/.11;else{if(!S.anim.hit){S.anim.hit=true;this.choque(V,.8)}const u=k-.11;S.sep=1-Math.exp(-u*5)*Math.cos(u*9)*.9-.0;S.sep=clamp(S.sep,0,1.15);if(u>1.4){S.anim=null;S.sep=1}}}
      else if(!S.pin)S.sep=lerp(S.sep,1,.08);
      const E=Math.min(1,V.lvl*6);x.save();x.globalCompositeOperation="lighter";const {cx,cy,r}=geo(V.W,V.H);x.fillStyle=rg(x,cx,cy,0,r*4,[[0,`rgba(255,226,160,${.25*E})`],[1,"rgba(0,0,0,0)"]]);x.fillRect(0,0,V.W,V.H);x.restore();
      V.sepHD=S.sep;dibuja(x,V.W,V.H,S.sep,S.anim?Math.sin((V.t-S.anim.t0)*12)*.3:0)},
    off(){S.anim=null}});
})();

/* 6 · CAMPANAS DE VIENTO / KOSHI */
(function(){
  const ESC={tierra:{n:"Tierra",t:["C4","D4","F4","G4","A4","C5","D5","F5"]},agua:{n:"Agua",t:["D4","E4","G4","A4","B4","D5","E5","G5"]},aire:{n:"Aire",t:["E4","G4","A4","B4","D5","E5","G5","A5"]},fuego:{n:"Fuego",t:["F4","G4","A4","C5","D5","F5","G5","A5"]}};
  let S={esc:"agua",brisa:false};
  const geo=(W,H)=>{if(activa("campanas")){const {s,x,y}=caja(W,H);return {w:s*.8,x0:x+s*.1,top:y+s*.25,rods:Array.from({length:8},(_,i)=>({x:x+s*(.198+.086*i),L:s*(.69-i*.065),w:s*.04}))}}const w=Math.min(W*.82,520),x0=W/2-w/2,top=H*.2;return {w,x0,top,rods:Array.from({length:8},(_,i)=>({x:x0+w*(i+.5)/8,L:H*(.46-i*.022),w:Math.max(6,Math.min(13,w*.024))}))}};
  def("campanas",{n:"Campanas de viento",d:"Varillas afinadas, inspiradas en los koshi.",acc:"#9fc4e8",geo,sensor:true,
    hint:"Pasa el dedo por las varillas, agita el teléfono… o sopla al micrófono.",
    arte(x,W,H,o){const g=geo(W,H);x.fillStyle=lg(x,0,g.top-H*.05,0,g.top,[[0,"#7b5634"],[.5,"#a9784a"],[1,"#4a2e18"]]);
      x.beginPath();x.roundRect?x.roundRect(g.x0-12,g.top-H*.045,g.w+24,H*.045,10):x.rect(g.x0-12,g.top-H*.045,g.w+24,H*.045);x.fill();
      x.strokeStyle="rgba(255,230,190,.25)";x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(g.x0-8,g.top-H*.04+i*H*.007);x.lineTo(g.x0+g.w+8,g.top-H*.04+i*H*.007);x.stroke()}
      {const bs=imgExtra("campanas","u2");if(bs){x.fillStyle="#08050a";x.fillRect(g.x0-14,g.top-H*.05,g.w+28,H*.055);x.drawImage(bs,g.x0-14,g.top-H*.05,g.w+28,H*.05)}}
      x.strokeStyle="rgba(220,200,170,.6)";x.lineWidth=1.2;x.beginPath();x.moveTo(W/2,g.top-H*.045);x.lineTo(W/2,g.top-H*.1);x.stroke();
      if(o&&o.thumb)g.rods.forEach((r,i)=>varilla(x,r,g.top,0,0))},
    opts(){const m=MIC.estado==="activo";return Object.entries(ESC).map(([k,v])=>`<button class="chip${S.esc===k?" on":""}" data-o="${k}">${v.n}</button>`).join("")+
      `<button class="chip${S.brisa?" on":""}" data-o="brisa">🍃 Brisa</button><button class="chip${m?" on":""}" data-o="mic">🌬️ ${m?"Soplando":"Soplar"}</button>`+movChip()},
    async opt(k){if(ESC[k]){S.esc=k}else if(k==="brisa")S.brisa=!S.brisa;else if(k==="mic"){if(MIC.estado==="activo")micSoltar();else{const ok=await micPedir();if(!ok)estado("El micrófono no está disponible aquí: usa 🍃 Brisa o pasa el dedo.")}vistaOpts()}else if(k==="mov")await movBoton()},
    init(){S={esc:S.esc,brisa:S.brisa,th:new Array(8).fill(0),w:new Array(8).fill(0),last:new Array(8).fill(0),glow:new Array(8).fill(-9),prev:new Map(),viento:0}},
    toca(V,i,vel,dir){const t=V.t;if(t-S.last[i]<.09)return;S.last[i]=t;S.w[i]+=dir*(.8+vel*2.5);S.glow[i]=t;const G=motor(),r=geo(V.W,V.H).rods[i];
      const m=SYN.campana(G,salida(G,{send:.55,pan:(r.x/V.W-.5)*.8}),G.ctx.currentTime+.004+Math.random()*.01,{f:afin(hz(ESC[S.esc].t[i])),vel:clamp(vel,.15,1)});voz(G,m,"campanas",16);haptic(5)},
    down(V,p){const g=geo(V.W,V.H);g.rods.forEach((r,i)=>{const rx=r.x+Math.sin(S.th[i])*(p.y-g.top);if(p.y>=g.top&&p.y<=g.top+r.L&&Math.abs(p.x-rx)<=Math.max(8,r.w))this.toca(V,i,.55,p.x>=rx?1:-1)});S.prev.set(p.id,{x:p.x,y:p.y,t:V.t})},
    move(V,p){const q=S.prev.get(p.id);if(!q)return;const g=geo(V.W,V.H),dt=Math.max(.008,V.t-q.t),sp=Math.hypot(p.x-q.x,p.y-q.y)/dt;
      g.rods.forEach((r,i)=>{const rx=r.x+Math.sin(S.th[i])*(p.y-g.top);if(p.y>g.top&&p.y<g.top+r.L+20&&(q.x-rx)*(p.x-rx)<=0&&q.x!==p.x)this.toca(V,i,sp/1600,Math.sign(p.x-q.x))});S.prev.set(p.id,{x:p.x,y:p.y,t:V.t})},
    up(V,p){S.prev.delete(p.id)},
    frame(V,x){const dt=V.dt;let wind=S.brisa?.25:0;if(MIC.estado==="activo")wind+=clamp((micRMS()-.02)*14,0,1.5);if(movActivo())wind+=clamp((MOV.acc-2)/6,0,1.5);
      S.viento=lerp(S.viento,wind,.1);
      if(!S.kz&&S.viento>.03){const L=smp("campanas","sustain_loops");if(L){const G=motor();S.kz=smpLazo(G,salida(G,{send:.45}),L[0],1)}}
      if(S.kz)S.kz.g.gain.setTargetAtTime(Math.min(1.1,S.viento*1.2)*(S.kz.k||1),S.kz.g.context.currentTime,.25);
      if(S.viento>.05&&Math.random()<S.viento*dt*5){const i=Math.floor(Math.random()*8);this.toca(V,i,.15+S.viento*.4,Math.random()<.5?-1:1)}
      for(let i=0;i<8;i++){S.w[i]+=(-9*S.th[i]-.9*S.w[i]+(Math.random()-.5)*S.viento*6)*dt;S.th[i]+=S.w[i]*dt*.35;S.th[i]=clamp(S.th[i],-.35,.35)}
      const g=geo(V.W,V.H);g.rods.forEach((r,i)=>varilla(x,r,g.top,S.th[i],Math.max(0,1-(V.t-S.glow[i])/2.2)))},
    off(){micSoltar();if(S.kz){try{S.kz.g.gain.setTargetAtTime(0,S.kz.g.context.currentTime,.3);S.kz.s.stop(S.kz.g.context.currentTime+2)}catch(e){}S.kz=null}}});
  function varilla(x,r,top,th,gl){x.save();x.translate(r.x,top);x.rotate(-th);x.strokeStyle="rgba(230,215,190,.55)";x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(0,r.L*.12);x.stroke();
    const y0=r.L*.12,h=r.L*.88,vf=imgDe("campanas");
    if(vf){const vw=Math.max(r.w*1.5,8);x.drawImage(vf,-vw/2,y0,vw,h)}else{
    x.fillStyle=lg(x,-r.w/2,0,r.w/2,0,[[0,"#6d7480"],[.3,"#e9eef5"],[.5,"#b9c2cf"],[.75,"#f6f8fb"],[1,"#5d6470"]]);x.beginPath();x.roundRect?x.roundRect(-r.w/2,y0,r.w,h,r.w/2):x.rect(-r.w/2,y0,r.w,h);x.fill()}
    if(gl>0){x.globalCompositeOperation="lighter";x.fillStyle=`rgba(170,210,255,${.5*gl})`;x.shadowColor="#bfe0ff";x.shadowBlur=18*gl;x.fillRect(-r.w/2,y0,r.w,h);x.shadowBlur=0}x.restore()}
})();

/* 7 · PALO DE LLUVIA */
(function(){let S={};
  const largo=(W,H)=>Math.min(Math.max(W,H)*.62,Math.hypot(W,H)*.5,W*.92);
  function sprite(L){const r=L*.055,c=document.createElement("canvas"),d=Math.min(2,devicePixelRatio||1);c.width=Math.ceil((L+8)*d);c.height=Math.ceil((r*2+8)*d);const x=c.getContext("2d");x.scale(d,d);x.translate(4,4+r);
    x.fillStyle=lg(x,0,-r,0,r,[[0,"#3b2a17"],[.25,"#9b7a4c"],[.45,"#d8bb85"],[.65,"#8e6b3e"],[1,"#2e1f10"]]);x.beginPath();x.roundRect?x.roundRect(0,-r,L,r*2,r*.7):x.rect(0,-r,L,r*2);x.fill();
    x.strokeStyle="rgba(50,30,12,.35)";x.lineWidth=1;for(let k=-3;k<=3;k++){x.beginPath();x.moveTo(r,k*r*.27);x.lineTo(L-r,k*r*.27);x.stroke()}
    const R=semilla(4);for(let i=0;i<L/3;i++){const u=r+R()*(L-2*r),v=(R()*2-1)*r*.85;x.fillStyle=`rgba(40,22,8,${.35+R()*.3})`;x.beginPath();x.ellipse(u,v,1.6,1,0,0,TAU);x.fill();x.fillStyle="rgba(255,230,180,.25)";x.fillRect(u-1,v-1.4,1,1)}
    // bandas tejidas andinas
    const banda=(u0,w)=>{const C=["#a3262a","#e3c27a","#1d1a2e","#f2ead8","#2f6d6a"];for(let k=0;k<5;k++){x.fillStyle=C[k];x.fillRect(u0+k*w/5,-r,w/5+.5,r*2)}
      x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1;x.beginPath();for(let v=-r;v<=r;v+=r/3){x.moveTo(u0,v);x.lineTo(u0+w/2,v+r/6);x.lineTo(u0+w,v)}x.stroke();
      x.fillStyle=lg(x,0,-r,0,r,[[0,"rgba(0,0,0,.45)"],[.45,"rgba(255,255,255,.12)"],[1,"rgba(0,0,0,.5)"]]);x.fillRect(u0,-r,w,r*2)};
    banda(L*.14,L*.07);banda(L*.79,L*.07);
    for(const u of [0,L-r*.9]){x.fillStyle=lg(x,0,-r,0,r,[[0,"#1f140a"],[.5,"#5e4123"],[1,"#140c05"]]);x.beginPath();x.roundRect?x.roundRect(u,-r*1.04,r*.9,r*2.08,r*.4):x.rect(u,-r,r*.9,r*2);x.fill()}
    return {c,L,r}}
  def("lluvia",{n:"Palo de lluvia",d:"Cactus del norte de Chile, lleno de semillas.",acc:"#c99a5b",sensor:true,
    hint:"Inclina el teléfono y escucha caer las semillas… o gira el palo con el dedo.",
    arte(x,W,H,o){if(o&&o.thumb){const sp=sprite(largo(W,H)*1.05);x.save();x.translate(W/2,H/2);x.rotate(-.6);x.drawImage(sp.c,-sp.L/2-4,-sp.r-4,sp.c.width/Math.min(2,devicePixelRatio||1),sp.c.height/Math.min(2,devicePixelRatio||1));x.restore()}},
    opts(){return movChip()+`<button class="chip" data-o="voltear">⟲ Dar vuelta</button>`},
    async opt(k){if(k==="mov")await movBoton();if(k==="voltear"){S.phiT=(S.phiT==null?S.phi:S.phiT)+Math.PI}},
    tam(V){const im=imgDe("lluvia");if(im){const L=largo(V.W,V.H),h=L*im.naturalHeight/im.naturalWidth,c=document.createElement("canvas"),d=Math.min(2,devicePixelRatio||1);c.width=Math.ceil((L+8)*d);c.height=Math.ceil((h+8)*d);const x=c.getContext("2d");x.scale(d,d);x.drawImage(im,4,4,L,h);S.sp={c,L,r:h/2}}else S.sp=sprite(largo(V.W,V.H))},
    init(){S={phi:-.12,phiT:null,res:[1,0],tr:[],drag:null,bed:null,acc:0,flowV:0};
      const G=motor(),c=G.ctx,s=c.createBufferSource();s.buffer=G.ruido;s.loop=true;const f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=3800;f.Q.value=.5;const g=c.createGain();g.gain.value=0;
      s.connect(f);f.connect(g);g.connect(salida(G,{send:.35}));s.start();S.bed={s,g}},
    down(V,p){S.drag={a:Math.atan2(p.y-V.H/2,p.x-V.W/2),phi:S.phi};S.phiT=null},
    move(V,p){if(!S.drag)return;let d=Math.atan2(p.y-V.H/2,p.x-V.W/2)-S.drag.a;S.phi=S.drag.phi+d},
    up(){S.drag=null},
    frame(V,x){const dt=V.dt,G=motor(),now=G.ctx.currentTime;
      if(S.phiT!=null){S.phi=lerp(S.phi,S.phiT,1-Math.exp(-dt/.35));if(Math.abs(S.phi-S.phiT)<.01){S.phi=S.phiT;S.phiT=null}}
      let gx=0,gy=1;const sen=movActivo()&&!S.drag&&S.phiT==null;if(sen){gx=MOV.g.x;gy=MOV.g.y;S.phi=lerp(S.phi,-Math.PI/2,.08);orientarSensor(gx,gy,true)}
      V.phiHD=S.phi;const ux=Math.cos(S.phi),uy=Math.sin(S.phi),k=clamp(gx*ux+gy*uy,-1,1),src=k>0?0:1,dst=1-src,fl=Math.max(0,Math.abs(k)-.07);
      const q=.32*S.res[src]*Math.pow(fl,.7)*dt;if(q>0){S.res[src]-=q;S.tr.push({a:q,t0:V.t,T:1.5/(.3+Math.abs(k)),d:src===0?1:-1,dst})}
      let ent=0;S.tr=S.tr.filter(pk=>{const u=(V.t-pk.t0)/pk.T;if(u>=1){S.res[pk.dst]+=pk.a;return false}ent+=pk.a;return true});
      S.flowV=lerp(S.flowV,ent,.2);
      // granos: semillas chocando con las espinas internas
      const rate=Math.min(420,ent*2200);S.acc+=rate*dt;let n=Math.floor(S.acc);S.acc-=n;n=Math.min(n,24);
      const LL=smp("lluvia","grains");if(LL){const r8=rate*dt/9;n=Math.floor(r8)+(Math.random()<r8%1?1:0);}
      for(let i=0;i<n;i++){const t=now+.03+Math.random()*dt,pan=clamp(ux*(Math.random()*2-1)*.7,-.8,.8),o=salida(G,{send:.35,pan,gain:1});if(LL)smpGrano(G,o,t,pick(LL),rnd(.14,.32),(.4+Math.random()*.35)*(.35+Math.min(1,ent*3)),rnd(.94,1.06));else grano(G,o,t,(.03+Math.random()*.09)*(.5+Math.min(1,ent*3)),.85+Math.random()*.35)}
      S.bed.g.gain.setTargetAtTime(Math.min(.05,ent*.12),now,.08);if(n&&Math.random()<.3)haptic(4);
      // dibujo
      const L=S.sp.L,cx=V.W/2,cy=V.H/2,dpr=Math.min(2,devicePixelRatio||1);x.save();x.translate(cx,cy);x.rotate(S.phi);
      x.fillStyle=rg(x,0,0,0,L*.6,[[0,`rgba(227,180,110,${.06+.25*Math.min(1,ent*4)})`],[1,"rgba(0,0,0,0)"]]);x.fillRect(-L,-L,L*2,L*2);
      x.drawImage(S.sp.c,-L/2-4,-S.sp.r-4,S.sp.c.width/dpr,S.sp.c.height/dpr);
      x.globalCompositeOperation="lighter";for(const pk of S.tr){const u=(V.t-pk.t0)/pk.T,pos=pk.d>0?-L/2+u*L:L/2-u*L;const m=Math.min(6,1+pk.a*400);
        for(let j=0;j<m;j++){const jx=pos+(Math.random()-.5)*L*.05,jy=(Math.random()-.5)*S.sp.r*1.4;x.fillStyle=`rgba(255,225,160,${.5*Math.random()})`;x.beginPath();x.arc(jx,jy,1+Math.random()*1.5,0,TAU);x.fill()}}
      for(const [i,e] of [[0,-L/2+S.sp.r*1.6],[1,L/2-S.sp.r*1.6]]){const a=S.res[i];if(a<.02)continue;x.fillStyle=rg(x,e,0,0,S.sp.r*2.2,[[0,`rgba(255,215,140,${.35*a})`],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(e,0,S.sp.r*2.2,0,TAU);x.fill()}
      x.restore()},
    off(){if(S.bed){try{S.bed.g.gain.setTargetAtTime(0,S.bed.g.context.currentTime,.1);S.bed.s.stop(S.bed.g.context.currentTime+.6)}catch(e){}S.bed=null}}});
})();

/* 8 · TAMBOR OCEÁNICO */
(function(){let S={};
  const geo=(W,H)=>{if(activa("oceano")){const {s,y}=caja(W,H);return {cx:W/2,cy:y+s*0.48,R:s*0.43,ry:s*0}}const R=Math.min(W*.44,H*.3);return {cx:W/2,cy:H*.46,R}};
  def("oceano",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Tambor oceánico",d:"Semillas que ruedan como el mar.",acc:"#5fa7c9",geo,sensor:true,
    hint:"Inclina el tambor despacio: las semillas ruedan como una ola. (Sin sensores, toca y arrastra hacia donde quieras inclinarlo.)",
    arte(x,W,H,o){const {cx,cy,R}=geo(W,H);
      x.fillStyle=rg(x,cx,cy+R*.05,R*.9,R*1.14,[[0,"rgba(0,0,0,.6)"],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(cx,cy+R*.05,R*1.14,0,TAU);x.fill();
      x.fillStyle=lg(x,cx-R,cy-R,cx+R,cy+R,[[0,"#9a6a3a"],[.5,"#5d3a1c"],[1,"#2f1c0c"]]);x.beginPath();x.arc(cx,cy,R*1.06,0,TAU);x.fill();
      x.fillStyle=rg(x,cx,cy,R*.2,R,[[0,"#e9e4d4"],[.6,"#d6cfb9"],[.92,"#b9ae93"],[1,"#8b7f62"]],cx-R*.25,cy-R*.3);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
      // olas pintadas a mano en el parche
      x.save();x.beginPath();x.arc(cx,cy,R*.97,0,TAU);x.clip();x.lineCap="round";
      for(let j=0;j<7;j++){const y=cy-R*.55+j*R*.17;x.strokeStyle=j%2?"rgba(47,109,140,.28)":"rgba(90,160,190,.22)";x.lineWidth=R*.035;x.beginPath();for(let u=-1.1;u<=1.1;u+=.02){const X=cx+u*R,Y=y+Math.sin(u*7+j)*R*.03;u<-1.09?x.moveTo(X,Y):x.lineTo(X,Y)}x.stroke()}
      const Rn=semilla(2);for(let i=0;i<300;i++){x.fillStyle=`rgba(120,100,70,${Rn()*.12})`;x.beginPath();x.arc(cx+(Rn()*2-1)*R,cy+(Rn()*2-1)*R,Rn()*R*.04,0,TAU);x.fill()}x.restore();
      x.strokeStyle="rgba(255,240,210,.35)";x.lineWidth=R*.012;x.beginPath();x.arc(cx,cy,R*1.03,Math.PI*1.1,Math.PI*1.6);x.stroke();
      if(o&&o.thumb){const Rb=semilla(6);for(let i=0;i<120;i++){const a=Rb()*TAU,d=.7+Rb()*.27;bola(x,cx+Math.cos(a)*d*R*(a>2&&a<4?1:.9),cy+Math.sin(a)*d*R,R*.022)}}},
    opts(){return movChip()},async opt(k){if(k==="mov")await movBoton()},
    init(){const N=170;S={b:Array.from({length:N},()=>{const a=Math.random()*TAU,d=.75+Math.random()*.2;return {x:Math.cos(a)*d,y:Math.sin(a)*d,vx:0,vy:0}}),tilt:{x:0,y:0},drag:null,golpe:0,acc:0};
      const G=motor(),c=G.ctx,s=c.createBufferSource();s.buffer=G.ruido;s.loop=true;const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=2600;bp.Q.value=.6;const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1500;
      const g=c.createGain();g.gain.value=0;const pn=c.createStereoPanner?c.createStereoPanner():null;s.connect(bp);bp.connect(lp);lp.connect(g);const o=salida(G,{send:.4});if(pn){g.connect(pn);pn.connect(o)}else g.connect(o);s.start();S.bed={s,g,lp,pn};
      const estadoInicial=S;
      smpCargar("oceano").then(()=>{const L=smp("oceano","sustain_loops");if(S===estadoInicial&&L&&S.bed){const d=pn||o;S.lz=smpLazo(G,d,pick(L),1)}})},
    down(V,p){S.drag=p},move(V,p){S.drag=p},up(){S.drag=null},
    frame(V,x){const dt=V.dt,{cx,cy,R}=geo(V.W,V.H),G=motor(),now=G.ctx.currentTime;let tx=0,ty=0;
      if(S.drag){tx=clamp((S.drag.x-cx)/R,-1,1);ty=clamp((S.drag.y-cy)/R,-1,1)}else if(movActivo()){tx=MOV.g.x;ty=MOV.g.y;orientarSensor(tx,ty,false)}
      S.tilt.x=lerp(S.tilt.x,tx,1-Math.exp(-dt/.25));S.tilt.y=lerp(S.tilt.y,ty,1-Math.exp(-dt/.25));
      let sp=0,mx=0,imp=0;const ax=S.tilt.x*1.6,ay=S.tilt.y*1.6;
      for(const b of S.b){b.vx+=(ax+(Math.random()-.5)*.25)*dt;b.vy+=(ay+(Math.random()-.5)*.25)*dt;b.vx*=Math.exp(-dt*.9);b.vy*=Math.exp(-dt*.9);b.x+=b.vx*dt;b.y+=b.vy*dt;
        const d=Math.hypot(b.x,b.y);if(d>.95){const nx=b.x/d,ny=b.y/d,vn=b.vx*nx+b.vy*ny;b.x=nx*.95;b.y=ny*.95;if(vn>0){b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny;imp+=vn}}
        const v=Math.hypot(b.vx,b.vy);sp+=v;mx+=b.x}
      sp/=S.b.length;mx/=S.b.length;
      S.bed.g.gain.setTargetAtTime(Math.min(.32,sp*.75)*(S.lz?.3:1),now,.06);if(S.lz){S.lz.g.gain.setTargetAtTime(Math.min(1.2,sp*2.6)*(S.lz.k||1),now,.08);S.lz.s.playbackRate.setTargetAtTime(.85+Math.min(.35,sp*.5),now,.2)}S.bed.lp.frequency.setTargetAtTime(900+Math.min(1,sp*2)*6500,now,.08);if(S.bed.pn)S.bed.pn.pan.setTargetAtTime(clamp(mx*.8,-.8,.8),now,.1);
      const rate=Math.min(260,sp*700);S.acc+=rate*dt;let n=Math.min(16,Math.floor(S.acc));S.acc-=n;for(let i=0;i<n;i++)grano(G,salida(G,{send:.3,pan:clamp(mx+(Math.random()-.5)*.4,-.9,.9)}),now+.02+Math.random()*dt,.012+Math.random()*.02,1.3+Math.random()*.4);
      S.golpe=Math.max(S.golpe*Math.exp(-dt/.15),imp);if(imp>.6&&V.t-(S.tg||0)>.18){S.tg=V.t;const m=SYN.tambor(G,salida(G,{send:.3}),now+.01,{f:105,vel:clamp(imp/5,.08,.35),centro:.9});voz(G,m,"oceano",4);haptic(6)}
      x.save();x.globalCompositeOperation="lighter";x.fillStyle=rg(x,cx+mx*R*.6,cy,0,R*1.2,[[0,`rgba(120,200,235,${Math.min(.3,sp*.7)})`],[1,"rgba(0,0,0,0)"]]);x.fillRect(0,0,V.W,V.H);x.restore();
      for(const b of S.b)bola(x,cx+b.x*R,cy+b.y*R,R*.022)},
    off(){if(S.lz){try{const t=S.lz.g.context.currentTime;S.lz.g.gain.setTargetAtTime(0,t,.1);S.lz.s.stop(t+.8)}catch(e){}S.lz=null}if(S.bed){try{const t=S.bed.g.context.currentTime;S.bed.g.gain.setTargetAtTime(0,t,.1);S.bed.s.stop(t+.6)}catch(e){}S.bed=null}}});
  function bola(x,X,Y,r){x.fillStyle=rg(x,X,Y,0,r,[[0,"#f4f6f8"],[.35,"#9aa3ad"],[1,"#2c3138"]],X-r*.35,Y-r*.4);x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()}
})();

/* 9 · KALIMBA */
(function(){
  const NT=["D6","B5","G5","E5","C5","A4","F4","D4","C4","E4","G4","B4","D5","F5","A5","C6","E6"];let S={};
  const geo=(W,H)=>{if(activa("kalimba")){const {s,x,y}=caja(W,H),tw=s*.0375;return {w:s*.75,h:s*.9,x0:x+s*.125,y0:y+s*.06,br:y+s*.45,tw,t:NT.map((n,i)=>({n,x:W/2+(i-8)*tw,top:y+s*.08}))}}const w=Math.min(W*.92,560),h=Math.min(H*.66,w*1.25),x0=W/2-w/2,y0=H*.52-h/2,br=y0+h*.62,tw=w*.86/17;
    // con foto real, el largo de las láminas sale de la foto (meta lam: [largo de Do4 en anchos, octavas→divisor]) para que el toque y el brillo coincidan
    const P=IMG.kalimba&&IMAGENES.kalimba&&IMAGENES.kalimba.lam;
    return {w,h,x0,y0,br,tw,t:NT.map((n,i)=>{const m=midi(n);const len=P?w*P[0]*Math.pow(2,-(m-60)/P[1]):h*.5*Math.pow(2,-(m-60)/30);return {n,x:W/2+(i-8)*tw,top:br-len}})}};
  def("kalimba",{ancla:(W,H)=>{const g=geo(W,H);return IMAGENES.kalimba&&IMAGENES.kalimba.lam?{x:W/2,y:g.br,r:g.w/2}:{x:W/2,y:g.y0+g.h/2,r:g.w/2}},n:"Kalimba",d:"Láminas de metal sobre madera.",acc:"#d8a066",geo,
    hint:"Toca las láminas, o desliza el dedo de lado para un arpegio.",
    arte(x,W,H,o){const g=geo(W,H);
      x.fillStyle="rgba(0,0,0,.5)";x.beginPath();x.roundRect?x.roundRect(g.x0+6,g.y0+10,g.w,g.h,g.w*.08):x.rect(g.x0,g.y0,g.w,g.h);x.fill();
      x.fillStyle=lg(x,g.x0,0,g.x0+g.w,0,[[0,"#5a2f17"],[.2,"#8f5328"],[.5,"#a9663a"],[.8,"#87491f"],[1,"#4a250f"]]);x.beginPath();x.roundRect?x.roundRect(g.x0,g.y0,g.w,g.h,g.w*.08):x.rect(g.x0,g.y0,g.w,g.h);x.fill();
      x.save();x.clip();const Rn=semilla(13);x.strokeStyle="rgba(40,18,6,.25)";x.lineWidth=1;for(let i=0;i<40;i++){const y=g.y0+Rn()*g.h;x.beginPath();x.moveTo(g.x0,y);for(let u=0;u<=1;u+=.05)x.lineTo(g.x0+u*g.w,y+Math.sin(u*9+i)*6);x.stroke()}
      x.fillStyle=lg(x,0,g.y0,0,g.y0+g.h,[[0,"rgba(255,220,170,.12)"],[1,"rgba(0,0,0,.3)"]]);x.fillRect(g.x0,g.y0,g.w,g.h);x.restore();
      x.fillStyle=rg(x,W/2,g.y0+g.h*.83,0,g.w*.09,[[0,"#120804"],[.8,"#24120a"],[1,"#5a2f17"]]);x.beginPath();x.arc(W/2,g.y0+g.h*.83,g.w*.085,0,TAU);x.fill();
      x.fillStyle=lg(x,0,g.br-6,0,g.br+6,[[0,"#f1f1f1"],[.5,"#8d8d8d"],[1,"#3b3b3b"]]);x.fillRect(g.x0+g.w*.05,g.br-5,g.w*.9,10);
      g.t.forEach((t,i)=>{const w=g.tw*.62;x.fillStyle=lg(x,t.x-w/2,0,t.x+w/2,0,[[0,"#7f858c"],[.35,"#f4f6f8"],[.6,"#c9ced4"],[1,"#5f656c"]]);x.beginPath();x.roundRect?x.roundRect(t.x-w/2,t.top,w,g.br-t.top+g.h*.06,[w/2,w/2,1,1]):x.rect(t.x-w/2,t.top,w,g.br-t.top);x.fill();
        if(!o||!o.thumb){if(/^C/.test(t.n)){x.fillStyle="rgba(120,40,30,.8)";x.beginPath();x.arc(t.x,t.top+w,w*.18,0,TAU);x.fill()}}});
      x.fillStyle=lg(x,0,g.br+g.h*.04,0,g.br+g.h*.08,[[0,"#d8d8d8"],[1,"#4a4a4a"]]);x.fillRect(g.x0+g.w*.06,g.br+g.h*.045,g.w*.88,g.h*.03)},
    init(){S={glow:{},last:{},prev:new Map()}},
    slot(V,p){const g=geo(V.W,V.H);if(p.y<g.y0||p.y>g.br+g.h*.12)return -1;const i=Math.round((p.x-V.W/2)/g.tw)+8;return i>=0&&i<17&&p.y>g.t[i].top-12?i:-1},
    toca(V,i,vel){if(V.t-(S.last[i]||0)<.06)return;S.last[i]=V.t;const g=geo(V.W,V.H),G=motor();const m=SYN.kalimba(G,salida(G,{send:.3,pan:(i-8)/12}),G.ctx.currentTime+.003,{f:afin(hz(NT[i])),vel});voz(G,m,"kalimba",14);haptic(6);S.glow[i]=V.t;
      anillo(V,{x:g.t[i].x,y:g.t[i].top+10,r0:4,r1:g.tw*2.2,life:1.2,w:2,col:"#ffe8c0"})},
    down(V,p){const i=this.slot(V,p);if(i>=0)this.toca(V,i,.75);S.prev.set(p.id,i)},
    move(V,p){const i=this.slot(V,p),q=S.prev.get(p.id);if(i>=0&&q!==undefined&&i!==q){if(q>=0){const s=Math.sign(i-q);for(let k=q+s;k!==i+s;k+=s)this.toca(V,k,.55)}else this.toca(V,i,.55)}S.prev.set(p.id,i)},
    up(V,p){S.prev.delete(p.id)},
    frame(V,x){const g=geo(V.W,V.H);x.save();x.globalCompositeOperation="lighter";for(const k in S.glow){const a=1-(V.t-S.glow[k])/1.4;if(a<=0)continue;const t=g.t[k],w=g.tw*.62;
      x.fillStyle=`rgba(255,230,180,${.5*a})`;x.shadowColor="#ffe2a8";x.shadowBlur=14*a;x.fillRect(t.x-w/2,t.top,w,g.br-t.top);x.shadowBlur=0;
      const vib=Math.sin(V.t*60)*a*1.5;x.fillStyle=`rgba(255,255,255,${.3*a})`;x.fillRect(t.x-w/2+vib,t.top,w,8)}x.restore()},
    off(){}});
})();

/* 10 · TAMBOR CHAMÁNICO */
(function(){let S={};
  const geo=(W,H)=>{if(activa("tambor")){const {s,y}=caja(W,H);return {cx:W/2,cy:y+s*0.49,R:s*0.45,ry:s*0}}const R=Math.min(W*.42,H*.29);return {cx:W/2,cy:H*.45,R}};
  def("tambor",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.R}},n:"Tambor chamánico",d:"Cuero y madera; la luz late contigo.",acc:"#c0603a",geo,
    hint:"Toca el parche: el centro es grave, el borde más brillante. La luz late con cada golpe.",
    arte(x,W,H){const {cx,cy,R}=geo(W,H);
      x.fillStyle=rg(x,cx,cy+R*.06,R*.9,R*1.16,[[0,"rgba(0,0,0,.6)"],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(cx,cy+R*.06,R*1.16,0,TAU);x.fill();
      x.fillStyle=lg(x,cx-R,cy-R,cx+R,cy+R,[[0,"#8a5a30"],[1,"#2e1a0a"]]);x.beginPath();x.arc(cx,cy,R*1.05,0,TAU);x.fill();
      x.fillStyle=rg(x,cx,cy,R*.1,R,[[0,"#efd9b0"],[.55,"#d9b98a"],[.85,"#b48d5c"],[1,"#7d5a33"]],cx-R*.2,cy-R*.25);x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
      x.save();x.beginPath();x.arc(cx,cy,R,0,TAU);x.clip();const Rn=semilla(17);for(let i=0;i<70;i++){const X=cx+(Rn()*2-1)*R,Y=cy+(Rn()*2-1)*R,r=R*(.05+Rn()*.18);x.fillStyle=rg(x,X,Y,0,r,[[0,`rgba(${Rn()<.5?"255,240,210":"120,80,40"},${.06+Rn()*.08})`],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()}
      // símbolo pintado en ocre: espiral y sol de cuatro direcciones
      x.strokeStyle="rgba(150,50,25,.75)";x.lineWidth=R*.028;x.lineCap="round";x.beginPath();for(let a=0;a<TAU*2.6;a+=.05){const r=R*.04+a*R*.028;const X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;a?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
      x.beginPath();x.arc(cx,cy,R*.58,0,TAU);x.stroke();for(let i=0;i<12;i++){const a=i/12*TAU;x.beginPath();x.moveTo(cx+Math.cos(a)*R*.64,cy+Math.sin(a)*R*.64);x.lineTo(cx+Math.cos(a)*R*(i%3?.72:.82),cy+Math.sin(a)*R*(i%3?.72:.82));x.stroke()}
      for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4;x.fillStyle="rgba(150,50,25,.7)";x.beginPath();x.arc(cx+Math.cos(a)*R*.88,cy+Math.sin(a)*R*.88,R*.03,0,TAU);x.fill()}x.restore();
      x.strokeStyle="#3a2412";x.lineWidth=R*.02;for(let i=0;i<24;i++){const a=i/24*TAU;x.beginPath();x.moveTo(cx+Math.cos(a)*R*.97,cy+Math.sin(a)*R*.97);x.lineTo(cx+Math.cos(a+.08)*R*1.04,cy+Math.sin(a+.08)*R*1.04);x.stroke()}},
    opts(){return `<button class="chip${S.auto==="viaje"?" on":""}" data-o="viaje">Viaje · 4 golpes/s</button><button class="chip${S.auto==="latido"?" on":""}" data-o="latido">Latido · 60</button>`},
    opt(k){S.auto=S.auto===k?null:k;S.next=0;S.n=0},
    init(){S={auto:null,flash:0,lastF:-9,next:0,n:0,hits:[]}},
    golpe(V,cen,vel,x,y){const G=motor();const m=SYN.tambor(G,salida(G,{send:.35}),G.ctx.currentTime+.004,{f:afin(73.4),vel,centro:cen});voz(G,m,"tambor",6);haptic(16);
      // pulso de luz suave (≤ 3 por segundo, sin destellos fuertes)
      if(V.t-S.lastF>.34){S.lastF=V.t;S.flash=Math.max(S.flash,.5+vel*.5)}
      const g=geo(V.W,V.H);S.hits.push({x:x==null?g.cx:x,y:y==null?g.cy:y,t:V.t});anillo(V,{x:g.cx,y:g.cy,r0:g.R,r1:g.R*1.7,life:1.6,w:3,col:"#ffb27a",a:.5*vel})},
    down(V,p){const g=geo(V.W,V.H),d=Math.hypot(p.x-g.cx,p.y-g.cy)/g.R;if(d>1.08)return;this.golpe(V,clamp(1-d,0,1),.6+.35*clamp(1-d*.5,0,1),p.x,p.y)},
    frame(V,x){const g=geo(V.W,V.H);
      if(S.auto){const per=S.auto==="viaje"?.24:1;if(V.t>=S.next){const lub=S.auto==="latido";this.golpe(V,lub?.95:.8,lub?.75:.5);if(lub)setTimeout(()=>{if(V.on==="tambor"&&S.auto==="latido")this.golpe(V,.9,.45)},230);S.next=(S.next&&V.t-S.next<.3?S.next:V.t)+per}}
      S.flash*=Math.exp(-V.dt/.28);x.save();x.globalCompositeOperation="lighter";x.fillStyle=rg(x,g.cx,g.cy,0,Math.max(V.W,V.H)*.8,[[0,`rgba(255,170,110,${.16*S.flash})`],[.5,`rgba(220,110,60,${.07*S.flash})`],[1,"rgba(0,0,0,0)"]]);x.fillRect(0,0,V.W,V.H);
      S.hits=S.hits.filter(h=>V.t-h.t<.6);for(const h of S.hits){const k=(V.t-h.t)/.6;x.strokeStyle=`rgba(255,220,180,${.4*(1-k)})`;x.lineWidth=2;x.beginPath();x.arc(h.x,h.y,g.R*.05+k*g.R*.5,0,TAU);x.stroke()}x.restore()},
    off(){S.auto=null}});
})();

/* 11 · SHOFAR */
(function(){let S={};
  const LOW=293.66,HIGH=440;
  const geo=(W,H)=>({cx:W/2,cy:H*.42,bw:Math.min(W*.84,640),bh:H*.36})
  function camino(g){const {cx,cy,s}=g,P=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(let i=0;i<=60;i++){const u=i/60,a=-2.5+u*3.1,r=.18+.32*u;const X=Math.cos(a)*r*1.15+u*.12,Y=Math.sin(a)*r*.75,w=.018+.095*Math.pow(u,1.6);P.push({X,Y,w,u});x0=Math.min(x0,X-w);x1=Math.max(x1,X+w);y0=Math.min(y0,Y-w);y1=Math.max(y1,Y+w)}
    const k=Math.min(g.bw/(x1-x0),g.bh/(y1-y0));return P.map(p=>({x:cx+(p.X-(x0+x1)/2)*k,y:cy+(p.Y-(y0+y1)/2)*k,w:p.w*k,u:p.u}))}
  function cuerno(x,g,gl){const P=camino(g);for(let i=P.length-1;i>0;i--){const a=P[i-1],b=P[i],ang=Math.atan2(b.y-a.y,b.x-a.x),nx=-Math.sin(ang),ny=Math.cos(ang);
      const u=b.u,c1=u<.15?[52,30,16]:u<.5?[lerp(52,190,(u-.15)/.35),lerp(30,140,(u-.15)/.35),lerp(16,80,(u-.15)/.35)]:[lerp(190,236,(u-.5)/.5),lerp(140,214,(u-.5)/.5),lerp(80,170,(u-.5)/.5)];
      x.fillStyle=lg(x,b.x+nx*b.w,b.y+ny*b.w,b.x-nx*b.w,b.y-ny*b.w,[[0,`rgb(${c1.map(v=>v*.45|0)})`],[.35,`rgb(${c1.map(v=>Math.min(255,v*1.12)|0)})`],[.6,`rgb(${c1.map(v=>v|0)})`],[1,`rgb(${c1.map(v=>v*.5|0)})`]]);
      x.beginPath();x.moveTo(a.x+nx*a.w,a.y+ny*a.w);x.lineTo(b.x+nx*b.w,b.y+ny*b.w);x.lineTo(b.x-nx*b.w,b.y-ny*b.w);x.lineTo(a.x-nx*a.w,a.y-ny*a.w);x.closePath();x.fill();
      if(i%3===0){x.strokeStyle="rgba(70,40,15,.35)";x.lineWidth=1;x.beginPath();x.moveTo(b.x+nx*b.w*.95,b.y+ny*b.w*.95);x.quadraticCurveTo(b.x+Math.cos(ang)*b.w*.3,b.y+Math.sin(ang)*b.w*.3,b.x-nx*b.w*.95,b.y-ny*b.w*.95);x.stroke()}}
    const e=P[P.length-1],p=P[P.length-2],ang=Math.atan2(e.y-p.y,e.x-p.x);x.save();x.translate(e.x,e.y);x.rotate(ang);
    x.fillStyle=rg(x,0,0,0,e.w,[[0,"#1a0f06"],[.7,"#3a2412"],[1,"#c9a877"]]);elip(x,0,0,e.w*.35,e.w);x.fill();
    if(gl>0){x.globalCompositeOperation="lighter";x.fillStyle=rg(x,0,0,0,e.w*2.2,[[0,`rgba(255,220,150,${.5*gl})`],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(0,0,e.w*2.2,0,TAU);x.fill()}x.restore();return {e,ang}}
  function vozShofar(G,dest){const c=G.ctx,n=30,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let k=1;k<=n;k++)im[k]=1/Math.pow(k,.7)*(k%2?1:.8);
    const os=c.createOscillator();os.setPeriodicWave(c.createPeriodicWave(re,im));os.frequency.value=LOW;
    const vib=c.createOscillator();vib.frequency.value=5.1;const vg=c.createGain();vg.gain.value=9;vib.connect(vg);vg.connect(os.detune);
    const ws=c.createWaveShaper();const cv=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cv[i]=Math.tanh(2.2*x)}ws.curve=cv;
    const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=600;lp.Q.value=1.1;const f1=c.createBiquadFilter();f1.type="peaking";f1.frequency.value=980;f1.Q.value=1.3;f1.gain.value=7;
    const f2=c.createBiquadFilter();f2.type="peaking";f2.frequency.value=2500;f2.Q.value=2;f2.gain.value=5;const hp=c.createBiquadFilter();hp.type="highpass";hp.frequency.value=200;
    const g=c.createGain();g.gain.value=0;const out=dest||salida(G,{send:.5});os.connect(ws);ws.connect(lp);lp.connect(f1);f1.connect(f2);f2.connect(hp);hp.connect(g);g.connect(out);
    const ns=c.createBufferSource();ns.buffer=G.ruido;ns.loop=true;const nb=c.createBiquadFilter();nb.type="bandpass";nb.frequency.value=1700;nb.Q.value=.7;const ng=c.createGain();ng.gain.value=0;ns.connect(nb);nb.connect(ng);ng.connect(out);
    os.start();vib.start();ns.start();
    const set=(a,f,t,tau)=>{g.gain.setTargetAtTime(.3*a,t,tau);lp.frequency.setTargetAtTime(450+a*a*5200,t,tau);ng.gain.setTargetAtTime(a>0?.02*a+.004:0,t,tau);if(f)os.frequency.setTargetAtTime(f,t,Math.max(.012,tau*.5))};
    return {set,os,stop(){const t=c.currentTime;g.gain.setTargetAtTime(0,t,.05);ng.gain.setTargetAtTime(0,t,.05);[os,vib,ns].forEach(o=>{try{o.stop(t+.6)}catch(e){}});setTimeout(()=>{try{out.disconnect()}catch(e){}},900)},
      cancel(t){[g.gain,lp.frequency,ng.gain,os.frequency].forEach(p=>{try{p.cancelScheduledValues(t)}catch(e){}})}}}
  // un soplo: ataque con «scoop» (afinación sube), cuerpo con jitter, salto opcional a la nota alta al final
  function soplo(v,t,dur,salto,amp){const A=amp||1;v.set(0,LOW*.9,t,.01);v.set(A,LOW*.94,t+.005,.045);v.set(A,LOW,t+.06,.05);
    for(let u=.25;u<dur-(salto||0);u+=.22)v.set(A*(.92+Math.random()*.12),LOW*Math.pow(2,(Math.random()-.5)*16/1200),t+u,.12);
    if(salto){v.set(A*1.08,HIGH,t+dur-salto,.03);v.set(A*1.04,HIGH*Math.pow(2,8/1200),t+dur-salto*.4,.15)}v.set(0,null,t+dur,.045)}
  const TOQUES={tekia:{n:"Tekiá",f:(v,t)=>{soplo(v,t,3.1,.5);return 3.4}},
    shevarim:{n:"Shevarim",f:(v,t)=>{for(let i=0;i<3;i++)soplo(v,t+i*1.05,.85,.38);return 3.3}},
    terua:{n:"Teruá",f:(v,t)=>{for(let i=0;i<9;i++){const s=t+i*.19;v.set(0,LOW*.95,s,.005);v.set(1,LOW*(i%2?1.02:1),s+.004,.025);v.set(0,null,s+.12,.02)}return 2}},
    guedola:{n:"Tekiá guedolá",f:(v,t)=>{soplo(v,t,8.5,1.3);return 8.8}}};
  SHOFAR.voz=vozShofar;SHOFAR.toques=TOQUES;
  def("shofar",{ancla:(W,H)=>{const g=geo(W,H);return {x:g.cx,y:g.cy,r:g.bw/2}},n:"Shofar",d:"Cuerno de carnero: el llamado de Elul.",acc:"#d8b27a",geo,
    nota:"Tocarlo aquí no cumple el precepto de Rosh Hashaná; es un gesto para Elul y para tu intención.",
    hint:"Sopla al micrófono, o mantén presionado el shofar. Abajo están los toques tradicionales.",
    arte(x,W,H){cuerno(x,geo(W,H),0)},
    opts(){const m=MIC.estado==="activo";return Object.entries(TOQUES).map(([k,v])=>`<button class="chip" data-o="${k}">${v.n}</button>`).join("")+`<button class="chip${m?" on":""}" data-o="mic">🎙️ ${m?"Micrófono activo":"Soplar al micrófono"}</button>`},
    async opt(k){const G=motor();if(TOQUES[k]){const t=G.ctx.currentTime+.05,L=smp("shofar",k);if(L){const m=smpPlay(G,salida(G,{send:.5}),t,L[0],{});voz(G,m,"shofar",2);S.hasta=V.t+(m.fin-t);return}const v=this.v();v.cancel(t);S.hasta=V.t+TOQUES[k].f(v,t)+.2;S.toque=k;return}
      if(k==="mic"){if(MIC.estado==="activo")micSoltar();else{const ok=await micPedir();estado(ok?"Sopla suave y parejo, como si susurraras una nota larga.":"El micrófono no está disponible aquí: mantén presionado el shofar para soplar.")}vistaOpts()}},
    v(){if(!S.voz)S.voz=vozShofar(motor());return S.voz},
    init(){S={voz:null,hold:null,hasta:0,a:0}},
    down(V,p){if(!smp("shofar","sustain_loops"))this.v();S.hold={t:V.t};S.hasta=0},
    up(){if(S.hold){S.hold=null;const t=motor().ctx.currentTime;if(S.lz)S.lz.g.gain.setTargetAtTime(0,t,.06);else{const v=this.v();v.set(0,null,t,.05)}}},
    frame(V,x){let a=0;const G=motor(),now=G.ctx.currentTime,L=smp("shofar","sustain_loops");
      const sopla=(amp,alto,tau)=>{if(L){if(!S.lz)S.lz=smpLazo(G,salida(G,{send:.5}),L[0],1);S.lz.g.gain.setTargetAtTime(amp*1.1*(S.lz.k||1),now,tau);S.lz.s.playbackRate.setTargetAtTime(alto?1.5:1,now,.04)}else{const vv=this.v();vv.set(amp,(alto?HIGH:LOW)*Math.pow(2,(Math.random()-.5)*10/1200),now,tau)}};
      if(S.hold){const k=V.t-S.hold.t;a=Math.min(1,k/.25);sopla(a,k>2.6,.06)}
      else if(MIC.estado==="activo"&&V.t>S.hasta){const r=micRMS();a=clamp((r-.012)*10,0,1.15);if(S.lz||S.voz||a>0)sopla(a<.05?0:a,a>.9,.04)}
      else if(V.t<S.hasta)a=.9;
      S.a=lerp(S.a,a,.15);const g=geo(V.W,V.H),im=imgDe("shofar");let e,ang;
      if(im){const M=IMAGENES.shofar,A=M.a,T=this.ancla(V.W,V.H),k=T.r/(A[2]*im.naturalWidth),x0=T.x-A[0]*im.naturalWidth*k,y0=T.y-A[1]*im.naturalWidth*k,B=M.boca||[.86,.1,.07];
        e={x:x0+B[0]*im.naturalWidth*k,y:y0+B[1]*im.naturalHeight*k,w:B[2]*im.naturalWidth*k};ang=M.ang==null?-.35:M.ang;
        if(S.a>.02){x.save();x.globalCompositeOperation="lighter";x.fillStyle=rg(x,e.x,e.y,0,e.w*3,[[0,`rgba(255,220,150,${.45*S.a})`],[1,"rgba(0,0,0,0)"]]);x.beginPath();x.arc(e.x,e.y,e.w*3,0,TAU);x.fill();x.restore()}}
      else({e,ang}=cuerno(x,g,S.a));
      if(S.a>.05){x.save();x.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const k=((V.t*.9+i/4)%1);x.strokeStyle=`rgba(255,220,160,${.35*S.a*(1-k)})`;x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.w*(1+k*5),ang-.7,ang+.7);x.stroke()}x.restore();if(Math.random()<.2)haptic(4)}},
    off(){if(S.voz){S.voz.stop();S.voz=null}if(S.lz){try{S.lz.g.gain.setTargetAtTime(0,S.lz.g.context.currentTime,.05);S.lz.s.stop(S.lz.g.context.currentTime+.5)}catch(e){}S.lz=null}micSoltar()}});
})();

// chip y permiso de movimiento (iOS lo pide desde un toque; dentro de un iframe puede estar bloqueado → seguimos con el dedo)
function movChip(){if(!movSoportado())return "";const st=MOV.estado;
  if(st==="activo")return `<button class="chip on" data-o="mov" disabled>📱 Movimiento activo</button>`;
  if(st==="bloqueado"||st==="denegado"||st==="sinDatos")return `<button class="chip" data-o="mov" title="Sin sensores: usa el dedo">✋ Usando el dedo</button>`;
  return `<button class="chip" data-o="mov">📱 Permitir movimiento</button>`}
async function movBoton(){const ok=await movPedir();estado(ok?"Mueve el teléfono despacio…":"El movimiento no está disponible aquí; sigue con el dedo, suena igual.");setTimeout(vistaOpts,1700);vistaOpts()}
function estado(t){const e=$("#ssSt");if(!e)return;e.textContent=t;if(t){const h=$("#ssPH");if(h)h.style.opacity=0}clearTimeout(estado._t);estado._t=setTimeout(()=>{e.textContent=""},5000)}
/* ===== VISTA DE JUEGO (pantalla completa) ===== */

const hd=new Map()
function fotoHD(id){
 if(!hd.has(id)){
 const im=new Image();hd.set(id,im)
 im.onload=()=>{miniaturas();if(V.on===id)vistaTam()}
 im.src=new URL('assets/santuario-hd/'+id+'.png',location.href)
 }
 const im=hd.get(id);return im.complete&&im.naturalWidth?im:null
}
function caja(W,H){
 const s=Math.min(W*.96,H*.72)
 return {s,x:(W-s)/2,y:(H-s)/2}
}
function activa(id){return false}
function escenaHD(x,I,im){
 const {W,H}=V,{s,x:left,y:top}=caja(W,H)
 x.save();x.beginPath();x.rect(0,0,0,0);x.clip()
 try{I.frame?.(V,x)}finally{x.restore()}
 x.fillStyle="#09090c";x.fillRect(0,0,W,H)
 x.save();x.translate(W/2,H/2)
 if(V.on==="lluvia"){x.rotate((V.phiHD||0)+Math.PI/4);x.scale(.76,.76)}
 if(V.on==="tingsha"){
 const off=(1-(V.sepHD??1))*.027*s
 for(let j=0;j<2;j++)x.drawImage(im,j*im.width/2,0,im.width/2,im.height,(j-1)*s/2+(1-2*j)*off,-s/2,s/2,s)
 }else x.drawImage(im,-s/2,-s/2,s,s)
 x.restore()
 for(const p of V.ptr.values()){x.beginPath();x.arc(p.x,p.y,17,0,2*Math.PI);x.strokeStyle="#fff4bd";x.lineWidth=2;x.stroke()}
}
const V={on:null,cv:null,x:null,W:0,H:0,dpr:1,t:0,dt:0,lvl:0,rings:[],parts:[],motas:[],bg:null,raf:0,ptr:new Map()};
function vistaTam(){const el=$("#ssPlay");if(!el)return;const W=V.cv.clientWidth||el.clientWidth||innerWidth,H=V.cv.clientHeight||el.clientHeight||innerHeight,d=Math.min(2,devicePixelRatio||1);
  V.W=W;V.H=H;V.dpr=d;V.cv.width=Math.round(W*d);V.cv.height=Math.round(H*d);const I=INST[V.on];if(!I)return;
  V.bg=document.createElement("canvas");V.bg.width=V.cv.width;V.bg.height=V.cv.height;const b=V.bg.getContext("2d");b.setTransform(d,0,0,d,0,0);fondo(b,W,H,I.acc,"#b9a7f0");const im=imgDe(V.on);if(im&&I.ancla){fotoDibuja(b,im,IMAGENES[V.on],I.ancla(W,H));if(I.sobre)I.sobre(b,W,H,{})}else if(I.arte)I.arte(b,W,H,{});if(I.tam)I.tam(V);
  V.motas=Array.from({length:26},()=>({x:Math.random()*W,y:Math.random()*H,v:4+Math.random()*10,s:.5+Math.random()*1.3,a:.15+Math.random()*.3,f:.5+Math.random()*2,p:Math.random()*6}))}
function vistaLoop(ts){if(!V.on)return;V.raf=requestAnimationFrame(vistaLoop);const t=ts/1000;V.dt=V.t?Math.min(.05,t-V.t):.016;V.t=t;V.lvl=lerp(V.lvl,nivel(),.25);
  const x=V.x,I=INST[V.on];x.setTransform(V.dpr,0,0,V.dpr,0,0);x.drawImage(V.bg,0,0,V.W,V.H);motas(V,x);try{I.frame&&I.frame(V,x)}catch(e){console.warn(e)}anillos(V,x)}
const instrumentosDirigidos=new Set(["handpan","gong","cuarzo","campanas","kalimba","lluvia","oceano"]);
let sensorPose;
function orientarSensor(x,y,vertical) {
  const tiempo=performance.now();
  if(sensorPose?.id===V.on&&(tiempo-sensorPose.t<85||Math.hypot(x-sensorPose.x,y-sensorPose.y)<.075))return;
  sensorPose={id:V.on,t:tiempo,x,y};
  const magnitud=Math.min(1,Math.hypot(x,y));
  const rumbo=magnitud>.1?Math.atan2(-y,x):null;
  window.WellnessEspejo.orientarInstrumento({az:65*x,el:(vertical?-55:-28)*y,r:vertical?1.5:.95+.7*magnitud,rumbo});
}
function gestoToque(p,anterior){
  const disco=["handpan","gong","cuarzo","oceano"].includes(V.on);
  const g=INST[V.on].geo?.(V.W,V.H)||{};
  const radio=g.R||g.w/2||V.W*.4;
  const x=clamp((p.x-(g.cx??V.W/2))/radio,-1,1);
  const y=clamp(((g.cy??V.H/2)-p.y)/(disco?radio:V.H*.42),-1,1);
  const dx=anterior?p.x-anterior.x:0,dy=anterior?anterior.y-p.y:0;
  if(anterior && Math.hypot(dx,dy)<1)return;
  const vertical=V.on==="lluvia";
  const rumbo=anterior?Math.atan2(dy,dx):vertical?(y>=0?Math.PI/2:-Math.PI/2):disco?null:x<0?Math.PI:0;
  return {az:disco?Math.atan2(x,y)*180/Math.PI:x*90,
    el:vertical?y*60:0,r:disco ? .45+Math.min(1,Math.hypot(x,y))*1.8 : 1.5,rumbo};
}
function orientarToque(p,anterior){
  if(!instrumentosDirigidos.has(V.on))return;
  sensorPose=null;
  const gesto=gestoToque(p,anterior);
  if(gesto)window.WellnessEspejo.orientarInstrumento(gesto);
}
function ptr(e){const r=V.cv.getBoundingClientRect();return {id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,p:e.pressure}}
function vistaAbrir(id){const I=INST[id];if(!I)return;if(V.on)vistaCerrar(true);motor();smpCargar(id);imgCargar(id);V.on=id;sensorPose=null;const P=$("#ssPlay");P.dataset.instrumento=id;P.classList.add("on");P.style.setProperty("--acc",I.acc);
  $("#ssPN").textContent=I.n;$("#ssPH").textContent=I.hint;$("#ssPH").style.opacity=1;clearTimeout(estado._t);$("#ssSt").textContent="";clearTimeout(V.ht);V.ht=setTimeout(()=>{$("#ssPH").style.opacity=.0},9000);
  V.rings=[];V.parts=[];V.t=0;I.init(V);vistaOpts();vistaTam();cancelAnimationFrame(V.raf);V.raf=requestAnimationFrame(vistaLoop);try{ssPausarMusica()}catch(e){}}
function controlesAlma(){
 const barra=$("#ssHerramientas");if(barra)return;
 const nav=document.createElement("div");nav.id="ssHerramientas";nav.style.cssText="position:absolute;top:76px;right:16px;z-index:15;display:flex;gap:8px";
 const full=document.createElement("button");full.className="chip";full.textContent="Pantalla completa";
 full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $("#ssPlay").requestFullscreen();vistaTam()}catch(e){console.warn("Pantalla completa",e);window.santuarioFullscreenError=e.message;estado("No se pudo ampliar la pantalla: "+e.message)}};
 const music=document.createElement("button");music.className="chip";music.id="ssMusica";music.textContent="Música de fondo";
 music.onclick=async()=>{
 if(typeof cancionesAlma==="undefined")await new Promise((ok,fail)=>{const sc=document.createElement("script");sc.src=new URL("catalogo-alma.js",location.href);sc.onload=ok;sc.onerror=fail;document.head.append(sc)});
 const dialog=document.createElement("dialog");dialog.style.cssText="background:#151b24;color:#edf2ee;border:1px solid #b8a580;border-radius:18px;max-width:90vw;padding:24px";
 const title=document.createElement("h3");title.textContent="Música de fondo · banco Alma";
 const sel=document.createElement("select");sel.style.cssText="padding:14px;max-width:100%;font:inherit";sel.append(new Option("Sin música",""));
 cancionesAlma.forEach(c=>sel.append(new Option(c.nombre,c.id)));sel.value=window.MusicaAlma?.pista()||"";
 const aviso=document.createElement("p");aviso.textContent="Canción completa con recorrido 8D lento. El instrumento conserva su gesto original.";
 sel.onchange=async()=>{sel.disabled=true;try{await MusicaAlma.elegir(cancionesAlma.find(c=>c.id===sel.value)||null);music.classList.toggle("on",MusicaAlma.activa());aviso.textContent=MusicaAlma.activa()?"Música sonando":"Música detenida"}catch(e){aviso.textContent=e.message}finally{sel.disabled=false}};
 const close=document.createElement("button");close.className="chip";close.textContent="Listo";close.onclick=()=>dialog.close();dialog.append(title,sel,aviso,close);$("#ssPlay").append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
 };
 nav.append(music,full);$("#ssPlay").append(nav);
}
function vistaOpts(){controlesAlma();const I=INST[V.on],o=$("#ssPO");if(!I||!o)return;o.innerHTML=(I.opts?I.opts():"")+`<button class="chip" data-o="__silencio">◌ Silencio</button>`;
  o.querySelectorAll("[data-o]").forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.o;if(k==="__silencio"){silencio(E.G,.4);I.off&&I.off();I.init(V);return}I.opt&&I.opt(k,b);vistaOpts()});
  const n=$("#ssPNote");if(n){n.innerHTML=I.nota||"";n.hidden=!I.nota;requestAnimationFrame(()=>{n.style.bottom=(o.offsetHeight+10)+"px"})}}
function vistaCerrar(silente){if(instrumentosDirigidos.has(V.on))window.WellnessEspejo.orientarInstrumento(null);const I=INST[V.on];if(I&&I.off)try{I.off()}catch(e){}silencio(E.G,.6);micSoltar();V.on=null;cancelAnimationFrame(V.raf);V.ptr.clear();const P=$("#ssPlay");if(P)P.classList.remove("on")}

/* ===== SECCIONES ===== */
const CSS=`
#santuario,#sonido{--acc:#e3c27a}
#santuario .ss-aura,#sonido .ss-aura{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(70% 50% at 50% -5%,rgba(227,194,122,.16),transparent 70%),radial-gradient(60% 45% at 90% 100%,rgba(185,167,240,.16),transparent 70%),radial-gradient(50% 40% at 0% 60%,rgba(125,107,196,.12),transparent 70%)}
#sonido .ss-aura{background:radial-gradient(80% 55% at 50% 30%,rgba(110,90,210,.22),transparent 70%),radial-gradient(60% 40% at 50% 110%,rgba(227,194,122,.12),transparent 70%)}
.ss-intro{color:#cfc6e6;font-size:14.5px;line-height:1.55;margin:10px 0 14px;max-width:640px}
.ss-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:6px}
@media(min-width:720px){.ss-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}
.ss-card{position:relative;border-radius:20px;border:1px solid rgba(227,194,122,.16);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.012));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);padding:8px 8px 12px;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:transform .35s,border-color .35s,box-shadow .35s;overflow:hidden}
.ss-card:hover,.ss-card:focus-visible{border-color:rgba(227,194,122,.6);box-shadow:0 14px 36px -14px rgba(227,194,122,.45);transform:translateY(-2px);outline:none}
.ss-card canvas{width:100%;aspect-ratio:1/1;display:block;border-radius:14px;background:#07060f}
.ss-card b{display:block;font-family:IAHDisplay,serif;font-size:20px;font-weight:600;color:#fff;margin:7px 4px 0;line-height:1.1}
.ss-card small{display:block;color:#a59fbd;font-size:12.5px;line-height:1.35;margin:3px 4px 0}
.ss-link{display:flex;align-items:center;gap:14px;margin:18px 0 6px;padding:14px 16px;border-radius:18px;border:1px solid rgba(185,167,240,.28);background:linear-gradient(120deg,rgba(60,45,120,.4),rgba(14,11,31,.5));cursor:pointer;color:inherit;font:inherit;text-align:left;width:100%}
.ss-link b{font-family:IAHDisplay,serif;font-size:21px;font-weight:600;color:#fff;display:block}.ss-link span{font-size:13px;color:#cfc6e6}
.ss-link i{font-style:normal;font-size:26px;flex:none;width:46px;height:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(227,194,122,.25),rgba(227,194,122,0) 70%)}
.ss-play{position:fixed;inset:0;z-index:30;background:#05040b;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
.ss-play.on{display:block}
@media(max-width:800px),(pointer:coarse) and (max-height:600px){
 #ssPlay.on[data-instrumento="handpan"]{display:grid;grid-template-areas:"titulo" "ayuda" "estado" "campo" "nota" "opciones" "acciones";grid-template-rows:auto auto auto minmax(0,1fr) auto auto auto;padding:4px 8px max(4px,env(safe-area-inset-bottom));box-sizing:border-box;gap:3px}
 #ssPlay[data-instrumento="handpan"]>:is(.ss-pt,.ss-hint,.ss-st,.ss-note,.ss-opts,#ssHerramientas){position:static!important;padding:2px 4px;margin:0;justify-content:center;line-height:1.2}
 #ssPlay[data-instrumento="handpan"] .ss-pt{grid-area:titulo}#ssPlay[data-instrumento="handpan"] .ss-hint{grid-area:ayuda;font-size:15px}#ssPlay[data-instrumento="handpan"] .ss-st{grid-area:estado}#ssPlay[data-instrumento="handpan"] .ss-note{grid-area:nota}#ssPlay[data-instrumento="handpan"] .ss-opts{grid-area:opciones}
 #ssPlay[data-instrumento="handpan"] #ssHerramientas{grid-area:acciones;flex-wrap:wrap;gap:4px!important}
 #ssPlay[data-instrumento="handpan"] #ssCv{position:static;grid-area:campo;width:100%;height:100%;min-height:0;min-width:0}
}
.ss-play canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ss-pt{position:absolute;left:0;right:0;top:0;padding:calc(12px + env(safe-area-inset-top)) 14px 0;display:flex;align-items:center;gap:10px;z-index:2;pointer-events:none}
.ss-pt>*{pointer-events:auto}
.ss-pt h4{flex:1;font-family:IAHDisplay,serif;font-weight:600;font-size:25px;color:#fff;text-shadow:0 0 22px var(--acc);margin:0;pointer-events:none}
.ss-rb{width:40px;height:40px;border-radius:50%;border:1px solid rgba(227,194,122,.35);background:rgba(14,11,31,.45);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#e3c27a;font-size:17px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}
.ss-hint{position:absolute;left:0;right:0;top:calc(64px + env(safe-area-inset-top));text-align:center;font-family:IAHDisplay,serif;font-style:italic;font-size:19px;line-height:1.3;color:rgba(255,255,255,.86);text-shadow:0 2px 14px #000;transition:opacity 1.6s;pointer-events:none;padding:0 28px;z-index:2}
.ss-opts{position:absolute;left:0;right:0;bottom:0;padding:0 12px calc(14px + env(safe-area-inset-bottom));display:flex;gap:7px;justify-content:center;flex-wrap:wrap;z-index:2}
.ss-opts .chip{background:rgba(14,11,31,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);min-height:34px}
.ss-note{position:absolute;left:14px;right:14px;bottom:calc(64px + env(safe-area-inset-bottom));text-align:center;font-size:12.5px;line-height:1.4;color:#cfc6e6;z-index:2;pointer-events:none;text-shadow:0 1px 8px #000}
.ss-cred{margin:16px 2px 0;color:#a59fbd;font-size:12px;line-height:1.5}.ss-cred summary{cursor:pointer;color:#cfc6e6;min-height:34px;display:flex;align-items:center}.ss-cred div p{margin:2px 0}
.ss-st{position:absolute;left:0;right:0;top:calc(96px + env(safe-area-inset-top));text-align:center;font-size:12.5px;color:#e3c27a;z-index:2;pointer-events:none;opacity:.85}
`;
function seccionesCrear(){if($("#santuario"))return;const st=document.createElement("style");st.id="ssCSS";st.textContent=CSS;document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend",`
<section class="agenda" id="santuario" aria-label="${SS_NOMBRE}"><div class="ss-aura"></div>
 <div class="ag-wrap">
  <div class="ag-top"><h3>${SS_NOMBRE}</h3><button class="iconbtn" id="ssClose" aria-label="Cerrar">✕</button></div>
  <div class="ag-sub">${SS_SUB}</div>
  <p class="ss-intro">Instrumentos que suenan como los reales: tócalos con los dedos, inclina el teléfono, sopla. Sube el volumen con suavidad; con audífonos se sienten aún más cerca.</p>
  <div class="ss-grid" id="ssGrid"></div>
  <details class="ss-cred"><summary>Créditos de sonidos e imágenes</summary><div id="ssCred"></div></details>
  <button class="ss-link" id="ssToSH"><i>🎧</i><div><b>Probar un baño de sonido</b><span>${SH_NOMBRE}: cuencos, gong y campanas girando a tu alrededor, con audífonos.</span></div></button>
 </div>
 <div class="ss-play" id="ssPlay"><canvas id="ssCv"></canvas>
  <div class="ss-pt"><button class="ss-rb" id="ssBack" aria-label="Volver a los instrumentos">‹</button><h4 id="ssPN"></h4></div>
  <div class="ss-hint" id="ssPH"></div><div class="ss-st" id="ssSt"></div>
  <div class="ss-note" id="ssPNote" hidden></div>
  <div class="ss-opts" id="ssPO"></div>
 </div>
</section>
<section class="agenda" id="sonido" aria-label="${SH_NOMBRE}"><div class="ss-aura"></div>
 <div class="ag-wrap" id="shWrap">
  <div class="ag-top"><h3>${SH_NOMBRE}</h3><button class="iconbtn" id="shClose" aria-label="Cerrar">✕</button></div>
  <div class="ag-sub">${SH_SUB}</div>
  <div id="shBody"></div>
  <button class="ss-link" id="shToSS"><i>🔔</i><div><b>Ir al ${SS_NOMBRE}</b><span>${SS_SUB}: cuencos, gong, handpan, palo de lluvia, shofar…</span></div></button>
 </div>
</section>`);
  try{$("#ssCred").innerHTML="<p>Grabaciones y fotos reales con licencias libres; IAH las recortó y ajustó.</p>"+CREDITOS.map(c=>`<p>${esc(c)}</p>`).join("")}catch(e){}
  const g=$("#ssGrid");g.innerHTML=ORDEN.map(id=>`<button style="background:transparent!important;border-color:transparent!important;box-shadow:none!important" class="ss-card" data-ss="${id}"><canvas width="10" height="10"></canvas><b>${INST[id].n}</b><small>${INST[id].d}</small></button>`).join("");
  g.querySelectorAll("[data-ss]").forEach(b=>b.onclick=()=>vistaAbrir(b.dataset.ss));
  V.cv=$("#ssCv");V.x=V.cv.getContext("2d");
  const cv=V.cv;new ResizeObserver(()=>{if(V.on)vistaTam()}).observe(cv);cv.addEventListener("pointerdown",e=>{e.preventDefault();motor();try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=ptr(e);if(V.on!=="handpan")orientarToque(p,null);V.ptr.set(e.pointerId,p);$("#ssPH").style.opacity=0;const I=INST[V.on];I&&I.down&&I.down(V,p)});
  cv.addEventListener("pointermove",e=>{if(!V.ptr.has(e.pointerId))return;e.preventDefault();const p=ptr(e);if(V.on!=="handpan")orientarToque(p,V.ptr.get(e.pointerId));V.ptr.set(e.pointerId,p);const I=INST[V.on];I&&I.move&&I.move(V,p)});
  const fin=e=>{if(!V.ptr.has(e.pointerId))return;const p=ptr(e);V.ptr.delete(e.pointerId);const I=INST[V.on];I&&I.up&&I.up(V,p)};
  cv.addEventListener("pointerup",fin);cv.addEventListener("pointercancel",fin);cv.addEventListener("contextmenu",e=>e.preventDefault());
  $("#ssBack").onclick=()=>vistaCerrar();$("#ssClose").onclick=()=>ssCerrar();$("#shClose").onclick=()=>shCerrar();
  $("#ssToSH").onclick=()=>{ssCerrar();parent.postMessage({tipo:"wellness-abrir-healing"},"*")};$("#shToSS").onclick=()=>{shCerrar(true);ssAbrir()};
  addEventListener("resize",()=>{if(V.on)vistaTam();if(typeof BANO!=="undefined"&&BANO.cv)banoTam()});
  // si alguien cierra la sección desde fuera (recorrido, otra sección), todo se apaga
  const mo=new MutationObserver(()=>{if(!$("#santuario").classList.contains("open")&&SEC.ss){SEC.ss=false;vistaCerrar();ssRestaurar()}if(!$("#sonido").classList.contains("open")&&SEC.sh){SEC.sh=false;try{banoTerminar(true)}catch(e){}ssRestaurar()}});
  mo.observe($("#santuario"),{attributes:true,attributeFilter:["class"]});mo.observe($("#sonido"),{attributes:true,attributeFilter:["class"]});
  movAviso=()=>{const s=$("#ssSt");if(!s)return;const I=INST[V.on];if(I&&I.sensor)vistaOpts()}}
function miniaturas(){document.querySelectorAll("#ssGrid canvas").forEach(cv=>{const id=cv.parentNode.dataset.ss,I=INST[id];const w=cv.clientWidth||160,d=Math.min(2,devicePixelRatio||1);
  if(cv._w===w)return;cv._w=w;cv.width=Math.round(w*d);cv.height=Math.round(w*d);const x=cv.getContext("2d");x.setTransform(d,0,0,d,0,0);cv.style.setProperty("background","transparent","important");try{const im=imgDe(id);if(im&&I.ancla){fotoDibuja(x,im,IMAGENES[id],I.ancla(w,w));if(I.sobre)I.sobre(x,w,w,{thumb:true})}else I.arte(x,w,w,{thumb:true})}catch(e){console.warn(e)}})}
const SEC={ss:false,sh:false,mus:null,cap:null};
function ssPausarMusica(){if(window.MusicaAlma?.activa())return;try{if(MUS.a&&!MUS.a.paused){MUS.a.pause();SEC.mus=MUS.a;try{musUI()}catch(e){}}}catch(e){}
  try{if(cmaster&&SEC.cap==null){SEC.cap=cmaster.gain.value;cmaster.gain.setTargetAtTime(SEC.cap*.12,cctx.currentTime,.4)}}catch(e){}}
function ssRestaurar(){if(SEC.ss||SEC.sh)return;try{if(SEC.mus&&MUS.a===SEC.mus){const p=SEC.mus.play();if(p&&p.catch)p.catch(()=>{});try{musUI()}catch(e){}}}catch(e){}SEC.mus=null;
  try{if(cmaster&&SEC.cap!=null){cmaster.gain.setTargetAtTime(SEC.cap,cctx.currentTime,.6)}}catch(e){}SEC.cap=null}
function ssAbrir(id,ck){seccionesCrear();Object.keys(IMAGENES).forEach(imgCargar);document.querySelectorAll("#panel.open").forEach(e=>e.classList.remove("open"));$("#santuario").classList.add("open");SEC.ss=true;ssPausarMusica();movAuto();requestAnimationFrame(miniaturas);if(id&&INST[id]){if(id==="cuarzo"&&ck)try{INST.cuarzo.sel(ck-1)}catch(e){}vistaAbrir(id)}}
function ssCerrar(){vistaCerrar();$("#santuario").classList.remove("open");SEC.ss=false;ssRestaurar()}
function shAbrir(o){seccionesCrear();setTimeout(()=>{try{smpTodo()}catch(e){}},800);document.querySelectorAll("#panel.open").forEach(e=>e.classList.remove("open"));$("#sonido").classList.add("open");SEC.sh=true;ssPausarMusica();try{banoIntro(o||{})}catch(e){console.warn(e)}}
function shCerrar(){try{banoTerminar(true)}catch(e){}$("#sonido").classList.remove("open");SEC.sh=false;ssRestaurar()}

return {abrir:ssAbrir,cerrar:ssCerrar,nivel,grabable:()=>captura(motor()).salida,actual:()=>INST[V.on]?.n,
 muestras:()=>ORDEN.map(id=>{const m=SMETA[id],x=(m.notes||m.strikes||Object.values(m)[0])[0];return {id,nombre:INST[id].n,url:new URL(x.u,document.baseURI).href,foto:new URL(IMAGENES[id]?.u||"",document.baseURI).href}}),instrumentos:()=>ORDEN.map(id=>({id,nombre:INST[id].n})),errores:()=>SMP.err.slice()};})();
window.SantuarioOriginal=SHX;
window.addEventListener("pagehide",()=>SHX.cerrar());})();
