export function editarRecorrido(original,duracion,aplicar){
  const frames=original.frames.map(f=>f.slice());
  abrirPanel("Ver recorrido",`<section class="editor-ruta">
    <svg data-mapa viewBox="-120 -120 240 240" aria-label="Trayectoria vista desde arriba">
      <circle r="97" fill="none" stroke="#557478"/><circle r="48" fill="none" stroke="#314a50"/>
      <path d="M0 -96V96 M-96 0H96" stroke="#314a50"/><text y="-103" text-anchor="middle" fill="currentColor" font-size="9">Frente</text>
      <path data-linea fill="none" stroke="#8ee6ce" stroke-width="2"/><circle data-cursor r="5" fill="#ffc995"/>
      <circle data-punto r="7" fill="#83e6e0" stroke="#112329" tabindex="0" aria-label="Punto seleccionado"/>
    </svg>
    <div class="editor-param"><strong data-titulo></strong>
    <label>Punto <output data-indice></output><input type="range" data-i min="0" step="1"></label>
    <label>Dirección <output data-az-out></output><input type="range" data-az min="-180" max="180" step="1"></label>
    <label>Altura <output data-alt-out></output><input type="range" data-alt min="-90" max="90" step="1"></label>
    <label>Distancia <output data-dist-out></output><input type="range" data-dist min="0" max="3" step=".01"></label>
    <label>Duración de la vuelta <output data-dur-out></output><input type="range" data-dur min="5" max="60" step="1"></label>
    <div><button data-play>Ver en movimiento</button><button data-invertir>Invertir sentido</button><button data-aplicar>Aplicar recorrido</button></div>
    </div></section>`);
  const box=document.querySelector(".editor-ruta"), q=k=>box.querySelector("[data-"+k+"]");
  const mapa=q("mapa"), punto=q("punto"), rad=Math.PI/180;
  const xy=([az,el,r])=>[32*r*Math.cos(el*rad)*Math.sin(az*rad),-32*r*Math.cos(el*rad)*Math.cos(az*rad)];
  const colocar=(n,f)=>{const [x,y]=xy(f);n.setAttribute("cx",x);n.setAttribute("cy",y)};
  const normalizar=a=>((a+180)%360+360)%360-180;
  let i=0,raf=0;
  q("i").max=frames.length-1;q("i").value=0;q("dur").value=duracion;q("titulo").textContent=original.label;
  function pintar(){
    const f=frames[i];colocar(punto,f);
    q("linea").setAttribute("d",frames.map((a,j)=>(j?"L":"M")+xy(a).join(" ")).join(""));
    q("indice").value=(i+1)+" / "+frames.length;
    for(const [key,v,unidad] of [["az",normalizar(f[0]),"°"],["alt",f[1],"°"],["dist",f[2]," m"],["dur",+q("dur").value," s"]]){
      q(key).value=v;q(key+"-out").value=Number(v.toFixed(2))+unidad;
    }
  }
  q("i").oninput=()=>{i=+q("i").value;pintar()};
  q("az").oninput=()=>{frames[i][0]+=normalizar(+q("az").value-frames[i][0]);pintar()};
  q("alt").oninput=()=>{frames[i][1]=+q("alt").value;pintar()};
  q("dist").oninput=()=>{frames[i][2]=+q("dist").value;pintar()};
  q("dur").oninput=pintar;
  function arrastrar(e){
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(mapa.getScreenCTM().inverse());
    frames[i][0]+=normalizar(Math.atan2(pos.x,-pos.y)/rad-frames[i][0]);
    frames[i][2]=Math.min(3,Math.hypot(pos.x,pos.y)/32);pintar();
  }
  punto.onpointerdown=e=>{punto.setPointerCapture(e.pointerId);arrastrar(e)};
  punto.onpointermove=e=>{if(punto.hasPointerCapture(e.pointerId))arrastrar(e)};
  q("cursor").style.display="none";
  q("play").onclick=()=>{
    if(raf){cancelAnimationFrame(raf);raf=0;q("cursor").style.display="none";q("play").textContent="Ver en movimiento";return}
    const inicio=performance.now();q("cursor").style.display="";q("play").textContent="Pausar vista";
    const paso=t=>{if(!box.isConnected)return;const n=((t-inicio)/1000/+q("dur").value%1)*(frames.length-1);
      const a=frames[Math.floor(n)],b=frames[Math.ceil(n)],k=n%1;
      colocar(q("cursor"),a.map((v,j)=>v+(b[j]-v)*k));raf=requestAnimationFrame(paso)};
    raf=requestAnimationFrame(paso);
  };
  q("invertir").onclick=()=>{frames.reverse();i=frames.length-1-i;q("i").value=i;pintar()};
  q("aplicar").onclick=()=>{aplicar({...original,frames,seconds:+q("dur").value/3},+q("dur").value);cerrarPanel()};
  pintar();
}
