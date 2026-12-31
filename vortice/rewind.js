/* ================= TU RESUMEN EN MOVIMIENTO =================
   Todo se dibuja en un lienzo en función del segundo de la escena: así se puede parar, saltar o fotografiar.
   Cada escena: { dur, entra, clara, texto, golpes, pinta(c, t) }. Coordenadas: x = 0 en el centro, ancho útil de −195 a 195. */
'use strict';
const RW = (() => {
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    tr = (t, a, b) => cl((t - a) / (b - a)),
    lerp = (a, b, k) => a + (b - a) * k;
  const sal = (k) => 1 - (1 - k) ** 4,
    ent = (k) => k * k * k,
    io = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
    rebote = (k) => (k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2);
  const azar = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const TAU = Math.PI * 2;
  let P,
    FT,
    FX,
    G,
    grano,
    IMG = {},
    digs = new Map(); // paleta, letras, medidas, textura
  const mz = (a, b, k) => _aHex(_mez(_rgb(a), _rgb(b), k));
  const rgba = (h, a) => {
    const [r, g, b] = _rgb(h);
    return `rgba(${r},${g},${b},${a})`;
  };

  function prepara(el) {
    const cs = getComputedStyle(el),
      v = (n) => {
        const x = cs.getPropertyValue(n).trim();
        return /^#[0-9a-f]{3}$/i.test(x) ? '#' + [...x.slice(1)].map((y) => y + y).join('') : x.slice(0, 7);
      };
    P = {
      bg: v('--bg'),
      sup: v('--sup'),
      sup2: v('--sup2'),
      li: v('--linea'),
      tx: v('--tx'),
      tx2: v('--tx2'),
      ac: v('--ac'),
      at: v('--ac-tx'),
    };
    P.pi = mz(P.sup2, P.tx2, 0.3);
    P.os = mz(P.bg, '#000000', 0.45);
    FT = cs.getPropertyValue('--f-titulo') || 'sans-serif';
    FX = cs.getPropertyValue('--f-texto') || 'sans-serif';
    digs = new Map();
    if (!grano) {
      grano = document.createElement('canvas');
      grano.width = grano.height = 192;
      const g = grano.getContext('2d'),
        d = g.createImageData(192, 192);
      for (let i = 0; i < 192 * 192; i++) {
        const n = azar(i) * 0.6 + azar((i >> 1) + 900) * 0.4,
          cl2 = n > 0.5;
        d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = cl2 ? 255 : 0;
        d.data[i * 4 + 3] = Math.abs(n - 0.5) * 90;
      }
      g.putImageData(d, 0, 0);
      g.lineWidth = 0.7;
      for (let k = 0; k < 7; k++) {
        g.strokeStyle = k % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.16)';
        g.beginPath();
        let x = azar(k + 5) * 192,
          y = azar(k + 50) * 192;
        g.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += (azar(k * 9 + j) - 0.35) * 44;
          y += (azar(k * 7 + j + 3) - 0.4) * 34;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    }
  }
  const carga = (k, src) =>
    IMG[k] && IMG[k].src.endsWith(src)
      ? Promise.resolve()
      : new Promise((ok) => {
          const i = new Image();
          i.onload = () => {
            IMG[k] = i;
            ok();
          };
          i.onerror = ok;
          i.src = src;
        });

  /* ---------- piezas de piedra ---------- */
  const caja = (c, x, y, w, h, r) => {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
    else c.rect(x, y, w, h);
  };
  const conGrano = (c, a = 1) => {
    c.save();
    c.clip();
    c.globalAlpha *= a;
    c.fillStyle = c.createPattern(grano, 'repeat');
    c.fill();
    c.restore();
  };
  function losa(c, x, y, w, h, col, o = {}) {
    // x, y: esquina de arriba a la izquierda
    if (w <= 0 || h <= 0) return;
    const r = o.r ?? 5,
      g = o.g ?? Math.min(7, h * 0.2);
    if (g > 0.8) {
      caja(c, x, y + g, w, h, r);
      c.fillStyle = mz(col, '#000000', 0.55);
      c.fill();
    }
    const d = c.createLinearGradient(x, y, x + w * 0.25, y + h);
    d.addColorStop(0, mz(col, '#FFFFFF', 0.16));
    d.addColorStop(0.35, col);
    d.addColorStop(1, mz(col, '#000000', 0.2));
    caja(c, x, y, w, h, r);
    c.fillStyle = d;
    c.fill();
    if (h > 9) conGrano(c, 0.8);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fillRect(x + r, y, Math.max(0, w - 2 * r), Math.min(1, h * 0.1));
  }
  function esquirlas(c, x, y, t, n, sem, o = {}) {
    // t: segundos desde el golpe
    const vida = o.vida || 1.1;
    if (t <= 0 || t > vida) return;
    const k = t / vida,
      f = o.f || 230;
    for (let i = 0; i < n; i++) {
      const a = o.arriba ? -Math.PI * (0.08 + 0.84 * azar(sem + i)) : TAU * azar(sem + i),
        v = f * (0.35 + azar(sem + i * 3.3) * 0.9),
        px = x + (o.ancho || 0) * (azar(sem + i * 5.1) - 0.5) + Math.cos(a) * v * t * (1 - k * 0.35),
        py = y + Math.sin(a) * v * t + 330 * t * t,
        z = (1.5 + azar(sem + i * 7.7) * 5) * (1 - k * 0.5);
      c.save();
      c.translate(px, py);
      c.rotate(azar(sem + i) * 6 + t * 9 * (azar(sem + i * 2) - 0.5));
      c.globalAlpha *= 1 - k * k;
      c.fillStyle = i % 4 === 0 ? P.ac : i % 2 ? P.pi : mz(P.pi, P.tx, 0.35);
      c.beginPath();
      c.moveTo(-z, -z * 0.5);
      c.lineTo(z * 0.5, -z * 0.8);
      c.lineTo(z, z * 0.4);
      c.lineTo(-z * 0.3, z * 0.7);
      c.fill();
      c.restore();
    }
  }
  const aro = (c, x, y, k, r, col, g = 1.5) => {
    if (k <= 0 || k >= 1) return;
    c.save();
    c.globalAlpha *= (1 - k) * 0.9;
    c.strokeStyle = col;
    c.lineWidth = g;
    c.beginPath();
    c.arc(x, y, r * sal(k), 0, TAU);
    c.stroke();
    c.restore();
  };
  const temblor = (t, ts, amp = 6) => {
    let s = 0;
    for (const [a, b = 1] of ts) {
      const d = t - a;
      if (d > 0 && d < 0.5) s += amp * b * Math.exp(-d * 11) * Math.sin(d * 62);
    }
    return s;
  };
  function luz(c, x, y, r, col, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const fondo = (c, col) => {
    c.fillStyle = col;
    c.fillRect(-G.W / 2 - 40, -40, G.W + 80, G.H + 80);
  };
  /* polvo en el aire, siempre muy leve */
  function polvo(c, t, col = P.ac, n = 22) {
    c.save();
    for (let i = 0; i < n; i++) {
      const x = ((azar(i) * G.W + t * (5 + azar(i + 40) * 11)) % G.W) - G.W / 2,
        y = (((azar(i + 9) * G.H - t * (4 + azar(i + 70) * 9)) % G.H) + G.H) % G.H;
      c.globalAlpha = 0.1 + 0.22 * azar(i + 3) * (0.6 + 0.4 * Math.sin(t * 1.4 + i));
      c.fillStyle = col;
      const z = 0.7 + azar(i + 20) * 1.3;
      c.fillRect(x, y, z, z);
    }
    c.restore();
  }

  /* ---------- letras ---------- */
  const letra = (c, z, w = 600, fam = FT) => {
    c.font = `${w} ${z}px ${fam}`;
  };
  function txt(c, s, x, y, z, o = {}) {
    letra(c, z, o.w, o.fam);
    c.textAlign = o.al || 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = o.col || P.tx;
    if (o.max) while (c.measureText(s).width > o.max && s.length > 3) s = s.replace(/…$/, '').slice(0, -1).trimEnd() + '…';
    c.fillText(s, x, y);
    return c.measureText(s).width;
  }
  const parte = (c, s, z, w, fam, max) => {
    letra(c, z, w, fam);
    const l = [];
    let a = '';
    for (const p of s.split(' ')) {
      const b = a ? a + ' ' + p : p;
      if (a && c.measureText(b).width > max) {
        l.push(a);
        a = p;
      } else a = b;
    }
    if (a) l.push(a);
    return l;
  };
  /* frase que sube palabra a palabra desde detrás de su renglón; devuelve la altura que ocupa */
  function frase(c, s, y, z, t, o = {}) {
    const w = o.w || 600,
      fam = o.fam || FT,
      max = o.max || 340;
    if (z >= 24 && z <= 30 && !o.max) {
      letra(c, z, w, fam);
      while (z > 19 && c.measureText(s).width > max) letra(c, --z, w, fam);
    }
    const l = parte(c, s, z, w, fam, max),
      alto = z * (o.lh || 1.18);
    let n = 0;
    letra(c, z, w, fam);
    const esp = c.measureText(' ').width;
    l.forEach((r, i) => {
      letra(c, z, w, fam);
      const tot = c.measureText(r).width;
      let x = (o.x || 0) - (o.al === 'left' ? 0 : tot / 2);
      const by = y + i * alto;
      c.save();
      c.beginPath();
      c.rect(-G.W, by - z * 1.02, G.W * 2, z * 1.32);
      c.clip();
      for (const p of r.split(' ')) {
        const k = sal(tr(t, n * 0.055, n * 0.055 + 0.55));
        c.globalAlpha = (o.a ?? 1) * k;
        txt(c, p, x, by + (1 - k) * z * 1.1, z, { ...o, w, fam, al: 'left', max: 0 });
        x += c.measureText(p).width + esp;
        n++;
      }
      c.restore();
    });
    return l.length * alto;
  }
  /* cifras talladas: cada dígito se hace una vez y se reutiliza */
  function digito(ch, z, col) {
    const k = ch + z + col;
    if (digs.has(k)) return digs.get(k);
    const e = 2.5,
      q = document.createElement('canvas'),
      m = q.getContext('2d');
    letra(m, z, 800);
    const w = Math.ceil(m.measureText(ch).width) + 2,
      h = Math.ceil(z * 1.12),
      g = Math.max(2, Math.round(z * 0.045));
    q.width = (w + 4) * e;
    q.height = (h + g) * e;
    m.scale(e, e);
    letra(m, z, 800);
    m.textBaseline = 'alphabetic';
    const b = z * 0.86;
    const cara = document.createElement('canvas');
    cara.width = q.width;
    cara.height = q.height;
    const u = cara.getContext('2d');
    u.scale(e, e);
    letra(u, z, 800);
    u.fillStyle = '#fff';
    u.fillText(ch, 1, b);
    u.globalCompositeOperation = 'source-atop';
    const d = u.createLinearGradient(0, z * 0.1, z * 0.2, z);
    d.addColorStop(0, mz(col, '#FFFFFF', 0.3));
    d.addColorStop(0.45, col);
    d.addColorStop(1, mz(col, '#000000', 0.26));
    u.fillStyle = d;
    u.fillRect(0, 0, w + 4, h + g);
    u.fillStyle = u.createPattern(grano, 'repeat');
    u.fillRect(0, 0, w + 4, h + g);
    m.fillStyle = mz(col, '#000000', 0.62);
    for (let i = g; i > 0; i--) m.fillText(ch, 1, b + i);
    m.drawImage(cara, 0, 0, w + 4, h + g);
    const r = { q, w: w - 2, W: w + 4, H: h + g, b };
    digs.set(k, r);
    return r;
  }
  const anchoTalla = (s, z, col) => [...s].reduce((a, ch) => a + digito(ch, z, col).w - z * 0.015, 0);
  function talla(c, s, x, y, z, col = P.tx, cada) {
    let px = x - anchoTalla(s, z, col) / 2;
    [...s].forEach((ch, i) => {
      const d = digito(ch, z, col);
      c.save();
      if (cada) cada(i, px + d.w / 2);
      c.drawImage(d.q, px - 1, y - d.b, d.W, d.H);
      c.restore();
      px += d.w - z * 0.015;
    });
  }
  const cabe = (s, z, max, col = P.tx) => {
    const w = anchoTalla(s, z, col);
    return w > max ? Math.floor((z * max) / w) : z;
  };

  /* ---------- escenas ---------- */
  /* el estilo Desierto trae paisaje: va quieto y la cámara se acerca, en vez de girar */
  function paisaje(c, i, s, a) {
    const z = 1.02 + Math.max(0, s - 1.25) * 0.22,
      k = Math.max(G.W / i.width, G.H / i.height) * z,
      w = i.width * k,
      h = i.height * k;
    c.save();
    c.globalAlpha *= a;
    c.drawImage(i, -w / 2, (G.H - h) * 0.6, w, h);
    c.restore();
    const g = c.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, rgba(P.bg, 0.75));
    g.addColorStop(0.3, rgba(P.bg, 0.25));
    g.addColorStop(0.62, rgba(P.bg, 0.3));
    g.addColorStop(1, rgba(P.bg, 0.92));
    c.fillStyle = g;
    c.fillRect(-G.W / 2 - 40, -40, G.W + 80, G.H + 80);
  }
  function roca(c, x, y, s, giro, a, abre) {
    const pa = piel().paisaje && (abre ? IMG.abierto : IMG.sala);
    if (pa) return paisaje(c, pa, s, a);
    const i = IMG.roca;
    if (!i) return;
    const q = i.width / 1200,
      ex = 900 * q,
      ey = 436 * q;
    c.save();
    c.globalAlpha *= a;
    c.translate(x, y);
    c.rotate(giro);
    c.scale(s / q, s / q);
    c.drawImage(i, -ex, -ey);
    c.restore();
    const R = 292 * s,
      g = c.createRadialGradient(x, y, R * 0.3, x, y, R);
    g.addColorStop(0, rgba(P.bg, 0));
    g.addColorStop(1, P.bg);
    c.fillStyle = g;
    c.fillRect(x - R * 6, y - R * 6, R * 12, R * 12);
  }

  function portada(S, an, nom) {
    const s = an ? S.p : nom,
      ts = an ? [...s].map((_, i) => 0.75 + i * 0.2) : [0.8],
      sub = an ? 'Tu año, entreno a entreno' : 'Tu mes, entreno a entreno';
    return {
      dur: 4.8,
      entra: 'nada',
      texto: `Tu resumen de ${s}`,
      golpes: ts,
      pinta(c, t) {
        fondo(c, P.bg);
        const y = G.M - 20,
          k = sal(tr(t, 0, 2.6)),
          fin = ent(tr(t, 4.2, 4.8));
        roca(c, 0, y - 20, lerp(5.2, 1.45, k) + t * 0.02 + fin * 3, lerp(-2.4, 0, k) + t * 0.03, sal(tr(t, 0, 0.5)) * 0.9, true);
        polvo(c, t);
        c.save();
        c.translate(
          temblor(
            t,
            ts.map((x) => [x]),
            7,
          ) * 0.5,
          temblor(
            t,
            ts.map((x) => [x]),
            7,
          ),
        );
        const z = cabe(s, an ? 138 : 84, 330);
        ts.forEach((a) => aro(c, an ? (ts.indexOf(a) - 1.5) * z * 0.6 : 0, y + z * 0.3, tr(t, a, a + 0.7), 150, P.ac));
        talla(c, s, 0, y + z * 0.32, z, P.tx, (i) => {
          const a = ts[an ? i : 0],
            q = ent(tr(t, a - 0.3, a));
          c.globalAlpha = tr(t, a - 0.3, a - 0.16);
          if (q < 1) c.translate(0, (q - 1) * 330);
        });
        ts.forEach((a, i) =>
          esquirlas(c, an ? (i - 1.5) * z * 0.6 : 0, y + z * 0.34, t - a, an ? 11 : 26, i * 50 + 7, { arriba: true, ancho: an ? 50 : 250 }),
        );
        c.restore();
        frase(c, sub, y + z * 0.32 + 52, 20, t - 1.75, { col: P.tx });
        if (S.sigue) frase(c, 'y aún no ha terminado', y + z * 0.32 + 80, 15, t - 2.3, { col: P.tx2, fam: FX, w: 500 });
      },
    };
  }

  /* el calendario: vuelo rápido por los meses, la cámara se abre y entonces se rellenan todos los días de golpe */
  function constancia(S, an) {
    const y0 = +S.p.slice(0, 4),
      ms = an ? [...Array(12).keys()] : [+S.p.slice(5) - 1],
      cel = an ? 14 : 42,
      mw = 7 * cel,
      sepx = 20,
      cab = an ? 13 : 0;
    const bloque = ms.map((m, i) => {
      const h0 = (new Date(y0, m, 1).getDay() + 6) % 7,
        nd = new Date(y0, m + 1, 0).getDate(),
        cx = an ? ((i % 3) - 1) * (mw + sepx) : 0,
        cy = an ? Math.floor(i / 3) * (6 * cel + cab + 10) : 0;
      return { m, nd, h0, cx, cy };
    });
    const alto = an ? 4 * (6 * cel + cab + 10) - 10 : 6 * cel,
      pos = (b, d) => [b.cx - mw / 2 + (((b.h0 + d - 1) % 7) + 0.5) * cel, b.cy + cab + (Math.floor((b.h0 + d - 1) / 7) + 0.5) * cel];
    const dias = S.fechas.map((f) => ({ b: bloque[an ? +f.slice(5, 7) - 1 : 0], d: +f.slice(8) })),
      act = [...new Set(dias.map((x) => x.b))],
      VUELO = 2.7,
      ini = an ? VUELO + 0.55 : 0.9,
      llena = an ? cl(dias.length * 0.075, 0.7, 2.3) : Math.min(2.6, dias.length * 0.2);
    dias.forEach((x, i) => {
      x.t = ini + (llena * i) / dias.length;
    });
    const lleno = ini + llena + 0.15,
      dur = lleno + 3.2;
    /* de enero a diciembre haciendo eses */
    const cam = (t) => {
      if (!an) return { x: 0, y: alto / 2, z: 1 };
      const k = lerp(tr(t, 0.1, VUELO), io(tr(t, 0.1, VUELO)), 0.6),
        a = io(tr(t, VUELO - 0.35, VUELO + 0.65));
      return {
        x: lerp(-Math.cos(k * 3 * Math.PI) * (mw + sepx) * 0.92, 0, a),
        y: lerp(lerp(3 * cel + cab, alto - 3 * cel, k), alto / 2, a),
        z: lerp(2.5, 1, a),
      };
    };
    const sem = Math.max(1, (dias_(S.fechas[0], S.fechas[S.fechas.length - 1]) + 1) / 7),
      media = S.fechas.length / sem,
      pie = S.fechas.length > 3 && sem >= 2 ? `Unos ${f(media, 1)} por semana` : '';
    const cua = new Map(dias.map((x) => [x.b.m * 40 + x.d, x]));
    return {
      dur,
      entra: 'espiral',
      texto: `${S.fechas.length} días de entreno. ${pie}`,
      golpes: [lleno],
      pinta(c, t) {
        fondo(c, P.bg);
        luz(c, 0, G.M + 40, 330, P.ac, 0.1 * sal(tr(t, lleno - 0.4, lleno + 0.8)));
        const arr = G.A + 104,
          hueco = G.B - arr,
          base = Math.min(1, hueco / alto),
          my = arr + hueco / 2;
        const C = cam(t),
          z = C.z * base;
        c.save();
        c.beginPath();
        c.rect(-G.W / 2, arr - 14, G.W, G.H);
        c.clip();
        c.translate(0, my);
        c.scale(z, z);
        c.translate(-C.x, -C.y);
        for (const b of bloque) {
          if (an)
            txt(c, NOM_MES[b.m].slice(0, 3), b.cx - mw / 2 + 1, b.cy + 7, 8.5, {
              al: 'left',
              fam: FX,
              w: 600,
              col: act.includes(b) ? P.tx : P.tx2,
            });
          for (let d = 1; d <= b.nd; d++) {
            const [x, y] = pos(b, d),
              q = cua.get(b.m * 40 + d),
              r = cel * 0.42,
              ap = an ? 1 : sal(tr(t, 0.15 + d * 0.012, 0.5 + d * 0.012));
            if (Math.abs((x - C.x) * z) > G.W / 2 + 40) continue;
            c.fillStyle = P.sup2;
            caja(c, x - r * ap, y - r * ap, 2 * r * ap, 2 * r * ap, cel * 0.14);
            c.fill();
            if (q && t > q.t - 0.22) {
              const k = tr(t, q.t - 0.22, q.t),
                e = lerp(2.4, 1, ent(k)),
                o = t > lleno ? Math.max(0, 1 - Math.abs((t - lleno - 0.1) * 420 - (x + 190 + y * 0.6)) / 70) : 0,
                w = r * e * (1 + o * 0.22);
              c.globalAlpha = k;
              caja(c, x - w, y - w, 2 * w, 2 * w, cel * 0.16);
              const g = c.createLinearGradient(x - w, y - w, x + w, y + w);
              g.addColorStop(0, mz(P.ac, '#FFFFFF', 0.28 + o * 0.5));
              g.addColorStop(1, mz(P.ac, '#000000', 0.14));
              c.fillStyle = g;
              c.fill();
              c.globalAlpha = 1;
              aro(c, x, y, tr(t, q.t, q.t + 0.55), cel * 1.25, P.ac, cel * 0.06);
            }
          }
        }
        c.restore();
        frase(c, 'Así se ve tu constancia', G.A + 26, 25, t - 0.3);
        const n = dias.filter((x) => t >= x.t).length;
        c.globalAlpha = tr(t, ini - 0.3, ini);
        const nn = String(n);
        letra(c, 19, 700);
        const w1 = c.measureText(nn).width,
          res = n === 1 ? ' día de entreno' : ' días de entreno';
        letra(c, 16, 500, FX);
        const w2 = c.measureText(res).width;
        txt(c, nn, -(w1 + w2) / 2, G.A + 58, 19, { al: 'left', w: 700, col: P.ac });
        txt(c, res, -(w1 + w2) / 2 + w1, G.A + 58, 16, { al: 'left', w: 500, fam: FX, col: P.tx });
        c.globalAlpha = 1;
        if (pie) frase(c, pie, G.A + 81, 15, t - lleno - 0.3, { fam: FX, w: 500, col: P.tx2 });
      },
    };
  }

  /* semanas seguidas: el nautilus crece una cámara por semana */
  function semanas(S) {
    const n = S.racha,
      pal = ['Semana.', 'Tras.', 'Semana.'],
      tp = [0.35, 0.75, 1.15],
      ini = 2.35,
      paso = Math.min(0.3, 3 / n),
      fin = ini + n * paso,
      vueltas = Math.min(2.5, Math.max(1.45, 0.9 + n * 0.12)) * TAU,
      dt = vueltas / n,
      b = 0.17,
      r = (a) => Math.exp(b * a);
    return {
      dur: fin + 2.6,
      entra: 'grieta',
      texto: `${n} semanas seguidas entrenando`,
      golpes: [...tp, fin],
      pinta(c, t) {
        fondo(c, P.bg);
        const sube = io(tr(t, 1.7, 2.3)),
          cy = G.M + 4;
        c.save();
        c.translate(
          0,
          temblor(
            t,
            tp.map((x) => [x]),
            8,
          ),
        );
        pal.forEach((p, i) => {
          const k = tr(t, tp[i] - 0.2, tp[i]);
          if (!k) return;
          const e = lerp(2.6, 1, ent(k)),
            z = lerp(56, 25, sube),
            an3 = [-1, 0, 1];
          letra(c, 25, 600);
          const w = pal.map((q) => c.measureText(q).width),
            tot = w[0] + w[1] + w[2] + 14,
            x2 = -tot / 2 + w.slice(0, i).reduce((a, q) => a + q + 7, 0) + w[i] / 2;
          c.save();
          c.globalAlpha = k;
          c.translate(lerp(0, x2, sube), lerp(cy + an3[i] * 66 + 18, G.A + 26, sube));
          c.scale(e, e);
          txt(c, p, 0, 0, z, { w: 700 });
          c.restore();
          esquirlas(c, 0, cy + an3[i] * 66 + 10, t - tp[i], 16, 80 * i + 3, { ancho: 210 });
        });
        c.restore();
        if (t < ini - 0.3) return;
        const q = cl((t - ini) / paso, 0, n),
          va = sal(tr(t, ini - 0.3, ini + 0.2)),
          R = Math.min(172, (G.B - G.A) * 0.25),
          ang = Math.max(dt, q * dt),
          esc = R / r(ang),
          cx = -R * 0.13,
          yy = G.A + 66 + R * 1.16;
        luz(c, cx, yy, R * 2, P.ac, 0.13 * va);
        c.save();
        c.translate(cx, yy);
        c.scale(esc * va, esc * va);
        c.rotate(-ang + 0.5 + (t - ini) * 0.02);
        for (let k = 0; k < Math.ceil(q); k++) {
          const a0 = k * dt,
            a1 = Math.min(ang, (k + 1) * dt),
            ult = k === Math.ceil(q) - 1,
            pts = Math.max(3, Math.ceil((a1 - a0) / 0.12));
          if (a1 <= a0) continue;
          c.beginPath();
          for (let j = 0; j <= pts; j++) {
            const a = lerp(a0, a1, j / pts);
            c.lineTo(Math.cos(a) * r(a), Math.sin(a) * r(a));
          }
          for (let j = pts; j >= 0; j--) {
            const a = lerp(a0, a1, j / pts),
              ri = a > TAU ? r(a - TAU) : 0.12;
            c.lineTo(Math.cos(a - 0.16) * ri, Math.sin(a - 0.16) * ri);
          }
          c.closePath();
          const m = r(a1),
            g = c.createRadialGradient(0, 0, m * 0.25, 0, 0, m),
            col = ult ? P.ac : mz(P.pi, P.ac, 0.12 + (0.5 * k) / n);
          g.addColorStop(0, mz(col, '#000000', 0.55));
          g.addColorStop(0.75, col);
          g.addColorStop(1, mz(col, '#FFFFFF', 0.3));
          c.fillStyle = g;
          c.fill();
          c.lineWidth = 1.6 / esc;
          c.strokeStyle = P.bg;
          c.stroke();
        }
        c.restore();
        const num = String(Math.max(1, Math.ceil(q))),
          pu = 1 + 0.12 * (1 - tr(t, fin, fin + 0.4)) * (t > fin ? 1 : 0),
          ny = Math.min(G.B - 58, yy + R * 1.16 + 92);
        c.save();
        c.globalAlpha = va;
        c.translate(0, ny);
        c.scale(pu, pu);
        talla(c, num, 0, 0, 96, P.tx);
        c.restore();
        aro(c, cx, yy, tr(t, fin, fin + 0.8), R * 2.1, P.ac, 2);
        esquirlas(c, cx, yy, t - fin, 26, 400, { f: 300 });
        frase(c, 'semanas seguidas entrenando', ny + 34, 17, t - fin - 0.1, { fam: FX, w: 600 });
        if (S.rachaIni) frase(c, `desde el ${fCorta(S.rachaIni)}`, ny + 57, 15, t - fin - 0.4, { fam: FX, w: 500, col: P.tx2 });
      },
    };
  }

  /* cada entreno es un bloque que cae en su día */
  function dias7(S) {
    const NOM = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'],
      mx = Math.max(...S.sem),
      gana = S.sem.map((v, i) => (v === mx ? i : -1)).filter((i) => i >= 0),
      N = S.fechas.length,
      cu = Array(7).fill(0),
      paso = Math.min(0.12, 2.6 / N);
    const bl = S.fechas.map((x, i) => {
        const d = (new Date(x + 'T12:00').getDay() + 6) % 7;
        return { d, n: cu[d]++, t: 0.75 + i * paso };
      }),
      fin = 0.75 + N * paso + 0.3;
    const tit =
        gana.length === 1
          ? `Tu día es el ${NOM[gana[0]]}`
          : gana.length === 2
            ? `Tus días: ${NOM[gana[0]]} y ${NOM[gana[1]]}`
            : 'No perdonas ningún día',
      pie = gana.length <= 2 ? `${gana.length === 1 ? mx : `${mx} y ${mx}`} de tus ${N} entrenos` : `${N} entrenos repartidos`;
    return {
      dur: fin + 3,
      entra: 'columnas',
      texto: `${tit}. ${pie}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, mz(P.bg, P.sup, 0.8));
        const suelo = G.B - 46,
          arr = G.A + 118,
          h = Math.min(46, (suelo - arr) / mx),
          w = 43,
          sx = 49,
          on = sal(tr(t, fin, fin + 0.5));
        gana.length <= 2 &&
          gana.forEach((g) => {
            const x = (g - 3) * sx,
              l = c.createLinearGradient(0, arr - 60, 0, suelo);
            l.addColorStop(0, rgba(P.ac, 0));
            l.addColorStop(1, rgba(P.ac, 0.22 * on));
            c.fillStyle = l;
            c.beginPath();
            c.moveTo(x - 24, suelo);
            c.lineTo(x + 24, suelo);
            c.lineTo(x + 46, arr - 60);
            c.lineTo(x - 46, arr - 60);
            c.fill();
          });
        c.fillStyle = P.li;
        c.fillRect(-172, suelo + 3, 344 * sal(tr(t, 0.3, 0.9)), 2);
        ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach((q, i) => {
          const g = gana.includes(i) && gana.length <= 2;
          c.globalAlpha = sal(tr(t, 0.3 + i * 0.05, 0.7 + i * 0.05));
          txt(c, q, (i - 3) * sx, suelo + 28, 16, { fam: FX, w: g ? 700 : 500, col: g && on > 0.5 ? P.ac : P.tx2 });
          c.globalAlpha = 1;
        });
        for (const q of bl) {
          if (t < q.t - 0.34) continue;
          const k = ent(tr(t, q.t - 0.34, q.t)),
            y = suelo - (q.n + 1) * h,
            g = gana.includes(q.d) && gana.length <= 2,
            ap = t > q.t ? 1 - 0.22 * Math.exp(-(t - q.t) * 12) : 1;
          losa(
            c,
            (q.d - 3) * sx - w / 2,
            lerp(y - G.H * 0.75, y, k) + (1 - ap) * h,
            w,
            (h - 3) * ap,
            mz(P.pi, g ? P.ac : P.pi, g ? on : 0),
            { r: 4, g: Math.min(3, h * 0.12) },
          );
        }
        if (t < fin) frase(c, '¿Qué día fallas menos?', G.A + 30, 25, t - 0.2, { a: 1 - tr(t, fin - 0.25, fin) });
        else frase(c, tit, G.A + 30, 27, t - fin);
        frase(c, pie, G.A + 62, 16, t - fin - 0.3, { fam: FX, w: 500, col: P.tx2 });
        gana.length <= 2 &&
          gana.forEach((g) => {
            esquirlas(c, (g - 3) * sx, suelo - mx * h, t - fin, 16, 900 + g, { arriba: true });
            c.globalAlpha = on;
            txt(c, String(mx), (g - 3) * sx, suelo - mx * h - 13 + (1 - on) * 14, 22, { w: 700, col: P.ac });
            c.globalAlpha = 1;
          });
      },
    };
  }

  /* músculos: los brazos de la espiral crecen según las series */
  function musculos(S) {
    const l = S.mo.slice(0, 7),
      n = l.length,
      mx = l[0][1],
      ab = TAU / n,
      orden = l.map((x, i) => ({ g: x[0], v: x[1], i })),
      ini = 0.7,
      fin = 2.7,
      nom = l.slice(0, 3).map((x) => nombreGrupo(x[0]).toLowerCase()),
      tx = nom.length > 1 ? nom.slice(0, -1).join(', ') + ' y ' + nom[nom.length - 1] : nom[0];
    const cier = tx[0].toUpperCase() + tx.slice(1);
    return {
      dur: 6.6,
      entra: 'espiral',
      texto: `Lo que más has trabajado: ${tx}. ${l.map((x) => `${nombreGrupo(x[0])}, ${x[1]} series`).join('. ')}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, P.bg);
        const R = Math.min(142, (G.B - G.A - 215) / 2),
          y = Math.max(G.A + 92 + R, G.M - 26),
          gi = lerp(-3.6, 0, sal(tr(t, 0.3, fin))) + t * 0.012 - Math.PI / 2 - 0.55,
          tw = 0.85;
        luz(c, 0, y, R * 2.1, P.ac, 0.12);
        polvo(c, t);
        for (const k of [0.4, 0.7, 1]) {
          c.strokeStyle = rgba(P.tx2, 0.16);
          c.lineWidth = 1;
          c.beginPath();
          c.arc(0, y, R * k, 0, TAU * sal(tr(t, 0.2, 1.2)));
          c.stroke();
        }
        orden
          .slice()
          .reverse()
          .forEach((o) => {
            const k = rebote(tr(t, ini + o.i * 0.13, ini + o.i * 0.13 + 1)),
              r = R * (0.2 + (0.8 * o.v) / mx) * k;
            if (r <= 1) return;
            const a0 = gi + o.i * ab,
              col = o.i < 3 ? mz(P.pi, P.ac, [1, 0.72, 0.5][o.i]) : P.pi,
              M = 14;
            c.save();
            c.translate(0, y);
            c.beginPath();
            for (let j = 0; j <= M; j++) {
              const q = (j / M) * r,
                a = a0 + (tw * q) / R;
              c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
            }
            const fa = a0 + (tw * r) / R;
            for (let j = 0; j <= 10; j++) {
              const a = fa + (ab * 0.93 * j) / 10;
              c.lineTo(Math.cos(a) * r * (1 - 0.13 * (j / 10) ** 2), Math.sin(a) * r * (1 - 0.13 * (j / 10) ** 2));
            }
            for (let j = M; j >= 0; j--) {
              const q = (j / M) * r * 0.87,
                a = a0 + ab * 0.93 + (tw * q) / R;
              c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
            }
            c.closePath();
            const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
            g.addColorStop(0, mz(col, '#000000', 0.62));
            g.addColorStop(0.8, col);
            g.addColorStop(1, mz(col, '#FFFFFF', 0.35));
            c.fillStyle = g;
            c.fill();
            conGrano(c, 0.7);
            c.lineWidth = 1;
            c.strokeStyle = rgba('#FFFFFF', 0.2);
            c.stroke();
            c.restore();
          });
        orden.forEach((o) => {
          const k = sal(tr(t, fin - 0.5 + o.i * 0.07, fin + o.i * 0.07));
          if (!k) return;
          const r = R * (0.2 + (0.8 * o.v) / mx),
            a = gi + o.i * ab + (tw * r) / R + ab * 0.46,
            d = Math.max(r, R * 0.5) + 25,
            x = cl(Math.cos(a) * (d + 8), -154, 154),
            yy = y + Math.sin(a) * d;
          c.save();
          c.globalAlpha = k;
          c.shadowColor = P.bg;
          c.shadowBlur = 8;
          txt(c, nombreGrupo(o.g), x, yy, 13.5, { fam: FX, w: 600, col: o.i < 3 ? P.tx : P.tx2 });
          txt(c, String(o.v), x, yy + 16, 13.5, { fam: FX, w: 700, col: o.i < 3 ? P.ac : P.tx2 });
          c.restore();
        });
        frase(c, 'Lo que más has trabajado', G.A + 26, 25, t - 0.3);
        frase(c, cier, Math.min(G.B - 34, y + R + 74), 27, t - fin - 0.1, { col: P.ac });
        frase(c, 'por número de series', Math.min(G.B - 34, y + R + 74) + 26, 15, t - fin - 0.5, { fam: FX, w: 500, col: P.tx2 });
      },
    };
  }

  /* la carrera: las series de cada ejercicio, día a día */
  function carrera(S) {
    const tot = new Map(),
      hist = new Map();
    for (const r of S.rs) tot.set(r.ej, (tot.get(r.ej) || 0) + normales(r).length);
    const top = [...tot]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((x) => x[0]),
      F = S.fechas;
    top.forEach((id) => {
      let a = 0;
      const nomb = nomEj(id, S.rs.find((r) => r.ej === id).nombre),
        v = F.map((x) => (a += S.rs.filter((r) => r.ej === id && r.fecha === x).reduce((q, r) => q + normales(r).length, 0)));
      hist.set(id, { nomb, v });
    });
    const puesto = F.map((_, i) => top.slice().sort((a, b) => hist.get(b).v[i] - hist.get(a).v[i] || top.indexOf(a) - top.indexOf(b))),
      ini = 0.8,
      fin = 4.6,
      emp = tot.get(top[0]) === tot.get(top[1]),
      g = hist.get(top[0]),
      tit = emp ? 'Los que más has repetido' : 'Uno se ha puesto en cabeza';
    return {
      dur: 7.4,
      entra: 'losa',
      clara: true,
      texto: `${tit}. ${top.map((id) => `${hist.get(id).nomb}, ${tot.get(id)} series`).join('. ')}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, P.ac);
        c.save();
        c.globalAlpha = 0.5;
        c.fillStyle = c.createPattern(grano, 'repeat');
        c.fillRect(-G.W / 2, 0, G.W, G.H);
        c.restore();
        const u = io(tr(t, ini, fin)) * 0.35 + tr(t, ini, fin) * 0.65,
          q = u * (F.length - 1),
          i0 = Math.floor(q),
          i1 = Math.min(F.length - 1, i0 + 1),
          k = q - i0,
          y0 = G.A + 96,
          paso = Math.min(108, (G.B - 24 - y0) / top.length),
          on = sal(tr(t, fin, fin + 0.5)),
          val = (id) => lerp(hist.get(id).v[i0], hist.get(id).v[i1], k),
          mx = Math.max(1, ...top.map(val)),
          lim = Math.max(mx, tot.get(top[0]) * 0.55);
        const desp = (t * 60) % 30;
        c.fillStyle = rgba(P.at, 0.1 * (1 - on));
        for (let x = -210; x < 240; x += 30) c.fillRect(x - desp, y0 - 8, 1.5, paso * top.length);
        top
          .slice()
          .reverse()
          .forEach((id) => {
            const e = sal(tr(t, 0.35 + top.indexOf(id) * 0.07, 0.95 + top.indexOf(id) * 0.07)),
              p = lerp(puesto[i0].indexOf(id), puesto[i1].indexOf(id), io(k)),
              y = y0 + p * paso,
              v = val(id),
              prim = id === top[0],
              h = Math.min(50, paso - 34) * (prim ? 1 + 0.16 * on : 1),
              w = (58 + (282 * v) / lim) * e,
              a = prim ? 1 : 1 - 0.45 * on;
            c.save();
            c.globalAlpha = a;
            txt(c, hist.get(id).nomb, -172, y + 12, 14, { al: 'left', fam: FX, w: 600, col: P.at, max: 340 });
            losa(c, -172, y + 19, w, h, prim ? P.at : mz(P.at, P.ac, 0.28), { r: 6, g: 4 });
            if (e > 0.6) txt(c, String(Math.round(v)), -172 + w - 12, y + 19 + h / 2 + 7.5, 20, { al: 'right', w: 700, col: P.ac });
            if (t < fin && t > ini && w > 90)
              for (let j = 0; j < 3; j++) {
                c.fillStyle = rgba(P.at, 0.28);
                c.fillRect(-172 + w + 6 + ((t * 140 + j * 17) % 26), y + 26 + j * 9, 13 - j * 3, 1.6);
              }
            c.restore();
            if (prim) esquirlas(c, -172 + w, y + 36, t - fin, 18, 60, { f: 200 });
          });
        frase(c, tit, G.A + 26, 25, t - 0.3, { col: P.at });
        const fe = F[Math.round(q)];
        c.globalAlpha = tr(t, 0.7, 1) * (1 - on);
        txt(c, `${+fe.slice(8)} ${NOM_MES[+fe.slice(5, 7) - 1]}`, 0, G.A + 60, 16, { fam: FX, w: 600, col: P.at });
        c.globalAlpha = 1;
        if (!emp)
          frase(c, `${tot.get(top[0])} series de ${g.nomb.charAt(0).toLowerCase() + g.nomb.slice(1)}`, G.A + 60, 16, t - fin - 0.1, {
            fam: FX,
            w: 600,
            col: P.at,
            max: 350,
          });
      },
    };
  }

  /* kilos: bloque a bloque sale una pirámide */
  /* cuánto duran: una esfera de 60 piedras que se enciende minuto a minuto (si pasa de la hora, da otra vuelta) */
  function tiempo(S) {
    const { media, max, n } = S.tiempo,
      ini = 0.7,
      fin = 3.2,
      h = Math.floor(max.min / 60),
      largo = h ? `${h} h${max.min % 60 ? ` ${max.min % 60} min` : ''}` : `${max.min} min`;
    return {
      dur: 6.4,
      entra: 'espiral',
      texto: `Tus entrenos duran ${media} minutos de media. El más largo, ${largo}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, P.bg);
        const R = Math.min(162, (G.B - G.A) * 0.23),
          cy = G.A + 62 + R + Math.max(0, (G.B - G.A - 2 * R - 170) * 0.35),
          q = media * io(tr(t, ini, fin)),
          on = tr(t, fin, fin + 0.6);
        luz(c, 0, cy, R * 1.9, P.ac, 0.06 + 0.14 * tr(t, ini, fin));
        polvo(c, t);
        frase(c, 'Tus entrenos duran', G.A + 26, 23, t - 0.1, { w: 700 });
        for (let i = 0; i < 60; i++) {
          const k = sal(tr(t, 0.1 + i * 0.008, 0.6 + i * 0.008));
          if (!k) continue;
          const gorda = i % 5 === 0,
            la = gorda ? 24 : 17,
            una = cl(q - i),
            dos = cl(q - 60 - i),
            br = Math.max(0, 1 - Math.abs(q - 0.5 - i - (q > 60 ? 60 : 0)) / 2) * (t < fin ? 1 : 0),
            col = mz(mz(P.pi, P.ac, una * (q > 60 ? 0.45 + 0.55 * dos : 0.9)), '#FFFFFF', br * 0.45);
          c.save();
          c.translate(0, cy);
          c.rotate((i / 60) * TAU);
          c.globalAlpha = k;
          losa(c, -4, -R - (1 - k) * 60, 8, la, col, { r: 2, g: 0 });
          c.restore();
        }
        aro(c, 0, cy, on, R * 1.5, P.ac, 2);
        const e = 1 + 0.12 * (1 - sal(on)) * (t > fin ? 1 : 0);
        c.save();
        c.globalAlpha = tr(t, 0.5, 0.8);
        c.translate(0, cy + 22);
        c.scale(e, e);
        talla(c, String(Math.round(q)), 0, 0, 84, P.tx);
        c.restore();
        frase(c, 'minutos', cy + 50, 18, t - 0.7, { col: P.ac });
        const y = cy + R + 54;
        frase(c, 'de media por entreno', y, 17, t - fin, { fam: FX, w: 600 });
        frase(c, `El más largo, ${largo}, el ${fCorta(max.fecha)}`, y + 28, 15, t - fin - 0.4, { fam: FX, w: 500, col: P.tx2 });
        if (n < S.fechas.length) frase(c, `Medido en ${n} entrenos`, y + 50, 14, t - fin - 0.7, { fam: FX, w: 500, col: P.tx2 });
      },
    };
  }
  /* a cuántas repeticiones del fallo te quedas: un pilar por RIR y una marca que se para en tu media */
  function reserva(S) {
    const { n, c: cuenta, media } = S.rir,
      tope = Math.max(...cuenta),
      ini = 0.7,
      sube = 2.2,
      fin = 3.7,
      num = media > 2.95 ? '3+' : media.toFixed(1).replace('.', ',').replace(',0', ''),
      pie =
        media < 0.5
          ? 'Casi siempre hasta el fallo'
          : media < 1.5
            ? 'Te guardas más o menos una repetición'
            : media < 2.5
              ? 'Te guardas un par de repeticiones'
              : 'Te guardas tres repeticiones o más';
    return {
      dur: 7,
      entra: 'columnas',
      texto: `Normalmente vas a RIR ${num}. ${pie}`,
      golpes: [sube, fin],
      pinta(c, t) {
        fondo(c, P.bg);
        const suelo = G.A + (G.B - G.A) * 0.57,
          alto = suelo - G.A - 96,
          paso = 82,
          w = 60,
          X = (v) => (v - 1.5) * paso,
          va = lerp(3, media, io(tr(t, sube, fin))),
          on = tr(t, fin, fin + 0.6);
        luz(c, X(media), suelo - alto * 0.4, 210, P.ac, 0.2 * sal(on));
        polvo(c, t);
        frase(c, 'Normalmente vas a', G.A + 26, 23, t - 0.1, { w: 700 });
        c.save();
        c.translate(0, temblor(t, [[fin, 1]], 5));
        cuenta.forEach((x, i) => {
          const k = sal(tr(t, ini + i * 0.13, ini + 0.9 + i * 0.13)),
            hh = Math.max(6, (alto * x) / tope) * k,
            cerca = t > sube ? cl(1 - Math.abs(va - i)) : 0,
            piedras = Math.max(1, Math.round(hh / 17)),
            a = hh / piedras;
          for (let j = 0; j < piedras; j++)
            losa(c, X(i) - w / 2, suelo - (j + 1) * a + 1, w, a - 2, mz(P.pi, P.ac, 0.12 + 0.8 * cerca), { r: 3, g: 0 });
          c.save();
          c.globalAlpha = k;
          txt(c, `${Math.round((x / n) * 100)} %`, X(i), suelo - hh - 10, 14, { fam: FX, w: 600, col: cerca > 0.5 ? P.tx : P.tx2 });
          txt(c, i === 3 ? '3+' : String(i), X(i), suelo + 30, 18, { w: 700, col: cerca > 0.5 ? P.ac : P.tx2 });
          c.restore();
        });
        c.fillStyle = P.li;
        c.fillRect(-172 * sal(tr(t, 0.3, 0.9)), suelo + 1, 344 * sal(tr(t, 0.3, 0.9)), 2);
        /* la marca */
        const m = tr(t, sube - 0.3, sube);
        if (m) {
          c.save();
          c.globalAlpha = m;
          c.translate(X(va), suelo + 40 + (1 - sal(m)) * 16);
          c.fillStyle = P.ac;
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(9, 14);
          c.lineTo(-9, 14);
          c.closePath();
          c.fill();
          c.restore();
        }
        esquirlas(c, X(media), suelo + 44, t - fin, 18, 71, { f: 200 });
        c.restore();
        const y = suelo + 122 + Math.max(0, (G.B - suelo - 200) * 0.2),
          e = 1 + 0.14 * (1 - sal(on)) * (t > fin ? 1 : 0);
        c.save();
        c.globalAlpha = tr(t, sube, sube + 0.3);
        c.translate(0, y);
        c.scale(e, e);
        talla(c, `RIR ${t >= fin ? num : va.toFixed(1).replace('.', ',')}`, 0, 0, 62, P.tx);
        c.restore();
        frase(c, pie, y + 38, 17, t - fin - 0.1, { fam: FX, w: 600, max: 320 });
        frase(c, `En las ${n} series que has apuntado`, y + 62, 14, t - fin - 0.5, { fam: FX, w: 500, col: P.tx2 });
      },
    };
  }
  function kilos(S) {
    const keops = S.vol >= 10000,
      uni = keops ? 2500 : 500,
      n = Math.max(1, Math.round(S.vol / uni)),
      m = Math.min(n, 120);
    let filas = 1;
    while ((filas * (filas + 1)) / 2 < m) filas++;
    const bl = [];
    for (let r = 0; r < filas && bl.length < m; r++)
      for (let i = 0; i < filas - r && bl.length < m; i++) bl.push([i - (filas - r - 1) / 2, r]);
    const ini = 0.6,
      fin = 3.6,
      pie = keops ? `Como subir ${miles(n)} bloques de la pirámide de Keops` : n > 1 ? `Cada bloque son ${uni} kg` : '';
    return {
      dur: 7.2,
      entra: 'losa',
      texto: `${miles(S.vol)} kilos movidos. ${pie}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, P.bg);
        const suelo = G.A + (G.B - G.A) * 0.53,
          esp = suelo - G.A - 26,
          w = Math.min(330 / filas, (esp / filas) * 1.75, 74),
          h = w / 1.75,
          on = tr(t, fin, fin + 0.7);
        luz(c, 0, suelo - filas * h * 0.6, 260, P.ac, 0.16 * sal(tr(t, 0.3, fin)));
        polvo(c, t);
        c.save();
        c.translate(0, temblor(t, [[fin, 1]], 6));
        c.fillStyle = P.li;
        c.fillRect(-180 * sal(tr(t, 0.2, 0.8)), suelo + 1, 360 * sal(tr(t, 0.2, 0.8)), 2);
        bl.forEach(([x, r], i) => {
          const a = ini + (fin - ini - 0.25) * (i / m) ** 0.8,
            k = tr(t, a - 0.3, a + 0.05);
          if (!k) return;
          const q = ent(k),
            y = suelo - (r + 1) * h,
            br = Math.max(0, 1 - Math.abs((t - fin - 0.05) * 520 - (suelo - y)) / 60),
            col = mz(mz(P.pi, P.ac, 0.35 + (0.55 * r) / filas), '#FFFFFF', br * 0.5);
          c.save();
          c.globalAlpha = tr(k, 0, 0.4);
          losa(c, x * w - w / 2 + 1 + (1 - q) * (i % 2 ? 90 : -90), y - (1 - q) * 210, w - 2, h - 2, col, { r: 2.5, g: 0 });
          c.restore();
        });
        if (keops) {
          const k = sal(on);
          luz(c, 0, suelo - filas * h, 170, P.ac, 0.34 * k);
        }
        esquirlas(c, 0, suelo, t - fin, 22, 33, { arriba: true, ancho: 260 });
        c.restore();
        const v = S.vol * (1 - (1 - tr(t, ini, fin)) ** 2.2),
          s = miles(v),
          z = cabe(miles(S.vol), 72, 300);
        frase(c, 'Entre todos tus entrenos has movido', suelo + 44, 17, t - 0.4, { fam: FX, w: 600 });
        c.save();
        c.globalAlpha = tr(t, 0.4, 0.7);
        const e = 1 + 0.1 * (1 - sal(on)) * (t > fin ? 1 : 0);
        c.translate(0, suelo + 60 + z * 0.86);
        c.scale(e, e);
        talla(c, s, 0, 0, z, P.tx);
        c.restore();
        const y2 = suelo + 60 + z * 0.86 + 30;
        frase(c, 'kilos', y2, 20, t - 0.6, { col: P.ac });
        if (pie) frase(c, pie, y2 + 40, 17, t - fin - 0.2, { fam: FX, w: 600, max: 290 });
        if (keops)
          frase(c, 'a dos toneladas y media cada uno', y2 + 40 + parte(c, pie, 17, 600, FX, 290).length * 20 + 6, 14, t - fin - 0.7, {
            fam: FX,
            w: 500,
            col: P.tx2,
          });
      },
    };
  }

  /* récords: una avalancha de piedras que acaba formando el número */
  function records(S) {
    const s = String(S.prs),
      z = 150,
      q = document.createElement('canvas'),
      m = q.getContext('2d');
    q.width = 360;
    q.height = 170;
    letra(m, z, 800);
    const e = Math.min(1, 320 / m.measureText(s).width);
    letra(m, z * e, 800);
    m.textAlign = 'center';
    m.fillStyle = '#fff';
    m.fillText(s, 180, 85 + z * e * 0.36);
    const D2 = m.getImageData(0, 0, 360, 170).data,
      pt = [],
      g = 6.4;
    if (S.prs)
      for (let y = g / 2; y < 170; y += g)
        for (let x = g / 2; x < 360; x += g) if (D2[(Math.floor(y) * 360 + Math.floor(x)) * 4 + 3] > 120) pt.push([x - 180, y - 85]);
    const l = S.saltos.slice(0, 3),
      fin = S.prs ? 2.3 : 0.6;
    const va = (x) => `${f(x.kg)} × ${x.reps}`,
      dif = (x) =>
        x.b.kg > x.a.kg ? `+${f(x.b.kg - x.a.kg)} kg` : x.b.reps > x.a.reps && x.b.kg === x.a.kg ? `+${x.b.reps - x.a.reps} rep` : '';
    return {
      dur: fin + 2 + l.length * 0.75,
      entra: 'grieta',
      texto: `${S.prs ? plur(S.prs, 'récord') : 'Tus mayores saltos'}. ${l.map((x) => `${x.nombre}, de ${va(x.a)} a ${va(x.b)}`).join('. ')}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, mz(P.bg, '#000000', 0.25));
        const aire = Math.max(0, Math.min(60, (G.B - G.A - 470) / 3)),
          y = G.A + 128 + aire * 0.6,
          on = tr(t, fin, fin + 0.8);
        let base = G.A + 60;
        luz(c, 0, y, 250, P.ac, 0.2 * sal(on));
        polvo(c, t, P.ac, 34);
        if (S.prs) {
          frase(c, S.prs === 1 ? 'Una vez mejor que nunca' : 'Te has superado', G.A + 26, 25, t - fin + 0.2);
          pt.forEach(([x, yy], i) => {
            const a = 0.1 + azar(i) * 0.55,
              k = tr(t, a, a + 1.35),
              q2 = io(k),
              an2 = azar(i + 500) * TAU,
              d = 330 + 260 * azar(i + 800),
              ox = Math.cos(an2) * d,
              oy = Math.sin(an2) * d * 1.3,
              cu = Math.sin(k * Math.PI) * 90,
              X = lerp(ox, x, q2) - Math.sin(an2) * cu,
              Y = lerp(oy, yy, q2) + Math.cos(an2) * cu,
              r = lerp(7 + azar(i + 60) * 15, g * 0.45, q2),
              br = Math.max(0, 1 - Math.abs((t - fin) * 520 - (x + 180)) / 46);
            if (!k) return;
            c.save();
            c.translate(X, y + Y);
            c.rotate((1 - q2) * 5 * (azar(i) - 0.5));
            c.fillStyle = mz(i % 3 ? P.ac : mz(P.ac, P.pi, 0.3), '#FFFFFF', br * 0.75);
            caja(c, -r, -r, 2 * r, 2 * r, r * 0.45);
            c.fill();
            c.restore();
          });
          aro(c, 0, y, tr(t, fin, fin + 0.9), 230, P.ac, 2);
          frase(c, S.prs === 1 ? 'récord personal' : 'récords personales', y + 104, 24, t - fin - 0.1);
          base = y + 146 + aire * 0.5;
        } else frase(c, 'Tus mayores saltos', G.A + 26, 25, t - 0.3);
        const paso = Math.min(80, (G.B - 6 - base) / Math.max(1, l.length));
        l.forEach((x, i) => {
          const a = fin + 0.55 + i * 0.5,
            k = sal(tr(t, a, a + 0.5));
          if (!k) return;
          const yy = base + i * paso,
            u = sal(tr(t, a + 0.2, a + 1.1));
          c.save();
          c.globalAlpha = k;
          c.translate((1 - k) * 60, 0);
          losa(c, -172, yy, 344, paso - 12, P.sup2, { r: 8, g: 3 });
          c.fillStyle = P.ac;
          caja(c, -172, yy, 4, (paso - 12) * u, 2);
          c.fill();
          txt(c, x.nombre, -156, yy + 23, 14, { al: 'left', fam: FX, w: 600, max: 312 });
          letra(c, 15, 500, FX);
          const w = txt(c, va(x.a), -156, yy + 47, 15, { al: 'left', fam: FX, w: 500, col: P.tx2 });
          c.strokeStyle = P.tx2;
          c.lineWidth = 1.6;
          c.beginPath();
          const fx = -156 + w + 8;
          c.moveTo(fx, yy + 42);
          c.lineTo(fx + 18 * u, yy + 42);
          c.moveTo(fx + 18 * u - 5, yy + 38);
          c.lineTo(fx + 18 * u, yy + 42);
          c.lineTo(fx + 18 * u - 5, yy + 46);
          c.stroke();
          txt(c, u >= 1 ? va(x.b) : `${f(lerp(x.a.kg, x.b.kg, u), 1)} × ${Math.round(lerp(x.a.reps, x.b.reps, u))}`, fx + 28, yy + 47, 17, {
            al: 'left',
            fam: FX,
            w: 700,
          });
          c.globalAlpha = k * tr(t, a + 0.9, a + 1.2);
          txt(c, dif(x), 158, yy + 47, 15, { al: 'right', fam: FX, w: 700, col: P.ac });
          c.restore();
        });
      },
    };
  }

  /* frente a otro mes: dos torres que crecen a la vez */
  function contra(S, A2) {
    const a = A2.fechas.length,
      b = S.fechas.length,
      d = b - a,
      mx = Math.max(a, b),
      n1 = nomPeriodo(A2.p),
      n2 = nomPeriodo(S.p),
      tit =
        d > 0 ? `${plur(d, 'entreno')} más que en ${n1}` : d < 0 ? `${plur(-d, 'entreno')} menos que en ${n1}` : `Los mismos que en ${n1}`,
      paso = Math.min(0.16, 2.2 / mx),
      fin = 0.8 + mx * paso;
    return {
      dur: fin + 3,
      entra: 'columnas',
      texto: `${tit}. Series: ${S.series} contra ${A2.series}`,
      golpes: [fin],
      pinta(c, t) {
        fondo(c, mz(P.bg, P.sup, 0.8));
        const suelo = G.B - 74,
          h = Math.min(30, (suelo - G.A - 150) / mx);
        c.fillStyle = P.li;
        c.fillRect(-160, suelo + 3, 320 * sal(tr(t, 0.2, 0.8)), 2);
        [
          [a, -78, P.pi, n1, A2.series],
          [b, 78, P.ac, n2, S.series],
        ].forEach(([n, x, col, nm, se]) => {
          let hay = 0;
          for (let i = 0; i < n; i++) {
            const q = 0.8 + i * paso,
              k = ent(tr(t, q - 0.3, q));
            if (t < q - 0.3) break;
            if (k >= 1) hay = i + 1;
            losa(c, x - 55 + (azar(i + n) - 0.5) * 5, lerp(-60, suelo - (i + 1) * h, k), 110, h - 3, col, { r: 4, g: 2 });
          }
          c.globalAlpha = tr(t, 0.5, 0.8);
          txt(c, String(hay), x, suelo - Math.max(hay, 0) * h - 16, 32, { w: 700, col: col === P.ac ? P.ac : P.tx });
          txt(c, nm, x, suelo + 30, 16, { fam: FX, w: 600 });
          c.globalAlpha = sal(tr(t, fin, fin + 0.4));
          txt(c, plur(se, 'serie'), x, suelo + 52, 14, { fam: FX, w: 500, col: P.tx2 });
          c.globalAlpha = 1;
        });
        if (d > 0) esquirlas(c, 78, suelo - b * h, t - fin, 20, 71, { arriba: true, ancho: 90 });
        frase(c, tit, G.A + 26, 25, t - fin + 0.1);
      },
    };
  }

  /* la escultura: se talla de nivel en nivel */
  const figura2 = (c, k, x, suelo, h, a = 1, blanca = 0) => {
    const i = IMG[k];
    if (!i) return;
    const w = (h * i.width) / i.height;
    c.save();
    c.globalAlpha *= a;
    c.drawImage(i, x - w / 2, suelo - h, w, h);
    if (blanca > 0.02) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha *= blanca;
      c.drawImage(i, x - w / 2, suelo - h, w, h);
      c.drawImage(i, x - w / 2, suelo - h, w, h);
    }
    c.restore();
  };
  function escultura(e, desde) {
    const ns = [];
    for (let i = desde; i <= e; i++) ns.push(i);
    const paso = ns.length > 1 ? Math.min(1, 3 / (ns.length - 1)) : 0,
      ts = ns.map((_, i) => 0.8 + i * paso),
      fin = ts[ts.length - 1] + (ns.length > 1 ? 0.1 : 0),
      sig = NIVELES_M[e];
    return {
      dur: fin + 3.6,
      entra: 'espiral',
      texto: `Tu escultura es ${NIVELES_M[e - 1]}, nivel ${e} de 7`,
      golpes: ts,
      pinta(c, t) {
        fondo(c, P.bg);
        const suelo = G.A + (G.B - G.A) * 0.71,
          alt = Math.min(330, suelo - G.A - 64);
        roca(c, 0, suelo - alt * 0.52, 1.25 + t * 0.015, t * 0.05, 0.75 * sal(tr(t, 0, 0.8)));
        luz(c, 0, suelo - alt * 0.5, 230, P.ac, 0.16 + 0.22 * Math.exp(-Math.max(0, t - fin) * 2) * (t > fin ? 1 : 0));
        polvo(c, t);
        c.save();
        c.translate(
          temblor(
            t,
            ts.map((x) => [x]),
            6,
          ) * 0.6,
          temblor(
            t,
            ts.map((x) => [x]),
            6,
          ),
        );
        c.save();
        c.translate(0, suelo - 2);
        c.scale(1, 0.16);
        luz(c, 0, 0, 130, '#000000', 0.75);
        c.restore();
        let i = 0;
        while (i < ns.length - 1 && t >= ts[i + 1]) i++;
        const da = t - ts[i],
          esc = (n) => (alt * (0.8 + (0.2 * (n - 1)) / 6)) / 1,
          ho = esc(ns[i]) * (1 + 0.09 * Math.exp(-Math.max(0, da) * 7) * (da > 0 ? 1 : 0)),
          ap = i ? 1 : sal(tr(t, 0.3, 0.9));
        figura2(c, 'n' + ns[i], 0, suelo + (1 - ap) * 40, ho, ap, da > 0 ? 0.85 * Math.exp(-da * 6) : 0);
        ts.forEach((a, j) => {
          if (j || ns.length === 1) {
            esquirlas(c, 0, suelo - alt * 0.5, t - a, 34, j * 90 + 11, { f: 330, ancho: 80 });
            aro(c, 0, suelo - alt * 0.5, tr(t, a, a + 0.8), 250, P.ac, 2);
          }
        });
        c.restore();
        frase(c, ns.length > 1 ? 'Y así ha crecido tu escultura' : 'Tu escultura, ahora mismo', G.A + 26, 25, t - 0.3);
        const nm = NIVELES_M[ns[i] - 1],
          ult = i === ns.length - 1;
        if (!ult) {
          c.globalAlpha = sal(tr(da, 0, 0.2));
          txt(c, nm, 0, suelo + 50, 24, { col: P.tx2 });
          c.globalAlpha = 1;
        } else {
          frase(c, nm, suelo + 54, 38, t - fin, { col: P.ac, w: 700 });
          for (let j = 0; j < 7; j++) {
            const k = sal(tr(t, fin + 0.3 + j * 0.06, fin + 0.6 + j * 0.06));
            losa(c, -112 + j * 33, suelo + 76, 27, 7 * k, j < e ? P.ac : P.sup2, { r: 2, g: 0 });
          }
          frase(c, sig ? `Lo siguiente es ${sig}` : 'Has llegado a lo más alto', suelo + 108, 15, t - fin - 0.7, {
            fam: FX,
            w: 500,
            col: P.tx2,
          });
        }
      },
    };
  }

  /* el final: tus cifras son el pedestal */
  function pedestal(S, e, nom) {
    const l = [
        ['Entrenos', miles(S.fechas.length)],
        ['Series', miles(S.series)],
        ['Repeticiones', miles(S.reps)],
        S.vol ? ['Kilos', miles(S.vol)] : null,
        S.prs ? ['Récords', miles(S.prs)] : null,
        S.racha > 1 ? ['Semanas seguidas', String(S.racha)] : null,
      ]
        .filter(Boolean)
        .reverse(),
      n = l.length,
      ts = l.map((_, i) => 0.7 + i * 0.34),
      cae = ts[n - 1] + 0.65;
    return {
      dur: cae + 2,
      fin: true,
      entra: 'columnas',
      texto: `Mi ${nom}. ${l
        .slice()
        .reverse()
        .map((x) => x.join(': '))
        .join('. ')}`,
      golpes: [...ts, cae],
      pinta(c, t, foto) {
        fondo(c, P.bg);
        const suelo = G.B - (foto ? 34 : 72),
          arr = G.A + 48,
          h = Math.min(44, ((suelo - arr) * 0.56) / n),
          alt = Math.min(270, suelo - n * h - arr - 6),
          my = suelo - n * h;
        roca(c, 0, my - alt * 0.5, 1.35 + Math.sin(t * 0.3) * 0.02, 0.4 + t * 0.02, 0.8 * sal(tr(t, 0, 1)));
        luz(c, 0, my - alt * 0.4, 240, P.ac, 0.1 + 0.14 * sal(tr(t, cae, cae + 0.6)));
        polvo(c, t);
        c.save();
        c.translate(0, temblor(t, [...ts.map((x) => [x, 0.7]), [cae, 1.4]], 6));
        c.save();
        c.translate(0, suelo + 6);
        c.scale(1, 0.1);
        luz(c, 0, 0, 230, '#000000', 0.8);
        c.restore();
        l.forEach(([a, b], i) => {
          const k = ent(tr(t, ts[i] - 0.34, ts[i]));
          if (t < ts[i] - 0.34) return;
          const w = 344 - i * 12,
            y = lerp(-90, suelo - (i + 1) * h, k),
            col = i % 2 ? P.sup2 : mz(P.sup2, P.pi, 0.32);
          losa(c, -w / 2, y, w, h - 3, col, { r: 5, g: 3 });
          txt(c, a, -w / 2 + 16, y + h / 2 + 4, 15, { al: 'left', fam: FX, w: 500, col: P.tx });
          txt(c, b, w / 2 - 16, y + h / 2 + 5.5, 19, { al: 'right', w: 700, col: P.ac });
          if (t > ts[i])
            for (const s of [-1, 1])
              esquirlas(c, (s * w) / 2, suelo - i * h, t - ts[i], 6, i * 31 + s * 7 + 20, { arriba: true, f: 130, vida: 0.7 });
        });
        if (t > cae - 0.4) {
          const k = ent(tr(t, cae - 0.4, cae)),
            ap = t > cae ? 1 - 0.06 * Math.exp(-(t - cae) * 9) : 1;
          figura2(c, 'n' + e, 0, lerp(-20, my + 2, k), alt * (0.86 + 0.02 * e) * ap, 1, t > cae ? 0.5 * Math.exp(-(t - cae) * 5) : 0);
          esquirlas(c, 0, my, t - cae, 30, 640, { arriba: true, ancho: 130, f: 280 });
          aro(c, 0, my - alt * 0.4, tr(t, cae, cae + 0.9), 260, P.ac, 2);
        }
        c.restore();
        frase(c, `Mi ${nom} en el gym`, G.A + 28, 30, t - 0.25, { w: 700 });
      },
    };
  }

  const CORTAS = new Set(['portada', 'constancia', 'kilos', 'records', 'escultura', 'pedestal']);
  function escenas(S, an) {
    const nom = nomPeriodo(S.p),
      e = mascEtapa(),
      l = [],
      pon = (nombre, q) => l.push({ ...q, nombre });
    pon('portada', portada(S, an, nom));
    pon('constancia', constancia(S, an));
    /* el del mes es corto */ if (an && S.racha >= 3) pon('semanas', semanas(S));
    if (an && S.fechas.length >= 5) pon('dias7', dias7(S));
    if (S.tiempo) pon('tiempo', tiempo(S));
    if (S.mo.length >= 3) pon('musculos', musculos(S));
    if (an && S.ej.length >= 3 && S.fechas.length >= 3) pon('carrera', carrera(S));
    if (S.rir) pon('reserva', reserva(S));
    if (S.vol >= 500) pon('kilos', kilos(S));
    if (S.prs || S.saltos.length) pon('records', records(S));
    if (!an) {
      const [y, m] = S.p.split('-').map(Number),
        A2 = datosResumen(m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`);
      if (A2) pon('contra', contra(S, A2));
    }
    if (an) pon('escultura', escultura(e, fechasEntreno().every((x) => x.startsWith(S.p)) ? 1 : e));
    pon('pedestal', pedestal(S, e, nom));
    // las que salen en el vídeo para compartir
    l.forEach((q) => (q.corta = an ? CORTAS.has(q.nombre) : !['tiempo', 'reserva'].includes(q.nombre)));
    return l;
  }

  /* ---------- cómo entra cada escena tapando la foto de la anterior ---------- */
  const TR = 0.85;
  function cambio(c, tipo, t, foto, nueva) {
    const k = tr(t, 0, TR),
      W = G.W,
      H = G.H,
      pon = (dx = 0, dy = 0, s = 1, a = 1) => {
        c.save();
        c.globalAlpha = a;
        c.translate(dx, dy + H / 2);
        c.scale(s, s);
        c.drawImage(foto, -W / 2, -H / 2, W, H);
        c.restore();
      };
    if (tipo === 'grieta') {
      nueva();
      const q = ent(tr(k, 0.22, 1)),
        ab = 5 * sal(tr(k, 0, 0.22)),
        N = 13,
        X = [...Array(N + 1)].map((_, i) => [
          lerp(-W / 2 - 30, W / 2 + 30, i / N),
          H * 0.5 + (i / N - 0.5) * -H * 0.22 + (azar(i + 5) - 0.5) * 58,
        ]);
      for (const s of [-1, 1]) {
        c.save();
        c.translate(s * q * 60, s * (ab + q * H * 0.78));
        c.rotate(s * q * 0.12);
        c.beginPath();
        X.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
        c.lineTo(W, s < 0 ? -H * 0.3 : H * 1.3);
        c.lineTo(-W, s < 0 ? -H * 0.3 : H * 1.3);
        c.closePath();
        c.save();
        c.clip();
        pon();
        c.restore();
        c.strokeStyle = rgba(P.ac, 0.9);
        c.lineWidth = 1.6;
        c.beginPath();
        X.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
        c.stroke();
        c.restore();
      }
      for (let i = 1; i < N; i += 2) esquirlas(c, X[i][0], X[i][1], t - 0.08, 5, i * 17, { f: 170 });
      return;
    }
    if (tipo === 'espiral') {
      const q = io(k),
        R = Math.hypot(W, H) * 0.86 * q;
      pon(0, 0, 1 + q * 0.5, 1);
      c.save();
      c.beginPath();
      const N = 90,
        gi = q * 5;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * TAU,
          r = R * (0.62 + (0.75 * i) / N);
        c.lineTo(Math.cos(a + gi) * r, H / 2 + Math.sin(a + gi) * r);
      }
      c.closePath();
      if (k < 1) {
        c.shadowColor = P.ac;
        c.strokeStyle = P.ac;
        c.lineWidth = 5 * (1 - k) + 1;
        c.stroke();
      }
      c.clip();
      c.translate(0, H / 2);
      const z = lerp(0.72, 1, sal(k));
      c.scale(z, z);
      c.rotate((1 - sal(k)) * -0.35);
      c.translate(0, -H / 2);
      nueva();
      c.restore();
      return;
    }
    if (tipo === 'columnas') {
      pon(0, 0, 1 - k * 0.08);
      const N = 6,
        w = W / N;
      for (let i = 0; i < N; i++) {
        const q = ent(tr(k, i * 0.07, 0.62 + i * 0.07)),
          y = (q - 1) * (H + 30);
        if (q <= 0) continue;
        c.save();
        c.beginPath();
        c.rect(-W / 2 + i * w - 0.5, y, w + 1, H + 1);
        c.clip();
        c.save();
        c.translate(0, y);
        nueva();
        c.restore();
        if (q < 1) {
          c.fillStyle = 'rgba(0,0,0,.35)';
          c.fillRect(-W / 2 + (i + 1) * w - 2, y, 2, H);
          c.fillStyle = P.ac;
          c.fillRect(-W / 2 + i * w, y + H - 3, w, 3);
        }
        c.restore();
        esquirlas(c, -W / 2 + (i + 0.5) * w, H - 4, t - TR * (0.62 + i * 0.07), 7, i * 23, { arriba: true, ancho: w, vida: 0.6 });
      }
      return;
    }
    if (tipo === 'losa') {
      const q = io(k),
        y = H * (1 - q) * 1.12,
        cu = 150 * Math.sin(q * Math.PI) + 8 * (1 - q);
      pon(0, -q * H * 0.28);
      c.fillStyle = `rgba(0,0,0,${0.4 * q})`;
      c.fillRect(-W / 2, 0, W, H);
      c.save();
      c.beginPath();
      c.moveTo(-W / 2 - 2, y + cu * 0.5);
      c.quadraticCurveTo(0, y - cu, W / 2 + 2, y + cu * 0.5);
      c.lineTo(W / 2 + 2, H * 1.2 + y);
      c.lineTo(-W / 2 - 2, H * 1.2 + y);
      c.closePath();
      c.clip();
      c.translate(0, y * 0.35);
      nueva();
      c.restore();
      return;
    }
    nueva();
  }

  function medidas(w, h, arriba, abajo) {
    const s = Math.min(w / 390, h / 640);
    G = { s, W: w / s, H: h / s, A: arriba / s, B: (h - abajo) / s };
    G.M = (G.A + G.B) / 2;
  }
  const cabecera = (c, S, clara, col = clara ? P.at : P.tx2) => {
    const i = IMG.logo,
      y = G.A - 22,
      x = -Math.min(G.W / 2, 210) + 16;
    if (i && !clara) c.drawImage(i, x, y - 14, (18 * i.width) / i.height, 18);
    txt(c, `AYRON  ·  ${S.p.length === 4 ? S.p : nomPeriodo(S.p)}`, x + (clara ? 0 : 23), y, 11.5, { al: 'left', fam: FX, w: 600, col });
  };
  async function recursos(e) {
    const pa = piel().paisaje;
    await Promise.all([
      ...(pa ? [carga('abierto', pa[0]), carga('sala', pa[1])] : [carga('roca', 'marca/roca.webp')]),
      carga('logo', 'marca/logo-piedra.webp'),
      ...Array.from({ length: e }, (_, i) => carga('n' + (i + 1), mascSrc(i + 1, true))),
    ]);
    try {
      await Promise.all([document.fonts.load(`800 60px ${_css('--f-titulo')}`), document.fonts.load('600 20px Inter')]);
    } catch {}
  }
  return {
    prepara,
    recursos,
    escenas,
    cambio,
    medidas,
    cabecera,
    TR,
    get G() {
      return G;
    },
  };
})();

function abrirResumen(p) {
  const S = datosResumen(p);
  if (!S) {
    toast('Aún no hay entrenos en esas fechas');
    return;
  }
  const an = p.length === 4,
    quieto = _quieto();
  D.resVistos = { ...(D.resVistos || {}), [p]: hoy() };
  guardar();
  const el = abrirPantalla(
      `<canvas aria-hidden="true"></canvas><div class="ry"></div><button class="cerrar" aria-label="Cerrar">${ICO('mas', 'x45')}</button><p class="r-voz" aria-live="polite"></p><div class="r-fin"><button class="btn" data-otra>Verlo otra vez</button><button class="btn pri" data-compartir>Compartir</button></div><div class="r-comp" role="dialog" aria-label="Compartir"></div>`,
      'resumen',
    ),
    cv = el.querySelector('canvas'),
    c = cv.getContext('2d'),
    foto = document.createElement('canvas');
  let esc = [],
    i = -1,
    t = 0,
    ant = 0,
    raf = 0,
    parado = false,
    vivo = true,
    bs = [],
    hayFoto = false;
  const mide = () => {
    const w = el.clientWidth,
      h = el.clientHeight,
      q = Math.min(2.5, devicePixelRatio || 1);
    cv.width = Math.round(w * q);
    cv.height = Math.round(h * q);
    const ry = el.querySelector('.ry').getBoundingClientRect(),
      cs = parseFloat(getComputedStyle(el.querySelector('.r-fin')).paddingBottom) || 0;
    RW.medidas(w, h, ry.bottom + 42, cs + 14);
    hayFoto = false;
  };
  const base = (x, w = cv.width) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    const s = w / RW.G.W;
    x.scale(s, s);
    x.translate(RW.G.W / 2, 0);
  };
  function pinta() {
    if (i < 0) return;
    const q = esc[i];
    base(c);
    const nueva = () => {
      c.save();
      q.pinta(c, t);
      c.restore();
    };
    if (hayFoto && t < RW.TR && !quieto) RW.cambio(c, q.entra, t, foto, nueva);
    else nueva();
    base(c);
    RW.cabecera(c, S, q.clara && (t > RW.TR * 0.8 || !hayFoto));
    bs.forEach((b, k) => {
      b.style.transform = `scaleX(${k < i ? 1 : k > i ? 0 : Math.min(1, t / q.dur)})`;
    });
  }
  function vuelta(ah) {
    if (!vivo) return;
    raf = requestAnimationFrame(vuelta);
    const dt = Math.min(0.05, (ah - ant) / 1000 || 0);
    ant = ah;
    if (parado || i < 0) return;
    const q = esc[i],
      t0 = t;
    t += dt;
    for (const g of q.golpes || [])
      if (t0 < g && t >= g) {
        vibrar(12);
        break;
      }
    if (t >= q.dur && !q.fin) {
      ir(i + 1);
      return;
    }
    pinta();
  }
  function ir(n, sin) {
    if (n < 0) n = 0;
    if (n >= esc.length) return;
    hayFoto = false;
    if (i >= 0 && n > i && !quieto && !sin) {
      base(c);
      c.save();
      esc[i].pinta(c, t);
      c.restore();
      foto.width = cv.width;
      foto.height = cv.height;
      foto.getContext('2d').drawImage(cv, 0, 0);
      hayFoto = true;
    }
    i = n;
    t = quieto ? esc[n].dur : 0;
    el.classList.toggle('es-fin', !!esc[n].fin);
    el.classList.toggle('es-clara', !!esc[n].clara);
    el.querySelector('.r-voz').textContent = esc[n].texto;
    pinta();
  }
  const cerrar = () => {
    vivo = false;
    cancelAnimationFrame(raf);
    el.remove();
    removeEventListener('keydown', tecla);
    removeEventListener('resize', gira);
    pintar();
  };
  /* mantener pulsado lo para; un toque corto pasa de escena */
  let abajo = 0;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,.r-comp') || el.classList.contains('con-comp')) return;
    abajo = performance.now();
    parado = true;
  });
  const suelta = (e) => {
    if (!parado || el.classList.contains('con-comp')) return;
    parado = false;
    if (performance.now() - abajo < 280 && e.type === 'pointerup') ir(e.clientX < innerWidth * 0.3 ? i - 1 : i + 1);
  };
  el.addEventListener('pointerup', suelta);
  el.addEventListener('pointercancel', suelta);
  const tecla = (e) => {
      if (el.classList.contains('con-comp')) {
        if (e.key === 'Escape') cierraPanel();
        return;
      }
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') ir(i + 1);
      if (e.key === 'ArrowLeft') ir(i - 1);
    },
    gira = () => {
      if (sale) return; // el vídeo usa las mismas medidas: se recoloca al acabar
      mide();
      pinta();
    };
  addEventListener('keydown', tecla);
  addEventListener('resize', gira);
  el.querySelector('.cerrar').onclick = () => (el.classList.contains('con-comp') ? cierraPanel() : cerrar());
  el.querySelector('[data-otra]').onclick = () => ir(0, true);
  el.querySelector('[data-compartir]').onclick = compartir;
  /* ---------- compartir, a 1080 × 1920 para historias ---------- */
  const ANCHO = 1080,
    ALTO = 1920;
  let sale = null; // lo que se está preparando: cambia o se vacía si se cancela
  /* dibuja la escena q en el segundo s; foto2 es la escena anterior mientras se cambia */
  function dibuja(x, q, s, foto2, fija) {
    base(x, ANCHO);
    const nueva = () => {
      x.save();
      q.pinta(x, s, fija);
      x.restore();
    };
    if (foto2 && s < RW.TR) RW.cambio(x, q.entra, s, foto2, nueva);
    else nueva();
    base(x, ANCHO);
    RW.cabecera(x, S, q.clara && (s > RW.TR * 0.8 || !foto2));
  }
  const lienzo = () => {
    const k = document.createElement('canvas');
    k.width = ANCHO;
    k.height = ALTO;
    return k;
  };
  async function imagen() {
    await listo;
    const k = lienzo(),
      q = esc[esc.length - 1];
    RW.medidas(ANCHO, ALTO, 190, 90);
    dibuja(k.getContext('2d'), q, q.dur + 3, null, true);
    mide();
    pinta();
    return k;
  }
  /* las escenas que mejor lo cuentan, algo más rápidas, y al final un momento para leer las cifras */
  const SEGUNDOS = 17,
    REPOSO = 2;
  async function video(avance, sigue) {
    await listo;
    const l = esc.filter((q) => q.corta),
      vel = Math.max(1, l.reduce((s, q) => s + q.dur, 0) / SEGUNDOS),
      ini = [];
    let tot = 0;
    for (const q of l) {
      ini.push(tot);
      tot += q.dur / vel;
    }
    const ant2 = lienzo();
    let k = 0,
      hay = false;
    RW.medidas(ANCHO, ALTO, 190, 90);
    try {
      return await Video.graba({
        w: ANCHO,
        h: ALTO,
        dur: tot + REPOSO,
        avance,
        sigue,
        dibuja: (x, seg) => {
          while (k < l.length - 1 && seg >= ini[k + 1]) {
            dibuja(x, l[k], l[k].dur, null);
            ant2.getContext('2d').drawImage(x.canvas, 0, 0);
            hay = true;
            k++;
          }
          dibuja(x, l[k], (seg - ini[k]) * vel, hay ? ant2 : null, k === l.length - 1);
        },
      });
    } finally {
      mide();
      pinta();
    }
  }
  /* el menú del móvil si lo hay; si no, se guarda. Devuelve false si se ha cerrado sin mandar */
  async function manda(b, ext, tipo) {
    const fl = new File([b], `mi-${nomPeriodo(p).replace(/ /g, '-')}-ayron.${ext}`, { type: tipo });
    try {
      if (navigator.canShare && navigator.canShare({ files: [fl] })) {
        await navigator.share({ files: [fl] });
        return true;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = fl.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    toast(ext === 'mp4' ? 'Vídeo guardado' : 'Imagen guardada');
    return true;
  }
  const panel = el.querySelector('.r-comp'),
    puedeVideo = Video.codec(ANCHO, ALTO, 30);
  function cierraPanel() {
    sale = null;
    parado = false;
    el.classList.remove('con-comp');
    el.querySelector('[data-compartir]').focus({ preventScroll: true });
  }
  function ponPanel(html) {
    panel.innerHTML = html;
    el.classList.add('con-comp');
    panel.querySelector('[data-no]').onclick = cierraPanel;
    panel.querySelector('button').focus({ preventScroll: true });
  }
  async function compartir() {
    parado = true;
    const hayVideo = !quieto && !!(await puedeVideo);
    ponPanel(
      `<h2>Compartir</h2>${hayVideo ? '<button class="btn pri" data-v>Vídeo para historias</button>' : ''}<button class="btn${hayVideo ? '' : ' pri'}" data-i>Imagen</button><button class="btn hueco" data-no>Cancelar</button>`,
    );
    if (hayVideo) panel.querySelector('[data-v]').onclick = preparaVideo;
    /* se prepara ya: el iPhone solo deja compartir justo después del toque */
    const lista = imagen().then((k) => new Promise((ok) => k.toBlob(ok, 'image/png')));
    panel.querySelector('[data-i]').onclick = async () => {
      if (await manda(await lista, 'png', 'image/png')) cierraPanel();
    };
  }
  async function preparaVideo() {
    const yo = (sale = {});
    ponPanel(
      `<h2 aria-live="polite">Preparando el vídeo</h2><div class="r-av" role="progressbar" aria-label="Preparando el vídeo"><b></b></div><button class="btn hueco" data-no>Cancelar</button>`,
    );
    const b = panel.querySelector('.r-av b');
    let v = null;
    try {
      v = await video(
        (k) => (b.style.transform = `scaleX(${k})`),
        () => vivo && sale === yo && !document.hidden,
      );
    } catch {}
    if (!vivo || sale !== yo) return;
    if (!v) {
      cierraPanel();
      toast('No ha salido el vídeo. Prueba otra vez o manda la imagen');
      return;
    }
    ponPanel(`<h2>Vídeo listo</h2><button class="btn pri" data-m>Enviar</button><button class="btn hueco" data-no>Cancelar</button>`);
    panel.querySelector('[data-m]').onclick = async () => {
      if (await manda(v, 'mp4', 'video/mp4')) cierraPanel();
    };
  }
  const listo = RW.recursos(mascEtapa()).then(() => {
    if (!vivo) return;
    RW.prepara(el);
    mide();
    esc = RW.escenas(S, an);
    el.querySelector('.ry').innerHTML = esc.map(() => '<i><b></b></i>').join('');
    bs = [...el.querySelectorAll('.ry b')];
    mide();
    ir(0);
    ant = performance.now();
    if (!quieto) raf = requestAnimationFrame(vuelta);
  });
  el._imagen = imagen;
  el._video = video;
  el._ir = (n) => ir(n, true);
  el._listo = listo;
  el._prueba = {
    ver: (n, s, con) => {
      vivo = false;
      cancelAnimationFrame(raf);
      if (con && n > 0) {
        ir(n - 1, true);
        t = esc[n - 1].dur;
        pinta();
        ir(n);
      } else ir(n, true);
      t = s;
      pinta();
    },
    dur: () => esc.map((q) => q.dur),
    textos: () => esc.map((q) => q.texto),
  };
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-res]');
  if (b) abrirResumen(b.dataset.res);
});
