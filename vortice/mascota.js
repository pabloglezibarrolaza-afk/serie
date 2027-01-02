/* ================= LA ESCULTURA =================
   Siete niveles. El nivel dice lo fuerte que estás para lo que pesas (rangos.js); la constancia va aparte, en los logros.
   Las imágenes son las del paquete, tal cual. crearMascota() mantiene la interfaz de siempre: montar, forma, golpe, salta… */
'use strict';
const NIVELES_M = RANGOS.map((r) => r.n);
const ARCHIVOS_M = ['01-principiante', '02-basico', '03-intermedio', '04-normal', '05-avanzado', '06-elite', '07-extremo'];

/* días entrenados, semanas con el objetivo cumplido y récords. No dan nivel */
function recuento(D) {
  const obj = (D.rutina && D.rutina.objetivo) || 4,
    fechas = [...new Set(D.regs.filter((r) => r.series.some((s) => s.tipo !== 'c')).map((r) => r.fecha))],
    porSem = new Map();
  for (const f of fechas) porSem.set(lunes(f), (porSem.get(lunes(f)) || 0) + 1);
  return {
    entrenos: fechas.length,
    semanas: [...porSem.values()].filter((n) => n >= obj).length,
    records: D.regs.reduce((a, r) => a + r.series.filter((s) => s.pr).length, 0),
  };
}
/* tu nivel, de 1 a 7. «sin» = qué falta para saberlo; «faltan» = músculos grandes que aún no has apuntado (mientras, es provisional) */
/* ¿ya se sabe lo que levanta? Cuando ha hecho una vez cada día de su rutina. También vale quien trae historial de fuera
   o cambió de rutina: con todos los músculos apuntados o con seis entrenos. Una vez dicho, no se vuelve atrás (D.rankeado) */
function calibrado() {
  const ds = ((D.rutina && D.rutina.dias) || []).filter((d) => d.ejercicios.length),
    total = ds.length,
    rs = D.regs.filter(hayEf),
    hechos = ds.filter((d) => rs.some((r) => r.dia === d.id)).length,
    n = new Set(rs.map((r) => r.fecha)).size;
  return { total, hechos, listo: !!D.rankeado || (total > 0 && hechos === total) || n >= Math.max(6, total) || (n >= Math.max(3, total) && !rangos().faltan.length) };
}
function nivelFuerza() {
  if (faltanDatos()) return { e: 1, nota: 0, sin: 'datos', faltan: [] };
  const C = calibrado(),
    R = C.listo && rangos();
  if (!R || !R.hay) return { e: 1, nota: 0, sin: 'rutina', hechos: C.hechos, total: C.total, faltan: [], mus: {} };
  return { e: Math.min(7, R.i + 1), nota: R.nota, sin: '', faltan: R.faltan, mus: R.mus, ejs: R.ejs };
}
/* el que se enseña. Con todos los músculos apuntados ya no baja: descansar o probar un ejercicio flojo no quita nivel */
function mascEtapa(N = nivelFuerza()) {
  return N.sin || N.faltan.length ? N.e : Math.min(7, Math.max(N.e, D.nivelFijo || 1));
}
const nombreNivel = () => (nivelFuerza().sin ? 'Sin nivel' : NIVELES_M[mascEtapa() - 1]);
/* avance hacia el siguiente nivel, de 0 a 1 */
function avanceNivel(N = nivelFuerza()) {
  const e = mascEtapa(N);
  return N.sin ? (N.total ? N.hechos / N.total : 0) : e >= 7 ? 1 : Math.max(0, Math.min(1, N.nota - (e - 1)));
}
const _ylista = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
/* «corto»: sin el porcentaje, para cuando ya se ve al lado */
function textoFalta(corto = false) {
  const N = nivelFuerza(),
    e = mascEtapa(N);
  if (N.sin === 'datos') return 'Pon tu peso y tu sexo para ver tu nivel.';
  if (N.sin) return N.total ? `Completa tu rutina una vez y sale tu nivel. Llevas ${N.hechos} de ${plur(N.total, 'día')}.` : 'Tu nivel sale al completar tu rutina una vez.';
  if (N.faltan.length) return `Provisional: falta apuntar ${_ylista(N.faltan.map((g) => nombreGrupo(g).toLowerCase()))}.`;
  if (e >= 7) return 'Has llegado al último nivel.';
  const flojo = Object.keys(N.mus)
    .filter((g) => g !== 'core' && N.mus[g])
    .sort((a, b) => N.mus[a].nota - N.mus[b].nota)[0];
  return `${corto ? '' : `Llevas un ${Math.round(100 * avanceNivel(N))} % hacia ${NIVELES_M[e]}. `}Donde más puedes ganar: ${nombreGrupo(flojo).toLowerCase()}.`;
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
