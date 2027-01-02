/* LABRA · hoy: la pantalla Hoy (antes, durante y después), el entreno y el cierre.
   Se carga antes del script de app.html: aquí solo hay declaraciones; D, borr y pendDrop se usan al pintar. */
'use strict';
const H = { vista: '', p: 0, sost: null, tSost: 0, borrListo: false, toque: {}, ultima: '', todoPlan: '' };

/* calentamiento (tipo 'c'): se ve en el entreno y en el historial y no cuenta en nada. Al fallo (tipo 'f'): cuenta como normal */
const esCal = (x) => x.tipo === 'c';
const efectivas = (r) => r.series.filter((x) => !esCal(x)); // sin calentamientos; las bajadas sí (suman kilos)
const hayEf = (r) => r.series.some((x) => !esCal(x)); // un ejercicio con solo calentamientos no está hecho
const calDelante = (r) => {
  let n = 0;
  while (r && n < r.series.length && esCal(r.series[n])) n++;
  return n;
};
const hechasDe = (e) => (regHoy(e.id)?.series || []).filter((x) => !x.drop && !esCal(x)).length; // ni bajadas ni calentamientos cuentan como serie
const estaHecho = (e) => hechasDe(e) >= seriesHoy(e);
const txtSeries = (l) =>
  l
    .map(
      (x, i) =>
        (i ? (x.drop ? ' ↓ ' : ' · ') : '') +
        (esCal(x) ? 'C ' : '') +
        (x.kg > 0 ? `${f(x.kg)}×${x.reps}` : `${x.reps} reps`) +
        (x.tipo === 'f' ? ' F' : ''),
    )
    .join('');
const textoRir = (v) => (v >= 3 ? '3+' : String(v));
/* una serie en el historial */
const serieHTML = (x) =>
  `<span class="ser${esCal(x) ? ' cal' : ''}">${esCal(x) ? 'C ' : x.drop ? '↓ ' : ''}${f(x.kg)}×${x.reps}${x.tipo === 'f' ? ' F' : ''}${x.pr ? ICO('record', 'pr-i') : ''}${x.rir != null && !x.tipo ? ` <i>RIR ${textoRir(x.rir)}</i>` : ''}</span>`;
/* las bajadas de peso solo suman kilos: ni series, ni récords, ni fuerza (salvo que no haya otra cosa ese día) */
const normales = (r) => r.series.filter((x) => !x.drop && !esCal(x)),
  deFuerza = (r) => {
    const n = normales(r);
    return n.length ? n : efectivas(r);
  },
  nSeries = (rs) => rs.reduce((a, r) => a + normales(r).length, 0);
