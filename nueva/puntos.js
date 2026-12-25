/* Todo lo que se dibuja con puntos en la app: el orbe, el cuerpo, las celebraciones y los resúmenes. */
'use strict';
const RANGOS = [
  { n: 'Barro', ac: '#E9A688', c: ['#A8684C', '#E09674', '#F3C9B4'] },
  { n: 'Bronce', ac: '#E3B66E', c: ['#A9713A', '#DDAA5E', '#F6DDA8'] },
  { n: 'Hierro', ac: '#94BCE4', c: ['#4C74A0', '#86B0DC', '#D2E4F6'] },
  { n: 'Acero', ac: '#74D6DE', c: ['#2F7FA6', '#5FCAD6', '#CDF6F2'] },
  { n: 'Titanio', ac: '#8FE0B0', c: ['#2E7FB8', '#5AD0A8', '#E3F7A6'] },
  { n: 'Meteorito', ac: '#FF9A86', c: ['#8A5BE8', '#FF6F7D', '#FFC98A'] },
  { n: 'Sol', ac: '#FFCF66', c: ['#FF5D4A', '#FFAE45', '#FFF0B8'] },
];
const _rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const _tri = (cs, u) => { u = Math.max(0, Math.min(1, u)); return u < .5 ? _mez(cs[0], cs[1], u * 2) : _mez(cs[1], cs[2], u * 2 - 1); };
const _quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* puntos sacados de un dibujo o de un texto: se pinta en pequeño y se lee dónde hay tinta */
function puntosDe(dibuja, w, h, paso) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#fff'; dibuja(x, w, h); const d = x.getImageData(0, 0, c.width, c.height).data, out = [];
  let fila = 0; for (let yy = paso / 2; yy < h; yy += paso * .87, fila++) for (let xx = (fila % 2 ? paso : paso / 2); xx < w; xx += paso) if (d[((yy | 0) * c.width + (xx | 0)) * 4 + 3] > 130) out.push([xx, yy]);
  return out;
}
const FUENTE = "800 {s}px 'Bricolage Grotesque', system-ui, sans-serif";
function puntosTexto(t, ancho, alto, paso) {
  let s = alto; const m = document.createElement('canvas').getContext('2d'); m.font = FUENTE.replace('{s}', s); const w = m.measureText(t).width; if (w > ancho) s *= ancho / w;
  return puntosDe((x, W, H) => { x.font = FUENTE.replace('{s}', s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, W / 2, H / 2 + s * .04); }, ancho, alto, paso);
}

/* ================= EL CUERPO ================= */
const _cap = (ax, ay, bx, by, r) => (x, y) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - t * dx, y - ay - t * dy) < r; };
const _eli = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const _pol = (...p) => (x, y) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
const _PIERNAS = [['pierna', _cap(60, 112, 61, 148, 9.3)], ['pierna', _cap(62, 163, 62.5, 190, 6.3)], ['', _eli(65, 205, 6.5, 4)]];
const _BRAZO = (g) => [[g, _cap(79, 54, 82.5, 73, 5.8)], ['', _cap(85, 84, 90, 105, 4.3)], ['', _eli(92.5, 114, 3.8, 5)]];
const CUERPO = {
  delante: [['', _eli(50, 15, 9.5, 12)], ['', _cap(50, 28, 52, 32, 4.5)], ['hombro', _eli(74, 42, 8.8, 8.2)], ['pecho', _pol([50, 38], [64, 38], [67, 47], [63, 56], [50, 57.5])], ['core', _pol([50, 61], [66, 60], [64, 78], [65.5, 95], [50, 100])], ..._BRAZO('biceps'), ..._PIERNAS],
  detras: [['', _eli(50, 15, 9.5, 12)], ['hombro', _eli(74, 42, 8.8, 8.2)], ['espalda', _pol([50, 27], [54, 32], [64, 37], [68, 50], [65.5, 66], [62, 80], [63, 92], [50, 94])], ['pierna', _eli(59, 103, 11, 8.8)], ..._BRAZO('triceps'), ..._PIERNAS],
};
const _cuerpoCache = {};
function puntosCuerpo(vista) { const real = typeof cuerpo3d !== 'undefined' && cuerpo3d.puntos(vista); if (real) return real; if (_cuerpoCache[vista]) return _cuerpoCache[vista]; const out = []; let k = 0; for (let y = 3; y < 211; y += 2.75, k++) for (let u = k % 2 ? 1.6 : 0; u < 50; u += 3.2) { const z = CUERPO[vista].find((s) => s[1](50 + u, y)); if (z) { out.push([50 + u, y, z[0]]); if (u > 0) out.push([50 - u, y, z[0]]); } } return (_cuerpoCache[vista] = out); }
/* colorDe(grupo) -> color CSS. Las zonas sin músculo van apagadas */
function cuerpoSVG(colorDe, nombre = 'Cuerpo') {
  const mitad = (v, dx) => puntosCuerpo(v).map(([x, y, g]) => `<circle cx="${(x + dx).toFixed(1)}" cy="${y.toFixed(1)}" r="${g ? 1.22 : .8}" ${g ? `data-g="${g}"` : ''} style="fill:${g ? colorDe(g) : 'var(--line)'}"/>`).join('');
  return `<svg class="cuerpo" viewBox="0 0 212 214" role="img" aria-label="${nombre}">${mitad('delante', 0)}${mitad('detras', 112)}</svg>`;
}
/* al tocar: el músculo del punto más cercano */
function tocarCuerpo(svg, fn) { svg.addEventListener('click', (e) => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); let b = 9, g = ''; for (const [v, dx] of [['delante', 0], ['detras', 112]]) for (const q of puntosCuerpo(v)) { if (!q[2]) continue; const d = Math.hypot(q[0] + dx - p.x, q[1] - p.y); if (d < b) { b = d; g = q[2]; } } if (g) fn(g); }); }

