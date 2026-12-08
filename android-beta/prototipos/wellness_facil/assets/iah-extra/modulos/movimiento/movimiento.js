/* IAH · Movimiento — cursos guiados de yoga y pilates (módulo autocontenido)
   Necesita: movimiento_figuras.js (MOV_FIG) y movimiento_datos.js (MOV_DATOS), cargados antes.
   Expone window.MOVIMIENTO y window.movimientoDemo. No toca nada de la app: todo entra por MOVIMIENTO.config(host).
   Guía de integración: /home/claude/qa/movimiento_integracion.md */
(function () {
  "use strict";
  var D = window.MOV_DATOS, FIG = window.MOV_FIG;
  if (!D || !FIG) { console.warn("movimiento: faltan movimiento_datos.js o movimiento_figuras.js"); return }
  var KEY = "iah_mov_v1";
  var RM = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var CFG = { base: "", musica: "propia", nombre: "", enCrisis: null, cargar: null, guardar: null, conversar: null, senal: null, ayudaCrisis: null,
    hablar: null, callar: null, clips: null, pista: null, alAbrir: null, alCerrar: null, audio: null, sinGuardia: false };
  var CUR = {}; D.C.forEach(function (c) { CUR[c.id] = c });
  var SES = {}; D.C.forEach(function (c) { c.sesiones.forEach(function (s) { SES[s.id] = { s: s, c: c } }) });
  var RAP = 1;   // QA: factor de velocidad (0.1 = diez veces más rápido)

  /* ============================== utilidades ============================== */
  function $(s, r) { return (r || document).querySelector(s) }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)) }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] }) }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2) }
  function minTxt(s) { var m = Math.round(s / 60); return m <= 1 ? "1 min" : m + " min" }
  function ahora() { return Date.now() }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2 }
  function dura(txt) { return txt ? .6 + String(txt).length / 14.5 : 0 }   // segundos que tarda la voz (≈ ritmo natural)
  function url(p) { return (CFG.base || "") + p }
  var NUM = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince"];
  function crisis() { try { return !!(CFG.enCrisis && CFG.enCrisis()) } catch (e) { return false } }

  /* ============================== documento (progreso) ============================== */
  var DOC = null;
  function docVacio() { return { v: 1, t: 0, h: [], cur: {}, pref: { voz: true, mus: true, cond: [], aviso: 0 }, ult: null } }
  function leer() {
    var d = null;
    try { if (CFG.cargar) d = CFG.cargar(); } catch (e) { }
    if (!d) try { d = JSON.parse(localStorage.getItem(KEY) || "null") } catch (e) { d = null }
    DOC = (d && d.v) ? d : docVacio();
    DOC.pref = DOC.pref || { voz: true, mus: true, cond: [], aviso: 0 }; DOC.pref.cond = DOC.pref.cond || []; DOC.h = DOC.h || []; DOC.cur = DOC.cur || {};
    return DOC;
  }
  function guardar() {
    if (DEMO) return;
    DOC.t = ahora(); if (DOC.h.length > 150) DOC.h = DOC.h.slice(-150);
    try { if (CFG.guardar) CFG.guardar(DOC); else localStorage.setItem(KEY, JSON.stringify(DOC)) } catch (e) { }
  }
  function doc() { return DOC || leer() }
  function hechas(cid) { var c = doc().cur[cid]; return c && c.hechas ? c.hechas : [] }
  function hecha(sid) { var x = SES[sid]; return !!x && hechas(x.c.id).indexOf(sid) >= 0 }
  function siguienteDe(cid) { var c = CUR[cid]; if (!c) return null; var h = hechas(cid); for (var i = 0; i < c.sesiones.length; i++) if (h.indexOf(c.sesiones[i].id) < 0) return c.sesiones[i]; return null }

  /* ============================== plan de una sesión ============================== */
  function evita(conds) { var e = {}; (conds || []).forEach(function (k) { var c = D.COND[k]; if (c) c.evita.forEach(function (t) { e[t] = 1 }) }); return e }
  function choca(p, ev) { return (p.tags || []).some(function (t) { return ev[t] }) }
  function ciclo(p) { var s = 0; (p.ci || []).forEach(function (f) { s += f[2] }); return s }
  function apta(k, ev) {   // devuelve la clave apta (la misma, su alternativa, o null)
    var seen = 0, cur = k;
    while (cur && seen < 5) { var p = D.P[cur]; if (!p) return null; if (!choca(p, ev)) return cur; cur = p.alt; seen++ }
    return null;
  }
  function ritmoDe(p, s, c) { return p.ritmo || s.ritmo || c.ritmo || [4, 5] }

  function construir(sid, opt) {
    opt = opt || {};
    var x = SES[sid]; if (!x) return null;
    var s = x.s, c = x.c, ev = evita(opt.cond || []), k = opt.rapido || RAP;
    var segs = [], cambios = [], visto = {}, t0 = 0, ojoDicho = {};
    var noche = c.id === "dormir" || /noche|dormir/i.test(s.n), tono = c.t === "pilates" ? "p" : "y";
    // ajuste a la duración nominal: las sesiones más largas sostienen más y repiten más (la progresión del curso).
    // 1) los ciclos crecen con el mismo factor, con un tope por nivel (p.max = [suave, medio, intenso]); 2) las posturas sostenidas absorben el resto
    var lv = clamp((s.nivel || 1) - 1, 0, 2), items = [], tgt = s.min * 60;
    s.seq.forEach(function (it) { var kk = apta(it[0], ev); if (!kk) { items.push(null); return } var pp = D.P[kk], nn = it[1], p00 = D.P[it[0]];
      if (kk !== it[0]) { if (p00.ci && !pp.ci) nn = nn * ciclo(p00); else if (!p00.ci && pp.ci) nn = Math.max(2, nn / ciclo(pp)) }
      items.push({ k: kk, p: pp, n: nn, ls: pp.lado ? 2 : 1 }) });
    var nat = 0, ntr = 0; items.forEach(function (o) { if (!o) return; nat += (o.p.ci ? o.n * ciclo(o.p) : o.n) * o.ls; ntr += 7.5 * o.ls });
    var fit = opt.sinAjuste ? 1 : clamp((tgt - ntr) / Math.max(1, nat), .8, 2.6), ciT = 0, hoT = 0;
    items.forEach(function (o) { if (!o) return; if (o.p.ci) { var top = o.p.max ? o.p.max[lv] : Math.max(o.n, Math.min(14, o.n * 3)); o.n2 = clamp(Math.round(o.n * fit), 1, Math.max(top, Math.round(o.n))); ciT += o.n2 * ciclo(o.p) * o.ls } else hoT += o.n * o.ls });
    var fitH = opt.sinAjuste ? 1 : clamp((tgt - ntr - ciT) / Math.max(1, hoT), .8, 3.2);
    // las posturas activas no se alargan más del doble (máx. 90 s); lo que sobra va a los descansos, la respiración y el yin
    var LIBRE = /^(savasana|descanso|piernas_pared|yin_|respiracion|llegada|cierre|mariposa_rec)/;
    var extra = 0, libT = 0;
    items.forEach(function (o) { if (!o || o.p.ci) return; var want = o.n * fitH;
      if (!LIBRE.test(o.k)) { var cap = Math.max(o.n, Math.min(o.n * 2, 90)); if (want > cap) { extra += (want - cap) * o.ls; want = cap } } else libT += o.n * o.ls; o.w = want });
    items.forEach(function (o) { if (!o || o.p.ci) return; var w = o.w + (LIBRE.test(o.k) && libT ? extra * o.n / libT : 0); o.n2 = Math.max(5, Math.round(w / 5) * 5) });
    s.seq.forEach(function (it, i) {
      var key = apta(it[0], ev), p0 = D.P[it[0]];
      if (!key) { cambios.push({ de: p0.n, a: null }); return }
      var p = D.P[key], n = items[i].n2;
      if (key !== it[0]) cambios.push({ de: p0.n, a: p.n });
      var lados = p.lado ? [0, 1] : [null];
      lados.forEach(function (ld, j) {
        var g = { k: key, p: p, n: p.n, sa: p.sa || "", lado: ld === null ? "" : (ld ? "Lado izquierdo" : "Lado derecho"), esp: ld === 1, cues: [], ri: ritmoDe(p, s, c), i: segs.length };
        // transición: cómo entrar (primera vez) o un aviso corto
        var ent;
        if (j === 1) ent = [D.FR.cambio];
        else if (!visto[key]) ent = ["Ahora, " + p.n.charAt(0).toLowerCase() + p.n.slice(1) + "."].concat(p.en || []);
        else ent = ["De nuevo, " + p.n.charAt(0).toLowerCase() + p.n.slice(1) + "."];
        if (segs.length === 0 && !opt.sinInicio) { var ap = D.FR.apertura ? D.FR.apertura[noche ? "noche" : c.t] : null; ent = [D.FR.inicio[(s.id.length) % D.FR.inicio.length]].concat(ap ? [ap] : [], ent) }
        var tt = .8;
        ent.forEach(function (l, ei) { g.cues.push({ t: tt, txt: l, k: "entrada", pr: 2 }); tt += durV(l, tono) + .45;
          if (ei === ent.length - (p.en && !visto[key] && j === 0 ? p.en.length : 0) - 1 && c.t === "yoga" && p.sa && !visto[key] && j === 0 && window.MOV_VOZ && MOV_VOZ.sanscrito(p.sa, tono)) {
            var sq = MOV_VOZ.sanscrito(p.sa, tono); g.cues.push({ t: tt - .15, txt: p.sa, k: "sanscrito", pr: 2, ids: sq, soloClip: true }); tt += MOV_VOZ.dur(sq) + .35 } });
        g.tr = clamp(tt + .6, 4, 16);
        // cuerpo
        if (p.ci) {
          var reps = j === 1 || !p.lado ? n : n, fs = [], tf = 0;
          for (var r = 0; r < reps; r++) p.ci.forEach(function (f, fi) { fs.push({ f: f[0], fase: f[1], s: f[2], txt: f[3], rep: r, fi: fi, t: tf }); tf += f[2] });
          g.fases = fs; g.reps = reps; g.dur = tf;
          fs.forEach(function (f) {
            var tA = g.tr + f.t;
            if (f.rep < 2 && f.txt) g.cues.push({ t: tA, txt: f.txt, k: "resp", pr: 1 });
            else if (f.fi === 0 && f.rep >= 2) g.cues.push({ t: tA, txt: f.rep === reps - 1 ? "Última." : NUM[f.rep + 1] ? NUM[f.rep + 1].charAt(0).toUpperCase() + NUM[f.rep + 1].slice(1) + "." : "", k: "cuenta", pr: 1 });
          });
          // cuidado (primera vez) y ánimo (ciclos largos), en la 2.ª fase de una vuelta sin texto propio
          var fase2 = function (r) { for (var z = 0; z < fs.length; z++) if (fs[z].rep === r && fs[z].fi === 1 && fs[z].s >= 2.4) return fs[z]; return null };
          var sg = D.FR.seguro, tg = p.tags || [];
          if (sg && !ojoDicho["ci:" + key] && j === 0 && reps >= 3) { var fz = fase2(2), lin = tg.indexOf("core_intenso") >= 0 || tg.indexOf("flexion") >= 0 ? sg.lumbar : tg.indexOf("extension") >= 0 ? sg.dolor : null;
            if (fz && lin) { ojoDicho["ci:" + key] = 1; g.cues.push({ t: g.tr + fz.t + .3, txt: lin, k: "seguro", pr: 0 }) } }
          var an = D.FR.animo && D.FR.animo[c.t];
          if (an && reps >= 6) { var fa = fase2(Math.floor(reps * .6)); if (fa) g.cues.push({ t: g.tr + fa.t + .3, txt: an[(i + j + segs.length) % an.length], k: "animo", pr: 0 }) }
          if (p.al && p.al.length && reps >= 4) g.cues.push({ t: g.tr + fs[Math.min(fs.length - 1, p.ci.length * 2)].t + .2, txt: p.al[0], k: "alineacion", pr: 1, mudo: true });
        } else {
          g.dur = n;
          var al = (p.al || []).slice(), ini = g.tr + 1.5, fin = g.tr + n - 4;
          if (j === 1 && al.length) al = [al[0]];
          var ri = g.ri, cyc = ri[0] + ri[1];
          if (p.guia) {   // respiración guiada: inhala/exhala en voz al ritmo, las primeras vueltas
            var nv = Math.min(3, Math.floor(n / cyc));
            for (var v = 0; v < nv; v++) { g.cues.push({ t: g.tr + v * cyc + .1, txt: "Inhala", k: "resp", pr: 1 }); g.cues.push({ t: g.tr + v * cyc + ri[0] + .1, txt: "Exhala", k: "resp", pr: 1 }) }
            ini = g.tr + nv * cyc + .3;
          }
          var gap = al.length ? Math.max(4.5, (fin - ini) / (al.length + (n >= 75 ? 1.5 : .6))) : 0, tt2 = ini;
          al.forEach(function (l) { if (tt2 + dura(l) <= fin) { g.cues.push({ t: tt2, txt: l, k: "alineacion", pr: 1 }); tt2 += Math.max(gap, dura(l) + 2.5) } });
          if (p.ojo && !ojoDicho[key] && j === 0) { ojoDicho[key] = 1; var to = Math.min(tt2, fin - dura(p.ojo)); if (to > g.tr) g.cues.push({ t: to, txt: p.ojo, k: "ojo", pr: 1 }); tt2 = to + dura(p.ojo) + 3 }
          if (n >= 75) {   // silencios largos: frases breves de presencia, cada ~40 s
            var yin = /^yin_/.test(key) || n >= 90, q = 0;
            for (var tq = Math.max(tt2 + 14, g.tr + 30); tq < g.tr + n - 18; tq += 40) { g.cues.push({ t: tq, txt: D.FR.presencia[(i + q++) % D.FR.presencia.length], k: "presencia", pr: 0 }) }
            if (yin && key !== "savasana" && key !== "descanso_lado") g.cues.push({ t: g.tr + n - 12, txt: D.FR.yin_salida, k: "salida", pr: 1 });
          } else if (n >= 28 && !p.guia && key.indexOf("llegada") < 0) g.cues.push({ t: g.tr + n - 6.5, txt: D.FR.ultima[(i + j) % 2], k: "ultima", pr: 0 });
        }
        // ojo visible siempre durante la postura
        g.ojo = p.ojo || "";
        visto[key] = 1;
        segs.push(g);
      });
    });
    // escala de tiempo (QA, demo)
    var tot = 0;
    segs.forEach(function (g) {
      if (k !== 1) { g.tr *= k; g.dur *= k; g.cues.forEach(function (q) { q.t *= k }); if (g.fases) g.fases.forEach(function (f) { f.t *= k; f.s *= k }); g.ri = [g.ri[0] * k, g.ri[1] * k] }
      g.cues.sort(function (a, b) { return a.t - b.t });
      g.cues.forEach(function (q) { if (!q.ids) q.ids = vozFrases(q.txt, tono) });   // la línea como secuencia de clips (null = voz del sistema)
      g.ini = tot; tot += g.tr + g.dur;
    });
    var fin = noche ? D.FR.fin_noche : D.FR.fin[sid.length % D.FR.fin.length];
    return { id: sid, s: s, c: c, segs: segs, total: tot, cambios: cambios, fin: fin, tono: tono, musica: c.musica === "CH" ? "CH" + ((s.ck || 0) + 1) : c.musica, noche: noche };
  }

  /* ============================== voz ============================== */
  var VZ = { voz: null, hablando: false, fin: 0, unl: false, audio: null };
  function elegirVoz() {
    try {
      var l = speechSynthesis.getVoices().filter(function (v) { return /^es/i.test(v.lang) });
      var sc = function (v) { var s = 0, n = v.name.toLowerCase();
        if (/premium|enhanced|mejorad|natural|neural|online/.test(n)) s += 50;
        if (/es-cl/i.test(v.lang)) s += 14; else if (/es-(us|mx|419|ar|co)/i.test(v.lang)) s += 8; else if (/es-es/i.test(v.lang)) s += 4;
        if (/jorge|diego|juan|pablo|carlos|andr[eé]s|enrique|alvaro|álvaro|google español/.test(n)) s += 6; if (v.localService) s += 2; return s };
      l.sort(function (a, b) { return sc(b) - sc(a) });
      var saved = null; try { saved = localStorage.getItem("iah_voz") } catch (e) { }
      VZ.voz = l.filter(function (v) { return v.name === saved })[0] || l[0] || null;
    } catch (e) { VZ.voz = null }
  }
  /* 8-nov (Jorge): sin voces del sistema; solo clips grabados de IAH */
  /* banco de frases grabadas (movimiento_voz.js; se carga solo si el anfitrión no lo cargó) */
  function vozFrases(txt, tono) { try { return window.MOV_VOZ ? MOV_VOZ.frases(txt, tono) : null } catch (e) { return null } }
  function durV(txt, tono) { var l = vozFrases(txt, tono); return l ? window.MOV_VOZ.dur(l) : dura(txt) }
  function tonoAct() { return PL && PL.plan && PL.plan.c && PL.plan.c.t === "pilates" ? "p" : "y" }
  function vozCargar() {
    try {
      var b = (CFG.base || "") + "modulos/movimiento/";
      if (window.MOV_VOZ) { MOV_VOZ.base(b + "voz/"); return }
      if (document.getElementById("movVozJs") || !document.createElement) return;
      var sc = document.createElement("script"); sc.id = "movVozJs"; sc.src = b + "movimiento_voz.js"; sc.async = true;
      sc.onload = function () { if (window.MOV_VOZ) MOV_VOZ.base(b + "voz/") };
      (document.head || document.documentElement).appendChild(sc);
    } catch (e) { }
  }
  function precargarVoz() {   // las próximas frases del reproductor (actual y siguiente postura)
    if (!PL || !window.MOV_VOZ) return;
    var n = 0, segs = PL.plan.segs, l = [];
    for (var si = PL.i; si < segs.length && n < 6; si++) { var g = segs[si];
      for (var k = 0; k < g.cues.length && n < 6; k++) { var q = g.cues[k]; if (si === PL.i && (PL.dicho[k] || q.t < PL.t)) continue; if (q.mudo) continue;
        var ids = q.ids || vozFrases(q.txt, tonoAct()); if (ids) { l = l.concat(ids); n++ } } }
    if (PL.i >= segs.length - 1) { var f = vozFrases(PL.plan.fin, tonoAct()); if (f) l = l.concat(f) }
    MOV_VOZ.precargar(l);
  }
  function desbloquear() {   // dentro de un gesto: iPhone necesita esto para hablar después
    try { if (window.MOV_VOZ) MOV_VOZ.desbloquear() } catch (e) { }
    if (VZ.unl) return; VZ.unl = true;
    
  }
  function callar() { try { if (window.MOV_VOZ) MOV_VOZ.parar() } catch (e) { } try { if (CFG.callar) CFG.callar() } catch (e) { }  if (VZ.audio) { try { VZ.audio.pause() } catch (e) { } VZ.audio = null } VZ.hablando = false; duck(false) }
  async function reproducirMedio(audio, rol, vigente, id) {
    const espejo = window.WellnessEspejo;
    if (espejo) {
      if (!await espejo.conectarMedio(audio, rol) || !vigente()) return;
      if (id) espejo.frase?.(id, audio);
    }
    if (vigente()) await audio.play();
  }
  function decir(txt, pr, ids, soloClip) {
    if (!txt || !doc().pref.voz) return;
    if (ids === undefined) ids = vozFrases(txt, tonoAct());
    if (soloClip && !ids) return;
    var t = performance.now() / 1000;
    var ocupado = VZ.hablando && t < VZ.fin;
    if (ocupado && pr < 2) return;            // las frases menores no pisan a nadie
    if (ocupado) callar();
    if (ids) {   // la voz de IAH: clips encadenados; si uno no carga, la voz del sistema dice la línea (si aún no sonó nada)
      VZ.fin = t + window.MOV_VOZ.dur(ids) + .2; VZ.hablando = true; duck(true);
      MOV_VOZ.decir(ids, function () { VZ.hablando = false; duck(false) }, function (yaSono) { VZ.hablando = false; duck(false); if (!yaSono && !soloClip) decir(txt, 2, null) });
      return;
    }
    VZ.fin = t + dura(txt) / (RAP < 1 ? 1 : 1); VZ.hablando = true; duck(true);
    var clip = CFG.clips && CFG.clips[txt];
    if (clip) {
      var a = new Audio(url(clip));
      VZ.audio = a;
      a.volume = window.WellnessEspejo && /\/C0[26]\.mp3$/.test(clip) ? .6 : .95;
      a.onended = function () { if (VZ.audio === a) { VZ.hablando = false; duck(false) } };
      reproducirMedio(a, "voz", () => VZ.audio === a, clip.split("/").pop().replace(/\.mp3$/, "")).catch(a.onended);
      return;
    }
    if (CFG.hablar) { try { CFG.hablar(txt, { prioridad: pr, lang: "es-CL" }); setTimeout(function () { VZ.hablando = false; duck(false) }, dura(txt) * 1000) } catch (e) { } return }
    VZ.hablando = false; duck(false); return; /* sin clip grabado: silencio (el texto está en pantalla), nunca la voz del sistema */
    try {
      var u = new SpeechSynthesisUtterance(txt);
      if (VZ.voz) { u.voice = VZ.voz; u.lang = VZ.voz.lang } else u.lang = "es-CL";
      u.rate = .9; u.pitch = .96; u.volume = 1;
      u.onend = u.onerror = function () { VZ.hablando = false; duck(false) };
      speechSynthesis.speak(u);
    } catch (e) { VZ.hablando = false; duck(false) }
  }

  /* ============================== música y campanas ============================== */
  // Fondos del catálogo a −16,4 LUFS y tomas de Yoga a ~−22 LUFS.
  var MU = { a: [], id: null, vol: window.WellnessEspejo ? .25 : .3, d: 1, dObj: 1, tk: null, on: false };
  function duck(si) { MU.dObj = si && !window.WellnessEspejo ? .5 : 1; try { CFG.ducking && CFG.ducking(!!si) } catch (e) { } }
  function entradaMusical(src) {
    var x = { el: new Audio(src), g: 0, obj: 1 };
    x.el.preload = "auto";
    x.el.volume = 0;
    MU.a.push(x);
    reproducirMedio(x.el, "musica", () => MU.on && MU.a.includes(x) && x.obj === 1).catch(() => { x.obj = 0 });
  }
  window.addEventListener("alma-seleccion",()=>musicaParar(false));
  function musicaIniciar(id) {
    if(window.MusicaAlma?.activa()) return;
    if (!doc().pref.mus || !id) return;
    if (CFG.musica === "app") { try { CFG.pista && CFG.pista(id) } catch (e) { } return }
    musicaParar(true);
    MU.id = id; MU.on = true; MU.d = 1;
    entradaMusical(url("musica/" + id + ".mp3"));
    if (!MU.tk) MU.tk = setInterval(musicaTick, 200);
  }
  function musicaTick() {
    if (!MU.on && !MU.a.length) { clearInterval(MU.tk); MU.tk = null; return }
    MU.d += (MU.dObj - MU.d) * .25;
    for (var i = MU.a.length - 1; i >= 0; i--) {
      var x = MU.a[i], el = x.el;
      x.g += (x.obj - x.g) * .12; if (Math.abs(x.obj - x.g) < .01) x.g = x.obj;
      try { el.volume = clamp(x.g * MU.vol * MU.d * (PL && PL.pausa ? .35 : 1), 0, 1) } catch (e) { }
      // bucle con fundido: cuando faltan 6 s entra otra copia
      if (MU.on && x.obj === 1 && el.duration && el.currentTime > el.duration - 6 && i === MU.a.length - 1) {
        x.obj = 0; entradaMusical(el.src);
      }
      if (x.obj === 0 && x.g === 0) { try { el.pause() } catch (e) { } MU.a.splice(i, 1) }
    }
  }
  function musicaParar(rapido) {
    if (CFG.musica === "app") { try { CFG.pista && CFG.pista(null) } catch (e) { } return }
    MU.on = false; MU.a.forEach(function (x) { x.obj = 0; if (rapido) { try { if(window.WellnessEspejo?.detener)WellnessEspejo.detener(x.el);else x.el.pause() } catch (e) { } x.g = 0 } });
    if (rapido) MU.a = [];
  }
  var campanas = new Set();
  function cortarCampanas() {
    for (const audio of campanas) audio.pause();
    campanas.clear();
  }
  function campana(cual, vol) {
    if (!doc().pref.mus || DEMO_MUDO) return;
    var f = { inicio: "sonidos/cuenco_strikes_1.mp3", fin: "sonidos/cuenco_strikes_1.mp3", paso: "sonidos/campanas_notes_49.mp3", lado: "sonidos/kalimba_notes_23.mp3" }[cual];
    var a = new Audio(url(f));
    a.volume = vol || .18;
    campanas.add(a);
    a.onended = a.onerror = () => campanas.delete(a);
    reproducirMedio(a, "musica", () => campanas.has(a)).catch(a.onerror);
  }

  /* ============================== escena: figura, halo y anillo ============================== */
  var ESC = null;
  function Escena(cv, op) {
    this.cv = cv; this.x = cv.getContext("2d"); this.op = op || {};
    this.A = null; this.de = null; this.a = null; this.tm = 0; this.mdur = 1; this.esp = false; this.prop = null; this.sucio = true; this.br = 1;
    this.chispas = []; for (var i = 0; i < (this.op.chispas || 0); i++) this.chispas.push({ x: Math.random(), y: Math.random() * .8, f: .3 + Math.random() * .7, p: Math.random() * 6.28, s: .6 + Math.random() * 1.4 });
    this.medir();
  }
  Escena.prototype.medir = function () {
    var r = this.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, this.op.dprMax || 2);
    if (this.lento) dpr = 1;
    this.w = r.width || 300; this.h = r.height || 300;
    var W = Math.round(this.w * dpr), H = Math.round(this.h * dpr);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H }
    this.dpr = dpr; this.sucio = true;
  };
  Escena.prototype.ir = function (fig, dur, esp, prop) {
    var A = FIG.fig(fig) || FIG.F.tadasana;
    var desde = this.actual();
    this.de = desde || A; this.a = A; this.tm = performance.now(); this.mdur = RM.matches ? 1 : Math.max(1, dur * 1000);
    if (esp !== undefined && esp !== this.esp) { this.de = A; this.esp = esp; this.alfaFlip = performance.now() }
    this.prop = prop || null; this.sucio = true;
  };
  Escena.prototype.actual = function () {
    if (!this.a) return null;
    var t = clamp((performance.now() - this.tm) / this.mdur, 0, 1);
    return t >= 1 ? this.a : FIG.mezcla(this.de, this.a, ease(t));
  };
  Escena.prototype.dibujar = function (now, extra) {
    var x = this.x, w = this.w, h = this.h, morph = this.a && (now - this.tm) < this.mdur + 30;
    var flip = this.alfaFlip && now - this.alfaFlip < 500;
    var pulso = extra && extra.pulso, chis = this.chispas.length && !RM.matches && !this.lento;
    if (!(morph || flip || pulso || chis || this.sucio)) return;
    this.sucio = false;
    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, w, h);
    // suelo de luz
    var fy = h * (this.op.suelo || .8);
    if (!this.suelo || this.suelo.w !== w) {   // resplandor elíptico del suelo, pintado una vez
      var sc = document.createElement("canvas"), sw = Math.round(w), sh = Math.round(w * .2); sc.width = sw; sc.height = sh; var sx = sc.getContext("2d");
      sx.translate(sw / 2, sh / 2); sx.scale(1, .2); var g = sx.createRadialGradient(0, 0, 0, 0, 0, sw * .46); g.addColorStop(0, "rgba(255,196,120,.42)"); g.addColorStop(1, "rgba(255,196,120,0)");
      sx.fillStyle = g; sx.fillRect(-sw, -sh * 5, sw * 2, sh * 10); this.suelo = { c: sc, w: w } }
    x.drawImage(this.suelo.c, 0, fy - this.suelo.c.height / 2, w, this.suelo.c.height);
    x.strokeStyle = "rgba(255,214,150,.55)"; x.lineWidth = 1; x.beginPath(); x.moveTo(w * .12, fy + .5); x.lineTo(w * .88, fy + .5); x.stroke();
    if (chis) {   // chispas de luz que titilan
      for (var i = 0; i < this.chispas.length; i++) { var c = this.chispas[i], al = Math.pow(Math.max(0, Math.sin(now / 1000 * c.f + c.p)), 6);
        if (al < .02) continue; x.globalAlpha = al * .9; x.fillStyle = "#ffe3a8"; x.beginPath(); x.arc(c.x * w, c.y * fy, c.s, 0, 6.283); x.fill() }
      x.globalAlpha = 1;
    }
    var A = this.actual(); if (!A) return;
    if (pulso) { A = A.slice(); var o = Math.sin(now / 1000 * 2 * Math.PI * 2.2) * 7; A[3] += o; A[4] += o; A[5] += o; A[6] += o }
    var s = (this.op.escala || .0092) * Math.min(w, h * 1.15);
    var alfa = flip ? clamp((now - this.alfaFlip) / 500, 0, 1) : 1;
    FIG.dibujar(x, { A: A, cx: w / 2, cy: fy, s: s, espejo: this.esp, prop: this.prop, alfa: alfa, brillo: this.lento ? .6 : 1 });
  };

  /* Escena mixta: figura de luz de Runway (MOV_VID: fotograma + bucle de video) y, si falta el archivo, el dibujo en canvas de siempre */
  function EscenaMixta(cv, op) {
    this.c = new Escena(cv, op); this.v = null; this.modo = "c"; this.lento = false;
    if (window.MOV_VID) { MOV_VID.base(CFG.base || ""); this.v = new MOV_VID.VidEscena(cv.parentNode, { clase: op.clase, soloFoto: op.soloFoto }); cv.parentNode.insertBefore(this.v.el, cv) }
  }
  EscenaMixta.prototype.ir = function (fig, dur, esp, prop) {
    if (this.v && this.v.ir(fig, dur, esp, prop)) { if (this.modo !== "v") { this.modo = "v"; this.c.cv.style.visibility = "hidden"; this.v.el.style.visibility = "" } return }
    if (this.modo !== "c") { this.modo = "c"; this.c.cv.style.visibility = ""; if (this.v) this.v.el.style.visibility = "hidden"; this.c.a = null; this.c.sucio = true }
    this.c.ir(fig, dur, esp, prop);
  };
  EscenaMixta.prototype.dibujar = function (now, extra) { if (this.modo === "v") this.v.dibujar(now, extra); else this.c.dibujar(now, extra) };
  EscenaMixta.prototype.medir = function () { this.c.medir() };
  EscenaMixta.prototype.ralentizar = function () { this.lento = this.c.lento = true; this.c.medir() };   // el canvas se aligera; el video sigue
  EscenaMixta.prototype.ft = function (ft, ms) { if (CFG.sinGuardia) return; if (this.v && !this.v.lento && ft > 45 && ms > 6000) this.v.ralentizar() };   // solo un teléfono que de verdad no puede: fotogramas
  EscenaMixta.prototype.precargar = function (fig) { if (this.v) this.v.precargar(fig) };
  EscenaMixta.prototype.destruir = function () { if (this.v) this.v.destruir() };
  function soltarEsc() { if (ESC && ESC.destruir) ESC.destruir(); ESC = null }

  /* ============================== reproductor ============================== */
  var PL = null, RAF = 0, DEMO = false, DEMO_MUDO = false, LAST = 0, FT = 16;
  function nuevoPlayer(plan) {
    return { plan: plan, i: 0, t: 0, pausa: false, dicho: {}, seg: null, fin: false, practicado: 0, inicio: ahora(), faseI: -1, ultFig: null };
  }
  function segActual() { return PL && PL.plan.segs[PL.i] }
  function figDe(g, tt) {   // figura que corresponde al instante tt (relativo al inicio del cuerpo)
    if (!g.fases) return { f: g.p.f, morph: g.tr * .7 };
    if (tt < 0) return { f: g.fases[0].f, morph: g.tr * .7 };
    for (var i = g.fases.length - 1; i >= 0; i--) if (tt >= g.fases[i].t) return { f: g.fases[i].f, morph: Math.min(g.fases[i].s * .85, 2.4 * RAP > 2.4 ? 2.4 : Math.max(.2, g.fases[i].s * .85)), fi: i };
    return { f: g.fases[0].f, morph: 1 };
  }
  function faseResp(g, tt) {   // 0..1 respiración del halo y etiqueta
    if (tt < 0) return { b: .35, et: "Prepárate" };
    if (g.fases) {
      var fi = 0; for (var i = g.fases.length - 1; i >= 0; i--) if (tt >= g.fases[i].t) { fi = i; break }
      var f = g.fases[fi], q = clamp((tt - f.t) / Math.max(.1, f.s), 0, 1);
      if (f.fase === "in") return { b: ease(q), et: "Inhala", fi: fi };
      if (f.fase === "ex") return { b: 1 - ease(q), et: "Exhala", fi: fi };
      return { b: .9, et: "Sostén", fi: fi };
    }
    var ri = g.ri, cyc = ri[0] + ri[1], m = tt % cyc;
    return m < ri[0] ? { b: ease(m / ri[0]), et: "Inhala" } : { b: 1 - ease((m - ri[0]) / ri[1]), et: "Exhala" };
  }
  function iniciarPlan(plan, demo) {
    PL = nuevoPlayer(plan); DEMO = !!demo;
    vista("player");
    pintarSeg(true);
    if (!DEMO) { campana("inicio", .22); musicaIniciar(plan.musica); pedirWake() }
    else if (!DEMO_MUDO) musicaIniciar(plan.musica);
    LAST = performance.now(); loop();
  }
  function loop() {
    cancelAnimationFrame(RAF);
    RAF = requestAnimationFrame(function tick(now) {
      if (!PL || V.vista !== "player") return;
      var dt = Math.min(.25, (now - LAST) / 1000); LAST = now;
      FT = FT * .94 + (dt * 1000) * .06;
      if (FT > 24 && ESC && !ESC.lento && now - (PL.inicioMs || (PL.inicioMs = now)) > 3000) ESC.ralentizar()
      if (ESC && ESC.ft) ESC.ft(FT, now - (PL.inicioMs || now));
      if (!PL.pausa && !PL.fin) avanzar(dt);
      pintarFrame(now);
      RAF = requestAnimationFrame(tick);
    });
  }
  function avanzar(dt) {
    var g = segActual(); if (!g) return;
    PL.t += dt; PL.practicado += dt;
    // voz programada
    for (var i = 0; i < g.cues.length; i++) { var q = g.cues[i]; if (!PL.dicho[i] && PL.t >= q.t) { PL.dicho[i] = 1; if (PL.t - q.t < 2.5) { cue(q); } } }
    // figura según la fase
    var fd = figDe(g, PL.t - g.tr);
    if (fd.f !== PL.ultFig || fd.fi !== PL.faseI) { PL.ultFig = fd.f; PL.faseI = fd.fi; if (ESC) ESC.ir(fd.f, PL.t < g.tr ? Math.min(2.6, g.tr * .7) : fd.morph, g.esp, g.k === "piernas_pared" ? "piernas_pared" : fd.f) }
    if (!PL.preT || PL.t - PL.preT > 1.5 || PL.t < PL.preT) { PL.preT = PL.t; precargarVoz() }
    if (PL.t >= g.tr + g.dur) siguiente(true);
  }
  function cue(q) {
    if (q.mudo) { subtitulo(q.txt); return }
    subtitulo(q.txt, q.k);
    if (DEMO && DEMO_MUDO) return;
    decir(q.txt, q.pr, q.ids || undefined, q.soloClip);
  }
  function siguiente(auto) {
    if (!PL) return;
    var segs = PL.plan.segs;
    if (PL.i >= segs.length - 1) { terminar(true); return }
    PL.i++; PL.t = 0; PL.dicho = {}; PL.faseI = -1;
    if (!auto) callar();
    if (!DEMO) { DOC.ult = { id: PL.plan.id, i: PL.i, t: ahora() }; guardar() }
    if (segs[PL.i].lado === "Lado izquierdo") campana("lado", .1); else campana("paso", .08);
    pintarSeg();
  }
  function anterior() {
    if (!PL) return; callar();
    if (PL.t > 4 || PL.i === 0) { PL.t = 0 } else { PL.i--; PL.t = 0 }
    PL.dicho = {}; PL.faseI = -1; pintarSeg();
  }
  function pausar(si) {
    if (!PL) return; PL.pausa = si === undefined ? !PL.pausa : si;
    if (PL.pausa) { callar(); cortarCampanas(); soltarWake() } else { pedirWake(); LAST = performance.now() }
    var b = $("#mvPlay"); if (b) { b.classList.toggle("on", !PL.pausa); b.setAttribute("aria-label", PL.pausa ? "Seguir" : "Pausa"); b.querySelector(".mv-ico").innerHTML = PL.pausa ? ICO.play : ICO.pausa }
    var st = $("#mvPly"); if (st) st.classList.toggle("pausa", PL.pausa);
    subtitulo(PL.pausa ? "En pausa. Respira; aquí te espero." : "", "pausa");
  }
  function terminar(completa) {
    if (!PL) return;
    var plan = PL.plan, seg = Math.round(PL.practicado / RAP);
    PL.fin = true; callar(); soltarWake();
    if (!DEMO) {
      var ok = completa || PL.practicado >= plan.total * .8;
      DOC.h.push({ id: plan.id, c: plan.c.id, t: ahora(), s: seg, ok: ok });
      if (ok) { var cu = DOC.cur[plan.c.id] = DOC.cur[plan.c.id] || { ini: ahora(), hechas: [] }; if (cu.hechas.indexOf(plan.id) < 0) cu.hechas.push(plan.id); cu.t = ahora() }
      DOC.ult = null; guardar();
      try { CFG.senal && CFG.senal("movimiento", plan.c.n + " · " + plan.s.n + " (" + minTxt(seg) + (ok ? "" : ", a medias") + ")") } catch (e) { }
      if (completa) {
        campana("fin", .24);
        decir(plan.fin, 2, vozFrases(plan.fin, plan.c.t === "pilates" ? "p" : "y"));
        setTimeout(function () { if (!PL || PL.plan !== plan) return; musicaParar(false) }, plan.noche ? 20000 : 6000);
      } else { cortarCampanas(); musicaParar(true) }
    }
    vistaFin(plan, seg);
  }

  /* ============================== wake lock (pantalla encendida) ============================== */
  var WL = null;
  function pedirWake() { try { if (navigator.wakeLock && !WL) navigator.wakeLock.request("screen").then(function (w) { WL = w; w.addEventListener && w.addEventListener("release", function () { WL = null }) }).catch(function () { }) } catch (e) { } }
  function soltarWake() { try { if (WL) WL.release() } catch (e) { } WL = null }
  document.addEventListener("visibilitychange", function () { if (document.hidden && PL && !PL.fin && !PL.pausa && !DEMO) pausar(true) });

  /* ============================== iconos ============================== */
  var ICO = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>', pausa: '<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
    sig: '<svg viewBox="0 0 24 24"><path d="M6 6l8.5 6L6 18zM16 6h2.4v12H16z"/></svg>', ant: '<svg viewBox="0 0 24 24"><path d="M18 6l-8.5 6L18 18zM5.6 6H8v12H5.6z"/></svg>',
    voz: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 8.5a5 5 0 010 7M18 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    mus: '<svg viewBox="0 0 24 24"><path d="M9 17.5V6.5l10-2v11" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7" cy="17.5" r="2.4"/><circle cx="17" cy="15.5" r="2.4"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    atras: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4 4 9-9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cora: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>'
  };
  function gema(g, n) { return '<i class="mv-gm mv-gm-' + g + '" aria-hidden="true"' + (n ? ' style="--gs:' + n + 'px"' : "") + "></i>" }

  /* ============================== interfaz ============================== */
  var V = { vista: "inicio", tab: "yoga", curso: null, sesion: null, abierto: false };
  var SEC = null;
  function crear() {
    if (SEC) return SEC;
    SEC = document.createElement("section"); SEC.className = "agenda movimiento"; SEC.id = "movimiento"; SEC.setAttribute("aria-label", "Movimiento: yoga y pilates");
    SEC.innerHTML =
      '<div class="mv-bg" aria-hidden="true"><canvas class="mv-mandala"></canvas><div class="mv-luz"></div></div>' +
      '<div class="mv-main" id="mvMain"></div>' +
      '<div class="mv-ply" id="mvPly" hidden></div>' +
      '<div class="mv-sheet" id="mvSheet" hidden></div>';
    document.body.appendChild(SEC);
    mandala($(".mv-mandala", SEC));
    SEC.addEventListener("click", clic);
    window.addEventListener("resize", function () { if (ESC) ESC.medir(); if (MINI) MINI.medir() });
    document.addEventListener("keydown", function (e) {
      if (!V.abierto) return;
      if (e.key === "Escape") { if (!$("#mvSheet").hidden) cerrarSheet(); else if (V.vista === "player") salirPlayer(); else if (V.vista === "curso") ir("inicio"); else cerrar() }
      if (V.vista === "player" && e.key === " " && e.target === document.body) { e.preventDefault(); pausar() }
    });
    return SEC;
  }
  function mandala(cv) {   // geometría de oro (loto) dibujada una vez; gira por CSS
    var z = 900; cv.width = z; cv.height = z; var x = cv.getContext("2d"); x.translate(z / 2, z / 2);
    x.strokeStyle = "rgba(255,206,130,.75)"; x.lineWidth = 1.3; x.shadowColor = "rgba(255,190,110,.9)"; x.shadowBlur = 10;
    for (var ring = 0; ring < 3; ring++) {
      var n = [8, 12, 16][ring], R = [170, 270, 360][ring], r0 = [60, 150, 250][ring];
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + ring * .2; x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, -r0); x.quadraticCurveTo(R * .32, -(r0 + R) / 2, 0, -R); x.quadraticCurveTo(-R * .32, -(r0 + R) / 2, 0, -r0); x.stroke(); x.restore() }
      x.beginPath(); x.arc(0, 0, r0 + 6, 0, 6.283); x.stroke();
    }
    x.globalAlpha = .5; x.beginPath(); x.arc(0, 0, 400, 0, 6.283); x.stroke(); x.beginPath(); x.arc(0, 0, 420, 0, 6.283); x.stroke();
    for (var k = 0; k < 64; k++) { var b = k / 64 * 6.283; x.fillStyle = "rgba(255,226,170,.9)"; x.beginPath(); x.arc(Math.cos(b) * 410, Math.sin(b) * 410, k % 4 ? 1.2 : 2.4, 0, 6.283); x.fill() }
  }
  function ir(v, o) {
    o = o || {}; V.vista = v;
    if (o.curso) V.curso = o.curso;
    var m = $("#mvMain");
    if (v === "inicio") m.innerHTML = htmlInicio();
    else if (v === "curso") m.innerHTML = htmlCurso(CUR[V.curso]);
    else if (v === "crisis") m.innerHTML = htmlCrisis();
    m.scrollTop = 0; SEC.scrollTop = 0; SEC.classList.remove("en-ply");
    $("#mvPly").hidden = true; m.hidden = false;
    if (v === "inicio") miniArrancar(); else miniParar();
  }
  function vista(v) {
    V.vista = v;
    SEC.classList.toggle("en-ply", v === "player");
    if (v === "player") { $("#mvMain").hidden = true; cerrarSheet(); var p = $("#mvPly"); p.hidden = false; p.innerHTML = htmlPlayer(); soltarEsc(); ESC = new EscenaMixta($("#mvFig"), { chispas: 14, suelo: .82, escala: .0098, dprMax: matchMedia("(pointer:coarse)").matches ? 1.75 : 2 }); miniParar() }
  }

  /* ---------- inicio (catálogo) ---------- */
  function sugerir() {
    var d = doc(), h = d.h, ult = h.length ? h[h.length - 1] : null, hr = new Date().getHours();
    if (d.ult && SES[d.ult.id] && ahora() - d.ult.t < 12 * 3600e3) { var x = SES[d.ult.id]; return { tipo: "retomar", ses: x.s, curso: x.c, texto: "Quedó a medias «" + x.s.n + "». Si quieres, retomamos donde lo dejaste.", btn: "Retomar" } }
    var dias = ult ? (ahora() - ult.t) / 864e5 : null;
    // el curso en marcha más reciente
    var enCurso = null, tmax = 0; for (var k in d.cur) { var c = d.cur[k]; if (CUR[k] && !CUR[k].pild && (c.t || c.ini) > tmax && siguienteDe(k)) { tmax = c.t || c.ini; enCurso = k } }
    if (dias !== null && dias > 7) { var py = SES[hr >= 19 ? "py-noche" : "py-manana"]; return { tipo: "volver", ses: py.s, curso: py.c, texto: "Volver también es práctica. ¿Unos minutos suaves para reencontrarte con tu cuerpo, sin metas?", btn: "Empezar suave" } }
    if (enCurso) { var sg = siguienteDe(enCurso), cc = CUR[enCurso], hoy = ult && new Date(ult.t).toDateString() === new Date().toDateString();
      return { tipo: "siguiente", ses: sg, curso: cc, texto: hoy ? "Hoy ya te moviste. Si mañana quieres, «" + sg.n + "» te espera." : "Cuando quieras, «" + sg.n + "» te espera.", btn: hoy ? "Ver" : "Comenzar" } }
    if (hr >= 20 || hr < 4) { var dn = CUR.dormir.sesiones[0]; return { tipo: "noche", ses: dn, curso: CUR.dormir, texto: "Es de noche: algo muy suave para bajar el ritmo antes de dormir.", btn: "Comenzar" } }
    if (hr >= 16) { var yi = CUR.yin.sesiones[0]; return { tipo: "tarde", ses: yi, curso: CUR.yin, texto: "La tarde invita a ir lento: posturas quietas para soltar el día.", btn: "Comenzar" } }
    var dp = siguienteDe("despertar") || CUR.despertar.sesiones[0];
    return { tipo: "manana", ses: dp, curso: CUR.despertar, texto: "Para empezar, diez minutos de mañana: «" + dp.n + "».", btn: "Comenzar" };
  }
  function resumen() {
    var d = doc(), n = 0, s = 0, dias = {}; d.h.forEach(function (x) { if (x.ok) n++; s += x.s || 0; dias[new Date(x.t).toDateString()] = 1 });
    return { sesiones: n, minutos: Math.round(s / 60), dias: dias };
  }
  function htmlInicio() {
    var sg = sugerir(), r = resumen(), cond = doc().pref.cond.length;
    var tabs = [["yoga", "Yoga", "citrino"], ["pilates", "Pilates", "turquesa"], ["pild", "Píldoras", "ojo_de_tigre"]];
    var lista = D.C.filter(function (c) { return V.tab === "pild" ? c.pild : (!c.pild && c.t === V.tab) });
    var puntos = ""; for (var i = 27; i >= 0; i--) { var dd = new Date(ahora() - i * 864e5).toDateString(); puntos += '<i class="' + (r.dias[dd] ? "on" : "") + '"></i>' }
    return '<header class="mv-top"><div class="mv-brand"><h2 class="mv-gilt">Movimiento</h2><p>Yoga y pilates guiados por IAH</p></div>' +
      '<button class="mv-btn mv-round" id="mvClose" data-a="cerrar" aria-label="Cerrar">' + ICO.x + "</button></header>" +
      '<section class="mv-hero mv-plate"><div class="mv-mini-w"><canvas class="mv-mini" id="mvMini" aria-hidden="true"></canvas></div><div class="mv-hero-t"><span class="mv-kicker">Para hoy</span>' +
      "<h3>" + esc(sg.ses.n) + "</h3><p>" + esc(sg.texto) + '</p><div class="mv-row">' +
      '<button class="mv-btn mv-primary" data-a="previa" data-s="' + sg.ses.id + '">' + gema(sg.curso.gema || "citrino") + esc(sg.btn) + "</button>" +
      (sg.curso.pild ? "" : '<button class="mv-btn" data-a="curso" data-c="' + sg.curso.id + '">Ver curso</button>') + "</div></div></section>" +
      '<nav class="mv-tabs" role="tablist">' + tabs.map(function (t) { return '<button class="mv-btn mv-tab' + (V.tab === t[0] ? " on" : "") + '" role="tab" aria-selected="' + (V.tab === t[0]) + '" data-a="tab" data-t="' + t[0] + '">' + gema(t[2], 18) + t[1] + "</button>" }).join("") + "</nav>" +
      '<div class="mv-grid">' + lista.map(htmlCard).join("") + "</div>" +
      '<footer class="mv-pie"><button class="mv-btn" data-a="cuidados">' + gema("cuarzo_rosa") + "Cuidados y adaptaciones" + (cond ? ' <b class="mv-badge">' + cond + "</b>" : "") + "</button>" +
      '<div class="mv-mi"><span>' + (r.sesiones ? "Tu práctica: " + r.sesiones + (r.sesiones === 1 ? " sesión · " : " sesiones · ") + r.minutos + " min" : "Tu práctica empieza cuando quieras") + '</span><div class="mv-dias" title="Últimos 28 días">' + puntos + "</div></div></footer>" +
      '<p class="mv-legal">IAH no es médico ni instructora certificada. Si hay dolor, mareo o falta de aire, detente. Con embarazo, lesiones u otras condiciones de salud, consulta antes con tu médico.</p>';
  }
  // Portadas derivadas de las ilustraciones originales de cada práctica.
  function portadaCurso(c) {
    var figuras={despertar:'brazos_arriba',espalda:'gato',flujo:'guerrero2',yin:'oruga',dormir:'savasana',pildoras_yoga:'arbol',fundamentos:'impronta',core:'plancha',piernas:'puente',intermedio:'teaser_prep',pildoras_pilates:'sirena'};
    return url('modulos/movimiento/fig/p/'+(figuras[c.id]||'sentado')+'.jpg');
  }
  function htmlCard(c) {
    var h = hechas(c.id).length, n = c.sesiones.length, pct = Math.round(h / n * 100);
    return '<button class="mv-card" data-a="' + (c.pild ? "curso" : "curso") + '" data-c="' + c.id + '" style="--c:' + c.color + '">' +
      '<span class="mv-cover" style="background-image:url(\'' + portadaCurso(c) + '\')"></span><span class="mv-shine"></span>' +
      '<span class="mv-card-t"><em>' + esc(c.t === "yoga" ? "Yoga" : "Pilates") + " · " + esc(c.nivel) + "</em><strong>" + esc(c.n) + "</strong><small>" + esc(c.sub) + " · " + esc(c.cuando) + "</small>" +
      (c.pild ? "" : '<span class="mv-prog"><i style="width:' + pct + '%"></i></span><small class="mv-pn">' + (h ? h + " de " + n : n + " sesiones") + "</small>") + "</span>" +
      gema(c.gema || "citrino", 20) + "</button>";
  }
  function htmlCurso(c) {
    var h = hechas(c.id), sg = siguienteDe(c.id), html = "";
    var grupos = {}; c.sesiones.forEach(function (s) { var g = s.sem ? "Semana " + s.sem : ""; (grupos[g] = grupos[g] || []).push(s) });
    Object.keys(grupos).forEach(function (g) {
      if (g) html += '<h4 class="mv-sem">' + esc(g) + "</h4>";
      grupos[g].forEach(function (s) {
        var ok = h.indexOf(s.id) >= 0, nx = sg && sg.id === s.id && !c.pild, num = c.sesiones.indexOf(s) + 1;
        html += '<button class="mv-ses' + (ok ? " ok" : "") + (nx ? " nx" : "") + '" data-a="previa" data-s="' + s.id + '">' +
          '<span class="mv-num">' + (ok ? ICO.ok : num) + "</span><span class=\"mv-ses-t\"><strong>" + esc(s.n) + "</strong><small>" + esc(s.d) + "</small></span>" +
          '<span class="mv-min">' + s.min + " min" + (nx ? "<em>siguiente</em>" : "") + "</span></button>";
      });
    });
    var mus = c.musica === "CH" ? "Música de cada chakra" : (window.PISTAS && PISTAS[c.musica] ? PISTAS[c.musica].t : "Música de IAH");
    return '<header class="mv-top"><button class="mv-btn mv-round" data-a="inicio" aria-label="Volver">' + ICO.atras + '</button><div class="mv-brand"><p>' + (c.t === "yoga" ? "Yoga" : "Pilates") + '</p></div><button class="mv-btn mv-round" data-a="cerrar" aria-label="Cerrar">' + ICO.x + "</button></header>" +
      '<section class="mv-banner" style="--c:' + c.color + '"><span class="mv-cover" style="background-image:url(\'' + portadaCurso(c) + '\')"></span>' +
      '<div class="mv-banner-t"><h2 class="mv-gilt">' + esc(c.n) + "</h2><p>" + esc(c.sub) + "</p></div></section>" +
      '<div class="mv-desc mv-plate"><p>' + esc(c.d) + '</p><div class="mv-chips"><span>' + esc(c.nivel) + "</span><span>" + esc(c.cuando) + "</span><span>" + esc(mus) + "</span>" +
      (c.pild ? "" : "<span>" + h.length + " de " + c.sesiones.length + " hechas</span>") + "</div></div>" +
      '<div class="mv-lista">' + html + "</div>" +
      '<p class="mv-legal">Escucha a tu cuerpo por encima de cualquier guía. Ninguna sesión está bloqueada: elige la que hoy te haga bien.</p>';
  }
  function htmlCrisis() {
    return '<header class="mv-top"><div class="mv-brand"><h2 class="mv-gilt">Movimiento</h2></div><button class="mv-btn mv-round" data-a="cerrar" aria-label="Cerrar">' + ICO.x + "</button></header>" +
      '<section class="mv-hero mv-plate mv-calma"><div class="mv-hero-t"><h3>Ahora lo importante eres tú</h3><p>Hoy no es día de rutinas. Si estás pasando por algo muy difícil, busquemos apoyo juntas primero.</p>' +
      '<div class="mv-row"><button class="mv-btn mv-sobrio" data-a="ayuda">♡ Ayuda inmediata</button><button class="mv-btn" data-a="cerrar">Volver con IAH</button></div></div></section>';
  }

  /* ---------- hoja: vista previa de sesión y cuidados ---------- */
  var ICONOS = {};
  function icono(fig, esp) {   // miniatura de la silueta (cacheada)
    if (window.MOV_VID && MOV_VID.mini(fig)) { MOV_VID.base(CFG.base || ""); return MOV_VID.mini(fig) }
    var k = fig + (esp ? "~e" : ""); if (ICONOS[k]) return ICONOS[k];
    var c = document.createElement("canvas"), z = 112; c.width = z; c.height = z; var x = c.getContext("2d");
    var A = FIG.fig(fig) || FIG.F.tadasana;
    FIG.dibujar(x, { A: A, cx: z / 2, cy: z * .86, s: z / 118, espejo: esp, brillo: .7 });
    return (ICONOS[k] = c.toDataURL("image/png"));
  }
  function abrirPrevia(sid) {
    var x = SES[sid]; if (!x) return;
    V.sesion = sid;
    var plan = construir(sid, { cond: doc().pref.cond }), s = x.s, c = x.c;
    var vistos = {}, poses = [];
    plan.segs.forEach(function (g) { if (!vistos[g.k] && g.k.indexOf("llegada") < 0) { vistos[g.k] = 1; poses.push(g) } });
    var camb = plan.cambios.length ? '<div class="mv-adapt">' + gema("cuarzo_rosa", 16) + "<span><b>Adaptada a tus cuidados.</b> " + plan.cambios.map(function (q) { return esc(q.de) + (q.a ? " → " + esc(q.a) : " (omitida)") }).join(" · ") + "</span></div>" : "";
    var pr = doc().pref;
    sheet('<div class="mv-sheet-in mv-plate" role="dialog" aria-modal="true" aria-label="' + esc(s.n) + '">' +
      '<button class="mv-btn mv-round mv-sheet-x" data-a="cerrarSheet" aria-label="Cerrar">' + ICO.x + "</button>" +
      '<span class="mv-kicker">' + esc(c.n) + "</span><h3>" + esc(s.n) + "</h3><p class=\"mv-int\">" + esc(s.d) + "</p>" +
      '<div class="mv-chips"><span>≈ ' + minTxt(plan.total) + "</span><span>" + ["", "Suave", "Medio", "Intenso"][s.nivel || 1] + "</span><span>" + plan.segs.length + " momentos</span>" + (hecha(sid) ? "<span class=\"mv-hecha\">Ya la hiciste</span>" : "") + "</div>" +
      camb + '<div class="mv-poses">' + poses.map(function (g) { return '<figure><img alt="" src="' + icono(g.p.f) + '"><figcaption>' + esc(g.n) + "</figcaption></figure>" }).join("") + "</div>" +
      '<div class="mv-row mv-tog"><button class="mv-btn' + (pr.voz ? " on" : "") + '" data-a="tvoz" aria-pressed="' + pr.voz + '">' + gema("turquesa", 18) + "Voz guía</button>" +
      '<button class="mv-btn' + (pr.mus ? " on" : "") + '" data-a="tmus" aria-pressed="' + pr.mus + '">' + gema("amatista", 18) + "Música</button>" +
      '<button class="mv-btn" data-a="cuidados">' + gema("cuarzo_rosa", 18) + "Cuidados</button></div>" +
      '<button class="mv-btn mv-primary mv-lg mv-go" data-a="empezar" data-s="' + sid + '">' + gema(c.gema || "citrino") + (PL && PL.plan.id === sid && !PL.fin ? "Seguir" : "Comenzar") + "</button>" +
      '<p class="mv-legal">Si algo duele, detente: el dolor nunca es parte de la práctica. Respira siempre; nunca aguantes el aire.</p></div>');
  }
  function abrirCuidados(primeraVez, luego) {
    var pr = doc().pref;
    var filas = Object.keys(D.COND).map(function (k) { var c = D.COND[k], on = pr.cond.indexOf(k) >= 0;
      return '<label class="mv-cond' + (on ? " on" : "") + '"><input type="checkbox" data-cond="' + k + '"' + (on ? " checked" : "") + "><span><b>" + esc(c.n) + "</b><small>" + esc(c.nota) + "</small></span></label>" }).join("");
    sheet('<div class="mv-sheet-in mv-plate" role="dialog" aria-modal="true" aria-label="Cuidados">' +
      '<button class="mv-btn mv-round mv-sheet-x" data-a="cerrarSheet" aria-label="Cerrar">' + ICO.x + "</button>" +
      '<span class="mv-kicker">' + (primeraVez ? "Antes de moverte" : "Cuidados y adaptaciones") + "</span><h3>Tu cuerpo manda</h3>" +
      '<ul class="mv-avisos"><li>Detente si sientes <b>dolor agudo</b>, mareo, dolor en el pecho, falta de aire, palpitaciones o adormecimiento.</li>' +
      "<li>Con <b>embarazo</b>, posparto, una lesión o cirugía reciente, osteoporosis, glaucoma, presión alta u otra condición de salud, <b>consulta antes con tu médico</b> o kinesióloga.</li>" +
      "<li>Respira siempre. Nunca aguantes el aire para lograr una postura.</li><li>IAH te acompaña con cariño, pero no es médico ni reemplaza a una instructora presencial.</li></ul>" +
      '<p class="mv-int">Si marcas algo, IAH cambia las posturas que no convienen por otras más seguras (no reemplaza el consejo de tu médico):</p>' +
      '<div class="mv-conds">' + filas + "</div>" +
      '<button class="mv-btn mv-primary mv-lg" data-a="guardarCuidados"' + (luego ? ' data-s="' + luego + '"' : "") + ">" + gema("cuarzo_rosa") + (primeraVez ? "Entiendo, vamos" : "Guardar") + "</button></div>");
  }
  function sheet(html) { var s = $("#mvSheet"); s.innerHTML = '<div class="mv-velo" data-a="cerrarSheet"></div>' + html; s.hidden = false; requestAnimationFrame(function () { s.classList.add("open") }); var b = s.querySelector(".mv-go,.mv-primary"); if (b) try { b.focus({ preventScroll: true }) } catch (e) { } }
  function cerrarSheet() { var s = $("#mvSheet"); if (!s) return; s.classList.remove("open"); s.hidden = true; s.innerHTML = "" }

  /* ---------- reproductor ---------- */
  function htmlPlayer() {
    var plan = PL.plan;
    var marcas = plan.segs.map(function (g) { return '<i style="flex:' + (g.tr + g.dur).toFixed(1) + '"></i>' }).join("");
    return '<div class="mv-ply-bg" aria-hidden="true"></div>' +
      '<header class="mv-ply-top"><button class="mv-btn mv-round" data-a="salir" aria-label="Salir de la sesión">' + ICO.x + "</button>" +
      '<div class="mv-ply-tit"><span>' + esc(plan.c.n) + "</span><strong>" + esc(plan.s.n) + '</strong></div><span class="mv-rest" id="mvRest">' + mmss(plan.total) + "</span></header>" +
      '<div class="mv-barra" id="mvBarra">' + marcas + '<b id="mvBarraP"></b></div>' +
      '<div class="mv-escenario">' +
      '<div class="mv-stage" id="mvStage"><div class="mv-halo" id="mvHalo"></div><div class="mv-onda" id="mvOnda"></div>' +
      '<svg class="mv-ring" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="mvRg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c9"/><stop offset=".5" stop-color="#f2c46d"/><stop offset="1" stop-color="#c9853e"/></linearGradient>' +
      '<radialGradient id="mvCg"><stop offset="0" stop-color="#fffbe9"/><stop offset=".35" stop-color="#ffe2a0"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs>' +
      '<circle class="mv-ring-b" cx="100" cy="100" r="94"/><circle class="mv-ring-g" id="mvRingG" cx="100" cy="100" r="94"/><circle class="mv-ring-p" id="mvRingP" cx="100" cy="100" r="94" stroke="url(#mvRg)"/><circle class="mv-ring-c" id="mvRingC" cx="100" cy="6" r="9"/></svg>' +
      '<canvas class="mv-fig" id="mvFig"></canvas><span class="mv-resp" id="mvResp">Prepárate</span><span class="mv-reloj" id="mvReloj"></span></div>' +
      '<div class="mv-info"><span class="mv-lado" id="mvLado"></span><h2 class="mv-pose mv-gilt" id="mvPose"></h2><p class="mv-sa" id="mvSa"></p>' +
      '<p class="mv-cue" id="mvCue" aria-live="polite"></p><p class="mv-ojo" id="mvOjo" hidden></p>' +
      '<div class="mv-next" id="mvNext"></div>' +
      '<div class="mv-ctrl"><button class="mv-btn mv-round" data-a="ant" aria-label="Volver a empezar esta postura"><span class="mv-ico">' + ICO.ant + "</span></button>" +
      '<button class="mv-btn mv-round mv-big on" id="mvPlay" data-a="pausa" aria-label="Pausa">' + gema("citrino", 22) + '<span class="mv-ico">' + ICO.pausa + "</span></button>" +
      '<button class="mv-btn mv-round" data-a="sig" aria-label="Saltar a la siguiente"><span class="mv-ico">' + ICO.sig + "</span></button></div>" +
      '<div class="mv-row mv-tog2"><button class="mv-btn mv-sm' + (doc().pref.voz ? " on" : "") + '" data-a="tvoz" aria-pressed="' + doc().pref.voz + '"><span class="mv-ico">' + ICO.voz + "</span>Voz</button>" +
      '<button class="mv-btn mv-sm' + (doc().pref.mus ? " on" : "") + '" data-a="tmus" aria-pressed="' + doc().pref.mus + '"><span class="mv-ico">' + ICO.mus + "</span>Música</button></div></div></div>";
  }
  function pintarSeg(primera) {
    var g = segActual(); if (!g) return;
    var segs = PL.plan.segs, nx = segs[PL.i + 1];
    $("#mvPose").textContent = g.n; $("#mvSa").textContent = g.sa;
    var ld = $("#mvLado"); ld.textContent = g.lado; ld.classList.toggle("on", !!g.lado);
    var oj = $("#mvOjo"); oj.hidden = !g.ojo; oj.textContent = g.ojo ? "Cuidado: " + g.ojo : "";
    $("#mvNext").innerHTML = nx ? '<img alt="" src="' + icono(nx.p.f, nx.esp) + '"><span><small>Luego</small>' + esc(nx.n) + (nx.lado && nx.k === g.k ? " · " + esc(nx.lado.toLowerCase()) : "") + "</span>" : "<span><small>Luego</small>Cierre y descanso</span>";
    var info = $(".mv-info"); if (info && !RM.matches) { info.classList.remove("in"); void info.offsetWidth; info.classList.add("in") }
    if (ESC && primera) { var fd = figDe(g, -1); ESC.ir(fd.f, .01, g.esp, fd.f); PL.ultFig = fd.f }
    if (ESC) { if (g.fases) g.fases.slice(0, 4).forEach(function (f) { ESC.precargar(f.f) }); if (nx) ESC.precargar(nx.p.f) }
  }
  function subtitulo(t, k) {
    var c = $("#mvCue"); if (!c) return;
    if (!t) { if (k === "pausa") c.textContent = ""; return }
    c.classList.remove("in"); c.dataset.k = k || ""; c.textContent = t; void c.offsetWidth; c.classList.add("in");
  }
  var PE = null;   // elementos del reproductor (se buscan una vez)
  function pintarFrame(now) {
    var g = segActual(); if (!g) return;
    if (!PE || !PE.halo.isConnected) PE = { halo: $("#mvHalo"), onda: $("#mvOnda"), rs: $("#mvResp"), ring: $("#mvRingP"), rg: $("#mvRingG"), cab: $("#mvRingC"), rl: $("#mvReloj"), rest: $("#mvRest"), bp: $("#mvBarraP") };
    var tt = PL.t - g.tr, fr = faseResp(g, tt);
    var halo = PE.halo, onda = PE.onda;
    var b = PL.pausa ? .5 : fr.b;
    if (halo) { if (RM.matches) halo.style.opacity = (.55 + b * .35).toFixed(3); else { halo.style.transform = "scale(" + (.78 + b * .3).toFixed(4) + ")"; halo.style.opacity = (.6 + b * .4).toFixed(3) } }
    if (onda && !RM.matches) onda.style.transform = "scale(" + (.96 + b * .06).toFixed(4) + ") rotate(" + ((now / 1000 * 2) % 360).toFixed(2) + "deg)";
    var rs = PE.rs; if (rs && rs.textContent !== (PL.pausa ? "En pausa" : fr.et)) rs.textContent = PL.pausa ? "En pausa" : fr.et;
    // anillo del tiempo de la postura (en la transición, cuenta atrás punteada)
    var ring = PE.ring, cab = PE.cab, C = 2 * Math.PI * 94;
    var p = tt < 0 ? 1 - PL.t / g.tr : clamp(tt / g.dur, 0, 1);
    if (ring) { var off = (C * (1 - p)).toFixed(1), prep = tt < 0;
      if (ring.__o !== off) { ring.__o = off; ring.style.strokeDasharray = PE.rg.style.strokeDasharray = C.toFixed(1); ring.style.strokeDashoffset = PE.rg.style.strokeDashoffset = off }
      if (ring.__p !== prep) { ring.__p = prep; ring.classList.toggle("prep", prep); PE.rg.classList.toggle("prep", prep) } }
    if (cab) { var an = p * 2 * Math.PI; cab.setAttribute("cx", (100 + 94 * Math.sin(an)).toFixed(2)); cab.setAttribute("cy", (100 - 94 * Math.cos(an)).toFixed(2)) }
    var rl = PE.rl; if (rl) { var txt = tt < 0 ? "" : g.fases ? (fr.fi != null ? (g.fases[fr.fi].rep + 1) + " / " + g.reps : "") : mmss(g.dur - tt); if (rl.textContent !== txt) rl.textContent = txt }
    var tot = PL.plan.total, done = g.ini + PL.t, rest = PE.rest; if (rest) { var tx = mmss(tot - done); if (rest.textContent !== tx) rest.textContent = tx }
    if (PE.bp) { var sx = (done / tot).toFixed(3); if (PE.bp.__s !== sx) { PE.bp.__s = sx; PE.bp.style.transform = "scaleX(" + sx + ")" } }
    if (ESC) ESC.dibujar(now, { pulso: g.p.pulso && tt >= 0 && !PL.pausa, pausa: PL.pausa || PL.fin });
  }
  function vistaFin(plan, seg) {
    var sg = siguienteDe(plan.c.id), p = $("#mvPly");
    var html = '<div class="mv-fin mv-plate"><div class="mv-flor" aria-hidden="true"></div><span class="mv-kicker">' + esc(plan.c.n) + "</span><h2 class=\"mv-gilt\">" + (DEMO ? "Así se siente" : "Sesión completa") + "</h2>" +
      "<p>" + esc(plan.s.n) + " · " + minTxt(seg) + "</p>" +
      '<p class="mv-pregunta">¿Cómo está tu cuerpo ahora?</p><div class="mv-row mv-sent"><button class="mv-btn" data-a="sentir" data-v="liviana">' + gema("citrino", 16) + "Más liviana</button>" +
      '<button class="mv-btn" data-a="sentir" data-v="igual">' + gema("piedra_luna", 16) + "Igual</button>" +
      '<button class="mv-btn" data-a="sentir" data-v="molesta">' + gema("cuarzo_rosa", 16) + "Algo me molesta</button></div>" +
      '<p class="mv-resp-fin" id="mvRespFin"></p>' +
      (sg && !plan.c.pild && !DEMO ? '<p class="mv-luego">Cuando quieras, sin apuro: <b>' + esc(sg.n) + "</b>.</p>" : "") +
      '<div class="mv-row">' + (CFG.conversar && !DEMO ? '<button class="mv-btn mv-primary" data-a="conversar">' + gema("turquesa") + "Conversar con IAH</button>" : "") +
      '<button class="mv-btn" data-a="volverCurso">' + (plan.c.pild ? "Volver" : "Volver al curso") + "</button></div></div>";
    p.insertAdjacentHTML("beforeend", '<div class="mv-fin-velo">' + html + "</div>");
  }
  function salirPlayer() {
    if (PL && !PL.fin && !DEMO && PL.practicado > 60) { terminar(false); return }
    callar(); cortarCampanas(); musicaParar(true); soltarWake(); cancelAnimationFrame(RAF); PL = null; soltarEsc();
    ir(V.curso ? "curso" : "inicio");
  }

  /* ---------- clics ---------- */
  function clic(e) {
    var b = e.target.closest("[data-a]"); if (!b || !SEC.contains(b)) return;
    var a = b.getAttribute("data-a");
    if (a === "cerrar") return cerrar();
    if (a === "tab") { V.tab = b.getAttribute("data-t"); return ir("inicio") }
    if (a === "inicio") return ir("inicio");
    if (a === "curso") { V.curso = b.getAttribute("data-c"); return ir("curso") }
    if (a === "previa") return abrirPrevia(b.getAttribute("data-s"));
    if (a === "cerrarSheet") return cerrarSheet();
    if (a === "cuidados") return abrirCuidados(false);
    if (a === "guardarCuidados") {
      var c = $$("[data-cond]", SEC).filter(function (x) { return x.checked }).map(function (x) { return x.getAttribute("data-cond") });
      doc().pref.cond = c; doc().pref.aviso = ahora(); guardar(); cerrarSheet();
      var luego = b.getAttribute("data-s"); if (luego) return empezar(luego);
      if (V.vista === "inicio" || V.vista === "curso") ir(V.vista); return;
    }
    if (a === "tvoz" || a === "tmus") {
      var k = a === "tvoz" ? "voz" : "mus", pr = doc().pref; pr[k] = !pr[k]; guardar();
      $$('[data-a="' + a + '"]', SEC).forEach(function (x) { x.classList.toggle("on", pr[k]); x.setAttribute("aria-pressed", pr[k]) });
      if (k === "voz" && !pr.voz) callar();
      if (k === "mus") { if (!pr.mus) { cortarCampanas(); musicaParar(true) } else if (PL && !PL.fin) musicaIniciar(PL.plan.musica) }
      return;
    }
    if (a === "empezar") return empezar(b.getAttribute("data-s"));
    if (a === "pausa") return pausar();
    if (a === "sig") { if (PL && !PL.fin) siguiente(false); return }
    if (a === "ant") return anterior();
    if (a === "salir") return salirPlayer();
    if (a === "volverCurso") { callar(); cortarCampanas(); musicaParar(true); cancelAnimationFrame(RAF); var wasDemo = DEMO; PL = null; soltarEsc(); DEMO = false; if (wasDemo) return cerrar(); return ir(CUR[V.curso] && !CUR[V.curso].pild ? "curso" : "inicio") }
    if (a === "sentir") {
      var v = b.getAttribute("data-v"), r = $("#mvRespFin");
      $$(".mv-sent .mv-btn", SEC).forEach(function (x) { x.classList.toggle("on", x === b) });
      var txt = v === "liviana" ? "Qué bueno. Tu cuerpo lo agradece." : v === "igual" ? "También está bien: a veces el cambio llega después, o no hace falta." :
        "Gracias por decírmelo. Si es un dolor que no se va, que aumenta o que baja por una pierna, consúltalo con tu médico o kinesióloga. La próxima vez lo hacemos más suave; en «Cuidados» puedo adaptar las posturas.";
      if (r) r.textContent = txt;
      if (!DEMO) { var u = DOC.h[DOC.h.length - 1]; if (u) { u.sen = v; guardar() } try { if (v === "molesta" && CFG.senal) CFG.senal("movimiento", "Después de la sesión dijo que algo le molesta") } catch (er) { } }
      return;
    }
    if (a === "conversar") {
      var plan = PL && PL.plan, ult = DOC.h[DOC.h.length - 1] || {};
      if (!plan || !CFG.conversar) return;
      var sen = { liviana: "se siente más liviana", igual: "se siente igual", molesta: "dice que algo le molesta" }[ult.sen] || "no dijo cómo se siente";
      var oculto = "[Movimiento] Terminó «" + plan.s.n + "» del curso «" + plan.c.n + "» (" + minTxt(ult.s || 0) + "). Después " + sen + ". Acompáñala breve: pregúntale qué notó en el cuerpo, celebra sin exagerar y no la presiones con la próxima sesión. Si habla de dolor, aplica las reglas de salud (tomo movimiento_seguridad).";
      var visible = "Terminé «" + plan.s.n + "» y " + (ult.sen === "molesta" ? "algo me molesta." : ult.sen === "liviana" ? "me siento más liviana." : "quería contarte.");
      musicaParar(false); cancelAnimationFrame(RAF); PL = null; soltarEsc();
      try { CFG.conversar({ oculto: oculto, visible: visible, sesion: plan.id, curso: plan.c.id }) } catch (er) { }
      return;
    }
    if (a === "ayuda") { try { CFG.ayudaCrisis && CFG.ayudaCrisis() } catch (er) { } return }
  }
  function empezar(sid) {
    if (crisis()) { cerrarSheet(); return ir("crisis") }
    if (!doc().pref.aviso) return abrirCuidados(true, sid);
    desbloquear();
    if (PL && PL.plan.id === sid && !PL.fin) { vista("player"); pintarSeg(true); pausar(false); loop(); return }
    var x = SES[sid]; if (!x) return; V.curso = x.c.id;
    var plan = construir(sid, { cond: doc().pref.cond });
    // retomar donde quedó
    var d = doc(); var desde = d.ult && d.ult.id === sid && ahora() - d.ult.t < 12 * 3600e3 ? d.ult.i : 0;
    iniciarPlan(plan, false);
    if (desde > 0 && desde < plan.segs.length) { PL.i = desde; PL.t = 0; pintarSeg(true); subtitulo("Retomamos donde lo dejaste.", "entrada") }
  }

  /* ---------- miniatura animada del inicio ---------- */
  var MINI = null, MRAF = 0;
  function miniArrancar() {
    var cv = $("#mvMini"); if (!cv) return;
    if (MINI && MINI.destruir) MINI.destruir();
    MINI = new EscenaMixta(cv, { suelo: .86, escala: .0098, dprMax: 2, clase: "mv-vid-mini", soloFoto: true });
    var sg = sugerir(), x = SES[sg.ses.id], plan = construir(sg.ses.id, { cond: doc().pref.cond, sinInicio: true });
    var figs = []; plan.segs.forEach(function (g) { if (g.fases) g.fases.slice(0, g.p.ci.length).forEach(function (f) { figs.push(f.f) }); else figs.push(g.p.f) });
    figs = figs.filter(function (f, i) { return f !== figs[i - 1] }).slice(0, 8); if (!figs.length) figs = ["tadasana"];
    var i = 0, tsig = 0; MINI.ir(figs[0], .01);
    cancelAnimationFrame(MRAF);
    if (RM.matches) { MINI.dibujar(performance.now()); return }
    MRAF = requestAnimationFrame(function t(now) {
      if (!MINI || V.vista !== "inicio" || !V.abierto) return;
      if (now > tsig) { i = (i + 1) % figs.length; MINI.ir(figs[i], 2.2); tsig = now + 3600 }
      MINI.dibujar(now); MRAF = requestAnimationFrame(t);
    });
  }
  function miniParar() { cancelAnimationFrame(MRAF); if (MINI && MINI.destruir) MINI.destruir(); MINI = null }

  /* ============================== abrir / cerrar ============================== */
  function abrir(o) {
    o = o || {}; crear(); leer();
    SEC.classList.add("open"); V.abierto = true; document.documentElement.classList.add("mv-abierto");
    try { CFG.alAbrir && CFG.alAbrir() } catch (e) { }
    if (crisis() && !o.demo) { ir("crisis"); return { ok: false, motivo: "crisis" } }
    if (o.curso && CUR[o.curso]) { V.curso = o.curso; V.tab = CUR[o.curso].pild ? "pild" : CUR[o.curso].t }
    if (o.sesion && SES[o.sesion]) { V.curso = SES[o.sesion].c.id; ir(SES[o.sesion].c.pild ? "inicio" : "curso"); abrirPrevia(o.sesion) }
    else if (o.curso && CUR[o.curso]) ir("curso");
    else ir("inicio");
    return { ok: true };
  }
  function cerrar() {
    if (!SEC) return;
    if (PL && !PL.fin && !DEMO && PL.practicado > 60) { DOC.ult = { id: PL.plan.id, i: PL.i, t: ahora() }; guardar() }
    callar(); cortarCampanas(); musicaParar(true); soltarWake(); cancelAnimationFrame(RAF); miniParar();
    PL = null; soltarEsc(); cerrarSheet();
    SEC.classList.remove("open"); V.abierto = false; document.documentElement.classList.remove("mv-abierto");
    if (DEMO_RES) { var r = DEMO_RES; DEMO_RES = null; r(false) }
    DEMO = false;
    try { CFG.alCerrar && CFG.alCerrar() } catch (e) { }
  }

  /* ============================== demo para el recorrido (~15 s) ============================== */
  var DEMO_RES = null;
  function demo(o) {
    o = o || {};
    if (crisis()) return Promise.resolve(false);
    return new Promise(function (res) {
      abrir({ demo: true }); DEMO_RES = res; DEMO = true; DEMO_MUDO = !!o.mudo;
      V.tab = "yoga"; ir("inicio");
      var timers = [], T = function (ms, f) { timers.push(setTimeout(function () { if (!V.abierto || !DEMO_RES) return; f() }, ms)) };
      var card = function () { return $('.mv-card[data-c="despertar"]', SEC) };
      T(900, function () { var c = card(); if (c) { c.classList.add("mv-tocada"); c.scrollIntoView({ block: "nearest", behavior: RM.matches ? "auto" : "smooth" }) } });
      T(2600, function () {
        V.curso = "despertar";
        var plan = { id: "demo", s: { n: "Un respiro de muestra", id: "demo" }, c: CUR.despertar, cambios: [], musica: "M07", noche: false, fin: "", segs: [] };
        var mk = function (k, n, tr) { var p = D.P[k]; var g = { k: k, p: p, n: p.n, sa: p.sa || "", lado: "", esp: false, ri: [1.6, 1.8], tr: tr, cues: [], ojo: "" };
          if (p.ci) { var fs = [], tf = 0; for (var r = 0; r < n; r++) p.ci.forEach(function (f, fi) { fs.push({ f: f[0], fase: f[1], s: 1.8, txt: f[3], rep: r, fi: fi, t: tf }); tf += 1.8 }); g.fases = fs; g.reps = n; g.dur = tf } else g.dur = n;
          return g };
        var a = mk("gato_vaca", 2, .9), b = mk("perro_abajo", 2.6, 1.1), c = mk("nino", 2.4, 1.1);
        a.cues = [{ t: 1, txt: "Inhala", k: "resp", pr: 2 }, { t: 2.8, txt: "Exhala", k: "resp", pr: 1 }];
        b.cues = [{ t: .2, txt: "Perro boca abajo.", k: "entrada", pr: 2 }]; c.cues = [{ t: .2, txt: "Postura del niño.", k: "entrada", pr: 2 }];
        plan.segs = [a, b, c]; var tot = 0; plan.segs.forEach(function (g, i) { g.i = i; g.ini = tot; tot += g.tr + g.dur }); plan.total = tot;
        iniciarPlan(plan, true);
      });
      // ≈ 2,6 s de catálogo + 11,5 s de práctica + cierre
      T(14600, function () { if (PL) { PL.fin = true; callar(); vistaFin(PL.plan, 12) } });
      T(16400, function () { var r = DEMO_RES; DEMO_RES = null; timers.forEach(clearTimeout); cerrar(); DEMO = false; DEMO_MUDO = false; r && r(true) });
    });
  }

  /* ============================== API para IAH ============================== */
  function catalogo() {
    return D.C.map(function (c) { return { id: c.id, tipo: c.t, nombre: c.n, sub: c.sub, nivel: c.nivel, cuando: c.cuando, pildoras: !!c.pild, sesiones: c.sesiones.length, hechas: hechas(c.id).length,
      lista: c.sesiones.map(function (s) { return { id: s.id, nombre: s.n, min: s.min, hecha: hecha(s.id) } }) } });
  }
  function estado() {
    var d = doc(), r = resumen(), ult = d.h[d.h.length - 1];
    var en = []; for (var k in d.cur) if (CUR[k] && !CUR[k].pild) { var sg = siguienteDe(k); en.push({ curso: CUR[k].n, id: k, hechas: hechas(k).length, de: CUR[k].sesiones.length, siguiente: sg ? { id: sg.id, nombre: sg.n, min: sg.min } : null }) }
    var sug = sugerir();
    return { sesiones_completas: r.sesiones, minutos: r.minutos, dias_ultimos_28: Object.keys(r.dias).filter(function (x) { return ahora() - new Date(x).getTime() < 28 * 864e5 }).length,
      ultima: ult ? { sesion: SES[ult.id] ? SES[ult.id].s.n : ult.id, curso: SES[ult.id] ? SES[ult.id].c.n : "", hace_dias: Math.floor((ahora() - ult.t) / 864e5), completa: !!ult.ok, sintio: ult.sen || null } : null,
      cursos_en_marcha: en, cuidados_activos: d.pref.cond.map(function (k) { return D.COND[k] ? D.COND[k].n : k }), a_medias: d.ult && SES[d.ult.id] ? SES[d.ult.id].s.n : null,
      sugerencia: { texto: sug.texto, sesion: sug.ses.id, nombre: sug.ses.n, curso: sug.curso.n } };
  }
  function cargarDoc(d) { DOC = d && d.v ? d : docVacio(); if (V.abierto && (V.vista === "inicio" || V.vista === "curso")) ir(V.vista) }

  window.MOVIMIENTO = {
    config: function (o) { for (var k in o) CFG[k] = o[k]; DOC = null; vozCargar(); return this },
    abrir: abrir, cerrar: cerrar, estado: estado, sugerir: function () { var s = sugerir(); return { texto: s.texto, sesion: s.ses.id, nombre: s.ses.n, curso: s.curso.id, tipo: s.tipo } },
    catalogo: catalogo, curso: function (id) { return CUR[id] || null }, sesion: function (id) { return SES[id] ? SES[id].s : null },
    plan: function (id, cond) { return construir(id, { cond: cond || doc().pref.cond }) },
    documento: function () { return doc() }, cargarDoc: cargarDoc, demo: demo, abierto: function () { return V.abierto },
    datos: D,
    qa: { rapido: function (k) { RAP = k || 1 }, player: function () { return PL }, saltar: function () { siguiente(false) }, terminar: function () { terminar(true) }, ft: function () { return FT }, vista: function () { return V.vista } }
  };
  window.movimientoDemo = demo;
})();
