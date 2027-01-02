/* Lista de ejercicios: Nombre | músculo | equipo | también trabaja | otros nombres
   equipo: b barra · m mancuernas · q máquina · p polea · c peso corporal */
'use strict';
const EQUIPO = { b: 'Barra', m: 'Mancuernas', q: 'Máquina', p: 'Polea', c: 'Peso corporal' };
const LISTA_EJ = `Press banca|pecho|b|triceps,hombro|bench press,banco plano
Press banca con mancuernas|pecho|m|triceps,hombro|press plano mancuernas
Press inclinado con barra|pecho|b|hombro,triceps|incline
Press inclinado con mancuernas|pecho|m|hombro,triceps|incline
Press declinado|pecho|b|triceps|
Press pecho en máquina|pecho|q|triceps,hombro|chest press
Press inclinado en máquina|pecho|q|hombro,triceps|
Press banca en multipower|pecho|q|triceps|smith
Press inclinado en multipower|pecho|q|hombro|smith
Pec deck|pecho|q||contractora,mariposa,peck deck
Aperturas con mancuernas|pecho|m||flyes
Aperturas inclinadas|pecho|m||
Cruce de poleas|pecho|p||crossover
Cruce de poleas bajo a alto|pecho|p|hombro|
Cruce de poleas alto a bajo|pecho|p||
Flexiones|pecho|c|triceps,core|push up,lagartijas
Flexiones inclinadas|pecho|c|triceps|
Fondos en paralelas para pecho|pecho|c|triceps|dips
Pullover con mancuerna|pecho|m|espalda|
Dominadas|espalda|c|biceps|pull up
Dominadas supinas|espalda|c|biceps|chin up
Dominadas agarre neutro|espalda|c|biceps|
Dominadas asistidas|espalda|q|biceps|
Jalón al pecho|espalda|p|biceps|lat pulldown,polea alta
Jalón agarre neutro|espalda|p|biceps|
Jalón agarre estrecho|espalda|p|biceps|jalon agarre cerrado,jalon triangulo
Jalón agarre supino|espalda|p|biceps|
Jalón en máquina|espalda|q|biceps|
Jalón a una mano|espalda|p|biceps|
Remo con barra|espalda|b|biceps|pendlay,barbell row
Remo con mancuerna|espalda|m|biceps|serrucho,una mano
Remo bajo|espalda|p|biceps|remo gironda,polea baja,seated row
Remo gironda agarre cerrado|espalda|p|biceps|remo gironda agarre estrecho,gironda triangulo,remo sentado en polea agarre cerrado
Remo con barra agarre supino|espalda|b|biceps|yates,remo supino
Remo en multipower|espalda|q|biceps|smith
Remo alto en máquina|espalda|q|biceps|high row
Remo a una mano en polea|espalda|p|biceps|remo unilateral en polea
Remo gironda agarre amplio|espalda|p|hombro|remo gironda agarre abierto
Remo en máquina|espalda|q|biceps|
Remo en T|espalda|b|biceps|t bar,punta
Remo con apoyo en pecho|espalda|m|biceps|chest supported
Remo invertido|espalda|c|biceps|
Pullover en polea|espalda|p||jalon brazos rectos,pull over
Encogimientos con barra|espalda|b||trapecio,shrugs
Encogimientos con mancuernas|espalda|m||trapecio,shrugs
Hiperextensiones|espalda|c|pierna|lumbares,banco romano
Buenos días|espalda|b|pierna|good morning
Press militar|hombro|b|triceps|overhead press,ohp
Press militar con mancuernas|hombro|m|triceps|press hombro
Press militar en máquina|hombro|q|triceps|shoulder press
Press militar en multipower|hombro|q|triceps|smith
Press Arnold|hombro|m|triceps|
Elevaciones laterales|hombro|m||lateral raise,vuelos
Elevaciones laterales en polea|hombro|p||
Elevaciones laterales en máquina|hombro|q||
Elevaciones frontales|hombro|m||front raise
Pájaros con mancuernas|hombro|m|espalda|deltoide posterior
Hombro posterior|hombro|q|espalda|reverse pec deck,contractora inversa,rear delt
Hombro posterior en polea|hombro|p|espalda|
Face pull|hombro|p|espalda|tiron a la cara
Remo al mentón|hombro|b|espalda|upright row
Curl de bíceps|biceps|m||
Curl con barra|biceps|b||curl biceps barra
Curl con barra Z|biceps|b||curl biceps barra z
Curl martillo|biceps|m||hammer
Curl martillo en polea|biceps|p||cuerda
Curl bíceps inclinado con mancuernas|biceps|m||
Curl concentrado|biceps|m||
Curl predicador|biceps|b||banco scott,larry scott
Curl predicador en máquina|biceps|q||scott
Curl bíceps en máquina|biceps|q||
Curl bíceps en polea|biceps|p||
Curl bayesian|biceps|p||curl en polea por detras
Curl araña|biceps|m||spider
Curl inverso|biceps|b||antebrazo
Curl de muñeca|biceps|b||antebrazo,wrist
Paseo del granjero|biceps|m|core,espalda|farmer walk,agarre
Extensión de tríceps en polea|triceps|p||pushdown,jalon triceps
Extensión de tríceps con cuerda|triceps|p||pushdown cuerda
Extensión por encima de la cabeza en polea|triceps|p||overhead,katana
Extensión por encima de la cabeza con mancuerna|triceps|m||overhead,copa
Extensión de tríceps en máquina|triceps|q||
Press francés|triceps|b||skullcrusher,rompecraneos
Press francés con mancuernas|triceps|m||
Press cerrado|triceps|b|pecho|close grip
Fondos en paralelas|triceps|c|pecho|dips,fondos
Fondos en banco|triceps|c||
Fondos en máquina|triceps|q|pecho|
Fondos asistidos|triceps|q|pecho|
Patada de tríceps|triceps|m||kickback
Sentadilla|pierna|b|core|squat
Sentadilla frontal|pierna|b|core|front squat
Sentadilla hack|pierna|q||jaca,hack squat
Sentadilla en multipower|pierna|q||smith
Sentadilla goblet|pierna|m|core|copa
Sentadilla búlgara|pierna|m||split squat
Sentadilla sin peso|pierna|c||
Sentadilla pendular|pierna|q||pendulum
Prensa|pierna|q||leg press,prensa 45
Prensa horizontal|pierna|q||
Extensión de cuádriceps|pierna|q||leg extension
Femoral sentado|pierna|q||curl femoral,leg curl
Femoral tumbado|pierna|q||curl femoral,leg curl
Femoral de pie|pierna|q||
Curl nórdico|pierna|c||nordic
Peso muerto|pierna|b|espalda|deadlift
Peso muerto rumano|pierna|b|espalda|rdl,peso muerto piernas rigidas
Peso muerto rumano con mancuernas|pierna|m|espalda|rdl
Peso muerto sumo|pierna|b|espalda|
Peso muerto en multipower|pierna|q|espalda|smith
Hip thrust|pierna|b||empuje de cadera,puente gluteo
Hip thrust en máquina|pierna|q||
Hip thrust en multipower|pierna|q||smith
Puente de glúteo|pierna|c||
Patada de glúteo en polea|pierna|p||kickback
Patada de glúteo en máquina|pierna|q||
Abductores en máquina|pierna|q||abductores,abrir piernas,abduccion,maquina de abrir
Aductores en máquina|pierna|q||aductores,cerrar piernas,aduccion,maquina de cerrar
Zancadas|pierna|m||lunges
Zancadas caminando|pierna|m||walking lunges
Zancadas inversas|pierna|m||
Subida al cajón|pierna|m||step up
Gemelos de pie|pierna|q||calf raise,pantorrilla
Gemelos en multipower|pierna|q||smith,pantorrilla
Gemelos sentado|pierna|q||soleo,pantorrilla
Gemelos en prensa|pierna|q||pantorrilla
Tibial|pierna|q||
Abdominales|core|c||crunch
Abdominales en máquina|core|q||
Abdominales en polea|core|p||crunch polea
Elevación de piernas colgado|core|c||
Elevación de piernas tumbado|core|c||
Plancha|core|c||plank
Plancha lateral|core|c||
Rueda abdominal|core|c||ab wheel
Giro ruso|core|c||russian twist
Oblicuos en polea|core|p||lenador,woodchopper
Press Pallof|core|p||antirrotacion
Dead bug|core|c||bicho muerto
Mountain climbers|core|c||escaladores`
  .split('\n')
  .map((l) => {
    const [n, g, eq, sec, alt] = l.split('|');
    return { n, g, eq, sec: sec ? sec.split(',') : [], alt: alt || '' };
  });

