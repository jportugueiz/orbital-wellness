/* IAH · Movimiento · figuras abstractas (siluetas de luz)
   Cada postura es un esqueleto de ángulos (grados; 0 = arriba, 90 = hacia adelante/derecha, 180 = abajo, -90 = atrás/izquierda).
   [s1 pelvis→cintura, s2 cintura→hombros, h cabeza,  au,af brazo cercano,  bu,bf brazo lejano,  lt,lc,lp pierna cercana,  mt,mc,mp pierna lejana,  w vista de frente 0..1]
   La figura se apoya sola en el suelo y se centra; entre posturas se interpolan los ángulos (la silueta fluye).
   Estilo: silueta oscura con borde de oro y halo cálido, como escenas/posturas. Sin anatomía explícita: cápsulas suaves. */
(function () {
  "use strict";
  var F = {
    /* ---------- de pie ---------- */
    tadasana:      [0, 0, 0, 183, 178, 179, 182, 180, 180, 90, 180, 180, 90, 0],
    tadasana_f:    [0, 0, 0, 176, 182, -176, -182, 176, 180, 180, -176, -180, 180, 1],
    brazos_arriba: [0, -5, -10, 6, 0, 2, -2, 180, 180, 90, 180, 180, 90, 0],
    namaste:       [0, 0, 0, 160, 30, 160, 30, 180, 180, 90, 180, 180, 90, 0],
    flexion:       [136, 160, 182, 200, -96, 198, -98, 178, 182, 90, 180, 180, 90, 0],
    media_flexion: [96, 92, 100, 172, 172, 168, 168, 183, 178, 90, 181, 177, 90, 0],
    estocada_baja: [4, -2, -6, 4, 0, 0, -4, 118, 182, 90, -128, -92, -90, 0],
    estocada_manos:[58, 72, 84, 178, 180, 176, 178, 122, 182, 90, -122, -92, -90, 0],
    estocada_alta: [10, 4, 0, 8, 2, 4, -2, 112, 184, 90, -146, -146, 180, 0],
    guerrero1:     [4, -2, -4, 6, 0, 2, -4, 116, 182, 90, -144, -144, -100, 0],
    guerrero2:     [0, 0, 0, 90, 90, -90, -90, 128, 182, 90, -142, -142, -100, 1],
    triangulo:     [112, 116, 120, 180, 180, 0, 0, 148, 146, 90, -146, -146, -100, 1],
    arbol:         [0, 0, 0, 20, -24, -20, 24, 132, -128, -100, -178, 180, 180, 1],
    silla_pose:    [34, 26, 20, 16, 12, 12, 8, 124, 202, 90, 122, 200, 90, 0],
    sentadilla:    [40, 34, 26, 92, 92, 88, 88, 104, 204, 90, 102, 202, 90, 0],
    cuadriceps:    [0, 0, 0, 200, 160, 179, 182, 182, -24, -100, 180, 180, 90, 0],
    pantorrilla:   [24, 22, 18, 68, 80, 66, 78, 158, 182, 90, -154, -156, -100, 0],
    isquios:       [68, 76, 90, 168, 150, 164, 146, 165, 165, 22, 172, 190, 90, 0],
    lateral_pie:   [-8, -26, -30, -28, -50, -34, -56, 182, 180, 180, -182, -180, 180, 1],
    /* ---------- suelo, rodillas y manos ---------- */
    mesa:          [82, 80, 88, 176, 182, 174, 180, 180, -92, -90, 182, -90, -90, 0],
    gato:          [66, 112, 152, 178, 182, 176, 180, 180, -92, -90, 182, -90, -90, 0],
    vaca:          [98, 70, 44, 176, 182, 174, 180, 180, -92, -90, 182, -90, -90, 0],
    pajaro_perro:  [84, 82, 86, 92, 90, 174, 180, -88, -90, -90, 182, -90, -90, 0],
    patada_mesa:   [84, 82, 88, 176, 182, 174, 180, -86, 4, 90, 182, -90, -90, 0],
    nino:          [108, 112, 122, 96, 92, 94, 90, 108, -90, -90, 110, -90, -90, 0],
    perro_abajo:   [132, 136, 152, 136, 134, 134, 132, -148, -152, 92, -146, -150, 92, 0],
    plancha:       [66, 66, 72, 178, 180, 176, 178, -114, -114, 180, -114, -114, 180, 0],
    plancha_rod:   [56, 56, 62, 178, 180, 176, 178, -124, -92, -90, -124, -92, -90, 0],
    chaturanga:    [86, 86, 90, 214, 152, 212, 150, -94, -94, 180, -94, -94, 180, 0],
    plancha_ante:  [74, 74, 80, 180, 90, 178, 90, -106, -106, 180, -106, -106, 180, 0],
    cobra:         [72, 48, 30, 196, 128, 194, 126, -90, -90, -90, -90, -90, -90, 0],
    esfinge:       [78, 58, 44, 180, 90, 178, 90, -90, -90, -90, -90, -90, -90, 0],
    perro_arriba:  [46, 22, 10, 180, 180, 178, 178, -96, -92, -90, -96, -92, -90, 0],
    boca_abajo:    [90, 90, 96, 250, 180, 248, 180, -90, -90, -90, -90, -90, -90, 0],
    cisne:         [86, 66, 52, 200, 112, 198, 110, -90, -90, -90, -90, -90, -90, 0],
    patada_prona:  [78, 58, 44, 180, 90, 178, 90, -90, 20, 90, -90, -90, -90, 0],
    natacion:      [88, 84, 80, 78, 80, 96, 96, -98, -98, -90, -84, -84, -90, 0],
    /* ---------- sentados ---------- */
    sentado:       [0, 0, 0, 152, 140, -152, -140, 104, -96, -120, -104, 96, 120, 1],
    sentado_resp:  [0, 0, 0, 160, -118, -160, 118, 104, -96, -120, -104, 96, 120, 1],
    sentado_cuello:[0, 0, 26, 152, 140, -152, -140, 104, -96, -120, -104, 96, 120, 1],
    sentado_lat:   [0, -14, -18, 196, 186, -10, 34, 104, -96, -120, -104, 96, 120, 1],
    dandasana:     [0, 0, 0, 184, 180, 182, 178, 90, 90, 0, 90, 90, 0, 0],
    pinza:         [56, 76, 98, 96, 92, 94, 90, 90, 90, 0, 90, 90, 0, 0],
    oruga:         [48, 96, 142, 112, 104, 110, 102, 90, 90, 4, 90, 90, 4, 0],
    mariposa:      [0, 0, 4, 166, 196, -166, -196, 102, -118, 180, -102, 118, 180, 1],
    silla_sent:    [0, 0, 0, 160, 98, 158, 96, 90, 180, 90, 90, 180, 90, 0],
    silla_giro:    [0, 4, 30, 140, -80, 150, 92, 90, 180, 90, 90, 180, 90, 0],
    silla_lat:     [0, -4, -6, 182, 178, 18, -40, 90, 180, 90, 90, 180, 90, 0],
    silla_cuello:  [0, 0, 24, 160, 98, 158, 96, 90, 180, 90, 90, 180, 90, 0],
    silla_flex:    [44, 70, 110, 176, 180, 174, 178, 90, 180, 90, 90, 180, 90, 0],
    c_curva:       [-34, 6, 36, 92, 92, 90, 90, 58, 150, 90, 60, 152, 90, 0],
    spine_stretch: [34, 80, 128, 96, 96, 94, 94, 90, 90, 0, 90, 90, 0, 0],
    teaser_prep:   [-32, -30, -18, 62, 62, 60, 60, 38, 92, 60, 40, 94, 62, 0],
    sirena:        [-8, -26, -32, -40, -72, -160, -172, 98, -124, -120, 118, -112, -120, 1],
    /* ---------- boca arriba (cabeza a la izquierda) ---------- */
    savasana:      [-90, -90, -90, 94, 92, 92, 90, 90, 90, 6, 92, 92, 8, 0],
    supino_rod:    [-90, -90, -90, 92, 90, 90, 88, 46, 148, 90, 48, 150, 90, 0],
    rodillas_pecho:[-90, -90, -90, 28, 70, 26, 68, -16, 76, 0, -14, 78, 0, 0],
    feliz_bebe:    [-90, -90, -90, 8, 10, 6, 8, -40, 2, 90, -38, 4, 90, 0],
    piernas_pared: [-90, -90, -90, 120, 100, 118, 98, 2, 2, 90, 4, 4, 90, 0],
    giro_supino:   [-90, -90, -88, 100, 95, 98, 93, 82, 170, 100, 62, 150, 100, 0],
    puente:        [-116, -104, -90, 92, 90, 90, 88, 60, 180, 90, 62, 182, 90, 0],
    puente_pierna: [-116, -104, -90, 92, 90, 90, 88, 60, 60, 10, 62, 182, 90, 0],
    mesa_supina:   [-90, -90, -90, 92, 90, 90, 88, 2, 92, 60, 4, 94, 62, 0],
    toque_pie:     [-90, -90, -90, 92, 90, 90, 88, 48, 150, 90, 4, 94, 62, 0],
    bicho_muerto:  [-90, -90, -90, 2, 0, 0, -2, 2, 92, 60, 4, 94, 62, 0],
    bicho_ext:     [-90, -90, -90, -78, -82, 0, -2, 70, 72, 60, 4, 94, 62, 0],
    curl:          [-90, -62, -48, 100, 96, 98, 94, 46, 148, 90, 48, 150, 90, 0],
    cien:          [-90, -60, -46, 94, 94, 92, 92, 2, 92, 60, 4, 94, 62, 0],
    cien_ext:      [-90, -60, -46, 94, 94, 92, 92, 56, 58, 40, 58, 60, 42, 0],
    una_pierna:    [-90, -62, -48, 30, 120, 34, 110, 58, 60, 40, -18, 84, 30, 0],
    una_pierna_b:  [-90, -62, -48, 34, 110, 30, 120, -18, 84, 30, 58, 60, 40, 0],
    doble_abierta: [-90, -62, -50, -56, -60, -54, -58, 56, 58, 40, 58, 60, 42, 0],
    doble_cerrada: [-90, -64, -50, 34, 110, 32, 108, -18, 84, 30, -16, 86, 32, 0],
    circulo_pierna:[-90, -90, -90, 92, 90, 90, 88, 4, 2, 90, 92, 92, 6, 0],
    circulo_b:     [-90, -90, -90, 92, 90, 90, 88, 24, 22, 100, 92, 92, 6, 0],
    /* ---------- de lado (vista de frente: cuerpo horizontal) ---------- */
    lado:          [-90, -90, -84, 96, 94, -90, -88, 90, 90, 180, 90, 90, 180, 0],
    lado_pierna:   [-90, -90, -84, 96, 94, -90, -88, 70, 70, 160, 90, 90, 180, 0],
    almeja:        [-90, -90, -84, 96, 94, -90, -88, 120, 58, 180, 124, 60, 180, 0],
    almeja_ab:     [-90, -90, -84, 96, 94, -90, -88, 84, 44, 180, 124, 60, 180, 0],
    plancha_lat:   [-60, -60, -56, 0, 0, 178, 90, 116, 116, 110, 118, 118, 112, 0],
    /* ---------- añadidas para ciclos ---------- */
    sentado_rod:   [0, 0, 0, 100, 96, 98, 94, 58, 150, 90, 60, 152, 90, 0],
    impronta:      [-95, -90, -90, 92, 90, 90, 88, 50, 150, 90, 52, 152, 90, 0],
    plancha_pierna:[66, 66, 72, 178, 180, 176, 178, -100, -100, 180, -114, -114, 180, 0],
    zancada:       [2, 0, 0, 186, 176, 182, 172, 150, 186, 90, -160, -168, 180, 0],
    zancada_baja:  [2, 0, 0, 186, 176, 182, 172, 104, 184, 90, -168, -102, 180, 0],
    puntillas:     [0, 0, 0, 183, 178, 179, 182, 180, 180, 150, 180, 180, 150, 0],
    silla_vaca:    [0, -12, -18, 160, 98, 158, 96, 90, 180, 90, 90, 180, 90, 0],
    silla_gato:    [12, 34, 58, 160, 98, 158, 96, 90, 180, 90, 90, 180, 90, 0],
    silla_brazos:  [0, 0, 0, 92, 92, 90, 90, 90, 180, 90, 90, 180, 90, 0],
    silla_arriba:  [0, -4, -6, 4, 0, 0, -4, 90, 180, 90, 90, 180, 90, 0],
    mesa_brazos:   [-90, -90, -90, 2, 0, 0, -2, 46, 148, 90, 48, 150, 90, 0],
    sentado_arriba:[0, -2, -6, 6, 0, -6, 0, 104, -96, -120, -104, 96, 120, 1],
    sentado_giro:  [0, 6, 34, 150, -70, -160, -150, 104, -96, -120, -104, 96, 120, 1],
    mariposa_rec:  [-90, -90, -90, 120, 100, 118, 98, 40, 150, 100, 70, 170, 100, 0],
    dragon:        [50, 60, 72, 178, 180, 176, 178, 112, 182, 90, -112, -92, -90, 0],
  };
  // apoyos que se dibujan en líneas de oro
  var PROP = { silla_sent: "silla", silla_giro: "silla", silla_lat: "silla", silla_cuello: "silla", silla_flex: "silla", pantorrilla: "pared", piernas_pared: "pared" };

  var L = { s1: 14, s2: 16, nk: 5, hd: 5.7, u: 14.5, f: 14.5, t: 21, c: 20, p: 6.5 };
  var D2R = Math.PI / 180;
  function dir(p, a, l) { return { x: p.x + Math.sin(a * D2R) * l, y: p.y - Math.cos(a * D2R) * l } }
  function perp(a, d) { return { x: Math.cos(a * D2R) * d, y: Math.sin(a * D2R) * d } }

  /* esqueleto → puntos (sin apoyar). b = factor de respiración 0..1 (pecho que se abre) */
  function puntos(A, b) {
    b = b || 0;
    var w = A[13] || 0, P = { x: 0, y: 0 };
    var W = dir(P, A[0], L.s1), S = dir(W, A[1], L.s2 + b * .9), N = dir(S, A[2], L.nk), H = dir(N, A[2], L.hd);
    var sh = perp(A[1], 6.6 * w), hp = perp(A[0], 4.0 * w);
    var Sa = { x: S.x + sh.x, y: S.y + sh.y }, Sb = { x: S.x - sh.x, y: S.y - sh.y };
    var Pa = { x: P.x + hp.x, y: P.y + hp.y }, Pb = { x: P.x - hp.x, y: P.y - hp.y };
    // en vista lateral el hombro queda un poco por delante de la columna
    if (w < 1) { var fw = perp(A[1] - 90, 1.4 * (1 - w)); Sa.x += fw.x; Sa.y += fw.y; Sb.x += fw.x; Sb.y += fw.y }
    var Ea = dir(Sa, A[3], L.u), Ha = dir(Ea, A[4], L.f), Eb = dir(Sb, A[5], L.u), Hb = dir(Eb, A[6], L.f);
    var Ka = dir(Pa, A[7], L.t), Ta = dir(Ka, A[8], L.c), Fa = dir(Ta, A[9], L.p * (1 - .62 * w));
    var Kb = dir(Pb, A[10], L.t), Tb = dir(Kb, A[11], L.c), Fb = dir(Tb, A[12], L.p * (1 - .62 * w));
    return { w: w, b: b, P: P, W: W, S: S, N: N, H: H, Sa: Sa, Sb: Sb, Pa: Pa, Pb: Pb, Ea: Ea, Ha: Ha, Eb: Eb, Hb: Hb, Ka: Ka, Ta: Ta, Fa: Fa, Kb: Kb, Tb: Tb, Fb: Fb, h: A[2] };
  }
  // cápsulas: [desde, hasta, r1, r2, capa] capa 0 = lejana, 1 = cuerpo, 2 = cercana
  function capsulas(p) {
    var w = p.w, k = 1 + .16 * w, C = [];
    C.push(["Eb", "Hb", 2.0, 1.4, 0], ["Sb", "Eb", 2.6, 2.05, 0], ["Kb", "Tb", 3.0, 1.9, 0], ["Tb", "Fb", 1.8, 1.2, 0], ["Pb", "Kb", 4.4, 3.05, 0]);
    C.push(["P", "W", 6.2 * k, 4.9 * k, 1], ["W", "S", 4.9 * k, 5.8 * k + p.b * .5, 1], ["S", "N", 2.4, 2.3, 1]);
    if (w > .05) C.push(["Sa", "Sb", 3.1 * w + .1, 3.1 * w + .1, 1], ["Pa", "Pb", 4.2 * w + .1, 4.2 * w + .1, 1]);
    C.push(["Pa", "Ka", 4.4, 3.05, 2], ["Ka", "Ta", 3.0, 1.9, 2], ["Ta", "Fa", 1.8, 1.2, 2], ["Sa", "Ea", 2.6, 2.05, 2], ["Ea", "Ha", 2.0, 1.4, 2]);
    return C;
  }
  function caja(p) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, C = capsulas(p);
    for (var i = 0; i < C.length; i++) { var a = p[C[i][0]], b = p[C[i][1]], r = Math.max(C[i][2], C[i][3]) * .8;
      x0 = Math.min(x0, a.x - r, b.x - r); x1 = Math.max(x1, a.x + r, b.x + r); y0 = Math.min(y0, a.y - r, b.y - r); y1 = Math.max(y1, a.y + r, b.y + r) }
    x0 = Math.min(x0, p.H.x - L.hd); x1 = Math.max(x1, p.H.x + L.hd); y0 = Math.min(y0, p.H.y - L.hd - 2); y1 = Math.max(y1, p.H.y + L.hd);
    return { x0: x0, x1: x1, y0: y0, y1: y1 };
  }
  // «clave~» = la misma figura con brazo y pierna cercanos ↔ lejanos (el otro lado de un ejercicio alterno)
  function fig(k) { if (F[k]) return F[k]; if (k && k.slice(-1) === "~") { var A = F[k.slice(0, -1)]; if (!A) return null;
      return [A[0], A[1], A[2], A[5], A[6], A[3], A[4], A[10], A[11], A[12], A[7], A[8], A[9], A[13]] } return null }
  function lerpA(a, b, t) { var d = ((b - a + 540) % 360) - 180; return a + d * t }
  function mezcla(A, B, t) { var o = []; for (var i = 0; i < 13; i++) o.push(lerpA(A[i], B[i], t)); o.push(A[13] + (B[13] - A[13]) * t); return o }

  function capsula(ctx, a, b, r1, r2, ex) {
    r1 += ex; r2 += ex;
    var t = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.moveTo(b.x + Math.cos(t - Math.PI / 2) * r2, b.y + Math.sin(t - Math.PI / 2) * r2);
    ctx.arc(b.x, b.y, r2, t - Math.PI / 2, t + Math.PI / 2);
    ctx.arc(a.x, a.y, r1, t + Math.PI / 2, t + Math.PI * 1.5);
    ctx.closePath();
  }
  function cabeza(ctx, p, ex) {
    ctx.moveTo(p.H.x + L.hd + ex, p.H.y); ctx.arc(p.H.x, p.H.y, L.hd + ex, 0, Math.PI * 2);
    // moño: atrás y arriba de la cabeza (de frente: arriba)
    var bd = p.w > .5 ? p.h : p.h - 50, bc = dir(p.H, bd, L.hd + .6 - p.w * .8), br = 2.7 - p.w * .5 + ex;
    ctx.moveTo(bc.x + br, bc.y); ctx.arc(bc.x, bc.y, br, 0, Math.PI * 2);
  }
  function capa(ctx, p, C, k, ex) {
    ctx.beginPath();
    for (var i = 0; i < C.length; i++) if (C[i][4] === k) capsula(ctx, p[C[i][0]], p[C[i][1]], C[i][2], C[i][3], ex);
    if (k === 1) cabeza(ctx, p, ex);
  }
  function apoyo(ctx, tipo, s, oro) {
    ctx.save(); ctx.strokeStyle = oro; ctx.lineWidth = 1.1 / s * 1.6; ctx.shadowColor = oro; ctx.shadowBlur = 8; ctx.globalAlpha = .75; ctx.lineCap = "round";
    ctx.beginPath();
    if (tipo === "silla") { ctx.moveTo(-9, 0); ctx.lineTo(-9, -21); ctx.lineTo(10, -21); ctx.lineTo(10, 0); ctx.moveTo(-9, -21); ctx.lineTo(-11, -50) }
    else if (tipo === "pared") { ctx.moveTo(0, 0); ctx.lineTo(0, -96) }
    ctx.stroke(); ctx.restore();
  }

  /* Dibuja una figura en ctx (ya escalado a CSS px). o: {A (ángulos), cx, cy (punto del suelo), s (escala px/unidad), b (respiración 0..1),
     espejo, alfa, oro, prop, brillo (0..1, intensidad del halo)} */
  function dibujar(ctx, o) {
    var p = puntos(o.A, o.b), bx = caja(p), C = capsulas(p);
    var oro = o.oro || "#f2c46d", s = o.s, br = o.brillo == null ? 1 : o.brillo;
    var dx = -(bx.x0 + bx.x1) / 2, dy = -bx.y1;
    ctx.save(); ctx.globalAlpha = o.alfa == null ? 1 : o.alfa;
    ctx.translate(o.cx, o.cy); ctx.scale(o.espejo ? -s : s, s);
    if (o.prop && PROP[o.prop]) { ctx.save(); ctx.translate(PROP[o.prop] === "pared" ? (o.prop === "piernas_pared" ? bx.x1 + dx + 1 : bx.x0 + dx - 2) : 0, 0); apoyo(ctx, PROP[o.prop], s, oro); ctx.restore() }
    ctx.translate(dx, dy);
    var g = ctx.createLinearGradient(0, bx.y0, 0, bx.y1);
    g.addColorStop(0, "#2a1530"); g.addColorStop(1, "#130914");
    var gl = ctx.createLinearGradient(0, bx.y0, 0, bx.y1);
    gl.addColorStop(0, "#3b2142"); gl.addColorStop(1, "#1d0f21");
    for (var k = 0; k < 3; k++) {
      // halo cálido (sombra difusa), borde de oro, cuerpo
      ctx.save(); ctx.shadowColor = "rgba(255,190,110," + (.85 * br) + ")"; ctx.shadowBlur = (k === 1 ? 26 : 14) * s / 3.2 * br; ctx.fillStyle = oro; capa(ctx, p, C, k, .2); ctx.fill(); ctx.restore();
      ctx.fillStyle = k === 0 ? "#ffe2a8" : oro; ctx.globalAlpha = (o.alfa == null ? 1 : o.alfa) * (k === 0 ? .55 : .95); capa(ctx, p, C, k, .75); ctx.fill();
      ctx.globalAlpha = o.alfa == null ? 1 : o.alfa;
      ctx.fillStyle = k === 0 ? gl : g; capa(ctx, p, C, k, 0); ctx.fill();
    }
    ctx.restore();
    return { x0: (bx.x0 + dx) * s + o.cx, x1: (bx.x1 + dx) * s + o.cx, y0: (bx.y0 + dy) * s + o.cy, y1: o.cy, cabeza: { x: o.cx + (o.espejo ? -1 : 1) * (p.H.x + dx) * s, y: o.cy + (p.H.y + dy) * s }, pelvis: { x: o.cx + (o.espejo ? -1 : 1) * (p.P.x + dx) * s, y: o.cy + (p.P.y + dy) * s }, pecho: { x: o.cx + (o.espejo ? -1 : 1) * (p.S.x + dx) * s, y: o.cy + (p.S.y + dy) * s } };
  }
  function medida(A) { var b = caja(puntos(A, 0)); return { w: b.x1 - b.x0, h: b.y1 - b.y0 } }

  window.MOV_FIG = { F: F, fig: fig, PROP: PROP, dibujar: dibujar, mezcla: mezcla, medida: medida, puntos: puntos };
})();
