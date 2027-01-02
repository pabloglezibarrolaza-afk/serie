/* ================= PROGRESO: Resumen · Fuerza · Historial · Logros ================= */
'use strict';
let progTiempo = 'resumen',
  progPer = '4',
  progEtapa = 'todo',
  progSem = null,
  calMes = null,
  progMus = null,
  progBusca = '',
  logF = 'todos',
  progBarras = 'n';

const PG_TABS = [
  ['resumen', 'Resumen'],
  ['fuerza', 'Fuerza'],
  ['historial', 'Historial'],
  ['logros', 'Logros'],
];
const PG_PER = { 4: 'Últimas 4 semanas', 12: 'Últimas 12 semanas', todo: 'Desde el principio' };
const sumaDias = (f, n) => {
  const d = new Date(f + 'T12:00');
  d.setDate(d.getDate() + n);
  return fechaDe(d);
};
const rangoProg = () => {
  if (progEtapa === 'todo') return null;
  const rg = rangoEtapa(+progEtapa);
  if (!rg) progEtapa = 'todo';
  return rg;
};
const nomEtapa = () => (progEtapa === 'todo' ? '' : etapas()[+progEtapa]?.nombre || '');
// el periodo elegido en Resumen, cruzado con la rutina si hay filtro
function rangoPer() {
  const re = rangoProg();
  if (progPer === 'todo') return re;
  const a = sumaDias(lunes(hoy()), -7 * (+progPer - 1));
  return { a: re && re.a > a ? re.a : a, b: re ? re.b : '9999' };
}
const regsEn = (rg) => D.regs.filter((r) => hayEf(r) && enRango(r.fecha, rg));
const nRecords = (rs) => rs.reduce((a, r) => a + r.series.filter((x) => x.pr).length, 0);
// semanas cumplidas / semanas que cuentan (la de ahora solo cuenta si ya está cumplida)
function semanasPer(rg) {
  const fs = fechasEntreno();
  if (!fs.length) return [0, 0];
  const obj = D.rutina.objetivo || 4,
    l0 = lunes(hoy()),
    porSem = new Map();
  for (const x of fs.filter((x) => enRango(x, rg))) porSem.set(lunes(x), (porSem.get(lunes(x)) || 0) + 1);
  let ini = lunes(fs[0]);
  if (rg && rg.a && lunes(rg.a) > ini) ini = lunes(rg.a);
  const fin = rg && rg.b < '9999' ? lunes(sumaDias(rg.b, -1)) : l0;
  let x = 0,
    y = 0;
  for (let l = ini; l <= fin; l = sumaDias(l, 7)) {
    const ok = (porSem.get(l) || 0) >= obj;
    if (ok) {
      x++;
      y++;
    } else if (l !== l0) y++;
  }
  return [x, y];
}
const pgBarra = (p) => `<span class="pg-barra"><i style="width:${Math.round(100 * Math.max(0, Math.min(1, p)))}%"></i></span>`;
const pgFila = (attr, t, s, d = '') =>
  `<button class="item" ${attr}><div class="c"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${d}${IC.sigue}</button>`;
const marca = (x) => (x.kg > 0 ? `${f(x.kg)} kg × ${x.reps}` : `${x.reps} reps`);

/* ---------- Resumen ---------- */
function ultimoRecord() {
  const rg = rangoProg();
  for (const r of [...D.regs].sort((a, b) => b.fecha.localeCompare(a.fecha))) {
    if (!enRango(r.fecha, rg)) continue;
    const x = [...r.series].reverse().find((y) => y.pr);
    if (x) return { r, x };
  }
  return null;
}
/* las piezas del resumen (la versión sencilla las usa en «Fuerza») */
function piezasResumen() {
  const rg = rangoPer(),
    rs = regsEn(rg),
    dias = new Set(rs.map((r) => r.fecha)).size,
    ult = fechasEntreno()
      .filter((x) => enRango(x, rangoProg()))
      .at(-1);
  const rec = ultimoRecord(),
    prox = cercaLogros()[0];
  const cab = `<div class="pg-per"><span>${PG_PER[progPer]}${nomEtapa() ? ` · ${esc(nomEtapa())}` : ''}</span><button class="pg-link" data-pg="periodo">Cambiar ${IC.sigue}</button></div>`;
  let cuerpo;
  if (!rs.length) {
    cuerpo = `<div class="card pg-nada"><p>${!ult ? (nomEtapa() ? `Todavía no has entrenado con ${esc(nomEtapa())}.` : 'Cuando apuntes tu primer entreno, aquí verás cómo vas.') : `No has entrenado en este periodo. Tu último entreno fue el ${fechaLarga(ult)}.`}</p>${ult && progPer !== 'todo' ? '<button class="btn pri" data-pg="todo">Ver todo</button>' : ''}</div>`;
  } else {
    const [sx, sy] = semanasPer(rg),
      A = analisis(rg),
      curva = A.general,
      n = A.ejs.length;
    cuerpo = `<div class="kpis pg-kpis"><div class="card kpi"><div class="v">${dias}</div><div class="l">${dias === 1 ? 'Día' : 'Días'}</div></div><div class="card kpi"><div class="v">${nRecords(rs)}</div><div class="l">Récords</div></div><div class="card kpi"><div class="v">${sx}/${sy}</div><div class="l">Semanas</div></div></div>
    <div class="card pg-fuerza">${n ? `<div class="pg-pct">${plano(A.sube) ? '0 %' : pct(A.sube)}</div><b class="pg-sub">Índice de fuerza estimado</b><p class="texto">${n === 1 ? '1 ejercicio comparable' : `${n} ejercicios comparables`}</p>${curva.length >= 2 ? `<div class="graf">${linea(curva, 320, 128, true, (v) => (plano(v) ? '0 %' : pct(v)), true)}</div><p class="pg-nota">El 0 % es la mejor marca de tus primeros días con cada ejercicio.</p>` : ''}` : '<b class="pg-sub">Fuerza</b><p class="texto">Aún no hay datos suficientes: hace falta repetir un ejercicio en dos días separados al menos una semana.</p>'}${sencilla() ? '' : '<button class="pg-link" data-pg="fuerza">Ver detalle de fuerza</button>'}</div>`;
  }
  const silex = `<button class="card pg-silex nicho" data-pg="silex">${mascHTML()}<span class="c"><b>${nombreNivel()}</b><small>${textoFalta()}</small>${pgBarra(avanceNivel())}</span></button>`;
  const recT = rec ? `<button class="card pg-rec" data-ejh="${esc(rec.r.ej)}" data-nom="${esc(nomEj(rec.r.ej, rec.r.nombre))}"><span class="pg-med nicho rec"><img src="marca/chapas/pr25.webp" alt="">${ARCO}</span><span class="c"><small>Último récord, ${fCorta(rec.r.fecha)}</small><b>${esc(nomEj(rec.r.ej, rec.r.nombre))} · ${marca(rec.x)}</b></span></button>` : '',
    proxT = prox ? `<button class="card pg-prox" data-pg="logros"><small>Próximo logro</small><b>${esc(prox.l.t)}</b>${pgBarra(prox.p)}<span class="cifra">${prox.txt}</span></button>` : '';
  return { cab, cuerpo, silex, rec: recT, prox: proxT };
}
function vResumen() {
  const p = piezasResumen();
  return `${p.cab}${p.cuerpo}${p.silex}
  ${p.rec}
  ${p.prox}`;
}
function hojaPeriodo() {
  const l = etapas(),
    conPer = progTiempo === (sencilla() ? 'fuerza' : 'resumen');
  abrirHoja(
    `<h1>${conPer ? 'Qué periodo' : 'Qué rutina'}</h1>
   ${
     conPer
       ? `<div class="lista pg-op">${Object.entries(PG_PER)
           .map(
             ([k, t]) =>
               `<button class="item" data-per="${k}" aria-pressed="${progPer === k}"><div class="c"><b>${t}</b></div>${progPer === k ? IC.check : ''}</button>`,
           )
           .join('')}</div>`
       : ''
   }
   ${l.length > 1 ? `${conPer ? '<h2>Rutina</h2>' : ''}<div class="lista pg-op">${[['todo', 'Todas las rutinas'], ...l.map((e, i) => [String(i), e.nombre])].map(([k, t]) => `<button class="item" data-et="${k}" aria-pressed="${progEtapa === k}"><div class="c"><b>${esc(t)}</b></div>${progEtapa === k ? IC.check : ''}</button>`).join('')}</div>` : ''}`,
    { volver: cerrarHoja },
  );
  const listo = () => {
    cerrarHoja();
    progSem = null;
    calMes = null;
    pintar();
  };
  document.querySelectorAll('#hoja [data-per]').forEach(
    (b) =>
      (b.onclick = () => {
        progPer = b.dataset.per;
        listo();
      }),
  );
  document.querySelectorAll('#hoja [data-et]').forEach(
    (b) =>
      (b.onclick = () => {
        progEtapa = b.dataset.et;
        listo();
      }),
  );
}

