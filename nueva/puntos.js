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

/* ================= EL ORBE ================= */
function crearOrbe() {
  const cv = document.createElement('canvas'); cv.className = 'orbe-cv'; cv.setAttribute('aria-hidden', 'true'); const x = cv.getContext('2d');
  let tam = 0, dpr = Math.min(2, devicePixelRatio || 1), N = 0, P = [], rango = 0, pal = RANGOS[0].c.map(_rgb), forma = 'esfera', hasta = 0, frac = 1, enfado = 0, cara = 'normal', caraHasta = 0, t0 = performance.now(), raf = 0, dibujos = {}, ojosV = 1, mira = [0, 0], miraA = [0, 0], proxMira = 0, golpe = 0, base = 'esfera';
  const CANT = [190, 260, 340, 440, 560, 700, 860];
  const DIB = {
    corona: (c, w, h) => { c.beginPath(); c.moveTo(w * .12, h * .74); c.lineTo(w * .08, h * .3); c.lineTo(w * .31, h * .52); c.lineTo(w * .5, h * .16); c.lineTo(w * .69, h * .52); c.lineTo(w * .92, h * .3); c.lineTo(w * .88, h * .74); c.closePath(); c.fill(); c.fillRect(w * .12, h * .79, w * .76, h * .08); },
    check: (c, w, h) => { c.lineWidth = w * .15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w * .16, h * .54); c.lineTo(w * .41, h * .77); c.lineTo(w * .85, h * .26); c.stroke(); },
    corazon: (c, w, h) => { c.beginPath(); c.moveTo(w * .5, h * .88); c.bezierCurveTo(-w * .12, h * .46, w * .16, h * .0, w * .5, h * .3); c.bezierCurveTo(w * .84, 0, w * 1.12, h * .46, w * .5, h * .88); c.fill(); },
    rayo: (c, w, h) => { c.beginPath(); c.moveTo(w * .6, h * .06); c.lineTo(w * .2, h * .56); c.lineTo(w * .46, h * .56); c.lineTo(w * .38, h * .95); c.lineTo(w * .82, h * .4); c.lineTo(w * .54, h * .4); c.closePath(); c.fill(); },
  };
  function dib(k) { const id = k + N; if (dibujos[id]) return dibujos[id]; const S = 120; let paso = 6, l = []; for (let i = 0; i < 9; i++) { l = puntosDe(DIB[k], S, S, paso); if (l.length > N) break; paso *= .82; } l = l.map(([a, b]) => [(a / S - .5) * 2, -(b / S - .5) * 2]); return (dibujos[id] = l); }
  function medir() {
    const n = Math.min(CANT[rango], Math.round(60 + tam * (1.35 + rango * .7))); if (n === N) return; const v = P; N = n; P = Array.from({ length: N }, (_, i) => v[i] || { x: (Math.random() - .5) * .3, y: (Math.random() - .5) * .3, z: 0, k: .07 + Math.random() * .08, r: Math.random() });
  }
  function destino(i, t) {
    const u = (i + .5) / N, L = rango / 6;
    if (forma === 'pesa') { /* mancuerna en 3D que sube y baja */
      const g = i % 12, a = i * 2.399963, sube = Math.sin(t * 2.6) * .16; let X, Y, Z;
      if (g < 2) { X = (u - .5) * 1.1; Y = Math.cos(a) * .07; Z = Math.sin(a) * .07; }
      else { const lado = i % 2 ? 1 : -1, gr = g < 8, R = (gr ? .56 : .38) * Math.sqrt((i * .618) % 1 * .75 + .25); X = lado * ((gr ? .52 : .76) + ((i * .382) % 1) * .14); Y = Math.cos(a) * R; Z = Math.sin(a) * R; }
      const an = .5 * Math.sin(t * .9), c = Math.cos(an), s = Math.sin(an), ti = .3 * Math.sin(t * 2.6 + .5); const X2 = X * c + Z * s; return [X2 * Math.cos(ti) - Y * Math.sin(ti), X2 * Math.sin(ti) + Y * Math.cos(ti) + sube, -X * s + Z * c, .5 + X * .4];
    }
    if (forma === 'reloj') { /* anillo que se vacía con el descanso */
      const capas = 3, k = i % capas, m = Math.floor(N / capas), j = Math.floor(i / capas) / m, a = Math.PI / 2 - j * Math.PI * 2, viva = j <= frac; const R = .98 - k * .1;
      if (viva) return [Math.cos(a) * R, Math.sin(a) * R, .5, .3 + .5 * j]; const q = i * 2.399963, rr = .12 + .42 * Math.sqrt((i * .618) % 1); return [Math.cos(q + t * .3) * rr, Math.sin(q + t * .3) * rr, -.5, .1];
    }
    if (DIB[forma]) { const l = dib(forma), p = l[Math.floor(i * l.length / N) % l.length], z = Math.sin(t * 2 + p[0] * 2) * .1; return [p[0] * (1 + .03 * Math.sin(t * 3)), p[1] * (1 + .03 * Math.sin(t * 3)), z, .5 + p[1] * .5]; }
    let y = 1 - 2 * u, th = i * 2.399963, w = 1;
    if (forma === 'pensar') { const f = 7 + rango, b = Math.floor(u * f); y = 1 - 2 * (b + .5) / f; th = (i * 2.399963) + t * (b % 2 ? 1.5 : -1.5); w = 1 + .05 * Math.sin(t * 3 + b); } else th += t * (.22 + .08 * L);
    const q = Math.sqrt(1 - y * y); let X = Math.cos(th) * q, Z = Math.sin(th) * q;
    if (forma !== 'pensar') w = 1 + (.03 + .11 * L) * Math.sin(2.6 * y + t * 1.1 + 2 * X) * Math.cos(2.2 * Z - t * .7) + (forma === 'dormir' ? .035 * Math.sin(t * 1.1) : .015 * Math.sin(t * 1.7)) + golpe * .28 * Math.sin(i * 7.1);
    const s = .94 * w, ci = .94, si = .34, Y = y * s, ZZ = Z * s; X *= s;
    return [X, (Y * ci - ZZ * si) * (forma === 'dormir' ? .86 : 1) - (forma === 'dormir' ? .1 : 0), Y * si + ZZ * ci, .5 + .5 * y * (.35 + .65 * L) + (w - 1) * 3 * L];
  }
  function ojos(W, R, t) {
    const vis = forma === 'esfera' || forma === 'dormir' || forma === 'pensar' ? 1 : 0; ojosV += (vis - ojosV) * .16; if (ojosV < .03) return;
    if (t > proxMira) { proxMira = t + 1.6 + Math.random() * 3; miraA = Math.random() < .45 ? [0, 0] : [(Math.random() - .5) * .34, (Math.random() - .4) * .2]; } mira[0] += (miraA[0] - mira[0]) * .1; mira[1] += (miraA[1] - mira[1]) * .1;
    const c = performance.now() < caraHasta ? cara : enfado > .4 ? 'enfado' : forma === 'dormir' ? 'dormido' : 'normal'; const guino = (t % 4.3) > 4.16, cx = W / 2 + mira[0] * R, cy = W / 2 - (.06 + mira[1]) * R + (forma === 'dormir' ? .14 * R : 0), sep = .29 * R, h = .30 * R * ojosV, w = .125 * R;
    const luz = _mez(pal[2], [255, 255, 255], .45).map(Math.round); x.save(); x.fillStyle = x.strokeStyle = `rgba(${luz},${ojosV})`; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = w * .95;
    for (const s of [-1, 1]) { const ex = cx + s * sep; x.beginPath();
      if (c === 'feliz') { x.arc(ex, cy + h * .22, w * 1.15, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }
      else if (c === 'dormido' || guino) { x.moveTo(ex - w * .85, cy); x.lineTo(ex + w * .85, cy); x.lineWidth = w * .6; x.stroke(); x.lineWidth = w * .95; }
      else if (c === 'fuerza') { x.lineWidth = w * .75; x.moveTo(ex + s * w, cy - h * .34); x.lineTo(ex - s * w * .8, cy); x.lineTo(ex + s * w, cy + h * .34); x.stroke(); }
      else if (c === 'sorpresa') { x.arc(ex, cy, w * 1.25, 0, 7); x.fill(); }
      else if (c === 'enfado') { x.moveTo(ex - s * w * .9, cy + h * .12); x.lineTo(ex + s * w * .9, cy - h * .3); x.stroke(); }
      else { x.moveTo(ex, cy - h / 2 + w / 2); x.lineTo(ex, cy + h / 2 - w / 2); x.stroke(); } }
    x.restore(); return [cx, cy, sep, w, h];
  }
  function cuadro(ms) {
    raf = requestAnimationFrame(cuadro); if (!cv.isConnected || !tam || document.hidden) return; pinta(ms);
  }
  function pinta(ms) {
    const t = (ms - t0) / 1000; if (hasta && ms > hasta) { hasta = 0; forma = base; } golpe *= .93; const W = cv.width, R = W * .37; x.clearRect(0, 0, W, W); const cs = enfado > 0 ? pal.map((c, i) => _mez(c, [[170, 30, 40], [240, 70, 60], [255, 170, 140]][i], Math.min(1, enfado))) : pal; const L = rango / 6;
    if (L > .3) { const g = x.createRadialGradient(W / 2, W / 2, R * .2, W / 2, W / 2, W * .5), b = cs[1].map(Math.round); g.addColorStop(0, `rgba(${b},${.10 + .16 * L})`); g.addColorStop(1, `rgba(${b},0)`); x.fillStyle = g; x.fillRect(0, 0, W, W); }
    const Q = []; for (let i = 0; i < N; i++) { const p = P[i], d = destino(i, t); p.x += (d[0] - p.x) * p.k * 1.6; p.y += (d[1] - p.y) * p.k * 1.6; p.z += (d[2] - p.z) * p.k * 1.6; Q.push([p.x, p.y, p.z, d[3]]); } Q.sort((a, b) => a[2] - b[2]);
    const pt = Math.max(1.05 * dpr, W * (.0118 - .0024 * L) * (tam < 90 ? 1.5 : 1)); const oj = ojosV > .1 ? [W / 2 + mira[0] * R, W / 2 - (.06 + mira[1]) * R + (forma === 'dormir' ? .14 * R : 0)] : null;
    for (const [X, Y, Z, u] of Q) { const d = Math.max(0, Math.min(1, (Z + 1.1) / 2.2)), sx = W / 2 + X * R, sy = W / 2 - Y * R; let a = .10 + .9 * d * d; if (oj) { const m = Math.min(Math.hypot((sx - oj[0] - .29 * R) / .8, sy - oj[1]), Math.hypot((sx - oj[0] + .29 * R) / .8, sy - oj[1])) / R; if (m < .27) a *= Math.max(0, (m - .19) / .08) * ojosV + (1 - ojosV); } if (a < .02) continue;
      const c = _tri(cs, u); x.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; x.beginPath(); x.arc(sx, sy, pt * (.45 + .75 * d), 0, 6.3); x.fill(); }
    if (rango >= 4 && tam > 60 && (forma === 'esfera' || forma === 'pensar')) for (let k = 0; k < rango - 3; k++) { const n = 34 + k * 8, inc = .36 - .1 * k, ro = [-.4, .55, 1.4][k]; for (let j = 0; j < n; j++) { const a = j / n * 6.2832 + t * (.35 - .1 * k), ex = Math.cos(a) * (1.24 + .05 * k), ey = Math.sin(a) * inc, X = ex * Math.cos(ro) - ey * Math.sin(ro), Y = ex * Math.sin(ro) + ey * Math.cos(ro); if (Math.sin(a) > 0 && Math.hypot(X, Y) < .97) continue; const c = _tri(cs, .5 + .5 * Math.cos(a)), g = j % 11 === 0 ? 1.7 : .7; x.fillStyle = `rgba(${c.map(Math.round)},${j % 11 === 0 ? .95 : .5})`; x.beginPath(); x.arc(W / 2 + X * R, W / 2 - Y * R, pt * g, 0, 6.3); x.fill(); } }
    ojos(W, R, t);
  }
  raf = requestAnimationFrame(cuadro);
  return {
    cv, pinta,
    montar(el) { if (!el) { cv.remove(); return; } if (cv.parentNode !== el) el.append(cv); const s = el.clientWidth || 48; if (s !== tam) { tam = s; cv.width = cv.height = Math.round(s * dpr); medir(); } },
    rango(r) { r = Math.max(0, Math.min(6, r | 0)); if (r === rango && N) return; rango = r; pal = RANGOS[r].c.map(_rgb); if (tam) medir(); },
    forma(f, seg) { if (seg) { forma = f; hasta = performance.now() + seg * 1000; } else { base = f; if (!hasta) forma = f; } },
    cara(c, seg = 1.6) { cara = c; caraHasta = performance.now() + seg * 1000; }, golpe() { golpe = 1; }, frac(v) { frac = v; }, enfado(n) { enfado = n || 0; },
    get base() { return base; },
  };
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
function puntosCuerpo(vista) { if (_cuerpoCache[vista]) return _cuerpoCache[vista]; const out = []; let k = 0; for (let y = 3; y < 211; y += 2.75, k++) for (let u = k % 2 ? 1.6 : 0; u < 50; u += 3.2) { const z = CUERPO[vista].find((s) => s[1](50 + u, y)); if (z) { out.push([50 + u, y, z[0]]); if (u > 0) out.push([50 - u, y, z[0]]); } } return (_cuerpoCache[vista] = out); }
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
