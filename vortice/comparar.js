'use strict';
const NOMBRE_MES = (m) => {
  const d = new Date(m + '-15T12:00');
  const s = d.toLocaleDateString('es-ES', { month: 'long' });
  return s[0].toUpperCase() + s.slice(1) + (m.slice(0, 4) === hoy().slice(0, 4) ? '' : ` ${m.slice(0, 4)}`);
};
/* ================= COMPARAR PERIODOS (en una hoja, desde Progreso > Fuerza) ================= */
let cmpDe = 'sem';
function vComparar() {
  const h = hoy(),
    l = lunes(h);
  let A, B, na, nb;
  if (cmpDe === 'sem') {
    A = [sumaDias(l, -21), sumaDias(l, 7)];
    B = [sumaDias(l, -49), sumaDias(l, -21)];
    na = 'Estas 4 semanas';
    nb = 'Las 4 de antes';
  } else if (cmpDe === 'mes') {
    const [y, m] = h.split('-').map(Number),
      ant = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`,
      sig = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
    A = [`${h.slice(0, 7)}-01`, `${sig}-01`];
    B = [`${ant}-01`, A[0]];
    na = NOMBRE_MES(h.slice(0, 7));
    nb = NOMBRE_MES(ant);
  } else {
    A = [sumaDias(l, -77), sumaDias(l, 7)];
    B = [sumaDias(l, -161), sumaDias(l, -77)];
    na = 'Estas 12 semanas';
    nb = 'Las 12 de antes';
  }
  const mide = ([a, b]) => {
    const rs = D.regs.filter((r) => hayEf(r) && r.fecha >= a && r.fecha < b);
    return {
      entrenos: new Set(rs.map((r) => r.fecha)).size,
      series: nSeries(rs),
      records: rs.reduce((s, r) => s + r.series.filter((x) => x.pr).length, 0),
      rs,
    };
  };
  const a = mide(A),
    b = mide(B);
  // fuerza: mismos ejercicios en los dos periodos, mejor máximo estimado de cada uno
  const cr = new Map(
    [...new Set([...a.rs, ...b.rs].map((r) => r.ej))].map((id) => [id, conRir([...a.rs, ...b.rs].filter((r) => r.ej === id))]),
  );
  const mejor_ = (rs) => {
    const m = new Map();
    for (const r of rs) for (const s of deFuerza(r)) if (s.kg > 0) m.set(r.ej, Math.max(m.get(r.ej) || 0, e1s(s, cr.get(r.ej))));
    return m;
  };
  const ma = mejor_(a.rs),
    mb = mejor_(b.rs),
    com = [...ma.keys()].filter((k) => mb.has(k)),
    fz = com.length ? (com.reduce((s, k) => s + (ma.get(k) / mb.get(k) - 1), 0) / com.length) * 100 : null;
  const fila = (n, k) => `<tr><td>${n}</td><td class="cifra">${b[k]}</td><td class="cifra">${a[k]}</td></tr>`;
  return `<div class="card"><div class="chips f seg-cmp">${[
    ['sem', '4 semanas'],
    ['mes', 'Mes'],
    ['tri', '12 semanas'],
  ]
    .map(([k, t]) => `<button class="chip ${cmpDe === k ? 'on' : ''}" data-cmp="${k}">${t}</button>`)
    .join('')}</div>
    ${a.entrenos ? '' : `<p class="texto cmp-vacio">Aún no has entrenado en ${cmpDe === 'sem' ? 'estas 4 semanas' : cmpDe === 'mes' ? 'este mes' : 'estas 12 semanas'}.</p>`}
    <table class="tabla cmp"><tr><th></th><th>${nb}</th><th>${na}</th></tr>${fila('Entrenos', 'entrenos')}${fila('Series', 'series')}${fila('Récords', 'records')}</table>
    <p class="texto">${!a.entrenos ? '' : fz != null ? `Fuerza estimada en ${com.length === 1 ? 'el ejercicio' : `los ${com.length} ejercicios`} que repites: <b>${plano(fz) ? 'se mantiene' : pct(fz)}</b>.` : b.entrenos ? 'No hay ejercicios repetidos en los dos periodos.' : 'Todavía no hay nada del periodo anterior para comparar la fuerza.'}</p></div>`;
}
function hojaComparar() {
  abrirHoja(`<h1>Comparar periodos</h1><div style="margin-top:12px">${vComparar()}</div>`, { volver: cerrarHoja });
  document.querySelectorAll('#hoja [data-cmp]').forEach(
    (b) =>
      (b.onclick = () => {
        cmpDe = b.dataset.cmp;
        hojaComparar();
      }),
  );
}
