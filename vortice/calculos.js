'use strict';
// ================= lógica de gym =================
const dias = () => D.rutina.dias;
const diaPorId = (id) => dias().find((d) => d.id === id);
function diaDeHoy() {
  const h = hoy(),
    ids = new Set(dias().map((d) => d.id));
  if (D.hoyDia && D.hoyDia.fecha === h && ids.has(D.hoyDia.dia)) return D.hoyDia.dia;
  const orden = (D.rutina.orden || []).filter((x) => ids.has(x));
  const o = orden.length ? orden : dias().map((d) => d.id);
  const cerrados = D.sesiones.filter((x) => x.fecha === h).map((x) => x.dia);
  const deHoy = D.regs.filter((r) => r.fecha === h && ids.has(r.dia) && r.series.length && !cerrados.includes(r.dia));
  if (deHoy.length) return deHoy[deHoy.length - 1].dia;
  const sem = semanaRut();
  if (sem) {
    const w = new Date(h + 'T12:00').getDay();
    if (!cerrados.length && sem[w] && ids.has(sem[w])) return sem[w];
    return proximoDiaSemana(cerrados.length ? 1 : 0)?.dia || o[0];
  }
  if (cerrados.length) {
    const u = cerrados[cerrados.length - 1];
    return o.includes(u) ? o[(o.indexOf(u) + 1) % o.length] : o[0];
  }
  const prev = D.regs.filter((r) => r.fecha < h && o.includes(r.dia) && hayEf(r));
  if (prev.length) {
    const i = o.indexOf(prev[prev.length - 1].dia);
    return o[(i + 1) % o.length];
  }
  return o[0];
}
// semana: array de 7 (0 = domingo) con el id del día o '' si es descanso
const semanaRut = () => {
  const s = D.rutina.semana;
  return Array.isArray(s) && s.length === 7 && s.some(Boolean) ? s : null;
};
const NOM_SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
function proximoDiaSemana(desde = 1) {
  const sem = semanaRut();
  if (!sem) return null;
  const ids = new Set(dias().map((d) => d.id));
  const b = new Date(hoy() + 'T12:00');
  for (let k = desde; k <= 7; k++) {
    const d = new Date(b);
    d.setDate(d.getDate() + k);
    const x = sem[d.getDay()];
    if (x && ids.has(x)) return { dia: x, k, w: d.getDay() };
  }
  return null;
}
const hoyDescanso = () => {
  const sem = semanaRut(),
    h = hoy();
  if (!sem) return false;
  if (D.hoyDia && D.hoyDia.fecha === h) return false;
  if (D.regs.some((r) => r.fecha === h && r.series.length) || D.sesiones.some((x) => x.fecha === h)) return false;
  return !sem[new Date(h + 'T12:00').getDay()];
};
// lo que cuenta de un ejercicio: sin calentamientos (ni los días en los que solo hubo calentamiento)
const regsDe = (ej) => D.regs.filter((r) => r.ej === ej && hayEf(r)).map((r) => ({ ...r, series: efectivas(r) }));
const ultima = (ej) => {
  const h = hoy(),
    d = diaDeHoy();
  const p = regsDe(ej).filter((r) => r.fecha < h || (r.fecha === h && r.dia !== d));
  return p.length ? p[p.length - 1] : null;
};
const regHoy = (ej) => {
  const h = hoy(),
    d = diaDeHoy();
  return D.regs.find((r) => r.ej === ej && r.fecha === h && r.dia === d);
};
// Lo que toca hoy, a partir de tu serie más pesada de la última vez:
//  · si llegaste al tope de reps del rango -> SUBE el peso (~5 %, a saltos de 2,5 kg; +1 kg si es mancuerna ligera)
//    y las reps salen de tu 1RM estimado + 2 % (para que sea un poco más que la última vez);
//  · si no llegaste -> mismo peso y +2 reps (sin pasar del tope).
const subirPeso = (kg, ej) => {
  const p = porEj(ej).paso;
  return Math.round((p ? kg + p : kg < 10 ? kg + 1 : Math.max(kg + 2.5, Math.ceil((kg * 1.05) / 2.5) * 2.5)) * 100) / 100;
};
// descanso y subida de peso propios de cada ejercicio (valen para todos los días)
const DESCANSOS = [30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 210, 240, 270, 300],
  PASOS = [1, 2.5, 5];
