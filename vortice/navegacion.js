'use strict';
// app de formato fijo: nada de zoom con dos dedos ni con doble toque (iOS ignora user-scalable)
['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) =>
  document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }),
);
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  },
  { passive: false },
);
// ================= navegación =================
let pestana = 'entreno';
const borr = {}; // borradores de series sin confirmar
const ORDEN = ['entreno', 'rutina', 'progreso', 'mas'];
document.querySelectorAll('nav.tabs button').forEach(
  (b) =>
    (b.onclick = () => {
      cerrarHoja();
      if (pestana === 'bicho' && b.dataset.t !== 'bicho') salirBicho();
      const dx = pestana === 'bicho' ? 0 : ORDEN.indexOf(b.dataset.t) - ORDEN.indexOf(pestana);
      vibrar(6);
      pestana = b.dataset.t;
      if (sencilla()) progTiempo = 'resumen';
      pasaPestana(Math.sign(dx), () => {
        pintar();
        window.scrollTo(0, 0);
      });
    }),
);
/* La pantalla nueva se dibuja al momento y entra deslizándose por el lado de su pestaña.
   Sin View Transitions a propósito: en el iPhone congelan la pantalla mientras le hacen la foto y la colocan más arriba. */
let paso = null;
function pasaPestana(d, cambia) {
  if (paso) paso.cancel();
  paso = null;
  cambia();
  const A = $('#app');
  if (!d || _quieto() || !A.animate) return;
  const yo = A.animate(
    [
      { transform: `translate3d(${d * 72}px, 0, 0)`, opacity: 0.4 },
      { opacity: 1, offset: 0.4 },
      { transform: 'translate3d(0, 0, 0)', opacity: 1 },
    ],
    { duration: 280, easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)' },
  );
  paso = yo;
  yo.onfinish = () => {
    if (paso === yo) paso = null;
  };
}
function marcaPestana() {
  const m = $('nav.tabs .marca-t'),
    i = ORDEN.indexOf(pestana);
  m.classList.toggle('no', i < 0);
  if (i >= 0) m.style.setProperty('--i', i);
}
let vuelta = 'entreno'; // de dónde venías al abrir el chat
function abrirChat() {
  if (pestana === 'bicho') return;
  vuelta = pestana;
  cerrarHoja();
  const habia = !!D.preguntaSinResp;
  calmarBicho(true);
  pestana = 'bicho';
  pintar();
  window.scrollTo(0, 0);
  if (habia) $('#chatIn')?.focus();
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-chat]')) abrirChat();
  else if (e.target.closest('[data-cambia-tema]')) cambiaTema();
  else if (e.target.closest('.hv-fig')) ((pestana = 'mas'), pintar(), scrollTo(0, 0));
});
function pintar() {
  asegurarEtapas();
  document.body.classList.toggle('sencilla', sencilla());
  if (sencilla() && pestana === 'mas') {
    pestana = 'progreso'; // en la sencilla el nivel vive en Progreso, en su página
    progTiempo = 'nivel';
  }
  document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === pestana));
  marcaPestana();
  // La barra de días (A1, B1, A2, B2) NO se vuelve a dibujar: se reutiliza la misma, así no se mueve al tocar un día.
  // (sacarla del DOM aunque sea un instante le reinicia el scroll, así que se queda quieta y se cambia lo de alrededor)
  const app = $('#app'),
    vieja = app.querySelector('.dias'),
    tmp = document.createElement('div');
  if (pestana !== 'bicho' && document.body.classList.contains('en-chat')) salirBicho();
  tmp.innerHTML = { entreno: vEntreno, bicho: vBicho, progreso: vProgreso, rutina: vRutina, mas: vMas }[pestana]();
  const nueva = tmp.querySelector('.dias');
  if (vieja && nueva && vieja.dataset.k === nueva.dataset.k && nueva.parentNode === tmp) {
    [...app.childNodes].forEach((n) => {
      if (n !== vieja) n.remove();
    });
    const kids = [...tmp.childNodes],
      i = kids.indexOf(nueva);
    vieja.before(...kids.slice(0, i));
    vieja.after(...kids.slice(i + 1));
    const on = nueva.querySelector('.on')?.dataset.dia;
    vieja.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c.dataset.dia === on));
  } else {
    app.replaceChildren(...tmp.childNodes);
  }
  ({ entreno: aEntreno, bicho: aBicho, progreso: aProgreso, rutina: aRutina, mas: aMas })[pestana]();
  atarAvisoPeso(app);
  verElegido();
  marcarNoLeido();
  colocarOrbe();
  const cs = app.querySelector('[data-semana]');
  if (cs)
    cuerpoTrabajo(
      cs,
      D.regs.filter((r) => r.series.length && lunes(r.fecha) === cs.dataset.semana),
    );
}

