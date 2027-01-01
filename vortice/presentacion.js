/* ================= PRESENTACIÓN =================
   La primera vez: nombre, edad, altura, peso, sexo, press banca y avisos, sin cambiar de pantalla.
   Cada dato construye algo alrededor de la escultura: los años son las cámaras de la espiral, la altura la hace crecer junto a una regla,
   el peso son las losas del pedestal y el press banca, los discos de la barra. Solo se dibuja mientras algo cambia. */
'use strict';
/* dónde empieza y acaba la escultura dentro de cada imagen de frente (de 0 a 1) */
const CAJA_F = [[0.001, 0.999], [0.0, 1.0], [0.0, 1.0], [0.001, 1.0], [0.001, 1.0], [0.0, 1.0], [0.0, 0.999]];
const _mezcla = (a, b, t) => a + (b - a) * t;
function escenario(caja, esc0) {
  const cv = caja.querySelector('canvas'),
    fig = caja.querySelector('.pr-fig'),
    c = cv.getContext('2d'),
    // lo que se ve ahora (v) y hacia dónde va (m)
    v = { edad: 0, alto: 172, regla: 0, peso: 0, barra: 0, kg: 20, luz: 0, giro: 0 },
    m = { ...v };
  let w = 0,
    h = 0,
    raf = 0,
    t0 = 0,
    etapa = mascEtapa();
  const [clara, media, tierra] = [piel().piedra[0], piel().piedra[2], piel().piedra[3]];
  const mide = () => {
    const r = caja.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    cv.width = w * d;
    cv.height = h * d;
    c.setTransform(d, 0, 0, d, 0, 0);
  };
  const LOSA = 4.5;
  function dibuja() {
    c.clearRect(0, 0, w, h);
    const cx = w / 2,
      suelo = h - 14,
      losas = v.peso / 10,
      pie = suelo - losas * LOSA,
      [arr, aba] = CAJA_F[etapa - 1],
      altoF = Math.min(h * 0.74, 320),
      talla = (cm) => _mezcla(0.68, 1, (cm - 140) / 70),
      k = talla(v.alto),
      cima = pie - altoF * k * (aba - arr);
    fig.style.height = `${altoF}px`;
    fig.style.transform = `translate3d(-50%, ${pie - h + altoF * k * (1 - aba)}px, 0) scale(${k})`;
    // espiral: una cámara por año; la última, a medio abrir mientras se arrastra
    if (v.edad > 0.05) {
      const R = Math.min(w * 0.5, h * 0.5),
        paso = (Math.PI * 2) / 13,
        b = 0.145,
        fin = v.edad * paso,
        cy = h * 0.47,
        P = (a, r = Math.exp(-b * (fin - a)) * R) => [cx + Math.cos(a + v.giro) * r, cy + Math.sin(a + v.giro) * r];
      c.lineCap = 'round';
      c.strokeStyle = media;
      const velo = 1 - 0.55 * Math.max(v.regla, v.barra); // deja paso a la regla y a la barra
      c.lineCap = 'butt';
      for (let a = Math.max(0, fin - 24); a < fin; a += 0.6) {
        const q = Math.exp(-b * (fin - a)),
          z = Math.min(fin, a + 0.6);
        c.globalAlpha = (0.16 + 0.5 * q) * velo;
        c.lineWidth = 0.6 + 2.2 * q;
        c.beginPath();
        c.moveTo(...P(a));
        for (let i = 1; i <= 8; i++) c.lineTo(...P(a + ((z - a) * i) / 8));
        c.stroke();
      }
      for (let i = Math.max(0, Math.ceil(v.edad - 46)); i <= v.edad; i++) {
        const a = i * paso,
          fuera = Math.exp(-b * (fin - a)) * R,
          dentro = a > Math.PI * 2 ? Math.exp(-b * (fin - a + Math.PI * 2)) * R : 0,
          q = fuera / R;
        c.globalAlpha = (0.1 + 0.34 * q) * velo;
        c.lineWidth = 0.5 + 1.1 * q;
        c.beginPath();
        c.moveTo(...P(a, fuera));
        c.quadraticCurveTo(...P(a - 0.2, (fuera + dentro) / 2), ...P(a, dentro));
        c.stroke();
      }
    }
    // pedestal: una losa por cada 10 kilos
    for (let i = 0; i < Math.ceil(losas); i++) {
      const y = suelo - (i + 1) * LOSA,
        an = 78 + ((i * 37) % 11) + (losas - i) * 1.7,
        nace = Math.min(1, losas - i);
      c.globalAlpha = nace;
      const g = c.createLinearGradient(cx - an, 0, cx + an, 0);
      g.addColorStop(0, '#2c2721');
      g.addColorStop(0.42, tierra);
      g.addColorStop(0.6, media);
      g.addColorStop(1, '#3a3128');
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(cx - an, y - (1 - nace) * 14, an * 2, LOSA - 1, 1.5);
      c.fill();
    }
    // regla de la altura
    if (v.regla > 0.01) {
      const x = cx + Math.min(w * 0.36, 138),
        y = (cm) => pie - altoF * talla(cm) * (aba - arr);
      c.strokeStyle = clara;
      c.lineWidth = 1;
      for (let cm = 140; cm <= 210; cm += 5) {
        c.globalAlpha = v.regla * Math.max(0.3, 1 - Math.abs(cm - v.alto) / 26);
        c.beginPath();
        c.moveTo(x, y(cm));
        c.lineTo(x + (cm % 10 ? 7 : 13), y(cm));
        c.stroke();
      }
      c.globalAlpha = v.regla;
      c.strokeStyle = media;
      c.lineWidth = 1.5;
      c.setLineDash([3, 5]);
      c.beginPath();
      c.moveTo(cx - 40, cima);
      c.lineTo(x + 20, cima);
      c.stroke();
      c.setLineDash([]);
    }
    // barra con sus discos
    if (v.barra > 0.01) {
      const y = pie - altoF * k * 0.36,
        largo = Math.min(w * 0.46, 178);
      c.globalAlpha = v.barra;
      c.fillStyle = '#8d8578';
      c.fillRect(cx - largo, y - 2, largo * 2, 4);
      let lado = Math.max(0, (v.kg - 20) / 2),
        x = largo * 0.66;
      for (const [d, alto, an] of [
        [20, 46, 9],
        [10, 36, 7],
        [5, 27, 6],
        [2.5, 20, 4],
        [1.25, 15, 3],
      ])
        while (lado >= d - 0.01 && x < largo) {
          for (const s of [-1, 1]) {
            c.fillStyle = d >= 20 ? tierra : d >= 10 ? media : clara;
            c.beginPath();
            c.roundRect(s > 0 ? cx + x : cx - x - an, y - alto, an, alto * 2, 2);
            c.fill();
          }
          x += an + 1.5;
          lado -= d;
        }
    }
    c.globalAlpha = 1;
  }
  const paso = (t) => {
    const q = 1 - Math.exp(-Math.min(50, t - t0 || 16) / 95);
    t0 = t;
    let quieto = true;
    for (const n in v) {
      const d = m[n] - v[n];
      if (Math.abs(d) < 0.004) v[n] = m[n];
      else {
        v[n] += d * q;
        quieto = false;
      }
    }
    dibuja();
    raf = quieto ? 0 : requestAnimationFrame(paso);
  };
  const va = (o) => {
    Object.assign(m, o);
    if (_quieto()) {
      Object.assign(v, m);
      dibuja();
    } else if (!raf) {
      t0 = performance.now();
      raf = requestAnimationFrame(paso);
    }
  };
  const alCambiar = () => {
    mide();
    dibuja();
  };
  addEventListener('resize', alCambiar);
  alCambiar();
  va(esc0 || {});
  return {
    va,
    etapa(e) {
      etapa = e;
      dibuja();
    },
    fin() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', alCambiar);
    },
  };
}

