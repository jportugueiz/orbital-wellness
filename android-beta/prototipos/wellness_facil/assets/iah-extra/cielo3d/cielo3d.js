/* =====================================================================
   CIELO 3D de IAH — cielo nocturno para el lugar elegido (WebGL1)
   ---------------------------------------------------------------------
   Datos reales:
   · Vía Láctea y estrellas débiles: mapa de color del cielo de Gaia EDR3
     (ESA/Gaia/DPAC, CC BY-SA 3.0 IGO; agradecimiento: A. Moitinho), reproyectado de
     coordenadas galácticas a ecuatoriales (ICRS) y cortado en una pirámide de teselas
     de 512 px (2K → 16K).
   · Estrellas brillantes: catálogo Yale/Hipparcos de la app (d3-celestial, BSD-3), mag ≤ 5.
   · Luna: mapa de color LRO/LROC del CGI Moon Kit de NASA SVS (dominio público).
   · Sol y Luna: fórmulas de Paul Schlyter (las mismas de template.html); planetas:
     efemérides diarias de IAH (cielo_data.json) interpoladas.
   Capas de atmósfera (resplandor urbano, halo lunar, destello, nubes finas y mar):
   generadas con Runway (Nano Banana 2) y procesadas para mezclarse en modo aditivo.
   API: CIELO3D.iniciar(canvas, etiquetasCanvas, opciones) → objeto de control.
   ===================================================================== */
