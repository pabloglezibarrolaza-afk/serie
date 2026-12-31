/* ================= CORREGIR Y AÑADIR ENTRENOS PASADOS · EXPORTAR A EXCEL ================= */
'use strict';
let ED = null; // el borrador: hasta «Guardar» no se toca nada

/* los días de la rutina que llevabas en esa fecha */
function diasEn(fecha) {
  const e = D.etapasV === 1 && (D.etapas || []).length ? etapas()[etapaDe(fecha)] : null;
  return e && !e.actual && e.rutina?.dias?.length ? e.rutina.dias : dias();
}
const filaEd = (s) => (s ? { kg: f(s.kg), reps: String(s.reps), tipo: s.tipo, s } : { kg: '', reps: '' });
/* lo que hiciste la vez anterior a esa fecha, de guía en gris */
const antesDe = (ej, fecha) =>
  regsDe(ej)
    .filter((r) => r.fecha < fecha)
    .at(-1)?.series || [];

function hojaNuevoEntreno() {
  if (!dias().length) {
    toast('Primero monta tu rutina');
    return;
  }
  const ayer = new Date(hoy() + 'T12:00');
  ayer.setDate(ayer.getDate() - 1);
  abrirHoja(`<h1>Añadir entreno</h1><div class="ed-f"><label class="lab" for="neF">Fecha</label><input class="ent" type="date" id="neF" max="${hoy()}" value="${fechaDe(ayer)}"></div>
    <div class="hv-opc" id="neD"></div>`);
  const pintaDias = () => {
    const fe = $('#neF').value || hoy();
    $('#neD').innerHTML = diasEn(fe)
      .map(
        (d) =>
          `<button data-ne="${esc(d.id)}"><span class="c"><b>${esc(d.nombre)}</b><small>${plur(d.ejercicios.length, 'ejercicio')}</small></span>${IC.sigue}</button>`,
      )
      .join('');
    $('#neD')
      .querySelectorAll('[data-ne]')
      .forEach((b) => (b.onclick = () => elige(b.dataset.ne)));
  };
  const elige = async (id) => {
    const fe = $('#neF').value;
    if (!fe || fe > hoy()) {
      toast(fe ? 'La fecha no puede ser futura' : 'Pon la fecha');
      return;
    }
    if (D.regs.some((r) => r.fecha === fe && r.dia === id && r.series.length)) {
      if (await pregunta('Ya hay un entreno ese día', `${nombreDia(id, fe)}, ${fCorta(fe)}.`, 'Editarlo'))
        editarEntreno(fe, hojaNuevoEntreno);
      return;
    }
    const d = diasEn(fe).find((x) => x.id === id);
    if (!d) return;
    abrirEditor({
      nuevo: true,
      fecha: fe,
      orig: new Set(),
      volver: hojaNuevoEntreno,
      otros: [],
      items: d.ejercicios.map((e) => ({
        dia: d.id,
        ej: e.id,
        nombre: e.nombre,
        filas: Array.from({ length: Math.max(1, +e.series || 1) }, () => filaEd()),
      })),
    });
  };
  $('#neF').onchange = pintaDias;
  pintaDias();
}
function editarEntreno(fecha, volver = null, volverDetalle = null) {
  const rs = D.regs.filter((r) => r.fecha === fecha && r.series.length);
  if (!rs.length) return;
  const items = rs.map((r) => ({ reg: r, dia: r.dia, ej: r.ej, nombre: nomEj(r.ej, r.nombre), filas: r.series.map(filaEd) }));
  // lo que tocaba ese día y no se apuntó, por si se olvidó
  const otros = [...new Set(rs.map((r) => r.dia))].flatMap((id) =>
    (diasEn(fecha).find((x) => x.id === id)?.ejercicios || [])
      .filter((e) => !rs.some((r) => r.dia === id && r.ej === e.id))
      .map((e) => ({ dia: id, ej: e.id, nombre: e.nombre, series: +e.series || 1 })),
  );
  abrirEditor({ nuevo: false, fecha, fechaOrig: fecha, orig: new Set(rs), volver, volverDetalle, items, otros });
}
const fotoED = () => JSON.stringify([ED.fecha, ED.items.map((it) => [it.ej, it.filas.map((x) => [x.kg, x.reps, x.tipo || ''])])]);
function abrirEditor(estado) {
  ED = estado;
  ED.foto = fotoED();
  const dd = [...new Set(ED.items.map((it) => it.dia))].map((id) => nombreDia(id, ED.fecha)).join(' · ');
  abrirHoja(
    `<h1>${ED.nuevo ? 'Añadir entreno' : 'Editar entreno'}</h1><p class="texto sangria">${esc(dd)}</p>
    <div class="ed-f"><label class="lab" for="edF">Fecha</label><input class="ent" type="date" id="edF" max="${hoy()}" value="${ED.fecha}"></div>
    <div id="edCuerpo"></div>
    <div class="ed-pie"><button class="btn hueco" id="edNo">Descartar</button><button class="btn pri" id="edSi">Guardar</button></div>`,
    { alta: true, volver: () => salirEditor(ED.volver) },
  );
  $('#hoja [data-cerrar]').onclick = () => salirEditor();
  H.guarda = () => salirEditor();
  $('#edF').onchange = () => {
    ED.fecha = $('#edF').value;
  };
  $('#edNo').onclick = () => salirEditor(ED.volver);
  $('#edSi').onclick = guardarEditor;
  pintaEditor();
}
async function salirEditor(destino) {
  if (fotoED() !== ED.foto && !(await pregunta('¿Descartar los cambios?', '', 'Descartar', 'Seguir editando'))) return;
  H.guarda = null;
  ED = null;
  if (destino) destino();
  else cerrarHoja();
}
function pintaEditor() {
  const varios = new Set(ED.items.map((it) => it.dia)).size > 1;
  $('#edCuerpo').innerHTML =
    ED.items
      .map((it, k) => {
        const antes = antesDe(it.ej, ED.fecha);
        let n = 0;
        return `<div class="card ed" data-k="${k}"><h3>${esc(it.nombre)}</h3>${varios ? `<small>${esc(nombreDia(it.dia, ED.fecha))}</small>` : ''}${it.filas
          .map((x, j) => {
            const drop = x.s?.drop,
              num = drop ? '↓' : x.tipo === 'c' ? 'C' : (++n, x.tipo === 'f' ? 'F' : n),
              g = antes[Math.min(j, antes.length - 1)];
            return `<div class="fila ${x.tipo === 'c' ? 'cal' : ''}" data-j="${j}" ${x.tipo ? `data-t="${x.tipo}"` : ''}>${drop ? '<span class="n">↓</span>' : `<button class="n" data-tipo aria-label="Serie ${j + 1}: cambiar tipo">${num}</button>`}
        <div class="campo"><input inputmode="decimal" autocomplete="off" data-c="kg" aria-label="Kilos, serie ${j + 1} de ${esc(it.nombre)}" value="${esc(x.kg)}" placeholder="${g ? f(g.kg) : '–'}"><span>kg</span></div>
        <div class="campo"><input inputmode="numeric" autocomplete="off" data-c="reps" aria-label="Repeticiones, serie ${j + 1} de ${esc(it.nombre)}" value="${esc(x.reps)}" placeholder="${g ? g.reps : '–'}"><span>reps</span></div>
        <button class="qit" data-quita aria-label="Quitar serie ${j + 1} de ${esc(it.nombre)}">${IC.x}</button></div>`;
          })
          .join('')}
      <button class="ed-mas" data-otra>+ Serie</button></div>`;
      })
      .join('') +
    (ED.otros.length
      ? `<div class="chips f ed-otros">${ED.otros.map((o, i) => `<button class="chip" data-suma="${i}">+ ${esc(o.nombre)}</button>`).join('')}</div>`
      : '');
  const c = $('#edCuerpo');
  c.querySelectorAll('.ed').forEach((card) => {
    const it = ED.items[+card.dataset.k];
    card.querySelector('[data-otra]').onclick = () => {
      const u = it.filas.at(-1);
      it.filas.push(u ? { kg: u.kg, reps: u.reps } : filaEd());
      pintaEditor();
    };
    card.querySelectorAll('.fila').forEach((fila) => {
      const x = it.filas[+fila.dataset.j];
      fila.querySelectorAll('input').forEach((inp) => {
        inp.oninput = () => {
          x[inp.dataset.c] = inp.value;
          inp.removeAttribute('aria-invalid');
        };
        inp.onfocus = () => setTimeout(() => inp.select(), 0);
      });
      fila.querySelector('[data-quita]').onclick = () => {
        it.filas.splice(+fila.dataset.j, 1);
        pintaEditor();
      };
      const n = fila.querySelector('[data-tipo]');
      if (n)
        n.onclick = () =>
          menuTipo(fila, x.tipo || 'n', OPS_TIPO, (t) => {
            if (t === 'n') delete x.tipo;
            else x.tipo = t;
            pintaEditor();
          });
    });
  });
  c.querySelectorAll('[data-suma]').forEach(
    (b) =>
      (b.onclick = () => {
        const [o] = ED.otros.splice(+b.dataset.suma, 1);
        ED.items.push({ dia: o.dia, ej: o.ej, nombre: o.nombre, filas: Array.from({ length: o.series }, () => filaEd()) });
        pintaEditor();
      }),
  );
}
/* las series escritas, o null si algo no vale (y lo señala) */
function leeEditor() {
  const out = [];
  for (let k = 0; k < ED.items.length; k++) {
    const it = ED.items[k],
      series = [];
    for (let j = 0; j < it.filas.length; j++) {
      const x = it.filas[j],
        kg = String(x.kg).trim(),
        reps = String(x.reps).trim();
      if (!kg && !reps) continue;
      const mal = !/^\d+([.,]\d+)?$/.test(kg) ? 'kg' : !(/^\d+$/.test(reps) && +reps >= 1) ? 'reps' : '';
      if (mal) {
        const i = $(`#edCuerpo .ed[data-k="${k}"] .fila[data-j="${j}"] input[data-c="${mal}"]`);
        i.setAttribute('aria-invalid', 'true');
        i.focus();
        toast(mal === 'kg' ? 'Pon los kilos (0 si es sin peso)' : 'Repeticiones: un número entero, de 1 en adelante');
        return null;
      }
      const s = { ...(x.s || {}), kg: num(kg), reps: +reps };
      if (x.tipo) s.tipo = x.tipo;
      else delete s.tipo;
      if (s.tipo) delete s.rir;
      if (x.s && (x.s.kg !== s.kg || x.s.reps !== s.reps || x.s.tipo !== s.tipo)) delete s.sup;
      series.push(s);
    }
    if (series.length) out.push({ ...(it.reg || {}), dia: it.dia, ej: it.ej, nombre: it.reg ? it.reg.nombre : it.nombre, series });
  }
  return out;
}
async function guardarEditor() {
  const fe = $('#edF').value;
  if (!fe || fe > hoy()) {
    toast(fe ? 'La fecha no puede ser futura' : 'Pon la fecha');
    return;
  }
  ED.fecha = fe;
  const regs = leeEditor();
  if (!regs) return;
  if (!regs.length) {
    if (ED.nuevo) {
      toast('Apunta al menos una serie');
      return;
    }
    if (!(await pregunta('¿Borrar este entreno?', 'No queda ninguna serie.', 'Borrar'))) return;
  }
  const diasN = new Set(regs.map((r) => r.dia));
  // nunca dos veces el mismo día en la misma fecha
  if (fe !== ED.fechaOrig && D.regs.some((r) => !ED.orig.has(r) && r.fecha === fe && diasN.has(r.dia) && r.series.length)) {
    if (await pregunta('Ya hay un entreno ese día', 'Lo de ahora no se guarda.', 'Editar ese')) editarEntreno(fe);
    return;
  }
  const { fechaOrig, orig, nuevo: esNuevo, volverDetalle } = ED;
  asegurarEtapas();
  const antes = statsLogros(),
    diasO = new Set([...orig].map((r) => r.dia)),
    viejas = D.sesiones.filter((s) => s.fecha === fechaOrig && diasO.has(s.dia));
  D.regs = D.regs.filter((r) => !orig.has(r));
  D.regs.push(...regs.map((r) => ({ ...r, fecha: fe })));
  D.regs.sort((a, b) => a.fecha.localeCompare(b.fecha));
  D.sesiones = D.sesiones.filter((s) => !viejas.includes(s));
  for (const dia of diasN) {
    const rs = D.regs.filter((r) => r.fecha === fe && r.dia === dia && hayEf(r));
    if (!rs.length) continue;
    const vieja = viejas.find((s) => s.dia === dia) || D.sesiones.find((s) => s.fecha === fe && s.dia === dia);
    if (!vieja && fe === hoy() && (activaHoy() || !esNuevo)) continue; // lo de hoy sin guardar se sigue guardando desde Hoy
    const n = nSeries(rs),
      plan = (diasEn(fe).find((d) => d.id === dia)?.ejercicios || []).reduce((a, e) => a + (+e.series || 0), 0);
    const ses = {
      min: null,
      hora: null,
      logros: [],
      etapa: null,
      rango: null,
      ...(vieja || {}),
      fecha: fe,
      dia,
      series: n,
      vol: Math.round(volumen(rs)),
      prs: [],
      hechas: n,
      prev: Math.max(n, vieja?.prev ?? plan),
    };
    delete ses.pts;
    D.sesiones = D.sesiones.filter((s) => !(s.fecha === fe && s.dia === dia));
    D.sesiones.push(ses);
  }
  D.sesiones.sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (fe === hoy() || fechaOrig === hoy()) {
    for (const id of new Set([...regs, ...orig].map((r) => r.ej))) {
      delete borr[id];
      delete pendDrop[id];
      delete pendCal[id];
    }
    H.rir = null;
    if (D.borr) borrGuarda();
  }
  recalcularRecords();
  // un logro que solo se cumplía por lo que has corregido, se va; los nuevos entran con su fecha
  const des = statsLogros();
  for (const l of LOGROS) if ((D.logros || {})[l.id] && l.ok(antes) && !l.ok(des)) delete D.logros[l.id];
  revisarLogros(true);
  for (const s of D.sesiones) if (s.logros) s.logros = s.logros.filter((id) => D.logros[id]);
  revisarEtapa(true);
  revisarRango(true);
  guardar();
  H.guarda = null;
  ED = null;
  cerrarHoja();
  const y = scrollY;
  pintar();
  scrollTo(0, y);
  if (D.regs.some((r) => r.fecha === fe && r.series.length)) hojaSesion(fe, volverDetalle);
  toast('Guardado');
}

