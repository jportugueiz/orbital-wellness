import "./ainstein-universo.js";
import {banco, trayectoriaLenta, alturaBase, distanciaBase} from "../prototipos/wellness_facil/assets/iah-extra/recorridos-wellness.js";

const formas = banco.map(({ruta, duracion}) => ({
  id: ruta.id,
  family: ruta.family,
  seconds: duracion
}));
const tramos = new Map(banco.map(tramo => [tramo.ruta.id, tramo]));
const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
const normalizar = az => ((az + 180) % 360 + 360) % 360 - 180;
const aproximar = (actual, destino, paso) => actual + limitar(destino - actual, -paso, paso);
const finDeRuta = .000001;

function poseDelTramo(tramo, segundos) {
  return trayectoriaLenta(tramo.inicio + limitar(segundos, 0, tramo.duracion - finDeRuta));
}

function mover(estado, t, dt) {
  const {pista, segmento, altura, espacio, sentido} = estado;
  if (!segmento) return;
  const segundos = t - segmento.inicio;
  const pose = poseDelTramo(segmento.tramo, segundos);
  const az = normalizar(segmento.az + sentido * (pose.az - segmento.origen.az));
  const el = limitar(altura + pose.altura - alturaBase, -52, 52);
  const r = limitar(espacio + pose.distancia - distanciaBase, 1.25, 2.85);
  pista.az = normalizar(pista.az + limitar(normalizar(az - pista.az), -22 * dt, 22 * dt));
  pista.el = aproximar(pista.el, el, 9 * dt);
  pista.r = aproximar(pista.r, r, .12 * dt);
  if (segundos >= segmento.tramo.duracion) estado.segmento = null;
}

export function crearDireccion(tracks, bpmAmbiental = 60) {
  const bpm = Number.isFinite(bpmAmbiental) && bpmAmbiental > 0 ? bpmAmbiental : 60;
  const capas = tracks.map((pista, i) => ({
    pista,
    id: String(i),
    rol: pista.name || pista.rol || "Instrumento",
    sentido: i % 2 ? -1 : 1,
    altura: alturaBase + ((i * 2) % 5 - 2) * 4,
    espacio: distanciaBase + ((i * 3) % 5) * .14,
    segmento: null
  }));
  let anterior, proximaDecision = 0, energiaAnterior = 0, frase = 0;

  function reiniciar(t) {
    anterior = proximaDecision = t;
    energiaAnterior = 0;
    frase = 0;
    for (const capa of capas) capa.segmento = null;
  }

  function aplicar(t) {
    if (!Number.isFinite(t)) return;
    if (anterior === undefined || t < anterior) reiniciar(t);
    const dt = Math.min(t - anterior, .25);
    anterior = t;
    for (const capa of capas) mover(capa, t, dt);
    if (t < proximaDecision) return;

    const pistas = capas.map(({pista, id, rol}) => ({
      id,
      rol,
      nivel: Math.max(0, pista.energy || 0),
      mute: !!pista.mute || pista.vol === 0
    }));
    if (capas.every((capa, i) => capa.segmento || pistas[i].mute || pistas[i].nivel <= .002)) {
      proximaDecision = t + .35;
      return;
    }
    const plan = globalThis.AInsteinWellness.dirigirCampo8D({pistas, banco:formas, bpm, energiaAnterior, frase:frase++});
    energiaAnterior = plan.energia;
    for (const {id, preset} of plan.movimientos) {
      const capa = capas[Number(id)], tramo = tramos.get(preset);
      if (!capa || capa.segmento || !tramo) continue;
      capa.segmento = {inicio:t, tramo, az:capa.pista.az, origen:poseDelTramo(tramo, 0)};
    }
    // Una pista que acaba de entrar puede recibir su recorrido durante la frase de otra.
    proximaDecision = t + Math.min(.35, plan.espera);
  }

  return {aplicar, reiniciar};
}
