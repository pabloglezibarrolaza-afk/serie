'use strict';
// ================= RUTINAS POR ETAPAS =================
// D.rutina = la rutina que llevas ahora (con .nombre y .desde). D.etapas = las anteriores, en orden: [{ nombre, desde, rutina }].
// Cada entreno va solo a la rutina de su fecha: la primera recoge todo lo anterior y la actual llega hasta hoy.
const etapas = () => [
  ...(D.etapas || []),
  { nombre: D.rutina.nombre || `Rutina ${(D.etapas || []).length + 1}`, desde: D.rutina.desde || '', rutina: D.rutina, actual: true },
];
const rangoEtapa = (i) => {
  const l = etapas();
  if (!l[i]) return null;
  return { a: i === 0 ? '' : l[i].desde, b: i < l.length - 1 ? l[i + 1].desde : '9999' };
};
const etapaDe = (fecha) => {
  const l = etapas();
  let k = 0;
  for (let i = 1; i < l.length; i++) if (fecha >= l[i].desde) k = i;
  return k;
};
const enRango = (fe, rg) => !rg || (fe >= rg.a && fe < rg.b);
// rutina sacada de lo que entrenaste (para las rutinas viejas, que no estaban guardadas como tal)
function rutinaDeRegs(rs) {
  const ordenD = [];
  for (const r of rs) if (!ordenD.includes(r.dia)) ordenD.push(r.dia);
  const ds = ordenD.map((id) => {
    const fs = [...new Set(rs.filter((r) => r.dia === id).map((r) => r.fecha))].sort(),
      ult = fs[fs.length - 1];
    const vistos = new Set(),
      ej = [];
    for (const r of rs.filter((x) => x.dia === id && x.fecha >= fs[Math.max(0, fs.length - 3)])) {
      if (vistos.has(r.ej)) continue;
      vistos.add(r.ej);
      const rp = r.series.map((x) => x.reps);
      ej.push({
        id: r.ej,
        nombre: r.nombre,
        series: Math.max(1, Math.min(6, r.series.length)),
        reps: Math.min(...rp) === Math.max(...rp) ? String(rp[0]) : `${Math.min(...rp)}-${Math.max(...rp)}`,
        notas: '',
      });
    }
    return { id, nombre: nombreDia(id, ult), ejercicios: ej };
  });
  return { orden: ds.map((d) => d.id), objetivo: D.rutina.objetivo || 4, semana: null, dias: ds, derivada: true };
}
// ¿cuándo cambió de rutina? una semana en la que 6 de cada 10 ejercicios son nuevos (y no es el arranque)
function detectarCortes(regs) {
  const sem = new Map();
  for (const r of regs) {
    if (!r.series.length) continue;
    const l = lunes(r.fecha),
      x = sem.get(l) || { ids: new Set(), f: r.fecha };
    x.ids.add(r.ej);
    if (r.fecha < x.f) x.f = r.fecha;
    sem.set(l, x);
  }
  const ks = [...sem.keys()].sort(),
    visto = new Set(),
    cortes = [];
  let ult = 0;
  ks.forEach((k, i) => {
    const ids = sem.get(k).ids,
      nuevos = [...ids].filter((x) => !visto.has(x)).length;
    if (i >= 2 && i - ult >= 2 && ids.size >= 4 && nuevos / ids.size >= 0.6) {
      cortes.push(sem.get(k).f);
      ult = i;
    }
    ids.forEach((x) => visto.add(x));
  });
  return cortes;
}
// la primera vez (o tras cargar datos) se reparten los entrenos en rutinas
function asegurarEtapas(rehacerActual = false) {
  if (D.etapasV === 1) return;
  D.etapas = [];
  const regs = D.regs.filter(hayEf).map((r) => ({ ...r, series: efectivas(r) })),
    fs = fechasEntreno();
  let cortes = D.rutinaDesde && fs.some((x) => x < D.rutinaDesde) ? [D.rutinaDesde] : detectarCortes(regs);
  const lim = ['', ...cortes];
  for (let i = 0; i < cortes.length; i++) {
    const rs = regs.filter((r) => r.fecha >= lim[i] && r.fecha < cortes[i]);
    if (!rs.length) continue;
    D.etapas.push({ nombre: `Rutina ${D.etapas.length + 1}`, desde: rs[0].fecha, rutina: rutinaDeRegs(rs) });
  }
  const ultimo = cortes[cortes.length - 1] || '';
  if (rehacerActual && ultimo) {
    const rs = regs.filter((r) => r.fecha >= ultimo);
    if (rs.length) D.rutina = rutinaDeRegs(rs);
  }
  D.rutina.desde = ultimo || D.rutina.desde || fs[0] || hoy();
  D.rutina.nombre =
    D.rutina.nombre && D.etapas.every((e) => e.nombre !== D.rutina.nombre) ? D.rutina.nombre : `Rutina ${D.etapas.length + 1}`;
  D.etapasV = 1;
  guardar();
}
// empezar una rutina nueva: la actual se guarda con su historial
function nuevaEtapa(nombre, desde, copiar) {
  const v = D.rutina,
    cp = (o) => JSON.parse(JSON.stringify(o));
  D.etapas = [...(D.etapas || []), { nombre: v.nombre || `Rutina ${(D.etapas || []).length + 1}`, desde: v.desde || desde, rutina: cp(v) }];
  D.rutina = copiar ? { ...cp(v), nombre, desde } : { orden: [], objetivo: v.objetivo || 4, semana: null, dias: [], nombre, desde };
  D.hoyDia = null;
  guardar();
}
const fechaLarga = (s) =>
  s
    ? new Date(s + 'T12:00')
        .toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: s.slice(0, 4) === hoy().slice(0, 4) ? undefined : 'numeric' })
        .replace('.', '')
    : '';
