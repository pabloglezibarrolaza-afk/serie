/* ================= PANTALLAS: Hoy, Rutina, Perfil y elegir ejercicio ================= */
'use strict';
/* iconos del sprite de la marca */
const ICO = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="marca/iconos.svg#${n}"/></svg>`;
const IC = { check: ICO('hecho'), x: ICO('mas', 'x45'), atras: ICO('atras'), mas: ICO('mas'), lupa: ICO('buscar'), sigue: ICO('atras', 'sigue') };
const nivelTxt = () => `Nivel ${mascEtapa()} · ${NIVELES_M[mascEtapa() - 1]}`;
/* la escultura dentro de su anillo de avance; en Hoy lleva al Perfil */
const figura = (cls = '') => { const t = cls.includes('hv-fig') ? 'button' : 'div'; return `<${t} class="figura ${cls}" ${t === 'button' ? 'aria-label="Ver tu perfil"' : ''}>${anilloNivel()}<span class="orbe"></span></${t}>`; };
/* claro u oscuro, a mano en las cuatro pestañas: el icono lo decide el CSS */
const botonTema = () => `<button class="b-chat b-tema" data-cambia-tema aria-label="Cambiar entre claro y oscuro">${ICO('sol', 'sol')}${ICO('luna', 'luna')}</button>`;
const botonChat = () => `<button class="b-chat ${(D.chatNoLeido || 0) > 0 ? 'aviso' : ''}" data-chat aria-label="Preguntar">${ICO('chat')}</button>`;

/* ================= BIENVENIDA (app sin rutina) ================= */
const cajaEnlace = () => `<div class="card stack"><p class="texto">Copia el enlace que te han pasado y toca aquí: carga las marcas, el progreso y la rutina.</p><button class="btn pri" id="codPegar">Pegar enlace y cargar</button>
  <div style="display:flex;gap:8px"><input class="ent" id="codIn2" placeholder="o pégalo a mano" autocomplete="off" autocapitalize="off"><button class="btn peq" id="codOk2">Cargar</button></div></div>`;
const logoLinea = () => `<div class="logo-l"><img src="marca/logo-piedra.webp" alt=""><span class="palabra">${NOMBRE_APP.toUpperCase()}</span></div>`;
/* entrada para quien llega de cero: tres pasos, se desliza o se pulsa, y siempre se puede saltar */
const verIntro = () => !D.vistoIntro && !D.regs.length && !D.cargado && !D.saltarCarga && !/[?&](cargar|rutina)=/.test(location.search);
/* la introducción de tres pasos está en perfil.js */
function vBienvenida() {
  const con = D.regs.length > 0;
  if (verIntro()) return vIntro();
  return `<header class="bienvenida nicho">${!con && D.vistoIntro ? `<button class="b-atras" id="verIntro" aria-label="Volver a la introducción">${IC.atras}</button>` : ''}${logoLinea()}${figura('media')}<h1>${con ? 'Monta tu rutina' : '¿Por dónde empiezas?'}</h1><p class="sub">${con ? 'Está vacía. Tus entrenos de antes siguen guardados.' : 'Elige una rutina, monta la tuya o trae tus notas.'}</p></header>
  <h2>Elige una de ejemplo</h2>
  <div class="lista">${PLANTILLAS.map((t) => `<button class="item" data-plant="${t.id}"><div class="c"><b>${esc(t.nombre)}</b><small>${esc(t.sub)}</small></div>${IC.sigue}</button>`).join('')}</div>
  <div class="stack" style="margin-top:14px"><button class="btn" id="bienMontar">Montarla yo desde cero</button>
  ${con ? '' : `<button class="btn" id="bienImp">Ya apunto en notas o Excel</button>`}</div>
  ${con ? '' : `<h2>¿Te han pasado un enlace?</h2>${cajaEnlace()}`}`;
}

/* La pantalla Hoy, el entreno y el cierre están en hoy.js */
/* el cuerpo con lo trabajado: más color cuantas más series */
const seriesPorMusculo = (rs) => { const o = {}; for (const r of rs) { const g = grupoDe(r.ej, r.nombre); o[g] = (o[g] || 0) + normales(r).length; } return o; };
function cuerpoTrabajo(el, rs) { if (!el) return; const o = seriesPorMusculo(rs), mx = Math.max(1, ...Object.values(o)), ac = _rgb(_css('--musculo')), base = _rgb('#8A6A2C'); ponCuerpo(el, { colorDe: (g) => o[g] ? _aHex(_mez(base, ac, .35 + .65 * o[g] / mx)) : '', tocar: (g) => toast(`${nombreGrupo(g)}: ${plur(o[g] || 0, 'serie')}`) }); }
function hojaEjHoy() {
  const dia = diaPorId(diaDeHoy()); if (!dia) return; let siempre = false;
  hojaElegir({ titulo: 'Añadir ejercicio', extra: `<div class="chips f"><button class="chip on" data-si="0">Solo hoy</button><button class="chip" data-si="1">Siempre en ${esc(dia.nombre)}</button></div>`,
    puestos: () => ejsHoy(dia).map((x) => x.id), atar: () => document.querySelectorAll('[data-si]').forEach((b) => b.onclick = () => { siempre = b.dataset.si === '1'; document.querySelectorAll('[data-si]').forEach((c) => c.classList.toggle('on', c === b)); }),
    elegir: (e) => { if (siempre) dia.ejercicios.push(e); else D.extraHoy = { fecha: hoy(), dia: dia.id, ejercicios: [...(D.extraHoy && D.extraHoy.fecha === hoy() && D.extraHoy.dia === dia.id ? D.extraHoy.ejercicios : []), e] }; D.hoyDia = { fecha: hoy(), dia: dia.id }; guardar(); pintar(); toast(siempre ? `${e.nombre}, añadido a ${dia.nombre}` : `${e.nombre}, solo hoy`); } });
}

/* ================= ELEGIR UN EJERCICIO =================
   Escribiendo o tocando el cuerpo. Primero salen los que ya haces. Si no existe, se crea y la app propone el músculo. */
function hojaElegir({ titulo, extra = '', elegir, puestos = () => [], atar, cerrarAl = false }) {
  let g = null, q = '', eq = null;
  abrirHoja(`<h1>${titulo}</h1>${extra}<div class="busca">${IC.lupa}<input class="ent" id="bq" placeholder="Busca: press, remo, sentadilla…" autocomplete="off" autocapitalize="off" enterkeyhint="search"></div><div id="bcuerpo"></div><div id="blista"></div>`, { alta: true }); if (atar) atar();
  const acc = () => _css('--ac'), opc = (fn, cual) => ({ colorDe: (z) => z === cual() ? acc() : '', nombre: 'Toca un músculo', tocar: (z) => z && fn(z) });
  const cuerpo = () => { const ya = $('#bcuerpo .c3d'); if (ya && !q) { ponCuerpo(ya, opc(pon, () => g)); $('#bcuerpo').querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === g)); const p = $('#bcuerpo .texto'); if (p) p.hidden = !!g; return; } $('#bcuerpo').innerHTML = q ? '' : `<div class="c3d elegir"></div>${g ? '' : '<p class="texto" style="text-align:center;margin-bottom:10px">Toca un músculo o escribe el nombre</p>'}<div class="chips f" style="justify-content:center">${MUS_ORDEN.map((m) => `<button class="chip ${m === g ? 'on' : ''}" data-m="${m}">${nombreGrupo(m)}</button>`).join('')}</div>`; ponCuerpo($('#bcuerpo .c3d'), opc(pon, () => g)); $('#bcuerpo').querySelectorAll('[data-m]').forEach((b) => b.onclick = () => pon(b.dataset.m)); };
  const pon = (m) => { g = g === m ? null : m; vibrar(10); cuerpo(); lista(); };
  function lista() {
    const ya = new Set(puestos()), mios = ejerciciosConocidos().map((x) => ({ ...x, g: grupoDe(x.id, x.nombre), eq: equipoDe(x.id, x.nombre), mio: true })), qf = _fichas(q);
    const mf = mios.filter((x) => (!g || q || x.g === g) && (!q || parecido(qf, { f: _fichas(x.nombre), fa: [..._fichas(x.nombre), ...(fichaEj(x.nombre)?.fa || [])] }) > 0)), vistos = new Set(mios.map((x) => _norm(x.nombre)));
    const lf = (q || g ? buscarLista(q, q ? null : g) : []).filter((x) => !vistos.has(x.k)), it = (x) => { const p = x.id && ya.has(x.id); return `<button class="item ${p ? 'puesto' : ''}" data-n="${esc(x.nombre || x.n)}" data-idx="${esc(x.id || '')}"><div class="c"><b>${esc(x.nombre || x.n)}</b><small>${nombreGrupo(x.g)}, ${EQUIPO[x.eq].toLowerCase()}</small></div><span class="mas">${p ? IC.check : IC.mas}</span></button>`; };
    const exacto = q && (vistos.has(_norm(q)) || LISTA_EJ.some((e) => e.k === _norm(q)));
    $('#blista').innerHTML = `${mf.length ? `<h2>Los que ya haces</h2><div class="lista">${mf.slice(0, q || g ? 40 : 12).map(it).join('')}</div>` : ''}${lf.length ? `<h2>${q ? 'De la lista' : nombreGrupo(g)}</h2><div class="lista">${lf.slice(0, 60).map(it).join('')}</div>` : ''}${q && !exacto ? `<button class="btn" id="bnuevo" style="margin-top:14px">Crear «${esc(q.trim())}»</button>` : ''}`;
    $('#blista').querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { if (b.classList.contains('puesto')) { toast('Ya lo tienes puesto'); return; } const x = b.dataset.idx ? null : LISTA_EJ.find((e) => e.n === b.dataset.n); tomar({ id: b.dataset.idx || slug(b.dataset.n), nombre: b.dataset.n, g: x?.g, eq: x?.eq }); });
    const n = $('#bnuevo'); if (n) n.onclick = () => crear(q.trim());
  }
  function tomar({ id, nombre, g: gg, eq: ee }) { if (gg) D.musculos = { ...(D.musculos || {}), [id]: gg }; if (ee) D.equipo = { ...(D.equipo || {}), [id]: ee }; const viejo = dias().flatMap((d) => d.ejercicios).find((e) => e.id === id); elegir({ id, nombre, series: viejo?.series || 3, reps: viejo?.reps || (gg === 'core' ? '12-15' : '8-12'), notas: '' }); if (cerrarAl) cerrarHoja(); else if ($('#blista')) lista(); }
  function crear(nombre) {
    const fi = fichaEj(nombre), rg = GRUPOS.find((x) => x[2].test(sinTilde(nombre))); let m = fi?.g || rg?.[0] || null, e = equipoDe('', nombre); const sabe = !!m; nombre = nombre[0].toUpperCase() + nombre.slice(1);
    $('#bcuerpo').innerHTML = ''; $('.busca').style.display = 'none';
    const pinta = () => { $('#blista').innerHTML = `<div class="card stack"><div><span class="lab">Nombre</span><input class="ent" id="cnom" value="${esc(nombre)}" maxlength="50"></div><div><span class="lab">${sabe ? 'Músculo: he puesto el que creo que es, cámbialo si no' : 'No sé qué músculo es. Tócalo en el cuerpo'}</span><div class="c3d elegir"></div><div class="chips f">${MUS_ORDEN.map((x) => `<button class="chip ${x === m ? 'on' : ''}" data-m="${x}" >${nombreGrupo(x)}</button>`).join('')}</div></div><div><span class="lab">Con qué se hace</span><div class="chips f">${Object.entries(EQUIPO).map(([k, t]) => `<button class="chip ${k === e ? 'on' : ''}" data-e="${k}" >${t}</button>`).join('')}</div></div></div><div class="stack" style="margin-top:14px"><button class="btn pri" id="cok">Crear y añadir</button><button class="btn hueco" id="cno">Volver a la lista</button></div>`;
      const t = (x) => { m = x; nombre = $('#cnom').value; pinta(); }; ponCuerpo($('#blista .c3d'), opc(t, () => m)); $('#blista').querySelectorAll('[data-m]').forEach((b) => b.onclick = () => t(b.dataset.m)); $('#blista').querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { e = b.dataset.e; nombre = $('#cnom').value; pinta(); });
      const vuelve = () => { $('.busca').style.display = ''; $('#bq').value = q = ''; cuerpo(); lista(); }; $('#cno').onclick = vuelve;
      $('#cok').onclick = () => { const n = $('#cnom').value.trim(); if (!n) { toast('Ponle nombre'); return; } if (!m) { toast('Elige qué músculo trabaja'); return; } const ya = ejerciciosConocidos().find((x) => _norm(x.nombre) === _norm(n)); if (ya && puestos().includes(ya.id)) { toast('Ya lo tienes puesto'); return; } vuelve(); tomar({ id: ya ? ya.id : slug(n), nombre: n, g: m, eq: e }); }; };
    pinta();
  }
  $('#bq').oninput = (e) => { const antes = !!q; q = e.target.value; if (antes !== !!q) cuerpo(); lista(); }; cuerpo(); lista();
}

/* ================= RUTINA ================= */
/* lo que trabaja la sesión, sobre el cuerpo entero de frente y de espaldas: cuantas más series, más encendido */
function musSesion(d) { const n = {}; for (const e of d.ejercicios) { const g = grupoDe(e.id, e.nombre); if (MUS_ORDEN.includes(g)) n[g] = (n[g] || 0) + (+e.series || 0); } return Object.entries(n).filter((x) => x[1]).sort((x, y) => y[1] - x[1] || MUS_ORDEN.indexOf(x[0]) - MUS_ORDEN.indexOf(y[0])); }
/* la pantalla Rutina y la edición de ejercicios están en perfil.js */

/* ================= PERFIL ================= */
const COLORES = { 25: 'var(--rango-7)', 20: 'var(--rango-5)', 15: 'var(--rango-2)', 10: 'var(--rango-4)', 5: 'var(--tx)', 2.5: 'var(--tx2)', 1.25: 'var(--rango-3)' };
/* la pantalla Perfil está en perfil.js */
/* cuanto más arriba, más fuerza */
const escalera = (i) => `<div class="escalera">${RANGOS.map((r, k) => `<div class="${k === i ? 'aqui' : k < i ? 'ya' : ''}">${capasRango(k)}<b>${r.n}</b><small>${NIVEL[k]}</small></div>`).join('')}</div>`;
const formCuerpo = () => `<div class="card"><span class="lab">Tu peso</span><div class="campo"><input id="fcP" inputmode="decimal" placeholder="70" value="${pesoCorporal() ? f(pesoCorporal()) : ''}" aria-label="Tu peso en kilos"><span>kg</span></div><span class="lab" style="margin-top:14px">Sexo, para comparar con gente como tú</span><div class="chips f" id="fcS" style="margin:4px 0 14px">${[['h', 'Hombre'], ['m', 'Mujer'], ['n', 'Prefiero no decirlo']].map(([k, t]) => `<button class="chip ${D.sexo === k ? 'on' : ''}" data-s="${k}">${t}</button>`).join('')}</div><button class="btn pri" id="fcOk">Ver mi rango</button></div>`;
function atarForm(cierra) {
  const ok = $('#fcOk'); if (!ok) return; let s = D.sexo; document.querySelectorAll('#fcS [data-s]').forEach((b) => b.onclick = () => { s = b.dataset.s; document.querySelectorAll('#fcS [data-s]').forEach((c) => c.classList.toggle('on', c === b)); });
  ok.onclick = () => { const v = num($('#fcP').value); if (!v || v < 25 || v > 300) { toast('Pon tu peso en kilos'); $('#fcP').focus(); return; } if (!s) { toast('Elige una de las tres opciones'); return; } const nuevoR = faltanDatos(); D.sexo = s; D.peso = D.peso.filter((p) => p.fecha !== hoy()); D.peso.push({ fecha: hoy(), kg: v }); if (nuevoR) { D.rangoVisto = null; D.rangosMus = {}; } guardar(); if (cierra) cerrarHoja(); pintar(); if (nuevoR) presentarRango(); else { revisarRango(); toast('Guardado'); } revisarLogros(); };
}
const reglaRango = (e) => `<div class="regla"><div class="tr">${RANGOS.map((r, k) => `<i style="${k <= e.i ? `background:${RANGOS[e.i].ac}` : ''}"></i>`).join('')}</div>${e.nota0 < e.nota - .04 ? `<s style="left:${e.nota0 / 7 * 100}%"></s>` : ''}<u style="left:${e.nota / 7 * 100}%"></u></div>`;
function hojaRangoMus(g, volver = null) {
  if (faltanDatos()) { toast('Primero pon tu peso'); return; } const m = rangos().mus[g]; if (!m) { toast('Entrena ese músculo y te digo el nivel'); return; }
  abrirHoja(`<div class="eyebrow">${nombreGrupo(g)}</div><h1 style="color:${RANGOS[m.i].ac}">${RANGOS[m.i].n}</h1><p class="texto" style="margin:4px 4px 14px">Nivel ${NIVEL[m.i].toLowerCase()}. Cuentan tus tres mejores ejercicios; las máquinas, la mitad.</p>
   <div class="stack">${m.ejs.map((e, k) => `<button class="card rej" data-rej="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="ej-h"><b>${esc(e.nombre)}</b><b style="color:${RANGOS[e.i].ac}">${RANGOS[e.i].n}</b></div>${reglaRango(e)}<small>${e.reps ? `Haces ${Math.round(e.v)}. Lo normal es ${Math.round(e.normal)}.` : `Tu máximo ronda los <b>${f(e.v, 0)} kg</b>. Alguien de nivel medio de tu peso, <b>${f(e.c[2], 0)} kg</b>.`}${e.falta ? ` Para ${RANGOS[e.i + 1].n}, ${e.falta}.` : ''}${e.doble ? ' Cuento la mitad: parece la suma de las dos mancuernas.' : ''}${k < 3 ? '' : ' Este no cuenta.'}</small></button>`).join('')}</div>`, { volver });
  document.querySelectorAll('[data-rej]').forEach((b) => b.onclick = () => hojaEjercicio(b.dataset.rej, b.dataset.nom, () => hojaRangoMus(g, volver)));
}
const HOJAS = {
  tema: () => `<h1>Claro u oscuro</h1><div class="lista" style="margin-top:14px">${Object.entries(TEMAS).map(([k, t]) => `<button class="item" data-tema-op="${k}"><div class="c"><b>${t}</b>${k === 'sistema' ? '<small>Como tengas el móvil</small>' : ''}</div>${(D.aj.tema || 'oscuro') === k ? '<span class="etq">Puesto</span>' : ''}</button>`).join('')}</div>`,
  cuerpo: () => { const peso = [...D.peso].sort((a, b) => a.fecha.localeCompare(b.fecha)); return `<h1>Peso y sexo</h1><p class="texto" style="margin:4px 4px 14px">Sirven para saber qué nivel tiene lo que levantas. No salen de tu móvil.</p>${formCuerpo().replace('Ver mi rango', 'Guardar')}${peso.length >= 2 ? `<h2>Tu peso</h2><div class="card">${linea(peso.map((p) => ({ x: fCorta(p.fecha), y: p.kg })))}</div>` : ''}`; },
  rangos: () => { const c = cortesEj('press-banca', 'Press banca'), pc = pesoCorporal(); return `<h1>Cómo se calcula</h1><div class="stack" style="margin-top:12px"><div class="card"><h3>Por lo que levantas</h3><p class="texto" style="margin-top:6px">Miro los kilos que mueves, lo que pesas y tu sexo, y lo comparo con lo normal en gente que va al gimnasio. Lo que hayas mejorado no cuenta para el rango: eso está en Progreso.</p></div>
    <div class="card"><h3>Ejemplo: press banca ${pc ? `pesando ${f(pc)} kg` : 'pesando 75 kg'}</h3><p class="texto" style="margin-top:6px">El máximo, a una repetición, para llegar a cada rango.</p><table class="tabla" style="margin-top:8px"><tr><td style="color:${RANGOS[0].ac};font-weight:600">${RANGOS[0].n}</td><td>${NIVEL[0]}</td><td>menos de ${f(c.c[0], 0)} kg</td></tr>${RANGOS.slice(1).map((r, k) => `<tr><td style="color:${r.ac};font-weight:600">${r.n}</td><td>${NIVEL[k + 1]}</td><td>${f(c.c[k], 0)} kg</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Máquinas y poleas</h3><p class="texto" style="margin-top:6px">50 kg no pesan igual en todas las máquinas, así que es aproximado. Por eso cuentan la mitad y no pasan de ${RANGOS[4].n}: para los dos últimos rangos hace falta barra, mancuernas o tu propio peso.</p></div>
    <div class="card"><h3>Tu máximo</h3><p class="texto" style="margin-top:6px">No hace falta que lo pruebes: lo estimo con tus series. Si haces más de 12 repeticiones, cuento 12.</p></div>
    <div class="card"><h3>Rango general</h3><p class="texto" style="margin-top:6px">La media de pecho, espalda, hombro, bíceps, tríceps y pierna. Si no entrenas uno, cuenta cero. El rango que consigues no se pierde. Los cortes son nuestros y orientativos, no una tabla oficial.</p></div></div>`; },
  copia: () => `<h1>Copia de seguridad</h1><p class="texto" style="margin:4px 4px 14px">Todo se guarda <b>solo en este móvil</b>, sin cuentas. Si lo pierdes o borras la app, se va. Mándate una copia de vez en cuando.</p><div class="stack"><button class="btn pri" id="exp">Guardar o enviar copia</button><button class="btn" id="imp">Recuperar una copia</button><button class="btn hueco" id="csv">Exportar a Excel (CSV)</button><input type="file" id="impf" accept="application/json,.json" hidden></div>`,
  enlace: () => `<h1>Cargar un enlace</h1><div style="margin-top:14px">${cajaEnlace()}</div>`,
  descanso: () => `<h1>Descanso entre series</h1><div class="lista" style="margin-top:14px">${[0, 60, 90, 120, 150, 180, 240].map((s) => `<button class="item" data-desc="${s}"><div class="c"><b>${s ? `${Math.floor(s / 60)}:${pad(s % 60)} min` : 'Sin temporizador'}</b></div>${s === D.aj.descanso ? '<span class="etq">Puesto</span>' : ''}</button>`).join('')}</div>`,
  avisos: () => `<h1>Avisos</h1><p class="texto" style="margin:4px 4px 14px">Te aviso cuando acaba el descanso si estás en otra app, y cuando consigues un logro. En iPhone solo funciona con la app añadida a la pantalla de inicio.</p><button class="btn pri" id="avisos">${'Notification' in window && Notification.permission === 'granted' ? 'Ya están activados' : 'Activar avisos'}</button>`,
  calc: () => `<h1>Calculadoras</h1><h2>Tu máximo a una repetición</h2><div class="card"><div class="form"><div><label for="rk">Peso</label><input id="rk" inputmode="decimal" placeholder="kg"></div><div><label for="rr">Reps</label><input id="rr" inputmode="numeric" placeholder="reps"></div></div><div class="res" id="rres"></div></div>
    <h2>Discos por lado</h2><div class="card"><div class="form"><div><label for="dk">Peso total</label><input id="dk" inputmode="decimal" placeholder="kg"></div><div><label for="db">Barra</label><select id="db">${[20, 15, 10, 0].map((b) => `<option value="${b}" ${b === D.aj.barra ? 'selected' : ''}>${b ? b + ' kg' : 'Sin barra'}</option>`).join('')}</select></div></div><div id="dres"></div></div>`,
  instalar: () => `<h1>Instalarla en el móvil</h1><div class="stack" style="margin-top:12px"><div class="card"><h3>iPhone</h3><p class="texto">Ábrela en Safari, toca Compartir y luego «Añadir a pantalla de inicio».</p></div><div class="card"><h3>Android</h3><p class="texto">Ábrela en Chrome, menú ⋮ y «Instalar aplicación».</p></div><p class="texto" style="padding:0 4px">Hazlo antes de meter tus entrenos: la app instalada y el navegador guardan los datos por separado.</p></div>`,
};
let deAjustes = false; // ¿se ha entrado desde Ajustes? entonces hay botón de volver
const volverAjustes = () => deAjustes ? () => abrirAjuste('ajustes') : null;
function abrirAjuste(k) {
  if (k === 'ajustes') deAjustes = false;
  if (k === 'logros') { irLogros(); return; }
  if (k === 'importar') { hojaImportar(); return; } abrirHoja(HOJAS[k](),{ volver: k === 'ajustes' ? null : volverAjustes() }); colocarOrbe();
  const pon = (s, ev, fn) => { const e = $(s); if (e) e[ev] = fn; };
  atarForm(true); document.querySelectorAll('[data-aj2]').forEach((b) => b.onclick = () => { deAjustes = true; abrirAjuste(b.dataset.aj2); }); document.querySelectorAll('[data-tema-op]').forEach((b) => b.onclick = () => { D.aj.tema = b.dataset.temaOp; guardar(); aplicarTema(); pintar(); abrirAjuste('tema'); });
  pon('#reset', 'onclick', async () => { if (!await pregunta('¿Borrar todo?', 'Tus entrenos, tus pesos y la rutina. No se puede deshacer.', 'Borrar todo')) return; const q = new URLSearchParams(location.search), ya = [...new Set([...(D.yaCargados || []), D.cargado, D.rutinaCargada, q.get('cargar'), q.get('rutina')].filter(Boolean))];
    D = { ...nuevo(), yaCargados: ya }; pestana = 'entreno'; guardar(); cerrarHoja(); ponerColor(0); pintar(); scrollTo(0, 0); });
  document.querySelectorAll('[data-desc]').forEach((b) => b.onclick = () => { D.aj.descanso = +b.dataset.desc; D.aj.descansoElegido = true; guardar(); cerrarHoja(); pintar(); });
  document.querySelectorAll('[data-rir]').forEach((b) => b.onclick = () => { D.aj.rir = !D.aj.rir; guardar(); vibrar(8); b.setAttribute('aria-checked', D.aj.rir); });
  pon('#csv', 'onclick', exportarCSV);
  pon('#ajNomOk', 'onclick', () => { D.quien = $('#ajNom').value.trim(); guardar(); abrirAjuste('ajustes'); });
  pon('#avisos', 'onclick', async () => { if (!('Notification' in window)) { toast('En iPhone, añádela antes a la pantalla de inicio'); return; } const p = await Notification.requestPermission(); if (p === 'granted') { toast('Avisos activados'); notificar('Avisos activados', 'Así te aviso.'); } else toast('Sin permiso para avisar'); cerrarHoja(); pintar(); });
  const r1 = () => { const kg = num($('#rk').value), r = parseInt($('#rr').value), el = $('#rres'); if (!kg || !r) { el.innerHTML = ''; return; } if (r > 10) { el.innerHTML = '<p class="texto">Con más de 10 reps la estimación no es fiable. Prueba con un peso que te deje en 10 o menos.</p>'; return; } const m = e1rm(kg, r); el.innerHTML = `<div class="grande">${f(m, 1)} kg</div><table class="tabla" style="margin-top:8px">${[[95, 2], [90, 4], [85, 6], [80, 8], [75, 10]].map(([p, n]) => `<tr><td>Para unas ${n} reps</td><td>${f(Math.round(m * p / 100 / 1.25) * 1.25)} kg</td></tr>`).join('')}</table>`; }; pon('#rk', 'oninput', r1); pon('#rr', 'oninput', r1);
  const dc = () => { const t = num($('#dk').value), b = +$('#db').value, el = $('#dres'); D.aj.barra = b; guardar(); if (!t) { el.innerHTML = ''; return; } let l = (t - b) / 2; if (l < 0) { el.innerHTML = '<p class="texto res">Eso pesa menos que la barra.</p>'; return; } const ds = []; for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (l >= p - 1e-9) { ds.push(p); l -= p; } el.innerHTML = `<div class="discos"><div class="barra"></div>${ds.map((p) => `<div class="disco" style="background:${COLORES[p]};width:${p >= 10 ? 20 : 12}px;height:${22 + p * 2}px">${p >= 10 ? p : ''}</div>`).join('')}</div><p class="texto">${ds.length ? `Por lado: <b>${ds.map((p) => f(p)).join(' + ')}</b>` : 'Solo la barra.'}${l > .01 ? `. Sobran ${f(l * 2)} kg que no se pueden poner` : ''}</p>`; }; pon('#dk', 'oninput', dc); pon('#db', 'onchange', dc);
  pon('#exp', 'onclick', async () => { const txt = JSON.stringify(D, null, 1), nom = `gym-${hoy()}.json`; try { const fl = new File([txt], nom, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [fl] })) { await navigator.share({ files: [fl], title: 'Copia de mi Gym' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  pon('#imp', 'onclick', () => $('#impf').click());
  pon('#impf', 'onchange', async (e) => { const fl = e.target.files[0]; if (!fl) return; try { const o = JSON.parse(await fl.text()); if (!o || !o.rutina || !Array.isArray(o.regs)) throw 0; if (!await pregunta('¿Poner esta copia?', 'Sustituye todo lo que tienes ahora en la app.', 'Poner la copia')) return; D = { ...nuevo(), ...o }; if (!o.logros) revisarLogros(true); revisarRango(true); guardar(); cerrarHoja(); pintar(); toast(`Copia recuperada: ${plur(fechasEntreno().length, 'entreno')}`); } catch { toast('Ese archivo no es una copia de la app'); } });
  atarCargar(); if (ATAR_AJUSTE[k]) ATAR_AJUSTE[k]();
}
