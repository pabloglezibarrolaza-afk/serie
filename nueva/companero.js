/* ================= EL ORBE QUE TE ACOMPAÑA =================
   Hay uno solo y va pasando de sitio: la portada, la barra de descanso (se vuelve reloj), el chat y el perfil.
   Se le toca para hablar con él. Las fiestas de los récords también están aquí. */
'use strict';
const orbe = crearOrbe();
let tBoc, tGesto;
const hayDescanso = () => document.getElementById('descanso').classList.contains('on');
/* dónde toca estar ahora mismo */
function colocarOrbe() {
  const enPantalla = document.querySelector('.pantalla .orbe'); if (enPantalla) { orbe.montar(enPantalla); return; }
  const hoja = document.querySelector('#hoja.on .orbe'); if (hoja) { orbe.montar(hoja); return; }
  const enBarra = hayDescanso() && pestana !== 'bicho' && pestana !== 'mas'; document.body.classList.toggle('sin-dorbe', !enBarra); if (enBarra) { orbe.montar(document.querySelector('#dorbe .orbe')); orbe.forma('reloj'); return; }
  orbe.montar(document.querySelector('#app .orbe')); if (orbe.base === 'reloj' || orbe.base === 'dormir') orbe.forma('esfera');
  if (pestana === 'entreno' && dias().length && hoyDescanso()) orbe.forma('dormir');
}
/* el color de la app es el de tu rango */
function ponerColor(i) { const r = document.documentElement.style; r.setProperty('--ac', RANGOS[i].ac); orbe.rango(i); }

window.bichoDecir = (texto, seg = 6) => {
  const boc = document.getElementById('bocadillo'); if (!orbe.cv.isConnected || document.body.classList.contains('en-chat') || document.querySelector('.pantalla') || document.querySelector('#hoja.on') || (document.activeElement && document.activeElement.matches('input,textarea'))) return;
  const r = orbe.cv.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 30) return;
  boc.textContent = texto; const w = boc.offsetWidth, h = boc.offsetHeight, abajo = r.top > innerHeight / 2, mini = r.width < 100;
  boc.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - (mini ? 30 : w / 2))) + 'px'; const tope = document.body.classList.contains('con-descanso') ? innerHeight - document.querySelector('nav.tabs').offsetHeight - document.getElementById('descanso').offsetHeight - h - 10 : 1e4; // nunca encima del descanso
  boc.style.top = Math.min(tope, abajo ? r.top - h - 8 : r.bottom - r.height * (mini ? 0 : .06) + 4) + 'px';
  boc.classList.add('on'); orbe.cara('feliz', 1.6); clearTimeout(tBoc); tBoc = setTimeout(() => boc.classList.remove('on'), seg * 1000);
};
addEventListener('scroll', () => document.getElementById('bocadillo').classList.remove('on'), { passive: true });
document.addEventListener('focusin', () => document.getElementById('bocadillo').classList.remove('on'));

window.bicho = (ev, dato) => {
  switch (ev) {
    case 'serie': orbe.golpe(); orbe.cara('fuerza', 1.2); break;
    case 'objetivo': orbe.golpe(); orbe.cara('feliz', 3); if (dato) setTimeout(() => window.bichoDecir(dato, 4.5), 500); break;
    case 'pr': orbe.golpe(); orbe.cara('feliz', 3); break;
    case 'calentar': orbe.forma('pesa', 5); break;
    case 'descanso': colocarOrbe(); orbe.cara('feliz', 1.5); break;
    case 'descanso-fin': if (dato) orbe.forma('rayo', 3.5); else colocarOrbe(); break;
    case 'terminar': orbe.forma('corona', 6); break;
    case 'logro': orbe.forma('corona', 3.5); break;
  }
};
window.bichoEnfado = (n) => orbe.enfado(n);
/* de vez en cuando hace algo por su cuenta; y siempre mira lo que tocas o escribes */
function gesto() { clearTimeout(tGesto); tGesto = setTimeout(() => { if (!document.hidden && orbe.cv.isConnected && orbe.base === 'esfera' && !(D.enfado && D.enfado.nivel > .3)) { const k = Math.random(); if (k < .4) orbe.forma('pesa', 5.2); else if (k < .6) orbe.salta(); else orbe.cara(k < .8 ? 'feliz' : 'picaro', 2); } gesto(); }, 11000 + Math.random() * 9000); } gesto();
addEventListener('pointerdown', (e) => orbe.mirar(e.clientX, e.clientY), { passive: true });
document.addEventListener('focusin', (e) => { const r = e.target.getBoundingClientRect(); orbe.mirar(r.left + r.width / 2, r.top + r.height / 2, 3); });
/* el cuerpo 3D también es uno solo: va al hueco que esté a la vista */
const ponCuerpo = (el, o) => { if (el) { el._c3d = o; cuerpo3d.montar(el, o); } };
function colocarCuerpo() { const el = document.querySelector('#hoja.on .c3d') || document.querySelector('#app .c3d'); if (el && el._c3d && cuerpo3d.cv.parentNode !== el) cuerpo3d.montar(el, el._c3d); }
setInterval(() => { if (orbe.base === 'reloj' && window.descansoFrac) orbe.frac(window.descansoFrac()); }, 250);

