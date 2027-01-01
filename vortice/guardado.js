/* ================= GUARDADO =================
   Todo vive en este móvil (localStorage). Reglas:
   1. si lo guardado no se puede leer, no se pisa: se aparta en ROTA y se recupera la copia del día
   2. la primera vez que se abre cada día se guarda una copia de cómo estaba todo
   3. antes de poner una copia de fuera se guarda lo que había, para poder deshacerlo */
'use strict';
const CLAVE = 'serie.prueba.vortice'; // no cambiar: es donde están los entrenos en los móviles
const COPIA = `${CLAVE}.copia`,
  COPIA_DIA = `${CLAVE}.copiaDia`,
  ANTES = `${CLAVE}.antes`,
  ROTA = `${CLAVE}.rota`;
const RAIZ = '../'; // carpeta de los enlaces con datos
const CASA = new URL('./', location.href).href; // vortice/ o desierto/, según por dónde se haya entrado

const nuevo = () => ({
  v: 1,
  rutina: JSON.parse(JSON.stringify(RUTINA_VACIA)),
  regs: [],
  sesiones: [],
  activa: null,
  peso: [],
  hoyDia: null,
  saltados: {},
  porEj: {},
  aj: { descanso: 180, inc: 2.5, barra: 20, rir: false },
});
const lee = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const escribe = (k, v) => {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch {
    return false;
  }
};
const borra = (k) => {
  try {
    localStorage.removeItem(k);
  } catch {}
};
const esCopia = (o) => !!o && typeof o === 'object' && !!o.rutina && Array.isArray(o.rutina.dias) && Array.isArray(o.regs);
const abre = (txt) => {
  try {
    const o = JSON.parse(txt);
    return esCopia(o) ? o : null;
  } catch {
    return null;
  }
};

/* pone al día datos de versiones anteriores. Vale para lo guardado y para una copia de fuera; repetirlo no cambia nada */
function ponAlDia(o) {
  const d = { ...nuevo(), ...o, aj: { ...nuevo().aj, ...(o.aj || {}) } };
  // 25-dic: una sesión de tríceps con una sola polea que se comparaba con las de dos y falseaba el progreso
  d.regs = d.regs.filter(
    (r) =>
      !(r.ej === 'extensiones_triceps' && r.fecha === '2026-11-09' && r.series.map((s) => s.kg + 'x' + s.reps).join() === '10x15,12.5x14'),
  );
  // descanso por defecto: 3 min (a quien tenía el 1:30 de antes sin haberlo tocado, se le pasa a 3 min)
  if (!d.aj.descansoElegido) d.aj.descanso = 180;
  return d;
}

/* la app antigua guardaba en otro sitio: la primera vez se parte de una copia, sin tocar aquella */
if (!lee(CLAVE)) {
  const otra = lee('serie.v2prueba') || lee('serie.v1');
  if (otra) escribe(CLAVE, otra);
}

let avisoGuardado = ''; // lo enseña arranque.js
function cargaDatos() {
  const crudo = lee(CLAVE);
  if (!crudo) return nuevo();
  const o = abre(crudo);
  if (o) return o;
  escribe(ROTA, crudo);
  const c = abre(lee(COPIA));
  if (!c) {
    avisoGuardado = 'No se han podido leer tus datos. Recupera una copia en Ajustes';
    return nuevo();
  }
  avisoGuardado = `Lo guardado estaba dañado. Se ha recuperado la copia del ${(lee(COPIA_DIA) || '').split('-').reverse().slice(0, 2).join('/')}`;
  return c;
}
let D = ponAlDia(cargaDatos());
// quien abrió la app cuando aún traía la rutina de fábrica y no apuntó nada, empieza vacío
if (
  !D.regs.length &&
  !D.rutinaCargada &&
  !D.cargado &&
  !D.plantilla &&
  (D.rutina.dias.some((d) => d.id === 'A1') || D.rutina.dias.map((d) => d.id).join() === RUTINA_BASE.dias.map((d) => d.id).join())
) {
  D.rutina = JSON.parse(JSON.stringify(RUTINA_VACIA));
  D.etapasV = 0;
}

/* si no cabe, se sacrifican las copias de dentro: lo primero son los entrenos de ahora */
const guardar = () => {
  const txt = JSON.stringify(D);
  if (escribe(CLAVE, txt)) return true;
  [ROTA, ANTES, COPIA, COPIA_DIA].forEach(borra);
  if (escribe(CLAVE, txt)) return true;
  toast('No se ha podido guardar: el móvil no tiene sitio');
  return false;
};
/* una al día. Si de golpe hay menos de la mitad de lo que había, no se pisa la copia buena */
function copiaDelDia() {
  if (!D.regs.length || lee(COPIA_DIA) === hoy()) return;
  const c = abre(lee(COPIA));
  if (c && D.regs.length < c.regs.length / 2) return;
  if (escribe(COPIA, JSON.stringify(D))) escribe(COPIA_DIA, hoy());
}
/* cambia todo lo de la app por lo de una copia */
function ponCopia(o) {
  if (D.regs.length) escribe(ANTES, JSON.stringify(D));
  else borra(ANTES);
  D = ponAlDia(o);
  if (!o.logros) revisarLogros(true);
  revisarRango(true);
  if (guardar()) {
    borra(COPIA_DIA);
    borra(COPIA);
    copiaDelDia();
  }
}
function deshazCopia() {
  const o = abre(lee(ANTES));
  if (!o) return false;
  D = ponAlDia(o);
  guardar();
  borra(ANTES);
  return true;
}
const olvidaCopias = () => [COPIA, COPIA_DIA, ANTES, ROTA].forEach(borra);
