/* ================= FUERZA COMPARADA =================
   Cada ejercicio tiene su propia escala, según lo que pesas y tu sexo. Sale de los niveles públicos de Strength Level
   (consultados el 30-dic-2026: millones de marcas de gente que apunta sus entrenos), ajustados con una curva por ejercicio.
   Los cortes son: por encima del 5, 20, 50, 80, 95 y 99 % de esa gente. Normal llega hasta el promedio; Intermedio empieza justo por encima.
   Hasta el 95 son datos de la web; el del 99 sale de alargar la misma curva. Máquinas y pesos libres cuentan igual. */
'use strict';
const PCT_CORTES = [0, 5, 20, 50, 80, 95, 99, 100];
/* por ejercicio: máximo a una rep (o repeticiones, si es con tu peso) para el 5, 20, 50, 80 y 95 %, y cómo cambia con el peso corporal
   (exponente del primer corte y del último). Primero hombre de 75 kg; tras el «;», mujer de 60 kg */
const TABLA_F = {};
`Press banca 51,70,92,117,144,1.24,.78;19,31,47,66,88,1.11,.56|Press banca con mancuernas 17,26,37,51,65,1.23,.68;7,12,19,28,38,1,.49|Press inclinado con barra 45,61,81,103,126,1.34,.85;14,25,39,56,76,1.25,.61|Press inclinado con mancuernas 20,27,37,48,59,1.22,.75;7,12,19,26,35,1.09,.54|Press declinado 52,72,97,125,155,1.35,.84;19,32,50,71,95,1.12,.57|Press pecho en máquina 36,57,85,117,154,1.07,.57;11,21,36,54,75,.67,.3|Press banca en multipower 49,67,89,114,141,1.15,.72;16,28,43,62,83,1.02,.56|Pec deck 39,59,84,113,145,1.15,.65;13,23,37,54,74,1.04,.51|Aperturas con mancuernas 7,14,22,33,45,1.33,.6;4,7,11,17,23,.66,.35|Pullover con mancuerna 13,22,33,47,62,1.26,.65;7,12,18,26,35,.67,.33|Jalón al pecho 44,61,81,104,128,.86,.54;23,33,46,60,76,.58,.35|Jalón agarre estrecho 51,68,88,111,135,.81,.54;27,37,51,66,82,.53,.32|Remo con barra 44,61,83,107,134,1.27,.76;18,29,43,59,78,.75,.39|Remo con mancuerna 17,27,40,56,73,1.32,.7;9,14,21,29,38,.69,.39|Remo bajo 44,61,83,107,134,1.03,.63;21,32,45,62,79,.72,.43|Remo en máquina 43,67,98,135,176,1.17,.64;21,34,51,72,96,.6,.31|Remo en T 35,53,77,105,136,1.36,.75;15,26,42,62,84,.84,.41|Pullover en polea 18,32,51,74,100,1.11,.55;11,19,30,43,58,.56,.25|Encogimientos con barra 47,78,117,165,217,1.55,.81;17,35,61,95,134,1.34,.57|Encogimientos con mancuernas 15,26,41,60,81,1.33,.64;6,14,24,37,52,.96,.39|Buenos días 26,48,78,115,157,1.65,.77;16,28,45,65,89,.63,.32|Press militar 32,44,59,75,93,1.29,.8;15,22,31,42,54,.95,.52|Press militar con mancuernas 16,23,32,41,52,1.33,.73;7,11,16,22,28,.87,.5|Press militar en máquina 26,46,71,103,138,1.41,.71;8,17,30,47,66,.85,.36|Press Arnold 9,15,23,32,42,1.13,.57;6,8,12,16,21,.76,.33|Elevaciones laterales 5,9,16,24,33,1.18,.5;3,6,9,13,17,.41,.33|Elevaciones laterales en polea 3,8,15,26,38,1.19,.46;2,5,10,17,25,.86,.3|Elevaciones laterales en máquina 23,37,57,80,105,1.42,.73;8,16,26,39,54,.92,.42|Elevaciones frontales 4,9,16,26,37,1.34,.56;3,5,9,14,19,.85,.29|Pájaros con mancuernas 3,8,16,27,41,1.51,.56;3,5,10,15,21,.66,.31|Hombro posterior 27,43,63,87,114,1.24,.66;10,18,29,42,56,.76,.39|Face pull 14,27,44,66,91,1.13,.54;10,19,32,47,65,.89,.39|Remo al mentón 21,36,56,80,106,1.26,.63;11,19,30,42,57,.88,.44|Curl de bíceps 8,13,21,30,41,1.05,.52;4,7,12,18,24,.85,.42|Curl con barra 20,31,44,60,77,1.09,.63;8,14,23,34,47,.96,.46|Curl con barra Z 23,33,44,58,72,1,.59;11,17,25,35,45,.99,.53|Curl martillo 10,15,23,31,41,1.28,.66;5,8,12,17,22,.78,.43|Curl martillo en polea 15,26,42,61,83,.92,.46;9,16,25,36,49,.68,.38|Curl bíceps inclinado con mancuernas 9,13,19,25,32,1.17,.59;5,8,11,15,19,.69,.43|Curl concentrado 8,14,21,29,38,1.01,.56;5,8,12,17,22,.82,.35|Curl predicador 19,29,42,58,76,1.07,.56;8,15,23,34,46,1.04,.55|Curl bíceps en máquina 23,37,55,75,99,1.03,.55;8,16,26,38,52,.68,.35|Curl bíceps en polea 18,31,49,70,94,1.04,.53;7,15,24,37,51,.74,.39|Curl araña 11,20,32,47,64,1.45,.71;7,13,20,29,39,1.2,.58|Curl inverso 14,24,38,54,73,1.4,.69;7,13,21,31,42,.6,.3|Curl de muñeca 6,20,41,71,106,1.51,.51;1,8,22,43,68,2.08,.51|Extensión de tríceps en polea 20,34,53,76,102,1.21,.59;9,17,28,42,59,1,.47|Extensión de tríceps con cuerda 16,28,44,63,85,1.23,.62;8,15,24,35,49,.92,.42|Extensión por encima de la cabeza en polea 13,24,40,60,83,1.48,.68;6,12,20,32,45,.92,.42|Extensión por encima de la cabeza con mancuerna 5,11,20,31,45,1.52,.67;3,7,11,17,24,.79,.41|Extensión de tríceps en máquina 29,47,70,98,129,.9,.49;14,24,39,56,76,.73,.34|Press francés 18,28,41,56,72,1.42,.77;7,12,20,29,40,.85,.43|Press francés con mancuernas 6,11,19,29,41,1.51,.65;3,6,12,18,26,1.07,.45|Press cerrado 50,66,86,109,132,1.35,.87;20,31,46,63,82,1.1,.61|Fondos en máquina 52,77,107,143,181,.95,.55;25,39,58,80,104,.46,.24|Patada de tríceps 4,10,17,27,38,1.36,.58;4,7,10,14,19,.64,.35|Sentadilla 69,94,124,159,196,1.24,.78;32,49,72,99,129,.92,.51|Sentadilla frontal 54,74,98,126,155,1.16,.73;31,44,60,79,99,.69,.43|Sentadilla hack 58,95,144,203,269,1.19,.61;24,50,87,135,190,.84,.37|Sentadilla en multipower 52,78,111,150,193,1.23,.68;22,38,61,88,119,.72,.35|Sentadilla goblet 14,25,40,57,77,.9,.43;10,17,26,37,49,.33,.17|Sentadilla búlgara 12,20,31,45,60,1.28,.63;7,12,20,30,41,.79,.3|Prensa 100,151,216,293,377,1.24,.69;49,87,140,204,277,.98,.47|Prensa horizontal 71,113,167,231,303,1.03,.55;39,68,107,155,209,.67,.32|Extensión de cuádriceps 45,69,99,135,175,.86,.47;22,38,59,86,115,.61,.3|Femoral sentado 36,55,79,108,139,.9,.51;19,31,47,67,88,.63,.3|Femoral tumbado 28,43,63,86,112,1.11,.6;15,24,36,51,67,.82,.4|Peso muerto 82,111,146,186,228,1.14,.72;40,60,86,116,149,.81,.46|Peso muerto rumano 60,85,117,154,194,1.22,.72;31,47,67,90,116,.57,.32|Peso muerto rumano con mancuernas 17,28,41,58,76,1.23,.63;10,17,27,39,52,.56,.28|Peso muerto sumo 95,127,165,208,253,1.05,.67;47,68,93,122,154,.5,.29|Hip thrust 50,88,139,201,272,1.49,.73;35,63,100,147,199,.63,.3|Patada de glúteo en polea 6,21,47,83,127,1.38,.43;6,14,27,45,65,1.04,.41|Abductores en máquina 36,60,92,130,174,.86,.43;26,45,69,99,132,.47,.25|Aductores en máquina 39,65,99,140,187,.73,.38;22,40,64,94,127,.62,.3|Zancadas 9,17,28,43,59,1.21,.55;6,11,18,28,39,.53,.25|Gemelos de pie 44,82,134,198,271,1.19,.56;21,47,84,133,190,.94,.4|Gemelos sentado 28,53,88,132,181,1.18,.55;14,34,63,102,147,.89,.35|Gemelos en prensa 76,126,192,271,360,1.36,.7;39,75,125,189,261,.95,.43|Abdominales en máquina 27,47,73,106,142,.83,.41;13,25,41,62,86,.63,.29|Abdominales en polea 24,41,65,94,126,.88,.43;15,29,47,70,95,.66,.33|Dominadas 0.5,7,13,21,30,-.2,-.6;0.5,0.5,6,12,20,.04,-.78|Dominadas supinas 1,8,14,21,30,-.18,-.56;0.5,1,7,11,17,-.14,-.57|Dominadas agarre neutro 1,8,14,22,31,-.02,-.51;0.5,2,7,11,17,-.35,-.56|Fondos en paralelas 3,10,20,31,43,.19,-.42;0.5,1,9,19,29,1.39,-.78|Flexiones 6,20,39,62,87,.01,-.54;0.5,7,18,32,47,.04,-.57`
  .split('|')
  .forEach((x) => {
    const k = x.lastIndexOf(' ');
    TABLA_F[x.slice(0, k)] = x
      .slice(k + 1)
      .split(';')
      .map((y) => y.split(',').map(Number));
  });