const _norm = (t) =>
  String(t)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const _VACIAS = new Set(['de', 'en', 'con', 'la', 'el', 'al', 'los', 'las', 'a', 'por', 'para', 'del', 'una', 'un', 'y']);
const _raiz = (w) => w.replace(/(es|s)$/, '');
const _fichas = (t) =>
  _norm(t)
    .split(' ')
    .filter((w) => w && !_VACIAS.has(w))
    .map(_raiz);
LISTA_EJ.forEach((e) => {
  e.k = _norm(e.n);
  e.f = _fichas(e.n);
  e.fa = _fichas(e.n + ' ' + e.alt.replace(/,/g, ' ') + ' ' + EQUIPO[e.eq]);
});
const _dist = (a, b) => {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1 || a.length < 5) return 9;
  let i = 0,
    j = 0,
    d = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++d > 1) return 9;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return d + (a.length - i) + (b.length - j);
};
/* cuánto se parece lo escrito a un ejercicio: cada palabra tiene que aparecer (aunque esté a medias o con una errata) */
function parecido(q, e) {
  let s = 0;
  for (const w of q) {
    let m = 0;
    for (const x of e.fa) {
      if (x === w) {
        m = 3;
        break;
      }
      if (x.startsWith(w)) m = Math.max(m, 2.2);
      else if (_dist(w, x) <= 1) m = Math.max(m, 1.6);
    }
    if (!m) return 0;
    s += m;
  }
  const enNombre = q.filter((w) => e.f.some((x) => x.startsWith(w))).length;
  return s / q.length + enNombre / q.length - e.f.length * 0.04;
}
/* al crear uno: los de la lista que podrían ser el mismo con otro nombre */
const JERGA = [
  [/\bcul[eoi]|glute/, ['Abductores en máquina', 'Hip thrust', 'Patada de glúteo en máquina', 'Hip thrust en máquina']],
  [/bola|martillo/, ['Curl martillo']],
  [/pajarit|pajaro/, ['Hombro posterior', 'Pájaros']],
  [/cuadri/, ['Extensión de cuádriceps', 'Prensa']],
  [/isquio|femoral/, ['Femoral sentado', 'Femoral tumbado', 'Peso muerto rumano']],
];
function candidatosEj(nombre) {
  const n = sinTilde(nombre),
    q = _fichas(nombre).filter((w) => !['maquina', 'polea', 'barra', 'mancuerna', 'con', 'en', 'de'].includes(w)),
    j = JERGA.filter((x) => x[0].test(n)).flatMap((x) => x[1]),
    sale = (w, e) => e.fa.some((x) => x === w || (w.length > 3 && (x.startsWith(w) || _dist(w, x) <= 1))),
    raras = q.map((w) => [w, 1 / Math.sqrt(LISTA_EJ.filter((e) => sale(w, e)).length || 1)]),
    tot = raras.reduce((a, x) => a + x[1], 0) || 1, // «bayesian» pesa más que «press»
    pts = (e) => raras.reduce((a, [w, k]) => a + (sale(w, e) ? k : 0), 0) / tot + (j.includes(e.n) ? 1 - j.indexOf(e.n) * 0.01 : 0);
  return LISTA_EJ.map((e) => [pts(e) - (pts(e) ? e.f.length * 0.02 : 0), e])
    .filter((x) => x[0] > 0.12)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 5)
    .map((x) => x[1]);
}
function buscarLista(txt, grupo) {
  const q = _fichas(txt);
  return LISTA_EJ.filter((e) => !grupo || e.g === grupo)
    .map((e) => [q.length ? parecido(q, e) : 1, e])
    .filter((x) => x[0] > 0)
    .sort((a, b) => b[0] - a[0])
    .map((x) => x[1]);
}
/* ficha de un ejercicio por su nombre (o por uno de sus otros nombres): exacta o la que comparte casi todas las palabras */
const _fichaCache = {};
LISTA_EJ.forEach((e) => {
  e.formas = [e.n, ...e.alt.split(',').filter(Boolean)].map(_fichas);
});
function fichaEj(nombre) {
  const k = _norm(nombre);
  if (k in _fichaCache) return _fichaCache[k];
  let r = LISTA_EJ.find((e) => e.k === k) || null;
  if (!r) {
    const q = _fichas(nombre);
    let b = 0;
    for (const e of LISTA_EJ)
      for (const fm of e.formas) {
        const c = fm.reduce((a, x) => a + (q.includes(x) ? 1 : q.some((w) => _dist(w, x) <= 1) ? 0.95 : 0), 0), // «aductor» no es «abductor»: la palabra exacta manda
          p = c / Math.max(fm.length, q.length);
        if (p > b) {
          b = p;
          r = e;
        }
      }
    if (b < 0.6) r = null;
  }
  return (_fichaCache[k] = r);
}
