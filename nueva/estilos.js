/* ================= LOS ESTILOS EN PRUEBA =================
   Seis direcciones distintas sobre la misma app. Cada una pone letra, colores y colores de rango; lo demás está en estilos.css.
   Cuando Pablo elija una, se queda esa y se borra esta barra. */
'use strict';
const G = 'https://fonts.googleapis.com/css2?display=swap&family=';
const ESTILOS = [
  { n: 'Marcador', fam: "'Doto'", peso: 900, url: G + 'Doto:wght@700..900&family=Chivo:wght@400..800', r: ['#E89C7C', '#E8B45C', '#A9C6E2', '#6FDCD0', '#B9EE6C', '#FF8164', '#FFD84A'] },
  { n: 'Discos', fam: "'Archivo'", peso: 900, url: G + 'Archivo:wdth,wght@62..125,400..900', r: ['#8F4A2C', '#8A5E00', '#3D618A', '#08717C', '#0A7040', '#BF1D1B', '#A85A00'] },
  { n: 'Cartel', fam: "'Anton'", peso: 400, url: G + 'Anton&family=Archivo+Narrow:wght@400..700', r: ['#7C4630', '#8F6200', '#3F608A', '#10707A', '#1F6E48', '#A81E14', '#A35A00'] },
  { n: 'Plano', fam: "'Martian Mono'", peso: 500, url: G + 'Martian+Mono:wdth,wght@75..112.5,300..700&family=Instrument+Sans:wght@400..700', r: ['#97502F', '#856000', '#486A8E', '#14747C', '#26714F', '#B0372A', '#A65B00'] },
  { n: 'Térmica', fam: "'Unbounded'", peso: 700, url: G + 'Unbounded:wght@400..900&family=Figtree:wght@400..800', r: ['#9C8CFF', '#D27BFF', '#FF6FBB', '#FF7A6B', '#FFA04A', '#FFCB45', '#FFF3A6'] },
  { n: 'Cómic', fam: "'Dela Gothic One'", peso: 400, url: G + 'Dela+Gothic+One&family=Barlow+Semi+Condensed:wght@400;500;600;700;800', r: ['#8A4527', '#805700', '#3B5F88', '#0B707C', '#146B42', '#C22216', '#A35600'] },
];
const _hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), _aHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
let estilo = 0;
function ponEstilo(i, avisa) {
  estilo = Math.max(0, Math.min(ESTILOS.length - 1, i | 0)); const E = ESTILOS[estilo], d = document.documentElement; d.dataset.est = estilo + 1; try { localStorage.setItem('gym.estilo', estilo + 1); } catch {}
  if (!document.getElementById('fe' + estilo)) { const l = document.createElement('link'); l.id = 'fe' + estilo; l.rel = 'stylesheet'; l.href = E.url; document.head.append(l); }
  const cs = getComputedStyle(d), tx = _hexRgb(cs.getPropertyValue('--tx').trim()), bg = cs.getPropertyValue('--bg').trim(), B = _hexRgb(bg);
  RANGOS.forEach((r, k) => { r.ac = E.r[k]; const a = _hexRgb(E.r[k]); r.c = [_aHex(_mez(B, a, .6)), E.r[k], _aHex(_mez(a, tx, .55))]; });
  FUENTE = `${E.peso} {s}px ${E.fam}, system-ui, sans-serif`; document.querySelector('meta[name=theme-color]').content = bg; window.minisColor && minisColor();
  if (avisa) { ponerColor(Math.max(0, D.rangoVisto || 0)); pintar(); } barraEstilos();
}
function barraEstilos() {
  const el = document.getElementById('estilos'); let ver = true; try { ver = localStorage.getItem('gym.estiloFijo') !== '1'; } catch {} document.body.classList.toggle('eligiendo', ver); if (!ver) { el.innerHTML = ''; return; }
  el.innerHTML = `<span><b>${ESTILOS[estilo].n}</b></span>${ESTILOS.map((e, i) => `<button data-e="${i}" class="${i === estilo ? 'on' : ''}" aria-label="Estilo ${i + 1}, ${e.n}">${i + 1}</button>`).join('')}<button data-e="x" aria-label="Quitar esta barra">OK</button>`;
  el.querySelectorAll('button').forEach((b) => b.onclick = () => { if (b.dataset.e === 'x') { try { localStorage.setItem('gym.estiloFijo', '1'); } catch {} barraEstilos(); toast(`Te quedas con ${ESTILOS[estilo].n}. Se cambia en Ajustes`); return; } ponEstilo(+b.dataset.e, true); });
}