/* ---------- Excel (CSV): una fila por serie ---------- */
function textoCSV() {
  const celda = (v) => {
    let t = String(v ?? '');
    if (/^[=+\-@]/.test(t)) t = "'" + t;
    return /[;"\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const filas = [['Fecha', 'Día', 'Ejercicio', 'Serie', 'Tipo', 'Kg', 'Reps', 'RIR', 'Récord']];
  for (const r of [...D.regs].sort((a, b) => a.fecha.localeCompare(b.fecha)))
    r.series.forEach((s, i) =>
      filas.push([
        r.fecha.split('-').reverse().join('/'),
        nombreDia(r.dia, r.fecha),
        nomEj(r.ej, r.nombre),
        i + 1,
        s.tipo === 'c' ? 'Calentamiento' : s.tipo === 'f' ? 'Al fallo' : s.drop ? 'Bajada' : 'Normal',
        String(s.kg).replace('.', ','),
        s.reps,
        s.tipo === 'f' ? 0 : (s.rir ?? ''),
        s.pr ? 'Sí' : '',
      ]),
    );
  return '\ufeff' + filas.map((x) => x.map(celda).join(';')).join('\r\n') + '\r\n';
}
async function exportarCSV() {
  if (!D.regs.length) {
    toast('Todavía no hay entrenos');
    return;
  }
  const txt = textoCSV(),
    nom = `ayron-${hoy()}.csv`;
  try {
    const fl = new File([txt], nom, { type: 'text/csv' });
    if (navigator.canShare && navigator.canShare({ files: [fl] })) {
      await navigator.share({ files: [fl], title: 'Mis entrenos' });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
  a.download = nom;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
