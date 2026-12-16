const fs=require('fs'),path=require('path');
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
(async()=>{
 const base=path.join(process.env.LOCALAPPDATA,'ORBITAL/wellness/versiones/beta-20261208-biblioteca');
 const src=fs.readFileSync(process.argv[2],'utf8').replace('return {abrir:ssAbrir','window.qaGong={motor,INST,V,smpCargar,SMP};return {abrir:ssAbrir');
 const b=await chromium.launch({channel:'msedge',args:['--mute-audio']});
 try{for(const samples of [false,true]){
 const p=await b.newPage();await p.route('http://qa.test/**',r=>{const n=decodeURIComponent(new URL(r.request().url()).pathname);return n==='/'?r.fulfill({body:'<html><body></body></html>',contentType:'text/html'}):r.fulfill({path:path.join(base,'prototipos/wellness_facil/assets/iah-extra',n)})});
 await p.goto('http://qa.test/');await p.addScriptTag({path:path.join(base,'prototipos/wellness_facil/assets/iah-extra/wellness-espejo.js')});await p.addScriptTag({content:src});
 const result=await p.evaluate(async samples=>{
 const sr=48000,c=new OfflineAudioContext(2,sr*5,sr),merger=c.createChannelMerger(2);
 merger.connect(c.destination);const sink=c.createGain();sink.connect(merger,0,0);
 window.WellnessEspejo={contexto:()=>c,destino:()=>sink};const {motor,INST,V,smpCargar,SMP}=qaGong;
 let seed=252;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const G=motor();G.bus.connect(merger,0,1);
 if(samples){await smpCargar('gong');if(!Object.values(SMP.b).some(Boolean))throw Error('Sin muestras');}
 Object.assign(V,{W:800,H:600,on:'gong',t:0,rings:[]});INST.gong.init();
 let oscs=0;const osc=c.createOscillator.bind(c);c.createOscillator=()=>{oscs++;return osc()};
 let err;const waits=Array.from({length:80},(_,i)=>c.suspend(.05+i*.022).then(()=>{try{V.t=c.currentTime;const g=INST.gong.geo(800,600);INST.gong.down(V,{x:g.cx,y:g.cy})}catch(e){err=e.message}return c.resume()}));
 const buf=await c.startRendering();await Promise.all(waits);if(err)throw Error(err);
 const stats=[0,1].map(ch=>{const a=buf.getChannelData(ch);let peak=0,clip=0;for(const v of a){if(!Number.isFinite(v))throw Error('NaN');peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=1)clip++}if(!peak)throw Error('Silencio');return [+(20*Math.log10(peak)).toFixed(2),clip]});return {samples,oscs,master:stats[0],dry:stats[1]}
 },samples);console.log(result);await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
