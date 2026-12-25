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
/* el color de tu rango (el de la app lo pone el estilo) */
function ponerColor(i) { const r = document.documentElement.style; r.setProperty('--rg', RANGOS[i].ac); orbe.rango(i); }

window.bichoDecir = (texto, seg = 6) => {
  const boc = document.getElementById('bocadillo'); if (!orbe.cv.isConnected || document.body.classList.contains('en-chat') || document.querySelector('.pantalla') || document.querySelector('#hoja.on') || (document.activeElement && document.activeElement.matches('input,textarea'))) return;
  const r = orbe.cv.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 30) return;
  boc.textContent = texto; const w = boc.offsetWidth, h = boc.offsetHeight, abajo = r.top > innerHeight / 2, mini = r.width < 100;
  boc.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - (mini ? 30 : w / 2))) + 'px'; const tope = document.body.classList.contains('con-descanso') ? innerHeight - document.querySelector('nav.tabs').offsetHeight - document.getElementById('descanso').offsetHeight - h - 10 : 1e4; // nunca encima del descanso
  boc.style.top = Math.min(tope, abajo ? r.top - h - 8 : mini ? r.bottom + 4 : r.bottom - h + 8) + 'px';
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
/* confeti con forma de discos de pesas: cae por toda la pantalla y no estorba, se puede seguir tocando debajo */
function confeti(n = 90, seg = 2.6) {
  if (_quieto()) return; document.querySelectorAll('.confeti').forEach((x) => x.remove()); const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight; cv.className = 'confeti'; cv.width = W * d; cv.height = H * d; document.body.append(cv);
  const x = cv.getContext('2d'), cols = n > 100 ? RANGOS.map((r) => r.ac) : [_css('--ac'), _css('--ac'), _css('--tx')], P = Array.from({ length: n }, (_, k) => { const izq = k % 2; return { x: izq ? -10 : W + 10, y: H * (.35 + Math.random() * .3), vx: (izq ? 1 : -1) * (180 + Math.random() * W * 1.5), vy: -(260 + Math.random() * 720), g: Math.random() * 6.3, vg: (Math.random() - .5) * 14, f: Math.random() * 6.3, s: 5 + Math.random() * 8, c: cols[k % cols.length], t: k % 3, d: Math.random() * .25 }; }); let t0 = performance.now(), u = t0;
  (function paso(ms) { const t = (ms - t0) / 1000, dt = Math.max(0, Math.min(.04, (ms - u) / 1000)); u = ms; if (t > seg) { cv.remove(); return; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, (seg - t) / .5);
    for (const p of P) { if (t < p.d) continue; p.vx *= Math.pow(.18, dt); p.vy += 900 * dt; p.vy = Math.min(p.vy, 330); p.x += (p.vx + Math.sin(t * 5 + p.f) * 40) * dt; p.y += p.vy * dt; p.g += p.vg * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.g); x.scale(1, Math.abs(Math.cos(t * 6 + p.f)) * .85 + .15); x.fillStyle = p.c; x.beginPath(); if (p.t) { x.arc(0, 0, p.s, 0, 7); x.arc(0, 0, p.s * .3, 0, 7, true); } else x.rect(-p.s, -p.s * .35, p.s * 2, p.s * .7); x.fill(); x.restore(); }
    requestAnimationFrame(paso); })(t0);
}
/* subir de rango: a lo grande. El orbe viejo tiembla, revienta y sus puntos forman el nuevo. «primera» = la primera vez que la app te coloca */
function fiestaRango(antes, ahora, primera) {
  const R = rangos(), mus = MUS_ORDEN.filter((g) => R.mus[g]).sort((a, b) => R.mus[b].nota - R.mus[a].nota)[0];
  const p = abrirPantalla(`<div class="onda"></div><div class="orbe"></div><div class="sub-r">${primera ? 'Tu rango de fuerza' : 'Subes de rango'}</div><div class="g">${RANGOS[primera ? 0 : antes].n}</div><p>${primera ? `Nivel ${NIVEL[ahora].toLowerCase()} para lo que pesas. ${mus ? `Lo más fuerte, ${nombreGrupo(mus).toLowerCase()}.` : ''}` : `Nivel ${NIVEL[ahora].toLowerCase()} para lo que pesas. Dejas atrás ${RANGOS[antes].n}.`}</p><button class="btn pri">${primera ? 'Ver de dónde sale' : 'Seguir'}</button>${primera ? '<button class="btn hueco" data-no>Ahora no</button>' : ''}`, 'rango-p');
  orbe.rango(primera ? 0 : antes); orbe.montar(p.querySelector('.orbe')); orbe.forma('esfera'); const g = p.querySelector('.g');
  const pon = (k) => { orbe.rango(k); ponerColor(k); g.textContent = RANGOS[k].n; g.classList.remove('cae'); void g.offsetWidth; g.classList.add('cae'); };
  const final = () => { if (!p.isConnected) return; pon(ahora); orbe.revienta(); p.classList.add('ya'); confeti(170, 3.6); vibrar([80, 50, 80, 50, 260]); };
  if (primera) { let k = 0; const paso = () => { if (!p.isConnected) return; if (k >= ahora) { final(); return; } pon(k++); orbe.golpe(); vibrar(20); setTimeout(paso, 950); }; setTimeout(paso, 500); }
  else { p.classList.add('carga'); orbe.enfado(1); vibrar([20, 120, 20, 90, 20, 60, 20, 40, 20]); setTimeout(() => { orbe.enfado(0); p.classList.remove('carga'); final(); }, 1500); }
  const fuera = () => { orbe.enfado(0); p.remove(); ponerColor(ahora); pintar(); }; p.querySelector('.btn.pri').onclick = () => { if (primera) pestana = 'mas'; fuera(); scrollTo(0, 0); }; const no = p.querySelector('[data-no]'); if (no) no.onclick = fuera;
}
/* después de cada cambio: ¿has subido? El rango que ves nunca baja */
function revisarRango(silencio) {
  const R = rangos(); if (!R.hay) return; D.rangosMus = D.rangosMus || {}; let sube = null;
  for (const g of MUS_ORDEN) { const m = R.mus[g]; if (!m) continue; const v = D.rangosMus[g]; if (v == null || m.i > v) { if (v != null && !silencio) sube = [g, m.i]; D.rangosMus[g] = m.i; } }
  const v = D.rangoVisto; if (v == null || silencio) { D.rangoVisto = Math.max(v || 0, R.i); guardar(); ponerColor(D.rangoVisto); return; }
  // entrenando no se interrumpe: se avisa en pequeño y se enseña al terminar
  if (R.i > v && D.activa && D.activa.fecha === hoy()) { if (D.rangoPend !== R.i) { D.rangoPend = R.i; guardar(); setTimeout(() => avisoRecord(`Subes a ${RANGOS[R.i].n}`, 'Te lo enseño al terminar'), 3000); } return; }
  if (R.i > v) { delete D.rangoPend; D.rangoVisto = R.i; guardar(); setTimeout(() => fiestaRango(v, R.i), 1400); }
  else if (sube) { guardar(); setTimeout(() => avisoRecord(`${nombreGrupo(sube[0])} sube a ${RANGOS[sube[1]].n}`, 'Míralo en tu perfil'), 3000); }
}