/* ---------- Fuerza ---------- */
function ejerciciosPer() {
  const rg = rangoProg(),
    m = new Map();
  for (const r of regsEn(rg)) {
    const e = m.get(r.ej) || { id: r.ej, rs: [] };
    e.rs.push(r);
    m.set(r.ej, e);
  }
  return [...m.values()]
    .map((e) => {
      const rs = e.rs.sort((a, b) => a.fecha.localeCompare(b.fecha)),
        ult = rs[rs.length - 1];
      let best = { v: -1 };
      for (const r of rs)
        for (const s of deFuerza(r)) {
          const v = s.kg > 0 ? e1rm(s.kg, s.reps) : s.reps * 0.001;
          if (v > best.v || (v === best.v && (s.kg > best.kg || (s.kg === best.kg && s.reps > best.reps))))
            best = { v, kg: s.kg, reps: s.reps };
        }
      if (best.kg > 0) best.v = Math.max(...rs.flatMap(deFuerza).map((s) => e1s(s))); // el máximo, contando lo que te quedaba
      return {
        id: e.id,
        nombre: nomEj(e.id, ult.nombre),
        ult: ult.fecha,
        best,
        g: grupoDe(e.id, ult.nombre),
        serie: serieE1(e.id).filter((x) => enRango(x.fecha, rg)),
      };
    })
    .sort((a, b) => b.ult.localeCompare(a.ult));
}
const filtraEjs = (l, g, q) => l.filter((e) => (!g || e.g === g) && (!q || sinTilde(e.nombre).includes(sinTilde(q.trim()))));
const itemEj = (e) =>
  `<button class="item" data-ejh="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="c"><b>${esc(e.nombre)}</b><small>Mejor ${marca(e.best)} · ${fCorta(e.ult)}</small></div>${linea(e.serie, 48, 26, false)}<div class="d">${e.best.kg > 0 ? `${f(e.best.v, 0)}<small>máx. est.</small>` : `${e.best.reps}<small>reps</small>`}</div></button>`;