/* ---------- fiestas ---------- */
const rgbDe = (i, u) => _tri(RANGOS[i].c.map(_rgb), u);
/* un récord no te quita de lo que haces: chispas en la serie y un aviso pequeño arriba que se va solo */
let tRec;
function avisoRecord(titulo, detalle, rect, grande) {
  let el = document.getElementById('record'); if (!el) { el = document.createElement('div'); el.id = 'record'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.innerHTML = `<i><svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/></svg></i><span><b>${esc(titulo)}</b><small>${esc(detalle)}</small></span>`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(tRec); tRec = setTimeout(() => el.classList.remove('on'), 2800);
  if (rect) chispas(rect, grande ? 34 : 16); vibrar(grande ? [30, 40, 60] : [20, 30, 20]);
}
function chispas(r, n) {
  if (_quieto()) return; const m = 60, cv = document.createElement('canvas'), W = r.width + m * 2, H = r.height + m * 2, d = Math.min(2, devicePixelRatio || 1); cv.className = 'chispas'; cv.width = W * d; cv.height = H * d; cv.style.cssText = `left:${r.left - m + scrollX}px;top:${r.top - m + scrollY}px;width:${W}px;height:${H}px`; document.body.append(cv);
  const x = cv.getContext('2d'), i = Math.max(0, D.rangoVisto || 0), P = Array.from({ length: n }, (_, k) => { const a = Math.random() * 6.3, v = 40 + Math.random() * 110; return { x: m + r.width - 27 + (Math.random() - .5) * 30, y: m + r.height / 2, a, v, s: 1.2 + Math.random() * 2.4, c: rgbDe(i, .25 + .75 * k / n) }; }), t0 = performance.now();
  (function paso(ms) { const t = Math.max(0, (ms - t0) / 850); if (t >= 1) { cv.remove(); return; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const q = 1 - Math.pow(1 - t, 3); for (const p of P) { x.fillStyle = `rgba(${p.c.map(Math.round)},${1 - t * t})`; x.beginPath(); x.arc(p.x + Math.cos(p.a) * p.v * q, p.y + Math.sin(p.a) * p.v * q + 26 * t * t, p.s * (1 - .5 * t), 0, 7); x.fill(); } requestAnimationFrame(paso); })(t0);
}
function abrirPantalla(html, clase = '') { document.querySelector('.pantalla')?.remove(); const p = document.createElement('div'); p.className = 'pantalla ' + clase; p.setAttribute('role', 'dialog'); p.innerHTML = html; document.body.append(p); return p; }
/* subir de rango: a pantalla completa. «primera» = la primera vez que la app te coloca */
function fiestaRango(antes, ahora, primera) {
  const p = abrirPantalla(`<div class="orbe"></div><div class="g">${RANGOS[primera ? ahora : antes].n}</div><p>${primera ? 'He repasado todos tus entrenos y este es tu rango de fuerza. Sube con tus marcas, y yo cambio contigo.' : `Dejas atrás ${RANGOS[antes].n}. Todo lo que has levantado ha servido para esto.`}</p><button class="btn pri">${primera ? 'Ver de dónde sale' : 'Seguir'}</button>${primera ? '<button class="btn hueco" data-no>Ahora no</button>' : ''}`, 'rango-p');
  orbe.rango(primera ? 0 : antes); orbe.montar(p.querySelector('.orbe')); orbe.forma('esfera'); const g = p.querySelector('.g');
  if (primera) { let k = 0; g.textContent = RANGOS[0].n; const paso = () => { if (!p.isConnected) return; orbe.rango(k); g.textContent = RANGOS[k].n; ponerColor(k); orbe.golpe(); if (k++ < ahora) setTimeout(paso, 800); else orbe.cara('feliz', 3); }; setTimeout(paso, 500); }
  else setTimeout(() => { orbe.golpe(); ponerColor(ahora); g.textContent = RANGOS[ahora].n; vibrar([60, 60, 60, 60, 200]); orbe.forma('corona', 3); }, 1100);
  const fuera = () => { p.remove(); ponerColor(ahora); pintar(); }; p.querySelector('.btn.pri').onclick = () => { if (primera) pestana = 'mas'; fuera(); scrollTo(0, 0); }; const no = p.querySelector('[data-no]'); if (no) no.onclick = fuera;
}
/* después de cada cambio: ¿has subido? El rango que ves nunca baja */
function revisarRango(silencio) {
  const R = rangos(); D.rangosMus = D.rangosMus || {}; let sube = null;
  for (const g of MUS_ORDEN) { const m = R.mus[g]; if (!m) continue; const v = D.rangosMus[g]; if (v == null || m.i > v) { if (v != null && !silencio) sube = [g, m.i]; D.rangosMus[g] = m.i; } }
  const v = D.rangoVisto; if (v == null || silencio) { D.rangoVisto = Math.max(v || 0, R.i); guardar(); ponerColor(D.rangoVisto); return; }
  // entrenando no se interrumpe: se avisa en pequeño y se enseña al terminar
  if (R.i > v && D.activa && D.activa.fecha === hoy()) { if (D.rangoPend !== R.i) { D.rangoPend = R.i; guardar(); setTimeout(() => avisoRecord(`Subes a ${RANGOS[R.i].n}`, 'Te lo enseño al terminar'), 3000); } return; }
  if (R.i > v) { delete D.rangoPend; D.rangoVisto = R.i; guardar(); setTimeout(() => fiestaRango(v, R.i), 1400); }
  else if (sube) { guardar(); setTimeout(() => avisoRecord(`${nombreGrupo(sube[0])} sube a ${RANGOS[sube[1]].n}`, 'Míralo en tu perfil'), 3000); }
}
