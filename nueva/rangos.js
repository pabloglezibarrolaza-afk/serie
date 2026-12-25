/* ================= RANGOS DE FUERZA =================
   Dos maneras de medir, y siempre se dice cuál es:
   · 'peso'   barra, mancuernas y peso corporal: tu máximo estimado comparado con lo que pesas (y tu sexo).
   · 'mejora' máquinas y poleas: cuánto has subido tú desde que empezaste, porque cada máquina pesa distinto.
   Los baremos son nuestros y ORIENTATIVOS: no salen de ninguna tabla oficial. */
'use strict';
const CORTES_MEJORA = [10, 25, 45, 70, 100, 150]; // % de subida para Bronce, Hierro, Acero, Titanio, Meteorito y Sol
// veces tu peso corporal (hombre) para cada rango; en mancuernas, lo que pesa UNA. Último número: factor para mujer
const BAREMO = {
  'Press banca': [.5, .75, 1, 1.25, 1.5, 1.8, .6], 'Press inclinado con barra': [.42, .63, .85, 1.06, 1.28, 1.52, .6], 'Press cerrado': [.42, .63, .85, 1.06, 1.28, 1.52, .6],
  'Press banca con mancuernas': [.18, .28, .38, .48, .58, .7, .58], 'Press inclinado con mancuernas': [.15, .24, .33, .42, .51, .62, .58],
  'Sentadilla': [.65, 1, 1.35, 1.7, 2.1, 2.5, .75], 'Sentadilla frontal': [.52, .8, 1.08, 1.36, 1.68, 2, .75],
  'Peso muerto': [.8, 1.2, 1.6, 2, 2.4, 2.8, .75], 'Peso muerto sumo': [.8, 1.2, 1.6, 2, 2.4, 2.8, .75], 'Peso muerto rumano': [.6, .95, 1.3, 1.65, 2, 2.35, .75], 'Hip thrust': [.7, 1.15, 1.6, 2.1, 2.6, 3.1, .85],
  'Press militar': [.3, .45, .6, .78, .95, 1.15, .62], 'Press militar con mancuernas': [.12, .19, .26, .33, .41, .5, .6], 'Elevaciones laterales': [.05, .09, .13, .17, .22, .28, .65],
  'Remo con barra': [.42, .65, .88, 1.1, 1.35, 1.6, .65], 'Remo con mancuerna': [.2, .32, .45, .58, .72, .88, .62],
  'Curl con barra': [.2, .32, .45, .58, .7, .85, .58], 'Curl con barra Z': [.2, .32, .45, .58, .7, .85, .58], 'Curl de bíceps': [.08, .13, .19, .25, .31, .38, .58], 'Curl martillo': [.09, .15, .21, .27, .34, .42, .58], 'Press francés': [.16, .27, .39, .51, .63, .77, .58],
};
const BAREMO_REPS = { 'Dominadas': [1, 4, 8, 12, 17, 23, .5], 'Dominadas supinas': [1, 5, 9, 13, 18, 24, .5], 'Dominadas agarre neutro': [1, 5, 9, 13, 18, 24, .5], 'Fondos en paralelas': [2, 7, 13, 20, 28, 38, .5], 'Fondos en paralelas para pecho': [2, 7, 13, 20, 28, 38, .5], 'Flexiones': [6, 15, 26, 38, 52, 70, .55] };

const _limpio = (n) => sinTilde(n).replace(/\(.*?\)|con lastre|lastrad[oa]s?/g, ' ').trim(); // «Fondos con lastre» se mide como fondos
const equipoDe = (id, nombre) => { const p = (D.equipo || {})[id]; if (p) return p; const n = sinTilde(nombre); if (/maquina|multipower|smith|placas|disco|hack|convergente|divergente/.test(n)) return 'q'; if (/polea|cable|cuerda/.test(n)) return 'p'; if (/mancuerna/.test(n)) return 'm'; if (/barra/.test(n)) return 'b'; const x = fichaEj(_limpio(nombre)); return x ? x.eq : 'q'; };
const pesoCorporal = () => { const p = [...(D.peso || [])].sort((a, b) => a.fecha.localeCompare(b.fecha)); return p.length ? p[p.length - 1].kg : null; };
/* contra ti mismo cuentan hasta 20 repes: pasar de 9 a 15 con el mismo peso es mejorar */
const e1largo = (kg, reps) => epley(kg, Math.min(reps, 20));
/* posición continua en la escala: 0 = principio de Barro, 1 = Bronce… 6 = Sol */
function _nota(v, c) { if (v < c[0]) return Math.max(0, v / c[0]); for (let i = 1; i < 6; i++) if (v < c[i]) return i + (v - c[i - 1]) / (c[i] - c[i - 1]); return Math.min(6.99, 6 + (v - c[5]) / (c[5] * .3)); }

