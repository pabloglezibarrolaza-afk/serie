'use strict';
// ================= gráficos =================
function linea(vals, w = 320, h = 150, conEjes = true, fmt = (v) => `${f(v, 0)} kg`, cero = false) {
  if (vals.length < 2) return conEjes ? '' : `<svg class="spark" viewBox="0 0 ${w} ${h}"></svg>`;
  const ys = vals.map((v) => v.y);
  let mn = Math.min(...ys),
    mx = Math.max(...ys);
  if (mx - mn < 1) {
    mx += 1;
    mn -= 1;
  }
  const pl = conEjes ? 46 : 3,
    pr = conEjes ? 8 : 3,
    pt = conEjes ? 14 : 5,
    pb = conEjes ? 26 : 4,
    X = (i) => pl + ((w - pl - pr) * i) / (vals.length - 1),
    Y = (v) => h - pb - ((h - pb - pt) * (v - mn)) / (mx - mn);
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v.y).toFixed(1)}`).join(''),
    ul = vals[vals.length - 1],
    x1 = X(vals.length - 1),
    y1 = Y(ul.y),
    t = (x, y, s, a) => `<text class="cifra" x="${x}" y="${y}" text-anchor="${a}" style="fill:var(--tx2);font-size:12px">${s}</text>`;
  const eje = conEjes
    ? [mn, cero && mn < 0 && mx > 0 ? 0 : (mn + mx) / 2, mx]
        .map(
          (v) =>
            `<path d="M${pl},${Y(v).toFixed(1)}H${w - pr}" style="stroke:var(--linea);stroke-dasharray:2 4;fill:none"/>` +
            t(pl - 6, Y(v) + 4, fmt(v), 'end'),
        )
        .join('')
    : '';
  return `<svg class="${conEjes ? 'grafico' : 'spark'}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${eje}${conEjes ? `<path d="${d}L${x1.toFixed(1)},${h - pb}L${pl},${h - pb}Z" style="fill:var(--area)"/>${cero && mn < 0 && mx > 0 ? `<path d="M${pl},${Y(0).toFixed(1)}H${w - pr}" style="stroke:var(--tx2);stroke-width:1;fill:none"/>` : ''}` : ''}<path d="${d}" style="fill:none;stroke:var(--ac-lin)" stroke-width="${conEjes ? 2.6 : 2}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="${conEjes ? 5 : 3}" style="fill:var(--ac-lin)"/>${conEjes ? t(pl, h - 6, esc(vals[0].x || ''), 'start') + t(w - pr, h - 6, esc(ul.x || ''), 'end') : ''}</svg>`;
}
// e1RM máximo de cada día que se hizo el ejercicio
function serieE1(ej) {
  const m = new Map(),
    rs = regsDe(ej),
    con = conRir(rs);
  for (const r of rs) {
    const v = Math.max(...deFuerza(r).map((s) => e1s(s, con)));
    m.set(r.fecha, Math.max(m.get(r.fecha) || 0, v));
  }
  return [...m].sort().map(([x, y]) => ({ x: fCorta(x), y, fecha: x }));
}
