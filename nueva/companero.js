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
  boc.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - (mini ? 30 : w / 2))) + 'px'; boc.style.top = (abajo ? r.top - h - 8 : r.bottom - r.height * (mini ? 0 : .06) + 4) + 'px';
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
/* de vez en cuando hace algo por su cuenta */
function gesto() { clearTimeout(tGesto); tGesto = setTimeout(() => { if (!document.hidden && orbe.cv.isConnected && orbe.base === 'esfera' && !(D.enfado && D.enfado.nivel > .3)) { const k = Math.random(); if (k < .3) orbe.forma('pesa', 5.2); else if (k < .45) orbe.forma('corazon', 2.6); else if (k < .6) orbe.golpe(); else orbe.cara(k < .8 ? 'feliz' : 'sorpresa', 2); } gesto(); }, 9000 + Math.random() * 8000); } gesto();
setInterval(() => { if (orbe.base === 'reloj' && window.descansoFrac) orbe.frac(window.descansoFrac()); }, 250);

/* ---------- fiestas ---------- */
const rgbDe = (i, u) => _tri(RANGOS[i].c.map(_rgb), u);
/* más kilos que nunca: los puntos salen de la serie, escriben la marca y se deshacen. No hay que tocar nada */
function fiestaKilos(desde, kg, nombre) {
  document.getElementById('fiesta')?.remove(); const cv = document.createElement('canvas'); cv.id = 'fiesta'; document.body.append(cv); const L = crearLienzo(cv, 1000), i = Math.max(0, D.rangoVisto || 0), W = L.W, H = L.H, r = desde || { left: W / 2, top: H / 2, width: 0, height: 0 };
  requestAnimationFrame(() => cv.classList.add('on')); L.explota(r.left + r.width / 2, r.top + r.height / 2, 9);
  const an = Math.min(W - 40, 420), p1 = puntosTexto(f(kg), an, 150, 6).map(([x, y]) => [x + (W - an) / 2, y + H * .3, 2.3, rgbDe(i, .3 + .7 * x / an), 1]);
  const p2 = puntosTexto('kg, más que nunca', an, 34, 3.1).map(([x, y]) => [x + (W - an) / 2, y + H * .3 + 160, 1.15, [233, 235, 230], .95]);
  setTimeout(() => L.ir([...p1, ...p2], 250), 260); vibrar([40, 50, 40, 50, 120]);
  setTimeout(() => L.explota(W / 2, H * .4, 13), 2500); setTimeout(() => L.ir([]), 2520); setTimeout(() => cv.classList.remove('on'), 2650); setTimeout(() => { L.fin(); cv.remove(); }, 3100);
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
  if (R.i > v) { D.rangoVisto = R.i; guardar(); setTimeout(() => fiestaRango(v, R.i), 1400); }
  else if (sube) { guardar(); setTimeout(() => toast(`${nombreGrupo(sube[0])} sube a ${RANGOS[sube[1]].n}`), 2600); }
}
