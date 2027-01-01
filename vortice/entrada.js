/* ================= ENTRADA Y RÉCORDS =================
   La entrada al abrir la app (se funde con Hoy), tu nombre, y la fiesta de cada récord.
   Nada de esto bloquea: la entrada se salta tocando y el récord no recibe toques. */
'use strict';
/* esquirlas: un solo lienzo encima de todo, que se quita solo cuando cae la última */
const esquirlas = {
  l: [],
  cv: null,
  raf: 0,
  t: 0,
  lanza(x, y, n, fuerza = 1, ang = null) {
    if (_quieto()) return;
    for (let i = 0; i < n; i++) {
      const a = ang == null ? Math.random() * 6.283 : ang + (Math.random() - 0.5) * 1.3,
        v = (90 + Math.random() * 260) * fuerza;
      this.l.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 60 * fuerza,
        g: Math.random() * 6.283,
        w: (Math.random() - 0.5) * 11,
        r: 1.6 + Math.random() ** 2 * 6.5,
        m: 0.55 + Math.random() * 0.75,
        t: 0,
        k: 0.45 + Math.random() * 0.5,
        c: piel().piedra[(Math.random() * piel().piedra.length) | 0],
      });
    }
    if (!this.cv) {
      const c = (this.cv = document.createElement('canvas')),
        d = Math.min(2, devicePixelRatio || 1);
      c.className = 'esquirlas';
      c.setAttribute('aria-hidden', 'true');
      c.width = innerWidth * d;
      c.height = innerHeight * d;
      c.getContext('2d').scale(d, d);
      document.body.append(c);
      this.t = performance.now();
      this.raf = requestAnimationFrame((t) => this.paso(t));
    }
  },
  paso(t) {
    const dt = Math.min(0.04, Math.max(0, (t - this.t) / 1000)),
      g = this.cv.getContext('2d');
    this.t = t;
    g.clearRect(0, 0, innerWidth, innerHeight);
    this.l = this.l.filter((p) => (p.t += dt) < p.m);
    for (const p of this.l) {
      p.vy += 620 * dt;
      p.vx *= 1 - 1.4 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.g += p.w * dt;
      g.save();
      g.globalAlpha = Math.min(1, (p.m - p.t) / 0.28);
      g.translate(p.x, p.y);
      g.rotate(p.g);
      g.fillStyle = p.c;
      g.beginPath();
      g.moveTo(-p.r, p.r * p.k * 0.4);
      g.lineTo(-p.r * 0.2, -p.r * p.k);
      g.lineTo(p.r, -p.r * 0.1);
      g.lineTo(p.r * 0.3, p.r * p.k);
      g.closePath();
      g.fill();
      g.restore();
    }
    if (this.l.length) this.raf = requestAnimationFrame((x) => this.paso(x));
    else {
      this.cv.remove();
      this.cv = null;
    }
  },
};

/* ---------- entrada ---------- */
const CLAVE_ENT = 'labra.entrada';
function entrada(soloNombre) {
  let vista = true;
  try {
    vista = !!sessionStorage.getItem(CLAVE_ENT);
    sessionStorage.setItem(CLAVE_ENT, '1');
  } catch {}
  if (!soloNombre && (vista || (activaHoy() && !D.activa.oculta))) return; // a mitad de un entreno se entra directo
  const pide = soloNombre || D.quien === undefined,
    corta = D.entradaDia === hoy() && !pide,
    e = mascEtapa();
  D.entradaDia = hoy();
  guardar();
  const el = document.createElement('div');
  el.className = 'entrada nicho';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Entrada');
  el.innerHTML = `<div class="ent-fondo"></div><div class="ent-luz"></div><div class="ent-c"><div class="ent-m">${mascHTML(e, 'grande')}</div>
    <div class="ent-txt"><div class="ent-marca">${NOMBRE_APP.toUpperCase()}</div>${
      pide
        ? `<form class="ent-form"><h1>Nombre de usuario</h1><input class="ent" id="entNom" maxlength="24" autocomplete="nickname" enterkeyhint="go" aria-label="Nombre de usuario" placeholder="Opcional"><button class="btn pri">Entrar</button><p>Sale en tu perfil. Tus entrenos se guardan en este móvil, sin correo ni contraseña.</p></form>`
        : `<h1>${D.quien ? esc(D.quien) : NIVELES_M[e - 1]}</h1>${D.quien ? `<p>${NIVELES_M[e - 1]}</p>` : ''}`
    }</div></div>`;
  document.body.append(el);
  document.body.classList.add('en-entrada');
  let tFin = 0,
    fuera = false;
  /* la escultura aparece quieta y todo se funde con la app */
  const salir = () => {
    if (fuera) return;
    fuera = true;
    clearTimeout(tFin);
    document.body.classList.remove('en-entrada');
    el.style.pointerEvents = 'none';
    if (_quieto() || !el.animate) {
      el.remove();
      return;
    }
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => el.remove(), 270);
  };
  if (!pide) tFin = setTimeout(salir, corta ? 700 : 1500);
  if (pide) {
    const pon = (n) => {
      D.quien = n;
      guardar();
      $('#entNom')?.blur();
      if (!D.vistoIntro && !$('.intro')) introEncima();
      salir();
    };
    el.querySelector('form').onsubmit = (ev) => {
      ev.preventDefault();
      pon($('#entNom').value.trim());
    };
  } else el.onclick = salir;
}

/* ---------- récord ---------- */
/* baja por arriba, sobre la cabecera: la serie y el descanso quedan libres. No recibe toques y se va sola */
function celebraRecord(cifra, detalle, ejercicio, grande, rect) {
  document.querySelector('.rec-f')?.remove();
  $('#toast').classList.remove('on');
  const el = document.createElement('div');
  el.className = `rec-f nicho ${grande ? 'gr' : ''}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="rf-m">${mascHTML()}</span><span class="rf-t"><small>${grande ? 'Récord de peso' : 'Récord'}</small><b>${esc(cifra)}</b><span>${esc(detalle)}</span></span><img class="rf-i" src="marca/chapas/pr25.webp" alt="">`;
  document.body.append(el);
  if (rect) esquirlas.lanza(rect.left + 24, rect.top + rect.height / 2, grande ? 26 : 14, 0.9);
  setTimeout(() => {
    if (!el.isConnected) return;
    const r = el.getBoundingClientRect();
    esquirlas.lanza(r.left + 60, r.top + r.height * 0.55, grande ? 60 : 28, grande ? 1.5 : 1.1);
  }, 260);
  vibrar(grande ? [40, 50, 70, 50, 140] : [35, 50, 90]);
  setTimeout(
    () => {
      el.classList.add('sale');
      setTimeout(() => el.remove(), 260);
    },
    grande ? 3800 : 3000,
  );
}