/* sin tabla propia: se estima desde uno parecido (nombre, factor) */
const PARECIDO = {};
`Press inclinado en máquina=Press pecho en máquina .88|Press inclinado en multipower=Press banca en multipower .86|Aperturas inclinadas=Aperturas con mancuernas .92|Cruce de poleas=Pec deck .31|Cruce de poleas bajo a alto=Pec deck .26|Cruce de poleas alto a bajo=Pec deck .33|Fondos en paralelas para pecho=Fondos en paralelas 1|Jalón agarre neutro=Jalón al pecho 1.03|Jalón en máquina=Jalón al pecho 1.14|Jalón a una mano=Jalón al pecho .54|Remo gironda agarre amplio=Remo bajo .93|Remo gironda agarre cerrado=Remo bajo 1|Remo con barra agarre supino=Remo con barra 1|Remo en multipower=Remo con barra 1|Remo alto en máquina=Remo en máquina 1|Remo a una mano en polea=Remo bajo .55|Jalón agarre supino=Jalón al pecho 1|Hip thrust en multipower=Hip thrust 1|Peso muerto en multipower=Peso muerto 1|Gemelos en multipower=Gemelos de pie 1|Remo con apoyo en pecho=Remo con mancuerna .83|Press militar en multipower=Press militar 1.09|Hombro posterior en polea=Elevaciones laterales en polea 1.1|Curl predicador en máquina=Curl bíceps en máquina .89|Curl bayesian=Curl bíceps en polea .44|Paseo del granjero=Encogimientos con mancuernas 1.1|Sentadilla pendular=Sentadilla hack .81|Femoral de pie=Femoral tumbado .6|Hip thrust en máquina=Hip thrust 1|Patada de glúteo en máquina=Patada de glúteo en polea 1.5|Zancadas caminando=Zancadas 1|Zancadas inversas=Zancadas 1|Subida al cajón=Zancadas .91|Tibial=Gemelos sentado .35|Oblicuos en polea=Abdominales en polea .48|Press Pallof=Abdominales en polea .4`
  .split('|')
  .forEach((x) => {
    const [a, b] = x.split('='),
      k = b.lastIndexOf(' ');
    PARECIDO[a] = [b.slice(0, k), +b.slice(k + 1)];
  });