function rangoEj(id) {
  const rs = regsDe(id); if (!rs.length) return null; const nombre = rs[rs.length - 1].nombre, eq = equipoDe(id, nombre), fi = fichaEj(_limpio(nombre)), pc = pesoCorporal(), sx = D.sexo, g = grupoDe(id, nombre); if (/asistid|kg anadid/.test(sinTilde(nombre))) return null;
  const base = { id, nombre, g, eq };
  if (pc && (sx === 'h' || sx === 'm') && fi && fi.eq === eq) {
    const fk = (b) => b.slice(0, 6).map((x) => x * (sx === 'm' ? b[6] : 1));
    if (BAREMO[fi.n]) { const v = Math.max(0, ...rs.flatMap((r) => r.series.filter((s) => s.kg > 0).map((s) => e1rm(s.kg, s.reps)))); if (v > 0) { const c = fk(BAREMO[fi.n]).map((x) => x * pc), nota = _nota(v, c), i = Math.floor(nota); return { ...base, modo: 'peso', nota, i, v, falta: i < 6 ? `${f(Math.max(.5, c[i] - v), 1)} kg más de máximo` : '' }; } }
    if (BAREMO_REPS[fi.n]) { const v = Math.max(0, ...rs.flatMap((r) => r.series.map((s) => s.kg > 0 ? 30 * ((pc + s.kg) * (1 + Math.min(s.reps, 10) / 30) / pc - 1) : s.reps))), c = fk(BAREMO_REPS[fi.n]), nota = _nota(v, c), i = Math.floor(nota); return { ...base, modo: 'peso', nota, i, v, reps: true, falta: i < 6 ? `${Math.max(1, Math.ceil(c[i] - v))} reps más` : '' }; }
  }
  if (/lastr/.test(sinTilde(nombre))) return null; // sin tu peso, el lastre solo daría una subida inflada
  const d = new Map(); for (const r of rs) { const v = Math.max(0, ...r.series.filter((s) => s.kg > 0).map((s) => e1largo(s.kg, s.reps))); if (v) d.set(r.fecha, Math.max(d.get(r.fecha) || 0, v)); }
  const ds = [...d].sort((a, b) => a[0].localeCompare(b[0])).map((x) => x[1]); if (ds.length < 2) return null;
  // el punto de partida es lo mejor de los primeros días: así un arranque de tanteo no infla la subida
  const ini = Math.max(...ds.slice(0, ds.length > 4 ? 3 : ds.length > 2 ? 2 : 1)), v = Math.max(...ds), sube = Math.max(0, (v / ini - 1) * 100), nota = Math.min(_nota(sube, CORTES_MEJORA), ds.length < 6 ? 3.99 : 7), i = Math.floor(nota); // de Titanio para arriba, con 6 días o más
  return { ...base, modo: 'mejora', nota, i, v, sube, falta: i === 3 && ds.length < 6 ? `hazlo ${6 - ds.length} día${ds.length < 5 ? 's' : ''} más` : i < 6 ? `${f(Math.max(.5, ini * (1 + CORTES_MEJORA[i] / 100) - v), 1)} kg más de máximo` : '' };
}
/* un músculo vale la media de tus dos mejores ejercicios; el general, la media de los seis músculos grandes */
function rangos() {
  const ids = [...new Set(D.regs.filter((r) => r.series.length).map((r) => r.ej))], ejs = ids.map(rangoEj).filter(Boolean), mus = {};
  for (const g of MUS_ORDEN) { const l = ejs.filter((e) => e.g === g).sort((a, b) => b.nota - a.nota); if (!l.length) { mus[g] = null; continue; } const top = l.slice(0, 2), nota = top.reduce((a, e) => a + e.nota, 0) / top.length; mus[g] = { nota, i: Math.floor(nota), top, ejs: l }; }
  const gr = MUS_ORDEN.filter((g) => g !== 'core'), nota = gr.reduce((a, g) => a + (mus[g] ? mus[g].nota : 0), 0) / gr.length;
  return { nota, i: Math.floor(nota), mus, ejs, hay: ejs.length > 0 };
}
/* cómo estabas un día concreto, para la máquina del tiempo del perfil */
function rangosEn(fecha) { const todos = D.regs; D.regs = todos.filter((r) => r.fecha <= fecha); try { return rangos(); } finally { D.regs = todos; } }
const volumenDe = (R) => (g) => R.mus[g] ? Math.sqrt(Math.min(1, R.mus[g].nota / 6)) : 0;
const colorRango = (R) => (g) => R.mus[g] ? RANGOS[R.mus[g].i].ac : '#8F99A6';
const MODO_TXT = { peso: 'comparado con tu peso', mejora: 'por lo que has subido' };
