/* ================= ENTRADA Y RÉCORDS =================
   La entrada al abrir la app (se talla en espiral y salta a su sitio en Hoy), tu nombre, y la fiesta de cada récord.
   Nada de esto bloquea: la entrada se salta tocando y el récord no recibe toques. */
'use strict';
const TONOS_PIEDRA = ['#F5D9B1', '#E0B986', '#C99B69', '#956A43', '#6B4A30'];
/* esquirlas: un solo lienzo encima de todo, que se quita solo cuando cae la última */
const esquirlas = {
  l: [], cv: null, raf: 0, t: 0,
  lanza(x, y, n, fuerza = 1, ang = null) {
    if (_quieto()) return;
    for (let i = 0; i < n; i++) { const a = ang == null ? Math.random() * 6.283 : ang + (Math.random() - .5) * 1.3, v = (90 + Math.random() * 260) * fuerza;
      this.l.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * fuerza, g: Math.random() * 6.283, w: (Math.random() - .5) * 11, r: 1.6 + Math.random() ** 2 * 6.5, m: .55 + Math.random() * .75, t: 0, k: .45 + Math.random() * .5, c: TONOS_PIEDRA[Math.random() * TONOS_PIEDRA.length | 0] }); }
    if (!this.cv) { const c = this.cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.className = 'esquirlas'; c.setAttribute('aria-hidden', 'true'); c.width = innerWidth * d; c.height = innerHeight * d; c.getContext('2d').scale(d, d); document.body.append(c); this.t = performance.now(); this.raf = requestAnimationFrame((t) => this.paso(t)); }
  },
  paso(t) {
    const dt = Math.min(.04, Math.max(0, (t - this.t) / 1000)), g = this.cv.getContext('2d'); this.t = t; g.clearRect(0, 0, innerWidth, innerHeight);
    this.l = this.l.filter((p) => (p.t += dt) < p.m);
    for (const p of this.l) { p.vy += 620 * dt; p.vx *= 1 - 1.4 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.g += p.w * dt;
      g.save(); g.globalAlpha = Math.min(1, (p.m - p.t) / .28); g.translate(p.x, p.y); g.rotate(p.g); g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.r, p.r * p.k * .4); g.lineTo(-p.r * .2, -p.r * p.k); g.lineTo(p.r, -p.r * .1); g.lineTo(p.r * .3, p.r * p.k); g.closePath(); g.fill(); g.restore(); }
    if (this.l.length) this.raf = requestAnimationFrame((x) => this.paso(x)); else { this.cv.remove(); this.cv = null; }
  },
};

