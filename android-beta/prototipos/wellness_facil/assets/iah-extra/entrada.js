'use strict';
const route=location.hash.slice(1);
const allowed=new Set(['musica','chakras','movimiento','posturas','mesa','cielo','tarot','constelacion','mantras','agenda','respiracion']);
function script(src){return new Promise((ok,fail)=>{const x=document.createElement('script');x.src=src;x.onload=ok;x.onerror=fail;document.body.append(x)})}
function message(text){let p=document.querySelector('#iahNotice');if(!p){p=document.createElement('p');p.id='iahNotice';p.style.cssText='position:fixed;inset:auto 1em 3em;z-index:99999;background:#12272c;padding:12px;color:white';document.body.append(p)}p.textContent=text}
function respMenu(patterns,play){const menu=document.createElement('main');menu.style.cssText='padding:24px;position:relative;z-index:2;max-width:700px;margin:auto';const title=document.createElement('h1');title.textContent='Respiración guiada';menu.append(title);for(const [id,p] of Object.entries(patterns)){const b=document.createElement('button');b.textContent=p.nombre;b.style.cssText='display:block;width:100%;padding:12px;margin:8px 0';b.onclick=()=>play(id,p.min);menu.append(b)}document.body.append(menu)}
function contextoHoy(){return ''}
const MUNDO={experiencias:[]};
const tools=[],msgs=[],mem=[],LIB={},db=null,user=null;
const localKey='orbital.wellness.extras.';
function lsGet(){try{return JSON.parse(localStorage.getItem(localKey+route)||'{}')}catch{return {}}}
function persist(){if(window.IAH_MESA)localStorage.setItem(localKey+route,JSON.stringify({mesa:IAH_MESA.estado}))}
const ask=()=>message('Esta función requiere el asistente de IAH.'),sample=async()=>{throw Error('El asistente de IAH está pendiente de conexión.')},loadMundo=()=>{},enCrisisReciente=()=>false;
window.addEventListener('hashchange',()=>location.reload());
(async()=>{if(!allowed.has(route)){location.replace('../../extras.html');return}
if(route==='movimiento'){for(const name of ['movimiento_figuras','movimiento_video','movimiento_datos','movimiento_voz','movimiento'])await script('modulos/movimiento/'+name+'.js')}
await script(route+'.js');})().catch(()=>message('No se pudo abrir esta sección.'));

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.textContent.trim();if(t==='✕'||b.id==='skyX'){location.assign('../../extras.html')}});