/* si el ejercicio no está en la lista: por músculo y aparato (b barra, m mancuerna, q máquina, p polea) */
const PORGRUPO = {
  pecho: { b: ['Press banca', 0.95], m: ['Press banca con mancuernas', 0.9], q: ['Press pecho en máquina', 1], p: ['Pec deck', 0.31] },
  espalda: { b: ['Remo con barra', 1], m: ['Remo con mancuerna', 1], q: ['Remo en máquina', 1], p: ['Jalón al pecho', 0.97] },
  hombro: {
    b: ['Press militar', 0.97],
    m: ['Press militar con mancuernas', 0.67],
    q: ['Press militar en máquina', 0.9],
    p: ['Elevaciones laterales en polea', 2],
  },
  biceps: { b: ['Curl con barra', 0.96], m: ['Curl de bíceps', 1], q: ['Curl bíceps en máquina', 0.95], p: ['Curl bíceps en polea', 0.95] },
  triceps: {
    b: ['Press francés', 1.1],
    m: ['Press francés con mancuernas', 1.15],
    q: ['Extensión de tríceps en máquina', 1.1],
    p: ['Extensión de tríceps en polea', 0.9],
  },
  pierna: { b: ['Sentadilla', 1], m: ['Sentadilla búlgara', 1.15], q: ['Extensión de cuádriceps', 1], p: ['Patada de glúteo en polea', 1] },
  core: {
    b: ['Abdominales en máquina', 0.6],
    m: ['Abdominales en máquina', 0.4],
    q: ['Abdominales en máquina', 1],
    p: ['Abdominales en polea', 0.97],
  },
};
function _cortesT(n, pc, sexo) {
  // los seis cortes de un ejercicio con tabla
  const de = (t, ref) => t.slice(0, 5).map((v, i) => v * Math.pow(pc / ref, t[5] + ((t[6] - t[5]) * i) / 4)),
    [h, m] = TABLA_F[n];
  const H = de(h, 75),
    M = de(m, 60),
    v = sexo === 'm' ? M : sexo === 'n' ? H.map((x, i) => Math.sqrt(x * M[i])) : H;
  for (let i = 3; i >= 0; i--) v[i] = Math.min(v[i], v[i + 1] * 0.92); // en orden siempre
  return [...v.slice(0, 5), v[4] * Math.pow(v[4] / v[3], 0.85)]; // del 80 al 95 hay 0,80 desviaciones; del 95 al 99, 0,68
}

