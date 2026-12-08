(() => {
  "use strict";
  const clave = "orbital.wellness.universo.ubicacion.v1";
  const ciudades = [
    ["Santiago","Chile",-33.4489,-70.6693,"America/Santiago"],
    ["Valparaíso","Chile",-33.0472,-71.6127,"America/Santiago"],
    ["Concepción","Chile",-36.827,-73.05,"America/Santiago"],
    ["Antofagasta","Chile",-23.6509,-70.3975,"America/Santiago"],
    ["Punta Arenas","Chile",-53.1638,-70.9171,"America/Punta_Arenas"],
    ["Buenos Aires","Argentina",-34.6037,-58.3816,"America/Argentina/Buenos_Aires"],
    ["Córdoba","Argentina",-31.4201,-64.1888,"America/Argentina/Cordoba"],
    ["Montevideo","Uruguay",-34.9011,-56.1645,"America/Montevideo"],
    ["São Paulo","Brasil",-23.5505,-46.6333,"America/Sao_Paulo"],
    ["Río de Janeiro","Brasil",-22.9068,-43.1729,"America/Sao_Paulo"],
    ["Lima","Perú",-12.0464,-77.0428,"America/Lima"],
    ["La Paz","Bolivia",-16.4897,-68.1193,"America/La_Paz"],
    ["Asunción","Paraguay",-25.2637,-57.5759,"America/Asuncion"],
    ["Quito","Ecuador",-0.1807,-78.4678,"America/Guayaquil"],
    ["Bogotá","Colombia",4.711,-74.0721,"America/Bogota"],
    ["Medellín","Colombia",6.2442,-75.5812,"America/Bogota"],
    ["Caracas","Venezuela",10.4806,-66.9036,"America/Caracas"],
    ["Ciudad de Panamá","Panamá",8.9824,-79.5199,"America/Panama"],
    ["San José","Costa Rica",9.9281,-84.0907,"America/Costa_Rica"],
    ["Ciudad de México","México",19.4326,-99.1332,"America/Mexico_City"],
    ["Guadalajara","México",20.6597,-103.3496,"America/Mexico_City"],
    ["Tijuana","México",32.5149,-117.0382,"America/Tijuana"],
    ["La Habana","Cuba",23.1136,-82.3666,"America/Havana"],
    ["San Juan","Puerto Rico",18.4655,-66.1057,"America/Puerto_Rico"],
    ["Nueva York","Estados Unidos",40.7128,-74.006,"America/New_York"],
    ["Los Ángeles","Estados Unidos",34.0522,-118.2437,"America/Los_Angeles"],
    ["Toronto","Canadá",43.6532,-79.3832,"America/Toronto"],
    ["Madrid","España",40.4168,-3.7038,"Europe/Madrid"],
    ["Barcelona","España",41.3874,2.1686,"Europe/Madrid"],
    ["Las Palmas de Gran Canaria","España",28.1235,-15.4363,"Atlantic/Canary"],
    ["Lisboa","Portugal",38.7223,-9.1393,"Europe/Lisbon"],
    ["París","Francia",48.8566,2.3522,"Europe/Paris"],
    ["Londres","Reino Unido",51.5074,-0.1278,"Europe/London"],
    ["Roma","Italia",41.9028,12.4964,"Europe/Rome"],
    ["Berlín","Alemania",52.52,13.405,"Europe/Berlin"],
    ["Ciudad del Cabo","Sudáfrica",-33.9249,18.4241,"Africa/Johannesburg"],
    ["El Cairo","Egipto",30.0444,31.2357,"Africa/Cairo"],
    ["Nueva Delhi","India",28.6139,77.209,"Asia/Kolkata"],
    ["Tokio","Japón",35.6762,139.6503,"Asia/Tokyo"],
    ["Singapur","Singapur",1.3521,103.8198,"Asia/Singapore"],
    ["Sídney","Australia",-33.8688,151.2093,"Australia/Sydney"],
    ["Auckland","Nueva Zelanda",-36.8509,174.7645,"Pacific/Auckland"]
  ].map(([ciudad,pais,latitud,longitud,huso])=>({nombre:ciudad+", "+pais,latitud,longitud,huso}));

  function validar(dato) {
    const nombre = typeof dato?.nombre === "string" ? dato.nombre.trim() : "";
    if (!nombre || nombre.length > 200) throw Error("Escribe el nombre de tu ciudad.");
    const {latitud,longitud,huso} = dato;
    if (!Number.isFinite(latitud)||Math.abs(latitud)>90) throw Error("La latitud debe estar entre −90 y 90.");
    if (!Number.isFinite(longitud)||Math.abs(longitud)>180) throw Error("La longitud debe estar entre −180 y 180.");
    if (typeof huso!=="string"||!huso.trim()) throw Error("Indica el huso horario de tu ciudad.");
    try {new Intl.DateTimeFormat("es",{timeZone:huso})}
    catch {throw Error("Indica un huso IANA válido, por ejemplo America/Santiago.")}
    return Object.freeze({nombre,latitud,longitud,huso});
  }
  const buscable = s => s.toLocaleLowerCase("es").normalize("NFKD").replace(/\p{Mark}/gu,"");
  const catalogos = new Map();
  const paises = new Intl.DisplayNames(["es"], {type:"region"});
  function cargarCiudades(letra) {
    if (!catalogos.has(letra)) {
      const url = new URL("assets/ciudades/"+letra+".json", location.href);
      const carga = fetch(url).then(r=>{
        if(!r.ok)throw Error("El catálogo local no está disponible.");
        return r.json();
      }).catch(error=>{catalogos.delete(letra);throw error});
      catalogos.set(letra,carga);
    }
    return catalogos.get(letra);
  }
  const palabrasDe = s => s.match(/[\p{L}\p{N}]+/gu) || [];
  function casiIguales(a,b) {
    if(a.length<4||Math.abs(a.length-b.length)>1)return false;
    let i=0;
    while(i<a.length && a[i]===b[i])i++;
    if(a.length<b.length)return a.slice(i)===b.slice(i+1);
    if(a.length>b.length)return a.slice(i+1)===b.slice(i);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
  }
  const estadosEEUU=Object.fromEntries("AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming".toLowerCase().split("|").map(s=>s.split(":").reverse()));
  async function buscarMundo(texto) {
    const palabras=palabrasDe(texto);
    if (!palabras.length) return [];
    const primera=palabras[0];
    const inicial=primera.match(/[\p{L}\p{N}]/u)?.[0] ?? "";
    const datos=await cargarCiudades(/^[a-z]$/.test(inicial)?inicial:"otros");
    const encontrados=[];
    for (const [id,ciudad,alternativa,region,codigo,latitud,longitud,huso,poblacion] of datos) {
      const a=buscable(ciudad), b=buscable(alternativa);
      const literal=a.startsWith(primera)||b.startsWith(primera);
      if(!literal && ![a,b].some(n=>casiIguales(primera,palabrasDe(n)[0]||"")))continue;
      const pais=paises.of(codigo);
      const nombre=[ciudad,region!==ciudad?region:"",pais].filter(Boolean).join(", ");
      if(palabras.length>1){
        const alias=codigo==="US"?"usa eeuu united states "+(estadosEEUU[buscable(region)]||""):"";
        const partes=palabrasDe(buscable(nombre+" "+alternativa+" "+codigo+" "+alias));
        if(!palabras.slice(1).every(p=>partes.some(s=>s.startsWith(p))))continue;
      }
      const textoCiudad=texto.split(",")[0].trim();
      const exacta=a===textoCiudad||b===textoCiudad||a===primera||b===primera;
      encontrados.push({id:String(id),nombre,latitud,longitud,huso,poblacion,exacta,aproximada:!literal});
    }
    const literales=encontrados.filter(c=>!c.aproximada);
    return (literales.length?literales:encontrados).sort((a,b)=>Number(b.exacta)-Number(a.exacta)||b.poblacion-a.poblacion||a.nombre.localeCompare(b.nombre,"es"));
  }

  window.iniciarUniverso = function iniciarUniverso({cargar,salir}) {
    const puerta=document.createElement("dialog");
    puerta.className="ubicacion-cielo";
    puerta.setAttribute("aria-labelledby","ubicacionCieloTitulo");
    puerta.innerHTML=[
      '<form><div class="universo-marca">El universo</div>',
      '<h1 id="ubicacionCieloTitulo">¿Desde dónde miras el cielo?</h1>',
      '<p>Elige la ciudad donde vives. Usaremos su horizonte y hora local para ubicar el Sol, la Luna y las estrellas.</p>',
      '<fieldset data-catalogo><label>Buscar ciudad<input id="universoCiudad" type="search" autocomplete="off" placeholder="Ej. Weston, Florida" aria-describedby="universoCantidad"></label>',
      '<small id="universoCantidad" role="status"></small><div data-resultados role="group" aria-label="Ciudades encontradas" hidden></div>',
      '<button type="button" data-mas hidden>Ver más ciudades</button><small>Catálogo mundial sin conexión · <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a></small></fieldset>',
      '<fieldset data-manual hidden><legend>Indicar mi ubicación</legend>',
      '<label>Ciudad o localidad<input name="nombre" maxlength="100" autocomplete="address-level2"></label>',
      '<div class="universo-coord"><label>Latitud <input name="latitud" inputmode="decimal" placeholder="−33,4489"></label>',
      '<label>Longitud <input name="longitud" inputmode="decimal" placeholder="−70,6693"></label></div>',
      '<label>Huso horario IANA <input name="huso" placeholder="America/Santiago" autocapitalize="off" spellcheck="false"></label></fieldset>',
      '<button type="button" class="universo-modo" data-modo>Mi ciudad no aparece</button>',
      '<p role="alert" class="universo-error" hidden></p>',
      '<div class="universo-form-acciones"><button type="button" data-salir>Salir a portada</button><button type="submit">Mirar el cielo</button></div></form>'
    ].join("");
    document.body.append(puerta);
    const form = puerta.querySelector("form"), buscar = form.querySelector('[type="search"]');
    const opciones=form.querySelector("[data-resultados]"), mas=form.querySelector("[data-mas]"), cantidad=form.querySelector("#universoCantidad");
    const mensaje=form.querySelector("[role=alert]"), enviar=form.querySelector('[type="submit"]');
    const zonaManual=form.querySelector("[data-manual]"), zonaCatalogo=form.querySelector("[data-catalogo]");
    const botonModo=form.querySelector("[data-modo]");
    function esManual(on) {
      zonaManual.hidden=!on; zonaManual.disabled=!on;
      zonaCatalogo.hidden=on; zonaCatalogo.disabled=on;
      for(const campo of zonaManual.querySelectorAll("input"))campo.required=on;
      botonModo.textContent=on?"Volver a buscar ciudad":"Mi ciudad no aparece";
      mensaje.hidden=true;
      actualizarEnvio();
    }
    let ubicacion=null, listo=null, abriendo=false;
    let seleccion=null, listaActual=[], mostradas=0, versionBusqueda=0, esperaBusqueda;
    const locales=ciudades.map((c,i)=>({...c,id:"local-"+i}));
    function actualizarEnvio(){enviar.disabled=abriendo || (zonaManual.disabled && !seleccion)}
    function agregarResultados(){
      const nuevas=listaActual.slice(mostradas,mostradas+5);
      for(const ciudad of nuevas){
        const boton=document.createElement("button");
        boton.type="button";boton.dataset.ciudad=ciudad.id;boton.textContent=ciudad.nombre;
        boton.setAttribute("aria-pressed",String(ciudad===seleccion));
        boton.onclick=()=>{
          seleccion=ciudad;
          for(const b of opciones.children)b.setAttribute("aria-pressed",String(b===boton));
          actualizarEnvio();
        };
        opciones.append(boton);
      }
      mostradas+=nuevas.length;
      mas.hidden=mostradas>=listaActual.length;
    }
    mas.onclick=()=>{const primeraNueva=mostradas;agregarResultados();opciones.children[primeraNueva]?.focus()};
    function pintarResultados(lista, mensajeBusqueda, conservar) {
      seleccion=conservar&&(lista.find(c=>c.id===conservar.id||c.nombre===conservar.nombre)||
        lista.find(c=>c.huso===conservar.huso&&Math.hypot(c.latitud-conservar.latitud,c.longitud-conservar.longitud)<.012));
      if(!seleccion&&lista.length===1)seleccion=lista[0];
      listaActual=seleccion?[seleccion,...lista.filter(c=>c!==seleccion)]:lista;mostradas=0;
      opciones.replaceChildren();opciones.hidden=!lista.length;
      agregarResultados();
      cantidad.textContent=mensajeBusqueda;
      actualizarEnvio();
    }
    function resultados(preseleccion) {
      const version=++versionBusqueda;
      clearTimeout(esperaBusqueda);
      const texto=buscable(buscar.value.trim());
      if(texto.length<2){
        pintarResultados(preseleccion?[preseleccion]:[],"Escribe al menos dos letras de tu ciudad.",preseleccion);
        return;
      }
      const localesCoincidentes=locales.filter(c=>buscable(c.nombre).includes(texto));
      pintarResultados([],"Buscando ciudades…");
      esperaBusqueda=setTimeout(async()=>{
        try {
          const globales=await buscarMundo(texto);
          if(version!==versionBusqueda)return;
          const faltantes=localesCoincidentes.filter(c=>!globales.some(g=>
            g.huso===c.huso&&Math.hypot(g.latitud-c.latitud,g.longitud-c.longitud)<.045));
          const lista=[...globales,...faltantes].slice(0,120);
          if(preseleccion&&!lista.some(c=>c.nombre===preseleccion.nombre))lista.unshift(preseleccion);
          const total=globales.length+faltantes.length;
          pintarResultados(lista,!lista.length?"No encontramos esa ciudad. Prueba con otra escritura o usa tus coordenadas.":
            lista[0].aproximada?"¿Te referías a esta ciudad? Revisa el nombre y confirma.":
            lista.length===1?"Ciudad encontrada. Confirma para ver su cielo.":
            total>120?"Elige una ciudad o añade el estado o país para afinar.":"Elige tu ciudad entre las coincidencias.",preseleccion);
        } catch {
          if(version===versionBusqueda)pintarResultados(localesCoincidentes,"No pudimos leer el catálogo mundial. También puedes usar tus coordenadas.");
        }
      },140);
    }
    async function abrir(lugar) {
      if (abriendo) return;
      abriendo=true;enviar.disabled=true;mensaje.hidden=true;
      try {
        if (!listo) listo=cargar("cielo.js").catch(error=>{listo=null;throw error});
        await listo;
        window.IAHCielo.abrir(lugar);
        ubicacion=lugar;
        try {localStorage.setItem(clave,JSON.stringify(ubicacion))} catch {}
        if(puerta.open)puerta.close();
        document.getElementById("skyLugar").focus();
      } catch {
        mensaje.textContent="No se pudo abrir el cielo. Inténtalo de nuevo.";
        mensaje.hidden=false;
        if(!puerta.open)puerta.showModal();
      } finally {abriendo=false;actualizarEnvio()}
    }
    const decimal = entrada => entrada.value.trim() ? Number(entrada.value.trim().replace("−","-").replace(",",".")) : NaN;
    form.onsubmit=e=>{
      e.preventDefault();
      try {
        const lugar=zonaManual.disabled?seleccion:{
          nombre:form.nombre.value,latitud:decimal(form.latitud),longitud:decimal(form.longitud),huso:form.huso.value.trim()
        };
        if (zonaManual.disabled&&!lugar) throw Error("Selecciona una ciudad.");
        void abrir(validar(lugar));
      } catch(error) {mensaje.textContent=error.message;mensaje.hidden=false}
    };
    function cancelar() {
      if(ubicacion){puerta.close();document.getElementById("skyLugar").focus()}
      else salir();
    }
    puerta.addEventListener("cancel", e=>{e.preventDefault();cancelar()});
    form.querySelector("[data-salir]").onclick=cancelar;
    botonModo.onclick=()=>{esManual(zonaManual.disabled);(zonaManual.disabled?buscar:form.nombre).focus()};
    buscar.oninput=()=>resultados();
    document.getElementById("skyX").onclick=()=>{
      if(window.MusicaAlma?.activa())void MusicaAlma.elegir(null);
      salir();
    };
    document.getElementById("skyLugar").onclick=()=>{
      form.querySelector("[data-salir]").textContent="Cancelar";
      buscar.value=ubicacion.nombre.split(",")[0];
      resultados({...ubicacion,id:"actual"});
      esManual(false);
      form.nombre.value=ubicacion.nombre;form.latitud.value=ubicacion.latitud;
      form.longitud.value=ubicacion.longitud;form.huso.value=ubicacion.huso;
      puerta.showModal();
      (zonaManual.disabled?buscar:form.nombre).focus();
    };
    esManual(false);resultados();
    let guardada=null;
    try {guardada=validar(JSON.parse(localStorage.getItem(clave)))} catch {}
    if(guardada)void abrir(guardada);else {puerta.showModal();buscar.focus()}
    musicaYPantalla(cargar);
  };
  function musicaYPantalla(cargar) {
    const botonMusica=document.getElementById("skyMusica"), detener=document.getElementById("skyDetener");
    const pantalla=document.getElementById("skyCompleta"), estado=document.getElementById("skyAviso");
    if(navigator.userAgent.includes("OrbitalWellnessAndroid/1"))window.OrbitalOrientacionAndroid={
      activar:(latitud,longitud)=>prompt("orbital-orientacion:activar",JSON.stringify([latitud,longitud]))==="1",
      desactivar:()=>prompt("orbital-orientacion:desactivar","")
    };
    document.querySelector(".sky-herramientas").insertBefore(document.getElementById("skyGiro"),pantalla);
    const actualizar=()=>{const activa=window.MusicaAlma?.activa()||false;detener.hidden=!activa;botonMusica.setAttribute("aria-pressed",String(activa))};
    document.addEventListener("estado-musica-alma",actualizar);
    detener.onclick=async()=>{await MusicaAlma.elegir(null);actualizar();botonMusica.focus()};
    let biblioteca,enCarga,repintarBiblioteca;
    window.addEventListener("alma-detener",()=>{
      actualizar();
      if(biblioteca) {
        repintarBiblioteca?.();
        biblioteca.querySelector('[role="status"]').textContent="Música apagada";
      }
    });
    botonMusica.onclick=async()=>{
      botonMusica.disabled=true;
      try {
        if(!enCarga)enCarga=(async()=>{
          await cargar("espejo-datos.js");
          await cargar("wellness-espejo.js");
          for(const nombre of ["musica-alma.js","catalogo-alma.js","biblioteca-alma.js"])await cargar(new URL(nombre,location.href).href);
          biblioteca=document.createElement("dialog");
          biblioteca.className="universo-biblioteca";
          biblioteca.setAttribute("aria-label","Música para el alma");
          repintarBiblioteca=bibliotecaAlma(biblioteca,()=>MusicaAlma);
          const cerrar=document.createElement("button");
          cerrar.type="button";cerrar.textContent="Volver al cielo";
          cerrar.onclick=()=>biblioteca.close();
          biblioteca.append(cerrar);document.body.append(biblioteca);
        })().catch(error=>{enCarga=null;throw error});
        await enCarga;
        if(!biblioteca.open)biblioteca.showModal();
      } catch {estado.textContent="No se pudo abrir la biblioteca musical."}
      finally {botonMusica.disabled=false}
    };
    const salirPantalla=document.createElement("button");
    salirPantalla.type="button";salirPantalla.id="skySalirPantalla";salirPantalla.textContent="Salir de pantalla completa";salirPantalla.hidden=true;
    document.body.append(salirPantalla);
    const modoPantalla=()=>{
      const completa=document.fullscreenElement===document.body;
      document.body.classList.toggle("universo-pantalla",completa);
      pantalla.setAttribute("aria-pressed",String(completa));
      salirPantalla.hidden=!completa;
      (completa?salirPantalla:pantalla).focus({preventScroll:true});
    };
    document.addEventListener("fullscreenchange",modoPantalla);
    pantalla.onclick=async()=>{try{await document.body.requestFullscreen()}catch{estado.textContent="El navegador no permitió abrir pantalla completa."}};
    salirPantalla.onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen()};
    document.addEventListener("keydown",e=>{
      if(e.key==="Escape"&&document.fullscreenElement===document.body)void document.exitFullscreen();
    });
    recorridoOrbital(cargar,estado);
  }
  function recorridoOrbital(cargar,estado){
    const boton=document.createElement('button');boton.id='skyRecorrido';boton.className='chip';boton.textContent='Recorrido orbital';boton.setAttribute('aria-pressed','false');
    document.querySelector('.sky-herramientas').prepend(boton);
    const estilo=document.createElement('style');estilo.textContent='body.orbital-inmerso #skyHud,body.orbital-inmerso #skyX{opacity:0;pointer-events:none}#skyHud,#skyX{transition:opacity .7s}body:fullscreen{width:100vw;height:100vh}';document.head.append(estilo);
    let activo=false,desde,segmento,modulo,elegir,raf,version=0,pendiente=false,completadas=0,brujula=false,cargando=false;
    const decisiones=[];
    function detener(mensaje){
      if(!activo)return;
      activo=false;segmento=null;pendiente=false;version++;
      cancelAnimationFrame(raf);
      document.body.classList.remove('orbital-inmerso');
      boton.textContent='Recorrido orbital';boton.setAttribute('aria-pressed','false');
      if(mensaje)estado.textContent=mensaje;
    }
    function tomarControl(e){
      if(!activo)return;
      if(e.target===boton&&(e.type==='pointerdown'||e.type==='keydown'&&['Enter',' '].includes(e.key)))return;
      if(e.type==='pointermove'&&e.pointerType==='mouse'&&Math.hypot(e.movementX,e.movementY)<2)return;
      detener('Control manual. Arrastra para mirar el cielo.');
    }
    for(const evento of ['pointerdown','pointermove','wheel','keydown'])
      document.addEventListener(evento,tomarControl,{capture:true,passive:true});
    document.addEventListener('universo-brujula',e=>{
      brujula=e.detail;if(brujula)detener();boton.disabled=brujula||cargando;
    });
    boton.onclick=async()=>{
      if(brujula)return;
      if(activo){detener('Control manual. Arrastra para mirar el cielo.');return}
      cargando=true;boton.disabled=true;
      try{
        if(!IAHCielo.camara())throw Error('Activa la vista 3D para iniciar el recorrido.');
        [modulo]=await Promise.all([
          import('./recorrido-visual-universo.js'),
          window.AInsteinWellness||cargar(new URL('ainstein-universo.js',location.href).href)
        ]);
        if(brujula)return;
        elegir??=modulo.crearSelectorVisual(entrada=>AInsteinWellness.dirigirCampo8D(entrada));
        activo=true;desde=performance.now();version++;
        boton.textContent='Detener recorrido';boton.setAttribute('aria-pressed','true');
        estado.textContent='AInstein dirige el recorrido. Mueve el puntero o toca el cielo para recuperar los controles.';
        raf=requestAnimationFrame(frame);
      }
      catch(e){estado.textContent=e.message}finally{cargando=false;boton.disabled=brujula}
    };
    async function decidir(){
      const token=version;pendiente=true;
      try{
        const audio=window.MusicaAlma?.activa()?await WellnessEspejo.estado().catch(()=>null):null;
        if(!activo||token!==version)return;
        const origen=IAHCielo.camara();if(!origen)return;
        const nivel=audio?Math.sqrt(Math.max(0,audio.energiaMusica||0)):.04;
        const eleccion=elegir(Math.max(.003,nivel));
        segmento=modulo.crearTramoVisual(eleccion,origen,performance.now());
        decisiones.push({autor:eleccion.autor,preset:eleccion.ruta.id,familia:eleccion.ruta.familia,
          conMusica:!!audio,energiaAudio:audio?.energiaMusica??null});
        if(decisiones.length>modulo.bancoVisual.length)decisiones.shift();
      }catch{
        if(token===version)detener('No se pudo continuar el recorrido. Puedes mirar el cielo manualmente.');
      }finally{if(token===version)pendiente=false}
    }
    function frame(t){
      if(!activo)return;
      if(document.querySelector('dialog[open]')||!IAHCielo.camara()){
        detener('Control manual. Arrastra para mirar el cielo.');
        return;
      }
      if(t-desde>=6000){
        document.body.classList.add('orbital-inmerso');
        if(!segmento&&!pendiente)void decidir();
        if(segmento){
          const {az,alt,fov,terminado}=modulo.poseVisual(segmento,t);
          IAHCielo.mirar(az,alt,fov);
          if(terminado){segmento=null;completadas++}
        }
      }
      raf=requestAnimationFrame(frame);
    }
    window.addEventListener('pagehide',()=>detener(),{once:true});
    window.RecorridoOrbital={estado:()=>({activo,inmerso:document.body.classList.contains('orbital-inmerso'),
      banco:modulo?.bancoVisual.length??0,completadas,decisiones:[...decisiones],camara:window.IAHCielo?.camara()})};
  }
})();
