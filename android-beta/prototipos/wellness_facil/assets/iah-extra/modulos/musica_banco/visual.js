/* IAH · visuales del banco de música (Música para el alma, modo inmersivo)
   Puerto del motor de banco_musica/visuales/demo_visuales.html: Ken Burns + paralaje (puntero o giroscopio) + capa de brillo
   que respira + partículas por estilo; en «Música orbital», las luces de los instrumentos recorren su ruta 8D al tiempo de la canción;
   en el caleidoscopio, giro lento con matiz acotado (sin parpadeo: límites de visuales.json, muy por debajo de WCAG 2.3.1).
   Datos: musica_banco.json (qa/integ/musica/banco_sync.py), cargado solo al entrar al modo inmersivo.
   API: MUSV.iniciar(canvas, id, tiempo(), nivel()) → detener()   ·   MUSV.tiene(id) → Promise<boolean>
   Sin rAF cuando la pestaña está oculta; con «reducir movimiento», imagen quieta con brillo suave. */
(function () {
  "use strict";
  let DATA = null, carga = null;
  const base = (() => { try { const u = new URL(".", document.baseURI).href; return /^https?:/.test(u) ? u : ""; } catch (e) { return ""; } })();
  const datos = () => carga || (carga = fetch(base + "musica_banco.json").then(r => r.json()).then(d => (DATA = d)).catch(e => { carga = null; throw e; }));
  const RM = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } })();
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`; };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function sprite(col) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, hexA(col, 1)); gr.addColorStop(.35, hexA(col, .35)); gr.addColorStop(1, hexA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; }

  function iniciar(cv, id, tiempo, nivelFn) {
    let vivo = true, raf = 0, img = null, glow = null, px = 0, py = 0, nivel = .5;
    const cx = cv.getContext("2d"), t0 = performance.now();
    let dpr = 1, W = 0, H = 0;
    const fit = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.width = Math.round(cv.clientWidth * dpr || innerWidth * dpr); H = cv.height = Math.round(cv.clientHeight * dpr || innerHeight * dpr); };
    const onMove = e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; };
    const onOri = e => { if (e.gamma != null) { px = Math.max(-.5, Math.min(.5, e.gamma / 90)); py = Math.max(-.5, Math.min(.5, (e.beta - 45) / 90)); } };
    addEventListener("resize", fit); addEventListener("pointermove", onMove, { passive: true }); addEventListener("deviceorientation", onOri);
    fit();
    let p = null, m = null, parts = [], spr = null;
    datos().then(D => { if (!vivo) return; p = D.pistas[id]; if (!p || !p.mv) return; m = p.mv;
      const vertical = innerHeight > innerWidth;
      img = new Image(); img.decoding = "async"; img.src = base + ((vertical || m.caleidoscopio) ? p.p : p.l);
      img.onload = () => { const c = document.createElement("canvas"); c.width = Math.max(1, img.width / 4 | 0); c.height = Math.max(1, img.height / 4 | 0);
        const g = c.getContext("2d"); try { g.filter = "blur(6px) brightness(1.4)"; } catch (e) {} g.drawImage(img, 0, 0, c.width, c.height); glow = c; };
      const r = rnd(m.semilla || 1), pc = m.particulas || { n: 0 };
      parts = Array.from({ length: Math.min(pc.n || 0, innerWidth < 600 ? 36 : 60) }, () => ({ x: r(), y: r(), z: .3 + r() * .7, f: r() * 6.28 }));
      spr = sprite(pc.color || "#f3d8a0");
    }).catch(e => console.warn("visuales del banco", e));

    function pos(o, tt, pr) { let x, y, z;
      if (o.fuente === "generica") { const az = (o.fase_deg + o.sentido * 360 * tt / o.periodo_s) * Math.PI / 180, el = o.elev_deg * Math.PI / 180;
        x = Math.sin(az) * Math.cos(el) * o.radio; y = Math.sin(el) * o.radio; z = Math.cos(az) * Math.cos(el) * o.radio; }
      else { const P = o.ruta.puntos, T = P[P.length - 1][0] || 1, q = ((tt % T) + T) % T; let i = 1; while (i < P.length - 1 && P[i][0] < q) i++;
        const c = a => { const az = a[1] * Math.PI / 180, e = a[2] * Math.PI / 180, d = a[3] / 1.5; return [Math.sin(az) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(az) * Math.cos(e) * d]; };
        const A = c(P[i - 1]), B = c(P[i]), f = Math.max(0, Math.min(1, (q - P[i - 1][0]) / Math.max(1e-6, P[i][0] - P[i - 1][0])));
        x = A[0] + (B[0] - A[0]) * f; y = A[1] + (B[1] - A[1]) * f; z = A[2] + (B[2] - A[2]) * f; }
      let X = pr.radio_x * W * x, Y = pr.radio_y * W * z - pr.elev_y * W * y;
      const g = pr.inclinacion_deg * Math.PI / 180; [X, Y] = [X * Math.cos(g) - Y * Math.sin(g), X * Math.sin(g) + Y * Math.cos(g)];
      const f = (z / Math.max(1e-6, Math.hypot(x, y, z)) + 1) / 2;
      return [pr.centro[0] * W + X, pr.centro[1] * H + Y, pr.escala_atras + (pr.escala_frente - pr.escala_atras) * f, pr.brillo_atras + (1 - pr.brillo_atras) * f]; }

    function frame() {
      if (!vivo) return; raf = requestAnimationFrame(frame);
      if (document.hidden) return;
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1; cx.fillStyle = "#120a24"; cx.fillRect(0, 0, W, H);
      if (!m || !img || !img.complete || !img.naturalWidth) return;
      const t = RM ? 0 : (performance.now() - t0) / 1000;
      let lv = .5; try { lv = nivelFn ? nivelFn() : .5; } catch (e) {}
      if (!nivelFn) lv = .5 + .5 * Math.sin(t * 6.283 * (m.glow.pulso_bpm || 60) / 60 / 4);
      nivel = nivel * m.glow.suavizado + lv * (1 - m.glow.suavizado);
      const kb = m.kenburns, ph = (t % kb.seg) / kb.seg, k = 1 + (kb.zoom - 1) * (.5 - .5 * Math.cos(ph * 6.283));
      const a = (kb.dir || 0) * Math.PI / 180, sc = Math.max(W / img.width, H / img.height) * k * 1.04;
      const PX = RM ? 0 : px, PY = RM ? 0 : py;
      const dx = Math.cos(a) * W * .015 * Math.sin(ph * 6.283) - PX * W * m.parallax[0] * 4, dy = Math.sin(a) * H * .015 * Math.sin(ph * 6.283) - PY * H * m.parallax[0] * 4;
      const iw = img.width * sc, ih = img.height * sc, x0 = (W - iw) / 2 + dx, y0 = (H - ih) * (kb.foco_y || .5) + dy;
      if (m.caleidoscopio && !RM) {
        const beat = 60 / (m.glow.pulso_bpm || 60), rp = m.respiracion, cl = m.color, kc = m.caleidoscopio;
        const esc = 1 + rp.escala_amp * Math.sin(6.283 * t / (rp.pulsos * beat)), rot = 6.283 * t / kc.giro_s_por_vuelta;
        const D = Math.max(Math.hypot(W, H) * 1.01, Math.hypot(W, H) * img.width / img.height) * esc, E = D * img.height / img.width;
        const br = 1 + rp.brillo_amp * Math.sin(6.283 * t / (rp.pulsos * beat));
        cx.save(); cx.translate(W / 2, H / 2); try { cx.filter = `hue-rotate(${(cl.matiz_amp_deg * Math.sin(6.283 * t / cl.ciclo_s)).toFixed(2)}deg) brightness(${br.toFixed(3)})`; } catch (e) {}
        cx.rotate(rot); cx.drawImage(img, -D / 2, -E / 2, D, E);
        cx.globalAlpha = kc.capa_alfa; cx.rotate(-rot * (1 + kc.contragiro_capa)); cx.drawImage(img, -D / 2, -E / 2, D, E);
        cx.restore(); try { cx.filter = "none"; } catch (e) {} cx.globalAlpha = 1;
      } else cx.drawImage(img, x0, y0, iw, ih);
      if (glow && !m.caleidoscopio) { cx.globalCompositeOperation = "lighter"; cx.globalAlpha = Math.max(0, m.glow.amp * nivel * 1.6 - .02);
        cx.drawImage(glow, x0 - PX * W * m.parallax[1] * 4, y0 - PY * H * m.parallax[1] * 4, iw, ih); }
      // partículas (capa frontal, más paralaje)
      if (!RM && spr) { cx.globalCompositeOperation = "lighter"; const pc = m.particulas, sube = /chispas|brasas|espiral|petalos/.test(pc.tipo) ? -1 : 0;
        for (const q of parts) {
          q.y += (sube * pc.vel * .004 + (pc.tipo === "petalos" ? .0015 : 0)) * q.z; q.x += Math.sin(t * .4 + q.f) * .0004 * q.z;
          if (pc.tipo === "espiral") q.x += Math.cos(t * .7 + q.f) * .0012 * q.z;
          if (q.y < -.05) q.y = 1.05; if (q.y > 1.05) q.y = -.05; if (q.x < -.05) q.x = 1.05; if (q.x > 1.05) q.x = -.05;
          const tw = pc.tipo === "centelleo" || pc.tipo === "luciernagas" ? .5 + .5 * Math.sin(t * 2 + q.f * 3) : 1;
          const r = (pc.tipo === "bruma" ? 40 : pc.tipo === "polvo" ? 2.2 : 3) * q.z * dpr * (1 + nivel * .6) * 3;
          const X = q.x * W - PX * W * m.parallax[2] * 6 * q.z, Y = q.y * H - PY * H * m.parallax[2] * 6 * q.z;
          cx.globalAlpha = (pc.tipo === "bruma" ? .05 : .55) * tw * (.6 + nivel * .6); cx.drawImage(spr, X - r, Y - r, r * 2, r * 2); } }
      // música orbital: las luces de los instrumentos al tiempo de la canción
      if (m.orbitas) { const pr = m.proyeccion, lz = m.luz, rl = lz.radio_px_1080 * H / 1080;
        let ta = null; try { ta = tiempo ? tiempo() : null; } catch (e) {} if (ta == null) ta = t;
        cx.globalCompositeOperation = "lighter"; cx.lineCap = "round"; cx.globalAlpha = 1;
        for (const o of m.orbitas) { const N = RM ? 1 : 20; let prev = pos(o, ta - lz.estela_s, pr);
          for (let j = N - 1; j >= 0; j--) { const q = pos(o, ta - lz.estela_s * j / N, pr), al = Math.pow(1 - j / N, 1.5) * lz.estela_alfa;
            cx.strokeStyle = hexA(o.color, al * q[3]); cx.lineWidth = Math.max(1, rl * q[2] * (1 - j / N)); cx.beginPath(); cx.moveTo(prev[0], prev[1]); cx.lineTo(q[0], q[1]); cx.stroke(); prev = q; }
          const [X, Y, s, b] = prev, r = rl * s * lz.halo, g = cx.createRadialGradient(X, Y, 0, X, Y, r);
          g.addColorStop(0, hexA(o.color, b * (.85 + .25 * nivel))); g.addColorStop(.2, hexA(o.color, b * .45)); g.addColorStop(1, hexA(o.color, 0));
          cx.fillStyle = g; cx.fillRect(X - r, Y - r, r * 2, r * 2); } }
      cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
      const v = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
      v.addColorStop(0, "rgba(18,10,36,0)"); v.addColorStop(1, "rgba(18,10,36,.55)"); cx.fillStyle = v; cx.fillRect(0, 0, W, H);
    }
    raf = requestAnimationFrame(frame);
    return function detener() { vivo = false; cancelAnimationFrame(raf); removeEventListener("resize", fit); removeEventListener("pointermove", onMove); removeEventListener("deviceorientation", onOri); };
  }
  window.MUSV = { iniciar, datos, tiene: id => datos().then(D => !!(D.pistas[id] && D.pistas[id].mv)).catch(() => false) };
})();
