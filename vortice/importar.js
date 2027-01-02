'use strict';
// ================= IMPORTAR TU ENTRENAMIENTO (notas pegadas, Excel o texto) =================
// Todo se analiza aquí, en el móvil. Formatos que entiende:
//  · Notas por días: una fecha («7 sep», «Lunes, 31 de agosto: Pierna día 1»), el ejercicio y debajo «kg(reps)».
//    «kg(r1-r2)» = varias series · «+» o «;» = bajada de peso · «&» = superserie (si hay dos ejercicios seguidos)
//    «kg/(reps)» = kg por lado · «’» = parciales (no cuentan) · {…} [..] * = notas.
//  · Tabla por semanas (Excel): bloques «DÍA n: NOMBRE», cabecera «Semana 1, Semana 2…» y celdas «25kg por 8 por 6».
const IMP_MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };
const impNombre = (raw) => {
  let t = String(raw)
    .replace(/\{[^}]*\}\S*|\[[^\]]*\]|\([^)]*\)/g, ' ')
    .replace(/[*“”"!🏠✅]/g, '')
    .replace(/1\s*[’']\s*descanso/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s:/.-]+$/, '');
  if (!t) return null;
  t = t[0].toUpperCase() + t.slice(1).toLowerCase();
  return t.replace(/\bthust\b/, 'thrust');
};
// el «id» junta abreviaturas y erratas típicas para que el progreso no se parta en dos ejercicios
const IMP_SINONIMOS = [
  [/\bfem\b/g, 'femoral'],
  [/\bext\b/g, 'extension'],
  [/\belev\b|\belv\w*|\belevac\w*/g, 'elevaciones'],
  [/\bpe+c?k? (deck|fly)\b/g, 'pec deck'],
  [/\bfrance\W?s\b|\bfrances\b/g, 'frances'],
  [/\bgr?e?meli\w*|\bgemelos?\b/g, 'gemelos'],
  [/\blow row\b|\brow low\b|\bramo bajo\b|\btemo bajo\b|\bremo bajo low row\b/g, 'remo bajo'],
  [/\bmi+t?ar\b|\bmi+litar\b/g, 'militar'],
  [/\badductor\w*|\baductores\b/g, 'aductor'],
  [/\babductores\b/g, 'abductor'],
  [/\bmaquinv+a\b/g, 'maquina'],
  [/\b(agrr?|agarre)\b/g, 'agarre'],
  [/\bde\b|\bla\b|\bel\b|\ben\b|\bcon\b/g, ' '],
];
const impId = (n) => {
  let t = sinTilde(n).replace(/[^a-z0-9 ]+/g, ' ');
  for (const [re, v] of IMP_SINONIMOS) t = t.replace(re, v);
  return t.replace(/\s+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
};
function impSeriesTexto(linea) {
  // devuelve lista de segmentos (separados por &), cada uno con sus series
  let t = sinTilde(linea)
    .replace(/,/g, '.')
    .replace(/[“”"]/g, '')
    .replace(/\[[^\]]*\]|\{[^}]*\}/g, ' ');
  const pc = t.match(/^\s*\d+\s*º\s*:\s*\(?\s*(\d+)/);
  if (pc) return [[{ kg: 0, reps: +pc[1] }]];
  t = t
    .replace(/barra\s*z\s*\+\s*/g, '')
    .replace(/^\s*\+\/-\s*/, '')
    .replace(/^\s*\d+\s*(mancuernas)?\s*de\s+|^\s*\d+\s*d\s+/, '');
  return t.split('&').map((seg) => {
    const out = [];
    for (const parte of seg.split(/[+;:]/)) {
      const m = parte.match(/(\d+(?:\.\d+)?)\s*\**\s*\/?\s*\(([^)]*)/);
      if (!m) continue;
      const kg = +m[1],
        reps = m[2].replace(/\d+\s*[’']/g, '');
      for (const r of reps.split(/[-—]/)) {
        const d = r.match(/^\s*(\d+)/);
        if (d && +d[1] >= 1 && +d[1] <= 60) out.push({ kg, reps: +d[1] });
      }
    }
    return out;
  });
}
function impSeriesCelda(txt) {
  // «25kg por 8 por 6», «40kg por 9 35kg por 9», «Por 12 por 12», «30kg 14 por 12»
  if (txt == null) return [];
  let t = sinTilde(String(txt))
    .replace(/,/g, '.')
    .replace(/\([^)]*\)/g, ' ');
  if (!/\d/.test(t)) return [];
  t = t.replace(/^\s*(?:mejor tecnica\s*)?(\d+(?:\.\d+)?)\s+por/, '$1kg por');
  let cur = /^\s*por/.test(t) ? 0 : null;
  const out = [];
  for (const m of t.matchAll(/(\d+(?:\.\d+)?)\s*kg|(\d+(?:\.\d+)?)/g)) {
    if (m[1] != null) {
      cur = +m[1];
      continue;
    }
    const n = +m[2];
    if (cur == null) {
      cur = n;
      continue;
    }
    if (n !== Math.floor(n) || n < 1 || n > 40) break;
    out.push({ kg: cur, reps: n });
  }
  return out;
}
function impFecha(linea, ref) {
  const n = sinTilde(linea).trim();
  const m = n.match(
    /^(?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo),?\s+)?(\d{1,2})\s+(?:de\s+)?([a-z]{3,})\.?\s*(?:de\s+(\d{4}))?\s*[:,-]?\s*(.*)$/,
  );
  if (!m) return null;
  const mes = IMP_MESES[m[2].slice(0, 3)];
  if (!mes || +m[1] > 31) return null;
  let y = m[3] ? +m[3] : ref.getFullYear();
  if (!m[3] && mes > ref.getMonth() + 2) y--;
  const et = String(linea).includes(':') ? String(linea).slice(String(linea).indexOf(':') + 1) : m[4] || '';
  return { fecha: `${y}-${pad(mes)}-${pad(+m[1])}`, etiqueta: et.replace(/\(.*?\)/g, '').trim() };
}
function impDesdeNotas(texto) {
  const ref = new Date(),
    regs = [],
    raros = [];
  let fecha = null,
    etiqueta = '',
    pend = [],
    ultDato = false;
  for (const bruto of String(texto).split(/\r?\n/)) {
    const t = bruto.trim();
    if (!t) continue;
    const n = sinTilde(t);
    const fe = impFecha(t, ref);
    if (fe) {
      fecha = fe.fecha;
      etiqueta = fe.etiqueta;
      pend = [];
      ultDato = false;
      continue;
    }
    if (!fecha || /^(gym|abdm:?|superserie:?|\(.*\))$/.test(n)) continue;
    if (/\d\s*\**\s*\/?\s*\(/.test(t) || /^\s*\d+\s*º\s*:/.test(t)) {
      const segs = impSeriesTexto(t);
      if (!pend.length) {
        raros.push(t);
        continue;
      }
      const pares =
        segs.length === 2 && pend.length >= 2
          ? [
              [pend[pend.length - 2], segs[0]],
              [pend[pend.length - 1], segs[1]],
            ]
          : segs.map((sg) => [pend[pend.length - 1], sg]);
      for (const [ej, ss] of pares) {
        if (!ss.length) continue;
        const id = impId(ej);
        let r = regs.find((x) => x.fecha === fecha && x.ej === id);
        if (!r) {
          r = { fecha, etiqueta, ej: id, nombre: ej, series: [] };
          regs.push(r);
        }
        r.series.push(...ss);
      }
      ultDato = true;
      continue;
    }
    if (/[a-z]/.test(n)) {
      if (/\bx\s*\d+\s*$/.test(n) || /^x\s*\d+$/.test(n) || /(no se medir|planchas|segundos|\bseg\b)/.test(n)) {
        pend = [];
        ultDato = false;
        continue;
      }
      const nom = impNombre(t);
      if (!nom) continue;
      if (ultDato) pend = [nom];
      else pend.push(nom);
      ultDato = false;
      continue;
    }
    if (/\d/.test(t)) raros.push(t);
  }
  return { regs, raros };
}
function impDesdeTabla(filas, ultFecha) {
  // filas: array de arrays (Excel). Bloques «DÍA n: NOMBRE» + fila de «Semana N».
  const regs = [],
    raros = [],
    rutina = [];
  let ultSem = 0,
    bloques = [];
  for (let i = 0; i < filas.length; i++) {
    const c0 = filas[i]
      .map((v) => (v == null ? '' : String(v)))
      .join(' ')
      .trim();
    const m = sinTilde(c0).match(/^dia\s*(\d+)\s*[:.-]\s*(.+)$/);
    if (!m) continue;
    const cab = filas.slice(i + 1, i + 4).find((f) => f.some((v) => /^semana\s*\d+/i.test(String(v || ''))));
    if (!cab) continue;
    const semcol = new Map();
    cab.forEach((v, j) => {
      const s = String(v || '').match(/^semana\s*(\d+)/i);
      if (s) semcol.set(j, +s[1]);
    });
    const colNom = cab.findIndex((v) => /ejercicio/i.test(String(v || '')));
    const nc = colNom >= 0 ? colNom : 1;
    const ejs = [];
    let j = filas.indexOf(cab) + 1;
    for (; j < filas.length; j++) {
      const f = filas[j],
        nom = f[nc];
      if (f.some((v) => /^\s*d[ií]a\s*\d+/i.test(String(v || '')))) break;
      if (!nom || !/[a-zA-Z]/.test(String(nom)) || /ejercicio/i.test(String(nom))) {
        if (ejs.length && !f.some((v) => v)) break;
        continue;
      }
      const nombre = impNombre(nom);
      if (!nombre || /plancha/i.test(nombre)) continue;
      const id = impId(nombre);
      const rep = String(f[nc + 1] || '').trim(),
        ser = parseInt(f[nc + 2]) || 2;
      ejs.push({ id, nombre, series: Math.min(6, ser), reps: /^\d+(-\d+)?$/.test(rep) ? rep : '8-12', notas: '' });
      for (const [col, sem] of semcol) {
        const ss = impSeriesCelda(f[col]);
        if (!ss.length) continue;
        ultSem = Math.max(ultSem, sem);
        regs.push({ sem, off: Math.min(6, +m[1] - 1), dia: `D${m[1]}`, ej: id, nombre, series: ss });
      }
    }
    rutina.push({
      id: `D${m[1]}`,
      nombre: m[2]
        .trim()
        .toLowerCase()
        .replace(/^./, (x) => x.toUpperCase()),
      ejercicios: ejs,
    });
    bloques.push(m[1]);
    i = j - 1;
  }
  if (!regs.length) return null;
  const finLunes = new Date(lunes(ultFecha || hoy()) + 'T12:00');
  for (const r of regs) {
    const d = new Date(finLunes);
    d.setDate(d.getDate() - 7 * (ultSem - r.sem) + r.off);
    r.fecha = fechaDe(d);
    delete r.sem;
    delete r.off;
  }
  return { regs: regs.filter((r) => r.fecha <= hoy()), raros, rutina };
}
// a partir de los registros, monta la rutina (si no viene) y lo deja listo para la app
function impMontar(res) {
  let { regs, rutina } = res;
  if (!regs.length) return null;
  regs.sort((a, b) => a.fecha.localeCompare(b.fecha));
  const fechas = [...new Set(regs.map((r) => r.fecha))];
  if (!rutina) {
    // días: por etiqueta si la hay («Pierna día 1»); si no, agrupando entrenos que comparten ejercicios
    const grupos = [];
    for (const fe of fechas) {
      const rs = regs.filter((r) => r.fecha === fe),
        ids = new Set(rs.map((r) => r.ej)),
        et = sinTilde(rs[0].etiqueta || '')
          .replace(/[^a-z0-9 ]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      let g = et ? grupos.find((x) => x.et === et) : null;
      if (!g && !et)
        g = grupos
          .filter((x) => !x.et)
          .map((x) => ({ x, p: [...ids].filter((i) => x.ids.has(i)).length / Math.max(1, Math.min(ids.size, x.ids.size)) }))
          .filter((y) => y.p >= 0.5)
          .sort((a, b) => b.p - a.p)[0]?.x;
      if (!g) {
        g = { et: et || '', etOrig: rs[0].etiqueta || '', ids: new Set(), fechas: [] };
        grupos.push(g);
      }
      rs.forEach((r) => g.ids.add(r.ej));
      g.fechas.push(fe);
    }
    // los entrenos sueltos (grupos de un solo día) se juntan con el día al que más se parecen
    const fuertes = grupos.filter((g) => g.fechas.length >= 2),
      sueltos = grupos.filter((g) => g.fechas.length < 2);
    if (fuertes.length)
      for (const s of sueltos) {
        const best = fuertes.map((x) => ({ x, p: [...s.ids].filter((i) => x.ids.has(i)).length })).sort((a, b) => b.p - a.p)[0];
        if (best && best.p > 0) {
          best.x.fechas.push(...s.fechas);
          best.x.fechas.sort();
          s.fechas = [];
        }
      }
    const usados = new Set();
    rutina = grupos
      .filter((g) => g.fechas.length >= 2 || (g.fechas.length && !fuertes.length))
      .map((g, k) => {
        const ult = regs.filter((r) => r.fecha === g.fechas[g.fechas.length - 1]);
        const nomG = () => {
          const c = {};
          ult.forEach((r) => {
            const gg = grupoDe(r.ej, r.nombre);
            if (gg !== 'otro') c[gg] = (c[gg] || 0) + r.series.length;
          });
          const top = Object.entries(c)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([x]) => nombreGrupo(x).toLowerCase());
          return top.join(' y ').replace(/^./, (x) => x.toUpperCase());
        };
        let nombre = g.etOrig ? g.etOrig.replace(/^./, (x) => x.toUpperCase()) : nomG();
        let id = `D${k + 1}`;
        g.id = id;
        g.fechas.forEach((fe) => usados.add(fe));
        return {
          id,
          nombre,
          ejercicios: ult
            .filter((r) => g.etOrig || !/^(encogimiento|elevaciones de piernas)/i.test(r.nombre))
            .map((r) => {
              const rp = r.series.map((x) => x.reps);
              return {
                id: r.ej,
                nombre: r.nombre,
                series: Math.max(2, Math.min(5, r.series.length)),
                reps: Math.min(...rp) === Math.max(...rp) ? String(rp[0]) : `${Math.min(...rp)}-${Math.max(...rp)}`,
                notas: '',
              };
            }),
        };
      });
    for (const r of regs) {
      const g = grupos.find((x) => x.fechas.includes(r.fecha));
      r.dia = g && g.id ? g.id : 'Otro';
    }
  }
  // récords en orden
  const mej = {};
  for (const r of regs) {
    delete r.etiqueta;
    for (const s of r.series) {
      const v = s.kg > 0 ? e1rm(s.kg, s.reps) : s.reps * 0.001;
      if (mej[r.ej] > 0 && v > mej[r.ej] + 0.01) s.pr = true;
      mej[r.ej] = Math.max(mej[r.ej] || 0, v);
    }
  }
  const sesiones = fechas.map((fe) => {
    const rs = regs.filter((r) => r.fecha === fe);
    return {
      fecha: fe,
      dia: rs[0].dia,
      min: null,
      series: nSeries(rs),
      vol: 0,
      prs: [...new Set(rs.filter((r) => r.series.some((x) => x.pr)).map((r) => r.nombre))],
    };
  });
  const conDia = rutina.filter((d) => d.ejercicios.length);
  return { rutina: { orden: conDia.map((d) => d.id), objetivo: Math.min(6, Math.max(2, conDia.length)), dias: conDia }, regs, sesiones };
}
async function impLeerArchivo(file) {
  const nom = file.name.toLowerCase();
  if (/\.(xlsx|xls|ods)$/.test(nom)) {
    if (!window.XLSX)
      await new Promise((ok, mal) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        s.onload = ok;
        s.onerror = () => mal(new Error('Sin internet no se puede abrir Excel'));
        document.head.appendChild(s);
      });
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    return { hojas: wb.SheetNames.map((n) => XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '' })) };
  }
  if (/\.json$/.test(nom)) return { json: JSON.parse(await file.text()) };
  return { texto: await file.text() };
}
async function impAnalizar(texto, file, ultFecha) {
  let res = null;
  if (file) {
    const a = await impLeerArchivo(file);
    if (a.json) {
      const o = a.json;
      if (o.rutina && Array.isArray(o.regs)) return { rutina: o.rutina, regs: o.regs, sesiones: o.sesiones || [], raros: [], copia: true };
      throw new Error('Ese JSON no es una copia de la app');
    }
    if (a.hojas) {
      for (const h of a.hojas) {
        const r = impDesdeTabla(h, ultFecha);
        if (r && (!res || r.regs.length > res.regs.length)) res = r;
      }
      if (!res) texto = a.hojas.map((h) => h.map((f) => f.filter((v) => v !== '').join(' ')).join('\n')).join('\n');
    } else texto = a.texto;
  }
  if (!res) res = impDesdeNotas(texto || '');
  const m = impMontar(res);
  if (!m) return null;
  m.raros = res.raros || [];
  return m;
}
function hojaImportar() {
  abrirHoja(
    `<div class="eyebrow">Importar</div><h1 style="margin-bottom:6px">Tu entrenamiento</h1>
   <p class="texto" style="margin-bottom:12px">Pega tus notas del gym o sube tu Excel. Se analiza en el móvil y se ve el resultado antes de cargar nada. Ejemplo de notas:<br><span class="num" style="color:var(--tx)">7 sep<br>Press banca<br>60(10)<br>60(8-7)<br>50(12)+40(10)</span></p>
   <textarea id="impTxt" rows="7" placeholder="Pega aquí tus notas…" class="ent"></textarea>
   <div class="fila-btn" style="margin-top:8px"><button class="btn" id="impArch">Subir Excel o archivo</button><input type="file" id="impFile" accept=".xlsx,.xls,.ods,.csv,.txt,.json,text/plain" hidden></div>
   <p class="texto" id="impArchNom" style="margin-top:6px"></p>
   <div class="form" style="margin-top:8px;grid-template-columns:1fr"><div><label>Si tu archivo va por semanas y sin fechas: día del último entreno</label><input type="date" id="impFecha" value="${hoy()}"></div></div>
   <button class="btn pri" id="impGo" style="margin-top:12px">Analizar</button>
   <div id="impRes" style="margin-top:14px"></div>`,
    { volver: volverAjustes() },
  );
  let file = null;
  $('#impArch').onclick = () => $('#impFile').click();
  $('#impFile').onchange = (e) => {
    file = e.target.files[0] || null;
    $('#impArchNom').textContent = file ? `Archivo: ${file.name}` : '';
  };
  $('#impGo').onclick = async () => {
    const out = $('#impRes');
    out.innerHTML = '<p class="texto">Analizando…</p>';
    try {
      const m = await impAnalizar($('#impTxt').value, file, $('#impFecha').value || hoy());
      if (!m || !m.regs.length) {
        out.innerHTML =
          '<p class="texto">No hay entrenos reconocibles. Mira que cada día empiece por la fecha («7 sep») y que las series vayan como «kilos(reps)».</p>';
        return;
      }
      const fs = [...new Set(m.regs.map((r) => r.fecha))],
        nser = m.regs.reduce((a, r) => a + r.series.length, 0),
        nej = new Set(m.regs.map((r) => r.ej)).size;
      out.innerHTML = `<div class="card stack"><b>Encontrados: ${plur(fs.length, 'entreno')}</b><p class="texto">Del ${fCorta(fs[0])} al ${fCorta(fs[fs.length - 1])} · ${plur(nser, 'serie')} · ${plur(nej, 'ejercicio')}.</p>
        <p class="texto"><b>Tu rutina:</b><br>${m.rutina.dias.map((d) => `${esc(d.nombre)}: ${d.ejercicios.map((e) => esc(e.nombre)).join(', ')}`).join('<br>')}</p>
        ${m.raros.length ? `<p class="texto">Sin leer: ${m.raros.length} línea${m.raros.length > 1 ? 's' : ''}: <span class="num">${m.raros.slice(0, 4).map(esc).join(' · ')}</span></p>` : ''}
        <p class="texto">${D.regs.length ? 'Lo que ya tienes apuntado en otros días se queda; la rutina se cambia por esta.' : ''}</p>
        <button class="btn pri" id="impOk">Cargar mis entrenos</button></div>`;
      $('#impOk').onclick = () => {
        const regs = unirRegs(m.regs, D.regs);
        D = {
          ...nuevo(),
          ...D,
          rutina: m.rutina,
          regs,
          sesiones: unirSesiones(m.sesiones, D.sesiones, regs),
          hoyDia: null,
          etapas: [],
          etapasV: 0,
          rutinaDesde: null,
        };
        asegurarEtapas(true);
        revisarRango(true);
        if (D.etapas.length) toast(`Hay ${D.etapas.length + 1} rutinas distintas: las tienes en Rutina y en Progreso`);
        revisarLogros(true);
        D.rangoVisto = null;
        D.etapaVista = D.nivelFijo = 0;
        revisarEtapa(true);
        guardar();
        cerrarHoja();
        pestana = 'progreso';
        pintar();
        window.scrollTo(0, 0);
        presentarRango();
        revelaPendiente();
        toast(`Cargados: ${plur(fs.length, 'entreno')}`);
        setTimeout(() => window.bichoDecir && window.bichoDecir('Ya tengo todo tu historial. Mira cuánto has subido.', 6), 1500);
      };
    } catch (err) {
      out.innerHTML = `<p class="texto">${esc(err.message || 'No se ha podido leer')}</p>`;
    }
  };
}
