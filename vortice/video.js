/* ================= VÍDEO =================
   Convierte un dibujo en un MP4 dentro del propio móvil: no se sube nada a ningún sitio.
   Usa el codificador del navegador (WebCodecs, iPhone desde iOS 16.4) y aquí solo se empaqueta el archivo. */
'use strict';
const Video = (() => {
  const CODECS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'];
  const ajustes = (codec, w, h, fps) => ({ codec, width: w, height: h, framerate: fps, bitrate: 4_500_000, avc: { format: 'avc' } });

  /* el primer códec que sirva en este móvil, o null */
  async function codec(w, h, fps) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null;
    for (const c of CODECS) {
      try {
        if ((await VideoEncoder.isConfigSupported(ajustes(c, w, h, fps))).supported) return c;
      } catch {}
    }
    return null;
  }

  /* ---------- cajas del MP4 ---------- */
  const u16 = (n) => [(n >> 8) & 255, n & 255];
  const u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const letras = (s) => [...s].map((c) => c.charCodeAt(0));
  const une = (l) => {
    const r = new Uint8Array(l.reduce((s, x) => s + x.length, 0));
    let p = 0;
    for (const x of l) {
      r.set(x, p);
      p += x.length;
    }
    return r;
  };
  const caja = (tipo, ...partes) => {
    const d = une(partes);
    return une([u32(d.length + 8), letras(tipo), d]);
  };
  const MATRIZ = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);

  function mp4(trozos, avcC, w, h, fps) {
    const n = trozos.length,
      ESC = fps * 1000,
      PASO = 1000,
      dur = n * PASO,
      ms = Math.round((n / fps) * 1000),
      claves = trozos.flatMap((x, i) => (x.clave ? [i + 1] : [])),
      desfases = trozos.map((x, i) => Math.round((x.ts / 1e6) * fps) * PASO - i * PASO),
      ftyp = caja('ftyp', letras('isom'), u32(512), letras('isomiso2avc1mp41'));
    const avc1 = caja(
      'avc1',
      [0, 0, 0, 0, 0, 0],
      u16(1),
      Array(16).fill(0),
      u16(w),
      u16(h),
      u32(0x480000),
      u32(0x480000),
      u32(0),
      u16(1),
      Array(32).fill(0),
      u16(24),
      u16(0xffff),
      caja('avcC', avcC),
    );
    const moov = (inicio) => {
      const stbl = caja(
        'stbl',
        caja('stsd', u32(0), u32(1), avc1),
        caja('stts', u32(0), u32(1), u32(n), u32(PASO)),
        ...(desfases.some(Boolean)
          ? [
              caja(
                'ctts',
                u32(0x01000000),
                u32(n),
                desfases.flatMap((d) => [...u32(1), ...u32(d)]),
              ),
            ]
          : []),
        caja('stss', u32(0), u32(claves.length), claves.flatMap(u32)),
        caja('stsc', u32(0), u32(1), u32(1), u32(n), u32(1)),
        caja(
          'stsz',
          u32(0),
          u32(0),
          u32(n),
          trozos.flatMap((x) => u32(x.datos.length)),
        ),
        caja('stco', u32(0), u32(1), u32(inicio)),
      );
      const minf = caja(
        'minf',
        caja('vmhd', u32(1), u32(0), u32(0)),
        caja('dinf', caja('dref', u32(0), u32(1), caja('url ', u32(1)))),
        stbl,
      );
      const mdia = caja(
        'mdia',
        caja('mdhd', u32(0), u32(0), u32(0), u32(ESC), u32(dur), u16(0x55c4), u16(0)),
        caja('hdlr', u32(0), u32(0), letras('vide'), Array(12).fill(0), letras('Video'), [0]),
        minf,
      );
      const tkhd = caja(
        'tkhd',
        u32(3),
        u32(0),
        u32(0),
        u32(1),
        u32(0),
        u32(ms),
        u32(0),
        u32(0),
        u32(0),
        u32(0),
        MATRIZ,
        u32(w * 65536),
        u32(h * 65536),
      );
      const mvhd = caja(
        'mvhd',
        u32(0),
        u32(0),
        u32(0),
        u32(1000),
        u32(ms),
        u32(0x10000),
        u16(0x100),
        Array(10).fill(0),
        MATRIZ,
        Array(24).fill(0),
        u32(2),
      );
      return caja('moov', mvhd, caja('trak', tkhd, mdia));
    };
    const m = moov(ftyp.length + moov(0).length + 8),
      peso = trozos.reduce((s, x) => s + x.datos.length, 0);
    return new Blob([ftyp, m, new Uint8Array([...u32(peso + 8), ...letras('mdat')]), ...trozos.map((x) => x.datos)], { type: 'video/mp4' });
  }

  /* dibuja(ctx, segundo) pinta cada fotograma. avance(0..1). sigue() a false lo para y devuelve null */
  async function graba({ w = 1080, h = 1920, fps = 30, dur, dibuja, avance = () => {}, sigue = () => true }) {
    const cod = await codec(w, h, fps);
    if (!cod) throw new Error('sin codificador');
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const c = cv.getContext('2d', { alpha: false }),
      trozos = [],
      N = Math.round(dur * fps);
    let avcC = null,
      fallo = null;
    const enc = new VideoEncoder({
      output: (ch, meta) => {
        const datos = new Uint8Array(ch.byteLength);
        ch.copyTo(datos);
        trozos.push({ datos, ts: ch.timestamp, clave: ch.type === 'key' });
        const d = meta?.decoderConfig?.description;
        if (d && !avcC)
          avcC = d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice();
      },
      error: (e) => (fallo = e),
    });
    try {
      enc.configure(ajustes(cod, w, h, fps));
      for (let i = 0; i < N; i++) {
        if (fallo) throw fallo;
        if (!sigue()) return null;
        dibuja(c, i / fps);
        const f = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
        enc.encode(f, { keyFrame: i % (fps * 2) === 0 });
        f.close();
        // se suelta el hilo para que la pantalla siga viva y el codificador no se atasque
        do await new Promise((r) => setTimeout(r));
        while (enc.encodeQueueSize > 4 && !fallo && sigue());
        avance((i + 1) / N);
      }
      await enc.flush();
      if (fallo || !avcC || !trozos.length) throw fallo || new Error('vídeo vacío');
      return mp4(trozos, avcC, w, h, fps);
    } finally {
      if (enc.state !== 'closed') enc.close();
    }
  }
  return { codec, graba };
})();