const rango_ = (r) => String(r).replace(/\s*-\s*/g, '–');
const musculoDe = (e) => nombreGrupo(grupoDe(e.id, e.nombre));
const diaLargo = (fe) =>
  new Date(fe + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const hoyMayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const sesionDeHoy = () => [...D.sesiones].reverse().find((x) => x.fecha === hoy()) || null;
const activaHoy = () => (D.activa && D.activa.fecha === hoy() ? D.activa : null);
/* series hechas y previstas del día */
function cuentaDia(dia) {
  const salt = D.saltados[hoy()] || [],
    es = ejsHoy(dia);
  let hechas = 0,
    prev = 0,
    ejOk = 0,
    ejTot = 0;
  for (const e of es) {
    const n = hechasDe(e);
    hechas += n;
    if (salt.includes(e.id)) {
      prev += n;
      continue;
    }
    prev += seriesHoy(e);
    ejTot++;
    if (n >= seriesHoy(e)) ejOk++;
  }
  return { es, salt, hechas, prev, ejOk, ejTot };
}

/* ---------- lo escrito sin confirmar sobrevive a cambiar de pestaña o recargar ---------- */
function borrRestaura() {
  if (H.borrListo) return;
  H.borrListo = true;
  const b = D.borr;
  if (b && b.fecha === hoy()) {
    Object.assign(borr, b.v || {});
    Object.assign(pendDrop, b.drop || {});
    Object.assign(pendCal, b.cal || {});
  }
}
function borrGuarda() {
  D.borr = { fecha: hoy(), v: borr, drop: pendDrop, cal: pendCal };
  guardar();
}

/* ================= HOY ================= */
function vEntreno() {
  if (!dias().length) {
    H.vista = '';
    return vBienvenida();
  }
  borrRestaura();
  const h = hoy(),
    a = activaHoy();
  if (a && diaPorId(a.dia) && !(D.hoyDia && D.hoyDia.fecha === h)) D.hoyDia = { fecha: h, dia: a.dia };
  if (a && !a.oculta) return vEntrenando();
  const dia = diaPorId(diaDeHoy()),
    c = cuentaDia(dia),
    cerrada = sesionDeHoy(),
    pend = resumenPendiente();
  const elegido = !!(D.hoyDia && D.hoyDia.fecha === h);
  const sinGuardar = c.hechas > 0 && !(cerrada && cerrada.dia === dia.id);
  const estado = a || sinGuardar ? 'durante' : cerrada && !elegido ? 'guardado' : hoyDescanso() ? 'descanso' : 'antes';
  const entra = H.vista !== 'hoy';
  H.vista = 'hoy';
  let cuerpo = '';
  if (estado === 'antes') {
    const n = c.es.length;
    cuerpo =
      heroe(
        dia.nombre,
        n ? `${plur(n, 'ejercicio')}<br>${plur(c.prev, 'serie')}` : 'Todavía no tiene ejercicios',
        n ? '<button class="btn pri" id="empezar">Comenzar</button>' : '<button class="btn pri" id="ejHoy">Añadir ejercicio</button>',
        true,
      ) +
      semanaTira() +
      (D.regs.length ? '' : tarjetaCargar()) +
      planLista('Plan de hoy', dia, c.es, true);
  } else if (estado === 'durante') {
    cuerpo =
      heroe(
        dia.nombre,
        `${c.hechas} de ${plur(c.prev, 'serie')}${a && !a.sinReloj ? ' · <span id="crono" class="cifra">0:00</span>' : ''}`,
        '<button class="btn pri" id="continuar">Continuar</button>',
        false,
      ) +
      semanaTira() +
      planLista('Tu entreno', dia, c.es, false);
  } else if (estado === 'descanso') {
    const px = proximoDiaSemana(1),
      pd = px && diaPorId(px.dia);
    cuerpo =
      heroe(
        'Hoy descansas',
        pd ? `Lo próximo, ${px.k === 1 ? 'mañana' : 'el ' + NOM_SEM[px.w]}: ${esc(pd.nombre)}` : 'Descansar no resta nada.',
        '<button class="btn hoy-sec" id="igual">Entrenar de todos modos</button>',
        true,
      ) +
      semanaTira() +
      (D.regs.length ? '' : tarjetaCargar()) +
      (pd ? planLista(px.k === 1 ? 'Mañana' : 'El ' + NOM_SEM[px.w], pd, pd.ejercicios, false) : '');
  } else {
    const px = proximoDiaSemana(1),
      pd = px && diaPorId(px.dia),
      n = cerrada.hechas ?? cerrada.series;
    cuerpo =
      heroe(
        'Entreno guardado',
        `${esc(nombreDia(cerrada.dia, h))} · ${plur(n, 'serie')}${cerrada.prs.length ? ` · ${plur(cerrada.prs.length, 'récord')}` : ''}`,
        `<button class="btn pri" id="verResumen">Ver resumen</button>`,
        true,
      ) +
      semanaTira() +
      (pd ? planLista(px.k === 1 ? 'Mañana' : 'El ' + NOM_SEM[px.w], pd, pd.ejercicios, false) : '') +
      '<button class="hoy-enlace centro" data-cambiar>Entrenar otra vez hoy</button>';
  }
  const resu =
    pend && !a
      ? `<button class="res-card" data-res="${pend}"><div class="c"><b>${pend.length === 4 ? `Tu ${pend} en un minuto` : `Tu ${nomPeriodo(pend)} en un minuto`}</b><small>Tu resumen ya está listo</small></div>${IC.sigue}</button>`
      : '';
  return `<div class="hv ${entra ? 'entra' : ''}" data-estado="${estado}"><header class="hv-top"><div><h1>Hoy</h1><p>${esc(hoyMayus(diaLargo(h)))}</p></div><div class="b-cab">${botonTema()}${botonChat()}${botonAjustes()}</div></header>${avisoPeso()}${cuerpo}${resu}</div>`;
}
/* tarjeta principal: a la izquierda qué toca y el botón; a la derecha, la escultura en su anillo */
function heroe(titulo, sub, accion, conFigura) {
  return `<section class="hv-heroe nicho ${conFigura ? '' : 'sin'}"><div class="c"><h2>${esc(titulo)}</h2><p>${sub}</p></div>${conFigura ? `<div class="lado">${figura('hv-fig')}<small>${nombreNivel()}</small></div>` : ''}<div class="acc">${accion}</div></section>`;
}
function semanaTira() {
  const h = hoy(),
    l = lunes(h),
    sem = semanaRut(),
    hechos = new Set(fechasEntreno()),
    o = D.rutina.objetivo || 4,
    n = semanaActual();
  const dd = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
    .map((letra, k) => {
      const d = new Date(l + 'T12:00');
      d.setDate(d.getDate() + k);
      const fe = fechaDe(d),
        w = d.getDay();
      const hecho = hechos.has(fe) || D.sesiones.some((x) => x.fecha === fe),
        es = fe === h;
      const plan = !!(sem && sem[w]) || (es && !!(D.hoyDia && D.hoyDia.fecha === h)),
        desc = !hecho && !plan && !!sem;
      const marca = hecho
        ? `<i class="m hecho">${IC.check}</i>`
        : plan
          ? '<i class="m plan"></i>'
          : desc
            ? '<i class="m desc"></i>'
            : '<i class="m"></i>';
      return `<button class="${es ? 'es' : ''} ${hecho ? 'ok' : ''}" data-fecha="${fe}" aria-label="${diaLargo(fe)}${es ? ', hoy' : ''}: ${hecho ? 'entrenado' : plan ? 'previsto' : desc ? 'descanso' : 'sin entreno'}"><b>${letra}</b>${marca}</button>`;
    })
    .join('');
  return `<section class="hv-sem"><div class="hv-cab"><h3>Tu semana</h3><span class="cifra">${n} / ${o} días</span></div><div class="dd">${dd}</div></section>`;
}
function filaPlan(e) {
  return `<button class="hv-fila" data-ejp="${esc(e.id)}" data-nom="${esc(e.nombre)}"><span class="c"><b>${esc(e.nombre)}</b><small>${esc(musculoDe(e))} · ${e.series} × ${esc(rango_(e.reps))}</small></span>${IC.sigue}</button>`;
}
function planLista(titulo, dia, es, cambiar) {
  const todo = H.todoPlan === dia.id || es.length <= 5,
    ver = todo ? es : es.slice(0, 4);
  return `<section class="hv-plan"><div class="hv-cab"><h3>${esc(titulo)}</h3>${cambiar ? '<button class="hoy-enlace" data-cambiar>Cambiar</button>' : ''}</div>
    ${ver.map((e) => filaPlan({ ...e, series: titulo === 'Plan de hoy' || titulo === 'Tu entreno' ? seriesHoy(e) : e.series })).join('') || '<p class="texto">Sin ejercicios todavía.</p>'}
    ${todo ? '' : `<button class="hoy-enlace" data-vertodo="${esc(dia.id)}">Ver los ${es.length} ejercicios</button>`}</section>`;
}
function hojaCambiar() {
  const h = hoy(),
    act = diaDeHoy(),
    sem = semanaRut(),
    descansoPrevisto = sem && !sem[new Date(h + 'T12:00').getDay()];
  abrirHoja(`<h1>Cambiar entreno</h1><p class="texto sangria">Solo para hoy. Tu rutina no cambia.</p><div class="hv-opc">
    ${dias()
      .map(
        (d) =>
          `<button data-elige="${esc(d.id)}" class="${!hoyDescanso() && d.id === act ? 'on' : ''}"><span class="c"><b>${esc(d.nombre)}</b><small>${plur(d.ejercicios.length, 'ejercicio')} · ${plur(
            d.ejercicios.reduce((s, e) => s + e.series, 0),
            'serie',
          )}</small></span>${!hoyDescanso() && d.id === act ? IC.check : ''}</button>`,
      )
      .join('')}
    ${descansoPrevisto && D.hoyDia && D.hoyDia.fecha === h ? '<button data-elige=""><span class="c"><b>Descansar hoy</b><small>Lo que marca tu rutina</small></span></button>' : ''}</div>`);
  $('#hoja')
    .querySelectorAll('[data-elige]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          D.hoyDia = b.dataset.elige ? { fecha: h, dia: b.dataset.elige } : null;
          D.activa = null;
          H.todoPlan = '';
          guardar();
          cerrarHoja();
          pintar();
          scrollTo(0, 0);
        }),
    );
}
/* tocar un día de la semana: se mira, no se cambia nada */
function hojaDia(fecha) {
  if (D.regs.some((r) => r.fecha === fecha && r.series.length)) {
    hojaSesion(fecha);
    return;
  }
  const h = hoy(),
    sem = semanaRut(),
    w = new Date(fecha + 'T12:00').getDay();
  const id = fecha === h && D.hoyDia && D.hoyDia.fecha === h ? D.hoyDia.dia : sem && sem[w],
    d = id && diaPorId(id);
  abrirHoja(`<div class="eyebrow">${esc(hoyMayus(diaLargo(fecha)))}</div><h1>${d ? esc(d.nombre) : sem ? 'Descanso' : 'Sin entreno'}</h1>
    <p class="texto sangria">${d ? (fecha < h ? 'Estaba previsto. No se apuntó nada.' : 'Previsto en tu rutina.') : sem ? 'Ese día tu rutina no tiene entreno.' : 'Tu rutina no tiene días fijos.'}</p>
    ${d ? `<div class="hv-plan">${d.ejercicios.map(filaPlan).join('')}</div>` : ''}`);
  $('#hoja')
    .querySelectorAll('[data-ejp]')
    .forEach((b) => (b.onclick = () => hojaEjercicio(b.dataset.ejp, b.dataset.nom, () => hojaDia(fecha))));
}
function comenzar() {
  const h = hoy(),
    id = diaDeHoy(),
    ya = D.regs.some((r) => r.fecha === h && r.dia === id && r.series.length);
  D.hoyDia = { fecha: h, dia: id };
  D.activa = { fecha: h, dia: id, inicio: Date.now() };
  if (ya) D.activa.sinReloj = true;
  H.p = 0;
  guardar();
  pintar();
  scrollTo(0, 0);
}

