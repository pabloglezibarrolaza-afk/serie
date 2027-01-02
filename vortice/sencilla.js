/* ================= VERSIÓN SENCILLA =================
   Tiene lo mismo que la completa, con tres pestañas y cada cosa en un solo sitio:
   Hoy (entrenar), Rutina (qué toca) y Progreso, que es un índice corto con cinco páginas. Tema, preguntar y ajustes, arriba en las tres.
   Es la de serie. La completa se elige en Ajustes, «Versión de la app», o entrando con ?version=completa. */
'use strict';
/* la sencilla es la de serie; '' es cómo se guardaba la completa hasta el 2-ene-2027 */
const sencilla = () => D.aj.version !== 'completa' && D.aj.version !== '';
function ponVersion(k) {
  D.aj.version = k;
  guardar();
}
const botonAjustes = () => (sencilla() ? `<button class="b-chat" data-ajustes aria-label="Ajustes">${ICO('ajustes')}</button>` : '');
/* las páginas de Progreso. Las claves son las mismas que usa la completa, así los atajos de toda la app llegan a su sitio */
const PAGINAS = {
  nivel: [
    'Tu nivel',
    () => {
      const p = piezasPerfil();
      return `${p.hero}${p.niveles}<h2>Nivel de cada músculo</h2>${musculosNivel()}<button class="btn hueco" data-aj="rangos" style="margin-top:12px">Cómo se calcula</button>`;
    },
  ],
  fuerza: [
    'Fuerza',
    () => {
      const p = piezasResumen();
      return `${p.cab}${p.cuerpo}${p.rec}${D.regs.length ? `<h2>Ejercicios</h2>${vFuerza()}` : ''}`;
    },
  ],
  historial: ['Entrenos', () => vHistorial()],
  logros: ['Logros y constancia', () => `${piezasPerfil().constancia}${vLogros()}`],
  resumenes: ['Tus resúmenes', () => `<div class="pg-res">${tarjetasResumen(true)}</div>`],
};
function vProgresoSencillo() {
  const pag = PAGINAS[progTiempo];
  if (pag)
    return `<header class="top sen-cab"><button class="b-atras" data-pag="" aria-label="Volver a Progreso">${IC.atras}</button><h1>${pag[0]}</h1></header>${pag[1]()}`;
  progTiempo = 'resumen';
  progEtapa = 'todo';
  progPer = 'todo'; // «Fuerza» se abre con la misma cifra que se ve aquí
  progMus = null;
  progBusca = '';
  const N = nivelFuerza(),
    A = D.regs.length ? analisis(rangoProg()) : null,
    prox = cercaLogros()[0],
    fila = (k, t, s, n = '') =>
      `<button class="item" data-pag="${k}"><div class="c"><b>${t}</b><small>${s}</small></div>${n ? `<span class="sen-n cifra">${n}</span>` : ''}${IC.sigue}</button>`;
  return `<header class="top perfil-cab"><h1>Progreso</h1><div class="b-cab">${botonTema()}${botonChat()}${botonAjustes()}</div></header>
  <button class="sen-nivel nicho" data-pag="nivel">${figura('sen-fig')}<span class="c"><small>Tu nivel</small><b class="t">${nombreNivel()}</b><small>${N.sin ? textoFalta() : subNivel()}</small><em>Ver tu nivel ${IC.sigue}</em></span></button>
  ${D.regs.length ? '' : `<div class="card pg-nada"><p>Al apuntar el primer entreno, aquí salen tus marcas.</p></div>${tarjetaCargar()}`}
  <div class="lista sen-indice">${fila('fuerza', 'Fuerza', 'Ejercicios, récords y músculos', A && A.ejs.length ? (plano(A.sube) ? '0 %' : pct(A.sube)) : '')}${fila('historial', 'Entrenos', 'Calendario y semana a semana', D.regs.length ? String(listaDias().length) : '')}${fila('logros', 'Logros y constancia', prox ? `Siguiente: ${esc(prox.l.t)}` : 'Los tienes todos', `${logrosHechos()}/${LOGROS.length}`)}${tarjetasResumen(true) ? fila('resumenes', 'Tus resúmenes', 'Del mes y del año') : ''}</div>`;
}
function irPagina(k) {
  progTiempo = k || 'resumen';
  pasaPestana(k ? 1 : -1, () => {
    pintar();
    scrollTo(0, 0);
  });
}
/* lo que en la completa engancha Perfil (aMas) */
function atarPagina() {
  if (progTiempo === 'nivel') {
    atarFormas();
    atarMusculos(cerrarHoja);
  }
  document.querySelectorAll('#app [data-aj]').forEach(
    (b) =>
      (b.onclick = () => {
        deAjustes = false;
        abrirAjuste(b.dataset.aj);
      }),
  );
  const h = $('#app [data-hist-cal]');
  if (h) h.onclick = () => irPagina('historial');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pag], [data-ajustes]');
  if (!b) return;
  if (b.dataset.pag != null) {
    vibrar(6);
    irPagina(b.dataset.pag);
    return;
  }
  deAjustes = false;
  abrirAjuste('ajustes');
});
/* menos filas: lo de una sola vez va junto en «Tus datos» y «Ayuda» */
function ajustesSencillos(aj, rir) {
  const pc = pesoCorporal(),
    o = D.rutina.objetivo || 4;
  return `<h1>Ajustes</h1><h2>Tú</h2><div class="lista">${aj('cuerpo', 'Peso, altura y edad', pc ? `${f(pc)} kg${D.sexo ? '' : ', falta el sexo'}` : 'Sin poner')}${aj('objetivo', 'Entrenos por semana', String(o))}${aj('nombre', 'Nombre de usuario', D.quien ? esc(D.quien) : 'Sin poner')}</div>
  <h2>Al entrenar</h2><div class="lista">${aj('descanso', 'Descanso entre series', D.aj.descanso ? `${Math.floor(D.aj.descanso / 60)}:${pad(D.aj.descanso % 60)} min` : 'Sin temporizador')}${rir}${aj('avisos', 'Avisos', avisosPuestos() ? 'Activados' : 'Apagados')}</div>
  <h2>La app</h2><div class="lista">${aj('tema', 'Aspecto', `${piel().nombre}, ${TEMAS[D.aj.tema || 'oscuro'].toLowerCase()}`)}${aj('version', 'Versión de la app', 'Sencilla')}${aj('datos', 'Tus datos', 'Copia, importar y borrar')}${aj('ayuda', 'Ayuda', 'Cómo funciona y calculadoras')}</div>`;
}
const filaAj = (k, t, s) => `<button class="item" data-aj2="${k}"><div class="c"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${IC.sigue}</button>`;
HOJAS.datos = () =>
  `<h1>Tus datos</h1><div class="lista" style="margin-top:14px">${filaAj('copia', 'Copia de seguridad', 'Viven solo en este móvil')}${filaAj('importar', 'Importar notas o Excel', 'Pega lo que tenías apuntado y se convierte en entrenos')}${filaAj('enlace', `Abrir un enlace de ${NOMBRE_APP}`, 'Una rutina o unos entrenos que te han mandado')}</div><button class="btn peligro" id="reset" style="margin-top:14px">Borrar todo y empezar de cero</button>`;
