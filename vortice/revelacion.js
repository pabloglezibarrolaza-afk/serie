/* ================= TU NIVEL, POR PRIMERA VEZ =================
   Nadie tiene nivel hasta completar su rutina una vez (calibrado, en mascota.js). Ese día se descubre aquí, una sola vez:
   cada músculo carga un disco en la barra, se hace el silencio y la escultura sube nivel a nivel hasta el tuyo. Tocando se salta al final. */
'use strict';
/* lo enseña si toca y no hay nada delante; true si lo ha abierto */
function revelaPendiente() {
  if (D.revelado || nivelFuerza().sin || document.querySelector('.entrada, .reve, .intro') || (activaHoy() && !D.activa.oculta)) return false;
  revelacion();
  return true;
}
function revelacion() {
  const N = nivelFuerza(),
    e = mascEtapa(N),
    C = calibrado(),
    mus = MUS_ORDEN.filter((g) => g !== 'core' && N.mus[g]),
    orden = [...mus].sort((a, b) => N.mus[b].nota - N.mus[a].nota),
    serie = (x) => (x.serie.kg > 0 ? `${f(x.serie.kg)} kg × ${x.serie.reps}` : `${x.serie.reps} repeticiones`);
  cerrarHoja();
  const el = document.createElement('div');
  el.className = 'reve nicho';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Tu nivel');
  el.innerHTML = `<div class="ent-fondo"></div><div class="ent-luz"></div><div class="rv-sombra"></div><div class="rv-c">
    <p class="rv-sobre">${C.total && C.hechos >= C.total ? 'Rutina completada' : 'Tus marcas'}</p>
    <div class="pr-esc"><canvas aria-hidden="true"></canvas><div class="pr-fig">${mascHTML(1, '', true)}</div></div>
    <div class="rv-txt"></div>
    <div class="rv-pie"><button class="btn pri" hidden>Seguir</button></div></div>`;
  document.body.append(el);
  document.body.classList.add('en-entrada');
  const q = (s) => el.querySelector(s),
    txt = q('.rv-txt'),
    img = q('.pr-fig img'),
    fig = q('.pr-fig .v-mascot'),
    esce = escenario(q('.pr-esc'));
  esce.etapa(1);
  for (let k = 1; k <= e; k++) new Image().src = mascSrc(k, true);
  let salta = _quieto(),
    sigue = null;
  const espera = (ms) =>
    salta
      ? Promise.resolve()
      : new Promise((r) => {
          const t = setTimeout(r, ms);
          sigue = () => (clearTimeout(t), r());
        });
  const anima = (x, k, o) => !salta && x.animate && x.animate(k, { easing: 'cubic-bezier(0.16, 1, 0.3, 1)', ...o });
  const chispas = (n, v) => {
    if (salta) return;
    const r = q('.pr-fig').getBoundingClientRect();
    esquirlas.lanza(r.left + r.width / 2, r.top + r.height * 0.5, n, v);
  };
  const forma = (k) => {
    img.src = mascSrc(k, true);
    img.alt = mascAlt(k);
    esce.etapa(k);
  };
  async function corre() {
    esce.va({ edad: 4, alto: 168, peso: pesoCorporal() || 70, barra: 1, kg: 20 });
    await espera(900);
    // 1. cada músculo, con su mejor marca, carga la barra
    for (let i = 0; i < mus.length && !salta; i++) {
      const g = mus[i],
        x = N.mus[g].top[0];
      txt.innerHTML = `<h1>${nombreGrupo(g)}</h1><p>${esc(x.nombre)}</p><b class="cifra">${serie(x)}</b>`;
      [...txt.children].forEach((c, k) => anima(c, [{ opacity: 0, transform: 'translate3d(0, 22px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: k * 50, fill: 'backwards' }));
      esce.va({ edad: 4 + (i + 1) * 4.5, giro: -(i + 1) * 0.5, kg: 20 + (i + 1) * 30 });
      anima(fig, [{ transform: 'none' }, { transform: 'translate3d(0, 5px, 0) scale(1.015, 0.985)' }, { transform: 'none' }], { duration: 300 });
      vibrar(14);
      chispas(7, 0.7);
      await espera(820);
    }
    // 2. silencio
    txt.innerHTML = '';
    el.classList.add('calla');
    esce.va({ barra: 0, kg: 20 });
    if (!salta) vibrar([20, 380, 20]);
    await espera(1150);
    el.classList.remove('calla');
    // 3. la escultura sube de nivel en nivel y cada vez tarda más
    for (let k = 1; k < e && !salta; k++) {
      forma(k);
      txt.innerHTML = `<h1 class="paso">${NIVELES_M[k - 1]}</h1>`;
      esce.va({ alto: 168 + k * 6, edad: 31 + k * 1.5, giro: -3 - k * 0.4 });
      anima(fig, [{ transform: 'scale(0.94)' }, { transform: 'none' }], { duration: 260 });
      vibrar(10 + k * 4);
      chispas(8 + k * 3, 0.8 + k * 0.06);
      await espera(330 + k * 70);
    }
    final();
  }
  function final() {
    if (el.classList.contains('fin')) return;
    D.revelado = hoy();
    guardar();
    el.classList.remove('calla');
    el.classList.add('fin');
    forma(e);
    esce.va({ barra: 0, alto: 210, edad: 42, giro: -6.2 });
    const p = pctNota(N.nota),
      fuerte = orden[0],
      flojo = orden[orden.length - 1];
    q('.rv-sobre').textContent = D.quien ? `${D.quien}, tu nivel` : 'Tu nivel';
    txt.innerHTML = `<h1>${NIVELES_M[e - 1]}</h1>
      <div class="rv-tr" aria-hidden="true">${NIVELES_M.map((_, k) => `<i class="${k < e ? 'si' : ''}" style="--k:${k}"></i>`).join('')}</div>
      <p>Más fuerte que el <b>${p} %</b> de la gente de tu peso</p>
      <p class="rv-det">${N.faltan.length ? `Provisional. Falta ${_ylista(N.faltan.map((g) => nombreGrupo(g).toLowerCase()))}.` : fuerte !== flojo ? `Lo más fuerte: ${nombreGrupo(fuerte).toLowerCase()}. A mejorar: ${nombreGrupo(flojo).toLowerCase()}.` : ''}</p>`;
    anima(txt.firstElementChild, [{ opacity: 0, transform: 'scale(2.1)' }, { opacity: 1, transform: 'scale(0.97)', offset: 0.55 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
    [...txt.children].slice(1).forEach((c, k) => anima(c, [{ opacity: 0, transform: 'translate3d(0, 14px, 0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 480 + k * 130, fill: 'backwards' }));
    anima(fig, [{ transform: 'scale(1.13)' }, { transform: 'scale(0.985)', offset: 0.5 }, { transform: 'none' }], { duration: 620 });
    anima(q('.rv-c'), [0, -7, 6, -4, 2, 0].map((y) => ({ transform: `translate3d(0, ${y}px, 0)` })), { duration: 380, easing: 'linear' });
    vibrar([60, 40, 150]);
    chispas(80, 1.7);
    const b = q('.rv-pie .btn');
    b.hidden = false;
    anima(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 1000, fill: 'backwards' });
    b.focus({ preventScroll: true });
    b.onclick = salir;
    pintar();
  }
  function salir() {
    document.body.classList.remove('en-entrada');
    el.style.pointerEvents = 'none';
    const quita = () => (esce.fin(), el.remove());
    if (_quieto() || !el.animate) return quita();
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' });
    setTimeout(quita, 290);
  }
  el.onclick = (ev) => {
    if (salta || ev.target.closest('.btn')) return;
    salta = true;
    sigue?.();
  };
  corre();
}
