/* ================= VERSIÓN SENCILLA =================
   Los mismos datos y las mismas piezas, con tres pestañas y cada cosa en un solo sitio:
   Hoy (entrenar), Rutina (qué toca) y Progreso (nivel, ejercicios, entrenos y «Más»). Tema, preguntar y ajustes, arriba en las tres.
   Se elige en Ajustes, «Versión de la app», o entrando con ?version=sencilla (?version=completa vuelve a la otra). La completa no cambia. */
'use strict';
const sencilla = () => D.aj.version === 'sencilla';
function ponVersion(k) {
  D.aj.version = k;
  guardar();
}
const botonAjustes = () => (sencilla() ? `<button class="b-chat" data-ajustes aria-label="Ajustes">${ICO('ajustes')}</button>` : '');
const PAGINAS = {
  logros: ['Logros', () => vLogros()],
  fuerza: ['Fuerza al detalle', () => vFuerza()],
  semanas: ['Semana a semana', () => `${vSemana()}<h2>Últimas 8 semanas</h2>${vOchoSemanas()}`],
  resumenes: ['Tus resúmenes', () => `<div class="pg-res">${tarjetasResumen(true)}</div>`],
};
function vProgresoSencillo() {
  const pag = PAGINAS[progTiempo];
  if (pag)
    return `<header class="top sen-cab"><button class="b-atras" data-pag="" aria-label="Volver a Progreso">${IC.atras}</button><h1>${pag[0]}</h1></header>${pag[1]()}`;
  progTiempo = 'resumen';
  progEtapa = 'todo';
  progMus = null;
  progBusca = '';
  const cab = `<header class="top perfil-cab"><h1>Progreso</h1><div class="b-cab">${botonTema()}${botonChat()}${botonAjustes()}</div></header>`,
    N = nivelFuerza(),
    nivel = `<section class="sen-nivel nicho">${figura('hv-fig')}<div class="c"><small>Tu nivel</small><h2>${nombreNivel()}</h2><p>${N.sin ? textoFalta() : subNivel()}</p></div>${N.sin === 'datos' ? '<button class="btn pri" data-nivel>Poner peso y sexo</button>' : '<button class="btn hoy-sec" data-nivel>Ver por músculo</button>'}</section>`;
  const fila = (k, t, s) => `<button class="item" data-pag="${k}"><div class="c"><b>${t}</b><small>${s}</small></div>${IC.sigue}</button>`,
    res = tarjetasResumen(true),
    mas = `<h2>Más</h2><div class="lista">${fila('logros', 'Logros', `${logrosHechos()} de ${LOGROS.length}`)}${D.regs.length ? `${fila('fuerza', 'Fuerza al detalle', 'Por músculo y entre periodos')}${fila('semanas', 'Semana a semana', 'Qué músculos has trabajado')}` : ''}${res ? fila('resumenes', 'Tus resúmenes', 'Del mes y del año') : ''}</div>`;
  if (!D.regs.length)
    return `${cab}${nivel}<div class="card pg-nada"><p>Al apuntar el primer entreno, aquí salen tus marcas.</p></div>${tarjetaCargar()}${mas}`;
  const A = analisis(rangoProg()),
    n = listaDias().length;
  return `${cab}${nivel}
  <h2>Ejercicios</h2>${A.ejs.length ? `<p class="texto sen-sube"><b>${plano(A.sube) ? '0 %' : pct(A.sube)}</b> de fuerza desde el principio</p>` : ''}<div id="pgEjs">${listaEjs(false)}</div>
  <h2>Entrenos</h2>${vCalendario()}<div class="sen-par"><button class="btn hueco" data-pg="entrenos">Ver ${n === 1 ? 'el entreno' : `los ${n}`}</button><button class="btn hueco" data-pg="nuevo">Añadir</button></div>
  ${mas}`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pag], [data-nivel], [data-ajustes]');
  if (!b) return;
  if (b.dataset.pag != null) {
    progTiempo = b.dataset.pag || 'resumen';
    pintar();
    scrollTo(0, 0);
    return;
  }
  deAjustes = false;
  abrirAjuste('ajustes' in b.dataset ? 'ajustes' : nivelFuerza().sin === 'datos' ? 'cuerpo' : 'fuerza');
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
  `<h1>Tus datos</h1><div class="lista" style="margin-top:14px">${filaAj('copia', 'Copia de seguridad', 'Viven solo en este móvil')}${filaAj('importar', 'Importar notas o Excel')}${filaAj('enlace', 'Cargar un enlace')}</div><button class="btn peligro" id="reset" style="margin-top:14px">Borrar todo y empezar de cero</button>`;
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
    ['', 'Completa', 'Cuatro pestañas, con todo a la vista'],
    ['sencilla', 'Sencilla', 'Tres pestañas y lo justo en cada una'],
  ]
    .map(
      ([k, t, s]) =>
        `<button class="item" data-version-op="${k}"><div class="c"><b>${t}</b><small>${s}</small></div>${(D.aj.version || '') === k ? '<span class="etq">Puesta</span>' : ''}</button>`,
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