// la fila de días: el elegido, siempre a la vista
function verElegido() {
  const n = $('#app .dias'),
    on = n?.querySelector('.on');
  if (on && (on.offsetLeft - 16 < n.scrollLeft || on.offsetLeft + on.offsetWidth + 16 > n.scrollLeft + n.clientWidth))
    n.scrollLeft = Math.max(0, on.offsetLeft - 16);
}
document.fonts?.ready.then(verElegido);

// tarjeta para pegar el enlace con tus entrenos (sale cuando la app está vacía)
const tarjetaCargar = () =>
  D.saltarCarga
    ? ''
    : `<div class="card stack" style="margin-bottom:16px"><b>¿Tienes un enlace con tus entrenos?</b><p class="texto">Cópialo, toca «Pegar enlace» y se carga todo: tus marcas, tu progreso y tu rutina. Si no tienes, sáltatelo.</p>
    <button class="btn pri" id="codPegar">Pegar enlace y cargar</button>
    <div style="display:flex;gap:8px"><input class="ent" id="codIn2" placeholder="o pégalo a mano" autocomplete="off" autocapitalize="off"><button class="btn peq" id="codOk2">Cargar</button></div>
    <div class="fila-btn"><button class="btn" id="impAbrir2">Importar notas o Excel</button><button class="btn" id="saltarCarga">Saltar</button></div></div>`;
const codigoDe = (v) => {
  const m =
    String(v || '')
      .trim()
      .match(/cargar=([a-z0-9]+)/) ||
    String(v || '')
      .trim()
      .match(/^([a-z0-9]{6,20})$/);
  return m ? m[1] : '';
};
const atarCargar = () => {
  const i2 = $('#impAbrir2');
  if (i2) i2.onclick = hojaImportar;
  const sc = $('#saltarCarga');
  if (sc)
    sc.onclick = () => {
      D.saltarCarga = true;
      guardar();
      pintar();
      toast('Vale. Si algún día tienes un enlace, está en Perfil');
    };
  const pg = $('#codPegar');
  if (pg)
    pg.onclick = async () => {
      try {
        const t = await navigator.clipboard.readText();
        const c = codigoDe(t);
        if (!c) {
          toast('Lo que tienes copiado no es un enlace de la app');
          return;
        }
        cargarCodigo(c, true);
      } catch {
        toast('No se puede leer lo copiado: pégalo abajo a mano');
        $('#codIn2')?.focus();
      }
    };
  const c2 = $('#codOk2');
  if (c2)
    c2.onclick = () => {
      const v = $('#codIn2').value.trim();
      const m = v.match(/cargar=([a-z0-9]+)/) || v.match(/^([a-z0-9]{6,20})$/);
      cargarCodigo(m ? m[1] : '', true);
    };
};
// ================= BIENVENIDA =================
function aBienvenida() {
  document.querySelectorAll('[data-plant]').forEach(
    (b) =>
      (b.onclick = () => {
        const t = PLANTILLAS.find((x) => x.id === b.dataset.plant);
        if (!t) return;
        D.rutina = { ...JSON.parse(JSON.stringify(t.r)), nombre: D.rutina.nombre || 'Rutina 1', desde: D.rutina.desde || hoy() };
        D.plantilla = t.id;
        D.saltarCarga = true;
        D.hoyDia = null;
        guardar();
        pintar();
        window.scrollTo(0, 0);
        toast(`Rutina «${t.nombre}» lista. Cámbiala en Rutina`);
        setTimeout(
          () =>
            window.bichoDecir &&
            window.bichoDecir(
              hoyDescanso() ? 'Hoy toca descansar. Mañana empezamos.' : 'Hoy empezamos. Elige un peso cómodo y dale al ✓.',
              6,
            ),
          1200,
        );
      }),
  );
  const m = $('#bienMontar');
  if (m)
    m.onclick = () => {
      D.saltarCarga = true;
      guardar();
      pestana = 'rutina';
      pintar();
      window.scrollTo(0, 0);
    };
  const i = $('#bienImp');
  if (i) i.onclick = hojaImportar;
  atarCargar();
}
