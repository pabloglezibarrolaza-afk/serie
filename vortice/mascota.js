/* ================= LA ESCULTURA =================
   Siete niveles. El nivel sale de datos reales (marca/MARCA.md), mide constancia (no físico ni fuerza) y nunca baja.
   Las imágenes son las del paquete, tal cual. crearMascota() mantiene la interfaz de siempre: montar, forma, golpe, salta… */
'use strict';
const NIVELES_M = ['Principiante', 'Básico', 'Intermedio', 'Normal', 'Avanzado', 'Élite', 'Extremo'];
const ARCHIVOS_M = ['01-principiante', '02-basico', '03-intermedio', '04-normal', '05-avanzado', '06-elite', '07-extremo'];
const ETAPAS_M = [
  { puntos: 0 },
  { puntos: 10 },
  { puntos: 25 },
  { puntos: 50 },
  { puntos: 90 },
  { puntos: 140, meses: 6 },
  { puntos: 200, meses: 12 },
];

/* función pura: nivel que corresponde a unos datos.
   puntos = entrenos + 2 × semanas con el objetivo cumplido + récords ÷ 10 (sin decimales) */
function etapaMascota(D, hoyS = new Date().toISOString().slice(0, 10)) {
  const obj = (D.rutina && D.rutina.objetivo) || 4,
    fechas = [...new Set(D.regs.filter((r) => r.series.some((s) => s.tipo !== 'c')).map((r) => r.fecha))].sort();
  const porSem = new Map();
  for (const f of fechas) {
    const d = new Date(f + 'T12:00');
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const k = d.getTime();
    porSem.set(k, (porSem.get(k) || 0) + 1);
  }
  const semanas = [...porSem.values()].filter((n) => n >= obj).length;
  const records = D.regs.reduce((a, r) => a + r.series.filter((s) => s.pr).length, 0);
  const puntos = Math.floor(fechas.length + 2 * semanas + records / 10);
  let meses = 0;
  if (fechas.length) {
    const a = new Date(fechas[0] + 'T12:00'),
      b = new Date(hoyS + 'T12:00');
    meses = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
    meses = Math.max(0, meses);
  }
  let e = 1;
  ETAPAS_M.forEach((x, i) => {
    if (puntos >= x.puntos && meses >= (x.meses || 0)) e = i + 1;
  });
  return { e, puntos, entrenos: fechas.length, semanas, records, meses };
}
/* el que se enseña: nunca menor que el mayor que ya viste */
function mascEtapa() {
  return Math.min(7, Math.max(etapaMascota(D).e, D.etapaVista || 1));
}
function faltaEtapa() {
  const c = etapaMascota(D),
    e = mascEtapa();
  if (e >= 7) return null;
  const s = ETAPAS_M[e];
  return {
    e: e + 1,
    puntos: Math.max(0, s.puntos - c.puntos),
    meses: Math.max(0, (s.meses || 0) - c.meses),
    tienes: c.puntos,
    pide: s.puntos,
  };
}
function textoFalta() {
  const x = faltaEtapa();
  if (!x) return 'Has llegado al último nivel.';
  const p = [];
  if (x.puntos) p.push(`${x.puntos} punto${x.puntos > 1 ? 's' : ''}`);
  if (x.meses) p.push(`${x.meses} ${x.meses > 1 ? 'meses' : 'mes'} desde tu primer entreno`);
  return p.length
    ? `Para ${NIVELES_M[x.e - 1]} ${p.length === 1 && (x.puntos || x.meses) === 1 ? 'falta' : 'faltan'} ${p.join(' y ')}.`
    : `${NIVELES_M[x.e - 1]} llega al terminar tu próximo entreno.`;
}
/* avance real hacia el siguiente nivel, de 0 a 1 */
function avanceNivel() {
  const e = mascEtapa();
  if (e >= 7) return 1;
  const c = etapaMascota(D),
    a = ETAPAS_M[e - 1],
    b = ETAPAS_M[e];
  let p = (c.puntos - a.puntos) / (b.puntos - a.puntos);
  if (b.meses) p = Math.min(p, c.meses / b.meses);
  return Math.max(0, Math.min(1, p));
}
const anilloNivel = (p = avanceNivel()) =>
  `<svg class="anillo" viewBox="0 0 100 100" aria-hidden="true"><circle class="pista" cx="50" cy="50" r="47"/>${p > 0 ? `<circle class="hecho" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="${(100 * p).toFixed(1)} 100" transform="rotate(-90 50 50)"/>` : ''}</svg>`;

/* ---------- dibujo (componente .v-mascot de marca.css) ---------- */
// dos vistas de la misma escultura: de lado (Hoy, niveles, entrada) y de frente (Perfil, chat, comparar, celebraciones)
const mascSrc = (e, frente = false) => `marca/mascota/${frente ? 'frente/' : ''}${ARCHIVOS_M[e - 1]}.webp`;
const mascAlt = (e) => `Tu escultura, nivel ${NIVELES_M[e - 1]}`;
// de frente se nota más el salto; en Comparar («real»), la altura de verdad de cada nivel
const ESC_FRENTE = [0.8, 0.84, 0.87, 0.9, 0.94, 0.97, 1],
  ESC_REAL = [0.64, 0.7, 0.76, 0.82, 0.89, 0.94, 1];
const escalaM = (e, frente = false) =>
  (frente === 'real' ? ESC_REAL[e - 1] : frente ? ESC_FRENTE[e - 1] : 0.88 + (e - 1) * 0.02).toFixed(2);
function mascHTML(etapa = mascEtapa(), cls = '', frente = false) {
  return `<span class="v-mascot ${cls}" style="--v-level-scale:${escalaM(etapa, frente)}"><span class="v-mascot__shadow" aria-hidden="true"></span><span class="v-mascot__figure"><img src="${mascSrc(etapa, frente)}" alt="${mascAlt(etapa)}" draggable="false" decoding="async"></span></span>`;
}

function crearMascota() {
  const t = document.createElement('template');
  t.innerHTML = mascHTML(1, 'viva');
  const cv = t.content.firstChild,
    img = cv.querySelector('img');
  let base = 'esfera',
    puesta = 0,
    frente = false; // la escultura no se mueve: es una imagen fija
  function pinta() {
    const e = mascEtapa();
    if (e !== puesta) {
      puesta = e;
      img.src = mascSrc(e, frente);
      img.alt = mascAlt(e);
      cv.style.setProperty('--v-level-scale', escalaM(e, frente));
    }
  }
  return {
    cv,
    get base() {
      return base;
    },
    montar(el) {
      if (!el) return;
      if (cv.parentNode !== el) el.append(cv);
      const fr = !!el.closest('.pf-hero,.chat-vista');
      if (fr !== frente) {
        frente = fr;
        puesta = 0;
      }
      pinta();
    },
    forma(k) {
      if (k === 'corona') return;
      base = k === 'rayo' ? 'esfera' : k;
      pinta();
    },
    golpe() {},
    salta() {},
    revienta() {},
    cara() {},
    enfado() {},
    mirar() {},
    rango() {
      pinta();
    },
    frac() {},
    color() {
      puesta = 0;
      pinta();
    },
  };
}
