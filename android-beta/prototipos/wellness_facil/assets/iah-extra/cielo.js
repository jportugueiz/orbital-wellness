(function(){
const $=s=>document.querySelector(s);
let observador=null, relojLocal=null, efemerides=null;
const rutaCielo=new URL(".",document.baseURI).href;
fetch(rutaCielo+"cielo3d/datos/planetas.json")
  .then(r=>{if(!r.ok)throw Error("No se encontraron las efemérides");return r.json()})
  .then(p=>{efemerides=p}).catch(e=>console.warn(e.message));
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const CIELO=(function(){

const R=Math.PI/180, D=180/Math.PI;
const c=$("#stars"),x=c.getContext("2d");
const st=document.createElement("canvas"),sx=st.getContext("2d");
let manualV=false,W=0,H=0,dpr=1,view={az:null,alt:24,fov:100},offsetH=0,modo=false,etiquetas=true,lastStatic=0,meteors=[],nextMeteor=performance.now()+20000;
let LLUV=null,baseH=0,nocheH=0,cometa=null,twLim=2.6; // recorrido: noche forzada, cometa y más estrellas que titilan // OBSERVATORIO: lluvia de meteoros activa (radiante) y momento base al que saltó «Ver en el cielo»
// estrellas reales
const STARS=(()=>{const b=atob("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"),o=[];for(let i=0;i<b.length;i+=6){const g=k=>b.charCodeAt(i+k);
  o.push({ra:((g(0)<<8)|g(1))/65535*360,de:((g(2)<<8)|g(3))/65535*180-90,m:g(4)/30-1.5,bv:g(5)/100-.4,ph:Math.random()*6.28,sp:.6+Math.random()*1.8})}return o})();
// relleno muy tenue sobre la Vía Láctea (posiciones fijas en coordenadas galácticas)
function gal2eq(l,b){l*=R;b*=R;const ra0=192.85948*R,de0=27.12825*R,l0=122.93192*R;
  const sd=Math.sin(b)*Math.sin(de0)+Math.cos(b)*Math.cos(de0)*Math.cos(l0-l);const de=Math.asin(sd);
  const y=Math.cos(b)*Math.sin(l0-l),xx=Math.sin(b)*Math.cos(de0)-Math.cos(b)*Math.sin(de0)*Math.cos(l0-l);
  return {ra:((Math.atan2(y,xx)*D+ra0*D)%360+360)%360,de:de*D}}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return u-3};
const MW=[],FAINT=[];
for(let i=0;i<5200;i++){const l=rnd()*360;const cen=Math.cos(((l>180?l-360:l))*R*0.5);const b=gauss()*(4+5*(1-cen));
  let I=(.35+.65*Math.max(0,cen))*Math.exp(-Math.abs(b)/(6+4*(1-cen)));
  if((l>15&&l<60)&&Math.abs(b-1)<2.2)I*=.35; // gran grieta de Cisne/Aquila
  const e=gal2eq(l,b);MW.push({ra:e.ra,de:e.de,I,r:1.4+rnd()*2.2});}
for(let i=0;i<5200;i++){const l=rnd()*360;const b=gauss()*14;const e=gal2eq(l,b);FAINT.push({ra:e.ra,de:e.de,m:5.1+rnd()*2.1,bv:rnd()*1.2})}
// estrellas con nombre (aprox. J2000)
const NOM=[["Sirio",101.29,-16.72],["Canopus",95.99,-52.70],["Arturo",213.92,19.18],["Vega",279.23,38.78],["Capella",79.17,46.00],["Rigel",78.63,-8.20],["Proción",114.83,5.22],["Betelgeuse",88.79,7.41],["Altair",297.70,8.87],["Aldebarán",68.98,16.51],["Antares",247.35,-26.43],["Espiga",201.30,-11.16],["Pólux",116.33,28.03],["Fomalhaut",344.41,-29.62],["Deneb",310.36,45.28],["Régulo",152.09,11.97],["Estrella Polar",37.95,89.26],["Achernar",24.43,-57.24],["Cástor",113.65,31.89],["Bellatrix",81.28,6.35],["Alnilam",84.05,-1.20],["Mira",34.84,-2.98],["Alfa Centauri",219.90,-60.83],["Acrux",186.65,-63.10]];
// tiempo
const jd=t=>t/86400000+2440587.5;
function lst(t){const d=jd(t)-2451545;return ((280.46061837+360.98564736629*d+observador.longitud)%360+360)%360}
function eq2hor(ra,de,L){const H_=(L-ra)*R,d=de*R,LAT=observador.latitud*R;const sa=Math.sin(d)*Math.sin(LAT)+Math.cos(d)*Math.cos(LAT)*Math.cos(H_);const alt=Math.asin(Math.max(-1,Math.min(1,sa)));
  const az=Math.atan2(-Math.sin(H_)*Math.cos(d),Math.sin(d)*Math.cos(LAT)-Math.cos(d)*Math.sin(LAT)*Math.cos(H_));return {alt:alt*D,az:((az*D)%360+360)%360}}
function ecl2eq(lon,lat,eps){lon*=R;lat*=R;eps*=R;const ra=Math.atan2(Math.sin(lon)*Math.cos(eps)-Math.tan(lat)*Math.sin(eps),Math.cos(lon));
  const de=Math.asin(Math.sin(lat)*Math.cos(eps)+Math.cos(lat)*Math.sin(eps)*Math.sin(lon));return {ra:((ra*D)%360+360)%360,de:de*D}}
const n360=a=>((a%360)+360)%360;
function sol(t){const d=jd(t)-2451543.5;const w=282.9404+4.70935e-5*d,e=.016709-1.151e-9*d,M=n360(356.0470+.9856002585*d);
  const E=M+e*D*Math.sin(M*R)*(1+e*Math.cos(M*R));const xv=Math.cos(E*R)-e,yv=Math.sqrt(1-e*e)*Math.sin(E*R);
  const lon=n360(Math.atan2(yv,xv)*D+w);return {lon,M,L:n360(M+w),eps:23.4393-3.563e-7*d}}
function luna(t){const d=jd(t)-2451543.5;const N=n360(125.1228-.0529538083*d),i=5.1454,w=n360(318.0634+.1643573223*d),a=60.2666,e=.0549,M=n360(115.3654+13.0649929509*d);
  let E=M+e*D*Math.sin(M*R)*(1+e*Math.cos(M*R));for(let k=0;k<4;k++)E=E-(E-e*D*Math.sin(E*R)-M)/(1-e*Math.cos(E*R));
  const xv=a*(Math.cos(E*R)-e),yv=a*Math.sqrt(1-e*e)*Math.sin(E*R);const v=Math.atan2(yv,xv)*D,r=Math.hypot(xv,yv);
  const xh=r*(Math.cos(N*R)*Math.cos((v+w)*R)-Math.sin(N*R)*Math.sin((v+w)*R)*Math.cos(i*R)),yh=r*(Math.sin(N*R)*Math.cos((v+w)*R)+Math.cos(N*R)*Math.sin((v+w)*R)*Math.cos(i*R)),zh=r*Math.sin((v+w)*R)*Math.sin(i*R);
  let lon=Math.atan2(yh,xh)*D,lat=Math.atan2(zh,Math.hypot(xh,yh))*D;
  const S=sol(t),Ms=S.M,Mm=M,Lm=n360(N+w+M),Ls=S.L,Dd=n360(Lm-Ls),F=n360(Lm-N);const s=g=>Math.sin(g*R);
  lon+=-1.274*s(Mm-2*Dd)+.658*s(2*Dd)-.186*s(Ms)-.059*s(2*Mm-2*Dd)-.057*s(Mm-2*Dd+Ms)+.053*s(Mm+2*Dd)+.046*s(2*Dd-Ms)+.041*s(Mm-Ms)-.035*s(Dd)-.031*s(Mm+Ms)-.015*s(2*F-2*Dd)+.011*s(Mm-4*Dd);
  lat+=-.173*s(F-2*Dd)-.055*s(Mm-F-2*Dd)-.046*s(Mm+F-2*Dd)+.033*s(F+2*Dd)+.017*s(2*Mm+F);
  return {lon:n360(lon),lat,eps:S.eps,sun:S.lon}}
// planetas desde las efemérides diarias de IAH
const PLAN=[["Venus",-4.2,"#fff6e0"],["Júpiter",-2.3,"#fff1d6"],["Marte",.8,"#ffb08a"],["Saturno",.8,"#ffe7b0"],["Mercurio",0,"#f3eee6"]];
function planetas(t){
  if(!efemerides)return [];
  // Instante UTC de referencia de la tabla; el huso del observador solo afecta a la hora mostrada.
  const f=(t-Date.parse(efemerides.desde+"T17:00:00Z"))/86400000,i=Math.floor(f);
  if(i<0||i>=efemerides.n-1)return [];
  const out=[];
  for(const [n,m,col] of PLAN){
    const a=efemerides.lon[n][i],b=efemerides.lon[n][i+1];
    if(a==null)continue;
    const d=n360((b??a)-a+180)-180;
    out.push({n,lon:n360(a+d*(f-i)),m,col});
  }
  return out;
}
// proyección estereográfica centrada en la vista
function proj(alt,az){const a0=view.alt*R,z0=(view.az??180)*R,a=alt*R,z=az*R;const cosc=Math.sin(a0)*Math.sin(a)+Math.cos(a0)*Math.cos(a)*Math.cos(z-z0);
  if(cosc<-.2)return null;const k=2/(1+cosc);const px=k*Math.cos(a)*Math.sin(z-z0),py=k*(Math.cos(a0)*Math.sin(a)-Math.sin(a0)*Math.cos(a)*Math.cos(z-z0));
  const sc=W/(4*Math.tan(view.fov*R/4));return [W/2+px*sc,H*.42-py*sc]}
function bvRGB(bv){bv=Math.max(-.4,Math.min(2,bv));let r,g,b;
  if(bv<0){r=.75+.25*(bv+.4)/.4;g=.83+.17*(bv+.4)/.4;b=1}else if(bv<.6){r=1;g=1-.12*bv/.6;b=1-.3*bv/.6}else{r=1;g=.88-.3*(bv-.6)/1.4;b=.7-.45*(bv-.6)/1.4}
  return [r*255|0,g*255|0,b*255|0]}
// colores del cielo según la altura del Sol
const KEYS=[[-90,"#03040b","#070a18"],[-18,"#03040b","#0a0e22"],[-12,"#060a1e","#17204a"],[-6,"#0d1638","#3a3f78"],[-3,"#1b2556","#b0607a"],[0,"#2c4a8e","#f08a5d"],[3,"#3a73c4","#f6c08e"],[8,"#4096ea","#d3e9fa"],[20,"#3592f0","#dcefff"],[90,"#2f8df0","#d8edfd"]];
function hx(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function mix(a,b,f){return a.map((v,i)=>Math.round(v+(b[i]-v)*f))}
function cieloCol(sa){for(let i=0;i<KEYS.length-1;i++){const [a0,z0,h0]=KEYS[i],[a1,z1,h1]=KEYS[i+1];if(sa<=a1){const f=(sa-a0)/(a1-a0);return [mix(hx(z0),hx(z1),f),mix(hx(h0),hx(h1),f)]}}return [hx("#2f8df0"),hx("#d8edfd")]}
let cur={};
function calcular(t){const L=lst(t),S=sol(t),se=ecl2eq(S.lon,0,S.eps),sh=eq2hor(se.ra,se.de,L);
  const Lu=luna(t),le=ecl2eq(Lu.lon,Lu.lat,Lu.eps),lh=eq2hor(le.ra,le.de,L);lh.alt-=.95*Math.cos(lh.alt*R);
  const psi=Math.acos(Math.cos(Lu.lat*R)*Math.cos((Lu.lon-Lu.sun)*R));const k=(1-Math.cos(psi))/2;const crec=n360(Lu.lon-Lu.sun)<180;
  const pl=planetas(t).map(p=>{const e=ecl2eq(p.lon,0,S.eps);return {...p,...eq2hor(e.ra,e.de,L)}});
  cur={t,L,sun:sh,moon:{...lh,k,crec,ra:le.ra,de:le.de},pl};
  if(view.az==null||!manualV){view.az=lh.alt>8?Math.round(lh.az):(sh.alt>-6&&sh.alt<12?Math.round(sh.az):(sh.alt<-6?160:150))}
  return cur}
function dibujarEstatico(){const t=Date.now()+(offsetH+(baseH?0:nocheH))*3600000;const C=calcular(t);const sa=C.sun.alt;
  st.width=W;st.height=H;const g=sx;const [zen,hor]=cieloCol(sa);
  const hy=(proj(0,view.az)||[0,H*.75])[1];
  const gr=g.createLinearGradient(0,0,0,hy);gr.addColorStop(0,`rgb(${zen})`);gr.addColorStop(1,`rgb(${hor})`);g.fillStyle=gr;g.fillRect(0,0,W,hy+2);
  // resplandor del Sol cerca del horizonte
  const sp=proj(Math.max(sa,-14),C.sun.az);if(sp&&sa>-14&&sa<25){const rg=g.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],W*.55);const a=Math.max(0,1-Math.abs(sa)/16);
    rg.addColorStop(0,`rgba(255,190,120,${.55*a})`);rg.addColorStop(.4,`rgba(255,140,110,${.18*a})`);rg.addColorStop(1,"rgba(255,140,110,0)");g.fillStyle=rg;g.fillRect(0,0,W,hy)}
  const noche=Math.max(0,Math.min(1,(-sa-4)/12));const lunaBrillo=C.moon.alt>0?C.moon.k:0;
  // Vía Láctea
  if(false&&noche>.05){g.save();g.globalCompositeOperation="lighter";const fade=noche*(1-.55*lunaBrillo); /* 8-nov tarde: sin manchas (pedido de Jorge) */
    for(const p of MW){const h=eq2hor(p.ra,p.de,C.L);if(h.alt<2)continue;const q=proj(h.alt,h.az);if(!q)continue;const ext=Math.min(1,h.alt/25);
      const rr=p.r*dpr*W/900;const rg=g.createRadialGradient(q[0],q[1],0,q[0],q[1],rr*6);rg.addColorStop(0,`rgba(200,205,235,${.055*p.I*fade*ext})`);rg.addColorStop(1,"rgba(200,205,235,0)");g.fillStyle=rg;g.fillRect(q[0]-rr*6,q[1]-rr*6,rr*12,rr*12)}
    g.restore()}
  // estrellas tenues (fijas en la capa estática)
  const lim=noche>0?(1.2+5*noche-1.6*lunaBrillo):(sa<2?-0.5+(2-sa)*.2:-9);
  cur.vis=[];
  const todo=[...STARS,...(noche>.45?FAINT:[])];
  for(const s of todo){const h=eq2hor(s.ra,s.de,C.L);if(h.alt<.5)continue;const mx=s.m+.22/Math.max(.06,Math.sin(h.alt*R))-.22;if(mx>lim+1.1)continue;const q=proj(h.alt,h.az);if(!q||q[0]<-5||q[0]>W+5||q[1]<-5||q[1]>hy)continue;
    const a=Math.max(0,Math.min(1,.15+(lim+1.1-mx)/2.2));const rad=Math.max(.62,(2.3-mx*.4))*dpr*.8; /* 8-nov tarde: cielo profundo, estrellas finas */
    if(s.m<twLim&&STARS.includes(s)){cur.vis.push({q,s,a,rad,alt:h.alt});continue}
    const [r,gg,b]=bvRGB(s.bv);g.fillStyle=`rgba(${r},${gg},${b},${a*.9})`;g.beginPath();g.arc(q[0],q[1],rad,0,6.283);g.fill()}
  // planetas (luz fija, sin titilar)
  cur.plv=[];for(const p of C.pl){if(p.alt<.5)continue;const q=proj(p.alt,p.az);if(!q||q[1]>hy)continue;const vis=p.m<lim-0.3+ (p.m<-3?3:0);if(!vis)continue;
    const rad=Math.max(1.2,(3.2-p.m*.55))*dpr;const rg=g.createRadialGradient(q[0],q[1],0,q[0],q[1],rad*4);rg.addColorStop(0,p.col);rg.addColorStop(.25,p.col+"aa");rg.addColorStop(1,p.col+"00");
    g.fillStyle=rg;g.beginPath();g.arc(q[0],q[1],rad*4,0,6.283);g.fill();cur.plv.push({...p,q})}
  // Luna con su fase real
  cur.mq=null;if(C.moon.alt>-1){const q=proj(C.moon.alt,C.moon.az);if(q&&q[1]<hy+40){cur.mq=q;const rad=Math.max(10*dpr,W/70);
    const s2=proj(C.sun.alt,C.sun.az)||[q[0]+(C.sun.az>C.moon.az?1:-1)*W,q[1]+((C.sun.alt>C.moon.alt)?-W:W)];
    // dirección al Sol en pantalla: punto a 2° hacia el Sol
    const f=2/Math.max(2,Math.hypot(C.sun.alt-C.moon.alt,(C.sun.az-C.moon.az)*Math.cos(C.moon.alt*R)));
    let dz=C.sun.az-C.moon.az;if(dz>180)dz-=360;if(dz<-180)dz+=360;const p2=proj(C.moon.alt+(C.sun.alt-C.moon.alt)*f,C.moon.az+dz*f)||s2;
    const ang=Math.atan2(p2[1]-q[1],p2[0]-q[0]);
    const halo=g.createRadialGradient(q[0],q[1],rad,q[0],q[1],rad*(4+5*C.moon.k));halo.addColorStop(0,`rgba(220,225,255,${(.12+.2*C.moon.k)*(sa>0?.4:1)})`);halo.addColorStop(1,"rgba(220,225,255,0)");
    g.fillStyle=halo;g.beginPath();g.arc(q[0],q[1],rad*(4+5*C.moon.k),0,6.283);g.fill();
    g.save();g.translate(q[0],q[1]);g.rotate(ang);
    if(sa<-6){g.fillStyle="rgba(70,78,105,.55)";g.beginPath();g.arc(0,0,rad,0,6.283);g.fill()} // luz cenicienta (solo de noche)
    const kk=C.moon.k;g.fillStyle="#f4f1e6";g.beginPath();g.arc(0,0,rad,-Math.PI/2,Math.PI/2,false);
    const ex=rad*(1-2*kk);g.ellipse(0,0,Math.abs(ex),rad,0,Math.PI/2,-Math.PI/2,ex>0);g.fill();
    g.globalAlpha=.18;g.fillStyle="#8a8a90";[[-.3,-.25,.28],[.15,.2,.22],[-.1,.35,.16],[.3,-.3,.14]].forEach(([a,b,r])=>{g.beginPath();g.arc(a*rad,b*rad,r*rad,0,6.283);g.fill()});
    g.restore()}}
  // Horizonte neutro. La escena no presupone costa, montañas ni edificios del observador.
  const fondo=g.createLinearGradient(0,hy,0,H);
  fondo.addColorStop(0,"#17242b");fondo.addColorStop(1,"#040810");
  g.fillStyle=fondo;g.fillRect(0,hy,W,H-hy);
  try{if(!window.__ditPat){const d=document.createElement("canvas");d.width=d.height=128;const dc=d.getContext("2d"),im=dc.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){const v=(Math.random()*3)|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}dc.putImageData(im,0,0);window.__ditPat=d}
    g.save();g.globalCompositeOperation="lighter";g.fillStyle=g.createPattern(window.__ditPat,"repeat");g.fillRect(0,0,W,H);g.restore()}catch(e){} /* 8-nov tarde: tramado contra bandas */
  cur.hy=hy;cur.noche=noche;cur.lim=lim;lastStatic=performance.now();hud();}
function frame(now){if(!W||!modo)return requestAnimationFrame(frame);
  if(!modo&&document.querySelector(".agenda.open,.breath.open,#inmersivo.on")){setTimeout(()=>requestAnimationFrame(frame),500);return} // tapado por una sección opaca: no dibujar
  if(now-lastStatic>(modo?4000:20000))dibujarEstatico();
  x.clearRect(0,0,W,H);x.drawImage(st,0,0);
  // estrellas brillantes que titilan (centelleo más fuerte cerca del horizonte)
  const tt=now/1000;
  for(const v of cur.vis||[]){const s=v.s;const turb=.35+.65*Math.max(0,1-v.alt/50);const tw=1-turb*.45*(.5+.5*Math.sin(s.ph+tt*s.sp*4)*Math.sin(s.ph*1.7+tt*s.sp*7.3));
    const [r,g,b]=bvRGB(s.bv+(v.alt<20?.25*Math.sin(tt*9+s.ph):0));const a=v.a*tw;const rad=v.rad*(.85+.3*tw);
    const rg=x.createRadialGradient(v.q[0],v.q[1],0,v.q[0],v.q[1],rad*2.1);rg.addColorStop(0,`rgba(${r},${g},${b},${a*.32})`);rg.addColorStop(1,`rgba(${r},${g},${b},0)`); /* 8-nov tarde: aura corta, sin mancha */
    x.fillStyle=rg;x.beginPath();x.arc(v.q[0],v.q[1],rad*2.1,0,6.283);x.fill();x.fillStyle=`rgba(${Math.min(255,r+40)},${Math.min(255,g+40)},${Math.min(255,b+40)},${Math.min(1,a*1.1)})`;x.beginPath();x.arc(v.q[0],v.q[1],Math.max(.6*dpr,rad*.62),0,6.283);x.fill();
    if(false){ /* 8-nov tarde: sin destellos en cruz */x.save();x.globalCompositeOperation="lighter";LUZ.destello(x,s.m<.4?1:0,v.q[0],v.q[1],(8+(1.2-s.m)*14)*dpr*(.8+.2*Math.sin(tt*.9+s.ph)),Math.min(1,a*(LUZ.RM?.8:(.8+.2*tw))));x.restore()}
    else if(false){const sp=a*.35*(tw>.95?1.6:1);x.strokeStyle=`rgba(${r},${g},${b},${sp})`;x.lineWidth=.6*dpr;x.beginPath();x.moveTo(v.q[0]-rad*7,v.q[1]);x.lineTo(v.q[0]+rad*7,v.q[1]);x.moveTo(v.q[0],v.q[1]-rad*7);x.lineTo(v.q[0],v.q[1]+rad*7);x.stroke()}}
  // estrellas fugaces ocasionales de noche
  if(cur.noche>.7&&now>nextMeteor){const a=Math.random()*Math.PI*2;meteors.push({x:Math.random()*W,y:Math.random()*(cur.hy||H)*.7,dx:Math.cos(a),dy:Math.abs(Math.sin(a))*.6+.2,t0:now,len:(80+Math.random()*160)*dpr});nextMeteor=now+25000+Math.random()*70000}
  // OBSERVATORIO: durante una lluvia de estrellas («Ver en el cielo»), meteoros que nacen del radiante, con su frecuencia aproximada
  if(modo&&LLUV&&cur.noche>.45&&now>LLUV.nx){const h=eq2hor(LLUV.ra,LLUV.de,cur.L),q=h.alt>-6?proj(Math.max(h.alt,-5),h.az):null,zf=Math.max(.15,Math.sin(Math.max(h.alt,3)*R));
    if(q){const a=Math.random()*Math.PI*2,r0=30*dpr+Math.random()*Math.min(W,H)*.42,dx=Math.cos(a),dy=Math.sin(a),sx0=q[0]+dx*r0,sy0=q[1]+dy*r0;if(sy0<(cur.hy||H)-10&&sx0>-50&&sx0<W+50)meteors.push({x:sx0,y:sy0,dx,dy,t0:now,len:(60+Math.random()*150)*dpr*(LLUV.v>55?1.15:.85)})}
    LLUV.nx=now+Math.max(1300,60000/(LLUV.zhr*zf*.9))*(.4+Math.random()*1.2)}
  meteors=meteors.filter(m=>{const k=(now-m.t0)/900;if(k>1)return false;const px=m.x+m.dx*m.len*k*1.5,py=m.y+m.dy*m.len*k*1.5;const lg=x.createLinearGradient(px,py,px-m.dx*m.len,py-m.dy*m.len);
    lg.addColorStop(0,`rgba(255,255,255,${.9*(1-k)})`);lg.addColorStop(1,"rgba(255,255,255,0)");x.strokeStyle=lg;x.lineWidth=1.4*dpr;x.beginPath();x.moveTo(px,py);x.lineTo(px-m.dx*m.len,py-m.dy*m.len);x.stroke();
    if(window.LUZ?.atlas()){x.save();x.globalCompositeOperation="lighter";x.translate(px,py);x.rotate(Math.atan2(m.dy,m.dx));LUZ.destello(x,4,0,0,46*dpr,.85*(1-k));x.restore()}return true});
  // cometa del recorrido: núcleo, coma, cola de polvo curva y cola de iones recta, alejándose del Sol (bajo el horizonte)
  if(cometa){const k=(now-cometa.t0)/cometa.dur;if(k>1)cometa=null;else if(k>0){const e=k<.12?k/.12:k>.85?(1-k)/.15:1,px=(cometa.x0+(cometa.x1-cometa.x0)*k)*W,py=(cometa.y0+(cometa.y1-cometa.y0)*k)*H,
    ang=Math.atan2(-.55,-.85)+.08*Math.sin(k*3),L=Math.min(W,H)*.34,ux=Math.cos(ang),uy=Math.sin(ang),ci=window.LUZ?.img(window.LUZ.sm("cielo/cometa_1376x688.webp","cielo/cometa_688x344.webp"));x.save();x.globalCompositeOperation="lighter";
    if(ci){const L2=L*1.55;x.translate(px,py);x.rotate(ang);x.globalAlpha=e*(.9+.1*Math.sin(now/1000*.7));x.drawImage(ci,-.195*L2,-.267*L2,L2,L2/2);x.restore()}else{
    for(let i=0;i<26;i++){const f=i/25,cx=px+ux*L*f+(-uy)*L*.18*f*f,cy=py+uy*L*f+ux*L*.18*f*f,r=(3+f*L*.1)*dpr*.6;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(255,240,215,${.07*e*(1-f)})`);g.addColorStop(1,"rgba(255,240,215,0)");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}
    const ig=x.createLinearGradient(px,py,px+ux*L*1.25,py+uy*L*1.25);ig.addColorStop(0,`rgba(170,205,255,${.45*e})`);ig.addColorStop(1,"rgba(170,205,255,0)");x.strokeStyle=ig;x.lineWidth=1.3*dpr;x.beginPath();x.moveTo(px,py);x.lineTo(px+ux*L*1.25,py+uy*L*1.25);x.stroke();
    const cg=x.createRadialGradient(px,py,0,px,py,9*dpr);cg.addColorStop(0,`rgba(255,255,255,${e})`);cg.addColorStop(.25,`rgba(215,240,230,${.6*e})`);cg.addColorStop(1,"rgba(160,220,210,0)");x.fillStyle=cg;x.beginPath();x.arc(px,py,9*dpr,0,6.283);x.fill();x.restore()}}}
  // etiquetas en modo cielo
  if(modo&&etiquetas){x.font=`${11*dpr}px IAHBody,system-ui`;x.fillStyle="rgba(236,231,247,.75)";x.textAlign="left";
    for(const [n,ra,de] of NOM){const h=eq2hor(ra,de,cur.L);if(h.alt<1)continue;const q=proj(h.alt,h.az);if(!q||q[1]>cur.hy)continue;const s=(cur.vis||[]).find(v=>Math.hypot(v.q[0]-q[0],v.q[1]-q[1])<6*dpr);if(!s&&cur.noche<.5)continue;x.fillText(n,q[0]+8*dpr,q[1]-6*dpr)}
    x.fillStyle="rgba(227,194,122,.95)";for(const p of cur.plv||[])x.fillText(p.n,p.q[0]+9*dpr,p.q[1]+4*dpr);
    if(cur.mq)x.fillText("Luna",cur.mq[0]+16*dpr,cur.mq[1]+4*dpr);
    x.textAlign="center";x.fillStyle="rgba(236,231,247,.6)";for(const [n,a] of [["N",0],["NE",45],["E",90],["SE",135],["S",180],["SO",225],["O",270],["NO",315]]){const q=proj(0,a);if(q&&q[0]>0&&q[0]<W)x.fillText(n,q[0],cur.hy+16*dpr)}}
  // velo para que la app se lea bien
  if(!modo){const sa=cur.sun?cur.sun.alt:-30;x.fillStyle=sa>4?"rgba(8,30,70,.1)":`rgba(7,6,15,${sa>0?.42:sa>-8?.42:.28})`;x.fillRect(0,0,W,H)}
  requestAnimationFrame(frame)}
function rs(){dpr=Math.min(2,Math.max(1,devicePixelRatio||1));W=c.width=innerWidth*dpr;H=c.height=innerHeight*dpr;view.fov=innerWidth>innerHeight?110:80;if(observador)dibujarEstatico()}
function hud(){
  const h=$("#skyInfo");if(!h||!modo)return;
  const real=SKY3D.on?SKY3D.api().estado():null;
  const p=partesLocales(new Date(real?.t??(Date.now()+(offsetH+(baseH?0:nocheH))*3600000)));
  const az=real?.vista?.az??view.az;
  const dir=["N","NE","E","SE","S","SO","O","NO"][Math.round(az/45)%8];
  const luna=real?.moon??cur.moon,k=real?.k??cur.moon?.k??0;
  const visibles=real?.pl?.filter(pl=>pl.enu[2]>0)??cur.plv??[];
  const dia=document.createElement("strong");dia.textContent=observador.nombre;
  h.replaceChildren(dia,document.createTextNode(" · "+largo(p)+" · "+p.hora),document.createElement("br"),
    document.createTextNode("Mirando al "+dir+" · Luna "+Math.round(100*k)+"% iluminada "+
      (luna?.alt>0?"sobre":"bajo")+" el horizonte"+(visibles.length?" · visibles: "+visibles.map(pl=>pl.n).join(", "):"")));
}
// interacción en modo cielo
let drag=null;
c.addEventListener("pointerdown",e=>{if(!modo)return;drag={x:e.clientX,y:e.clientY,az:view.az,alt:view.alt};c.setPointerCapture(e.pointerId)});
c.addEventListener("pointermove",e=>{if(!drag)return;const k=view.fov/innerWidth;view.az=n360(drag.az-(e.clientX-drag.x)*k);view.alt=Math.max(5,Math.min(85,drag.alt+(e.clientY-drag.y)*k));manualV=true;dibujarEstatico()});
c.addEventListener("pointerup",()=>{drag=null});
c.addEventListener("wheel",e=>{if(!modo)return;view.fov=Math.max(40,Math.min(150,view.fov*(e.deltaY>0?1.08:.93)));dibujarEstatico()},{passive:true});
addEventListener("resize",rs);rs();requestAnimationFrame(frame);
return {abrir(){modo=true;document.body.classList.add("skymode");manualV=false;dibujarEstatico()},cerrar(){modo=false;offsetH=0;baseH=0;LLUV=null;document.body.classList.remove("skymode");manualV=false;view.alt=24;rs()},
  horas(h){offsetH=baseH+h;dibujarEstatico()},
  // OBSERVATORIO: saltar a un momento (ms) mirando a un acimut/altura; ll = {ra,de,zhr,v} activa la lluvia desde su radiante
  ir(t,az,alt,ll){baseH=(t-Date.now())/3600000;offsetH=baseH;if(az!=null){view.az=n360(az);manualV=true}if(alt!=null)view.alt=Math.max(5,Math.min(85,alt));LLUV=ll?{...ll,nx:performance.now()+600}:null;dibujarEstatico()},
  ahora(){baseH=0;offsetH=0;LLUV=null;manualV=false;view.alt=24;dibujarEstatico()},
  // recorrido: noche forzada (la próxima hora con el Sol a más de 18° bajo el horizonte), cometa y titileo más rico
  noche(on){nocheH=0;if(on){for(let h=0;h<=30;h+=.25){const t=Date.now()+h*3600000,L=lst(t),S=sol(t),se=ecl2eq(S.lon,0,S.eps);if(eq2hor(se.ra,se.de,L).alt<-19){nocheH=h;break}}}twLim=on?3.4:2.6;lastStatic=0;dibujarEstatico()},
  cometa(ms){cometa={t0:performance.now(),dur:ms||14000,x0:.82,y0:.12,x1:.38,y1:.3}},nombres(v){etiquetas=v},mirar(az){view.az=az;manualV=true;dibujarEstatico()},estado(){return cur}};
})();
const SKY3D=(function(){
  const K="orbital.wellness.universo.vista.v1",GRANO={sin:0,suave:.5,fuerte:1},HOR={sin:0,sutil:.4,completo:1},GN={sin:"sin grano",suave:"grano suave",fuerte:"grano fuerte"},HN={sin:"horizonte liso",sutil:"relieve suave",completo:"relieve marcado"};
  const pref=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){return {}}},guardar=o=>{try{localStorage.setItem(K,JSON.stringify({...pref(),...o}))}catch(e){}};
  const B=rutaCielo;
  const hayGL=(()=>{try{const c=document.createElement("canvas");return !!(c.getContext("webgl")||c.getContext("experimental-webgl"))}catch(e){return false}})();
  let api=null,carga=null,on=false,falla=false,base=0,tCom=null,met=null;
  const disponible=()=>hayGL&&!falla&&pref().modo!=="2d";
  const js=()=>carga||(carga=new Promise((ok,mal)=>{if(window.CIELO3D)return ok();const s=document.createElement("script");s.src=B+"cielo3d/cielo3d.js";s.onload=ok;s.onerror=()=>{carga=null;mal(new Error("no cargó cielo3d.js"))};document.head.appendChild(s)}));
  const el=()=>document.getElementById("sky3d");
  function caer(e){console.warn("cielo 3D → cielo 2D",e);falla=true;on=false;document.body.classList.remove("sky3d");try{api&&api.pausar&&api.pausar(true)}catch(x){}}
  async function abrir(){if(!disponible())return false;on=true;document.body.classList.add("sky3d");
    try{await js();if(!on)return false;
      if(!api){const P=pref(),E=el();api=CIELO3D.iniciar(E.querySelector(".s3-cv"),E.querySelector(".s3-lab"),{base:B+"cielo3d/",observador,grano:GRANO[P.grano||"sin"],edificios:HOR[P.horizonte||"sin"],onSensor:avisoSensor});
        E.querySelector(".s3-cv").addEventListener("webglcontextlost",ev=>{ev.preventDefault();caer("contexto WebGL perdido")});
        api.listo.then(()=>E.classList.add("ok")).catch(x=>console.warn("cielo 3D: carga parcial",x));setTimeout(()=>E.classList.add("ok"),9000)}
      api.ubicacion(observador);api.pausar&&api.pausar(false);pinta();return true}catch(e){caer(e);return false}}
  function cerrar(){on=false;base=0;document.body.classList.remove("sky3d");clearTimeout(tCom);clearInterval(met);met=null;$("#skyAjRow")&&$("#skyAjRow").classList.remove("on");try{if(api){api.desactivarGiro();api.cometa(false);api.ahora();api.pausar&&api.pausar(true)}}catch(e){}}
  const A=f=>{if(on&&api)try{f(api)}catch(e){console.warn("cielo 3D",e)}};
  function pinta(){const P=pref(),g=P.grano||"sin",h=P.horizonte||"sin";const bg=$("#skyGrano"),bh=$("#skyHor");if(bg)bg.textContent="✧ "+GN[g];if(bh)bh.textContent="⌂ "+HN[h]}
  function ciclo(k,M){const P=pref(),ks=Object.keys(M),cur=P[k]||"sin",n=ks[(ks.indexOf(cur)+1)%ks.length];guardar({[k]:n});A(a=>a.ajustes(k==="grano"?{grano:M[n]}:{edificios:M[n]}));pinta()}
  return {get on(){return on&&!!api},hayGL,disponible,abrir,cerrar,pinta,ciclo,GRANO,HOR,api:()=>api,
    horas(h){A(a=>a.horas(base+h))},ahora(){base=0;clearInterval(met);met=null;A(a=>a.ahora())},
    ir(t,az,alt,ll){base=(t-Date.now())/3600000;A(a=>{a.fecha(t);if(az!=null)a.mirar(az,alt!=null?Math.max(5,Math.min(85,alt)):null,72)});clearInterval(met);met=null;
      if(ll)met=setInterval(()=>A(a=>a.meteoro()),Math.max(2500,9000-(ll.zhr||20)*40))}, // lluvia del Observatorio: meteoros más frecuentes mientras se mira
    noche(on_){A(a=>{if(on_){a.noche();base=a.S.offsetMs/3600000}else{base=0;a.ahora()}})},
    cometa(ms){A(a=>{a.cometa(true);clearTimeout(tCom);tCom=setTimeout(()=>A(b=>b.cometa(false)),ms||14000)})},
    mirar(az){A(a=>a.mirar(az))},nombres(v){A(a=>{a.S.nombres=!!v;a.S.lineas=!!v})},
    usar2d(){guardar({modo:"2d"});cerrar()},usar3d(){guardar({modo:"3d"})}}
})();
let brujulaInicial=false;
{const ab=CIELO.abrir,ce=CIELO.cerrar,ho=CIELO.horas,ir=CIELO.ir,ah=CIELO.ahora,no=CIELO.noche,co=CIELO.cometa,mi=CIELO.mirar,nb=CIELO.nombres,es=CIELO.estado;
 CIELO.abrir=function(){const r=ab.apply(this,arguments);SKY3D.abrir().then(listo=>{
   mostrarModo();
   if(listo&&window.OrbitalOrientacionAndroid&&!brujulaInicial){brujulaInicial=true;iniciarBrujula()}
 });return r};CIELO.cerrar=function(){SKY3D.cerrar();return ce.apply(this,arguments)};
 CIELO.horas=function(h){SKY3D.horas(h);return ho.apply(this,arguments)};CIELO.ir=function(){SKY3D.ir(...arguments);return ir.apply(this,arguments)};
 CIELO.ahora=function(){SKY3D.ahora();return ah.apply(this,arguments)};CIELO.noche=function(v){SKY3D.noche(v);return no.apply(this,arguments)};
 CIELO.cometa=function(ms){SKY3D.cometa(ms);return co.apply(this,arguments)};CIELO.mirar=function(az){SKY3D.mirar(az);return mi.apply(this,arguments)};
 CIELO.nombres=function(v){SKY3D.nombres(v);return nb.apply(this,arguments)};
 CIELO.estado=function(){const c=es.apply(this,arguments);if(!SKY3D.on)return c;const a=SKY3D.api(),s=a.estado()||{};return {...c,mq:s.mq||null,plv:[],tres_d:true}}; // recorrido U05: la Luna del 3D
 CIELO.es3d=()=>SKY3D.on}
function partesLocales(d=new Date()){
  const o=Object.fromEntries(relojLocal.formatToParts(d).map(p=>[p.type,p.value]));
  const iso=o.year+"-"+o.month+"-"+o.day;
  return {iso,hora:o.hour+":"+o.minute+" "+o.timeZoneName,dow:new Date(iso+"T12:00:00Z").getUTCDay(),
    dia:+o.day,mes:+o.month-1,anio:+o.year};
}
function largo(p){return DIAS[p.dow]+" "+p.dia+" de "+MESES[p.mes]+" de "+p.anio}
function avisoSensor(sensor){
  $("#skyAviso").textContent=sensor.msg||"";
  const usandoBrujula=["activo","esperando"].includes(sensor.estado),boton=$("#skyGiro");
  boton.setAttribute("aria-pressed",String(usandoBrujula));
  boton.textContent=usandoBrujula?"Dejar de apuntar":"Apuntar con el teléfono";
  document.dispatchEvent(new CustomEvent("universo-brujula",{detail:usandoBrujula}));
}
function mostrarModo(){
  const es3d=SKY3D.on;
  $("#sky2d").textContent=es3d?"Usar cielo 2D":"Usar cielo 3D";
  $("#sky2d").disabled=!SKY3D.hayGL;
  for(const id of ["skyGrano","skyHor","skyGiro"])$("#"+id).disabled=!es3d;
}
$("#skyT").oninput=e=>CIELO.horas(+e.target.value);
$("#skyNow").onclick=()=>{$("#skyT").value=0;CIELO.ahora()};
$("#skyNames").onclick=e=>{
  const activo=e.currentTarget.getAttribute("aria-pressed")!=="true";
  e.currentTarget.setAttribute("aria-pressed",String(activo));CIELO.nombres(activo);
};
document.querySelectorAll("[data-mir]").forEach(b=>b.onclick=()=>CIELO.mirar(+b.dataset.mir));
$("#skyAj").onclick=e=>{
  const abierto=e.currentTarget.getAttribute("aria-expanded")!=="true";
  e.currentTarget.setAttribute("aria-expanded",String(abierto));$("#skyAjRow").classList.toggle("on",abierto);
};
$("#skyGrano").onclick=()=>SKY3D.ciclo("grano",SKY3D.GRANO);
$("#skyHor").onclick=()=>SKY3D.ciclo("horizonte",SKY3D.HOR);
function iniciarBrujula(){
  const api=SKY3D.api();if(!SKY3D.on||!api)return;
  $("#skyT").value=0;CIELO.ahora();void api.activarGiro();
}
$("#skyGiro").onclick=()=>{
  const api=SKY3D.api();if(!SKY3D.on||!api)return;
  if(api.S.gyro)api.desactivarGiro();else iniciarBrujula();
};
let cambiandoVista=false;
$("#sky2d").onclick=async()=>{
  if(cambiandoVista)return;
  cambiandoVista=true;
  try {
    const ajustes=$("#skyAjRow").classList.contains("on");
    if(SKY3D.on){SKY3D.usar2d();$("#skyAviso").textContent=""}
    else {SKY3D.usar3d();if(!await SKY3D.abrir())$("#skyAviso").textContent="La vista 3D no está disponible en este dispositivo."}
    const desplazamiento=+$("#skyT").value;
    CIELO.horas(desplazamiento);
    CIELO.nombres($("#skyNames").getAttribute("aria-pressed")==="true");
    if(ajustes)$("#skyAjRow").classList.add("on");
    mostrarModo();
  } finally {cambiandoVista=false}
};
window.IAHCielo={
  camara(){return SKY3D.on?SKY3D.api().vistaActual():null},
  brujula(){const s=SKY3D.on&&SKY3D.api().sensor;return s?{estado:s.estado,fuente:s.fuente}:null},
  mirar(az,alt,fov){const api=SKY3D.on&&SKY3D.api();if(api)api.mirar(az,alt,fov)},
  abrir(lugar){
    relojLocal=new Intl.DateTimeFormat("es",{timeZone:lugar.huso,year:"numeric",month:"2-digit",day:"2-digit",
      hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"short"});
    observador={...lugar};
    $("#skyT").value=0;
    CIELO.ahora();CIELO.abrir();
    mostrarModo();
  },
  estado(){return {observador:{...observador},proyeccion:SKY3D.on?"3D":"2D",hora:partesLocales(),vista:SKY3D.on?SKY3D.api().estado():CIELO.estado()}},
  cerrar(){CIELO.cerrar()}
};
})();