/* ================= LIENZO DE PUNTOS (resúmenes y celebraciones) ================= */
function crearLienzo(cv, N = 1100) {
  const x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); let W = 0, H = 0, raf = 0, vivo = true, ult = performance.now(), espera = 0;
  const P = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, s: 0, a: 0, c: [255, 255, 255], tx: 0, ty: 0, ts: 0, ta: 0, tc: [255, 255, 255], d: 0 }));
  const medir = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }; medir(); for (const p of P) { p.x = Math.random() * W; p.y = Math.random() * H; }
  function pinta(ctx, esc) { for (const p of P) { if (p.a < .02 || p.s < .1) continue; ctx.fillStyle = `rgba(${p.c[0] | 0},${p.c[1] | 0},${p.c[2] | 0},${p.a})`; ctx.beginPath(); ctx.arc(p.x * esc, p.y * esc, p.s * esc, 0, 6.3); ctx.fill(); } }
  function paso(ms) { const dt = Math.min(2, (ms - ult) / 16.7); ult = ms; for (const p of P) { if (ms < p.d) continue; const k = .012, am = Math.pow(.86, dt); p.vx = (p.vx + (p.tx - p.x) * k * dt) * am; p.vy = (p.vy + (p.ty - p.y) * k * dt) * am; p.x += p.vx * dt; p.y += p.vy * dt; const q = 1 - Math.pow(.9, dt); p.s += (p.ts - p.s) * q; p.a += (p.ta - p.a) * q; for (let j = 0; j < 3; j++) p.c[j] += (p.tc[j] - p.c[j]) * q; } }
  function bucle(ms) { if (!vivo) return; raf = requestAnimationFrame(bucle); paso(ms); x.clearRect(0, 0, cv.width, cv.height); pinta(x, dpr); }
  raf = requestAnimationFrame(bucle);
  return {
    get W() { return W; }, get H() { return H; },
    /* lista de [x, y, radio, [r,g,b], alfa]; lo que sobra se apaga flotando */
    ir(l, retraso = 420) { const ahora = performance.now(); if (l.length > N) { const r = l.length / N; l = Array.from({ length: N }, (_, i) => l[Math.floor(i * r)]); } const orden = l.map((q, i) => i); P.forEach((p, i) => { const q = l[orden[i]]; if (q) { p.tx = q[0]; p.ty = q[1]; p.ts = q[2]; p.tc = q[3]; p.ta = q[4] ?? 1; p.d = _quieto() ? 0 : ahora + (i / l.length) * retraso; } else { p.tx = p.x + (Math.random() - .5) * 120; p.ty = p.y + (Math.random() - .5) * 120; p.ts = .6; p.ta = 0; p.d = 0; } if (_quieto()) { p.x = p.tx; p.y = p.ty; p.s = p.ts; p.a = p.ta; p.c = [...p.tc]; } }); },
    explota(cx, cy, f = 16) { for (const p of P) { const a = Math.random() * 6.3, v = f * (.3 + Math.random()); p.x = cx; p.y = cy; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; } },
    final() { for (const p of P) { p.x = p.tx; p.y = p.ty; p.s = p.ts; p.a = p.ta; p.c = [...p.tc]; p.vx = p.vy = 0; p.d = 0; } }, pinta,
    fin() { vivo = false; cancelAnimationFrame(raf); },
  };
}
