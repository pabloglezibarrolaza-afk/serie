/* ================= TU RESUMEN (año y mes) =================
   Los datos y las tarjetas. Lo que se ve está en rewind.js. */
'use strict';
const NOM_MES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];
const nomPeriodo = (p) => (p.length === 4 ? p : NOM_MES[+p.slice(5) - 1]);
function datosResumen(p) {
  const rs = D.regs.filter((r) => hayEf(r) && r.fecha.startsWith(p)),
    fechas = [...new Set(rs.map((r) => r.fecha))].sort();
  if (!fechas.length) return null;
  const set = new Set(fechas),
    series = nSeries(rs),
    mus = {},
    ej = new Map(),
    sem = Array(7).fill(0);
  for (const r of rs) {
    const g = grupoDe(r.ej, r.nombre);
    mus[g] = (mus[g] || 0) + normales(r).length;
    const e = ej.get(r.ej) || { n: 0 };
    e.n += normales(r).length;
    e.nombre = nomEj(r.ej, r.nombre);
    ej.set(r.ej, e);
  }
  fechas.forEach((x) => sem[(new Date(x + 'T12:00').getDay() + 6) % 7]++);
  const ls = [...new Set(fechas.map(lunes))].sort();
  let racha = 0,
    mr = 0,
    prev = null,
    ini = null,
    rachaIni = null;
  for (const l of ls) {
    racha = prev && dias_(prev, l) === 7 ? racha + 1 : 1;
    if (racha === 1) ini = l;
    if (racha > mr) {
      mr = racha;
      rachaIni = ini;
    }
    prev = l;
  }
  rachaIni = rachaIni && fechas.find((x) => x >= rachaIni);
  const h = hoy(),
    vol = volumen(rs),
    reps = rs.reduce((a, r) => a + efectivas(r).reduce((b, s) => b + (+s.reps || 0), 0), 0),
    sigue = p.length === 4 && p === h.slice(0, 4) && h.slice(5) < '12-31';
  const prs = rs.reduce((a, r) => a + r.series.filter((s) => s.pr).length, 0);
  // el mayor salto: mejor serie de los dos primeros días contra la mejor de después
  const saltos = [...ej.keys()]
    .map((id) => {
      const l = rs.filter((r) => r.ej === id).sort((a, b) => a.fecha.localeCompare(b.fecha)),
        dd = [...new Set(l.map((r) => r.fecha))];
      if (dd.length < 3) return null;
      const m = (x) =>
        x
          .flatMap(deFuerza)
          .filter((s) => s.kg > 0)
          .reduce((a, s) => (!a || e1rm(s.kg, s.reps) + s.reps * 1e-5 > e1rm(a.kg, a.reps) + a.reps * 1e-5 ? s : a), null);
      const a = m(l.filter((r) => dd.indexOf(r.fecha) < 2)),
        b = m(l.filter((r) => dd.indexOf(r.fecha) >= 2));
      return a && b ? { nombre: ej.get(id).nombre, a, b, s: (e1rm(b.kg, b.reps) / e1rm(a.kg, a.reps) - 1) * 100 } : null;
    })
    .filter((x) => x && x.s > 0)
    .sort((a, b) => b.s - a.s);
  const mo = Object.entries(mus)
    .filter((x) => x[0] !== 'otro')
    .sort((a, b) => b[1] - a[1]);
  // RIR: las series apuntadas, y las marcadas al fallo como 0. Con menos de 10 la media no dice nada
  const rir = [0, 0, 0, 0];
  let apuntadas = 0;
  for (const s of rs.flatMap(normales)) {
    if (s.tipo === 'f') rir[0]++;
    else if (s.rir != null) {
      rir[Math.min(3, s.rir)]++;
      apuntadas++;
    }
  }
  const nRir = rir.reduce((a, b) => a + b, 0),
    mRir = apuntadas >= 5 && nRir >= 10 ? { n: nRir, c: rir, media: rir.reduce((a, x, i) => a + x * i, 0) / nRir } : null;
  // duración: solo las medidas, y sin las que se quedaron abiertas por olvido
  const largas = D.sesiones.filter((s) => set.has(s.fecha) && s.min >= 10 && s.min <= 240),
    tiempo =
      largas.length >= 5
        ? {
            n: largas.length,
            media: Math.round(largas.reduce((a, s) => a + s.min, 0) / largas.length),
            max: largas.reduce((a, s) => (s.min > a.min ? s : a)),
          }
        : null;
  return {
    p,
    rs,
    rir: mRir,
    tiempo,
    fechas,
    set,
    series,
    mus,
    mo,
    ej: [...ej.values()].sort((a, b) => b.n - a.n),
    sem,
    racha: mr,
    rachaIni,
    vol,
    reps,
    sigue,
    prs,
    saltos,
  };
}
/* qué resúmenes hay para enseñar */
function resumenesHay() {
  const h = hoy(),
    fs = fechasEntreno(),
    meses = [...new Set(fs.map((x) => x.slice(0, 7)))].sort().reverse(),
    an = [...new Set(fs.map((x) => x.slice(0, 4)))].sort().reverse();
  return {
    meses: meses.filter((m) => m < h.slice(0, 7) || fs.filter((x) => x.startsWith(m)).length >= 3),
    an: an.filter((y) => fs.filter((x) => x.startsWith(y)).length >= 3).filter((y) => y < h.slice(0, 4) || h.slice(5, 7) >= '11'),
  };
}
function tarjetasResumen(todos) {
  const { meses, an } = resumenesHay();
  if (!meses.length && !an.length) return '';
  const fl = ICO('atras', 'sigue');
  if (!todos && !an.length)
    return `<button class="res-card" data-res="${meses[0]}"><div class="c"><b>Tu ${nomPeriodo(meses[0])} en un minuto</b><small>El resumen del mes</small></div>${fl}</button>`;
  return `${an.length ? `<button class="res-card" data-res="${an[0]}"><div class="c"><b>Tu ${an[0]} en un minuto</b><small>El resumen de tu año${an[0] === hoy().slice(0, 4) ? ' hasta hoy' : ''}</small></div>${fl}</button>` : ''}
  ${
    todos && (meses.length || an.length > 1)
      ? `<div class="seg">${meses.map((m) => `<button data-res="${m}">Resumen de ${nomPeriodo(m)}</button>`).join('')}${an
          .slice(1)
          .map((y) => `<button data-res="${y}">Tu ${y}</button>`)
          .join('')}</div>`
      : ''
  }`;
}
/* en la portada solo sale el que toca y no has visto */
function resumenPendiente() {
  const h = hoy(),
    { meses, an } = resumenesHay(),
    vis = D.resVistos || {},
    [y, m, d] = h.split('-').map(Number),
    ant = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`;
  if (m === 12 && d >= 15 && an.includes(String(y)) && !vis[y]) return String(y);
  if (m === 1 && an.includes(String(y - 1)) && !vis[y - 1]) return String(y - 1);
  if (d <= 10 && meses.includes(ant) && !vis[ant]) return ant;
  return null;
}
