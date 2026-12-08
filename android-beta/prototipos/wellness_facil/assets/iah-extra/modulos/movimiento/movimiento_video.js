/* IAH · Movimiento · figuras de luz (Runway): fotograma fijo + bucle de video por postura y transiciones.
   Sustituye al dibujo en canvas de movimiento_figuras.js, que queda como respaldo si falta un archivo.
   Archivos: fig/p/<clave>.jpg (póster 720², también la vista con movimiento reducido), fig/t/<clave>.webp (miniatura 160²),
             fig/v/<clave>.mp4|.webm (bucle 4-5 s, 720²), fig/v/<a>__<b>.mp4|.webm (transición a → b).
   «clave~» (el otro lado de un ejercicio alterno) y «espejo» se muestran volteando la imagen en horizontal.
   Rendimiento: como máximo 2 <video> por escena (el que entra y el que sale) y solo 1 reproduciéndose fuera del fundido;
   preload="none" y src solo cuando hace falta (carga perezosa); en teléfonos con poca batería o ahorro de datos, solo fotogramas. */
(function () {
  "use strict";
  var M = window.MOV_VID_MANIFEST || {"p":{"almeja":1,"almeja_ab":1,"arbol":1,"bicho_ext":1,"bicho_muerto":1,"boca_abajo":1,"brazos_arriba":1,"c_curva":1,"chaturanga":1,"cien":1,"circulo_b":1,"circulo_pierna":1,"cisne":1,"cobra":1,"cuadriceps":1,"curl":1,"dandasana":1,"doble_abierta":1,"doble_cerrada":1,"dragon":1,"esfinge":1,"estocada_baja":1,"estocada_manos":1,"feliz_bebe":1,"flexion":1,"gato":1,"giro_supino":1,"guerrero1":1,"guerrero2":1,"impronta":1,"isquios":1,"lado":1,"lado_pierna":1,"lateral_pie":1,"mariposa":1,"mariposa_rec":1,"media_flexion":1,"mesa":1,"mesa_supina":1,"namaste":1,"natacion":1,"nino":1,"oruga":1,"pajaro_perro":1,"pantorrilla":1,"patada_mesa":1,"patada_prona":1,"perro_abajo":1,"perro_arriba":1,"piernas_pared":1,"pinza":1,"plancha":1,"plancha_ante":1,"plancha_lat":1,"plancha_pierna":1,"plancha_rod":1,"puente":1,"puente_pierna":1,"puntillas":1,"rodillas_pecho":1,"savasana":1,"sentadilla":1,"sentado":1,"sentado_arriba":1,"sentado_cuello":1,"sentado_giro":1,"sentado_lat":1,"sentado_resp":1,"sentado_rod":1,"silla_arriba":1,"silla_brazos":1,"silla_cuello":1,"silla_flex":1,"silla_gato":1,"silla_giro":1,"silla_lat":1,"silla_pose":1,"silla_sent":1,"silla_vaca":1,"sirena":1,"spine_stretch":1,"supino_rod":1,"tadasana":1,"teaser_prep":1,"toque_pie":1,"triangulo":1,"una_pierna":1,"una_pierna_b":1,"vaca":1,"zancada":1,"zancada_baja":1},"v":{"almeja":1,"almeja_ab":1,"arbol":1,"bicho_ext":1,"bicho_muerto":1,"boca_abajo":1,"brazos_arriba":1,"chaturanga":1,"cien":1,"circulo_b":1,"circulo_pierna":1,"cisne":1,"cobra":1,"cuadriceps":1,"curl":1,"dandasana":1,"doble_abierta":1,"doble_cerrada":1,"dragon":1,"esfinge":1,"estocada_baja":1,"estocada_manos":1,"feliz_bebe":1,"flexion":1,"gato":1,"giro_supino":1,"guerrero1":1,"guerrero2":1,"impronta":1,"lado":1,"lado_pierna":1,"lateral_pie":1,"mariposa":1,"mariposa_rec":1,"media_flexion":1,"mesa":1,"mesa_supina":1,"natacion":1,"nino":1,"oruga":1,"pajaro_perro":1,"pantorrilla":1,"patada_mesa":1,"patada_prona":1,"perro_abajo":1,"perro_arriba":1,"piernas_pared":1,"pinza":1,"plancha":1,"plancha_ante":1,"plancha_lat":1,"plancha_pierna":1,"plancha_rod":1,"puente":1,"puente_pierna":1,"puntillas":1,"rodillas_pecho":1,"savasana":1,"sentadilla":1,"sentado":1,"sentado_cuello":1,"sentado_giro":1,"sentado_lat":1,"sentado_resp":1,"sentado_rod":1,"silla_cuello":1,"silla_giro":1,"silla_pose":1,"silla_sent":1,"silla_vaca":1,"sirena":1,"supino_rod":1,"tadasana":1,"teaser_prep":1,"una_pierna":1,"una_pierna_b":1,"vaca":1,"zancada":1},"tr":{}};   /*MANIFEST*/
  var RM = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var base = "";
  function clave(f) { return f && f.slice(-1) === "~" ? f.slice(0, -1) : f }
  function tiene(f) { return !!M.p[clave(f)] }
  function ruta(p) { return base + "modulos/movimiento/fig/" + p }
  function poster(f) { return ruta("p/" + clave(f) + ".jpg") }
  function mini(f) {   // miniatura; empaquetada (pak), solo si ya llegó: si no, movimiento.js dibuja la silueta en canvas
    if (!M.p[clave(f)]) return null; var u = ruta("t/" + clave(f) + ".webp");
    if (window.PAK && PAK.activo && PAK.tiene(u)) { if (!mini.c) mini.c = PAK.calentar(ruta("t/")); return PAK.urlYa(u) || null }
    return u }
  function ahorro() { var c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ""))) }
  function puedeVideo() { return !RM.matches && !ahorro() }
  var tipo = "mp4";   // un solo formato (H.264): Safari iOS y Chrome lo reproducen; el webm no se publica (tope de 512 archivos del artifact)
  function fuente(nombre) { return ruta("v/" + nombre + "." + tipo) }

  /* Escena de video con la misma interfaz que Escena (canvas): ir(fig, dur, espejo, prop), dibujar(now, extra), medir(), actual(), destruir() */
  function VidEscena(caja, op) {
    op = op || {};
    this.op = op; this.caja = caja; this.k = null; this.flip = false; this.cur = 0; this.sucio = true; this.lento = false;
    this.soloFoto = !!op.soloFoto;
    var d = document.createElement("div"); d.className = "mv-vid" + (op.clase ? " " + op.clase : ""); d.setAttribute("aria-hidden", "true");
    this.capas = [0, 1].map(function (i) {
      var c = document.createElement("div"); c.className = "mv-vid-c";
      var im = document.createElement("img"); im.alt = ""; im.decoding = "async"; im.draggable = false;
      c.appendChild(im); d.appendChild(c);
      return { c: c, im: im, v: null, k: null };
    });
    var luz = document.createElement("div"); luz.className = "mv-vid-luz"; d.appendChild(luz);
    caja.appendChild(d); this.el = d;
  }
  VidEscena.prototype.medir = function () { };
  VidEscena.prototype.actual = function () { return this.k };
  VidEscena.prototype.video = function (capa) {
    if (capa.v) return capa.v;
    var v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.preload = "none"; v.disablePictureInPicture = true;
    v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    v.addEventListener("error", function () { capa.c.classList.remove("vid"); }, false);
    v.addEventListener("playing", function () { capa.c.classList.add("vid") }, false);
    capa.c.appendChild(v); capa.v = v; return v;
  };
  VidEscena.prototype.parar = function (capa) { if (capa.v) { try { capa.v.pause() } catch (e) { } capa.v.removeAttribute("src"); try { capa.v.load() } catch (e) { } capa.c.classList.remove("vid") } };
  VidEscena.prototype.reproducir = function (capa, nombre, bucle, alTerminar) {
    var v = this.video(capa), self = this;
    v.loop = !!bucle; v.onended = null;
    if (alTerminar) v.onended = function () { v.onended = null; alTerminar() };
    var src = fuente(nombre);
    if (v.getAttribute("src") !== src) { capa.c.classList.remove("vid"); v.setAttribute("src", src) }
    else try { v.currentTime = 0 } catch (e) { }
    var p = v.play(); if (p && p.catch) p.catch(function () { capa.c.classList.remove("vid"); if (alTerminar) alTerminar() });
    self.sucio = true;
  };
  VidEscena.prototype.ir = function (fig, dur, esp, prop) {
    var k = clave(fig), flip = !!esp !== (fig && fig.slice(-1) === "~");
    if (!tiene(k)) { this.k = null; return false }
    if (k === this.k && flip === this.flip) return true;
    var prev = this.k, prevFlip = this.flip, viejo = this.capas[this.cur];
    this.k = k; this.flip = flip;
    var conVideo = puedeVideo() && !this.soloFoto && !this.lento;
    // transición con video entre posturas consecutivas (mismo lado), si existe y hay tiempo
    var tr = prev && prevFlip === flip && conVideo && dur > .6 ? M.tr[prev + "__" + k] : null;
    if (tr) {
      var self = this;
      viejo.k = k; viejo.im.src = poster(k);
      this.reproducir(viejo, prev + "__" + k, false, function () { if (self.k === k && viejo === self.capas[self.cur]) { if (M.v[k]) self.reproducir(viejo, k, true); else self.parar(viejo) } });
      return true;
    }
    var nuevo = this.capas[1 - this.cur];
    nuevo.k = k; nuevo.c.style.transform = flip ? "scaleX(-1)" : "";
    var t = RM.matches ? 0 : Math.max(.25, Math.min(1.4, (dur || .6) * .8));
    nuevo.c.style.transitionDuration = viejo.c.style.transitionDuration = t + "s";
    var self2 = this, mostrar = function () {
      nuevo.c.classList.add("on"); viejo.c.classList.remove("on");
      setTimeout(function () { if (self2.capas[1 - self2.cur] === viejo && !viejo.c.classList.contains("on")) self2.parar(viejo) }, t * 1000 + 80);
    };
    var src = poster(k);
    if (nuevo.im.getAttribute("src") !== src) { nuevo.im.onload = nuevo.im.onerror = null; nuevo.im.src = src; if (nuevo.im.complete) mostrar(); else { nuevo.im.onload = mostrar; nuevo.im.onerror = mostrar } }
    else mostrar();
    if (conVideo && M.v[k]) this.reproducir(nuevo, k, true); else this.parar(nuevo);
    this.cur = 1 - this.cur;
    // precarga del póster siguiente (lo pide el reproductor con precargar)
    return true;
  };
  VidEscena.prototype.precargar = function (fig) { if (tiene(fig)) { var i = new Image(); i.decoding = "async"; i.src = poster(fig) } };
  VidEscena.prototype.pausa = function (on) {
    var c = this.capas[this.cur]; if (!c.v || !c.v.getAttribute("src")) return;
    try { if (on) c.v.pause(); else if (puedeVideo() && !this.lento) { var p = c.v.play(); if (p && p.catch) p.catch(function () { }) } } catch (e) { }
  };
  VidEscena.prototype.dibujar = function (now, extra) {
    // la respiración la marcan el halo y el anillo; aquí solo la pausa y el «pulso» (brazos que laten) como brillo
    var pausa = extra && extra.pausa;
    if (pausa !== this._p) { this._p = pausa; this.pausa(!!pausa); this.el.classList.toggle("pausa", !!pausa) }
  };
  VidEscena.prototype.ralentizar = function () {   // teléfono que no da abasto: solo fotogramas
    this.lento = true; var c = this.capas[this.cur]; this.parar(c); this.parar(this.capas[1 - this.cur]);
  };
  VidEscena.prototype.destruir = function () { this.parar(this.capas[0]); this.parar(this.capas[1]); if (this.el.parentNode) this.el.parentNode.removeChild(this.el) };

  // al ocultar la pestaña, pausar todo
  document.addEventListener("visibilitychange", function () {
    var vs = document.querySelectorAll("#movimiento .mv-vid video");
    for (var i = 0; i < vs.length; i++) { if (document.hidden) try { vs[i].pause() } catch (e) { } else if (vs[i].getAttribute("src") && vs[i].parentNode.classList.contains("on") && !vs[i].closest(".pausa")) { var p = vs[i].play(); if (p && p.catch) p.catch(function () { }) } }
  });

  window.MOV_VID = {
    M: M, tiene: tiene, poster: poster, mini: mini, clave: clave, VidEscena: VidEscena,
    base: function (b) { base = b || "" }, puedeVideo: puedeVideo
  };
  if (window.PAK && PAK.activo) setTimeout(function () { PAK.calentar("modulos/movimiento/fig/t/") }, 4000);   // miniaturas listas antes de abrir una sesión
})();
