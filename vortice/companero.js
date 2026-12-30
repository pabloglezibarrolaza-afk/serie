/* ================= TE ACOMPAÑA =================
   Una sola escultura que va pasando de sitio: la cabecera de Hoy, Perfil y el chat. Mientras entrenas, solo su cara en la cabecera y la fiesta del récord (entrada.js).
   Aquí están también el aviso de récord y las pantallas grandes (rango de fuerza y nivel nuevo). */
'use strict';
const orbe = crearMascota(); // se llama «orbe» porque conserva su interfaz
/* dónde toca estar ahora mismo */
function colocarOrbe() {
  const hoja = document.querySelector('#hoja.on .orbe'); if (hoja) { orbe.montar(hoja); return; }
  const el = document.querySelector('#app .orbe'); if (el) orbe.montar(el);
}
function ponerColor(i) { document.documentElement.style.setProperty('--rg', RANGOS[i].ac); }

/* no habla sola */
window.bichoDecir = () => {};
window.bicho = () => {};
window.bichoEnfado = () => {};

/* un récord no te quita de lo que haces: un aviso pequeño arriba con su insignia, que se va solo */

function avisoRecord(titulo, detalle, rect, grande) {
  let el = document.getElementById('record'); if (!el) { el = document.createElement('div'); el.id = 'record'; el.setAttribute('role', 'status'); document.body.append(el); }
  // no tapa nada: va dentro de la barra del descanso; si no hay barra, en la línea de la tarjeta que acabas de marcar
  setTimeout(() => { const barra = document.getElementById('descanso'), pieza = `<img src="marca/chapas/pr25.webp" alt=""><span><b>${esc(titulo)}</b><small>${esc(detalle)}</small></span>`;
    const linea = !barra.classList.contains('on') && document.querySelector('#app .fila.brilla')?.closest('.ej')?.querySelector('.ej-h .meta');
    if (linea) { linea.classList.add('rec'); linea.setAttribute('role', 'status'); linea.innerHTML = `<img src="marca/chapas/pr25.webp" alt=""><b>${esc(titulo)}</b>`; return; }
    el.innerHTML = pieza; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); barra.classList.toggle('conrec', barra.classList.contains('on'));
    clearTimeout(el._t); el._t = setTimeout(() => { el.classList.remove('on'); Promise.allSettled(el.getAnimations().map((x) => x.finished)).then(() => { if (!el.classList.contains('on')) barra.classList.remove('conrec'); }); }, 3600); }, 0); // la barra crece cuando el aviso ya se ha ido
  vibrar(grande ? [30, 40, 60] : [20, 30, 20]);
}
function abrirPantalla(html, clase = '') { document.querySelector('.pantalla')?.remove(); const p = document.createElement('div'); p.className = 'pantalla ' + clase; p.setAttribute('role', 'dialog'); p.innerHTML = html; document.body.append(p); return p; }
/* la fuerza en siete tramos, uno por rango conseguido */
const capasRango = (i) => `<div class="tramos">${RANGOS.map((r, k) => `<i style="${k <= i ? `background:var(--rango-${k + 1})` : ''}"></i>`).reverse().join('')}</div>`;
/* subir de rango: a lo grande. «primera» = la primera vez que la app te coloca */
function fiestaRango(antes, ahora, primera) {
  const R = rangos(), mus = MUS_ORDEN.filter((g) => R.mus[g]).sort((a, b) => R.mus[b].nota - R.mus[a].nota)[0];
  const p = abrirPantalla(`<div class="centro"><div class="sub-r">${primera ? 'Tu rango de fuerza' : 'Subes de rango de fuerza'}</div><div class="g">${RANGOS[ahora].n}</div>
    <p>${primera ? `Nivel ${NIVEL[ahora].toLowerCase()} para lo que pesas. ${mus ? `Lo más fuerte, ${nombreGrupo(mus).toLowerCase()}.` : ''}` : `Nivel ${NIVEL[ahora].toLowerCase()} para lo que pesas. Dejas atrás ${RANGOS[antes].n}.`}</p>${capasRango(ahora)}</div>
    <div class="pie"><button class="btn pri">${primera ? 'Ver de dónde sale' : 'Seguir'}</button>${primera ? '<button class="btn hueco" data-no>Ahora no</button>' : ''}</div>`, 'momento nicho');
  vibrar([80, 50, 80]);
  const fuera = () => { p.remove(); ponerColor(ahora); pintar(); }; p.querySelector('.btn.pri').onclick = () => { if (primera) pestana = 'mas'; fuera(); scrollTo(0, 0); }; const no = p.querySelector('[data-no]'); if (no) no.onclick = fuera;
}
/* nivel nuevo: aparece el anterior, se revela el nuevo (reveal del paquete) y lo celebra una vez */
function fiestaEtapa(antes, ahora, seguir) {
  const p = abrirPantalla(`<div class="centro"><div class="revela">${mascHTML(antes, 'grande', true)}</div>
    <div class="rotulo"><div class="sub-r">Nivel ${antes} de 7</div><div class="g">${NIVELES_M[antes - 1]}</div></div><p class="luego">Antes, ${NIVELES_M[antes - 1]}. Lo ganado no se pierde.</p></div><div class="pie"><button class="btn pri">Seguir</button></div>`, 'momento nicho');
  const m = p.querySelector('.v-mascot'), img = m.querySelector('img'), pone = () => { img.src = mascSrc(ahora, true); img.alt = mascAlt(ahora); m.style.setProperty('--v-level-scale', escalaM(ahora, true)); p.querySelector('.sub-r').textContent = `Nivel ${ahora} de 7`; p.querySelector('.g').textContent = NIVELES_M[ahora - 1]; p.classList.add('llega'); };
  if (_quieto()) pone();
  else setTimeout(() => { pone(); m.classList.add('is-changing'); setTimeout(() => { m.classList.remove('is-changing'); }, 440); }, 650);
  vibrar([40, 60, 40]);
  p.querySelector('.btn.pri').onclick = () => { const fuera = () => { p.remove(); pintar(); if (seguir) seguir(); }; if (_quieto()) fuera(); else p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).onfinish = fuera; };
}
/* comprueba si hay nivel nuevo (solo al terminar un entreno) */
function revisarEtapa(silencio) {
  const e = etapaMascota(D).e, v = D.etapaVista;
  if (!v || silencio) { D.etapaVista = Math.max(v || 1, e); guardar(); return null; }
  if (e > v) { D.etapaVista = e; guardar(); return [v, e]; }
  return null;
}
/* después de cada cambio: ¿has subido? El rango que ves nunca baja */
/* los que ya tenías con nombre propio: si el nombre deja claro cuál es, se enlazan solos */
function enlazaFichas() {
  for (const e of ejerciciosConocidos()) { if ((D.ficha || {})[e.id] != null || fichaEj(_limpio(e.nombre))) continue; const n = sinTilde(e.nombre), x = /\babduc|\babrir\b/.test(n) ? 'Abductores en máquina' : /\baduc|\bcerrar\b/.test(n) ? 'Aductores en máquina' : ''; if (x) D.ficha = { ...(D.ficha || {}), [e.id]: x }; }
}
function revisarRango(silencio) {
  enlazaFichas(); const R = rangos(); if (!R.hay) return;
  // escala nueva (30-dic): lo que se vio con la antigua no vale; se recoloca sin avisos
  if (D.escalaF !== 3) { D.escalaF = 3; D.rangosMus = {}; delete D.rangoPend; if (D.rangoVisto != null) { D.rangoVisto = R.i; silencio = true; } }
  D.rangosMus = D.rangosMus || {}; let sube = null;
  for (const g of MUS_ORDEN) { const m = R.mus[g]; if (!m) continue; const v = D.rangosMus[g]; if (v == null || m.i > v) { if (v != null && !silencio) sube = [g, m.i]; D.rangosMus[g] = m.i; } }
  const v = D.rangoVisto; if (v == null || silencio) { D.rangoVisto = Math.max(v || 0, R.i); guardar(); ponerColor(D.rangoVisto); return; }
  // entrenando no se interrumpe: se avisa en pequeño y se enseña al terminar
  if (R.i > v && D.activa && D.activa.fecha === hoy()) { if (D.rangoPend !== R.i) { D.rangoPend = R.i; guardar(); setTimeout(() => avisoRecord(`Subes a ${RANGOS[R.i].n}`, 'Te lo enseño al terminar'), 3000); } return; }
  if (R.i > v) { delete D.rangoPend; D.rangoVisto = R.i; guardar(); setTimeout(() => fiestaRango(v, R.i), 600); }
  else if (sube) { guardar(); setTimeout(() => avisoRecord(`${nombreGrupo(sube[0])} sube a ${RANGOS[sube[1]].n}`, 'Míralo en tu perfil'), 3000); }
}