HOJAS.ayuda = () =>
  `<h1>Ayuda</h1><div class="lista" style="margin-top:14px">${filaAj('guia', 'Cómo funciona')}${filaAj('rangos', 'Cómo se calcula el nivel')}${filaAj('calc', 'Calculadoras', 'Tu máximo en cada ejercicio y los discos')}<a class="item" href="${CASA}index.html"><div class="c"><b>Ver la portada</b></div>${IC.sigue}</a></div>`;
HOJAS.objetivo = () =>
  `<h1>Entrenos por semana</h1><div class="chips f obj-ch" style="margin-top:14px">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="chip ${n === (D.rutina.objetivo || 4) ? 'on' : ''}" data-obj-aj="${n}">${n}</button>`).join('')}</div>`;
ATAR_AJUSTE.objetivo = () =>
  document.querySelectorAll('[data-obj-aj]').forEach(
    (b) =>
      (b.onclick = () => {
        D.rutina.objetivo = +b.dataset.objAj;
        guardar();
        pintar();
        abrirAjuste('ajustes');
      }),
  );
HOJAS.version = () =>
  `<h1>Versión de la app</h1><p class="texto sangria">Tus entrenos son los mismos en las dos. Se puede cambiar cuando quieras.</p><div class="lista">${[
    ['sencilla', 'Sencilla', 'Tres pestañas, con cada cosa en su sitio'],
    ['completa', 'Completa', 'Lo mismo en cuatro pestañas, con más a la vista'],
  ]
    .map(
      ([k, t, s]) =>
        `<button class="item" data-version-op="${k}"><div class="c"><b>${t}</b><small>${s}</small></div>${sencilla() === (k === 'sencilla') ? '<span class="etq">Puesta</span>' : ''}</button>`,
    )
    .join('')}</div>`;
ATAR_AJUSTE.version = () =>
  document.querySelectorAll('[data-version-op]').forEach(
    (b) =>
      (b.onclick = () => {
        ponVersion(b.dataset.versionOp);
        cerrarHoja();
        pestana = 'entreno';
        progTiempo = 'resumen';
        pintar();
        scrollTo(0, 0);
        toast(sencilla() ? 'Versión sencilla puesta' : 'Versión completa puesta');
      }),
  );