/* ================= ENTRENANDO ================= */
function idActivo(c) {
  const a = activaHoy(),
    vale = (id) => id && c.es.some((e) => e.id === id) && !c.salt.includes(id);
  if (vale(H.sost)) return H.sost;
  if (a && vale(a.abierto)) return a.abierto;
  return c.es.find((e) => !c.salt.includes(e.id) && !estaHecho(e))?.id || null;
}
function vEntrenando() {
  H.vista = 'entreno';
  const a = activaHoy(),
    dia = diaPorId(diaDeHoy()),
    c = cuentaDia(dia),
    act = idActivo(c),
    todo = !D.aj.unAbierto;
  const p = c.prev ? Math.min(1, c.hechas / c.prev) : 0;
  const con = (e) => ({ ...e, series: seriesHoy(e), toca: e.id === act });
  const vivos = c.es.filter((e) => !c.salt.includes(e.id)),
    otros = vivos.filter((e) => e.id !== act);
  const pendientes = otros.filter((e) => !estaHecho(e)),
    hechos = otros.filter(estaHecho),
    saltados = c.es.filter((e) => c.salt.includes(e.id));
  let cuerpo = '';
  if (todo) cuerpo = vivos.map((e) => tarjeta(con(e))).join('');
  else {
    const e = vivos.find((x) => x.id === act);
    cuerpo = e
      ? tarjeta(con(e))
      : c.hechas
        ? '<div class="hv-fin"><h3>Todo hecho</h3><p class="texto">Guarda el entreno para verlo.</p></div>'
        : '';
    if (pendientes.length) cuerpo += `<h3 class="en-t">A continuación</h3>${pendientes.map((x) => filaEj(x)).join('')}`;
    if (hechos.length) cuerpo += `<h3 class="en-t">Hechos</h3>${hechos.map((x) => filaEj(x)).join('')}`;
  }
  if (saltados.length) cuerpo += `<h3 class="en-t">Hoy no</h3>${saltados.map((x) => filaEj(x, true)).join('')}`;
  if (!c.es.length) cuerpo = '<div class="vacio">Este día no tiene ejercicios todavía.</div>';
  const todoHecho = c.hechas > 0 && c.ejOk >= c.ejTot;
  return `<div class="en"><header class="en-cab"><div class="f1"><button class="en-atras" id="enAtras" aria-label="Volver a Hoy">${IC.atras}</button><h1>${esc(dia.nombre)}</h1>${a.sinReloj ? '' : '<span id="crono" class="cifra">0:00</span>'}${botonChat()}</div>
      <div class="en-av" role="progressbar" aria-label="Avance del entreno" aria-valuemin="0" aria-valuemax="${c.prev}" aria-valuenow="${c.hechas}"><i data-p="${p}" style="transform:scaleX(${H.p})"></i></div>
      <div class="f2"><span>${c.hechas} de ${plur(c.prev, 'serie')} · ${c.ejOk}/${plur(c.ejTot, 'ejercicio')}</span><button class="hoy-enlace" id="terminar">${c.hechas ? 'Terminar' : 'Cancelar'}</button></div></header>
    ${todoHecho ? '<div class="card en-listo nicho">' + mascHTML() + '<b>Todo hecho</b><button class="btn pri" id="guardarEnt">Guardar</button></div>' : ''}${cuerpo}
    <div class="stack en-pie">${c.hechas && !todoHecho ? '<button class="btn hueco" id="guardarEnt">Guardar</button>' : ''}<button class="btn hueco" id="ejHoy">Añadir ejercicio</button>
    ${c.hechas ? '' : '<button class="hoy-enlace centro" data-cambiar>Cambiar de entreno</button>'}</div></div>`;
}
function filaEj(e, salt) {
  const n = hechasDe(e),
    t = seriesHoy(e),
    ok = n >= t,
    r = regHoy(e.id),
    pr = r && r.series.some((x) => x.pr);
  const sub = salt
    ? 'Saltado. Toca para recuperarlo'
    : ok
      ? txtSeries(r.series)
      : n
        ? `${n} de ${t} series · ${txtSeries(r.series)}`
        : `${plur(t, 'serie')} · ${esc(rango_(e.reps))} reps`;
  return `<button class="en-fila ${ok ? 'hecho' : ''} ${salt ? 'salt' : ''}" data-abrir="${esc(e.id)}"><span class="c"><b>${esc(e.nombre)}</b><small class="num">${sub}</small></span>${pr ? ICO('record', 'pr-i') : ''}${ok ? `<span class="est">${IC.check}</span>` : IC.sigue}</button>`;
}
/* qué filas tiene la tarjeta: hechas, calentamientos pendientes, bajadas pendientes y previstas */
function filasDe(e) {
  const r = regHoy(e.id),
    hechas = r ? r.series : [],
    b = borr[e.id] || (borr[e.id] = {}),
    pd = pendDrop[e.id] || 0;
  const norm = hechas.filter((x) => !x.drop && !esCal(x)),
    quedan = Math.max(0, e.series - norm.length);
  let total = hechas.length + pd + quedan;
  for (let i = hechas.length + pd; i < total; i++) if (b[i]?.tipo === 'c') total++; // una prevista pasada a calentamiento no gasta serie
  return { r, hechas, norm, pd, quedan, total, pc: pendCal[e.id] || 0, lead: calDelante(r) };
}
/* calentamiento: la mitad del peso de trabajo, a saltos de 2,5, y 10 reps */
function kilosCal(e, norm, s, u) {
  const trabajo = norm.length ? norm[norm.length - 1].kg : s ? s.kg : u ? Math.max(0, ...u.series.map((x) => x.kg)) : 0;
  return trabajo > 0 ? f(Math.round((trabajo * 0.5) / 2.5) * 2.5) : equipoDe(e.id, e.nombre) === 'c' ? '0' : '';
}
/* lo que se propone en cada fila: se ve claro en el campo, pero solo cuenta al tocar el ✓ */
function tarjeta(e) {
  const u = ultima(e.id),
    s = sugerir(e, u),
    { r, hechas, norm, pd, total, pc, lead } = filasDe(e),
    b = borr[e.id];
  const corporal = equipoDe(e.id, e.nombre) === 'c',
    marca = (kg, reps) => (kg > 0 ? `${f(kg)} × ${reps}` : `${reps} reps`);
  let out = `<div class="card ej ${norm.length >= e.series ? 'lista-ok' : ''} ${e.toca ? 'toca' : ''}" data-ej="${esc(e.id)}">
   <div class="ej-h"><div><h3>${esc(e.nombre)}</h3><div class="meta">${plur(e.series, 'serie')} · ${esc(rango_(e.reps))} repeticiones${e.soloHoy ? ' <span class="etq">Solo hoy</span>' : ''}</div></div><span class="cuenta ${norm.length >= e.series ? 'hecho' : ''}">${norm.length}/${e.series}</span></div>
   ${u ? `<button class="obj" data-porque="${esc(e.id)}"><span><small>Última vez, ${fCorta(u.fecha)}</small><b class="ant">${txtSeries(u.series)}</b></span>${s ? `<span class="hoyt"><small>Objetivo sugerido</small><b>${marca(s.kg, s.reps)}</b></span>` : ''}</button>` : `<p class="nota">${corporal ? 'Primera vez. Pon las reps que te salgan.' : 'Primera vez. Elige un peso con el que llegues justo a las reps.'}</p>`}
   ${e.notas ? `<div class="nota">${esc(e.notas)}</div>` : ''}<div class="series">`;
  const fila = (key, { h, drop, tipo, num_, kg, reps, sig }) => {
    const et = h && h.pr ? ICO('record') + (tipo === 'f' ? '<em>F</em>' : '') : drop ? '↓' : tipo === 'c' ? 'C' : tipo === 'f' ? 'F' : num_;
    const num = drop
      ? `<span class="n">${et}</span>`
      : `<button class="n" data-tipo="${key}" aria-label="Serie ${tipo === 'c' ? 'de calentamiento' : tipo === 'f' ? 'al fallo' : num_}: cambiar tipo">${et}</button>`;
    const n1 = String(key)[0] === 'c' ? 'calentamiento' : `serie ${+key + 1}`;
    return `<div class="fila ${h ? 'hecha' : sig ? 'sig' : ''} ${h && h.pr ? 'pr' : ''} ${tipo === 'c' ? 'cal' : ''}" data-i="${key}" data-n="${drop ? '↓' : tipo === 'c' ? 'C' : tipo === 'f' ? 'F' : num_}" ${tipo ? `data-t="${tipo}"` : ''} ${drop ? 'data-drop="1"' : ''}>${num}
      <div class="campo"><input inputmode="decimal" autocomplete="off" data-c="kg" aria-label="Kilos, ${n1}" value="${esc(h ? f(h.kg) : (b[key]?.kg ?? kg))}" placeholder="–" ${h ? 'readonly tabindex="-1"' : ''}><span>kg</span></div>
      <div class="campo"><input inputmode="numeric" autocomplete="off" data-c="reps" aria-label="Repeticiones, ${n1}" value="${esc(h ? h.reps : (b[key]?.reps ?? reps))}" placeholder="–" ${h ? 'readonly tabindex="-1"' : ''}><span>reps</span>${chapaRir(h)}</div>
      <button class="ok" data-ok="${key}" aria-label="${h ? 'Deshacer serie' : 'Serie hecha'}">${IC.check}</button></div>`;
  };
  const calientes = () => {
    for (let k = 0; k < pc; k++) out += fila('c' + k, { tipo: 'c', kg: kilosCal(e, norm, s, u), reps: 10, sig: !k });
  };
  let cuentaN = norm.length,
    cales = 0;
  for (let i = 0; i < total; i++) {
    // hechas, luego las bajadas pendientes y luego las series que faltan
    if (i === lead) calientes();
    const h = hechas[i],
      drop = h ? !!h.drop : i < hechas.length + pd,
      tipo = h ? h.tipo : drop ? undefined : b[i]?.tipo;
    const ef = hechas.filter((x) => !esCal(x)),
      ult = drop ? ef[ef.length - 1] : norm[norm.length - 1],
      ant = u && u.series[Math.min(i - cales, u.series.length - 1)];
    let num_ = 0;
    if (h) num_ = hechas.slice(0, i + 1).filter((x) => !x.drop && !esCal(x)).length;
    else if (!drop && tipo !== 'c') num_ = ++cuentaN;
    let kg = '',
      reps = '';
    if (!h && tipo === 'c') {
      kg = kilosCal(e, norm, s, u);
      reps = 10;
    } else if (!h) {
      kg = ult
        ? f(drop ? Math.max(0, Math.round((ult.kg * 0.8) / 2.5) * 2.5) : ult.kg)
        : s
          ? f(s.kg)
          : ant
            ? f(ant.kg)
            : corporal
              ? '0'
              : '';
      reps = s ? s.reps : ant ? ant.reps : repsNums(e.reps)[0] || '';
    }
    out += fila(i, { h, drop, tipo, num_, kg, reps, sig: !pc && i === hechas.length });
    if (tipo === 'c') cales++;
    if (h && D.aj.rir && H.rir && H.rir.s === h) out += rirHTML(h);
  }
  if (total === lead) calientes();
  return (
    out +
    `</div><div class="acciones"><button data-menos ${pd || pc || (e.series > 1 && filasDe(e).quedan) ? '' : 'disabled'} aria-label="Quitar una serie">− Serie</button><button data-mas aria-label="Añadir una serie">+ Serie</button>${e.drop ? '<button data-bajada>Bajada de peso</button>' : ''}${D.aj.rir ? `<button class="rir-b" data-rirb aria-expanded="${!!(H.rir && H.rir.ej === e.id)}" aria-label="Repeticiones en reserva">RIR${IC.sigue}</button>` : ''}<button data-otros aria-label="Más opciones">Más</button></div></div>`
  );
}
/* repeticiones en reserva: el botón vive siempre abajo, en la tarjeta, sin gastar una línea. La fila de números se
   desliza debajo de su serie al marcarla (o al tocar el botón) y se recoge igual; lo apuntado queda dentro de las reps */