function listaEjs(todos) {
  const l = filtraEjs(ejerciciosPer(), progMus, progBusca),
    corta = !todos && !progBusca && l.length > 6;
  if (!l.length) return '<p class="texto pg-vacio">Ningún ejercicio con eso.</p>';
  return `<div class="lista">${(corta ? l.slice(0, 5) : l).map(itemEj).join('')}${corta ? `<button class="pg-mas" data-pg="ejs">Ver los ${l.length} ejercicios</button>` : ''}</div>`;
}
function vFuerza() {
  const todos = ejerciciosPer(),
    A = analisis(rangoProg());
  const rut =
    !sencilla() && etapas().length > 1
      ? `<div class="pg-per"><span>${nomEtapa() ? esc(nomEtapa()) : 'Todas las rutinas'}</span><button class="pg-link" data-pg="periodo">Cambiar ${IC.sigue}</button></div>`
      : '';
  if (!todos.length)
    return `${rut}<div class="card pg-nada"><p>${nomEtapa() ? `Todavía no has entrenado con ${esc(nomEtapa())}.` : 'Cuando apuntes tu primer entreno, aquí verás tus marcas.'}</p></div>`;
  const mus = MUS_ORDEN.filter((g) => todos.some((e) => e.g === g));
  if (progMus && !mus.includes(progMus)) progMus = null;
  const mx = Math.max(1, ...A.grupos.map((g) => Math.abs(g.sube)));
  const saltos = A.ejs.filter((e) => e.kgMax > e.kg0);
  return `${rut}<div class="pg-busca">${IC.lupa}<input class="ent" id="pgQ" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" autocomplete="off" value="${esc(progBusca)}"></div>
  <div class="pg-chips">${[[null, 'Todos'], ...mus.map((g) => [g, nombreGrupo(g)])].map(([g, t]) => `<button class="chip ${progMus === g ? 'on' : ''}" data-mf="${g || ''}">${t}</button>`).join('')}</div>
  <div id="pgEjs">${listaEjs(false)}</div>
  <p class="pg-nota">«Máx. est.» es lo que podrías levantar una vez, calculado con tus series y las repeticiones que te quedaban.</p>
  <h2>${sencilla() ? 'Cuánto ha subido cada músculo' : 'Por músculo'}</h2>${A.grupos.length ? `<div class="card pg-mus"><div class="musculos">${A.grupos.map((g) => `<button class="mus" data-grupo="${g.g}"><span class="n">${esc(g.nombre)}</span><span class="barra-m"><i style="width:${Math.max(3, (100 * Math.max(0, g.sube)) / mx)}%"></i></span><span class="v num">${pct(g.sube)}</span></button>`).join('')}</div><p class="pg-nota">Cambio estimado desde tus primeros días con cada ejercicio.</p></div>` : '<p class="texto pg-vacio">Aún no hay datos suficientes para comparar.</p>'}
  <h2>${sencilla() ? 'Comparar' : 'Más'}</h2><div class="lista">${pgFila('data-pg="comparar"', 'Comparar periodos', '4 semanas, mes o 12 semanas')}${saltos.length ? pgFila('data-pg="saltos"', 'Tus mayores saltos', 'Dónde has subido más kilos') : ''}${etapas().length > 1 && progEtapa === 'todo' ? pgFila('data-pg="rutinas"', 'Por rutina', 'Cuánto subiste con cada una') : ''}${progEtapa === 'todo' && reglaProgreso() ? pgFila('data-pg="viaje"', 'De tu primer día a hoy', 'En la escala de los siete niveles') : ''}</div>`;
}
function atarEjs(volver) {
  document
    .querySelectorAll(`${volver ? '#hoja' : '#app'} [data-ejh]`)
    .forEach((b) => (b.onclick = () => hojaEjercicio(b.dataset.ejh, b.dataset.nom, volver || null)));
}
function hojaEjercicios() {
  abrirHoja(
    `<h1>Tus ejercicios</h1><div class="pg-busca">${IC.lupa}<input class="ent" id="pgQ2" type="search" placeholder="Buscar ejercicio" aria-label="Buscar ejercicio" autocomplete="off" value="${esc(progBusca)}"></div><div id="pgEjs2">${listaEjs(true)}</div>`,
    { alta: true, volver: cerrarHoja },
  );
  atarEjs(hojaEjercicios);
  $('#pgQ2').oninput = (e) => {
    progBusca = e.target.value;
    $('#pgEjs2').innerHTML = listaEjs(true);
    atarEjs(hojaEjercicios);
  };
}
function hojaGrupo(g) {
  const A = analisis(rangoProg()),
    G = A.grupos.find((x) => x.g === g);
  if (!G) return;
  abrirHoja(
    `<h1>${esc(G.nombre)}</h1>
   <p class="texto" style="margin:6px 4px 12px">${plano(G.sube) ? 'De media, <b>se mantiene</b>.' : `Cambio estimado de media: <b>${pct(G.sube)}</b>.`} Entran ${plur(G.ejs.length, 'ejercicio')}.</p>
   <div class="card">${G.serie.length >= 2 ? linea(G.serie, 320, 150, true, (v) => pct(v)) : '<p class="texto">Con unas semanas más sale la gráfica.</p>'}</div>
   <h2>Sus ejercicios</h2><div class="lista">${G.ejs
     .map(
       (e) =>
         `<button class="item" data-ejh="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="c"><b>${esc(e.nombre)}</b><small class="num">Máx. estimado ${f(e.base, 0)} → ${f(e.ahora, 0)} kg · ${plur(e.ds.length, 'día')}</small></div>${linea(
           e.ds.map((x) => ({ x: '', y: x.v })),
           48,
           26,
           false,
         )}<div class="d" style="color:${e.sube >= 0 ? 'var(--ac-letra)' : 'var(--tx2)'}">${pct(e.sube)}</div></button>`,
     )
     .join('')}</div>`,
    { volver: cerrarHoja },
  );
  atarEjs(() => hojaGrupo(g));
}
function hojaSaltos() {
  const l = analisis(rangoProg())
    .ejs.filter((e) => e.kgMax > e.kg0)
    .sort((a, b) => b.kgMax / b.kg0 - a.kgMax / a.kg0)
    .slice(0, 8);
  abrirHoja(
    `<h1>Tus mayores saltos</h1><div class="lista" style="margin-top:12px">${l.map((e) => `<button class="item" data-ejh="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="c"><b>${esc(e.nombre)}</b><small class="num">de ${f(e.kg0)} a ${f(e.kgMax)} kg desde el ${fCorta(e.desde)}</small></div><div class="d" style="color:var(--ac-letra)">${pct((e.kgMax / e.kg0 - 1) * 100)}</div></button>`).join('')}</div>`,
    { volver: cerrarHoja },
  );
  atarEjs(hojaSaltos);
}
function hojaPorRutina() {
  const filas = etapas().map((e, i) => {
    const rg = rangoEtapa(i),
      A = analisis(rg),
      n = fechasEntreno().filter((x) => enRango(x, rg)).length;
    return { e, i, A, n };
  });
  abrirHoja(
    `<h1>Por rutina</h1><div class="lista" style="margin-top:12px">${filas.map(({ e, i, A, n }) => `<button class="item" data-et2="${i}"><div class="c"><b>${esc(e.nombre)}</b><small>${e.actual ? 'Actual · ' : ''}${n} entreno${n === 1 ? '' : 's'} · desde ${esc(fechaLarga(i === 0 ? fechasEntreno()[0] || e.desde : e.desde))}</small></div><div class="d">${A.ejs.length ? pct(A.sube) : '–'}<small>${A.ejs.length ? 'fuerza est.' : 'pocos datos'}</small></div></button>`).join('')}</div>`,
    { volver: cerrarHoja },
  );
  document.querySelectorAll('[data-et2]').forEach(
    (b) =>
      (b.onclick = () => {
        progEtapa = b.dataset.et2;
        cerrarHoja();
        pintar();
        window.scrollTo(0, 0);
      }),
  );
}
function hojaViaje() {
  abrirHoja(`<h1>De tu primer día a hoy</h1><div class="pg-viaje">${reglaProgreso()}</div>`, { alta: true, volver: cerrarHoja });
  atarEjs(hojaViaje);
  atarAvisoPeso($('#hoja'));
}
/* cada ejercicio en la escala de los siete niveles: el hueco es tu primer día y el lleno, hoy */
function reglaProgreso() {
  if (progEtapa !== 'todo' || nivelFuerza().sin === 'rutina') return '';
  if (faltanDatos())
    return avisoPeso();
  const l = rangos()
    .ejs.filter((e) => e.dias > 1)
    .sort((a, b) => b.nota - b.nota0 - (a.nota - a.nota0))
    .slice(0, 6);
  if (!l.length) return '';
  return `<div class="card viaje">${l.map((e) => `<button data-ejh="${esc(e.id)}" data-nom="${esc(e.nombre)}"><span class="v1"><b>${esc(e.nombre)}</b><em>${f(e.v0, 0)} → <b style="color:${RANGOS[e.i].ac}">${f(e.v, 0)}${e.reps ? ' reps' : ' kg'}</b></em></span>${reglaRango(e)}</button>`).join('')}<p class="texto">Tu máximo estimado. Cada tramo es un nivel, de ${RANGOS[0].n} a ${RANGOS[6].n}.</p></div>`;
}