(function (global) {
"use strict";
const R = Math.PI / 180, D = 180 / Math.PI;

const n360 = a => ((a % 360) + 360) % 360;

/* ---------------- astronomía (portada de template.html) ---------------- */
const jd = t => t / 86400000 + 2440587.5;
function lst(t, longitud) { const d = jd(t) - 2451545; return n360(280.46061837 + 360.98564736629 * d + longitud); }
function ecl2eq(lon, lat, eps) { lon *= R; lat *= R; eps *= R;
  const ra = Math.atan2(Math.sin(lon) * Math.cos(eps) - Math.tan(lat) * Math.sin(eps), Math.cos(lon));
  const de = Math.asin(Math.sin(lat) * Math.cos(eps) + Math.cos(lat) * Math.sin(eps) * Math.sin(lon));
  return { ra: n360(ra * D), de: de * D }; }
function sol(t) { const d = jd(t) - 2451543.5; const w = 282.9404 + 4.70935e-5 * d, e = .016709 - 1.151e-9 * d, M = n360(356.0470 + .9856002585 * d);
  const E = M + e * D * Math.sin(M * R) * (1 + e * Math.cos(M * R)); const xv = Math.cos(E * R) - e, yv = Math.sqrt(1 - e * e) * Math.sin(E * R);
  return { lon: n360(Math.atan2(yv, xv) * D + w), M, L: n360(M + w), eps: 23.4393 - 3.563e-7 * d }; }
function luna(t) { const d = jd(t) - 2451543.5; const N = n360(125.1228 - .0529538083 * d), i = 5.1454, w = n360(318.0634 + .1643573223 * d), a = 60.2666, e = .0549, M = n360(115.3654 + 13.0649929509 * d);
  let E = M + e * D * Math.sin(M * R) * (1 + e * Math.cos(M * R)); for (let k = 0; k < 4; k++) E = E - (E - e * D * Math.sin(E * R) - M) / (1 - e * Math.cos(E * R));
  const xv = a * (Math.cos(E * R) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E * R); const v = Math.atan2(yv, xv) * D, r = Math.hypot(xv, yv);
  const xh = r * (Math.cos(N * R) * Math.cos((v + w) * R) - Math.sin(N * R) * Math.sin((v + w) * R) * Math.cos(i * R)), yh = r * (Math.sin(N * R) * Math.cos((v + w) * R) + Math.cos(N * R) * Math.sin((v + w) * R) * Math.cos(i * R)), zh = r * Math.sin((v + w) * R) * Math.sin(i * R);
  let lon = Math.atan2(yh, xh) * D, lat = Math.atan2(zh, Math.hypot(xh, yh)) * D;
  const S = sol(t), Ms = S.M, Mm = M, Lm = n360(N + w + M), Ls = S.L, Dd = n360(Lm - Ls), F = n360(Lm - N); const s = g => Math.sin(g * R);
  lon += -1.274 * s(Mm - 2 * Dd) + .658 * s(2 * Dd) - .186 * s(Ms) - .059 * s(2 * Mm - 2 * Dd) - .057 * s(Mm - 2 * Dd + Ms) + .053 * s(Mm + 2 * Dd) + .046 * s(2 * Dd - Ms) + .041 * s(Mm - Ms) - .035 * s(Dd) - .031 * s(Mm + Ms) - .015 * s(2 * F - 2 * Dd) + .011 * s(Mm - 4 * Dd);
  lat += -.173 * s(F - 2 * Dd) - .055 * s(Mm - F - 2 * Dd) - .046 * s(Mm + F - 2 * Dd) + .033 * s(F + 2 * Dd) + .017 * s(2 * Mm + F);
  return { lon: n360(lon), lat, eps: S.eps, sun: S.lon, dist: r }; }
// colores del cielo según la altura del Sol (los mismos KEYS de template.html)
const KEYS = [[-90, "#03040b", "#070a18"], [-18, "#03040b", "#0a0e22"], [-12, "#060a1e", "#17204a"], [-6, "#0d1638", "#3a3f78"], [-3, "#1b2556", "#b0607a"], [0, "#2c4a8e", "#f08a5d"], [3, "#3a73c4", "#f6c08e"], [8, "#3d8fe6", "#cfe6f8"], [20, "#2f8cf0", "#d6ecfc"], [90, "#2a86ee", "#d2eafc"]];
const hx = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const mix3 = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
function cieloCol(sa) { for (let i = 0; i < KEYS.length - 1; i++) { const [a0, z0, h0] = KEYS[i], [a1, z1, h1] = KEYS[i + 1]; if (sa <= a1) { const f = (sa - a0) / (a1 - a0); return [mix3(hx(z0), hx(z1), f), mix3(hx(h0), hx(h1), f)]; } } return [hx("#2a86ee"), hx("#d2eafc")]; }
function bvRGB(bv) { bv = Math.max(-.4, Math.min(2, bv)); let r, g, b;
  if (bv < 0) { r = .75 + .25 * (bv + .4) / .4; g = .83 + .17 * (bv + .4) / .4; b = 1; } else if (bv < .6) { r = 1; g = 1 - .12 * bv / .6; b = 1 - .3 * bv / .6; } else { r = 1; g = .88 - .3 * (bv - .6) / 1.4; b = .7 - .45 * (bv - .6) / 1.4; }
  return [r, g, b]; }
const eqVec = (ra, de) => [Math.cos(de * R) * Math.cos(ra * R), Math.cos(de * R) * Math.sin(ra * R), Math.sin(de * R)];
// ecuatorial → horizonte local (E, N, Arriba), filas de la matriz
function matrizHorizonte(t, {latitud,longitud}) { const L = lst(t,longitud) * R, f = latitud * R, sL = Math.sin(L), cL = Math.cos(L), sf = Math.sin(f), cf = Math.cos(f);
  return [[-sL, cL, 0], [-sf * cL, -sf * sL, cf], [cf * cL, cf * sL, sf]]; }
const mv = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const enuFromAltAz = (alt, az) => [Math.cos(alt * R) * Math.sin(az * R), Math.cos(alt * R) * Math.cos(az * R), Math.sin(alt * R)];
const altAzFromEnu = d => ({ alt: Math.asin(Math.max(-1, Math.min(1, d[2]))) * D, az: n360(Math.atan2(d[0], d[1]) * D) });
// refracción astronómica (Saemundsson), igual que en los shaders
function refr(d) { const a = altAzFromEnu(d); if (a.alt < -1.5) return d; const h = Math.max(a.alt, -1); const Rr = 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * R) / 60; return enuFromAltAz(a.alt + Rr, a.az); }
// toGL: filas → mat3 column-major
const toGL3 = M => new Float32Array([M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]);

/* ---------------- cuaterniones (giroscopio) ---------------- */
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qAxis = (ax, ang) => { const s = Math.sin(ang / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
function qSlerp(a, b, t) { let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (c < 0) { b = b.map(v => -v); c = -c; }
  if (c > .9995) { const r = a.map((v, i) => v + (b[i] - v) * t); const l = Math.hypot(...r); return r.map(v => v / l); }
  const th = Math.acos(c), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s; return a.map((v, i) => v * wa + b[i] * wb); }
function qToRows(q) { const [x, y, z, w] = q; return [[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]; }

/* ---------------- GLSL ---------------- */
const GLSL_COMMON = `
precision highp float;
uniform mat3 uE2H; uniform mat3 uView; uniform mat4 uProj;
vec3 refr(vec3 d){ float alt=degrees(asin(clamp(d.z,-1.,1.))); if(alt<-1.5) return d; float h=max(alt,-1.);
  float Rr=1.02/tan(radians(h+10.3/(h+5.11)))/60.; float na=radians(alt+Rr); float l=max(length(d.xy),1e-6); return vec3(d.xy/l*cos(na), sin(na)); }
float airmass(float altDeg){ float a=max(altDeg,0.); return 1./(sin(radians(a))+0.50572*pow(a+6.07995,-1.6364)); }
vec3 transm(float altDeg){ float X=min(airmass(altDeg),38.); return pow(vec3(10.), -0.4*vec3(0.14,0.21,0.36)*X) / pow(vec3(10.), -0.4*vec3(0.14,0.21,0.36)); }
`;
const SKYFN = `
uniform vec3 uZen, uHor; uniform float uNight, uLP, uMoonSky, uSunGlow; uniform vec3 uMoonDir, uSunDir; uniform sampler2D uGlow;
vec3 skyBg(vec3 d){
  float altDeg=degrees(asin(clamp(d.z,-1.,1.))); float a=max(altDeg,0.);
  float az=atan(d.x,d.y); float u=fract(az/6.2831853+1.);
  vec3 c=mix(uHor,uZen,pow(clamp(a/70.,0.,1.),0.55));
  vec3 band=texture2D(uGlow, vec2(u, clamp(a/30.,0.,1.))).rgb;
  float lpGen=exp(-a/14.); float warm=exp(-a/4.5);
  c+= uNight*( band*(0.12+0.95*uLP)*0.55 + uLP*(vec3(0.085,0.06,0.045)*lpGen + vec3(0.022,0.02,0.02)) + vec3(0.004,0.006,0.009) + warm*(0.03+0.10*uLP)*vec3(1.0,0.6,0.34) );
  float cm=dot(d,uMoonDir); c+= uMoonSky*vec3(0.30,0.42,0.62)*(0.05+0.10*exp(-a/18.)+0.05*exp((cm-1.)/0.004)+0.05*exp((cm-1.)/0.12));
  float cs=dot(d,uSunDir); c+= uSunGlow*vec3(1.0,0.62,0.38)*(0.6*exp((cs-1.)/0.05)+0.25*exp((cs-1.)/0.35))*exp(-a/12.);
  return c; }
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
`;
const VS_SKY = GLSL_COMMON + `
attribute vec3 aEq; attribute vec2 aUV; varying vec2 vUV; varying vec3 vD; varying vec3 vEq;
void main(){ vec3 d=refr(uE2H*aEq); vD=d; vUV=aUV; vEq=aEq; gl_Position=uProj*vec4(uView*d,1.); }`;
const FS_SKY = GLSL_COMMON + SKYFN + `
uniform sampler2D uTex, uBase; uniform vec4 uTB; uniform float uGain, uBlack, uMag, uMagF, uDprS, uA; uniform vec2 uN; varying vec2 vUV; varying vec3 vD; varying vec3 vEq;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1.,0.,0.)),f.x),mix(h13(i+vec3(0.,1.,0.)),h13(i+vec3(1.,1.,0.)),f.x),f.y),
             mix(mix(h13(i+vec3(0.,0.,1.)),h13(i+vec3(1.,0.,1.)),f.x),mix(h13(i+vec3(0.,1.,1.)),h13(i+vec3(1.,1.,1.)),f.x),f.y),f.z); }
// luz de estrellas no resueltas: grano fijo al cielo (escala de ~0,8' y ~0,25'), con picos dispersos
uniform float uGrano; // ajuste IAH: 0 = sin grano, 0,5 = suave (por defecto), 1 = como el prototipo
float grano(vec3 e){ float a=vn(e*5200.), b=vn(e*15000.+17.); return mix(1.0, 0.84+0.22*a+0.35*b*b*b, uGrano); }
vec3 tone(vec3 x){ return pow(max(x-uBlack,0.)/(1.-uBlack),vec3(1.18))*uGain; }
void main(){ vec3 d=normalize(vD); float altDeg=degrees(asin(clamp(d.z,-1.,1.)));
  if(altDeg<-1.5){ gl_FragColor=vec4(0.,0.,0.,1.); return; }
  vec3 bg=skyBg(d);
  vec3 hi=texture2D(uTex,vUV).rgb;
  // zoom intermedio: el ruido de Poisson del mapa se ve como "nieve"; se conserva el fondo
  // local (mip con sesgo) y solo los picos significativos (estrellas reales) por encima de él
  // pasada la resolución nativa de Gaia (1 texel > ~1,3 px) su textura se desvanece: las estrellas las pone
  // el catálogo Hipparcos/Tycho-2 y aquí queda solo la luz difusa local (mip) modulada por un grano fino procedural
  float fz=smoothstep(1.1,2.6,uMagF);
  vec3 mb=texture2D(uTex,vUV,2.4).rgb; float kd=max(0.65,smoothstep(0.45,1.1,uMag))*(1.-fz); // 8-nov: también sin aumento, el fondo difuso limpia el ruido de Poisson (cielo «sucio»)
  hi=mix(hi, mb*0.92+max(hi-mb-0.13,0.)*1.3, kd);
  if(fz>0.){ // luz difusa desde el mapa base de 2K (promediado desde 16K: sin ruido de Poisson) + grano fino procedural
    vec3 bas=texture2D(uBase, uTB.xy+vUV*uTB.zw).rgb; vec3 dif=bas*0.5*grano(normalize(vEq)); hi=mix(hi,dif,fz); }
  vec3 g=tone(hi);
  // con mucho aumento, el grano del mapa de Gaia es flujo de estrellas reales por píxel (1,3'):
  // se dibuja como puntos estelares en su posición, sobre el brillo difuso local
  float bl=dot(bg,vec3(.3,.5,.2)); g*= 1./(1.+bl*16.);        // el brillo del cielo apaga la Vía Láctea
  g*= transm(altDeg)*smoothstep(-0.5,3.,altDeg)*uNight;
  vec3 c=bg+g; c+= (hash12(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(c,uA); }`;
const VS_STAR = GLSL_COMMON + `
attribute vec3 aEq; attribute float aMag; attribute vec3 aCol; attribute float aPh;
uniform float uTime, uLim, uDpr, uZoom, uTw, uNightS, uSize, uMode, uDeep, uWt; varying vec3 vCol; varying float vI, vB, vK, vSpk, vPs, vSig;
void main(){ vec3 d=refr(uE2H*aEq); float altDeg=degrees(asin(clamp(d.z,-1.,1.)));
  vec3 c=uView*d; gl_Position=uProj*vec4(c,1.);
  if(altDeg<-0.2||c.z>0.){ gl_PointSize=0.; vI=0.; return; }
  float X=min(airmass(altDeg),38.); vec3 T=transm(altDeg); float m=aMag+0.21*(X-1.);
  float tw=1.; vec3 tc=vec3(1.);
  if(aPh>=0.){ float sc=min(0.75,0.045*pow(X,1.55))*uTw; float t=uTime;
    tw=1.+sc*(0.55*sin(t*(6.3+aPh*4.1)+aPh*21.)+0.35*sin(t*(11.7+aPh*3.3)+aPh*7.3)+0.25*sin(t*(23.1+aPh*2.)+aPh*3.1));
    float ch=clamp((X-2.5)/5.,0.,1.)*sc; tc=1.+ch*vec3(sin(t*9.+aPh*5.),sin(t*9.+aPh*5.+2.1),sin(t*9.+aPh*5.+4.2)); }
  float b=pow(10.,-0.4*(m-1.));
  vB=b; vI=clamp((uLim-m)/2.2,0.,1.)*uNightS*max(tw,0.)*uWt; vK=1.; vSpk=0.; vPs=0.; vSig=0.;
  vCol=aCol*T*tc;
  if(uDeep>0.5){ // catálogo profundo: brillo y tamaño por magnitud relativa al límite del campo (como un telescopio)
    float rel=uLim-m; float f=pow(10.,-0.4*(3.-rel));
    vI=clamp(1.4*pow(f,0.5),0.,1.7)*smoothstep(-0.3,0.7,rel)*uNightS*max(tw,0.)*uWt;
    vSpk=clamp((rel-4.5)/3.,0.,1.)*0.8; vK=1.+3.*vSpk; vB=f;
    // PSF en píxeles de pantalla: núcleo nítido (σ≈0,6 px) que crece suavemente con el brillo; el "seeing" lo ensancha un poco al titilar
    vSig=(0.52+0.30*pow(clamp(f,0.,60.),0.3))*uDpr*(0.95+0.05*tw);
    vPs=uMode<0.5 ? clamp(vSig*7.*vK,3.,96.) : 0.; gl_PointSize=vPs; return; }
  if(uMode<0.5){ gl_PointSize=clamp((2.4+5.2*pow(b,0.33))*uDpr*uZoom*uSize*(0.85+0.15*tw),1.5,64.); }
  else { gl_PointSize=clamp((26.+52.*pow(b,0.4))*uDpr*uZoom*(0.8+0.35*tw),0.,160.); vI*=smoothstep(0.08,1.2,b)*0.55; }
}`;
const FS_STAR = `precision highp float; uniform float uMode; uniform sampler2D uSpr; varying vec3 vCol; varying float vI, vB, vK, vSpk, vPs, vSig;
void main(){ if(vI<=0.003) discard;
  if(uMode<0.5&&vSig>0.){ vec2 q=(gl_PointCoord-.5)*vPs; float d2=dot(q,q);
    float core=exp(-d2/(2.*vSig*vSig)); float halo=0.04*exp(-sqrt(d2)/(vSig*3.))*clamp(vB*0.3,0.,1.);
    float L=vPs*0.28, w=vSig*0.55;
    float spk=vSpk*0.3*(exp(-abs(q.y)/w)*exp(-abs(q.x)/L)+exp(-abs(q.x)/w)*exp(-abs(q.y)/L))*(1.-smoothstep(vPs*.3,vPs*.5,max(abs(q.x),abs(q.y))));
    gl_FragColor=vec4(vCol*vI*(core+halo+spk),1.); return; }
  if(uMode<0.5){ vec2 p=gl_PointCoord-.5; float r2=dot(p,p)*4.;
    float core=exp(-r2*14.*vK*vK); float halo=exp(-sqrt(r2)*5.*vK)*clamp(vB*0.18,0.,0.55);
    // aristas de difracción sutiles (araña de 4 brazos) en las estrellas más brillantes del campo
    float spk=vSpk*(exp(-abs(p.y)*70.)*exp(-abs(p.x)*7.)+exp(-abs(p.x)*70.)*exp(-abs(p.y)*7.))*0.55;
    gl_FragColor=vec4(vCol*vI*(core*1.25+halo+spk),1.); }
  else { vec3 s=texture2D(uSpr,gl_PointCoord).rgb; gl_FragColor=vec4(s*vCol*vI,1.); } }`;
const VS_QUAD = `attribute vec2 aPos; uniform vec2 uC, uS; uniform float uRot; varying vec2 vP;
void main(){ vP=aPos; float c=cos(uRot), s=sin(uRot); vec2 p=vec2(c*aPos.x-s*aPos.y, s*aPos.x+c*aPos.y); gl_Position=vec4(uC+p*uS,0.,1.); }`;
const FS_MOON = `precision highp float; uniform sampler2D uTex; uniform vec3 uSunL; uniform float uBright, uEarth, uAA; uniform vec3 uExt; varying vec2 vP;
void main(){ float r2=dot(vP,vP); if(r2>1.) discard; float edge=1.-smoothstep(1.-uAA*2.,1.,sqrt(r2));
  vec3 n=vec3(vP, sqrt(1.-r2)); float lat=asin(n.y), lon=atan(n.x,n.z);
  vec3 alb=texture2D(uTex, vec2(.5+lon/6.2831853, .5-lat/3.1415927)).rgb;
  float mu0=dot(n,uSunL), mu=n.z; float ls= mu0>0. ? 2.*mu0/(mu0+mu+1e-4) : 0.; ls*=smoothstep(-0.015,0.03,mu0);
  vec3 c=alb*(ls*uBright*1.15 + uEarth*vec3(0.75,0.85,1.15))*uExt;
  gl_FragColor=vec4(c*edge, edge); }`;
const FS_SPRITE = `precision highp float; uniform sampler2D uTex; uniform vec3 uTint; varying vec2 vP;
void main(){ vec3 s=texture2D(uTex, vP*.5+.5).rgb; gl_FragColor=vec4(s*uTint,1.); }`;
const FS_COMET = `precision highp float; uniform float uT, uI; varying vec2 vP;   // vP.x: 0 cabeza → 1 punta de la cola
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x), f=fract(x); return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),smoothstep(0.,1.,f)); }
void main(){ float x=(vP.x+1.)*.5, y=vP.y;
  float yc=y-0.22*x*x;                                  // cola de polvo curva
  float dust=exp(-yc*yc/(0.02+0.11*x*x))*exp(-x*2.6)*(1.-x);
  float ion=exp(-y*y/(0.0006+0.004*x))*exp(-x*1.6)*(0.7+0.6*n1(x*28.-uT*0.6))*(1.-x);
  float r=length(vec2(x*7.,y*7.)); float coma=exp(-r*r*1.4)+0.35*exp(-r*1.2);
  vec3 c=dust*vec3(1.0,0.86,0.66)*0.55 + ion*vec3(0.45,0.7,1.0)*0.5 + coma*vec3(0.75,1.0,0.88)*0.6 + exp(-r*r*40.)*vec3(1.);
  gl_FragColor=vec4(c*uI,1.); }`;
const VS_FULL = `attribute vec2 aPos; varying vec2 vP; void main(){ vP=aPos; gl_Position=vec4(aPos,0.,1.); }`;
const FS_ATM = GLSL_COMMON + SKYFN + `
uniform mat3 uCam; uniform vec2 uTan; uniform float uTime, uCloud, uMoonB, uMoonAz, uMoonAlt, uLand, uEdif; uniform sampler2D uClouds, uSea; varying vec2 vP; // uEdif: altura de las torres (ajuste IAH: 0,4 sutil por defecto, 1 completo, 0 solo costa)
float sky(float az){
  // Relieve ilustrativo, simétrico en todos los rumbos y desactivado por defecto.
  float a=radians(az);
  return uEdif*(0.7+0.4*sin(a*5.)+0.24*cos(a*9.));
}
void main(){
  vec3 rc=normalize(vec3(vP.x*uTan.x, vP.y*uTan.y, -1.)); vec3 d=normalize(uCam*rc);
  float altDeg=degrees(asin(clamp(d.z,-1.,1.))); float az=mod(degrees(atan(d.x,d.y))+360.,360.);
  float hb=sky(az)*uLand;
  if(altDeg>=hb){                                    // cielo: solo nubes finas
    if(uCloud<=0.001||altDeg<0.2){ gl_FragColor=vec4(0.); return; }
    vec2 p=d.xy/max(d.z,0.035)*0.22 + vec2(uTime*0.0035, uTime*0.0012);
    float cl=texture2D(uClouds,p).r; cl=smoothstep(0.08,0.85,cl)*smoothstep(0.,7.,altDeg);
    float cm=dot(d,uMoonDir); vec3 band=texture2D(uGlow, vec2(fract(atan(d.x,d.y)/6.2831853+1.), clamp(altDeg/30.,0.,1.))).rgb;
    vec3 col=vec3(0.018,0.02,0.026)*(0.5+uNight) + band*0.5*(0.15+uLP)*uNight + uLP*uNight*vec3(0.07,0.045,0.03)
            + uMoonSky*vec3(0.55,0.62,0.75)*(0.18+1.2*exp((cm-1.)/0.02)) + uZen*(1.-uNight)*0.8 + uHor*(1.-uNight)*0.2;
    float a=cl*uCloud*0.8; gl_FragColor=vec4(col*a, a); return; }
  float prof=max(-altDeg,0.0001);
  vec3 suelo=vec3(0.012,0.018,0.023)*(0.6+0.6*(1.-uNight));
  suelo+=uMoonSky*vec3(0.03,0.04,0.05);
  vec3 c=mix(suelo,uHor,exp(-prof/0.65)*0.18);
  gl_FragColor=vec4(c,1.); }`;

/* ---------------- motor ---------------- */
function iniciar(canvas, lab, opt) {
  opt = opt || {}; const base = opt.base || "";
  let observador, relojLocal;
  function ubicacion(lugar) {
    if (!Number.isFinite(lugar?.latitud) || !Number.isFinite(lugar.longitud) || !lugar.huso) throw Error("Elige una ubicación antes de abrir el cielo 3D");
    relojLocal=new Intl.DateTimeFormat("es",{timeZone:lugar.huso,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"short"});
    observador={...lugar};
  }
  ubicacion(opt.observador);
  const eq2enuRows=t=>matrizHorizonte(t,observador);
  // reloj: real, o virtual (render offline determinista: cada cuadro avanza un paso fijo)
  const RJ = { v: false, p: 0, m: 0 }; const pnow = () => RJ.v ? RJ.p : performance.now(); const mnow = () => RJ.v ? RJ.m : Date.now();
  const movil = matchMedia("(pointer:coarse)").matches || Math.min(screen.width, screen.height) < 600;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance", preserveDrawingBuffer: !!opt.captura });
  if (!gl) throw new Error("WebGL no disponible");
  const lx = lab.getContext("2d");
    const cfg = { maxNivel: 1, cache: movil ? 16 : 32, luna: "luna/luna_2k.webp", dprMax: 2 };

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + "\n" + src.split("\n").map((l, i) => (i + 1) + ": " + l).join("\n")); return s; }
  function prog(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; const nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace(/\[0\]$/, "")] = gl.getUniformLocation(p, n); }
    const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < na; i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); } return { p, u, a }; }
  const P = { sky: prog(VS_SKY, FS_SKY), star: prog(VS_STAR, FS_STAR), moon: prog(VS_QUAD, FS_MOON), spr: prog(VS_QUAD, FS_SPRITE), comet: prog(VS_QUAD, FS_COMET), atm: prog(VS_FULL, FS_ATM) };

  function tex(img, opts) { opts = opts || {}; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    const pot = (img.width & (img.width - 1)) === 0 && (img.height & (img.height - 1)) === 0;
    if (pot && opts.mip !== false) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wr = opts.wrap && pot ? opts.wrap : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, opts.wrapT && pot ? opts.wrapT : gl.CLAMP_TO_EDGE); return t; }
  function blank() { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0])); return t; }
  // 8-nov: al terminar de cargar una textura (Vía Láctea HD, luna…) se vuelve a dibujar; con el reloj congelado no hay bucle que lo haga
  let redibPend = false; function redibujar() { sucio = true; if (!RJ.v || redibPend) return; redibPend = true; requestAnimationFrame(() => { redibPend = false; try { if (RJ.v) dibujar(RJ.p); } catch (e) { } }); }
  function cargar(src) { return new Promise((ok, mal) => { const im = new Image(); im.onload = () => { ok(im); Promise.resolve().then(redibujar); }; im.onerror = () => mal(new Error("no se pudo cargar " + src)); im.src = base + src; }); }

  const T = { base: blank(), glow: blank(), halo: blank(), spr: blank(), nubes: blank(), mar: blank(), luna: blank() };
  const listo = { base: false, luna: false };
  const cargas = [
    cargar("tiles/base.webp").then(im => { T.base = tex(im); listo.base = true; }),
    cargar("capas/halo.webp").then(im => { T.halo = tex(im, { mip: false }); }),
    cargar("capas/destello.webp").then(im => { T.spr = tex(im); }),
    cargar(cfg.luna).then(im => { T.luna = tex(im, { wrap: gl.REPEAT }); listo.luna = true; }),
  ];

  /* ---- geometría del cielo: esfera base + teselas ---- */
  function patch(ra0, ra1, de0, de1, nu, nv) { const v = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const ra = ra0 + (ra1 - ra0) * i / nu, de = de0 + (de1 - de0) * j / nv; const e = eqVec(ra, de); v.push(e[0], e[1], e[2], i / nu, j / nv); } return new Float32Array(v); }
  function grid(nu, nv) { const ix = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); } return new Uint16Array(ix); }
  const baseVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, baseVB); gl.bufferData(gl.ARRAY_BUFFER, patch(0, 360, 90, -90, 96, 48), gl.STATIC_DRAW);
  const baseIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, baseIB); const baseIx = grid(96, 48); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, baseIx, gl.STATIC_DRAW);
  const TG = 8, tileIB = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tileIB); const tileIx = grid(TG, TG); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tileIx, gl.STATIC_DRAW);
  const tiles = new Map(); let pendientes = 0, usoT = 0;
  function tileInfo(L, tx, ty) { const nx = 4 << L, ny = nx / 2; const ra0 = tx / nx * 360, ra1 = (tx + 1) / nx * 360, de0 = 90 - ty / ny * 180, de1 = 90 - (ty + 1) / ny * 180;
    const c = eqVec((ra0 + ra1) / 2, (de0 + de1) / 2); let rad = 0; for (const [ra, de] of [[ra0, de0], [ra1, de0], [ra0, de1], [ra1, de1], [(ra0 + ra1) / 2, de0], [(ra0 + ra1) / 2, de1]]) rad = Math.max(rad, Math.acos(Math.max(-1, Math.min(1, dot(c, eqVec(ra, de))))));
    return { L, tx, ty, ra0, ra1, de0, de1, c, rad, existe: L === 1 }; }
  const TI = {}; for (let L = 1; L <= 3; L++) { TI[L] = []; const nx = 4 << L; for (let ty = 0; ty < nx / 2; ty++) for (let tx = 0; tx < nx; tx++) TI[L].push(tileInfo(L, tx, ty)); }
  function pedir(ti) { const k = ti.L + "/" + ti.tx + "_" + ti.ty; let t = tiles.get(k); if (t) { t.uso = ++usoT; return t; }
    if (pendientes >= (RJ.v ? 96 : 6)) return null; pendientes++;
    t = { k, ti, uso: ++usoT, tex: null, vb: null }; tiles.set(k, t);
    cargar(`tiles/${ti.L}/${ti.tx}_${ti.ty}.webp`).then(im => { t.tex = tex(im); t.t0 = pnow(); t.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, t.vb); gl.bufferData(gl.ARRAY_BUFFER, patch(ti.ra0, ti.ra1, ti.de0, ti.de1, TG, TG), gl.STATIC_DRAW); pendientes--; sucio = true; podar(); })
      .catch(() => { pendientes--; t.fallo = true; });
    return t; }
  function podar() { if (tiles.size <= cfg.cache) return; const arr = [...tiles.values()].filter(t => t.tex).sort((a, b) => a.uso - b.uso); while (tiles.size > cfg.cache && arr.length) { const t = arr.shift(); gl.deleteTexture(t.tex); gl.deleteBuffer(t.vb); tiles.delete(t.k); } }

  /* ---- estrellas ---- */
  let ESTR = [], starVB = null, nStars = 0, brillantes = [];
  const datos = Promise.all([
    fetch(base + "datos/estrellas.b64").then(r => r.text()),
    fetch(base + "datos/planetas.json").then(r => r.json()),
    fetch(base + "datos/constelaciones.json").then(r => r.json()),
  ]).then(([b64, pl, co]) => {
    const b = atob(b64.trim()); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i + 5 < b.length; i += 6) { const g = k => b.charCodeAt(i + k); ESTR.push({ ra: ((g(0) << 8) | g(1)) / 65535 * 360, de: ((g(2) << 8) | g(3)) / 65535 * 180 - 90, m: g(4) / 30 - 1.5, bv: g(5) / 100 - .4, ph: rnd() }); }
    const v = []; for (const s of ESTR) { const e = eqVec(s.ra, s.de), c = bvRGB(s.bv); v.push(e[0], e[1], e[2], s.m, c[0], c[1], c[2], s.ph); }
    starVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starVB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); nStars = ESTR.length;
    brillantes = ESTR.filter(s => s.m < 1.6); PLD = pl; CONS = co; sucio = true; });
  let PLD = null, CONS = [];
  /* ---- catálogo profundo: Hipparcos (I/311) + Tycho-2 (I/259), 2,5 millones de estrellas ----
     A.bin: V<8 en todo el cielo (posiciones de 32 bits) · B/ y C/: V 8–10,5 y V≥10,5 en celdas de 15°
     (posiciones de 16 bits relativas a la celda: 0,8"). Se cargan bajo demanda según el campo y el límite. */
  const DEEP = { idx: null, A: null, nA: 0, cel: new Map(), pend: 0, uso: 0, max: movil ? 28 : 90, tierC: false };
  const fr = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  function vbEstrellas(n, ra, de, mq, bq, seed) { const v = new Float32Array(n * 8);
    for (let i = 0; i < n; i++) { const e = eqVec(ra(i), de(i)), c = bvRGB(bq[i] / 80 - .5), o = i * 8; v[o] = e[0]; v[o + 1] = e[1]; v[o + 2] = e[2]; v[o + 3] = mq[i] / 16 - 1.5; v[o + 4] = c[0]; v[o + 5] = c[1]; v[o + 6] = c[2]; v[o + 7] = fr(i + seed); }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); return vb; }
  const deepListo = Promise.all([fetch(base + "estrellas/indice.json").then(r => r.json()), fetch(base + "estrellas/A.bin").then(r => r.arrayBuffer())]).then(([ix, ab]) => {
    DEEP.idx = ix; const n = new DataView(ab).getUint32(0, true); const ra = new Uint32Array(ab, 4, n), de = new Uint32Array(ab, 4 + 4 * n, n), mq = new Uint8Array(ab, 4 + 8 * n, n), bq = new Uint8Array(ab, 4 + 9 * n, n);
    DEEP.A = vbEstrellas(n, i => ra[i] / 4294967295 * 360, i => de[i] / 4294967295 * 180 - 90, mq, bq, 0); DEEP.nA = n; sucio = true; }).catch(e => console.warn("catálogo profundo no disponible", e));
  const CELI = []; // geometría de las celdas de 15°
  for (let cx = 0; cx < 24; cx++) for (let cy = 0; cy < 12; cy++) { const ra0 = cx * 15, ra1 = ra0 + 15, de0 = cy * 15 - 90, de1 = de0 + 15; const c = eqVec(ra0 + 7.5, (de0 + de1) / 2); let rad = 0;
    for (const [ra, de] of [[ra0, de0], [ra1, de0], [ra0, de1], [ra1, de1], [ra0 + 7.5, de0], [ra0 + 7.5, de1]]) rad = Math.max(rad, Math.acos(Math.max(-1, Math.min(1, dot(c, eqVec(ra, de)))))); CELI.push({ cx, cy, c, rad }); }
  function pedirCelda(tier, ce) { const k = tier + "/" + ce.cx + "_" + ce.cy; let t = DEEP.cel.get(k); if (t) { t.uso = ++DEEP.uso; return t; }
    if (!DEEP.idx || !DEEP.idx[tier]?.[ce.cx + "_" + ce.cy] || DEEP.pend >= (RJ.v ? 48 : 4)) return null; DEEP.pend++;
    t = { k, uso: ++DEEP.uso, vb: null, n: 0 }; DEEP.cel.set(k, t);
    fetch(base + "estrellas/" + k + ".bin").then(r => { if (!r.ok) throw new Error(k); return r.arrayBuffer(); }).then(ab => { const n = new DataView(ab).getUint32(0, true);
      const u = new Uint16Array(ab, 4, n), v = new Uint16Array(ab, 4 + 2 * n, n), mq = new Uint8Array(ab, 4 + 4 * n, n), bq = new Uint8Array(ab, 4 + 5 * n, n);
      t.vb = vbEstrellas(n, i => ce.cx * 15 + u[i] / 65535 * 15, i => ce.cy * 15 - 90 + v[i] / 65535 * 15, mq, bq, ce.cx * 977 + ce.cy * 131 + (tier === "C" ? 5e5 : 0)); t.n = n; DEEP.pend--; redibujar(); podarCeldas(); })
      .catch(() => { DEEP.pend--; t.fallo = true; });
    return t; }
  function podarCeldas() { if (DEEP.cel.size <= DEEP.max) return; const arr = [...DEEP.cel.values()].filter(t => t.vb).sort((a, b) => a.uso - b.uso); while (DEEP.cel.size > DEEP.max && arr.length) { const t = arr.shift(); gl.deleteBuffer(t.vb); DEEP.cel.delete(t.k); } }
  const PLAN = [["Venus", -4.2, [1, .965, .88]], ["Júpiter", -2.3, [1, .95, .84]], ["Marte", .8, [1, .7, .54]], ["Saturno", .8, [1, .91, .7]], ["Mercurio", 0, [.95, .93, .9]]];
  function etParts(d) {
    const o=Object.fromEntries(relojLocal.formatToParts(d).map(p=>[p.type,p.value]));
    const iso=o.year+"-"+o.month+"-"+o.day;
    return {iso,hora:o.hour+":"+o.minute+" "+o.timeZoneName,dow:new Date(iso+"T12:00:00Z").getUTCDay(),dia:+o.day,mes:+o.month-1,anio:+o.year};
  }
  function planetas(t) { if (!PLD) return []; const d0 = Date.parse(PLD.desde + "T17:00:00Z"); const f = (t - d0) / 86400000; const i = Math.floor(f), fr = f - i; if (i < 0 || i >= PLD.n - 1) return [];
    const out = []; for (const [n, m, col] of PLAN) { const a = PLD.lon[n][i], b = PLD.lon[n][i + 1]; if (a == null) continue; let dl = (b == null ? a : b) - a; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; out.push({ n, lon: n360(a + dl * fr), m, col }); } return out; }

  /* ---- buffers auxiliares ---- */
  const quadVB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadVB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const dynVB = gl.createBuffer();

  /* ---- estado de la vista ---- */
  const S = { az: 160, alt: 22, fov: 90, offsetMs: 0, nombres: true, lineas: true, nubes: 0, lp: 0, cometa: null, gyro: false, auto: true, grano: opt.grano != null ? opt.grano : 0, edif: opt.edificios != null ? opt.edificios : 0 };
  let camRows = null, qCur = null, qTgt = null; // modo giroscopio: cuaterniones cámara→ENU
  let W = 1, H = 1, dpr = 1, sucio = true, t0 = pnow(), cur = {};
  function rs() { // opt.tam = [ancho, alto] fija la resolución interna (p. ej. 3840×2160 para grabar), sea cual sea la pantalla
    if (opt.tam) { W = canvas.width = opt.tam[0]; H = canvas.height = opt.tam[1]; dpr = W / Math.max(1, canvas.clientWidth || W / 2); lab.width = W; lab.height = H; sucio = true; return; }
    dpr = Math.min(cfg.dprMax, Math.max(1, devicePixelRatio || 1)) * (S.calidad || 1); const w = canvas.clientWidth, h = canvas.clientHeight; W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr); lab.width = W; lab.height = H; sucio = true; }
  addEventListener("resize", rs); rs();

  function camara() { // filas de la matriz cámara→ENU (columnas = derecha, arriba, atrás)
    if (S.gyro && qCur) { const M = qToRows(qCur); return M; }
    const f = enuFromAltAz(S.alt, S.az), r = norm([Math.cos(S.az * R), -Math.sin(S.az * R), 0]), u = cross(r, f);
    return [[r[0], u[0], -f[0]], [r[1], u[1], -f[1]], [r[2], u[2], -f[2]]]; }
  function fovY() { const a = W / H; return H >= W ? S.fov : 2 * Math.atan(Math.tan(S.fov * R / 2) / a) * D; }
  function proyMat() { const fy = fovY() * R, f = 1 / Math.tan(fy / 2), a = W / H, n = .01, fa = 10; return new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); }
  function proyectar(enu) { const C = camRows; const c = [C[0][0] * enu[0] + C[1][0] * enu[1] + C[2][0] * enu[2], C[0][1] * enu[0] + C[1][1] * enu[1] + C[2][1] * enu[2], C[0][2] * enu[0] + C[1][2] * enu[1] + C[2][2] * enu[2]];
    if (c[2] >= -1e-3) return null; const ty = Math.tan(fovY() * R / 2), tx = ty * W / H; const x = (c[0] / -c[2]) / tx, y = (c[1] / -c[2]) / ty; return [(x + 1) / 2 * W, (1 - y) / 2 * H, x, y]; }

  /* ---- cálculo astronómico del instante ---- */
  function calcular(t) {
    const M = eq2enuRows(t), S_ = sol(t), se = ecl2eq(S_.lon, 0, S_.eps), sunE = mv(M, eqVec(se.ra, se.de));
    const Lu = luna(t), le = ecl2eq(Lu.lon, Lu.lat, Lu.eps); let mE = mv(M, eqVec(le.ra, le.de));
    { const a = altAzFromEnu(mE); mE = enuFromAltAz(a.alt - .95 * Math.cos(a.alt * R) * (60.27 / Lu.dist), a.az); } // paralaje topocéntrico
    const psi = Math.acos(Math.cos(Lu.lat * R) * Math.cos((Lu.lon - Lu.sun) * R)); const k = (1 - Math.cos(psi)) / 2;
    const pl = planetas(t).map(p => { const e = ecl2eq(p.lon, 0, S_.eps); const v = eqVec(e.ra, e.de); return { ...p, eq: v, enu: mv(M, v) }; });
    const sun = altAzFromEnu(sunE), moon = altAzFromEnu(mE);
    const noche = Math.max(0, Math.min(1, (-sun.alt - 4) / 12));
    const moonUp = Math.max(0, Math.min(1, (moon.alt + 1) / 8));
    return { t, M, sunE, sun, mE, moon, k, crec: n360(Lu.lon - Lu.sun) < 180, pl, noche, moonUp, dist: Lu.dist, eps: S_.eps }; }

  /* ---- giroscopio ---- */
  const sensor = { estado: "apagado", msg: "", ultimo: 0, offset: null, fuente: null };
  let qDispositivo=null, anguloAndroid=null, relojSensor, versionSensor=0;
  function orientarPantalla() {
    if (!qDispositivo) return;
    const angulo=anguloAndroid??screen.orientation?.angle??window.orientation??0;
    qTgt=qMul(qDispositivo,qAxis([0,0,1],-angulo*R));
    if (!qCur) qCur=qTgt.slice();
    sucio=true;
  }
  function poseSensor(q, fuente, angulo=null) {
    if (!S.gyro) return;
    sensor.ultimo=pnow();qDispositivo=q;anguloAndroid=angulo;orientarPantalla();
    if(sensor.estado==="activo"&&sensor.fuente===fuente)return;
    clearTimeout(relojSensor);sensor.estado="activo";sensor.fuente=fuente;
    sensor.msg=fuente==="android"?"Cielo alineado con la brújula y el norte geográfico.":"Cielo orientado por la brújula del navegador. La precisión depende de su calibración.";
    opt.onSensor?.(sensor);
  }
  function onOri(e, absEvt) {
    if (!S.gyro||sensor.fuente==="android"||![e.alpha,e.beta,e.gamma].every(Number.isFinite)) return;
    const ios=Number.isFinite(e.webkitCompassHeading)&&e.webkitCompassHeading>=0&&e.webkitCompassAccuracy!==-1;
    if (!absEvt&&!e.absolute&&!ios) return;
    let {alpha,beta,gamma}=e;
    if (ios&&!e.absolute&&!absEvt) {
      const absA = n360(360 - e.webkitCompassHeading); const off = n360(absA - alpha);
      if (sensor.offset == null) sensor.offset = off; else { let dd = off - sensor.offset; if (dd > 180) dd -= 360; if (dd < -180) dd += 360; sensor.offset = n360(sensor.offset + dd * .04); }
      alpha = n360(alpha + sensor.offset);
    }
    const q=qMul(qMul(qAxis([0,0,1],alpha*R),qAxis([1,0,0],beta*R)),qAxis([0,1,0],gamma*R));
    poseSensor(q,"web");
  }
  function onAndroid({detail}) {
    if (!window.OrbitalOrientacionAndroid) return;
    const {q,declinacion,angulo}=detail??{};
    if(!Array.isArray(q)||q.length!==4||!q.every(Number.isFinite)||!Number.isFinite(declinacion)||!Number.isFinite(angulo))return;
    const n=Math.hypot(...q);if(n<.5)return;
    // La declinación es hacia el este. En ENU corresponde a girar Z en sentido horario.
    poseSensor(qMul(qAxis([0,0,1],-declinacion*R),q.map(x=>x/n)),"android",angulo);
  }
  const hAbs = e => onOri(e, true), hRel = e => onOri(e, false);
  function politicaBloquea() { try { const fp = document.permissionsPolicy || document.featurePolicy; if (fp && fp.allowsFeature) { for (const f of ["accelerometer", "gyroscope", "magnetometer"]) if (fp.allowedFeatures && fp.allowedFeatures().indexOf(f) < 0 && !fp.allowsFeature(f)) return f; } } catch (e) { } return null; }
  const enIframe = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  async function activarGiro() {
    const version=++versionSensor, puente=window.OrbitalOrientacionAndroid;
    const fin = (estado, msg) => { sensor.estado = estado; sensor.msg = msg; if (estado !== "activo" && estado !== "esperando") { S.gyro = false; quitar(); } if (opt.onSensor) opt.onSensor(sensor); return sensor; };
    if (!puente&&typeof DeviceOrientationEvent === "undefined") return fin("sin-sensor", "Este dispositivo no tiene sensor de orientación. Arrastra para mirar el cielo.");
    if (!puente&&politicaBloquea()) return fin("bloqueado", "El navegador bloquea la brújula en esta ventana. Abre Universo directamente o arrastra con el dedo.");
    if (!puente&&typeof DeviceOrientationEvent.requestPermission === "function") {
      let r; try { r = await DeviceOrientationEvent.requestPermission(true); } catch { return fin("bloqueado", "No se pudo pedir permiso para la brújula. Arrastra para mirar el cielo."); }
      if(version!==versionSensor)return sensor;
      if (r !== "granted") return fin("denegado", "Sin permiso para usar el movimiento del teléfono. Puedes activarlo en Ajustes › Safari › Movimiento y orientación. Mientras tanto, arrastra para mirar.");
    }
    S.gyro=true;S.auto=false;vel={az:0,alt:0};sensor.offset=null;sensor.fuente=null;
    qCur=qTgt=qDispositivo=null;anguloAndroid=null;sensor.ultimo=0;
    fin("esperando","Buscando rumbo de la brújula…");
    addEventListener("deviceorientationabsolute", hAbs); addEventListener("deviceorientation", hRel);
    addEventListener("orbital-orientacion-android",onAndroid);
    addEventListener("orientationchange",orientarPantalla);screen.orientation?.addEventListener("change",orientarPantalla);
    if(puente)try{puente.activar(observador.latitud,observador.longitud)}catch{}
    relojSensor=setTimeout(()=>{if(version===versionSensor&&sensor.estado==="esperando")fin("sin-datos","No llegó un rumbo absoluto de la brújula. Arrastra con el dedo para mirar el cielo.")},4000);
    return sensor;
  }
  function quitar() {
    clearTimeout(relojSensor);
    removeEventListener("deviceorientationabsolute",hAbs);removeEventListener("deviceorientation",hRel);
    removeEventListener("orbital-orientacion-android",onAndroid);
    removeEventListener("orientationchange",orientarPantalla);screen.orientation?.removeEventListener("change",orientarPantalla);
    try{window.OrbitalOrientacionAndroid?.desactivar()}catch{}
  }
  function desactivarGiro(){
    ++versionSensor;
    if(S.gyro&&qCur){const C=qToRows(qCur),a=altAzFromEnu([-C[0][2],-C[1][2],-C[2][2]]);S.az=a.az;S.alt=Math.max(-25,Math.min(89.5,a.alt))}
    if(S.gyro)quitar();S.gyro=false;sensor.estado="apagado";sensor.fuente=null;sensor.msg="";
    opt.onSensor?.(sensor);sucio=true;
  }
  addEventListener("pagehide",desactivarGiro);

  /* ---- interacción ---- */
  const ptrs = new Map(); let pinch = null, vel = { az: 0, alt: 0 }, ultimoMov = 0;
  canvas.style.touchAction = "none";
  canvas.addEventListener("pointerdown", e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); vel = { az: 0, alt: 0 }; S.auto = false; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), fov: S.fov }; } });
  canvas.addEventListener("pointermove", e => { const p = ptrs.get(e.pointerId); if (!p) return;
    if (ptrs.size === 1 && !S.gyro) { const k = fovY() / canvas.clientHeight; const dx = (e.clientX - p.x) * k, dy = (e.clientY - p.y) * k; S.az = n360(S.az - dx / Math.max(.25, Math.cos(S.alt * R))); S.alt = Math.max(-25, Math.min(89.5, S.alt + dy)); const now = pnow(), dt = Math.max(8, now - ultimoMov); vel = { az: -dx / Math.max(.25, Math.cos(S.alt * R)) / dt * 16, alt: dy / dt * 16 }; ultimoMov = now; }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); S.fov = Math.max(2, Math.min(100, pinch.fov * pinch.d / Math.max(10, d))); vel = { az: 0, alt: 0 }; }
    sucio = true; });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (pnow() - ultimoMov > 80) vel = { az: 0, alt: 0 }; };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", e => { e.preventDefault(); S.fov = Math.max(2, Math.min(100, S.fov * Math.pow(1.0015, e.deltaY))); sucio = true; }, { passive: false });
  canvas.addEventListener("dblclick", e => { S.fov = Math.max(2, S.fov / 2.2); sucio = true; });

  /* ---- dibujo ---- */
  let ultimo = pnow(), fpsAcc = [], estrellasVis = [];
  function uSky(p, C) {
    const [zen, hor] = cieloCol(C.sun.alt); const nf = C.noche;
    gl.uniform3fv(p.u.uZen, zen.map(v => v * (nf > .5 ? .6 : 1))); gl.uniform3fv(p.u.uHor, hor.map(v => v * (nf > .5 ? .55 : 1)));
    gl.uniform1f(p.u.uNight, nf); gl.uniform1f(p.u.uLP, S.lp);
    gl.uniform1f(p.u.uMoonSky, Math.pow(C.k, 1.6) * C.moonUp * .55 * (1 - .7 * Math.max(0, Math.min(1, (C.sun.alt + 6) / 10))));
    gl.uniform1f(p.u.uSunGlow, Math.max(0, 1 - Math.abs(C.sun.alt + 3) / 15) * (C.sun.alt < 15 ? 1 : 0));
    gl.uniform3fv(p.u.uMoonDir, C.mE); gl.uniform3fv(p.u.uSunDir, C.sunE);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.glow); gl.uniform1i(p.u.uGlow, 1); }
  function frame(now) {
    requestAnimationFrame(frame);
    if (RJ.v) return; dibujar(now); }
  function dibujar(now) {
    const dtf = now - ultimo; ultimo = now; fpsAcc.push(dtf); if (fpsAcc.length > 90) fpsAcc.shift();
    if (document.hidden && !RJ.v) return;
    if (S.pausa && !RJ.v) return; // IAH: el cielo 3D se pausa del todo mientras el modo cielo está cerrado
    // inercia y giroscopio
    if (!S.gyro && !ptrs.size && (Math.abs(vel.az) + Math.abs(vel.alt)) > .002) { S.az = n360(S.az + vel.az); S.alt = Math.max(-25, Math.min(89.5, S.alt + vel.alt)); vel.az *= .92; vel.alt *= .92; }
    if (S.gyro && qTgt) { const k = 1 - Math.exp(-dtf / 70); qCur = qSlerp(qCur, qTgt, k); }
    const t = mnow() + S.offsetMs; const C = calcular(t); cur = C;
    if (S.auto && !S.gyro) { S.az = C.moon.alt > 8 ? C.moon.az : (C.sun.alt > -6 && C.sun.alt < 12 ? C.sun.az : S.az); }
    camRows = camara(); { const fw = altAzFromEnu([-camRows[0][2], -camRows[1][2], -camRows[2][2]]); cur.vista = { az: fw.az, alt: fw.alt }; cur._az = fw.az; }
    const Pm = proyMat(), View = toGL3([[camRows[0][0], camRows[1][0], camRows[2][0]], [camRows[0][1], camRows[1][1], camRows[2][1]], [camRows[0][2], camRows[1][2], camRows[2][2]]]), E2H = toGL3(C.M);
    gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    // 1) cielo: Gaia (esfera base + teselas visibles de más resolución)
    { const p = P.sky; gl.useProgram(p.p); gl.uniformMatrix3fv(p.u.uE2H, false, E2H); gl.uniformMatrix3fv(p.u.uView, false, View); gl.uniformMatrix4fv(p.u.uProj, false, Pm); uSky(p, C);
      const gain = 1.9 * (1 - .35 * S.lp); gl.uniform1f(p.u.uGain, gain); if (p.u.uGrano != null) gl.uniform1f(p.u.uGrano, S.grano); gl.uniform1f(p.u.uBlack, .11); gl.uniform1f(p.u.uA, 1); gl.uniform1f(p.u.uMagF, (H / fovY()) / ((2048 << cfg.maxNivel) / 360));
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, T.base); gl.uniform1i(p.u.uBase, 4); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.u.uTex, 0); gl.uniform4f(p.u.uTB, 0, 0, 1, 1);
      const bind = vb => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(p.a.aEq); gl.vertexAttribPointer(p.a.aEq, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(p.a.aUV); gl.vertexAttribPointer(p.a.aUV, 2, gl.FLOAT, false, 20, 12); };
      const pxDeg0 = H / fovY(); gl.uniform1f(p.u.uDprS, dpr); gl.uniform2f(p.u.uN, 2048, 1024); gl.uniform1f(p.u.uMag, pxDeg0 / (2048 / 360));
      // nivel necesario: píxeles de pantalla por grado vs. píxeles de textura por grado
      const pxDeg = H / fovY(); let Lneed = Math.ceil(Math.log2(pxDeg * 360 / 2048 / 1.15)); Lneed = Math.max(0, Math.min(cfg.maxNivel, Lneed));
      const fwd = [-camRows[0][2], -camRows[1][2], -camRows[2][2]]; const half = Math.atan(Math.tan(fovY() * R / 2) * Math.hypot(1, W / H)) + 2 * R;
      const Mt = C.M; const fwdEq = [Mt[0][0] * fwd[0] + Mt[1][0] * fwd[1] + Mt[2][0] * fwd[2], Mt[0][1] * fwd[0] + Mt[1][1] * fwd[1] + Mt[2][1] * fwd[2], Mt[0][2] * fwd[0] + Mt[1][2] * fwd[1] + Mt[2][2] * fwd[2]];
      const enVista = ti => Math.acos(Math.max(-1, Math.min(1, dot(fwdEq, ti.c)))) <= half + ti.rad;
      // sin sobredibujo: si todas las teselas visibles del nivel fino están cargadas (y no se ve el casquete sur sin teselas),
      // no se dibujan ni la esfera base ni los niveles intermedios; cada píxel del cielo se sombrea una sola vez
      const fin = Lneed >= 1 ? TI[Lneed].filter(enVista) : []; let completo = Lneed >= 1, faltan = 0;
      const alfa = tl => RJ.v ? 1 : Math.min(1, (pnow() - (tl.t0 || 0)) / 450);
      for (const ti of fin) { if (!ti.existe) { completo = false; continue; } const tl = pedir(ti); if (!tl || !tl.tex) { completo = false; faltan++; } else if (alfa(tl) < 1) completo = false; }
      cur.tilesFaltan = faltan;
      if (!completo) { gl.bindTexture(gl.TEXTURE_2D, T.base); bind(baseVB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, baseIB); gl.drawElements(gl.TRIANGLES, baseIx.length, gl.UNSIGNED_SHORT, 0); }
      let nt = 0; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tileIB);
      for (let L = completo ? Lneed : 1; L <= Lneed; L++) for (const ti of (L === Lneed ? fin : TI[L])) { if (!ti.existe) continue; if (L !== Lneed && !enVista(ti)) continue;
        const tl = tiles.get(ti.L + "/" + ti.tx + "_" + ti.ty); if (!tl || !tl.tex) continue; tl.uso = ++usoT;
        const a = alfa(tl); if (a < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); sucio = true; } else gl.disable(gl.BLEND);
        const nxT = 4 << L; gl.uniform4f(p.u.uTB, ti.tx / nxT, ti.ty / (nxT / 2), 1 / nxT, 2 / nxT);
        gl.uniform1f(p.u.uA, a); gl.uniform2f(p.u.uN, 512, 512); gl.uniform1f(p.u.uMag, pxDeg0 / ((2048 << L) / 360)); gl.bindTexture(gl.TEXTURE_2D, tl.tex); bind(tl.vb); gl.drawElements(gl.TRIANGLES, tileIx.length, gl.UNSIGNED_SHORT, 0); nt++; }
      gl.disable(gl.BLEND); gl.uniform1f(p.u.uA, 1);
      cur.nivel = Lneed; cur.teselas = nt; }
    gl.enable(gl.BLEND);
    // 2) estrellas (puntos) y destellos de las más brillantes
    const lim = Math.min(6.4, 6.3 - 2.6 * S.lp - 1.6 * Math.pow(C.k, 1.4) * C.moonUp - (1 - C.noche) * 8 + 1.0 * Math.max(0, Math.min(1, Math.log2(60 / S.fov) / 4)));
    const zoom = Math.max(1, Math.min(2.4, Math.pow(60 / S.fov, .28)));
    const tsec = (now - t0) / 1000;
    const pStar = P.star; gl.useProgram(pStar.p); gl.uniformMatrix3fv(pStar.u.uE2H, false, E2H); gl.uniformMatrix3fv(pStar.u.uView, false, View); gl.uniformMatrix4fv(pStar.u.uProj, false, Pm);
    gl.uniform1f(pStar.u.uTime, tsec); gl.uniform1f(pStar.u.uLim, lim); gl.uniform1f(pStar.u.uDpr, dpr); gl.uniform1f(pStar.u.uZoom, zoom); gl.uniform1f(pStar.u.uTw, 1); gl.uniform1f(pStar.u.uNightS, Math.max(.0, Math.min(1, C.noche * 1.3 + .05))); gl.uniform1f(pStar.u.uSize, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.spr); gl.uniform1i(pStar.u.uSpr, 0);
    gl.blendFunc(gl.ONE, gl.ONE);
    const bindStar = (vb) => { gl.bindBuffer(gl.ARRAY_BUFFER, vb); const st = 32; gl.enableVertexAttribArray(pStar.a.aEq); gl.vertexAttribPointer(pStar.a.aEq, 3, gl.FLOAT, false, st, 0); gl.enableVertexAttribArray(pStar.a.aMag); gl.vertexAttribPointer(pStar.a.aMag, 1, gl.FLOAT, false, st, 12); gl.enableVertexAttribArray(pStar.a.aCol); gl.vertexAttribPointer(pStar.a.aCol, 3, gl.FLOAT, false, st, 16); gl.enableVertexAttribArray(pStar.a.aPh); gl.vertexAttribPointer(pStar.a.aPh, 1, gl.FLOAT, false, st, 28); };
    gl.uniform1f(pStar.u.uDeep, 0); const tz = Math.max(0, Math.min(1, (30 - S.fov) / 15)); gl.uniform1f(pStar.u.uWt, 1 - tz);
    if (starVB && tz < 1) { bindStar(starVB); gl.uniform1f(pStar.u.uMode, 0); gl.drawArrays(gl.POINTS, 0, nStars); gl.uniform1f(pStar.u.uMode, 1); gl.drawArrays(gl.POINTS, 0, nStars); }
    gl.uniform1f(pStar.u.uWt, 1);
    // catálogo profundo (Hipparcos + Tycho-2): límite que crece con el aumento, como en unos prismáticos o un telescopio
    { const base0 = 6.25 - 2.4 * S.lp - 1.5 * Math.pow(C.k, 1.4) * C.moonUp - (1 - C.noche) * 8;
      let limD = base0 + 2.9 * Math.max(0, Math.log(50 / S.fov)); limD = Math.min(limD, movil ? 11.2 : 12.6); cur.limD = limD;
      const fwdS = [-camRows[0][2], -camRows[1][2], -camRows[2][2]], Mt = C.M; const fq = [Mt[0][0] * fwdS[0] + Mt[1][0] * fwdS[1] + Mt[2][0] * fwdS[2], Mt[0][1] * fwdS[0] + Mt[1][1] * fwdS[1] + Mt[2][1] * fwdS[2], Mt[0][2] * fwdS[0] + Mt[1][2] * fwdS[1] + Mt[2][2] * fwdS[2]];
      const half = Math.atan(Math.tan(fovY() * R / 2) * Math.hypot(1, W / H)) + 1 * R;
      gl.uniform1f(pStar.u.uDeep, 1); gl.uniform1f(pStar.u.uLim, limD); gl.uniform1f(pStar.u.uMode, 0);
      // con aumento, las estrellas brillantes del catálogo de la app pasan a la misma ley que el catálogo profundo (fundido 30°→15°)
      if (starVB && tz > 0) { gl.uniform1f(pStar.u.uWt, tz); bindStar(starVB); gl.drawArrays(gl.POINTS, 0, nStars); gl.uniform1f(pStar.u.uWt, 1); }
      let nd = 0, celFaltan = 0; if (DEEP.A && limD > 5) { bindStar(DEEP.A); gl.drawArrays(gl.POINTS, 0, DEEP.nA); nd += DEEP.nA; }
      for (const tier of ["B", "C"]) { if (limD < (tier === "B" ? 7.6 : 10.1)) continue; if (tier === "C" && movil && S.fov > 6) continue;
        for (const ce of CELI) { if (Math.acos(Math.max(-1, Math.min(1, dot(fq, ce.c)))) > half + ce.rad) continue; const t = pedirCelda(tier, ce); if (!t || !t.vb) { if (DEEP.idx && DEEP.idx[tier][ce.cx + "_" + ce.cy] && !(t && t.fallo)) celFaltan++; continue; } t.uso = ++DEEP.uso; bindStar(t.vb); gl.drawArrays(gl.POINTS, 0, t.n); nd += t.n; } }
      cur.estrellasDeep = nd; cur.celFaltan = celFaltan; gl.uniform1f(pStar.u.uDeep, 0); gl.uniform1f(pStar.u.uLim, lim); }
    // planetas (sin titilar: aPh = -1) y su destello
    { const v = []; for (const p of C.pl) v.push(p.eq[0], p.eq[1], p.eq[2], p.m, p.col[0], p.col[1], p.col[2], -1); if (C.pl.length) { gl.bindBuffer(gl.ARRAY_BUFFER, dynVB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); bindStar(dynVB); gl.uniform1f(pStar.u.uSize, 1.35); gl.uniform1f(pStar.u.uMode, 0); gl.drawArrays(gl.POINTS, 0, C.pl.length); gl.uniform1f(pStar.u.uMode, 1); gl.drawArrays(gl.POINTS, 0, C.pl.length); } }
    // 3) cometa (recorrido de bienvenida)
    if (S.cometa) dibujarCometa(C, tsec);
    // 4) Luna: halo + disco texturizado con su fase real
    cur.mq = null;
    { const md = refr(C.mE); const q = proyectar(md); const rad = 0.2591 * (60.27 / C.dist) * R;
      if (q && C.moon.alt > -2) {
        const ty = Math.tan(fovY() * R / 2); const rNdcY = Math.tan(rad) / ty, rNdcX = rNdcY * H / W; const rPx = rNdcY * H / 2;
        // norte de la Luna ≈ polo norte de la eclíptica
        const pole = mv(C.M, eqVec(270, 90 - C.eps)); const zc = md.map(v => -v); const yN = norm(pole.map((v, i) => v - dot(pole, md) * md[i])); const xN = cross(yN, zc);
        const q2 = proyectar(norm(md.map((v, i) => v + yN[i] * .01))); const rot = q2 ? Math.atan2(-(q2[1] - q[1]), q2[0] - q[0]) - Math.PI / 2 : 0;
        const sunL = [dot(C.sunE, xN), dot(C.sunE, yN), dot(C.sunE, zc)];
        const alt = C.moon.alt, X = Math.min(38, 1 / (Math.sin(Math.max(alt, 0) * R) + .50572 * Math.pow(Math.max(alt, 0) + 6.07995, -1.6364)));
        const ext = [.14, .21, .36].map(k => Math.pow(10, -.4 * k * (X - 1))); const day = Math.max(0, Math.min(1, (C.sun.alt + 4) / 10));
        gl.bindBuffer(gl.ARRAY_BUFFER, quadVB);
        // halo (Runway), aditivo, más fuerte con la Luna llena
        { const p = P.spr; gl.useProgram(p.p); gl.enableVertexAttribArray(p.a.aPos); gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
          const hs = 1 / 0.155 * 1.0; gl.uniform2f(p.u.uC, q[2], q[3]); gl.uniform2f(p.u.uS, rNdcX * hs * 2.2, rNdcY * hs * 2.2); gl.uniform1f(p.u.uRot, 0);
          const resp = 1 + .07 * Math.sin(tsec * .55) + .035 * Math.sin(tsec * 1.37 + 1.1); // halo que respira suavemente
          const hi = Math.pow(C.k, 1.3) * (0.32 + 0.5 * S.nubes) * (1 - .8 * day) * Math.min(1, (alt + 2) / 4) * resp * Math.max(.18, Math.min(1, S.fov / 25)); gl.uniform3fv(p.u.uTint, ext.map(e => e * hi));
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.halo); gl.uniform1i(p.u.uTex, 0); gl.blendFunc(gl.ONE, gl.ONE); if (hi > .002) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        { const p = P.moon; gl.useProgram(p.p); gl.enableVertexAttribArray(p.a.aPos); gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
          gl.uniform2f(p.u.uC, q[2], q[3]); gl.uniform2f(p.u.uS, rNdcX, rNdcY); gl.uniform1f(p.u.uRot, rot); gl.uniform3fv(p.u.uSunL, sunL);
          gl.uniform1f(p.u.uBright, 1.0 + 2.2 * (1 - Math.max(0, Math.min(1, (rPx - 4) / 40)))); gl.uniform1f(p.u.uEarth, .045 * (1 - C.k) * C.noche); gl.uniform3fv(p.u.uExt, ext); gl.uniform1f(p.u.uAA, Math.min(.5, 1.2 / Math.max(1, rPx)));
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.luna); gl.uniform1i(p.u.uTex, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (listo.luna) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        cur.mq = q; cur.moonPx = rPx; cur.moonRot = rot; }
    }
    // 5) atmósfera inferior: nubes finas, mar, edificios y bruma del horizonte
    { const p = P.atm; gl.useProgram(p.p); uSky(p, C); gl.uniformMatrix3fv(p.u.uCam, false, toGL3(camRows)); const ty = Math.tan(fovY() * R / 2); gl.uniform2f(p.u.uTan, ty * W / H, ty);
      gl.uniform1f(p.u.uTime, tsec); gl.uniform1f(p.u.uCloud, S.nubes * Math.max(0, Math.min(1, (S.fov - 4) / 14))); gl.uniform1f(p.u.uLand, 1); if (p.u.uEdif != null) gl.uniform1f(p.u.uEdif, S.edif);
      gl.uniform1f(p.u.uMoonB, Math.pow(C.k, 1.2) * C.moonUp * (1 - Math.max(0, Math.min(1, (C.sun.alt + 6) / 10)))); gl.uniform1f(p.u.uMoonAz, C.moon.az); gl.uniform1f(p.u.uMoonAlt, C.moon.alt);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.nubes); gl.uniform1i(p.u.uClouds, 2); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, T.mar); gl.uniform1i(p.u.uSea, 3);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadVB); gl.enableVertexAttribArray(p.a.aPos); gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    for (let i = 0; i < 8; i++) { try { gl.disableVertexAttribArray(i); } catch (e) { } }
    etiquetas(C, lim);
    cur.fps = 1000 / (fpsAcc.reduce((a, b) => a + b, 0) / fpsAcc.length);
    // calidad adaptativa: si el teléfono no llega a ~45 fps, bajar la resolución interna
    if (movil && fpsAcc.length >= 90 && cur.fps < 42 && (S.calidad || 1) > .6) { S.calidad = (S.calidad || 1) * .85; fpsAcc = []; rs(); }
    if (opt.onFrame) opt.onFrame(cur, S);
  }
  function dibujarCometa(C, tsec) {
    const cm = S.cometa; const enu = refr(mv(C.M, cm.eq)); const q = proyectar(enu); if (!q || altAzFromEnu(enu).alt < 1) return;
    // la cola apunta en dirección contraria al Sol
    const anti = norm(C.sunE.map((v, i) => -v)); const tip = norm(enu.map((v, i) => v + (anti[i] - dot(anti, enu) * enu[i]) * .2)); const q2 = proyectar(tip); if (!q2) return;
    const ang = Math.atan2(q2[3] - q[3], (q2[2] - q[2]) * W / H); const ty = Math.tan(fovY() * R / 2); const len = Math.tan(cm.largo * R) / ty, wid = Math.tan(cm.ancho * R) / ty;
    const p = P.comet; gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, quadVB); gl.enableVertexAttribArray(p.a.aPos); gl.vertexAttribPointer(p.a.aPos, 2, gl.FLOAT, false, 0, 0);
    // centro del rectángulo a media cola
    const cx = q[2] + Math.cos(ang) * len * H / W * 0.5, cy = q[3] + Math.sin(ang) * len * 0.5;
    gl.uniform2f(p.u.uC, cx, cy); gl.uniform2f(p.u.uS, len * .5, wid); gl.uniform1f(p.u.uRot, ang); gl.uniform1f(p.u.uT, tsec);
    const k = Math.min(1, (pnow() - cm.t0) / 2500); gl.uniform1f(p.u.uI, k * C.noche * (1 - .6 * S.lp));
    // la proyección del quad usa NDC anisótropos: corregir la escala x
    gl.uniform2f(p.u.uS, len * .5 * H / W, wid); gl.blendFunc(gl.ONE, gl.ONE);
    // rotación en NDC con aspecto: aproximación (cola recta en pantalla)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); cur.cq = q; }
  /* ---- etiquetas y líneas de constelaciones (canvas 2D) ---- */
  const NOM = [["Sirio", 101.29, -16.72], ["Canopus", 95.99, -52.70], ["Arturo", 213.92, 19.18], ["Vega", 279.23, 38.78], ["Capella", 79.17, 46.00], ["Rigel", 78.63, -8.20], ["Proción", 114.83, 5.22], ["Betelgeuse", 88.79, 7.41], ["Altair", 297.70, 8.87], ["Aldebarán", 68.98, 16.51], ["Antares", 247.35, -26.43], ["Espiga", 201.30, -11.16], ["Pólux", 116.33, 28.03], ["Fomalhaut", 344.41, -29.62], ["Deneb", 310.36, 45.28], ["Régulo", 152.09, 11.97], ["Estrella Polar", 37.95, 89.26], ["Achernar", 24.43, -57.24], ["Cástor", 113.65, 31.89], ["Bellatrix", 81.28, 6.35], ["Alnilam", 84.05, -1.20], ["Mira", 34.84, -2.98], ["Alfa Centauri", 219.90, -60.83], ["Acrux", 186.65, -63.10]];
  /* ---- estelas raras: meteoros esporádicos y satélites (realistas, discretos) ---- */
  const FX = { met: [], sat: [], nextMet: pnow() + 25000 + Math.random() * 50000, nextSat: pnow() + 15000 + Math.random() * 40000 };
  function nuevoMeteoro(now, o) { const az = Math.random() * 360, alt = 25 + Math.random() * 50, dir = Math.random() * Math.PI * 2, len = 6 + Math.random() * 14;
    FX.met.push(Object.assign({ az, alt, dir, len, t0: now, dur: 450 + Math.random() * 650, b: .5 + Math.random() * .5 }, o || {})); }
  function nuevoSatelite(now) { const az0 = Math.random() * 360, dAz = (Math.random() < .5 ? 1 : -1) * (40 + Math.random() * 60);
    FX.sat.push({ az0, alt0: 15 + Math.random() * 20, az1: az0 + dAz, alt1: 25 + Math.random() * 45, t0: now, dur: 70000 + Math.random() * 60000, b: .35 + Math.random() * .35 }); }
  function estelas(C, now) {
    const night = C.noche; if (night < .5) { FX.met.length = 0; FX.sat.length = 0; return; }
    if (now > FX.nextMet) { nuevoMeteoro(now); FX.nextMet = now + 40000 + Math.random() * 90000; }
    // satélites: solo en las primeras y últimas horas de la noche (todavía iluminados por el Sol)
    if (now > FX.nextSat && C.sun.alt > -40) { nuevoSatelite(now); FX.nextSat = now + 60000 + Math.random() * 120000; }
    lx.save(); lx.globalCompositeOperation = "lighter";
    FX.met = FX.met.filter(m => { const k = (now - m.t0) / m.dur; if (k > 1) return false;
      const head = k * m.len, tail = Math.max(0, head - m.len * .45);
      const pt = d => { const a = m.alt + Math.sin(m.dir) * d, z = m.az + Math.cos(m.dir) * d / Math.max(.3, Math.cos(m.alt * R)); return proyectar(enuFromAltAz(a, z)); };
      const a = pt(tail), b = pt(head); if (!a || !b) return true; const env = Math.sin(Math.PI * Math.min(1, k * 1.15)) * m.b * (1 - .5 * S.lp);
      const g = lx.createLinearGradient(a[0], a[1], b[0], b[1]); g.addColorStop(0, "rgba(255,240,220,0)"); g.addColorStop(.85, `rgba(255,245,230,${.55 * env})`); g.addColorStop(1, `rgba(225,255,240,${.9 * env})`);
      lx.strokeStyle = g; lx.lineWidth = 1.3 * dpr; lx.lineCap = "round"; lx.beginPath(); lx.moveTo(a[0], a[1]); lx.lineTo(b[0], b[1]); lx.stroke(); return true; });
    FX.sat = FX.sat.filter(s => { const k = (now - s.t0) / s.dur; if (k > 1) return false; const alt = s.alt0 + (s.alt1 - s.alt0) * k, az = s.az0 + (s.az1 - s.az0) * k;
      const q = proyectar(refr(enuFromAltAz(alt, az))); if (!q) return true; const env = Math.min(1, k * 8, (1 - k) * 5) * s.b * (1 - .4 * S.lp);
      const rg = lx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 3 * dpr); rg.addColorStop(0, `rgba(255,250,240,${env})`); rg.addColorStop(1, "rgba(255,250,240,0)"); lx.fillStyle = rg; lx.fillRect(q[0] - 3 * dpr, q[1] - 3 * dpr, 6 * dpr, 6 * dpr); return true; });
    lx.restore(); }
  function etiquetas(C, lim) {
    lx.clearRect(0, 0, W, H); estelas(C, pnow()); const fs = Math.round(11.5 * dpr * (S.fov < 12 ? 1.1 : 1));
    const P2 = (ra, de) => { const e = refr(mv(C.M, eqVec(ra, de))); if (altAzFromEnu(e).alt < -.3) return null; return proyectar(e); };
    const vis = q => q && q[0] > -40 && q[0] < W + 40 && q[1] > -40 && q[1] < H + 40;
    const fade = Math.max(0, Math.min(1, C.noche * 1.4));
    if (S.lineas && fade > .05) { lx.lineWidth = Math.max(1, dpr * .9); lx.strokeStyle = `rgba(160,190,255,${.28 * fade})`; lx.beginPath();
      for (const c of CONS) for (const s of c.s) { const a = P2(s[0], s[1]), b = P2(s[2], s[3]); if (!a || !b) continue; if (!vis(a) && !vis(b)) continue; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L > W * 1.5) continue; const g = Math.min(L * .2, 7 * dpr * Math.max(1, 30 / S.fov) ** .3); lx.moveTo(a[0] + dx / L * g, a[1] + dy / L * g); lx.lineTo(b[0] - dx / L * g, b[1] - dy / L * g); }
      lx.stroke();
      if (S.nombres) { lx.font = `italic ${Math.round(fs * 1.12)}px IAHDisplay, Georgia, serif`; lx.textAlign = "center"; lx.fillStyle = `rgba(190,205,255,${.42 * fade})`; for (const c of CONS) { const q = P2(c.c[0], c.c[1]); if (vis(q)) lx.fillText(c.n.toUpperCase().split("").join(" "), q[0], q[1]); } } }
    if (S.nombres) {
      lx.font = `${fs}px IAHBody, system-ui, sans-serif`; lx.textAlign = "left"; lx.fillStyle = `rgba(236,231,247,${.78 * Math.max(.35, fade)})`; lx.shadowColor = "rgba(0,0,0,.8)"; lx.shadowBlur = 4 * dpr;
      for (const [n, ra, de] of NOM) { const q = P2(ra, de); if (!vis(q)) continue; const s = ESTR.find(s => Math.abs(s.ra - ra) < .3 && Math.abs(s.de - de) < .3); if (s && s.m > lim) continue; if (fade < .3 && (!s || s.m > .5)) continue; lx.fillText(n, q[0] + 9 * dpr, q[1] - 6 * dpr); }
      lx.fillStyle = "rgba(227,194,122,.95)"; for (const p of C.pl) { const e = refr(p.enu); if (altAzFromEnu(e).alt < 0) continue; const q = proyectar(e); if (vis(q)) lx.fillText(p.n, q[0] + 10 * dpr, q[1] + 4 * dpr); }
      if (cur.mq && C.moon.alt > -1) lx.fillText("Luna", cur.mq[0] + Math.max(14 * dpr, cur.moonPx + 8 * dpr), cur.mq[1] + 4 * dpr);
      if (S.cometa && cur.cq) { lx.fillStyle = "rgba(200,235,225,.8)"; lx.fillText("Cometa (demostración)", cur.cq[0] + 12 * dpr, cur.cq[1] + 16 * dpr); }
      lx.shadowBlur = 0;
    }
    // puntos cardinales sobre el horizonte
    lx.textAlign = "center"; lx.font = `${Math.round(fs * 1.05)}px IAHBody, system-ui, sans-serif`;
    for (const [n, a] of [["N", 0], ["NE", 45], ["E", 90], ["SE", 135], ["S", 180], ["SO", 225], ["O", 270], ["NO", 315]]) { const q = proyectar(enuFromAltAz(0, a)); if (!q || q[0] < 0 || q[0] > W) continue; lx.fillStyle = n.length === 1 ? "rgba(227,194,122,.9)" : "rgba(236,231,247,.5)"; lx.fillText(n, q[0], Math.min(H - 8 * dpr, q[1] + 18 * dpr)); }
  }
  requestAnimationFrame(frame);

  /* ---- API ---- */
  const api = {
    S, cfg, listo: Promise.all([datos, deepListo, ...cargas]),
    vistaActual(){const C=camara();return {...altAzFromEnu([-C[0][2],-C[1][2],-C[2][2]]),fov:S.fov}},
    mirar(az, alt, fov) { S.auto = false; if (S.gyro) desactivarGiro(); if (az != null) S.az = n360(az); if (alt != null) S.alt = alt; if (fov != null) S.fov = Math.max(2, Math.min(100, fov)); sucio = true; },
    zoom(f) { S.fov = Math.max(2, Math.min(100, S.fov * f)); },
    horas(h) { S.offsetMs = h * 3600000; },
    fecha(ms) { S.offsetMs = ms - mnow(); },
    ahora() { S.offsetMs = 0; S.auto = true; },
    // salta a la próxima noche cerrada (Sol 18° bajo el horizonte)
    noche() { for (let h = 0; h <= 30; h += .25) { const t = mnow() + S.offsetMs + h * 3600000; const C = calcular(t); if (C.sun.alt < -19) { S.offsetMs += h * 3600000; return; } } },
    mirarRaDec(ra, de, fov) { const t = mnow() + S.offsetMs; const a = altAzFromEnu(refr(mv(eq2enuRows(t), eqVec(ra, de)))); this.mirar(a.az, a.alt, fov); },
    luna() { const C = calcular(mnow() + S.offsetMs); if (C.moon) { S.auto = false; S.az = C.moon.az; S.alt = Math.max(C.moon.alt, -5); } },
    activarGiro, desactivarGiro, sensor, enIframe, politicaBloquea,
    cometa(on) { if (!on) { S.cometa = null; return; } const C = cur; const t = C.t; const M = eq2enuRows(t); const enu = enuFromAltAz(32, n360(S.az + 12)); const eq = [M[0][0] * enu[0] + M[1][0] * enu[1] + M[2][0] * enu[2], M[0][1] * enu[0] + M[1][1] * enu[1] + M[2][1] * enu[2], M[0][2] * enu[0] + M[1][2] * enu[1] + M[2][2] * enu[2]]; S.cometa = { eq, largo: 14, ancho: 2.2, t0: pnow() }; },
    estado() { return cur; }, etParts, ubicacion,
    // render offline determinista: reloj(true, msInicio) congela el tiempo; paso(dt) avanza dt ms y dibuja un cuadro
    reloj(on, ms) { RJ.v = !!on; if (on) { RJ.p = performance.now(); RJ.m = ms != null ? ms : Date.now(); S.offsetMs = 0; FX.nextMet = RJ.p + 1e12; FX.nextSat = RJ.p + 1e12; } },
    paso(dt) { RJ.p += dt; RJ.m += dt; dibujar(RJ.p); },
    fijar(ms, perf, dibujarYa) { RJ.v = true; RJ.m = ms; RJ.p = perf; S.offsetMs = 0; FX.nextMet = perf + 1e12; FX.nextSat = perf + 1e12; if (dibujarYa) dibujar(perf); },
    cargando() { return pendientes + DEEP.pend + (cur.tilesFaltan || 0) + (cur.celFaltan || 0) + (listo.luna ? 0 : 1); },
    enRed() { return pendientes + DEEP.pend; },
    tilesPending() { return pendientes + (cur.tilesFaltan || 0); }, deepListo,
    meteoro(o) { nuevoMeteoro(pnow(), o); }, satelite() { const n = pnow(); nuevoSatelite(n); const s = FX.sat[FX.sat.length - 1]; s.az0 = S.az - 25; s.az1 = S.az + 25; s.alt0 = S.alt - 5; s.alt1 = S.alt + 8; s.dur = 20000; },
    pausar(on) { S.pausa = !!on; if (!on) { rs(); sucio = true; } },
    // ajustes de IAH (pendientes de Jorge): grano 0–1 (0,5 suave) y edificios 0–1 (0,4 horizonte sutil)
    ajustes(o) { o = o || {}; if (o.grano != null) S.grano = Math.max(0, Math.min(1, o.grano)); if (o.edificios != null) S.edif = Math.max(0, Math.min(1, o.edificios)); return { grano: S.grano, edificios: S.edif }; },
    proyectarRaDec(ra, de) { const e = refr(mv(cur.M, eqVec(ra, de))); return proyectar(e); },
  };
  return api;
}
global.CIELO3D = { iniciar, matrizHorizonte };
})(window);
