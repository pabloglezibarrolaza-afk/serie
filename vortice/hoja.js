'use strict';
// ================= tema (Oscuro / Claro / Sistema) =================
const TEMAS = { oscuro: 'Oscuro', claro: 'Claro', sistema: 'Sistema' };
const temaClaro = () => D.aj.tema === 'claro' || (D.aj.tema === 'sistema' && matchMedia('(prefers-color-scheme: light)').matches);
function cambiaTema() {
  D.aj.tema = temaClaro() ? 'oscuro' : 'claro';
  guardar();
  aplicarTema();
  const y = scrollY;
  pintar();
  scrollTo(0, y);
}
function aplicarTema() {
  const d = document.documentElement,
    t = D.aj.tema;
  if (t === 'claro' || t === 'sistema') d.dataset.tema = t;
  else delete d.dataset.tema;
  if (pielPuesta() === 'roca') delete d.dataset.piel;
  else d.dataset.piel = pielPuesta();
  coloresRango();
  document.querySelector('meta[name=theme-color]').content = _css('--bg');
  ponerColor(Math.max(0, D.rangoVisto || 0));
}

// ================= hoja inferior =================
function abrirHoja(html, { volver = null, alta = false } = {}) {
  const h = $('#hoja');
  h.innerHTML =
    `<div class="asa"></div><div class="h-cab">${volver ? `<button data-volver aria-label="Volver">${IC.atras}</button>` : '<span></span>'}<button data-cerrar aria-label="Cerrar">${IC.x}</button></div>` +
    html;
  H.guarda = null;
  h.classList.toggle('alta', alta);
  h.style.transition = h.style.transform = $('#velo').style.transition = $('#velo').style.opacity = '';
  $('#velo').classList.add('on');
  h.classList.add('on');
  h.scrollTop = 0;
  h.querySelector('[data-cerrar]').onclick = cerrarHoja;
  const v = h.querySelector('[data-volver]');
  if (v) v.onclick = volver;
}
// pregunta con la cara de la app (sustituye al cuadro del navegador). Se queda encima de la hoja que hubiera
function pregunta(titulo, texto = '', si = 'Sí', no = 'Cancelar') {
  return new Promise((ok) => {
    const v = document.createElement('div'),
      antes = document.activeElement;
    v.id = 'preg';
    v.innerHTML = `<div role="alertdialog" aria-modal="true" aria-label="${esc(titulo)}"><h2>${esc(titulo)}</h2>${texto ? `<p class="texto">${esc(texto)}</p>` : ''}<div class="stack"><button class="btn pri si">${esc(si)}</button><button class="btn hueco no">${esc(no)}</button></div></div>`;
    const fin = (r) => {
        removeEventListener('keydown', tecla, true);
        v.remove();
        if (antes && antes.isConnected) antes.focus({ preventScroll: true });
        ok(r);
      },
      tecla = (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          fin(false);
        } else if (e.key === 'Tab') {
          e.preventDefault();
          const [a, b] = v.querySelectorAll('button');
          (document.activeElement === a ? b : a).focus();
        }
      };
    v.onclick = (e) => {
      if (e.target === v || e.target.closest('.no')) fin(false);
      else if (e.target.closest('.si')) fin(true);
    };
    addEventListener('keydown', tecla, true);
    document.querySelector('#preg')?.remove();
    document.body.append(v);
    v.querySelector('.no').focus({ preventScroll: true });
  });
}
// un ejercicio se llama siempre como en tu rutina de ahora, aunque el entreno viejo lo guardara con otro nombre
function nomEj(id, guardado) {
  for (const d of D.rutina?.dias || []) for (const e of d.ejercicios) if (e.id === id) return e.nombre;
  return guardado;
}
function cerrarHoja() {
  const h = $('#hoja'),
    estaba = h.classList.contains('on');
  $('#velo').classList.remove('on');
  h.classList.remove('on');
  if (h.contains(document.activeElement)) document.activeElement.blur();
  if (estaba) {
    colocarOrbe();
  }
}
$('#velo').onclick = () => (H.guarda || cerrarHoja)(); // el editor pregunta antes de perder cambios
// respuesta al apoyar el dedo: el :active del móvil espera a saber si vas a desplazar
{
  let ult;
  const suelta = () => {
    if (ult) ult.classList.remove('pulsado');
    ult = null;
  };
  addEventListener(
    'pointerdown',
    (e) => {
      suelta();
      ult = e.target.closest && e.target.closest('button:not(:disabled),a[href],summary,label.btn');
      if (ult) ult.classList.add('pulsado');
    },
    { passive: true },
  );
  addEventListener('pointerup', () => setTimeout(suelta, 60), { passive: true });
  addEventListener('pointercancel', suelta, { passive: true });
}
// la hoja sigue al dedo, se cierra por distancia o por velocidad y se puede volver a coger a medio camino
(() => {
  const h = $('#hoja'),
    velo = $('#velo');
  let g = null,
    tFin;
  const pon = (y) => {
    h.style.transform = `translate(-50%, ${y}px)`;
    velo.style.opacity = Math.max(0, 1 - y / h.offsetHeight);
  };
  const limpia = () => {
    h.style.transition = h.style.transform = velo.style.transition = velo.style.opacity = '';
  };
  const coge = () => {
    clearTimeout(tFin);
    h.style.transition = velo.style.transition = 'none';
    h.classList.add('on');
    velo.classList.add('on');
    g.mia = true;
    pon(g.base);
  };
  function empieza(x, y, t, el) {
    if (g || H.guarda || getComputedStyle(h).visibility !== 'visible') return;
    const base = Math.max(0, new DOMMatrixReadOnly(getComputedStyle(h).transform).m42);
    g = { x0: x, y0: y, base, pos: base, mia: false, asa: !!el.closest('.asa, .h-cab') && !el.closest('button'), pts: [[y, t]] };
    for (let n = el; n && n !== h; n = n.parentElement) if (n.scrollTop > 0) g.dentro = true; // lo de dentro aún tiene que subir
    if (base > 1 && !el.closest('button')) coge(); // estaba a medio movimiento
  }
  function mueve(x, y, t, e) {
    if (!g) return;
    const dx = x - g.x0,
      dy = y - g.y0;
    if (!g.mia) {
      if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return;
      if (!(g.asa || (dy > 0 && dy > Math.abs(dx) && h.scrollTop <= 0 && !g.dentro))) {
        g = null;
        return;
      } // es scroll: no tocar
      coge();
    }
    if (e.cancelable) e.preventDefault();
    const p = g.base + y - g.y0;
    g.pos = p < 0 ? (p * 60) / (60 - p * 3) : p;
    pon(g.pos);
    g.pts.push([y, t]);
    while (g.pts.length > 2 && t - g.pts[0][1] > 100) g.pts.shift(); // por arriba cede cada vez menos
  }
  function suelta(t) {
    if (!g) return;
    const { mia, pos, pts } = g;
    g = null;
    if (!mia) return;
    const a = pts[0],
      b = pts[pts.length - 1],
      v = t - b[1] > 80 ? 0 : (b[0] - a[0]) / Math.max(1, b[1] - a[1]); // px por ms
    if (v > 0.5 || (pos > h.offsetHeight * 0.35 && v > -0.2)) {
      // fuera, a la velocidad que llevaba
      const ms = Math.round(Math.max(140, Math.min(280, (h.offsetHeight - pos) / Math.max(v, 1.6))));
      h.style.transition = `transform ${ms}ms var(--curva), visibility 0s ${ms}ms`;
      velo.style.transition = `opacity ${ms}ms`;
      cerrarHoja();
      h.style.transform = velo.style.opacity = '';
      tFin = setTimeout(limpia, ms + 30);
    } else muelle(pos, v); // vuelve arriba, con la velocidad del dedo
  }
  // muelle de verdad: arranca donde está y a la velocidad que lleva; se puede volver a coger
  function muelle(y0, v) {
    limpia();
    if (Math.abs(y0) < 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const z = v < -0.3 ? 0.82 : 1,
      w = (2 * Math.PI) / 0.3,
      v0 = v * 1000,
      wd = w * Math.sqrt(Math.max(0, 1 - z * z)),
      pasos = [];
    const y = (s) =>
      z < 1
        ? Math.exp(-z * w * s) * (y0 * Math.cos(wd * s) + ((v0 + z * w * y0) / wd) * Math.sin(wd * s))
        : Math.exp(-w * s) * (y0 + (v0 + w * y0) * s);
    for (let i = 0; i <= 30; i++) pasos.push(+(1 - y((i / 30) * 0.42) / y0).toFixed(3));
    pasos[30] = 1;
    pon(y0);
    velo.style.transition = 'none';
    void h.offsetWidth;
    h.style.transition = `transform 420ms linear(${pasos.join(',')})`;
    if (!h.style.transition) h.style.transition = 'transform 260ms var(--curva)';
    velo.style.transition = 'opacity 260ms';
    h.style.transform = 'translate(-50%, 0px)';
    velo.style.opacity = 1;
    tFin = setTimeout(limpia, 450);
  }
  h.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) empieza(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e.target);
    },
    { passive: true },
  );
  h.addEventListener('touchmove', (e) => mueve(e.touches[0].clientX, e.touches[0].clientY, e.timeStamp, e), { passive: false });
  h.addEventListener('touchend', (e) => suelta(e.timeStamp));
  h.addEventListener('touchcancel', (e) => suelta(e.timeStamp));
  h.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button || !e.target.closest('.asa, .h-cab') || e.target.closest('button')) return;
    empieza(e.clientX, e.clientY, e.timeStamp, e.target);
    const m = (ev) => mueve(ev.clientX, ev.clientY, ev.timeStamp, ev),
      u = (ev) => {
        suelta(ev.timeStamp);
        removeEventListener('pointermove', m);
        removeEventListener('pointerup', u);
      };
    addEventListener('pointermove', m);
    addEventListener('pointerup', u);
  });
})();