/* ---------- Historial ---------- */
const textoSemana = (l0) => {
  const a = new Date(l0 + 'T12:00'),
    b = new Date(sumaDias(l0, 6) + 'T12:00'),
    m = (d) => d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
  return a.getMonth() === b.getMonth()
    ? `Del ${a.getDate()} al ${b.getDate()} ${m(b)}`
    : `Del ${a.getDate()} ${m(a)} al ${b.getDate()} ${m(b)}`;
};
function nombreDia(id, fecha) {
  const viejo = (D.diasViejos || {})[id + '@' + (fecha || '')] || null;
  if (viejo) return viejo;
  if (fecha && (D.etapas || []).length && D.etapasV === 1) {
    const l = etapas(),
      e = l[etapaDe(fecha)];
    if (!e.actual) {
      const d0 = (e.rutina?.dias || []).find((x) => x.id === id);
      if (d0) return d0.nombre;
    }
  }
  const d = diaPorId(id),
    desde = D.rutinaDesde || '';
  if (d && (!fecha || !desde || fecha >= desde)) return d.nombre;
  if (D.diasViejos && D.diasViejos[id] && fecha && fecha < desde) return D.diasViejos[id];
  if (fecha) {
    const c = {};
    D.regs
      .filter((r) => r.fecha === fecha)
      .forEach((r) => {
        const g = grupoDe(r.ej, r.nombre);
        if (g !== 'otro') c[g] = (c[g] || 0) + efectivas(r).length;
      });
    const top = Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([g]) => nombreGrupo(g).toLowerCase());
    if (top.length) return top.join(' y ').replace(/^./, (x) => x.toUpperCase());
  }
  return d ? d.nombre : 'Entreno';
}
const etiquetaCorta = (id, fecha) => {
  const nom = nombreDia(id, fecha);
  if (!nom) return '';
  const n = nom
    .replace(/\s+y\s+[^\d]+/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const p = n.split(' ');
  return (p[0].slice(0, 6) + (p.length > 1 && /^(\d+|[A-Z])$/i.test(p[p.length - 1]) ? ' ' + p[p.length - 1] : '')).trim();
};
// si este mes no hay nada, se abre el último mes en el que entrenaste
const mesVisto = () => {
  if (calMes) return calMes;
  const fs = fechasEntreno().filter((x) => enRango(x, rangoProg())),
    h = hoy().slice(0, 7);
  return !fs.length || fs.some((x) => x.startsWith(h)) ? h : fs[fs.length - 1].slice(0, 7);
};
const moverMes = (k) => {
  const [y, m] = mesVisto().split('-').map(Number),
    d = new Date(y, m - 1 + k, 1);
  calMes = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  pintar();
};
function vCalendario() {
  const mes = mesVisto(),
    [y, m] = mes.split('-').map(Number),
    primero = new Date(y, m - 1, 1),
    nDias = new Date(y, m, 0).getDate();
  const porFecha = new Map();
  for (const r of D.regs)
    if (hayEf(r) && r.fecha.startsWith(mes) && enRango(r.fecha, rangoProg())) {
      const x = porFecha.get(r.fecha) || { dia: r.dia, pr: false };
      x.pr = x.pr || r.series.some((z) => z.pr);
      porFecha.set(r.fecha, x);
    }
  const hueco = (primero.getDay() + 6) % 7,
    h = hoy(),
    celdas = [];
  for (let i = 0; i < hueco; i++) celdas.push('<span></span>');
  for (let d = 1; d <= nDias; d++) {
    const fe = `${mes}-${pad(d)}`,
      x = porFecha.get(fe);
    celdas.push(
      x
        ? `<button class="cd si ${fe === h ? 'hoy' : ''} ${x.pr ? 'pr' : ''}" data-cal="${fe}" aria-label="${d}, ${esc(nombreDia(x.dia, fe))}${x.pr ? ', con récord' : ''}"><b>${d}</b><small>${esc(etiquetaCorta(x.dia, fe))}</small></button>`
        : `<span class="cd ${fe === h ? 'hoy' : ''}"><b>${d}</b></span>`,
    );
  }
  const nombre = primero.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
    todos = fechasEntreno(),
    hayAntes = todos.length && todos[0].slice(0, 7) < mes,
    hayDespues = mes < hoy().slice(0, 7);
  return `<div class="card cal pg-cal"><div class="cal-cab"><button id="calPrev" ${hayAntes ? '' : 'disabled'} aria-label="Mes anterior">${IC.atras}</button><div><b>${esc(nombre.charAt(0).toUpperCase() + nombre.slice(1))}</b><small>${porFecha.size} entreno${porFecha.size === 1 ? '' : 's'}</small></div><button id="calNext" ${hayDespues ? '' : 'disabled'} aria-label="Mes siguiente">${IC.sigue}</button></div>
    <div class="cal-sem">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-grid">${celdas.join('')}</div>
    <p class="pg-nota">Toca un día para ver lo que levantaste. El punto marca un récord.</p></div>`;
}
const listaDias = () => {
  const porF = new Map();
  for (const r of regsEn(rangoProg())) {
    const l = porF.get(r.fecha) || [];
    l.push(r);
    porF.set(r.fecha, l);
  }
  return [...porF].sort((a, b) => b[0].localeCompare(a[0]));
};
const itemDia = ([fe, rs]) => {
  const s = D.sesiones.find((x) => x.fecha === fe),
    prs = nRecords(rs);
  return `<button class="item" data-ses="${fe}"><div class="c"><b>${esc(nombreDia(s?.dia || rs[0].dia, fe))}</b><small>${fCorta(fe)} · ${plur(nSeries(rs), 'serie')}${s?.min ? ` · ${s.min} min` : ''}</small></div>${prs ? `<span class="pg-prs">${prs} récord${prs > 1 ? 's' : ''}</span>` : ''}${IC.sigue}</button>`;
};
function hojaEntrenos() {
  const l = listaDias();
  abrirHoja(
    `<h1>Tus entrenos</h1><p class="texto sangria">${plur(l.length, 'entreno')}</p><div class="lista">${l.map(itemDia).join('')}</div>`,
    { alta: true, volver: cerrarHoja },
  );
  document.querySelectorAll('#hoja [data-ses]').forEach(
    (b) =>
      (b.onclick = () => {
        const y = $('#hoja').scrollTop;
        hojaSesion(b.dataset.ses, () => {
          hojaEntrenos();
          $('#hoja').scrollTop = y;
        });
      }),
  );
}
function datosSemana() {
  const rgE = rangoProg(),
    todas = fechasEntreno().filter((x) => enRango(x, rgE));
  if (!progSem) {
    const l = lunes(hoy());
    progSem = !todas.length || todas.some((x) => x >= l) ? l : lunes(todas[todas.length - 1]);
  }
  const l0 = progSem,
    fin = sumaDias(l0, 7),
    rg = { a: rgE && rgE.a > l0 ? rgE.a : l0, b: rgE && rgE.b < fin ? rgE.b : fin };
  const rs = regsEn(rg),
    fechas = [...new Set(rs.map((r) => r.fecha))].sort();
  // cada ejercicio de la semana contra la última vez que lo hiciste ANTES de esta semana
  const mejorDe = (lista, con) => {
    let m = null;
    for (const r of lista)
      for (const x of deFuerza(r)) {
        if (!(x.kg > 0)) continue;
        const v = e1s(x, con);
        if (!m || v > m.v || (v === m.v && (x.kg > m.kg || (x.kg === m.kg && x.reps > m.reps))))
          m = { v, kg: x.kg, reps: x.reps, fecha: r.fecha };
      }
    return m;
  };
  const comp = [...new Set(rs.map((r) => r.ej))].map((id) => {
    const deSem = rs.filter((r) => r.ej === id),
      nombre = nomEj(id, deSem.at(-1).nombre);
    const antes = D.regs.filter((r) => r.ej === id && hayEf(r) && r.fecha < l0).sort((a, b) => a.fecha.localeCompare(b.fecha)),
      ult = antes.length ? antes.at(-1).fecha : null;
    const dePrev = ult ? antes.filter((r) => r.fecha === ult) : [],
      con = conRir([...deSem, ...dePrev]),
      ahora = mejorDe(deSem, con),
      prev = ult ? mejorDe(dePrev, con) : null;
    return {
      id,
      nombre,
      ahora,
      prev,
      sube: ahora && prev ? (ahora.v / prev.v - 1) * 100 : null,
      series: nSeries(deSem),
      grupo: grupoDe(id, nombre),
    };
  });
  const con = comp.filter((c) => c.sube != null),
    media = con.length ? con.reduce((a, c) => a + c.sube, 0) / con.length : null;
  const hayAntes = todas.length && lunes(todas[0]) < l0,
    hayDespues = l0 < lunes(hoy()) && (!rgE || rgE.b === '9999' || sumaDias(l0, 7) < rgE.b);
  return { l0, rs, fechas, comp, media, hayAntes, hayDespues, series: nSeries(rs), prs: nRecords(rs), obj: D.rutina.objetivo || 4 };
}
function vSemana() {
  const S = datosSemana();
  return `<div class="card pg-semana"><div class="sem-nav"><button id="semPrev" ${S.hayAntes ? '' : 'disabled'} aria-label="Semana anterior">${IC.atras}</button><div><b>${textoSemana(S.l0)}</b><small>${S.l0 === lunes(hoy()) ? 'Esta semana' : 'Semana con el cuerpo'}</small></div><button id="semNext" ${S.hayDespues ? '' : 'disabled'} aria-label="Semana siguiente">${IC.sigue}</button></div>
    <div class="c3d medio nicho cu" data-semana="${S.l0}"></div>
    ${
      S.fechas.length
        ? `<p class="pg-cifras"><span><b>${S.fechas.length}/${S.obj}</b> entrenos</span><span><b>${S.series}</b> series</span><span><b>${S.prs}</b> récord${S.prs === 1 ? '' : 's'}</span></p>
    ${S.media != null ? `<p class="texto pg-centro">${plano(S.media) ? 'Fuerza estimada igual que la vez anterior.' : `<b>${pct(S.media)}</b> de fuerza estimada frente a la vez anterior.`}</p>` : ''}<button class="pg-link centro" data-pg="semana">Ver la semana entera</button>`
        : `<p class="texto pg-centro">${S.l0 === lunes(hoy()) ? 'Esta semana aún no has entrenado.' : 'Esa semana no entrenaste.'}</p>`
    }</div>`;
}
// con el mismo peso y más reps el máximo estimado puede no moverse (tope de 10): se dice en reps
const cambioSem = (c) =>
  c.sube == null
    ? '–'
    : plano(c.sube) && c.ahora.kg === c.prev.kg && c.ahora.reps !== c.prev.reps
      ? `${c.ahora.reps > c.prev.reps ? '+' : '−'}${plur(Math.abs(c.ahora.reps - c.prev.reps), 'rep')}`
      : plano(c.sube)
        ? 'Igual'
        : pct(c.sube);
function hojaSemana() {
  const S = datosSemana(),
    grupos = MUS_ORDEN.map((g) => {
      const l = S.comp.filter((c) => c.grupo === g);
      if (!l.length) return null;
      const cs = l.filter((c) => c.sube != null);
      return {
        nombre: nombreGrupo(g),
        series: l.reduce((a, c) => a + c.series, 0),
        sube: cs.length ? cs.reduce((a, c) => a + c.sube, 0) / cs.length : null,
      };
    }).filter(Boolean);
  const mxS = Math.max(1, ...grupos.map((g) => g.series));
  const dias7 = [0, 1, 2, 3, 4, 5, 6]
    .map((k) => {
      const fe = sumaDias(S.l0, k),
        r0 = S.rs.find((r) => r.fecha === fe),
        letra = ['L', 'M', 'X', 'J', 'V', 'S', 'D'][k],
        n = new Date(fe + 'T12:00').getDate();
      return r0
        ? `<button class="si" data-ses="${fe}"><span>${letra} ${n}</span><b>${esc(etiquetaCorta(r0.dia, fe))}</b>${S.rs.some((r) => r.fecha === fe && r.series.some((x) => x.pr)) ? '<span class="punto-r" aria-label="récord"></span>' : ''}</button>`
        : `<div><span>${letra} ${n}</span>${fe === hoy() ? '<span>hoy</span>' : ''}</div>`;
    })
    .join('');
  abrirHoja(
    `<h1>${textoSemana(S.l0)}</h1><p class="texto sangria">${S.fechas.length}/${S.obj} entrenos · ${plur(S.series, 'serie')} · ${S.prs} récord${S.prs === 1 ? '' : 's'}</p><div class="sem-dias">${dias7}</div>
   ${grupos.length ? `<h2>Por músculo</h2><div class="card"><div class="musculos">${grupos.map((g) => `<div class="mus"><span class="n">${esc(g.nombre)}</span><span class="barra-m"><i style="width:${Math.max(4, (100 * g.series) / mxS)}%"></i></span><span class="v num">${plur(g.series, 'serie')}</span><small>${g.sube == null ? 'Primera vez' : plano(g.sube) ? 'Misma fuerza que la vez anterior' : `${pct(g.sube)} de fuerza`}</small></div>`).join('')}</div></div>` : ''}
   ${
     S.comp.length
       ? `<h2>Ejercicio a ejercicio</h2><div class="lista">${S.comp
           .sort((a, b) => (b.sube ?? -999) - (a.sube ?? -999))
           .map(
             (c) =>
               `<button class="item" data-ejh="${esc(c.id)}" data-nom="${esc(c.nombre)}"><div class="c"><b>${esc(c.nombre)}</b><small class="num">${c.ahora ? `Mejor ${f(c.ahora.kg)} × ${c.ahora.reps}` : 'sin peso'}${c.prev ? ` · antes ${f(c.prev.kg)} × ${c.prev.reps} (${fCorta(c.prev.fecha)})` : ' · primera vez'}</small></div><div class="d">${cambioSem(c)}</div></button>`,
           )
           .join('')}</div>`
       : ''
   }`,
    { alta: true, volver: cerrarHoja },
  );
  atarEjs(hojaSemana);
  document.querySelectorAll('#hoja [data-ses]').forEach((b) => (b.onclick = () => hojaSesion(b.dataset.ses, hojaSemana)));
}
function vOchoSemanas() {
  const l = lunes(hoy()),
    rg = rangoProg(),
    obj = D.rutina.objetivo || 4,
    sems = [];
  for (let k = 7; k >= 0; k--) {
    const a = sumaDias(l, -7 * k),
      b = sumaDias(a, 7),
      rs = regsEn(rg).filter((r) => r.fecha >= a && r.fecha < b),
      d = new Date(a + 'T12:00');
    sems.push({ n: new Set(rs.map((r) => r.fecha)).size, s: nSeries(rs), et: `${d.getDate()}/${d.getMonth() + 1}` });
  }
  const k = progBarras,
    mx = Math.max(k === 'n' ? obj : 1, ...sems.map((s) => s[k]));
  return `<div class="card"><div class="pg-chips dos">${[
    ['n', 'Entrenos'],
    ['s', 'Series'],
  ]
    .map(([v, t]) => `<button class="chip ${k === v ? 'on' : ''}" data-barras="${v}">${t}</button>`)
    .join('')}</div>
    <div class="semanas ${k === 's' ? 'series' : ''}">${sems.map((s) => `<div><b class="cifra">${s[k] || ''}</b><i class="${k === 'n' && s.n >= obj ? 'ok' : ''}" style="height:${s[k] ? Math.max(6, (70 * s[k]) / mx) : 2}%"></i><span>${s.et}</span></div>`).join('')}</div>
    ${k === 'n' ? `<p class="pg-nota">En color, las semanas en las que llegaste a ${obj}.</p>` : ''}</div>`;
}
function vHistorial() {
  const l = listaDias();
  const rut =
    etapas().length > 1
      ? `<div class="pg-per"><span>${nomEtapa() ? esc(nomEtapa()) : 'Todas las rutinas'}</span><button class="pg-link" data-pg="periodo">Cambiar ${IC.sigue}</button></div>`
      : '';
  const nuevoE = '<button class="btn hueco pg-nuevo" data-pg="nuevo">Añadir entreno</button>';
  if (!l.length)
    return `${rut}${nuevoE}<div class="card pg-nada"><p>${nomEtapa() ? `Todavía no has entrenado con ${esc(nomEtapa())}.` : 'Aún no hay entrenos apuntados.'}</p></div>`;
  const res = sencilla() ? '' : tarjetasResumen(true);
  return `${rut}${nuevoE}${vCalendario()}
  <h2>Entrenos</h2><div class="lista">${l.slice(0, 4).map(itemDia).join('')}${l.length > 4 ? `<button class="pg-mas" data-pg="entrenos">Ver los ${l.length} entrenos</button>` : ''}</div>
  <h2>Tu semana</h2>${vSemana()}
  <h2>Últimas 8 semanas</h2>${vOchoSemanas()}
  ${res ? `<h2>Resumen del mes y del año</h2><div class="pg-res">${res}</div>` : ''}`;
}

/* ---------- pantalla ---------- */
function vProgreso() {
  if (sencilla()) return vProgresoSencillo();
  if (!PG_TABS.some(([k]) => k === progTiempo)) progTiempo = 'resumen';
  return `<header class="top perfil-cab"><h1>Progreso</h1>${botonTema()}</header><div class="pg-tabs" role="tablist">${PG_TABS.map(([k, t]) => `<button role="tab" aria-selected="${progTiempo === k}" class="${progTiempo === k ? 'on' : ''}" data-tm="${k}">${t}</button>`).join('')}</div>
  ${D.regs.length || progTiempo === 'logros' ? '' : tarjetaCargar()}${{ resumen: vResumen, fuerza: vFuerza, historial: vHistorial, logros: vLogros }[progTiempo]()}`;
}
function aProgreso() {
  atarCargar();
  if (sencilla()) atarPagina();
  const en = (s, fn) => document.querySelectorAll(`#app ${s}`).forEach((b) => (b.onclick = () => fn(b)));
  const quieto = () => {
    const y = window.scrollY;
    pintar();
    window.scrollTo(0, y);
  };
  en('[data-tm]', (b) => {
    progTiempo = b.dataset.tm;
    pintar();
    window.scrollTo(0, 0);
  });
  const ACC = {
    silex: () => {
      pestana = 'mas';
      pintar();
      window.scrollTo(0, 0);
    },
    periodo: hojaPeriodo,
    todo: () => {
      progPer = 'todo';
      pintar();
    },
    fuerza: () => {
      progTiempo = 'fuerza';
      pintar();
      window.scrollTo(0, 0);
    },
    logros: irLogros,
    comparar: hojaComparar,
    saltos: hojaSaltos,
    rutinas: hojaPorRutina,
    viaje: hojaViaje,
    entrenos: hojaEntrenos,
    semana: hojaSemana,
    nuevo: hojaNuevoEntreno,
  };
  const atarPg = () => en('[data-pg]', (b) => (b.dataset.pg === 'ejs' ? hojaEjercicios() : ACC[b.dataset.pg]()));
  atarPg();
  atarEjs();
  const q = $('#pgQ');
  if (q)
    q.oninput = () => {
      progBusca = q.value;
      $('#pgEjs').innerHTML = listaEjs(false);
      atarPg();
      atarEjs();
    };
  en('[data-mf]', (b) => {
    progMus = b.dataset.mf || null;
    const x = $('.pg-chips').scrollLeft;
    quieto();
    $('.pg-chips').scrollLeft = x;
  });
  en('[data-grupo]', (b) => hojaGrupo(b.dataset.grupo));
  en('[data-cal]', (b) => hojaSesion(b.dataset.cal));
  en('[data-ses]', (b) => hojaSesion(b.dataset.ses));
  en('[data-barras]', (b) => {
    progBarras = b.dataset.barras;
    quieto();
  });
  en('[data-lf]', (b) => {
    logF = b.dataset.lf;
    quieto();
  });
  en('[data-logro]', (b) => hojaLogro(b.dataset.logro));
  const cp = $('#calPrev'),
    cn = $('#calNext');
  if (cp)
    cp.onclick = () => {
      const y = window.scrollY;
      moverMes(-1);
      window.scrollTo(0, y);
    };
  if (cn)
    cn.onclick = () => {
      const y = window.scrollY;
      moverMes(1);
      window.scrollTo(0, y);
    };
  const sp = $('#semPrev'),
    sn = $('#semNext');
  if (sp)
    sp.onclick = () => {
      progSem = sumaDias(progSem, -7);
      quieto();
    };
  if (sn)
    sn.onclick = () => {
      progSem = sumaDias(progSem, 7);
      quieto();
    };
}

/* ================= LOGROS ================= */
const FAMILIAS = [
  ['primer-ciclo', 'Primeros pasos'],
  ['constancia', 'Constancia'],
  ['avance', 'Entrenos completos'],
  ['record', 'Récords'],
  ['progresion', 'Fuerza'],
  ['hito', 'Hitos'],
];
// n = nivel del marco (1 filete, 2 doble, 3 grueso, 0 especial); cif = la cifra del cintillo; v = lo que llevas; m = la meta
const L_ = (id, fam, n, cif, t, regla, v, m, u = '') => ({ id, fam, n, cif, t, d: regla, v, m, u, ok: (s) => v(s) >= m });
const LOGROS = [
  L_('primer', 'primer-ciclo', 1, '1', 'Primera talla', 'Apunta al menos una serie en un día.', (s) => s.entrenos, 1),
  L_('e10', 'primer-ciclo', 2, '10', 'Diez días', '10 días distintos con alguna serie apuntada.', (s) => s.entrenos, 10),
  L_('e25', 'primer-ciclo', 3, '25', 'Veinticinco días', '25 días distintos con alguna serie apuntada.', (s) => s.entrenos, 25),
  L_(
    'plan',
    'primer-ciclo',
    0,
    'tuya',
    'Tu plan, tus reglas',
    'Entrena un día de una rutina tuya, no de las de ejemplo.',
    (s) => s.plan,
    1,
  ),
  L_(
    'semana',
    'constancia',
    1,
    '1 sem',
    'Semana redonda',
    'Una semana, de lunes a domingo, con tantos días como tu objetivo semanal de ahora.',
    (s) => s.semanas,
    1,
  ),
  L_(
    'racha4',
    'constancia',
    2,
    '4 sem',
    'Un mes de constancia',
    '4 semanas seguidas llegando a tu objetivo semanal de ahora.',
    (s) => s.racha,
    4,
  ),
  L_(
    'racha12',
    'constancia',
    3,
    '12 sem',
    'Trimestre de constancia',
    '12 semanas seguidas llegando a tu objetivo semanal de ahora.',
    (s) => s.racha,
    12,
  ),
  L_('vuelta', 'constancia', 0, '7 d', 'Volver a empezar', 'Vuelve a entrenar después de 7 días o más sin hacerlo.', (s) => s.vuelta, 1),
  L_(
    'completo1',
    'avance',
    1,
    '1',
    'Tu primer entreno entero',
    'Termina un entreno con todas las series que pide la rutina de ese día.',
    (s) => s.completos,
    1,
  ),
  L_(
    'completo10',
    'avance',
    2,
    '10',
    'Entreno completo',
    '10 entrenos terminados con todas las series que pide la rutina de ese día.',
    (s) => s.completos,
    10,
  ),
  L_(
    'variedad',
    'avance',
    3,
    '3',
    'Variedad con cabeza',
    'Entrena 3 días distintos de tus rutinas (por ejemplo pecho, brazo y pierna).',
    (s) => s.planes,
    3,
  ),
  L_('marcas3', 'record', 1, '3 en 1', 'Día de marcas', 'Récord en 3 ejercicios distintos el mismo día.', (s) => s.prDia, 3),
  L_(
    'pr25',
    'record',
    2,
    '25',
    '25 marcas propias',
    '25 series récord: más kilos, o más repeticiones con ese peso, que en días anteriores.',
    (s) => s.prs,
    25,
  ),
  L_(
    'pr100',
    'record',
    3,
    '100',
    '100 marcas propias',
    '100 series récord: más kilos, o más repeticiones con ese peso, que en días anteriores.',
    (s) => s.prs,
    100,
  ),
  L_(
    'mejora1',
    'progresion',
    1,
    '1ª',
    'La primera mejora',
    'Supera en un ejercicio lo que habías hecho otro día.',
    (s) => Math.min(1, s.prs),
    1,
  ),
  L_(
    'grupos3',
    'progresion',
    2,
    '3 mús',
    'Evolución equilibrada',
    'Consigue récords en 3 grupos musculares distintos.',
    (s) => s.grupos,
    3,
  ),
  L_(
    'f10',
    'progresion',
    2,
    '+10 %',
    '+10 % más fuerte',
    'La media del máximo estimado de los ejercicios que repites sube un 10 %.',
    (s) => s.sube,
    10,
    ' %',
  ),
  L_(
    'f25',
    'progresion',
    3,
    '+25 %',
    '+25 % más fuerte',
    'La media del máximo estimado de los ejercicios que repites sube un 25 %.',
    (s) => s.sube,
    25,
    ' %',
  ),
  L_('e50', 'hito', 1, '50', 'Medio centenar', '50 días distintos con alguna serie apuntada.', (s) => s.entrenos, 50),
  L_('e100', 'hito', 2, '100', 'Cien días', '100 días distintos con alguna serie apuntada.', (s) => s.entrenos, 100),
  L_('meses3', 'hito', 3, '3 m', 'Mes a mes', 'Entrena en 3 meses distintos, aunque no sean seguidos.', (s) => s.meses, 3),
];
// ya no son objetivo; quien los consiguió los sigue viendo en «Anteriores»
const RETIRADOS = {
  peso: ['A la báscula', 'primer-ciclo'],
  madruga: ['Madrugador', 'constancia'],
  diarec: ['Día de récords', 'record'],
  cumplidor: ['Cumplidor', 'avance'],
  kg100: ['Tres cifras', 'avance'],
  kg200: ['Doscientos', 'avance'],
  f50: ['+50 % más fuerte', 'progresion'],
  doble: ['El doble', 'progresion'],
  todo: ['Todo sube', 'progresion'],
};
const insigniaDe = (l) => `marca/chapas/${l.id}.webp`;
const logrosHechos = () => LOGROS.filter((l) => (D.logros || {})[l.id]).length;
// días en los que terminaste un entreno con todas las series de la rutina de esa fecha
function diasCompletos() {
  const out = new Set();
  for (const ss of D.sesiones) {
    const e = (D.etapas || []).length && D.etapasV === 1 ? etapas()[etapaDe(ss.fecha)] : null;
    const rut = e ? e.rutina : D.rutina;
    if (!rut || rut.derivada) continue; // una rutina reconstruida del historial no dice qué tocaba
    const plan = (rut.dias || []).find((d) => d.id === ss.dia);
    if (!plan || !plan.ejercicios.length) continue;
    const rs = D.regs.filter((r) => r.fecha === ss.fecha && r.dia === ss.dia);
    if (plan.ejercicios.every((x) => rs.filter((r) => r.ej === x.id).reduce((a, r) => a + normales(r).length, 0) >= (+x.series || 1)))
      out.add(ss.fecha);
  }
  return out.size;
}
function statsLogros() {
  const fechas = fechasEntreno(),
    obj = D.rutina.objetivo || 4,
    porSem = new Map();
  for (const x of fechas) porSem.set(lunes(x), (porSem.get(lunes(x)) || 0) + 1);
  let racha = 0,
    mejorR = 0,
    prev = null,
    semanas = 0;
  for (const [l, n] of [...porSem].sort()) {
    const seguida = prev && dias_(prev, l) === 7;
    racha = n >= obj ? (seguida ? racha + 1 : 1) : 0;
    mejorR = Math.max(mejorR, racha);
    if (n >= obj) semanas++;
    prev = l;
  }
  // la racha que sigue viva: la semana en curso no la rompe hasta que acaba
  let viva = 0;
  for (let l = lunes(hoy()), k = 0; k < 600; k++, l = sumaDias(l, -7)) {
    if ((porSem.get(l) || 0) >= obj) viva++;
    else if (k) break;
  }
  let prs = 0;
  const prDia = new Map(),
    grupos = new Set(),
    planes = new Set();
  const propios = new Set(D.plantilla ? [] : etapas().flatMap((e) => (e.rutina?.dias || []).map((d) => d.id)));
  let plan = 0;
  for (const r of D.regs) {
    if (!hayEf(r)) continue;
    planes.add(r.dia);
    if (propios.has(r.dia)) plan = 1;
    const n = r.series.filter((x) => x.pr).length;
    if (!n) continue;
    prs += n;
    if (!prDia.has(r.fecha)) prDia.set(r.fecha, new Set());
    prDia.get(r.fecha).add(r.ej);
    const g = grupoDe(r.ej, r.nombre);
    if (g !== 'otro') grupos.add(g);
  }
  return {
    entrenos: fechas.length,
    semanas,
    racha: mejorR,
    viva,
    prs,
    prDia: Math.max(0, ...[...prDia.values()].map((s) => s.size)),
    grupos: grupos.size,
    planes: planes.size,
    plan,
    vuelta: fechas.some((x, i) => i && dias_(fechas[i - 1], x) > 7) ? 1 : 0,
    meses: new Set(fechas.map((x) => x.slice(0, 7))).size,
    completos: diasCompletos(),
    sube: analisis().sube || 0,
  };
}
const avanceLogro = (l, s) => {
  const v = l.id.startsWith('racha') && !(D.logros || {})[l.id] && !l.ok(s) ? s.viva : l.v(s),
    a = Math.max(0, Math.min(v, l.m));
  return { l, p: a / l.m, lleva: Math.floor(a), txt: `${Math.floor(a)}/${l.m}${l.u}` };
};
/* de los que faltan, primero los que tienes más cerca */
const cercaLogros = () => {
  const s = statsLogros();
  return LOGROS.filter((l) => !(D.logros || {})[l.id])
    .map((l) => avanceLogro(l, s))
    .filter((x) => x.p < 1)
    .sort((a, b) => b.p - a.p || a.l.m - b.l.m);
};
/* pone la fecha de verdad a los que salen del historial, repasándolo día a día */
function fecharLogros() {
  const faltan = LOGROS.filter((l) => D.logros[l.id] === '-');
  if (!faltan.length) return;
  const todo = D.regs,
    ses = D.sesiones;
  try {
    for (const fe of fechasEntrenoDe(todo)) {
      D.regs = todo.filter((r) => r.fecha <= fe);
      D.sesiones = ses.filter((x) => x.fecha <= fe);
      const s = statsLogros();
      for (const l of faltan) if (D.logros[l.id] === '-' && l.ok(s)) D.logros[l.id] = fe;
      if (faltan.every((l) => D.logros[l.id] !== '-')) break;
    }
  } finally {
    D.regs = todo;
    D.sesiones = ses;
  }
}
const fechasEntrenoDe = (regs) => [...new Set(regs.filter(hayEf).map((r) => r.fecha))].sort();
/* devuelve los logros nuevos; se enseñan grandes al terminar el entreno, nunca en medio */
function revisarLogros(silencio = false) {
  asegurarEtapas();
  D.logros = D.logros || {}; // cada entreno, contra la rutina de su fecha
  if (D.logrosV !== 2 && !silencio) revisarLogros(true); // catálogo nuevo: lo ya hecho entra con su fecha, sin celebrarlo hoy
  const s = statsLogros(),
    nuevos = LOGROS.filter((l) => !D.logros[l.id] && l.ok(s));
  nuevos.forEach((l) => (D.logros[l.id] = silencio ? '-' : hoy()));
  D.logrosV = 2;
  fecharLogros();
  guardar(); // '-' = conseguido, sin fecha conocida
  if (nuevos.length && !silencio) notificar('Logro conseguido: ' + nuevos[0].t, nuevos[0].d);
  return silencio ? [] : nuevos;
}
addEventListener('DOMContentLoaded', () => {
  if (D.logrosV !== 2) {
    revisarLogros(true);
    if (pestana === 'progreso' || pestana === 'mas') pintar();
  }
});

/* marca de luz: arco de 110° alrededor de la insignia; solo en el último récord y en un logro conseguido */
const ARCO =
  '<svg class="arco" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M41.5 1.7A49 49 0 0 1 98.3 58.5"/></svg>';
const medalla = (l, grande = false) =>
  `<span class="pg-medalla n${l.n ?? 1}${grande ? ' grande' : ''}"><img src="${insigniaDe(l)}" alt="">${grande && (D.logros || {})[l.id] ? ARCO : ''}<em>${l.cif}</em></span>`;
const fechaLogro = (h) =>
  h === '-' ? 'Fecha desconocida' : new Date(h + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
/* la que sale al terminar un entreno */
const cartaLogro = (l) => {
  const h = (D.logros || {})[l.id];
  return `<div class="lg ${h ? 'si' : 'no'}">${medalla(l, true)}<b>${esc(l.t)}</b><small>${h ? (h === '-' ? 'Conseguido' : fechaLarga(h)) : esc(l.d)}</small></div>`;
};
function vLogros() {
  const s = statsLogros(),
    tiene = D.logros || {},
    sig = cercaLogros()[0],
    viejos = Object.keys(RETIRADOS).filter((k) => tiene[k]);
  const teja = (l) => {
    const h = tiene[l.id],
      a = avanceLogro(l, s),
      txt = h ? `${l.m}/${l.m}${l.u}` : a.txt;
    return `<button class="pg-logro nicho ${h ? 'si' : 'no'}" data-logro="${l.id}" aria-label="${esc(l.t)}, ${h ? 'conseguido' : `llevas ${txt}`}">${medalla(l)}<b>${esc(l.t)}</b><span class="cifra">${txt}</span>${pgBarra(h ? 1 : a.p)}</button>`;
  };
  const fams = FAMILIAS.map(([k, t]) => {
    const l = LOGROS.filter((x) => x.fam === k && (logF === 'todos' || (logF === 'si') === !!tiene[x.id]));
    return l.length ? `<h2>${t}</h2><div class="pg-rejilla${l.length % 3 === 1 ? ' dos' : ''}">${l.map(teja).join('')}</div>` : '';
  }).join('');
  return `<p class="pg-cuenta">Colección · <b>${logrosHechos()} de ${LOGROS.length}</b></p>
  ${sig ? `<button class="pg-sig nicho" data-logro="${sig.l.id}">${medalla(sig.l, true)}<span class="c"><small>Siguiente logro</small><b>${esc(sig.l.t)}</b><span class="f">${textoFaltan(sig)}</span>${pgBarra(sig.p)}<span class="cifra">${sig.txt}</span></span></button>` : ''}
  <div class="pg-chips tres">${[
    ['todos', 'Todos'],
    ['si', 'Conseguidos'],
    ['no', 'En curso'],
  ]
    .map(([k, t]) => `<button class="chip ${logF === k ? 'on' : ''}" aria-pressed="${logF === k}" data-lf="${k}">${t}</button>`)
    .join('')}</div>
  ${fams || `<p class="texto pg-vacio">${logF === 'si' ? 'Todavía ninguno.' : 'Los tienes todos.'}</p>`}
  ${viejos.length && logF !== 'no' ? `<h2>Anteriores</h2><p class="pg-nota">Ya no cuentan para los ${LOGROS.length}, pero los conseguiste.</p><div class="lista">${viejos.map((k) => `<div class="item"><span class="pg-med nicho"><img src="marca/insignias/${RETIRADOS[k][1]}.webp" alt=""></span><div class="c"><b>${esc(RETIRADOS[k][0])}</b><small>${fechaLogro(tiene[k])}</small></div></div>`).join('')}</div>` : ''}`;
}
const textoFaltan = (a) => {
  const n = a.l.m - a.lleva;
  if (a.l.u === ' %') return `Te falta un ${n} %`;
  const id = a.l.id;
  const u = /^(e\d|primer)/.test(id)
    ? 'día'
    : /^(racha|semana)/.test(id)
      ? 'semana'
      : /^(pr)/.test(id)
        ? 'récord'
        : /^completo/.test(id)
          ? 'entreno'
          : id === 'meses3'
            ? 'mes'
            : '';
  return u
    ? `Te ${n === 1 ? 'falta' : 'faltan'} ${n} ${u === 'mes' && n > 1 ? 'meses' : u + (n > 1 ? 's' : '')}`
    : `Te ${n === 1 ? 'falta' : 'faltan'} ${n}`;
};
function hojaLogro(id) {
  const l = LOGROS.find((x) => x.id === id);
  if (!l) return;
  const h = (D.logros || {})[id],
    a = avanceLogro(l, statsLogros());
  abrirHoja(
    `<div class="pg-ficha nicho">${medalla(l, true)}<h1>${esc(l.t)}</h1><p>${FAMILIAS.find((x) => x[0] === l.fam)[1]}</p></div>
   <div class="card pg-regla"><small>Regla</small><p>${esc(l.d)}</p></div>
   <div class="card pg-regla">${h ? `<small>Conseguido</small><p>${fechaLogro(h)}</p>` : `<small>${textoFaltan(a)}</small>${pgBarra(a.p)}<p class="cifra">${a.txt}</p>`}</div>`,
    { volver: cerrarHoja },
  );
}
/* la puerta de entrada desde cualquier sitio (Perfil, etc.) */
function irLogros() {
  cerrarHoja();
  if (pestana === 'bicho') salirBicho();
  pestana = 'progreso';
  progTiempo = 'logros';
  logF = 'todos';
  pintar();
  window.scrollTo(0, 0);
}