const mmss = (v) => `${Math.floor(v / 60)}:${pad(v % 60)}`;
const porEj = (ej) => (D.porEj || {})[ej] || {};
const descDe = (ej) => porEj(ej).desc || D.aj.descanso;
function ponPorEj(ej, k, v) {
  const o = { ...porEj(ej) };
  if (v) o[k] = v;
  else delete o[k];
  D.porEj = { ...(D.porEj || {}) };
  if (Object.keys(o).length) D.porEj[ej] = o;
  else delete D.porEj[ej];
  guardar();
}
function sugerir(e, u) {
  if (!u || !u.series.length) return null;
  const n = repsNums(e.reps),
    top = n.length ? Math.max(...n) : null,
    bajo = n.length ? Math.min(...n) : null;
  const lista = deFuerza(u);
  if (!lista.length) return null;
  const fuerza = (x) => (x.kg > 0 ? epley(x.kg, x.reps) : x.reps * 0.001); // tu mejor serie de la última vez (más fuerza)
  const best = lista.reduce((a, x) => (fuerza(x) > fuerza(a) ? x : a));
  if (best.kg <= 0) return { kg: 0, reps: best.reps + 2, subir: false };
  // las repeticiones que te quedaban (RIR) cuentan para saber si ya llegas al tope; al fallo no quedaba ninguna
  if (top != null && best.reps + (best.tipo === 'f' ? 0 : Math.min(best.rir || 0, 3)) >= top) {
    const kg2 = subirPeso(best.kg, e.id),
      meta = epley(best.kg, best.reps) * 1.02;
    const r = Math.max(bajo ?? 1, Math.min(top, Math.floor(30 * (meta / kg2 - 1))));
    return { kg: kg2, reps: r, subir: true };
  }
  return { kg: best.kg, reps: top != null ? Math.min(top, best.reps + 2) : best.reps + 2, subir: false };
}
// RÉCORD (como se entiende en el gym): más kilos que nunca en ese ejercicio,
// o más repeticiones que nunca con ese peso o con más. La primera vez que haces un ejercicio no cuenta.
function esRecord(prev, kg, reps) {
  if (!prev.length) return false;
  const maxKg = Math.max(...prev.map((x) => x.kg));
  if (kg > maxKg) return true;
  const conMas = prev.filter((x) => x.kg >= kg);
  return conMas.length ? reps > Math.max(...conMas.map((x) => x.reps)) : false;
}
// vuelve a marcar todos los récords del historial con la regla de arriba
function recalcularRecords() {
  const visto = new Map();
  // cada serie se compara con lo que hiciste en DÍAS ANTERIORES (el primer día de un ejercicio nunca es récord)
  for (const r of [...D.regs].sort((a, b) => a.fecha.localeCompare(b.fecha))) {
    const prev = (visto.get(r.ej) || []).filter((y) => y.fecha < r.fecha);
    // el mismo día no se repite récord con los mismos kilos y las mismas reps
    const hoyYa = new Set((visto.get(r.ej) || []).filter((y) => y.fecha === r.fecha).map((y) => y.kg + 'x' + y.reps));
    for (const x of r.series) {
      const k = x.kg + 'x' + x.reps;
      if (!x.drop && !esCal(x) && !hoyYa.has(k) && esRecord(prev, x.kg, x.reps)) x.pr = true;
      else delete x.pr;
      if (!esCal(x)) hoyYa.add(k);
    }
    visto.set(r.ej, [...(visto.get(r.ej) || []), ...normales(r).map((x) => ({ kg: x.kg, reps: x.reps, fecha: r.fecha }))]);
  }
  for (const ss of D.sesiones) {
    const rs = D.regs.filter((r) => r.fecha === ss.fecha);
    ss.prs = [...new Set(rs.filter((r) => r.series.some((x) => x.pr)).map((r) => r.nombre))];
  }
}
// Mejor marca de un ejercicio (sin contar la serie i de hoy, para detectar récords)
function mejor(ej, excluir) {
  let m = { e1: 0, kg: 0, reps: 0, fecha: null };
  for (const r of regsDe(ej))
    r.series.forEach((s, i) => {
      if (s.drop || (excluir && r === excluir.reg && i === excluir.i)) return;
      const v = s.kg > 0 ? e1rm(s.kg, s.reps) + s.reps * 1e-5 : s.reps * 1e-3;
      if (v > m.e1) m = { e1: v, kg: s.kg, reps: s.reps, fecha: r.fecha };
    });
  return m;
}
const volumen = (rs) => rs.reduce((a, r) => a + efectivas(r).reduce((b, s) => b + s.kg * s.reps, 0), 0);
