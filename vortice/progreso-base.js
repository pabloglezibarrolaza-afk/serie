'use strict';
// ================= PROGRESO =================
const sinTilde = (t) =>
  String(t)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const GRUPOS = [
  [
    'core',
    'Core',
    /\babs|abdominal|plancha|crunch|rueda|tronco|elevacion de piernas|elevaciones de piernas|encogimientos (desde|maquina|banco)|oblicuo/,
  ],
  [
    'pierna',
    'Pierna',
    /prensa|femoral|cuadriceps|sentadilla|gemel|aductor|abductor|adductor|abducc|culete|\bculo|peso muerto|zancada|hip|gluteo|patada (de )?gluteo|puente|bulgara|isquio/,
  ],
  ['triceps', 'Tríceps', /triceps|frances|fondos|codo|press cerrado|jalon cuerda|cuerda por encima/],
  ['biceps', 'Bíceps', /curl|biceps|antebrazo/],
  ['espalda', 'Espalda', /remo|ramo bajo|low row|row low|jalon|dominad|esquia|pull|espalda|trapecio|encogimiento/],
  ['hombro', 'Hombro', /militar|lateral|posterior|pajaros|rear delt|hombro|frontal/],
  ['pecho', 'Pecho', /pecho|inclinado|plano|peck|pec |aperturas|flexiones|banca|cruce|contractor|^press (con )?mancuernas/],
];
const MUS_ORDEN = ['pecho', 'espalda', 'hombro', 'biceps', 'triceps', 'pierna', 'core'];
const grupoDe = (id, nombre) => {
  const m = (D.musculos || {})[id];
  if (m) return m;
  const fk = (D.ficha || {})[id] && fichaDe(id, nombre);
  if (fk) return fk.g;
  const fi = fichaEj(nombre || '');
  if (fi && (fi.k === _norm(nombre) || fi.formas.some((x) => x.join(' ') === _fichas(nombre).join(' ')))) return fi.g;
  const n = sinTilde(nombre + ' ' + String(id).replace(/_/g, ' '));
  const g = GRUPOS.find((x) => x[2].test(n));
  return g ? g[0] : 'otro';
};
const nombreGrupo = (g) => (GRUPOS.find((x) => x[0] === g) || [0, 'Otros'])[1];
const pct = (v) => (v >= 0 ? '+' : '') + f(v, 0) + '\u00a0%';
const plano = (v) => Math.round(v) === 0; // si es 0 %, se dice «se mantiene»
const dias_ = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
// Para cada ejercicio: su 1RM estimado de cada día (sin series a peso corporal) y cuánto ha subido desde el primer día.
function analisis(rg = null) {
  const porEj = new Map(),
    cr = new Map(),
    usaRir = (id) => {
      if (!cr.has(id)) cr.set(id, conRir(D.regs.filter((r) => r.ej === id && hayEf(r) && enRango(r.fecha, rg))));
      return cr.get(id);
    };
  for (const r of D.regs) {
    if (!enRango(r.fecha, rg)) continue;
    const vs = deFuerza(r).filter((x) => x.kg > 0);
    if (!vs.length) continue;
    const con = usaRir(r.ej),
      v = Math.max(...vs.map((x) => e1s(x, con))),
      kg = Math.max(...vs.map((x) => x.kg));
    const e = porEj.get(r.ej) || { id: r.ej, nombre: r.nombre, dias: new Map() };
    e.nombre = nomEj(r.ej, r.nombre);
    const d = e.dias.get(r.fecha) || { v: 0, kg: 0 };
    e.dias.set(r.fecha, { v: Math.max(d.v, v), kg: Math.max(d.kg, kg) });
    porEj.set(r.ej, e);
  }
  const ejs = [];
  for (const e of porEj.values()) {
    const ds = [...e.dias].sort((a, b) => a[0].localeCompare(b[0])).map(([fecha, x]) => ({ fecha, ...x }));
    if (ds.length < 2 || dias_(ds[0].fecha, ds[ds.length - 1].fecha) < 6) continue;
    if (/lastre|anadid|kg extra/.test(sinTilde(e.nombre))) continue; // solo cuenta el peso añadido: el % saldría inflado
    const base = ds.length >= 4 ? Math.max(ds[0].v, ds[1].v) : ds[0].v,
      ahora = Math.max(...ds.slice(-2).map((x) => x.v));
    ejs.push({
      id: e.id,
      nombre: e.nombre,
      grupo: grupoDe(e.id, e.nombre),
      ds,
      base,
      ahora,
      sube: (ahora / base - 1) * 100,
      kg0: ds[0].kg,
      kgMax: Math.max(...ds.map((x) => x.kg)),
      desde: ds[0].fecha,
    });
  }
  // índice semanal: media de (1RM de esa semana / 1RM del primer día) de los ejercicios ya empezados
  const todas = ejs.flatMap((e) => e.ds.map((x) => x.fecha)).sort(),
    finA = rg && rg.b < '9999' && todas.length ? todas[todas.length - 1] : hoy();
  const semanas = [];
  if (todas.length) {
    let l = lunes(todas[0]);
    const fin = lunes(todas[todas.length - 1]);
    /* la curva acaba en el último entreno: no se dibujan semanas sin datos */ while (l <= fin) {
      semanas.push(l);
      const d = new Date(l + 'T12:00');
      d.setDate(d.getDate() + 7);
      l = fechaDe(d);
    }
  }
  const indice = (lista) =>
    semanas
      .map((l) => {
        const d = new Date(l + 'T12:00');
        d.setDate(d.getDate() + 6);
        const finS = fechaDe(d);
        const vals = [];
        for (const e of lista) {
          const hasta = e.ds.filter((x) => x.fecha <= finS);
          if (!hasta.length) continue;
          vals.push(Math.max(...hasta.slice(-2).map((x) => x.v)) / e.base - 1);
        }
        return vals.length
          ? {
              x: `${new Date(l + 'T12:00').getDate()}/${new Date(l + 'T12:00').getMonth() + 1}`,
              y: (100 * vals.reduce((a, b) => a + b, 0)) / vals.length,
            }
          : null;
      })
      .filter(Boolean);
  const grupos = GRUPOS.map(([g]) => {
    const l = ejs.filter((e) => e.grupo === g);
    if (!l.length) return null;
    const serie = indice(l),
      sube = l.reduce((a, e) => a + e.sube, 0) / l.length;
    const desde = l.map((e) => e.desde).sort()[0],
      meses = Math.max(0.5, dias_(desde, finA) / 30.4);
    return { g, nombre: nombreGrupo(g), ejs: l.sort((a, b) => b.sube - a.sube), serie, sube, mes: sube / meses };
  })
    .filter(Boolean)
    .sort((a, b) => b.sube - a.sube);
  const general = indice(ejs),
    desde = todas[0],
    meses = desde ? Math.max(0.5, dias_(desde, finA) / 30.4) : 1,
    sube = general.length ? general[general.length - 1].y : 0;
  return { ejs, grupos, general, sube, mes: sube / meses, desde };
}
/* Progreso (pestañas, calendario, semanas) está en progreso.js */
function hojaEjercicio(id, nombre, volver = null) {
  const rk = nivelFuerza().sin ? null : rangoEj(id);
  const rs = regsDe(id),
    todas = D.regs.filter((r) => r.ej === id && r.series.length);
  const m = { e1: rs.length ? Math.max(0, ...rs.flatMap(deFuerza).map((s) => e1s(s))) : 0 };
  const sr = serieE1(id);
  const maxKg = rs.length ? Math.max(...rs.flatMap((r) => r.series.map((s) => s.kg))) : 0;
  const pct = [100, 95, 90, 85, 80, 75, 70];
  abrirHoja(
    `<div class="eyebrow">${nombreGrupo(grupoDe(id, nombre))}, ${EQUIPO[equipoDe(id, nombre)].toLowerCase()}</div><h1 style="margin-bottom:14px">${esc(nombre)}</h1>${rk ? `<div class="card" style="margin-bottom:12px"><b style="color:${RANGOS[rk.i].ac};font-size:20px">${RANGOS[rk.i].n}</b>${reglaRango(rk)}<p class="texto">Tu nivel en este ejercicio. ${frasePct(rk)}${rk.falta ? ` Para ${RANGOS[rk.i + 1].n}, ${rk.falta}.` : ''}</p></div>` : ''}
   ${
     rs.length
       ? `<div class="kpis"><div class="card kpi"><div class="v">${f(m.e1, 0)}<small> kg</small></div><div class="l">Máximo estimado</div></div><div class="card kpi"><div class="v">${f(maxKg)}<small> kg</small></div><div class="l">Más peso</div></div><div class="card kpi"><div class="v">${new Set(rs.map((r) => r.fecha)).size}</div><div class="l">Sesiones</div></div></div>
   <h2>Máximo estimado, sesión a sesión</h2><div class="card">${sr.length >= 2 ? linea(sr) : `<p class="texto">Con dos sesiones ya sale la gráfica.</p>`}</div>
   <h2>Tu tabla de cargas</h2><div class="card"><table class="tabla">${pct.map((p) => `<tr><td>${p} %${p === 100 ? ' · 1 rep' : ''}</td><td>${f(Math.round((m.e1 * p) / 100 / 1.25) * 1.25)} kg</td></tr>`).join('')}</table></div>`
       : ''
   }
   ${
     todas.length
       ? `<h2>Sesiones</h2><div class="lista">${[...todas]
           .reverse()
           .slice(0, 30)
           .map(
             (r) =>
               `<div class="item"><div class="c"><b>${fCorta(r.fecha)}</b><small class="num">${r.series.map(serieHTML).join('  ')}</small></div><div class="d">${hayEf(r) ? f(Math.max(...deFuerza(r).map((s) => e1s(s))), 0) : '–'}<small>máx. est.</small></div><button class="x" data-qses="${r.fecha}" aria-label="Quitar la sesión del ${fCorta(r.fecha)}">${IC.x}</button></div>`,
           )
           .join(
             '',
           )}</div><p class="texto" style="margin:10px 4px 0;font-size:14px">¿Una sesión no vale (otra máquina, otra polea)? Quítala con la × y deja de contar.</p>`
       : `<p class="texto">Todavía no has apuntado este ejercicio.</p>`
   }`,
    { volver },
  );
  document.querySelectorAll('[data-qses]').forEach(
    (b) =>
      (b.onclick = async () => {
        if (
          !(await pregunta(
            `¿Quitar la sesión del ${fCorta(b.dataset.qses)}?`,
            `${nombre} dejará de contar ese día en tu progreso y tus récords.`,
            'Quitar',
          ))
        )
          return;
        D.regs = D.regs.filter((r) => !(r.ej === id && r.fecha === b.dataset.qses));
        recalcularRecords();
        guardar();
        pintar();
        hojaEjercicio(id, nombre, volver);
      }),
  );
}
function hojaSesion(fecha, volver = null) {
  const rs = D.regs.filter((r) => r.fecha === fecha && r.series.length);
  const s = D.sesiones.find((x) => x.fecha === fecha),
    did = s?.dia || rs[0]?.dia;
  abrirHoja(
    `<div class="eyebrow">${esc(new Date(fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }))}</div><h1 style="margin-bottom:4px">${esc(nombreDia(did, fecha))}</h1>
   <p class="texto" style="margin-bottom:14px">${plur(rs.filter(hayEf).length, 'ejercicio')} · ${plur(nSeries(rs), 'serie')}${rs.some((r) => r.series.some((x) => x.pr)) ? ' · con récord' : ''}</p>
   <div class="lista">${rs
     .map((r) => {
       const vs = efectivas(r).filter((x) => x.kg > 0);
       return `<button class="item" data-ejd="${esc(r.ej)}" data-nom="${esc(nomEj(r.ej, r.nombre))}"><div class="c"><b>${esc(nomEj(r.ej, r.nombre))}</b><small class="num">${r.series.map(serieHTML).join('  ')}</small></div>${vs.length ? `<div class="d">${f(Math.max(...(deFuerza(r).filter((x) => x.kg > 0).length ? deFuerza(r).filter((x) => x.kg > 0) : vs).map((x) => e1s(x))), 0)}<small>máx. est.</small></div>` : ''}</button>`;
     })
     .join('')}</div>
   <div class="stack" style="margin-top:16px"><button class="btn hueco" id="editarSes">Editar</button><button class="btn peligro" id="borrarSes">Borrar este entreno</button></div>`,
    { volver },
  );
  $('#editarSes').onclick = () => editarEntreno(fecha, () => hojaSesion(fecha, volver), volver);
  document
    .querySelectorAll('#hoja [data-ejd]')
    .forEach((b) => (b.onclick = () => hojaEjercicio(b.dataset.ejd, b.dataset.nom, () => hojaSesion(fecha, volver))));
  $('#borrarSes').onclick = async () => {
    if (!(await pregunta('¿Borrar este entreno?', 'Se borran también sus series.', 'Borrar'))) return;
    D.regs = D.regs.filter((r) => r.fecha !== fecha);
    D.sesiones = D.sesiones.filter((x) => x.fecha !== fecha);
    guardar();
    cerrarHoja();
    pintar();
  };
}
