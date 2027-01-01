/* Base de la marca para el JavaScript: los siete niveles (sus colores salen de marca.css) y utilidades de color. */
'use strict';
/* «1 serie», «2 series» */
const plur = (n, uno, varios) => `${n} ${+n === 1 ? uno : varios || uno + 's'}`;
const RANGOS = ['Principiante', 'Básico', 'Normal', 'Intermedio', 'Avanzado', 'Élite', 'Extremo'].map((n) => ({ n, ac: '', c: ['', '', ''] }));
const _css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const _rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _aHex = (c) =>
  '#' +
  c
    .map((v) =>
      Math.max(0, Math.min(255, Math.round(v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const _mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const _quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* los colores de rango cambian con el tema: se vuelven a leer de las variables */
function coloresRango() {
  const bg = _rgb(_css('--bg')),
    tx = _rgb(_css('--tx'));
  RANGOS.forEach((r, k) => {
    r.ac = _css('--rango-' + (k + 1));
    const a = _rgb(r.ac);
    r.c = [_aHex(_mez(bg, a, 0.6)), r.ac, _aHex(_mez(a, tx, 0.55))];
  });
}
coloresRango();