const llevaRir = (x) => !!x && !x.drop && !x.tipo,
  ALTO_RIR = 48;
function rirHTML(s) {
  return `<div class="rir-w"><div class="rir" role="group" aria-label="Repeticiones en reserva"><span class="rir-l">RIR</span>${[0, 1, 2, 3].map((v) => `<button data-rv="${v}" class="${s.rir === v ? 'on' : ''}" aria-pressed="${s.rir === v}" aria-label="Me quedaban ${textoRir(v)}">${textoRir(v)}</button>`).join('')}<button class="rir-ok" data-rvok aria-label="Listo"><span>${IC.check}</span></button></div></div>`;
}
const chapaRir = (s) => (s && s.rir != null && llevaRir(s) && D.aj.rir ? `<em class="rv">RIR ${textoRir(s.rir)}</em>` : '');
const tarjetaDe = (id) => $(`#app .ej.card[data-ej="${CSS.escape(id)}"]`);
/* abrir y cerrar: la altura va de verdad de 0 a 48 y al revés, así lo de abajo acompaña; se puede dar la vuelta a medias */
function mueveRir(w, abre, fin) {
  const de = w._an ? w.getBoundingClientRect().height : abre ? 0 : w.offsetHeight,
    op = w._an ? +getComputedStyle(w).opacity : abre ? 0 : 1;
  if (w._an) {
    w._an.onfinish = null;
    w._an.cancel();
  }
  const acaba = () => {
    w._an = null;
    if (fin) fin();
  };
  if (_quieto() || !w.animate) {
    acaba();
    return;
  }
  w._an = w.animate(
    [
      { height: de + 'px', opacity: op },
      { height: (abre ? ALTO_RIR : 0) + 'px', opacity: abre ? 1 : 0 },
    ],
    { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' },
  );
  w._an.onfinish = () => {
    const a = w._an;
    acaba();
    if (abre) a.cancel();
  };
}
function ataRir(w) {
  w.querySelectorAll('[data-rv]').forEach((b) => (b.onclick = () => eligeRir(+b.dataset.rv)));
  w.querySelector('[data-rvok]').onclick = cierraRir;
}
/* tras pintar la pantalla: el que estaba abierto se recoge donde estaba y el nuevo se abre, sin saltos */
function siguenRir() {
  const v = H.rirVisto,
    n = H.rir,
    mov = [];
  H.rirVisto = n;
  if (v && n && v.s === n.s) return;
  if (v) {
    const c = tarjetaDe(v.ej),
      i = (regHoy(v.ej)?.series || []).indexOf(v.s),
      f = c && i >= 0 && c.querySelector(`.fila[data-i="${i}"]`);
    if (f) {
      f.insertAdjacentHTML('afterend', rirHTML(v.s));
      const w = f.nextElementSibling;
      w.classList.add('sale');
      w.inert = true;
      mov.push(() => mueveRir(w, false, () => w.remove()));
    }
  }
  if (n) {
    const w = $('#app .rir-w:not(.sale)');
    if (w && !_quieto()) {
      w.style.height = 0;
      mov.push(() => {
        w.style.height = '';
        if (!w._an && !w.matches('.sale')) mueveRir(w, true);
      });
    }
  }
  if (mov.length) setTimeout(() => requestAnimationFrame(() => mov.forEach((x) => x())), 110); // cuando la pantalla ya está pintada, para que no se coma el principio
}
function abreRir(id, i) {
  const c = tarjetaDe(id),
    l = regHoy(id)?.series || [],
    s = i != null ? l[i] : [...l].reverse().find(llevaRir);
  if (!llevaRir(s)) {
    toast(l.length ? 'Esta serie no lleva RIR' : 'Marca una serie y apunta cuántas te quedaban');
    return;
  }
  vibrar(6);
  if (H.rir && H.rir.s === s) {
    cierraRir();
    return;
  }
  if (H.rir) recogeRir();
  sinSostener();
  const f = c.querySelector(`.fila[data-i="${l.indexOf(s)}"]`);
  if (!f) return;
  H.rir = H.rirVisto = { ej: id, s };
  const sale = f.nextElementSibling;
  let w = sale && sale.matches('.rir-w.sale') ? sale : null;
  if (w) {
    w.classList.remove('sale');
    w.inert = false;
  } else {
    f.insertAdjacentHTML('afterend', rirHTML(s));
    w = f.nextElementSibling;
    ataRir(w);
  }
  mueveRir(w, true);
  c.querySelector('[data-rirb]')?.setAttribute('aria-expanded', 'true');
}
/* recoge la fila abierta sin volver a pintar nada más */
function recogeRir(fin) {
  const r = H.rir,
    w = $('#app .rir-w:not(.sale)');
  H.rir = H.rirVisto = null;
  document.querySelectorAll('#app [data-rirb]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  if (r) {
    const i = (regHoy(r.ej)?.series || []).indexOf(r.s),
      sp = tarjetaDe(r.ej)?.querySelector(`.fila[data-i="${i}"] [data-c="reps"]`)?.parentNode;
    if (sp) {
      sp.querySelector('.rv')?.remove();
      sp.insertAdjacentHTML('beforeend', chapaRir(r.s));
    }
  }
  if (!w) {
    if (fin) fin();
    return;
  }
  w.classList.add('sale');
  w.inert = true;
  mueveRir(w, false, () => {
    w.remove();
    if (fin) fin();
  });
}
function cierraRir() {
  const sigue = H.sigue;
  clearTimeout(H.tSost);
  H.sigue = null;
  vibrar(6);
  recogeRir(() => {
    if (sigue && !H.rir) sigue();
  });
}
function eligeRir(v) {
  const s = H.rir && H.rir.s;
  if (!s) return;
  if (s.rir === v) delete s.rir;
  else s.rir = v;
  guardar();
  vibrar(6);
  document.querySelectorAll('#app .rir [data-rv]').forEach((x) => {
    const on = s.rir === +x.dataset.rv;
    x.classList.toggle('on', on);
    x.setAttribute('aria-pressed', on);
  });
  clearTimeout(H.tSost); // ha contestado: ya no se mueve nada hasta el ✓
}
/* tocar el número: normal, calentamiento o al fallo */
const cierraTipo = () => document.querySelectorAll('.tmenu').forEach((x) => x.remove());
function menuTipo(fila, actual, ops, elegir) {
  const ya = fila.querySelector('.tmenu');
  cierraTipo();
  if (ya) return;
  const m = document.createElement('div');
  m.className = 'tmenu';
  m.setAttribute('role', 'menu');
  m.innerHTML = ops
    .map(
      ([k, t]) =>
        `<button role="menuitemradio" aria-checked="${k === actual}" class="${k === actual ? 'on' : ''}" data-tp="${k}">${t}</button>`,
    )
    .join('');
  fila.append(m);
  m.onclick = (ev) => {
    const b = ev.target.closest('[data-tp]');
    if (!b) return;
    ev.stopPropagation();
    cierraTipo();
    vibrar(6);
    elegir(b.dataset.tp);
  };
}
document.addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest('.tmenu, [data-tipo]')) cierraTipo();
  },
  true,
);
const OPS_TIPO = [
  ['n', 'Normal'],
  ['c', 'Calentamiento'],
  ['f', 'Al fallo'],
];
/* los récords de hoy de un ejercicio, otra vez (una repetida puede pasar a ser el récord) */
function remarcar(id, r) {
  const prev = regsDe(id)
      .filter((x) => x.fecha < hoy())
      .flatMap(normales),
    vistas = new Set();
  for (const x of r.series) {
    const k = x.kg + 'x' + x.reps;
    if (!x.drop && !esCal(x) && !vistas.has(k) && esRecord(prev, x.kg, x.reps)) x.pr = true;
    else delete x.pr;
    if (!esCal(x)) vistas.add(k);
  }
}
/* mueve lo escrito en las filas cuando entra o sale una serie por delante */
function correBorr(id, desde, k) {
  const b = borr[id] || {},
    ks = Object.keys(b)
      .filter((x) => /^\d+$/.test(x) && +x >= desde)
      .map(Number)
      .sort((x, y) => (k > 0 ? y - x : x - y));
  for (const i of ks) {
    b[i + k] = b[i];
    delete b[i];
  }
}
function quitaCal(id, k) {
  const b = borr[id] || {},
    n = pendCal[id] || 0;
  if (!n) return;
  for (let i = k; i < n - 1; i++) {
    if (b['c' + (i + 1)]) b['c' + i] = b['c' + (i + 1)];
    else delete b['c' + i];
  }
  delete b['c' + (n - 1)];
  pendCal[id] = n - 1;
}
function ponTipo(e, key, t) {
  const id = e.id,
    r = regHoy(id),
    b = borr[id] || (borr[id] = {});
  if (String(key)[0] === 'c') {
    if (t === 'x') quitaCal(id, +key.slice(1));
    else return;
  } else if (r && r.series[key]) {
    const s = r.series[key];
    if (t === 'n') delete s.tipo;
    else s.tipo = t;
    if (t !== 'n') delete s.rir;
    if (t === 'c' && s.sup) {
      delete s.sup;
      D.objSuperados = Math.max(0, (D.objSuperados || 0) - 1);
    }
    if (H.rir && H.rir.s === s && t !== 'n') H.rir = null;
    remarcar(id, r);
  } else {
    const o = b[key] || (b[key] = {});
    if (t === 'n') delete o.tipo;
    else o.tipo = t;
  }
  if (activaHoy()) D.activa.abierto = id;
  borrGuarda();
  pintar();
  ajusta();
}
/* serie de calentamiento delante, sin gastar una de las previstas */
function calentamiento(id) {
  pendCal[id] = (pendCal[id] || 0) + 1;
  if (activaHoy()) D.activa.abierto = id;
  borrGuarda();
}
/* «Más»: lo que no hace falta en cada serie */
const enRutina = (id) => {
  const d = diaPorId(diaDeHoy());
  return d.ejercicios.find((x) => x.id === id) || (D.extraHoy?.ejercicios || []).find((x) => x.id === id);
};
function bajada(e) {
  if (!hechasDe(e)) {
    toast('Primero haz la serie y luego la bajada');
    return false;
  }
  pendDrop[e.id] = (pendDrop[e.id] || 0) + 1;
  cerrarD();
  borrGuarda();
  return true;
}
/* quita lo último que quede sin hacer: primero una bajada pendiente, si no, la última serie; si no, el calentamiento */
function quitarSerie(e) {
  const n = regHoy(e.id)?.series.length || 0,
    { pd, quedan, total, pc } = filasDe(e),
    b = borr[e.id];
  if (pd) {
    const k = n + pd - 1;
    pendDrop[e.id]--;
    for (let i = k; i < total; i++) {
      if (b[i + 1]) b[i] = b[i + 1];
      else delete b[i];
    }
    borrGuarda();
    toast('Bajada quitada');
    return;
  }
  if (e.series < 2 || quedan < 1) {
    if (pc) {
      quitaCal(e.id, pc - 1);
      borrGuarda();
      toast('Calentamiento quitado');
    }
    return;
  }
  delete b[total - 1];
  const q = claveExtra(e.id);
  extrasO()[q] = (extrasO()[q] || 0) - 1;
  borrGuarda();
  toast('Una serie menos, solo hoy');
}
function saltar(id) {
  const h = hoy(),
    l = new Set(D.saltados[h] || []);
  l.has(id) ? l.delete(id) : l.add(id);
  D.saltados = { [h]: [...l] };
  const a = activaHoy();
  if (a && a.abierto === id && l.has(id)) delete a.abierto;
  guardar();
  pintar();
  arriba();
}
function hojaMas(e) {
  const id = e.id,
    base = enRutina(id),
    a = activaHoy();
  const op = (k, t, sub = '') => `<button data-op="${k}"><span class="c"><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  abrirHoja(`<div class="eyebrow">${esc(musculoDe(e))}</div><h1>${esc(e.nombre)}</h1><div class="hv-opc">
    ${op('cal', 'Serie de calentamiento', 'La primera. No cuenta')}
    ${op('drop', 'Añadir bajada de peso', 'Sigues sin descansar, con menos peso. No cuenta como otra serie')}
    ${op('hist', 'Historial', 'Marcas y sesiones de este ejercicio')}
    ${op('todo', D.aj.unAbierto ? 'Ver todos abiertos' : 'Ver solo el que toca')}
    ${op('saltar', 'Hoy no', 'Se queda en la rutina')}
    ${e.soloHoy ? op('quitar', 'Quitar de hoy') : ''}</div>
    <div class="form ej-aj"><div><label for="ejDesc">Descanso</label><select id="ejDesc"><option value="">Normal${D.aj.descanso ? ` (${mmss(D.aj.descanso)})` : ''}</option>${DESCANSOS.map((v) => `<option value="${v}" ${porEj(id).desc === v ? 'selected' : ''}>${mmss(v)}</option>`).join('')}</select></div>
    <div><label for="ejPaso">Subida de peso</label><select id="ejPaso"><option value="">Automática</option>${PASOS.map((v) => `<option value="${v}" ${porEj(id).paso === v ? 'selected' : ''}>${f(v)} kg</option>`).join('')}</select></div></div>
    <label class="hv-nota">Nota de este ejercicio<textarea id="ejNota" rows="2" maxlength="300" placeholder="Asiento, agarre, lo que quieras recordar">${esc(base.notas || '')}</textarea></label>
    <button class="btn hueco" id="ejNotaOk">Guardar nota</button>`);
  $('#ejDesc').onchange = (ev) => ponPorEj(id, 'desc', +ev.target.value);
  $('#ejPaso').onchange = (ev) => {
    ponPorEj(id, 'paso', +ev.target.value);
    delete borr[id];
    pintar();
  };
  $('#ejNotaOk').onclick = () => {
    base.notas = $('#ejNota').value.trim();
    guardar();
    cerrarHoja();
    pintar();
    toast('Nota guardada');
  };
  $('#hoja')
    .querySelectorAll('[data-op]')
    .forEach(
      (btn) =>
        (btn.onclick = () => {
          const k = btn.dataset.op;
          if (k === 'hist') {
            hojaEjercicio(id, e.nombre, () => hojaMas(e));
            return;
          }
          if (k === 'drop' && !bajada(e)) return;
          if (k === 'cal') {
            calentamiento(id);
            cerrarHoja();
            pintar();
            ajusta();
            return;
          }
          cerrarHoja();
          if (k === 'todo') {
            D.aj.unAbierto = !D.aj.unAbierto;
            a.abierto = id;
            guardar();
          }
          if (k === 'saltar') {
            saltar(id);
            return;
          }
          if (k === 'quitar') {
            if (regHoy(id)?.series.length) {
              toast('Primero deshaz sus series');
              return;
            }
            D.extraHoy.ejercicios = D.extraHoy.ejercicios.filter((x) => x.id !== id);
            guardar();
          }
          pintar();
        }),
    );
}
const bajoCabecera = () => ($('.en-cab')?.offsetHeight || 0) + 8;
/* el ejercicio abierto, justo debajo de la cabecera */
function arriba() {
  const c = $('#app .ej.toca');
  if (!c) return;
  const t = c.getBoundingClientRect().top - bajoCabecera();
  if (Math.abs(t) > 4 && (t < 0 || c.getBoundingClientRect().bottom > innerHeight - 170))
    scrollBy({ top: t, behavior: _quieto() ? 'auto' : 'smooth' });
}
/* la serie que toca nunca queda debajo del descanso ni de la cabecera */
function ajusta(rir) {
  const caja = rir && $('#app .rir-w:not(.sale)'); // recién marcada: que se vean el RIR y el ✓ siguiente de esa tarjeta
  const fi = caja ? caja.closest('.ej').querySelector('.fila.sig') || caja : $('#app .ej.toca .fila.sig');
  if (!fi) return;
  const crece = caja ? Math.max(0, ALTO_RIR - caja.offsetHeight) : 0; // aún se está abriendo
  const nav = $('nav.tabs').offsetHeight,
    d = $('#descanso'),
    libre = innerHeight - nav - (d.classList.contains('on') ? d.offsetHeight + 14 : 8),
    r = fi.getBoundingClientRect();
  if (r.bottom + crece > libre) scrollBy({ top: r.bottom + crece - libre, behavior: caja && !_quieto() ? 'smooth' : 'auto' });
  else if (r.top < bajoCabecera()) scrollBy(0, r.top - bajoCabecera());
}
function sinSostener() {
  clearTimeout(H.tSost);
  H.sost = null;
  H.sigue = null;
}

function aEntreno() {
  if (!dias().length) {
    if (verIntro()) aIntro();
    else {
      aBienvenida();
      const v = $('#verIntro');
      if (v)
        v.onclick = () => {
          D.vistoIntro = false;
          D.saltarCarga = false;
          guardar();
          pintar();
        };
    }
    return;
  }
  const app = $('#app'),
    lista = ejsHoy(diaPorId(diaDeHoy())),
    en = (s, fn) => app.querySelectorAll(s).forEach((b) => (b.onclick = () => fn(b)));
  en('#empezar', comenzar);
  en('#continuar', () => {
    if (!activaHoy()) {
      comenzar();
      return;
    }
    delete D.activa.oculta;
    guardar();
    pintar();
    scrollTo(0, 0);
  });
  en('#igual', () => {
    const px = proximoDiaSemana(1);
    D.hoyDia = { fecha: hoy(), dia: px ? px.dia : diaDeHoy() };
    guardar();
    pintar();
  });
  en('#verResumen', () => {
    const s = sesionDeHoy();
    if (s.prev != null) cierre(s, false);
    else hojaSesion(s.fecha);
  });
  en('[data-cambiar]', hojaCambiar);
  en('[data-fecha]', (b) => hojaDia(b.dataset.fecha));
  en('[data-ejp]', (b) => hojaEjercicio(b.dataset.ejp, b.dataset.nom));
  en('[data-vertodo]', (b) => {
    H.todoPlan = b.dataset.vertodo;
    pintar();
  });
  en('#ejHoy', hojaEjHoy);
  en('#enAtras', () => {
    sinSostener();
    D.activa.oculta = true;
    guardar();
    pintar();
    scrollTo(0, 0);
  });
  en('#guardarEnt', () => terminar());
  document.querySelectorAll('#app .rir-w').forEach(ataRir);
  en('[data-rirb]', (b) => abreRir(b.closest('.ej').dataset.ej));
  siguenRir();
  en('#terminar', () => {
    if (lista.some((e) => hechasDe(e))) {
      terminar();
      return;
    }
    D.activa = null;
    cerrarD();
    guardar();
    pintar();
    scrollTo(0, 0);
  });
  en('[data-abrir]', (b) => {
    const id = b.dataset.abrir,
      h = hoy();
    sinSostener();
    if ((D.saltados[h] || []).includes(id)) {
      D.saltados = { [h]: D.saltados[h].filter((x) => x !== id) };
      toast('Recuperado');
    }
    D.activa.abierto = id;
    guardar();
    pintar();
    arriba();
  });
  en('[data-porque]', (b) => {
    const e = lista.find((x) => x.id === b.dataset.porque),
      s = sugerir(e, ultima(e.id));
    if (!s) return;
    toast(
      s.kg <= 0
        ? 'Sin peso: dos reps más que tu mejor serie'
        : s.subir
          ? 'Llegaste al tope de reps: toca subir peso'
          : 'Mismo peso y un par de reps más',
    );
  });
  app.querySelectorAll('.ej.card').forEach((card) => {
    const id = card.dataset.ej,
      raw = lista.find((x) => x.id === id),
      e = { ...raw, series: seriesHoy(raw) },
      q = (s, fn) => {
        const b = card.querySelector(s);
        if (b) b.onclick = fn;
      };
    card.querySelectorAll('.fila input').forEach((inp) => {
      inp.onfocus = () => {
        if (!inp.readOnly) setTimeout(() => inp.select(), 0);
      };
      inp.onclick = () => {
        if (!inp.readOnly) return;
        const k = +inp.closest('.fila').dataset.i;
        if (inp.dataset.c === 'reps' && D.aj.rir && llevaRir(regHoy(id)?.series[k])) abreRir(id, k);
        else toast('Toca el ✓ para corregirla');
      };
      inp.oninput = () => {
        sinSostener();
        const i = inp.closest('.fila').dataset.i;
        (borr[id][i] ||= {})[inp.dataset.c] = inp.value;
        borrGuarda();
        seria(e, inp.closest('.fila'));
      };
      inp.onkeydown = (ev) => {
        if (ev.key === 'Enter') inp.blur();
      };
    });
    const clave = (k) => (k[0] === 'c' ? k : +k);
    card.querySelectorAll('[data-ok]').forEach((b) => {
      gatilloVibra(b);
      b.onclick = () => trasVibrar(() => confirmar(e, clave(b.dataset.ok), card));
    });
    card.querySelectorAll('[data-tipo]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = clave(b.dataset.tipo),
            fila = b.closest('.fila'),
            delante = typeof k === 'string';
          menuTipo(
            fila,
            fila.dataset.t || 'n',
            delante
              ? [
                  ['c', 'Calentamiento'],
                  ['x', 'Quitar'],
                ]
              : OPS_TIPO,
            (t) => ponTipo(e, k, t),
          );
        }),
    );
    q('[data-mas]', () => {
      apuntarVacia(raw);
      if (activaHoy()) D.activa.abierto = id;
      pintar();
      ajusta();
      toast('Una serie más, solo hoy');
    });
    q('[data-menos]', () => {
      quitarSerie(e);
      if (activaHoy()) D.activa.abierto = id;
      pintar();
      ajusta();
    });
    q('[data-bajada]', () => {
      if (bajada(e)) pintar();
    });
    q('[data-otros]', () => hojaMas(e));
  });
  const barra = $('.en-av i');
  if (barra) {
    const p = +barra.dataset.p;
    H.p = p;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        barra.style.transform = `scaleX(${p})`;
      }),
    );
  }
  atarCargar();
  reloj();
}
/* mientras escribes: si con esos kilos y reps sería récord, asoma la estrella */
function seria(e, fila) {
  const [k, r] = fila.querySelectorAll('input'),
    kg = num(k.value),
    reps = Math.round(num(r.value) || 0),
    prev = regsDe(e.id)
      .filter((x) => x.fecha < hoy())
      .flatMap(normales),
    si =
      !fila.dataset.drop &&
      fila.dataset.t !== 'c' &&
      kg > 0 &&
      reps > 0 &&
      prev.length > 0 &&
      !(regHoy(e.id)?.series || []).some((y) => y.kg === kg && y.reps === reps) &&
      !!esRecord(prev, kg, reps),
    n = fila.querySelector('.n');
  if (si === fila.classList.contains('seria')) return;
  fila.classList.toggle('seria', si);
  n.innerHTML = si ? ICO('record') : fila.dataset.n;
}

/* deshacer: la serie vuelve a su fila con lo que tenía, y no se queda nada contado de más */
function deshacer(e, r, i) {
  const h = hoy(),
    delante = esCal(r.series[i]) && i < calDelante(r),
    [s] = r.series.splice(i, 1),
    b = borr[e.id] || (borr[e.id] = {});
  if (s.sup) D.objSuperados = Math.max(0, (D.objSuperados || 0) - 1);
  const escrito = { kg: f(s.kg), reps: String(s.reps) };
  if (delante) {
    // era un calentamiento de los de delante: vuelve delante
    const n = pendCal[e.id] || 0;
    for (let k = n; k > 0; k--)
      if (b['c' + (k - 1)]) b['c' + k] = b['c' + (k - 1)];
      else delete b['c' + k];
    b.c0 = escrito;
    pendCal[e.id] = n + 1;
    correBorr(e.id, i + 1, -1);
  } else {
    if (s.drop) pendDrop[e.id] = (pendDrop[e.id] || 0) + 1;
    b[r.series.length] = s.tipo ? { ...escrito, tipo: s.tipo } : escrito;
  }
  remarcar(e.id, r); // las series de hoy que quedan se vuelven a comparar
  if (!r.series.length) D.regs = D.regs.filter((x) => x !== r);
  const a = activaHoy();
  if (a) {
    a.abierto = e.id;
    if (a.madrugo && !D.regs.some((x) => x.fecha === h && x.series.length)) {
      D.madrugador = false;
      delete a.madrugo;
    }
  }
  if (H.ultima === e.id) {
    cerrarD();
    H.ultima = '';
  }
  H.rir = null;
  borrGuarda();
  pintar();
  ajusta();
}
async function confirmar(e, i, card, seguro) {
  const h = hoy();
  let r = regHoy(e.id);
  const clave = e.id + '|' + i,
    ahora = performance.now();
  if (!seguro && ahora - (H.tToque ?? -1e9) < 450) return; // un doble toque no apunta y desapunta, ni cae en el ejercicio de al lado
  H.tToque = ahora;
  sinSostener();
  const delante = typeof i === 'string'; // un calentamiento de los de delante
  if (!delante && r && r.series[i]) {
    H.toque[clave] = ahora;
    deshacer(e, r, i);
    return;
  }
  const fila = card.querySelector(`.fila[data-i="${i}"]`),
    [ik, ir] = fila.querySelectorAll('input');
  const kg = num(ik.value),
    reps = Math.round(num(ir.value) || 0);
  if (kg == null || kg < 0 || !reps || reps < 1) {
    toast(kg == null || kg < 0 ? 'Pon los kilos (0 si es sin peso)' : 'Pon las repeticiones');
    (kg == null || kg < 0 ? ik : ir).focus();
    return;
  }
  // un dedazo (600 por 60) no entra como récord sin preguntar
  {
    const tope = Math.max(0, ...regsDe(e.id).flatMap((x) => x.series.map((y) => y.kg))),
      raro = (tope > 0 ? kg > tope * 2 && kg - tope >= 20 : kg > 400) || reps > 100;
    if (raro && !seguro && !((H.vale || {})[e.id] >= kg && reps <= 100)) {
      H.toque[clave] = ahora;
      if (
        await pregunta(
          reps > 100 ? `¿${reps} repeticiones?` : `¿${f(kg)} kg?`,
          tope > 0 ? `Lo más que has hecho son ${f(tope)} kg.` : 'Es mucho para ser la primera vez.',
          'Sí, está bien',
          'Corregir',
        )
      ) {
        H.vale = { ...(H.vale || {}), [e.id]: kg };
        H.toque[clave] = -1e9;
        confirmar(e, i, card, true);
      } else {
        const c = reps > 100 ? ir : ik;
        c.focus();
        c.select();
      }
      return;
    }
  }
  H.toque[clave] = ahora;
  if (!r) {
    r = { fecha: h, dia: diaDeHoy(), ej: e.id, nombre: e.nombre, series: [] };
    D.regs.push(r);
  }
  const prevSeries = regsDe(e.id)
      .filter((x) => x.fecha < h)
      .flatMap((x) => normales(x).map((y) => ({ kg: y.kg, reps: y.reps }))),
    maxAntes = Math.max(0, ...prevSeries.map((y) => y.kg));
  const objetivo = sugerir(e, ultima(e.id)),
    primeraHoy = !D.regs.some((x) => x.fecha === h && x.series.length),
    esDrop = fila.dataset.drop === '1',
    tipo = fila.dataset.t,
    cal = tipo === 'c';
  const serie = { kg, reps };
  if (esDrop) serie.drop = true;
  if (tipo) serie.tipo = tipo;
  const b = borr[e.id] || (borr[e.id] = {});
  if (delante) {
    // va con los demás calentamientos, al principio
    const pos = calDelante(r),
      k = +i.slice(1);
    correBorr(e.id, pos, 1);
    r.series.splice(pos, 0, serie);
    quitaCal(e.id, k);
  } else {
    // si se marca una fila más abajo, lo escrito en las de encima baja un puesto
    const L = r.series.length;
    delete b[i];
    for (let k = i - 1; k >= L; k--)
      if (b[k]) {
        b[k + 1] = b[k];
        delete b[k];
      }
    r.series.push(serie);
  }
  const idx = r.series.indexOf(serie);
  const repetida = regsDe(e.id).some((x) => x.fecha === h && x.series.some((y) => y !== serie && y.kg === kg && y.reps === reps));
  const esPR = !esDrop && !cal && !repetida && esRecord(prevSeries, kg, reps);
  if (esPR) serie.pr = true;
  else vibrar(25);
  if (!activaHoy()) D.activa = { fecha: h, dia: r.dia, inicio: Date.now() };
  const a = D.activa;
  if (esDrop && pendDrop[e.id]) pendDrop[e.id]--;
  const superado = !esDrop && !cal && objetivo && objetivo.kg > 0 && (kg > objetivo.kg || (kg >= objetivo.kg && reps > objetivo.reps));
  if (superado) {
    serie.sup = true;
    D.objSuperados = (D.objSuperados || 0) + 1;
  }
  if (primeraHoy && !D.madrugador && new Date().getHours() < 9) {
    D.madrugador = true;
    a.madrugo = true;
  }
  H.ultima = e.id;
  // qué se abre ahora
  const lista = ejsHoy(diaPorId(diaDeHoy())),
    pos = lista.findIndex((x) => x.id === e.id),
    salt = D.saltados[h] || [];
  const falta = (x) => x && !salt.includes(x.id) && !estaHecho(x);
  const acabado = hechasDe(e) >= e.series && !pendDrop[e.id];
  const siguienteEj = [...lista.slice(pos + 1), ...lista.slice(0, pos)].find(falta);
  const terminado = !lista.some(falta) && !pendDrop[e.id];
  let avanza = false;
  if (acabado && siguienteEj) {
    a.abierto = siguienteEj.id;
    avanza = true;
  } else a.abierto = e.id;
  H.rir = D.aj.rir && !cal && !esDrop && tipo !== 'f' ? { ej: e.id, s: serie } : null;
  if (avanza && D.aj.unAbierto) H.sost = e.id; // se ve un momento el último ✓ antes de pasar
  borrGuarda();
  const y0 = fila.getBoundingClientRect().top;
  pintar();
  const sel = `.ej[data-ej="${CSS.escape(e.id)}"] .fila[data-i="${idx}"]`;
  let nf = $(sel);
  if (nf) {
    scrollBy(0, nf.getBoundingClientRect().top - y0);
    nf.classList.add('encaja');
    if (esPR) nf.classList.add('brilla');
  }
  const caja = nf && nf.getBoundingClientRect();
  const sube = () => scrollTo({ top: 0, behavior: _quieto() ? 'auto' : 'smooth' }),
    vale = () => pestana === 'entreno' && activaHoy() && !D.activa.oculta;
  if (terminado) cerrarD();
  else descanso(descDe(e.id));
  // con el RIR a la vista no se mueve nada bajo el dedo: se sigue al contestar, o solo al cabo de un rato
  if (H.sost) {
    H.sigue = () => {
      H.sigue = null;
      H.sost = null;
      H.rir = null;
      if (vale()) {
        pintar();
        arriba();
        ajusta();
      }
    };
    H.tSost = setTimeout(H.sigue, H.rir ? 3500 : 520);
  } else if (terminado) {
    if (!H.rir) sube();
    else {
      const y = scrollY;
      H.sigue = () => {
        H.sigue = null;
        if (vale() && Math.abs(scrollY - y) < 60) sube();
      };
      H.tSost = setTimeout(H.sigue, 5000);
    }
  } else if (H.rir) {
    ajusta(true);
    if (avanza && !D.aj.unAbierto) {
      let y = null;
      setTimeout(() => (y = scrollY), 500);
      H.sigue = () => {
        H.sigue = null;
        clearTimeout(H.tSost);
        if (vale()) arriba();
      };
      H.tSost = setTimeout(() => {
        if (y != null && Math.abs(scrollY - y) < 60) H.sigue?.();
      }, 4500);
    }
  } else if (!D.aj.unAbierto && avanza) {
    arriba();
    ajusta();
  } else ajusta();
  const grande = esPR && maxAntes > 0 && kg > maxAntes;
  if (esPR)
    celebraRecord(
      kg > 0 ? `${f(kg)} kg × ${reps}` : `${reps} reps`,
      `${grande ? `${f(kg - maxAntes)} kg más que nunca` : kg > 0 ? 'Más reps que nunca con ese peso' : 'Nunca habías hecho tantas'}`,
      e.nombre,
      grande,
      caja,
    );
  {
    const uu = ultima(e.id),
      mu = uu ? Math.max(...uu.series.map((y) => y.kg)) : 0,
      mh = Math.max(0, ...r.series.filter((y) => y !== serie && !esCal(y)).map((y) => y.kg));
    if (!esDrop && !cal && !esPR && mu > 0 && kg > mu && mh <= mu)
      avisoRecord(`Subes a ${f(kg)} kg`, `${f(kg - mu)} kg más que el último día`, caja, false);
  }
  // el rango de fuerza no se anuncia: se confundía con el nivel. Está en Ajustes, «Tu fuerza comparada»
}

/* ================= CIERRE ================= */
function terminar(forzado) {
  const h = hoy(),
    dId = diaDeHoy(),
    rs = D.regs.filter((r) => r.fecha === h && r.dia === dId && r.series.length);
  if (!rs.some(hayEf)) return;
  const c = cuentaDia(diaPorId(dId)),
    faltan = c.prev - c.hechas;
  if (faltan > 0 && !forzado) {
    abrirHoja(`<h1>${faltan === 1 ? 'Te falta 1 serie' : `Te faltan ${faltan} series`}</h1><p class="texto sangria">Llevas ${c.hechas} de ${c.prev}. Puedes guardarlo así.</p>
      <div class="stack"><button class="btn pri" id="guardaSi">Guardar entreno</button><button class="btn hueco" id="sigueEnt">Seguir entrenando</button></div>`);
    $('#guardaSi').onclick = () => terminar(true);
    $('#sigueEnt').onclick = cerrarHoja;
    return;
  }
  sinSostener();
  H.rir = null;
  const a = activaHoy(),
    antes = D.sesiones.find((s) => s.fecha === h && s.dia === dId);
  let min = a && !a.sinReloj ? Math.round((Date.now() - a.inicio) / 60000) : null;
  if (antes && antes.min != null) min = (min || 0) + antes.min;
  const prs = rs.flatMap((r) => r.series.filter((s) => s.pr).map(() => r.nombre));
  const ses = {
    fecha: h,
    dia: dId,
    min,
    series: nSeries(rs),
    vol: Math.round(volumen(rs)),
    prs: [...new Set(prs)],
    hora: a && !a.sinReloj ? new Date(a.inicio).getHours() : null,
    hechas: c.hechas,
    prev: c.prev,
  };
  D.sesiones = D.sesiones.filter((s) => !(s.fecha === h && s.dia === dId));
  D.sesiones.push(ses);
  D.activa = null;
  D.hoyDia = null;
  delete D.borr;
  Object.keys(borr).forEach((k) => delete borr[k]);
  Object.keys(pendDrop).forEach((k) => delete pendDrop[k]);
  Object.keys(pendCal).forEach((k) => delete pendCal[k]);
  guardar(); // primero se guarda, luego se celebra
  const logros = revisarLogros() || [],
    primera = !D.revelado && !nivelFuerza().sin, // hoy se descubre tu nivel (revelacion.js)
    etapa = revisarEtapa(primera),
    rv = D.rangoVisto;
  revisarRango(true);
  delete D.rangoPend;
  ses.logros = [...new Set([...(antes?.logros || []), ...logros.map((l) => l.id)])];
  ses.etapa = etapa || antes?.etapa || null;
  ses.rango = rv != null && D.rangoVisto > rv ? D.rangoVisto : (antes?.rango ?? null);
  guardar();
  cerrarD();
  H.p = 0;
  pintar();
  scrollTo(0, 0);
  cierre(ses, true);
  if (primera) revelacion();
}
/* un solo cierre con todo dentro. «fiesta» solo la primera vez; al reabrirlo no se anima nada */
function cierre(ses, fiesta) {
  const rs = D.regs.filter((r) => r.fecha === ses.fecha && r.dia === ses.dia && r.series.length);
  const logros = (ses.logros || []).map((id) => LOGROS.find((l) => l.id === id)).filter(Boolean),
    et = ses.etapa,
    sube = et && fiesta && !_quieto();
  const n = ses.hechas ?? ses.series,
    sem = semanaActual(),
    o = D.rutina.objetivo || 4;
  // una línea por ejercicio con récord (lo mismo que cuenta la cifra de arriba)
  const prs = rs
    .filter((r) => r.series.some((s) => s.pr))
    .map((r) => ({
      n: r.nombre,
      t: r.series
        .filter((s) => s.pr)
        .map((s) => (s.kg > 0 ? `${f(s.kg)} kg × ${s.reps}` : `${s.reps} reps`))
        .join(' · '),
    }));
  abrirHoja(
    `<div class="fin-c ${fiesta ? 'fiesta' : ''}"><div class="halo nicho">${mascHTML(sube ? et[0] : mascEtapa(), 'grande', true)}${et ? `<p class="nivel-n">${et[2] ? 'Tu nivel' : 'Nivel nuevo'}: <b>${NIVELES_M[et[1] - 1]}</b></p>${nivelFuerza().faltan.length ? `<p class="nivel-p">${textoFalta()}</p>` : ''}` : ''}</div>
    <h1>Entreno guardado</h1><p class="texto">${esc(nombreDia(ses.dia, ses.fecha))}</p></div>
   <div class="kpis"><div class="card kpi"><div class="v">${n}<small>/${ses.prev ?? n}</small></div><div class="l">Series</div></div>
   <div class="card kpi"><div class="v">${ses.min ?? '–'}${ses.min != null ? '<small> min</small>' : ''}</div><div class="l">Tiempo</div></div>
   <div class="card kpi"><div class="v">${ses.prs.length}</div><div class="l">${ses.prs.length === 1 ? 'Récord' : 'Récords'}</div></div></div>
   <div class="fin-l">${avisoPeso()}<p>Esta semana, ${sem} de ${o} días. Lo próximo: ${esc(siguiente(ses.dia))}.</p></div>
   ${logros.length ? `<h2>${logros.length > 1 ? 'Logros nuevos' : 'Logro nuevo'}</h2><div class="logros nicho">${logros.map(cartaLogro).join('')}</div>` : ''}
   ${prs.length ? `<h2>${prs.length === 1 ? 'Récord' : 'Récords'}</h2><div class="lista">${prs.map((p) => `<div class="item"><div class="c"><b>${esc(p.n)}</b><small class="num">${p.t}</small></div><div class="d sube">${ICO('record')}</div></div>`).join('')}</div>` : ''}
   <h2>Lo que has trabajado</h2><div class="card fisico"><div id="c3dHoy" class="nicho cu"></div></div>
   <p class="fin-m">${Object.entries(seriesPorMusculo(rs))
     .sort((a, b) => b[1] - a[1])
     .map(([g, k]) => `${nombreGrupo(g)} ${k}`)
     .join(' · ')}</p>
   <button class="btn pri" id="finVale">Listo</button>`,
    { alta: true },
  );
  atarAvisoPeso($('#hoja'));
  $('#finVale').onclick = () => {
    cerrarHoja();
    pintar();
    scrollTo(0, 0);
  };
  cuerpoTrabajo($('#c3dHoy'), rs);
  if (et && fiesta) {
    const m = $('#hoja .halo .v-mascot'),
      img = m.querySelector('img'),
      pone = () => {
        img.src = mascSrc(et[1], true);
        img.alt = mascAlt(et[1]);
        m.style.setProperty('--v-level-scale', escalaM(et[1], true));
      };
    if (!sube) pone();
    else
      setTimeout(() => {
        if (!m.isConnected) return;
        pone();
        m.classList.add('is-changing');
        setTimeout(() => {
          m.classList.remove('is-changing');
        }, 440);
      }, 700);
  }
  if (fiesta) vibrar([40, 60, 40]);
}