/* ---------- entrada ---------- */
const CLAVE_ENT = 'labra.entrada';
function entrada(soloNombre) {
  let vista = true; try { vista = !!sessionStorage.getItem(CLAVE_ENT); sessionStorage.setItem(CLAVE_ENT, '1'); } catch {}
  if (!soloNombre && (vista || (activaHoy() && !D.activa.oculta))) return; // a mitad de un entreno se entra directo
  const pide = soloNombre || D.quien === undefined, corta = D.entradaDia === hoy() && !pide, e = mascEtapa(), ritmo = corta ? 1.9 : 1;
  D.entradaDia = hoy(); guardar();
  const el = document.createElement('div'); el.className = 'entrada nicho'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Entrada');
  el.innerHTML = `<div class="ent-fondo"></div><div class="ent-luz"></div><div class="ent-c"><div class="ent-m">${mascHTML('none', e, 'grande')}</div>
    <div class="ent-txt"><div class="ent-marca">${NOMBRE_APP.toUpperCase()}</div>${pide ? `<form class="ent-form"><h1>Nombre de usuario</h1><input class="ent" id="entNom" maxlength="24" autocomplete="nickname" enterkeyhint="go" aria-label="Nombre de usuario" placeholder="Opcional"><button class="btn pri">Entrar</button><p>Sale en tu perfil. Tus entrenos se guardan en este móvil, sin correo ni contraseña.</p></form>`
      : `<h1>${D.quien ? esc(D.quien) : NIVELES_M[e - 1]}</h1>${D.quien ? `<p>${NIVELES_M[e - 1]}</p>` : ''}`}</div></div>`;
  document.body.append(el); document.body.classList.add('en-entrada');
  const fig = el.querySelector('.v-mascot__figure'), img = fig.querySelector('img'), quieto = _quieto(); let fuera = false, t0 = 0, tFin = 0, acabado = false;
  const mascara = (a) => { const m = a >= 400 ? '' : `conic-gradient(from -110deg at 50% 40%, #000 ${a - 40}deg, rgba(0,0,0,.1) ${a}deg)`; img.style.webkitMaskImage = m; img.style.maskImage = m; };
  /* al salir, la figura viaja hasta su sitio en Hoy: es la misma */
  const salir = () => {
    if (fuera) return; fuera = true; clearTimeout(tFin); mascara(400); if (mascEtapa() !== e) { img.src = mascSrc(mascEtapa()); img.closest('.v-mascot').style.setProperty('--v-level-scale', escalaM(mascEtapa())); } document.body.classList.remove('en-entrada');
    const destino = pestana === 'entreno' && scrollY < 4 && $('#app .hv .figura .v-mascot__figure'), quita = () => { el.remove(); if (destino) destino.style.visibility = ''; };
    el.classList.add('sale'); el.style.pointerEvents = 'none';
    if (quieto || !el.animate) { quita(); return; }
    const op = { duration: 460, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' };
    el.querySelectorAll('.ent-txt,.ent-luz').forEach((x) => x.animate([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: 140, fill: 'forwards' }));
    el.querySelector('.ent-fondo').animate([{ opacity: 1 }, { opacity: 0 }], { ...op, easing: 'ease-out' });
    const m = el.querySelector('.ent-m');
    if (destino) { const a = fig.getBoundingClientRect(), b = destino.getBoundingClientRect(); destino.style.visibility = 'hidden';
      m.style.transformOrigin = '50% 50%'; m.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})` }], op); }
    else m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    setTimeout(quita, 470);
  };
  const listo = () => { if (acabado) return; acabado = true; el.classList.add('hecha'); if (!pide) tFin = setTimeout(salir, corta ? 380 : 1150); };
  const DUR = 1050 / ritmo;
  const talla = (t) => {
    if (fuera || acabado || !el.isConnected) return; t0 ||= t; const p = Math.min(1, (t - t0) / DUR), q = 1 - (1 - p) ** 2, a = q * 400; mascara(a);
    if (p < .94) { const r = fig.getBoundingClientRect(), an = (a - 20 - 200) * Math.PI / 180, d = Math.random() * .42 * r.height; esquirlas.lanza(r.left + r.width / 2 + Math.cos(an) * Math.min(d, r.width * .4), r.top + r.height * .4 + Math.sin(an) * d, corta ? 2 : 3, .8, an); requestAnimationFrame(talla); }
    else { mascara(400); const r = fig.getBoundingClientRect(); esquirlas.lanza(r.left + r.width / 2, r.top + r.height * .45, corta ? 14 : 34, 1.35); el.querySelector('.v-mascot').dataset.motion = 'celebrate'; listo(); }
  };
  if (quieto) listo(); else { mascara(0); (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(talla)); setTimeout(() => { if (!acabado) { mascara(400); listo(); } }, DUR + 1500); }
  if (pide) {
    const pon = (n) => { D.quien = n; guardar(); $('#entNom')?.blur(); if (!D.vistoIntro && !$('.intro')) introEncima(); salir(); };
    el.querySelector('form').onsubmit = (ev) => { ev.preventDefault(); pon($('#entNom').value.trim()); };
  } else el.onclick = salir;
}

/* ---------- récord ---------- */
/* baja por arriba, sobre la cabecera: la serie y el descanso quedan libres. No recibe toques y se va sola */
function celebraRecord(cifra, detalle, ejercicio, grande, rect) {
  document.querySelector('.rec-f')?.remove(); $('#toast').classList.remove('on');
  const el = document.createElement('div'); el.className = `rec-f nicho ${grande ? 'gr' : ''}`; el.setAttribute('role', 'status');
  el.innerHTML = `<span class="rf-m">${mascHTML('none')}</span><span class="rf-t"><small>${grande ? 'Récord de peso' : 'Récord'}</small><b>${esc(cifra)}</b><span>${esc(detalle)}</span></span><img class="rf-i" src="marca/insignias/record.webp" alt="">`;
  document.body.append(el);
  if (rect) esquirlas.lanza(rect.left + 24, rect.top + rect.height / 2, grande ? 26 : 14, .9);
  setTimeout(() => { if (!el.isConnected) return; const r = el.getBoundingClientRect(); el.querySelector('.v-mascot').dataset.motion = 'celebrate'; esquirlas.lanza(r.left + 60, r.top + r.height * .55, grande ? 60 : 28, grande ? 1.5 : 1.1); }, 260);
  vibrar(grande ? [30, 40, 60, 40, 90] : [20, 30, 40]);
  setTimeout(() => { el.classList.add('sale'); setTimeout(() => el.remove(), 260); }, grande ? 3800 : 3000);
}