/* barra que se arrastra, con la cifra grande encima; la cifra también se puede escribir */
function barraDato(o, cambia) {
  const el = document.createElement('div'),
    PX = o.px || 12,
    n = Math.round((o.max - o.min) / o.paso),
    txt = (x) => f(x, o.paso < 1 || o.paso % 1 ? 1 : 0);
  let val = Math.max(o.min, Math.min(o.max, o.val)),
    mano = false,
    dedo = false, // mientras el dedo siga puesto no se ajusta a la raya
    t = 0;
  el.className = 'pr-dato';
  el.innerHTML = `<div class="pr-cifra"><input inputmode="${o.paso % 1 ? 'decimal' : 'numeric'}" maxlength="5" autocomplete="off" aria-label="${o.nombre}, en ${o.unidad}" value="${txt(val)}"><span>${o.unidad}</span></div>
    <div class="pr-barra"><div class="pr-riel" tabindex="0" role="slider" aria-label="${o.nombre}" aria-valuemin="${o.min}" aria-valuemax="${o.max}"><div class="pr-marcas" style="width:${n * PX}px;--px:${PX}px;--gr:${o.cada * PX}px">${Array.from({ length: Math.floor(n / o.cada) + 1 }, (_, i) => `<b style="left:${i * o.cada * PX}px">${f(o.min + i * o.cada * o.paso, 0)}</b>`).join('')}</div></div><i></i></div>`;
  const inp = el.querySelector('input'),
    riel = el.querySelector('.pr-riel');
  const pon = (x, escribe = true) => {
    x = Math.max(o.min, Math.min(o.max, Math.round(x / o.paso) * o.paso));
    if (x !== val) {
      val = x;
      if (mano) vibrar(4);
      cambia(val);
    }
    if (escribe) inp.value = txt(val);
    riel.setAttribute('aria-valuenow', val);
    riel.setAttribute('aria-valuetext', `${txt(val)} ${o.unidad}`);
  };
  const lleva = (suave) => {
    mano = false;
    riel.scrollTo({ left: ((val - o.min) / o.paso) * PX, behavior: suave && !_quieto() ? 'smooth' : 'auto' });
  };
  ['pointerdown', 'touchstart', 'wheel'].forEach((ev) =>
    riel.addEventListener(
      ev,
      () => {
        mano = true;
        if (document.activeElement === inp) inp.blur();
      },
      { passive: true },
    ),
  );
  riel.onscroll = () => {
    if (!mano) return;
    pon(o.min + (riel.scrollLeft / PX) * o.paso);
    asienta();
  };
  const asienta = () => {
    clearTimeout(t);
    if (!dedo) t = setTimeout(() => lleva(true), 130);
  };
  riel.addEventListener('touchstart', () => ((dedo = true), clearTimeout(t)), { passive: true });
  ['touchend', 'touchcancel'].forEach((ev) => riel.addEventListener(ev, () => ((dedo = false), asienta()), { passive: true }));
  // con ratón también se arrastra
  riel.onpointerdown = (e) => {
    if (e.pointerType !== 'mouse') return;
    const x0 = e.clientX,
      s0 = riel.scrollLeft;
    dedo = true;
    riel.setPointerCapture(e.pointerId);
    riel.onpointermove = (k) => (riel.scrollLeft = s0 - (k.clientX - x0));
    riel.onpointerup = riel.onpointercancel = () => {
      riel.onpointermove = null;
      dedo = false;
      asienta();
    };
  };
  riel.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: o.cada, PageDown: -o.cada }[e.key];
    if (!d) return;
    e.preventDefault();
    pon(val + d * o.paso);
    lleva();
  };
  inp.onfocus = () => inp.select();
  inp.oninput = () => {
    const x = num(inp.value);
    if (x >= o.min && x <= o.max) {
      pon(x, false);
      lleva();
    }
  };
  inp.onblur = () => {
    pon(num(inp.value) || val);
    lleva();
  };
  return { el, listo: () => (pon(val), lleva()), valor: () => val };
}

