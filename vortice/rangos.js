/* ================= RANGOS DE FUERZA =================
   Lo que cuenta son los kilos que mueves para lo que pesas y tu sexo, comparado con lo normal en un gimnasio.
   Todo sale de una escala de press banca (máximo a una repetición de un hombre de 75 kg) y, para cada ejercicio, de
   cuánto se mueve en él por cada kilo de banca. Es ORIENTATIVO: lo hemos ajustado nosotros a partir de referencias
   públicas, no es una tabla oficial. Las máquinas cambian de un gimnasio a otro: pesan la mitad en la nota y no pasan de Titanio. */
'use strict';
const BANCA75 = [40, 55, 75, 95, 115, 140]; // kilos para Bronce, Hierro, Acero, Titanio, Meteorito y Sol
const NIVEL = ['Empezando', 'Principiante', 'Medio-bajo', 'Medio', 'Fuerte', 'Muy fuerte', 'Élite'];
const PORBANCA = {}; `Press banca 1|Press banca con mancuernas .45|Press inclinado con barra .83|Press inclinado con mancuernas .4|Press declinado 1.03|Press pecho en máquina 1.08|Press inclinado en máquina .95|Press banca en multipower 1.05|Press inclinado en multipower .9|Pec deck 1.08|Aperturas con mancuernas .27|Aperturas inclinadas .25|Cruce de poleas .34|Cruce de poleas bajo a alto .28|Cruce de poleas alto a bajo .36|Pullover con mancuerna .42
Jalón al pecho .92|Jalón agarre neutro .95|Jalón agarre estrecho .95|Jalón en máquina 1.05|Jalón a una mano .5|Remo con barra .85|Remo con mancuerna .46|Remo bajo .95|Remo gironda agarre amplio .88|Remo en máquina 1|Remo en T .75|Remo con apoyo en pecho .38|Pullover en polea .52|Encogimientos con barra 1.35|Encogimientos con mancuernas .5|Buenos días .8
Press militar .64|Press militar con mancuernas .33|Press militar en máquina .82|Press militar en multipower .7|Press Arnold .28|Elevaciones laterales .17|Elevaciones laterales en polea .15|Elevaciones laterales en máquina .62|Elevaciones frontales .18|Pájaros con mancuernas .17|Hombro posterior .78|Hombro posterior en polea .2|Face pull .55|Remo al mentón .58
Curl de bíceps .26|Curl con barra .5|Curl con barra Z .48|Curl martillo .28|Curl martillo en polea .5|Curl bíceps inclinado con mancuernas .24|Curl concentrado .24|Curl predicador .44|Curl predicador en máquina .58|Curl bíceps en máquina .65|Curl bíceps en polea .55|Curl bayesian .24|Curl araña .22|Curl inverso .36|Curl de muñeca .42|Paseo del granjero .6
Extensión de tríceps en polea .62|Extensión de tríceps con cuerda .5|Extensión por encima de la cabeza en polea .48|Extensión por encima de la cabeza con mancuerna .36|Extensión de tríceps en máquina .72|Press francés .45|Press francés con mancuernas .19|Press cerrado .88|Fondos en máquina 1.12|Patada de tríceps .15
Sentadilla 1.3|Sentadilla frontal 1.05|Sentadilla hack 1.6|Sentadilla en multipower 1.35|Sentadilla goblet .55|Sentadilla búlgara .36|Sentadilla pendular 1.3|Prensa 2.3|Prensa horizontal 1.8|Extensión de cuádriceps 1.15|Femoral sentado .92|Femoral tumbado .72|Femoral de pie .45|Peso muerto 1.55|Peso muerto rumano 1.25|Peso muerto rumano con mancuernas .52|Peso muerto sumo 1.55|Hip thrust 1.65|Hip thrust en máquina 1.7|Patada de glúteo en polea .32|Patada de glúteo en máquina .85|Abductores en máquina 1.1|Aductores en máquina 1.05|Zancadas .33|Zancadas caminando .33|Zancadas inversas .33|Subida al cajón .3|Gemelos de pie 1.6|Gemelos sentado 1.05|Gemelos en prensa 2.1|Tibial .4
Abdominales en máquina .8|Abdominales en polea .8|Oblicuos en polea .38|Press Pallof .32`.split(/[|\n]/).forEach((x) => { const k = x.lastIndexOf(' '); PORBANCA[x.slice(0, k)] = +x.slice(k + 1); });
// si el ejercicio no está en la lista, por músculo y por aparato (b barra, m mancuerna, q máquina, p polea)
const PORGRUPO = { pecho: { b: .95, m: .4, q: 1.08, p: .34 }, espalda: { b: .85, m: .46, q: 1, p: .9 }, hombro: { b: .62, m: .22, q: .75, p: .3 }, biceps: { b: .48, m: .25, q: .62, p: .52 }, triceps: { b: .5, m: .22, q: .85, p: .55 }, pierna: { b: 1.3, m: .42, q: 1.15, p: .32 }, core: { b: .5, m: .32, q: .8, p: .78 } };
const BAREMO_REPS = { 'Dominadas': [1, 4, 8, 12, 17, 23, .5], 'Dominadas supinas': [1, 5, 9, 13, 18, 24, .5], 'Dominadas agarre neutro': [1, 5, 9, 13, 18, 24, .5], 'Fondos en paralelas': [2, 7, 13, 20, 28, 38, .5], 'Fondos en paralelas para pecho': [2, 7, 13, 20, 28, 38, .5], 'Flexiones': [6, 15, 26, 38, 52, 70, .55] };