const _limpio = (n) =>
  sinTilde(n)
    .replace(/\(.*?\)|con lastre|lastrad[oa]s?/g, ' ')
    .trim(); // «Fondos con lastre» se mide como fondos
/* qué ejercicio de la lista es: el que se haya dicho (D.ficha) o, si no, el que se parezca al nombre. '' = es propio y no se compara con nadie */
const fichaDe = (id, nombre) => {
  const k = (D.ficha || {})[id];
  return k === '' ? null : (k && LISTA_EJ.find((e) => e.n === k)) || fichaEj(_limpio(nombre));
};
/* sin ficha: solo se aproxima si el nombre lleva una palabra propia de algún ejercicio de ese músculo («press», «remo»); «culete» no dice nada */
const _VAGAS = new Set(
  _fichas('máquina polea barra mancuerna mancuernas cable discos sentado tumbado de pie alto bajo agarre unilateral con en a mano'),
);
const suenaA = (nombre, g) =>
  _fichas(_limpio(nombre)).some((w) => w.length > 2 && !_VAGAS.has(w) && LISTA_EJ.some((e) => e.g === g && e.f.includes(w)));
const equipoDe = (id, nombre) => {
  const p = (D.equipo || {})[id];
  if (p) return p;
  const fk = (D.ficha || {})[id] && fichaDe(id, nombre);
  if (fk) return fk.eq;
  const n = sinTilde(nombre);
  if (/maquina|multipower|smith|placas|disco|hack|convergente|divergente/.test(n)) return 'q';
  if (/polea|cable|cuerda/.test(n)) return 'p';
  if (/mancuerna/.test(n)) return 'm';
  if (/barra/.test(n)) return 'b';
  const x = fichaEj(_limpio(nombre));
  return x ? x.eq : 'q';
};
const pesoCorporal = () => {
  const p = [...(D.peso || [])].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return p.length ? p[p.length - 1].kg : null;
};
/* posición continua en la escala: 0 = principio de Principiante, 1 = Básico… 6 = Extremo */
function _nota(v, c) {
  if (v < c[0]) return Math.max(0, v / c[0]);
  for (let i = 1; i < 6; i++) if (v < c[i]) return i + (v - c[i - 1]) / (c[i] - c[i - 1]);
  return Math.min(6.99, 6 + (v - c[5]) / (c[5] * 0.3));
}

