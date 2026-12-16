const {chromium}=require('playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
async function main(){
 const root=path.join(process.env.RUNNER_TEMP,'orbital-desktop','wellness-diseno-producto');
 const profile=fs.mkdtempSync(path.join(process.env.RUNNER_TEMP,'wellness-profile-'));
 const app=spawn(path.join(root,'desktop','Orbital Wellness.exe'),[],{cwd:root,env:{...process.env,WEBVIEW2_USER_DATA_FOLDER:profile,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=0 --autoplay-policy=no-user-gesture-required'}});
 let browser;
 try{
   const file=path.join(profile,'EBWebView','DevToolsActivePort');
   for(let i=0;i<240&&!fs.existsSync(file);i++)await new Promise(ok=>setTimeout(ok,250));
   assert(fs.existsSync(file),'Desktop WebView did not start');
   browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(file,'utf8').split(/\r?\n/)[0]);
   const page=browser.contexts()[0].pages()[0];
   await page.locator('[data-abrir="healing"]').click();
   await page.locator('#musica8dBoton').click();
   await page.locator('[data-elegir-cancion="High Valley Stream (versión 2)"]').click();
   await page.waitForFunction(()=>document.querySelectorAll('#dial [data-pista-mesa]').length===11);
   await page.locator('#play').click();
   await page.waitForFunction(()=>document.querySelector('#playState')?.textContent==='Escuchando');
   await page.locator('#play').click();
   await page.locator('#volverInicio').click();
   await page.locator('[data-abrir="instrumentos"]').click();
   const instrument=page.frameLocator('iframe[src*="practica-instrumentos"]');
   await instrument.locator('#ssGrid [data-ss]').first().click();
   await instrument.getByRole('button',{name:'Grabar instrumento',exact:true}).click();
   const stop=instrument.getByRole('button',{name:'Detener y guardar'});
   await stop.waitFor(); await instrument.locator('#ssCv').click();
   await new Promise(ok=>setTimeout(ok,1900));await stop.click();
   await instrument.getByRole('button',{name:'Grabar otra toma'}).waitFor();
   const metrics=await instrument.locator('body').evaluate(async()=>{
     const db=await new Promise((ok,no)=>{const q=indexedDB.open('orbital-instrumentos');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
     const rows=await new Promise((ok,no)=>{const q=db.transaction('tomas').objectStore('tomas').getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
     const buf=await new OfflineAudioContext(2,1,48000).decodeAudioData(await rows[0].blob.arrayBuffer());
     return [buf.duration,buf.getChannelData(0).some(v=>Math.abs(v)>.001)];
   });
   assert(metrics[0]>1&&metrics[1],'Expected an audible recorded take');
   console.log('Verified desktop startup, High Valley playback and saved instrument take',metrics);
 }finally{await browser?.close();app.kill()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
