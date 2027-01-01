/* ================= EL TÍO: de frente y de espaldas, quieto =================
   Dos dibujos (tio/delante.webp y detras.webp) y un mapa por dibujo que dice qué músculo es cada píxel
   (rojo = músculo × 30, verde = cuánto). Cada músculo se tiñe con el color que toque, sin perder el sombreado. */
'use strict';
const TIO_MUS = ['', 'pecho', 'hombro', 'biceps', 'triceps', 'core', 'espalda', 'pierna'];
const tio = (() => {
  const V = {};
  const saca = (src) =>
    new Promise((ok, mal) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = i.width;
        c.height = i.height;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(i, 0, 0);
        ok(x.getImageData(0, 0, i.width, i.height));
      };
      i.onerror = mal;
      i.src = src;
    });
  let listo;
  const cargar = () =>
    (listo ||= Promise.all(
      ['delante', 'detras'].map(async (v) => {
        const [a, m] = await Promise.all([saca(`tio/${v}.webp?v=3`), saca(`tio/${v}-mapa.webp?v=3`)]);
        V[v] = { w: a.width, h: a.height, a: a.data, m: m.data };
      }),
    ).catch((e) => {
      listo = null;
      throw e;
    }));
  function pinta(cv, v, o) {
    const d = V[v];
    cv.width = d.w;
    cv.height = d.h;
    const x = cv.getContext('2d'),
      im = x.createImageData(d.w, d.h),
      q = im.data,
      col = TIO_MUS.map((g) => {
        const c = g && o.colorDe(g);
        return c ? _rgb(c) : null;
      });
    for (let i = 0; i < q.length; i += 4) {
      let r = d.a[i],
        g = d.a[i + 1],
        b = d.a[i + 2];
      const k = Math.round(d.m[i] / 30),
        c = col[k];
      q[i + 3] = d.a[i + 3];
      {
        const l = ((r + g + b) / 3) * 0.5;
        r = l * 1.06;
        g = l * 0.95;
        b = l * 0.86;
      }
      if (c) {
        const w = d.m[i + 1] / 255,
          t = (d.a[i] + d.a[i + 1] + d.a[i + 2]) / 3 / 172,
          h = Math.max(0, t - 0.93) * 1.5,
          z = (u) => (t < 0.93 ? u * Math.pow(t / 0.93, 1.25) : u + (255 - u) * Math.min(0.75, h));
        r += (z(c[0]) - r) * w;
        g += (z(c[1]) - g) * w;
        b += (z(c[2]) - b) * w;
      }
      q[i] = r;
      q[i + 1] = g;
      q[i + 2] = b;
    }
    x.putImageData(im, 0, 0);
  }
  return {
    cargar,
    async montar(el, o) {
      if (!el.querySelector('canvas'))
        el.innerHTML = '<canvas width="332" height="820"></canvas><canvas width="341" height="820"></canvas>';
      el.classList.add('tio');
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', o.nombre || 'Tu cuerpo, de frente y de espaldas');
      const cs = [...el.querySelectorAll('canvas')];
      cs.forEach((c, i) => {
        const v = i ? 'detras' : 'delante';
        c.onclick = !o.tocar
          ? null
          : (e) => {
              const d = V[v];
              if (!d) return;
              const r = c.getBoundingClientRect(),
                X = Math.round(((e.clientX - r.left) / r.width) * d.w),
                Y = Math.round(((e.clientY - r.top) / r.height) * d.h);
              let g = '',
                b = 30;
              for (let y = -28; y <= 28; y += 4)
                for (let x = -28; x <= 28; x += 4) {
                  const px = X + x,
                    py = Y + y,
                    di = Math.hypot(x, y);
                  if (px < 0 || py < 0 || px >= d.w || py >= d.h || di >= b) continue;
                  const k = d.m[(py * d.w + px) * 4];
                  if (k) {
                    b = di;
                    g = TIO_MUS[Math.round(k / 30)];
                  }
                }
              if (g) o.tocar(g);
            };
      });
      try {
        await cargar();
        cs.forEach((c, i) => pinta(c, i ? 'detras' : 'delante', o));
      } catch {
        el.innerHTML = '<p class="texto">Sin conexión no se puede cargar el dibujo.</p>';
      }
    },
    /* el mismo cuerpo hecho de puntos, para los resúmenes */
    puntos(vista) {
      const d = V[vista];
      if (!d) return null;
      const out = [],
        e = 205 / d.h;
      let k = 0;
      for (let y = 3; y < 205; y += 2.75, k++)
        for (let x = 50 - Math.ceil((d.w * e) / 2 / 3.2) * 3.2 + (k % 2 ? 1.6 : 0); x < 95; x += 3.2) {
          const px = Math.round((x - 50) / e + d.w / 2),
            py = Math.round(y / e);
          if (px < 0 || py < 0 || px >= d.w || py >= d.h) continue;
          const i = (py * d.w + px) * 4;
          if (d.a[i + 3] > 128) out.push([x, y, TIO_MUS[Math.round(d.m[i] / 30)]]);
        }
      return out;
    },
  };
})();
const ponCuerpo = (el, o) => {
  if (el) tio.montar(el, o);
};
