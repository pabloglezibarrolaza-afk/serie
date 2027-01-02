/* ================= TE ACOMPAÑA =================
   Una sola escultura que va pasando de sitio: la cabecera de Hoy, Perfil y el chat. Mientras entrenas, solo su cara en la cabecera y la fiesta del récord (entrada.js).
   Aquí están también el aviso de récord y las pantallas grandes (nivel nuevo). */
'use strict';
const orbe = crearMascota(); // se llama «orbe» porque conserva su interfaz
/* dónde toca estar ahora mismo */
function colocarOrbe() {
  const hoja = document.querySelector('#hoja.on .orbe');
  if (hoja) {
    orbe.montar(hoja);
    return;
  }
  const el = document.querySelector('#app .orbe');
  if (el) orbe.montar(el);
}
function ponerColor(i) {
  document.documentElement.style.setProperty('--rg', RANGOS[i].ac);
}

/* no habla sola */
window.bichoDecir = () => {};
window.bicho = () => {};
window.bichoEnfado = () => {};

/* un récord no te quita de lo que haces: un aviso pequeño arriba con su insignia, que se va solo */

function avisoRecord(titulo, detalle, rect, grande) {
  let el = document.getElementById('record');
  if (!el) {
    el = document.createElement('div');
    el.id = 'record';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  // no tapa nada: va dentro de la barra del descanso; si no hay barra, en la línea de la tarjeta que acabas de marcar
  setTimeout(() => {
    const barra = document.getElementById('descanso'),
      pieza = `<img src="marca/chapas/pr25.webp" alt=""><span><b>${esc(titulo)}</b><small>${esc(detalle)}</small></span>`;
    const linea =
      !barra.classList.contains('on') && document.querySelector('#app .fila.brilla')?.closest('.ej')?.querySelector('.ej-h .meta');
    if (linea) {
      linea.classList.add('rec');
      linea.setAttribute('role', 'status');
      linea.innerHTML = `<img src="marca/chapas/pr25.webp" alt=""><b>${esc(titulo)}</b>`;
      return;
    }
    el.innerHTML = pieza;
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
    barra.classList.toggle('conrec', barra.classList.contains('on'));
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.classList.remove('on');
      Promise.allSettled(el.getAnimations().map((x) => x.finished)).then(() => {
        if (!el.classList.contains('on')) barra.classList.remove('conrec');
      });
    }, 3600);
  }, 0); // la barra crece cuando el aviso ya se ha ido
  vibrar(grande ? [30, 40, 60] : [20, 30, 20]);
}
function abrirPantalla(html, clase = '') {
  document.querySelector('.pantalla')?.remove();
  const p = document.createElement('div');
  p.className = 'pantalla ' + clase;
  p.setAttribute('role', 'dialog');
  p.innerHTML = html;
  document.body.append(p);
  return p;
}
/* la fuerza en siete tramos, uno por nivel conseguido */
const capasRango = (i) =>
  `<div class="tramos">${RANGOS.map((r, k) => `<i style="${k <= i ? `background:var(--rango-${k + 1})` : ''}"></i>`)
    .reverse()
    .join('')}</div>`;
/* subir de nivel fuera de un entreno (al editar uno antiguo, por ejemplo) */
function fiestaRango(antes, ahora) {
  const p = abrirPantalla(
    `<div class="centro"><div class="sub-r">Subes de nivel</div><div class="g">${RANGOS[ahora].n}</div>
    <p>Por lo que levantas para lo que pesas. Dejas atrás ${RANGOS[antes].n}.</p>${capasRango(ahora)}</div>
    <div class="pie"><button class="btn pri">Seguir</button></div>`,
    'momento nicho',
  );
  vibrar([80, 50, 80]);
  p.querySelector('.btn.pri').onclick = () => {
    p.remove();
    ponerColor(ahora);
    pintar();
  };
}
/* comprueba si hay nivel nuevo (solo al terminar un entreno). D.etapaVista = el último que se celebró; D.nivelFijo = el que ya no baja */
function revisarEtapa(silencio) {
  const N = nivelFuerza(),
    v = D.etapaVista;
  if (N.sin) return null;
  D.rankeado ||= hoy();
  if (!N.faltan.length) D.nivelFijo = Math.max(D.nivelFijo || 1, N.e);
  const e = mascEtapa(N);
  if (silencio || e > (v || 0)) D.etapaVista = silencio ? e : Math.max(v || 0, e);
  guardar();
  return !silencio && e > (v || 0) ? [v || 1, e, !v] : null; // el tercero: es la primera vez que te la dice
}
/* si se corrige el peso o un entreno antiguo, el nivel se vuelve a calcular entero */
function recalcularNivel() {
  D.nivelFijo = 0;
  D.rangoVisto = null;
  D.rangosMus = {};
  revisarEtapa(true);
  revisarRango(true);
}
/* después de cada cambio: ¿has subido? */
/* los que ya tenías con nombre propio: si el nombre deja claro cuál es, se enlazan solos */
function enlazaFichas() {
  for (const e of ejerciciosConocidos()) {
    if ((D.ficha || {})[e.id] != null || fichaEj(_limpio(e.nombre))) continue;
    const n = sinTilde(e.nombre),
      x = /\babduc|\babrir\b/.test(n) ? 'Abductores en máquina' : /\baduc|\bcerrar\b/.test(n) ? 'Aductores en máquina' : '';
    if (x) D.ficha = { ...(D.ficha || {}), [e.id]: x };
  }
}
function revisarRango(silencio) {
  enlazaFichas();
  if (nivelFuerza().sin) return; // sin nivel todavía: tampoco se dice el de cada músculo
  const R = rangos();
  if (!R.hay) return;
  // escala nueva (30-dic): lo que se vio con la antigua no vale; se recoloca sin avisos
  if (D.escalaF !== 3) {
    D.escalaF = 3;
    D.rangosMus = {};
    delete D.rangoPend;
    if (D.rangoVisto != null) {
      D.rangoVisto = R.i;
      silencio = true;
    }
  }
  D.rangosMus = D.rangosMus || {};
  let sube = null;
  for (const g of MUS_ORDEN) {
    const m = R.mus[g];
    if (!m) continue;
    const v = D.rangosMus[g];
    if (v == null || m.i > v) {
      if (v != null && !silencio) sube = [g, m.i];
      D.rangosMus[g] = m.i;
    }
  }
  const v = D.rangoVisto;
  if (v == null || silencio) {
    D.rangoVisto = Math.max(v || 0, R.i);
    guardar();
    ponerColor(D.rangoVisto);
    return;
  }
  // entrenando no se interrumpe: se avisa en pequeño y se enseña al terminar
  if (R.i > v && D.activa && D.activa.fecha === hoy()) {
    if (D.rangoPend !== R.i) {
      D.rangoPend = R.i;
      guardar();
      setTimeout(() => avisoRecord(`Subes a nivel ${RANGOS[R.i].n}`, 'Se ve al terminar'), 3000);
    }
    return;
  }
  if (R.i > v) {
    delete D.rangoPend;
    D.rangoVisto = R.i;
    guardar();
    setTimeout(() => fiestaRango(v, R.i), 600);
  } else if (sube) {
    guardar();
    setTimeout(() => avisoRecord(`${nombreGrupo(sube[0])} sube a ${RANGOS[sube[1]].n}`, 'Míralo en tu perfil'), 3000);
  }
}