function presentacion(pideNombre) {
  const dat = {},
    conRegs = D.regs.length > 0,
    avisos = permisoAvisos() === 'default';
  const el = document.createElement('div');
  el.className = 'entrada present nicho';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Tus datos');
  el.innerHTML = `<div class="ent-fondo"></div><div class="ent-luz"></div><form class="ent-form pr-form" novalidate>
    <div class="pr-cab"><button type="button" class="pr-atras" aria-label="Atrás">${IC.atras}</button><span class="pr-quien">${esc(D.quien || '')}</span><button type="button" class="pr-saltar" id="prSaltar">Saltar</button><div class="pr-linea"><i></i></div></div>
    <div class="pr-esc"><canvas aria-hidden="true"></canvas><div class="pr-fig">${mascHTML(mascEtapa(), '', true)}</div></div>
    <div class="pr-pasos" aria-live="polite"></div>
    <div class="pr-pie"><button class="btn pri"></button><button type="button" class="enlace pr-no"></button></div></form>`;
  document.body.append(el);
  document.body.classList.add('en-entrada');
  const q = (s) => el.querySelector(s),
    esce = escenario(q('.pr-esc')),
    zona = q('.pr-pasos'),
    bot = q('.pr-pie .pri'),
    no = q('.pr-no');

  const conBarra = (clave, o, mueve) => ({
    monta(p) {
      const b = barraDato({ ...o, val: dat[clave] ?? o.val }, (x) => esce.va(mueve(x)));
      p.append(b.el);
      esce.va({ ...(o.entra || {}), ...mueve(b.valor()) });
      return () => (b.listo(), () => (dat[clave] = b.valor()));
    },
  });
  const PASOS = [
    pideNombre && {
      t: 'Nombre de usuario',
      s: 'Sale en tu perfil. Sin correo ni contraseña.',
      monta(p) {
        p.insertAdjacentHTML(
          'beforeend',
          `<input class="ent" id="entNom" maxlength="24" autocomplete="nickname" enterkeyhint="next" aria-label="Nombre de usuario" placeholder="Opcional" value="${esc(D.quien || '')}">`,
        );
        return () => () => {
          const i = p.querySelector('input'),
            a = i.getBoundingClientRect();
          D.quien = i.value.trim();
          i.blur();
          // el nombre sube hasta la cabecera y se queda ahí
          const c = q('.pr-quien');
          c.textContent = D.quien;
          const z = c.getBoundingClientRect();
          if (D.quien && !_quieto() && c.animate)
            c.animate(
              [{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) scale(1.25)` }, { transform: 'none' }],
              { duration: 620, easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)' },
            );
        };
      },
    },
    { t: 'Edad', ...conBarra('edad', { nombre: 'Edad', unidad: 'años', min: 10, max: 80, paso: 1, cada: 5, px: 16, val: edadMia() || 25 }, (x) => ({ edad: x, giro: -x * 0.34 })) },
    { t: 'Altura', ...conBarra('altura', { nombre: 'Altura', unidad: 'cm', min: 140, max: 210, paso: 1, cada: 5, px: 14, val: D.altura || 175, entra: { regla: 1 } }, (x) => ({ alto: x })) },
    { t: 'Peso', ...conBarra('peso', { nombre: 'Peso', unidad: 'kg', min: 35, max: 160, paso: 0.5, cada: 10, px: 11, val: pesoCorporal() || 70 }, (x) => ({ peso: x })) },
    {
      t: 'Sexo',
      s: 'Para comparar lo que levantas con gente como tú.',
      sinBoton: true,
      monta(p) {
        p.insertAdjacentHTML(
          'beforeend',
          `<div class="pr-ops">${[
            ['h', 'Hombre'],
            ['m', 'Mujer'],
            ['n', 'Prefiero no decirlo'],
          ]
            .map(([k, t]) => `<button type="button" class="btn ${(dat.sexo || D.sexo) === k ? 'on' : ''}" data-s="${k}">${t}</button>`)
            .join('')}</div>`,
        );
        p.querySelectorAll('[data-s]').forEach(
          (b) =>
            (b.onclick = () => {
              dat.sexo = b.dataset.s;
              vibrar(8);
              ir(k + 1);
            }),
        );
        return () => () => {};
      },
    },
    !conRegs && {
      t: 'Press banca',
      s: 'Con cuánto haces 10 repeticiones',
      no: 'No lo sé',
      alNo: () => (dat.banca = 0),
      ...conBarra('banca', { nombre: 'Press banca', unidad: 'kg', min: 20, max: 200, paso: 2.5, cada: 4, px: 14, val: D.partida || 40, entra: { barra: 1 } }, (x) => ({ kg: x })),
    },
    avisos && {
      t: 'Avisos',
      s: 'Al acabar el descanso y al conseguir un logro.',
      boton: 'Activar avisos',
      no: 'Ahora no',
      monta: () => () => async () => {
        try {
          await Notification.requestPermission();
        } catch {}
      },
    },
  ].filter(Boolean);

  /* se guarda lo confirmado, aunque se salte el resto */
  const guarda = () => {
    ponMedidas(dat.edad, dat.altura);
    if (dat.banca != null) D.partida = dat.banca;
    if (dat.peso) ponCuerpoMio(dat.peso, dat.sexo || D.sexo);
    else if (dat.sexo) ponCuerpoMio(pesoCorporal(), dat.sexo);
    D.quien ??= '';
    guardar();
  };
  const salir = () => {
    guarda();
    D.vistoDatos = true;
    D.etapaVista = mascEtapa(); // el nivel de partida ya se ha visto aquí
    guardar();
    pintar();
    if (!D.vistoIntro && !$('.intro')) introEncima();
    document.body.classList.remove('en-entrada');
    el.style.pointerEvents = 'none';
    const quita = () => {
      esce.fin();
      el.remove();
    };
    if (_quieto() || !el.animate) return quita();
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' });
    setTimeout(quita, 330);
  };

  let k = -1,
    confirma = null,
    ocupado = false;
  const cambiaPaso = (nuevo, d) => {
    const viejo = zona.firstElementChild;
    zona.append(nuevo);
    if (!viejo) return;
    if (_quieto() || !nuevo.animate) return viejo.remove();
    viejo.inert = true;
    viejo.classList.add('sale');
    viejo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-d * 56}px, 0, 0)` }], { duration: 240, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }).onfinish = () => viejo.remove();
    [...nuevo.children].forEach((x, i) =>
      x.animate([{ opacity: 0, transform: `translate3d(${d * 72}px, 0, 0)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 140 + i * 45, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }),
    );
  };
  function ir(n) {
    const d = n >= k ? 1 : -1;
    k = n;
    q('.pr-linea i').style.transform = `scaleX(${Math.min(1, (k + 1) / (PASOS.length + 1))})`;
    if (k >= PASOS.length) return final();
    const P = PASOS[k],
      p = document.createElement('section');
    p.className = 'pr-paso';
    p.innerHTML = `<h1>${P.t}</h1>${P.s ? `<p>${P.s}</p>` : ''}`;
    esce.va({ regla: P.t === 'Altura' ? 1 : 0, barra: P.t === 'Press banca' ? 1 : 0 });
    const listo = P.monta(p);
    cambiaPaso(p, d);
    confirma = listo();
    q('.pr-atras').style.visibility = k ? 'visible' : 'hidden';
    q('.pr-saltar').style.visibility = pideNombre && !k ? 'hidden' : 'visible';
    bot.style.display = P.sinBoton ? 'none' : '';
    bot.textContent = P.boton || 'Seguir';
    no.textContent = P.no || '';
    no.style.display = P.no ? '' : 'none';
    no.onclick = () => {
      P.alNo?.();
      ir(k + 1);
    };
  }
  /* de dónde partes: la espiral se abre, salta la piedra y sale tu nivel */
  function final() {
    guarda();
    const N = nivelFuerza(),
      e = mascEtapa(N),
      img = q('.pr-fig img'),
      p = document.createElement('section'),
      med = [edadMia() ? `${edadMia()} años` : '', D.altura ? `${f(D.altura / 100, 2)} m` : '', pesoCorporal() ? `${f(pesoCorporal())} kg` : ''].filter(Boolean);
    p.className = 'pr-paso pr-final';
    p.innerHTML = `<p>${conRegs ? 'Tu nivel' : 'Tu punto de partida'}</p><h1>${N.sin ? 'Todo por esculpir' : NIVELES_M[e - 1]}</h1><p>${N.sin ? 'Tu nivel sale con el primer entreno.' : N.partida ? `Más fuerte que el ${pctNota(N.nota)} % de la gente de tu peso en press banca` : subNivel()}</p>${med.length ? `<p class="pr-med cifra">${med.join(' · ')}</p>` : ''}`;
    el.classList.add('fin');
    cambiaPaso(p, 1);
    q('.pr-atras').style.visibility = q('.pr-saltar').style.visibility = 'hidden';
    bot.style.display = '';
    bot.textContent = 'Empezar';
    no.style.display = 'none';
    confirma = null;
    esce.va({ regla: 0, barra: 0, edad: Math.max(34, edadMia() || 25), giro: -(Math.max(34, edadMia() || 25) * 0.34) - 2.6, alto: 210 });
    img.src = mascSrc(e, true);
    img.alt = mascAlt(e);
    esce.etapa(e);
    const r = q('.pr-fig').getBoundingClientRect();
    setTimeout(() => {
      vibrar([30, 50, 80]);
      esquirlas.lanza(r.left + r.width / 2, r.top + r.height * 0.6, 46, 1.25);
    }, 260);
    guardar();
  }
  q('form').onsubmit = async (ev) => {
    ev.preventDefault();
    if (ocupado) return;
    if (k >= PASOS.length) return salir();
    ocupado = true;
    try {
      await confirma?.();
    } finally {
      ocupado = false;
    }
    vibrar(8);
    ir(k + 1);
  };
  q('.pr-atras').onclick = () => ir(Math.max(0, k - 1));
  q('.pr-saltar').onclick = salir;
  ir(0);
}