const faltanDatos = () => !pesoCorporal() || !D.sexo;
/* lo que hay que levantar en un ejercicio para cada rango, con tu peso y tu sexo */
function cortesEj(id, nombre) {
  const n = sinTilde(nombre),
    fi = fichaDe(id, nombre),
    eq = equipoDe(id, nombre),
    g = grupoDe(id, nombre),
    pc = pesoCorporal() || 75;
  if (/asistid|kg anadid/.test(n) || (D.ficha || {})[id] === '' || (!fi && !suenaA(nombre, g))) return null;
  if (fi && fi.eq === 'c') {
    const t = TABLA_F[fi.n] ? fi.n : (PARECIDO[fi.n] || [])[0];
    return t ? { reps: true, c: _cortesT(t, pc, D.sexo), pc } : null;
  }
  let t = fi && fi.eq === eq && TABLA_F[fi.n] ? [fi.n, 1] : null;
  let aprox = !t;
  if (aprox) t = (fi && fi.eq === eq && PARECIDO[fi.n]) || (PORGRUPO[g] || {})[eq];
  if (!t) return null;
  let k = t[1];
  if (aprox && !(fi && PARECIDO[fi.n]) && /unilateral|una mano|una pierna/.test(n) && eq !== 'm') k *= 0.55;
  // a una mano, pero la tabla es a dos: se compara con algo más de la mitad
  if (fi && /unilateral|una mano|una pierna/.test(n) && !/unilateral|una mano|una pierna/.test(sinTilde(fi.n)) && eq !== 'm') {
    k *= 0.55;
    aprox = true;
  }
  return { c: _cortesT(t[0], pc, D.sexo).map((x) => x * k), aprox, lado: /por lado/.test(n) ? 2 : 1, pc };
}
/* lo que vale una serie: máximo estimado (con el RIR) o, con tu peso, repeticiones; el lastre se pasa a repeticiones */
const _valor = (B, s) =>
  B.reps
    ? s.kg > 0
      ? 30 * (((B.pc + s.kg) * (1 + Math.min(repsFallo(s), 10) / 30)) / B.pc - 1)
      : repsFallo(s)
    : s.kg > 0
      ? e1s(s) * B.lado
      : 0;
