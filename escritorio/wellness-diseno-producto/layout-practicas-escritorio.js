(()=>{
 const desktop=()=>innerWidth>=1000&&innerHeight>=600;
 const procesados=new WeakSet();
 const listas=new WeakMap();
 function paginar(lista,max){
  const actual=[...lista.children],previo=listas.get(lista);
  if(previo&&previo.children.length===actual.length&&previo.children.every((e,i)=>e===actual[i]))return;
  previo?.nav?.remove();listas.set(lista,{children:actual});
  const elementos=actual.filter(e=>!e.hidden&&(getComputedStyle(e).display!=='none'||e.hasAttribute('data-orb-page-hidden')));
  if(elementos.length<=max)return;
  let pagina=0;const nav=document.createElement('nav');nav.className='orb-paginacion';nav.setAttribute('aria-label','Páginas de la biblioteca');
  const prev=document.createElement('button'),next=document.createElement('button'),txt=document.createElement('span');prev.textContent='‹ Anterior';next.textContent='Siguiente ›';nav.append(prev,txt,next);lista.after(nav);
  listas.set(lista,{children:actual,nav});
  function pintar(){elementos.forEach((e,i)=>e.toggleAttribute('data-orb-page-hidden',desktop()&&(i<pagina*max||i>=(pagina+1)*max)));nav.hidden=!desktop();txt.textContent=`${pagina+1} / ${Math.ceil(elementos.length/max)}`;prev.disabled=pagina===0;next.disabled=(pagina+1)*max>=elementos.length}
  prev.onclick=()=>{pagina--;pintar()};next.onclick=()=>{pagina++;pintar()};addEventListener('resize',pintar);pintar();
 }
 function mudra(){const panel=document.querySelector('.tan-tx');if(!panel||procesados.has(panel))return;procesados.add(panel);
  const pasos=document.querySelector('#tanDP'),tradicion=document.querySelector('#tanDT'),cuidados=panel.querySelector('.tan-cu');if(!pasos||!tradicion||!cuidados)return;
  const grupos=[[pasos.previousElementSibling,pasos],[tradicion.previousElementSibling,tradicion],[cuidados]],nav=document.createElement('nav');nav.className='orb-secciones';nav.setAttribute('aria-label','Información del mudra');
  pasos.previousElementSibling.before(nav);let activo=0;
  const pintar=()=>{grupos.forEach((grupo,i)=>grupo.forEach(e=>e.toggleAttribute('data-orb-page-hidden',desktop()&&i!==activo)));nav.hidden=!desktop();[...nav.children].forEach((b,i)=>b.setAttribute('aria-selected',String(i===activo)))};
  ['Cómo hacerlo','Tradición','Cuidados'].forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{activo=i;pintar()};nav.append(b)});addEventListener('resize',pintar);pintar();
 }
 function alma(panel){const primera=panel.querySelector('.mu-cat');if(!primera||procesados.has(primera))return;procesados.add(primera);const cats=[...panel.querySelectorAll('.mu-cat')],nav=document.createElement('nav');nav.className='orb-secciones';let activo=0;const groups=cats.map(c=>[c,c.nextElementSibling]);cats[0].before(nav);const pintar=()=>{groups.forEach((g,i)=>g.forEach(e=>e.toggleAttribute('data-orb-page-hidden',desktop()&&i!==activo)));nav.hidden=!desktop();[...nav.children].forEach((b,i)=>b.setAttribute('aria-selected',String(i===activo)))};cats.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.textContent;b.onclick=()=>{activo=i;pintar()};nav.append(b)});addEventListener('resize',pintar);pintar()}
 let pendiente=false;function revisar(){pendiente=false;
 const grid=document.querySelector('#ssGrid');
 if(grid){
  grid.querySelector('[data-ss="shofar"]')?.remove();
  document.getElementById('ssToSH')?.remove();
  const menu=grid.previousElementSibling,top=grid.parentElement.querySelector('.ag-top');
  if(menu?.matches('button')&&top)top.insertBefore(menu,top.querySelector('#ssClose'));
 }
 if(!desktop())return;document.querySelectorAll('.mv-grid').forEach(e=>paginar(e,6));document.querySelectorAll('.mv-lista').forEach(e=>paginar(e,innerHeight<850?4:7));document.querySelectorAll('#tanGrid').forEach(e=>paginar(e,8));document.querySelectorAll('.alma-pistas').forEach(e=>paginar(e,8));document.querySelectorAll('.alma-biblioteca').forEach(alma);document.querySelectorAll('.mu-row').forEach(e=>paginar(e,6));mudra()}
 new MutationObserver(()=>{if(!pendiente){pendiente=true;requestAnimationFrame(revisar)}}).observe(document.documentElement,{childList:true,subtree:true});addEventListener('resize',revisar);if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',revisar);else revisar();
})();