const _limpio = (n) => sinTilde(n).replace(/\(.*?\)|con lastre|lastrad[oa]s?/g, ' ').trim(); // «Fondos con lastre» se mide como fondos
const equipoDe = (id, nombre) => { const p = (D.equipo || {})[id]; if (p) return p; const n = sinTilde(nombre); if (/maquina|multipower|smith|placas|disco|hack|convergente|divergente/.test(n)) return 'q'; if (/polea|cable|cuerda/.test(n)) return 'p'; if (/mancuerna/.test(n)) return 'm'; if (/barra/.test(n)) return 'b'; const x = fichaEj(_limpio(nombre)); return x ? x.eq : 'q'; };
const pesoCorporal = () => { const p = [...(D.peso || [])].sort((a, b) => a.fecha.localeCompare(b.fecha)); return p.length ? p[p.length - 1].kg : null; };
/* posición continua en la escala: 0 = principio de Barro, 1 = Bronce… 6 = Sol */
function _nota(v, c) { if (v < c[0]) return Math.max(0, v / c[0]); for (let i = 1; i < 6; i++) if (v < c[i]) return i + (v - c[i - 1]) / (c[i] - c[i - 1]); return Math.min(6.99, 6 + (v - c[5]) / (c[5] * .3)); }

const faltanDatos = () => !pesoCorporal() || !D.sexo;
/* lo que hay que levantar en un ejercicio para cada rango, con tu peso y tu sexo */
function cortesEj(id, nombre) {
  const n = sinTilde(nombre), fi = fichaEj(_limpio(nombre)), eq = equipoDe(id, nombre), g = grupoDe(id, nombre), pc = pesoCorporal() || 75; if (/asistid|kg anadid/.test(n)) return null;
  const mujer = D.sexo === 'm' ? 1 : D.sexo === 'n' ? .5 : 0;
  if (fi && fi.eq === 'c') { const b = BAREMO_REPS[fi.n]; return b ? { reps: true, c: b.slice(0, 6).map((x) => x * (1 - mujer * (1 - b[6]))), pc } : null; }
  let k = fi && fi.eq === eq && PORBANCA[fi.n], aprox = !k; if (aprox) k = (PORGRUPO[g] || {})[eq]; if (!k) return null;
  if (aprox && /unilateral|una mano|una pierna/.test(n) && eq !== 'm') k *= .55; if (eq === 'q' || eq === 'p') k *= 1.13; // en máquina se mueve más de lo que parece: se pide algo más
  // los que pesan poco mueven más por kilo: la fuerza crece con el peso elevado a 2/3
  const q = k * Math.pow(pc / 75, .67) * (1 - mujer * (g === 'pierna' ? .28 : g === 'core' ? .32 : .4)); return { c: BANCA75.map((x) => x * q), aprox, lado: /por lado/.test(n) ? 2 : 1, maq: eq === 'q' || eq === 'p', pc };
}
const _valor = (B, s, tope) => B.reps ? (s.kg > 0 ? 30 * ((B.pc + s.kg) * (1 + Math.min(s.reps, 10) / 30) / B.pc - 1) : s.reps) : s.kg > 0 ? epley(s.kg * B.lado, Math.min(s.reps, tope)) : 0;
function rangoEj(id) {
  if (faltanDatos()) return null; const rs = regsDe(id); if (!rs.length) return null; const nombre = rs[rs.length - 1].nombre, B = cortesEj(id, nombre); if (!B) return null; const g = grupoDe(id, nombre), tope = g === 'core' ? 20 : 12, maxN = B.maq || B.aprox ? 4.99 : 6.99;
  let v = 0, sr = null, v0 = 0; const f0 = [...new Set(rs.map((r) => r.fecha))].sort().slice(0, 2); for (const r of rs) for (const s of r.series) { const x = _valor(B, s, tope); if (x > v) { v = x; sr = s; } if (x > v0 && r.fecha === f0[0]) v0 = x; } if (!v) return null;
  // nadie mueve eso con una sola mancuerna: es la suma de las dos, así que cuenta la mitad
  const doble = equipoDe(id, nombre) === 'm' && v > B.c[5]; if (doble) { v /= 2; v0 /= 2; }
  const nota = Math.min(_nota(v, B.c), maxN), i = Math.floor(nota);
  return { id, nombre, g, doble, nota, i, v, nota0: Math.min(_nota(v0, B.c), maxN), v0, dias: new Set(rs.map((r) => r.fecha)).size, ult: rs[rs.length - 1].fecha, serie: sr, c: B.c, reps: !!B.reps, maq: !!B.maq, peso: B.aprox ? .35 : B.maq ? .5 : 1, normal: B.c[2], falta: i >= 6 || ((B.maq || B.aprox) && i === 4) ? '' : B.reps ? `${Math.max(1, Math.ceil(B.c[i] - v))} reps más` : `${f(Math.max(.5, B.c[i] - v), 1)} kg más de máximo` };
}
/* un músculo es la media de tus tres mejores ejercicios (las máquinas pesan la mitad); el general, la de los seis músculos grandes */
function rangos() {
  const ids = [...new Set(D.regs.filter((r) => r.series.length).map((r) => r.ej))], ejs = ids.map(rangoEj).filter(Boolean), mus = {};
  for (const g of MUS_ORDEN) { const l = ejs.filter((e) => e.g === g).sort((a, b) => b.nota - a.nota); if (!l.length) { mus[g] = null; continue; } const top = l.slice(0, 3), nota = top.reduce((a, e) => a + e.nota * e.peso, 0) / top.reduce((a, e) => a + e.peso, 0); mus[g] = { nota, i: Math.floor(nota), top, ejs: l }; }
  const gr = MUS_ORDEN.filter((g) => g !== 'core'), nota = gr.reduce((a, g) => a + (mus[g] ? mus[g].nota : 0), 0) / gr.length;
  return { nota, i: Math.floor(nota), mus, ejs, hay: ejs.length > 0 };
}
const colorRango = (R) => (g) => R.mus[g] ? RANGOS[R.mus[g].i].ac : ''; // colores leídos de --rango-1..7