/* por encima de cuántos de cada 100 estás, según la nota */
const pctNota = (nota) => {
  const x = Math.max(0, Math.min(6.99, nota)),
    i = Math.floor(x);
  return Math.max(1, Math.min(99, Math.round(PCT_CORTES[i] + (PCT_CORTES[i + 1] - PCT_CORTES[i]) * (x - i))));
};
const frasePct = (e) => `Más que el ${pctNota(e.nota)} % de la gente de tu peso${e.aprox ? ', más o menos' : ''}.`;
function rangoEj(id) {
  if (faltanDatos()) return null;
  const rs = regsDe(id);
  if (!rs.length) return null;
  const nombre = rs[rs.length - 1].nombre,
    B = cortesEj(id, nombre);
  if (!B) return null;
  const g = grupoDe(id, nombre),
    maxN = B.aprox ? 4.99 : 6.99;
  let v = 0,
    sr = null,
    v0 = 0;
  const f0 = [...new Set(rs.map((r) => r.fecha))].sort().slice(0, 2);
  for (const r of rs)
    for (const s of r.series) {
      const x = _valor(B, s);
      if (x > v) {
        v = x;
        sr = s;
      }
      if (x > v0 && r.fecha === f0[0]) v0 = x;
    }
  if (!v) return null;
  // nadie mueve eso con una sola mancuerna: es la suma de las dos, así que cuenta la mitad
  const doble = equipoDe(id, nombre) === 'm' && v > B.c[4];
  if (doble) {
    v /= 2;
    v0 /= 2;
  }
  const nota = Math.min(_nota(v, B.c), maxN),
    i = Math.floor(nota);
  return {
    id,
    nombre,
    g,
    doble,
    nota,
    i,
    v,
    nota0: Math.min(_nota(v0, B.c), maxN),
    v0,
    dias: new Set(rs.map((r) => r.fecha)).size,
    ult: rs[rs.length - 1].fecha,
    serie: sr,
    c: B.c,
    reps: !!B.reps,
    aprox: !!B.aprox,
    peso: B.aprox ? 0.35 : 1,
    normal: B.c[2],
    falta:
      i >= 6 || (B.aprox && i === 4)
        ? ''
        : B.reps
          ? `${Math.max(1, Math.ceil(B.c[i] - v))} reps más`
          : `${f(Math.max(0.5, B.c[i] - v), 1)} kg más de máximo`,
  };
}
/* un músculo es la media de tus tres mejores ejercicios; el general, la de los músculos grandes que hayas apuntado */
function rangos() {
  const ids = [...new Set(D.regs.filter((r) => r.series.length).map((r) => r.ej))],
    ejs = ids.map(rangoEj).filter(Boolean),
    mus = {};
  for (const g of MUS_ORDEN) {
    const fichas = new Set(),
      l = ejs
        .filter((e) => e.g === g)
        .sort((a, b) => b.nota - a.nota)
        .filter((e) => {
          // el mismo ejercicio apuntado con dos nombres cuenta una vez, el mejor
          const k = fichaDe(e.id, e.nombre)?.n || e.id;
          return !fichas.has(k) && fichas.add(k);
        });
    if (!l.length) {
      mus[g] = null;
      continue;
    }
    const top = l.slice(0, 3),
      nota = top.reduce((a, e) => a + e.nota * e.peso, 0) / top.reduce((a, e) => a + e.peso, 0);
    mus[g] = { nota, i: Math.floor(nota), top, ejs: l };
  }
  const gr = MUS_ORDEN.filter((g) => g !== 'core'),
    con = gr.filter((g) => mus[g]),
    nota = con.length ? con.reduce((a, g) => a + mus[g].nota, 0) / con.length : 0;
  return { nota, i: Math.floor(nota), mus, ejs, hay: con.length > 0, faltan: gr.filter((g) => !mus[g]) };
}
/* nivel que tenías con lo de tus primeras dos semanas dentro de un periodo («2026», «2026-12»), para contar cuánto has subido */
function nivelPrimero(p) {
  const todos = D.regs,
    f0 = todos
      .map((r) => r.fecha)
      .filter((x) => x.startsWith(p))
      .sort()[0];
  if (!f0) return 7;
  const d = new Date(f0 + 'T12:00');
  d.setDate(d.getDate() + 14);
  try {
    D.regs = todos.filter((r) => r.fecha < fechaDe(d));
    return nivelFuerza().e;
  } finally {
    D.regs = todos;
  }
}
/* el cuerpo va siempre sobre pieza oscura: usa los tonos claros también en modo claro */
const colorRango = (R) => (g) => (R.mus[g] ? piel().rangos[R.mus[g].i] : '');
