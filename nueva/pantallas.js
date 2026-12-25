/* ================= PANTALLAS: Hoy, Rutina, Perfil y elegir ejercicio ================= */
'use strict';
const IC = {
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', atras: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  mas: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', lupa: '<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>', sigue: '<svg class="i" style="color:var(--mu2)" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
};
let anilloAntes = 0;
const anillo = (p, cu = '') => `<div class="anillo"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="100"/><circle cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - anilloAntes}" data-p="${p}" ${p <= 0 && anilloAntes <= 0 ? 'style="visibility:hidden"' : ''}/></svg><div class="orbe"></div><div class="cu">${cu}</div></div>`;
const moverAnillo = () => { const c = $('#app .anillo [data-p]'); if (!c) return; const p = +c.dataset.p; requestAnimationFrame(() => requestAnimationFrame(() => { c.style.strokeDashoffset = 100 - p; })); anilloAntes = p; };
const botonOrbe = (p, cu) => `<button class="orbe-btn ${(D.chatNoLeido || 0) > 0 ? 'aviso' : ''}" data-chat aria-label="Hablar con ${esc(nombreBicho())}">${anillo(p, cu)}</button>`;

/* ================= BIENVENIDA (app sin rutina) ================= */
const cajaEnlace = () => `<div class="card stack"><p class="texto">Copia el enlace que te han pasado y toca aquí: carga las marcas, el progreso y la rutina.</p><button class="btn pri" id="codPegar">Pegar enlace y cargar</button>
  <div style="display:flex;gap:8px"><input class="ent" id="codIn2" placeholder="o pégalo a mano" autocomplete="off" autocapitalize="off"><button class="btn peq" id="codOk2">Cargar</button></div></div>`;
function vBienvenida() {
  const con = D.regs.length > 0;
  return `<header class="hoy">${botonOrbe(0)}<h1>${con ? 'Monta tu rutina' : 'Vamos a empezar'}</h1><p class="sub">${con ? 'Está vacía. Tus entrenos de antes siguen guardados.' : 'Apuntas kilos y reps, y la app te dice qué levantar hoy y cuánto subes.'}</p></header>
  <h2>Elige una de ejemplo</h2>
  <div class="lista">${PLANTILLAS.map((t) => `<button class="item" data-plant="${t.id}"><div class="c"><b>${esc(t.nombre)}</b><small>${esc(t.sub)}</small></div>${IC.sigue}</button>`).join('')}</div>
  <div class="stack" style="margin-top:14px"><button class="btn" id="bienMontar">Montarla yo desde cero</button>
  ${con ? '' : `<button class="btn" id="bienImp">Ya apunto en notas o Excel</button>`}</div>
  ${con ? '' : `<h2>¿Te han pasado un enlace?</h2>${cajaEnlace()}`}`;
}

/* ================= HOY ================= */
const hechasDe = (e) => (regHoy(e.id)?.series || []).length;
const estaHecho = (e) => hechasDe(e) >= seriesHoy(e);
function vEntreno() {
  if (!dias().length) return vBienvenida();
  const id = diaDeHoy(), dia = diaPorId(id), h = hoy(), salt = D.saltados[h] || [], es = ejsHoy(dia), des = hoyDescanso();
  const fecha = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const hechas = es.reduce((a, e) => a + hechasDe(e), 0), tot = es.filter((x) => !salt.includes(x.id)).reduce((a, x) => a + seriesHoy(x), 0), p = tot ? Math.min(100, 100 * hechas / tot) : 0;
  const cerrada = [...D.sesiones].reverse().find((x) => x.fecha === h), ses = D.activa && D.activa.fecha === h ? D.activa : null, pend = resumenPendiente();
  const chips = `<div class="dias" data-k="${esc(dias().map((d) => d.id + d.nombre).join('|'))}">${dias().map((d) => `<button class="chip ${!des && d.id === id ? 'on' : ''}" data-dia="${esc(d.id)}">${esc(d.nombre)}</button>`).join('')}</div>`;
  const resu = pend && !ses ? `<button class="res-card" data-res="${pend}"><div class="c"><b>${pend.length === 4 ? `Tu ${pend}, en puntos` : `Tu ${nomPeriodo(pend)} en un minuto`}</b><small>Tu resumen ya está listo</small></div>${IC.sigue.replace('color:var(--mu2)', '')}</button>` : '';
  if (des) { const px = proximoDiaSemana(1), pd = px && diaPorId(px.dia);
    return `<header class="hoy">${botonOrbe(0)}<div class="eyebrow">${esc(fecha)}</div><h1>Hoy descansas</h1><p class="sub">${pd ? `${px.k === 1 ? 'Mañana' : 'El ' + NOM_SEM[px.w]} toca ${esc(pd.nombre.toLowerCase())}.` : 'Descansar también es entrenar.'}</p></header>${resu}
    <p class="texto" style="text-align:center;margin-bottom:12px">¿Vas a entrenar igual? Elige un día:</p>${chips}${D.regs.length ? '' : tarjetaCargar()}`; }
  let html = ses || hechas
    ? `<header class="hoy mini">${botonOrbe(p, `${Math.round(p)}%`)}<div class="c"><h1>${esc(dia.nombre)}</h1><div class="sub"><span id="crono">${ses ? '0:00' : ''}</span>${ses ? ' · ' : ''}${hechas} de ${tot} series</div></div></header>`
    : `<header class="hoy">${botonOrbe(p)}<div class="eyebrow">${esc(fecha)}</div><h1>${esc(dia.nombre)}</h1><p class="sub">${es.length} ejercicios, ${tot} series</p></header>`;
  html += resu + chips;
  if (cerrada && !hechas) html += `<button class="card aviso-g" data-ses-hoy="${h}"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span><b>Entreno de hoy guardado</b><small>${cerrada.series} series${cerrada.prs.length ? ` y ${cerrada.prs.length} récord${cerrada.prs.length > 1 ? 's' : ''}` : ''}. Abajo, lo próximo que toca.</small></span></button>`;
  if (!D.regs.length) html += tarjetaCargar();
  const act = es.find((e) => !salt.includes(e.id) && !estaHecho(e));
  // todos abiertos a la vez; solo se encogen los que hoy te saltas. Arriba, un mapa para ir de uno a otro
  if (es.length > 1) html += `<nav class="mapa" aria-label="Ejercicios de hoy">${es.map((e, k) => { const n = hechasDe(e), t = Math.max(1, seriesHoy(e)); return `<button data-ir="${esc(e.id)}" class="${salt.includes(e.id) ? 'salt' : n >= t ? 'ok' : act && act.id === e.id ? 'ahora' : ''}" aria-label="${esc(e.nombre)}: ${n} de ${t}"><i style="--p:${Math.min(1, n / t)}"></i>${k + 1}</button>`; }).join('')}</nav>`;
  let lista = '';
  es.forEach((e, k) => { if (e.ss && es[k + 1]) lista += '<div class="ss-tag">Superserie: los dos seguidos y descansas al acabar el segundo</div>'; const no = salt.includes(e.id); lista += no ? filaEj({ ...e, series: seriesHoy(e) }, k, true) : tarjeta({ ...e, series: seriesHoy(e), toca: act && act.id === e.id }, false); });
  html += lista || '<div class="vacio">Este día no tiene ejercicios todavía.</div>';
  html += `<div class="stack" style="margin-top:18px">${hechas ? `<button class="btn ${act ? '' : 'pri'}" id="terminar">Terminar entreno</button>` : ''}<button class="btn hueco" id="ejHoy">Añadir ejercicio</button>
   ${hechas ? '' : `<p class="texto" style="text-align:center">Dale al ✓ al acabar cada serie. Si no escribes nada, se guarda lo que sale en gris.</p>`}</div>`;
  return html;
}
const txtSeries = (l) => l.map((x) => `${f(x.kg)}×${x.reps}`).join(' · ');
function filaEj(e, k, salt) {
  const s = sugerir(e, ultima(e.id)), n = hechasDe(e), ok = n >= e.series;
  return `<button class="ej-fila ${ok ? 'hecho' : ''} ${salt ? 'salt' : ''}" data-abrir="${esc(e.id)}"><span class="est">${ok ? '<svg class="i" style="width:18px;height:18px;stroke-width:3" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : k + 1}</span><span class="c"><b>${esc(e.nombre)}</b><small>${salt ? 'Hoy no' : n ? txtSeries(regHoy(e.id).series) : s ? `${s.kg > 0 ? f(s.kg) + ' kg × ' : ''}${s.reps}${s.kg > 0 ? '' : ' reps'}${s.subir ? ', subes de peso' : ''}` : `${esc(e.reps)} reps`}</small></span><span class="d">${ok ? '' : `${n}/${e.series}`}</span></button>`;
}
function tarjeta(e, saltado) {
  const u = ultima(e.id), s = sugerir(e, u), r = regHoy(e.id), hechas = r ? r.series : [], b = borr[e.id] || (borr[e.id] = {}), pd = pendDrop[e.id] || 0, base = Math.max(e.series, hechas.length);
  let out = `<div class="card ej ${hechas.length >= e.series ? 'lista-ok' : ''} ${e.toca ? 'toca' : ''}" data-ej="${esc(e.id)}">
   <div class="ej-h"><div><h3>${esc(e.nombre)}</h3><div class="meta">${e.series} series de ${esc(e.reps)}${e.soloHoy ? ' <span class="etq">Solo hoy</span>' : ''}${e.drop ? ' <span class="etq">Drop set</span>' : ''}</div></div><span class="cuenta ${hechas.length >= e.series ? 'hecho' : ''}">${hechas.length}/${e.series}</span></div>
   ${u || s ? `<div class="obj"><div><small>Última, ${fCorta(u.fecha)}</small><b class="ant">${txtSeries(u.series)}</b></div>${s ? `<div class="hoyt"><small>${s.subir ? 'Hoy subes a' : 'Hoy toca'}</small><b>${s.kg > 0 ? `${f(s.kg)} × ` : ''}${s.reps}${s.kg > 0 ? '' : ' reps'}</b></div>` : ''}</div>` : `<p class="nota">Primera vez: elige un peso con el que llegues justo a las reps.</p>`}
   ${e.notas ? `<div class="nota">${esc(e.notas)}</div>` : ''}<div class="series">`;
  for (let i = 0; i < base + pd; i++) {
    const h = hechas[i], drop = h ? !!h.drop : i >= base, pk = drop && !h && hechas.length ? hechas[hechas.length - 1].kg : hechas[i - 1] ? hechas[i - 1].kg : null;
    const phK = h ? '' : drop && pk ? f(Math.max(0, Math.round(pk * .8 / 2.5) * 2.5)) : pk != null ? f(pk) : s ? f(s.kg) : u ? f(u.series[Math.min(i, u.series.length - 1)].kg) : '';
    const phR = h ? '' : s ? s.reps : u ? u.series[Math.min(i, u.series.length - 1)].reps : (repsNums(e.reps)[0] || '');
    out += `<div class="fila ${h ? 'hecha' : i === hechas.length ? 'sig' : ''} ${h && h.pr ? 'pr' : ''}" data-i="${i}" ${drop ? 'data-drop="1"' : ''}><span class="n">${h && h.pr ? '★' : drop ? '↓' : i + 1}</span>
      <div class="campo"><input inputmode="decimal" data-c="kg" aria-label="Kilos, serie ${i + 1}" value="${h ? f(h.kg) : esc(b[i]?.kg ?? '')}" placeholder="${esc(phK)}" ${h ? 'readonly tabindex="-1"' : ''}><span>kg</span></div>
      <div class="campo"><input inputmode="numeric" data-c="reps" aria-label="Repeticiones, serie ${i + 1}" value="${h ? h.reps : esc(b[i]?.reps ?? '')}" placeholder="${esc(phR)}" ${h ? 'readonly tabindex="-1"' : ''}><span>reps</span></div>
      <button class="ok" data-ok="${i}" aria-label="${h ? 'Deshacer serie' : 'Serie hecha'}">${IC.check}</button></div>`;
  }
  return out + `</div><div class="acciones">${e.drop ? '<button data-bajada class="sube">Bajada de peso</button>' : ''}<button data-mas>+ Serie</button>${e.series > 1 && e.series > hechas.length ? '<button data-menos>− Serie</button>' : ''}<button data-hist>Historial</button>${e.soloHoy ? '<button data-quitarhoy>Quitar</button>' : ''}<button data-saltar>${saltado ? 'Recuperar' : 'Hoy no'}</button></div></div>`;
}
function aEntreno() {
  moverAnillo(); if (!dias().length) { aBienvenida(); return; }
  const app = $('#app'), lista = ejsHoy(diaPorId(diaDeHoy()));
  app.querySelectorAll('[data-dia]').forEach((b) => b.onclick = () => { D.hoyDia = { fecha: hoy(), dia: b.dataset.dia }; guardar(); pintar(); });
  app.querySelectorAll('[data-abrir]').forEach((b) => b.onclick = () => { const h = hoy(); D.saltados = { [h]: (D.saltados[h] || []).filter((x) => x !== b.dataset.abrir) }; guardar(); pintar(); toast('Recuperado'); });
  app.querySelectorAll('[data-ir]').forEach((b) => b.onclick = () => { const c = app.querySelector(`.ej[data-ej="${CSS.escape(b.dataset.ir)}"]`) || app.querySelector(`[data-abrir="${CSS.escape(b.dataset.ir)}"]`); if (c) scrollTo({ top: c.getBoundingClientRect().top + scrollY - 96, behavior: _quieto() ? 'auto' : 'smooth' }); });
  const sh = app.querySelector('[data-ses-hoy]'); if (sh) sh.onclick = () => hojaSesion(sh.dataset.sesHoy);
  app.querySelectorAll('.ej.card').forEach((card) => {
    const id = card.dataset.ej, e = lista.find((x) => x.id === id), en = (s, fn) => { const b = card.querySelector(s); if (b) b.onclick = fn; };
    card.querySelectorAll('.fila input').forEach((inp) => { inp.oninput = () => { const i = +inp.closest('.fila').dataset.i; (borr[id][i] ||= {})[inp.dataset.c] = inp.value; seria(e, inp.closest('.fila')); }; inp.onkeydown = (ev) => { if (ev.key === 'Enter') inp.blur(); }; });
    card.querySelectorAll('[data-ok]').forEach((b) => b.onclick = () => confirmar(e, +b.dataset.ok, card));
    en('[data-mas]', () => { apuntarVacia(e); pintar(); toast('Una serie más, solo hoy'); });
    en('[data-menos]', () => { const k = claveExtra(id); extrasO()[k] = (extrasO()[k] || 0) - 1; guardar(); pintar(); toast('Una serie menos, solo hoy'); });
    en('[data-quitarhoy]', () => { if (regHoy(id)?.series.length) { toast('Primero deshaz sus series'); return; } D.extraHoy.ejercicios = D.extraHoy.ejercicios.filter((x) => x.id !== id); guardar(); pintar(); });
    en('[data-hist]', () => hojaEjercicio(id, e.nombre));
    en('[data-bajada]', () => { if (!hechasDe(e)) { toast('Primero haz la serie y luego la bajada'); return; } pendDrop[id] = (pendDrop[id] || 0) + 1; pintar(); });
    en('[data-saltar]', () => { const h = hoy(), l = new Set(D.saltados[h] || []); l.has(id) ? l.delete(id) : l.add(id); D.saltados = { [h]: [...l] }; guardar(); pintar(); });
  });
  const t = $('#terminar'); if (t) t.onclick = terminar; const eh = $('#ejHoy'); if (eh) eh.onclick = hojaEjHoy;
  atarCargar(); reloj();
}
/* mientras escribes: si con esos kilos y reps sería récord, asoma la estrella */
function seria(e, fila) { const [k, r] = fila.querySelectorAll('input'), kg = num(k.value || k.placeholder), reps = Math.round(num(r.value || r.placeholder) || 0), prev = regsDe(e.id).filter((x) => x.fecha < hoy()).flatMap((x) => x.series), si = kg > 0 && reps > 0 && prev.length > 0 && !!esRecord(prev, kg, reps), n = fila.querySelector('.n'); if (si === fila.classList.contains('seria')) return; fila.classList.toggle('seria', si); n.textContent = si ? '☆' : +fila.dataset.i + 1; }
/* el cuerpo con lo trabajado: más color cuantas más series */
const seriesPorMusculo = (rs) => { const o = {}; for (const r of rs) { const g = grupoDe(r.ej, r.nombre); o[g] = (o[g] || 0) + r.series.length; } return o; };
function cuerpoTrabajo(el, rs) { if (!el) return; const o = seriesPorMusculo(rs), mx = Math.max(1, ...Object.values(o)), i = Math.max(0, D.rangoVisto || 0), R = rangos(), hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''); el.classList.add('c3d'); ponCuerpo(el, { colorDe: (g) => o[g] ? hex(_mez([143, 153, 166], _rgb(RANGOS[i].ac), .4 + .6 * o[g] / mx)) : '#8F99A6', volumen: volumenDe(R), giro: .35, tocar: (g) => { if (!g) { cuerpo3d.enfocar(''); return; } cuerpo3d.enfocar(cuerpo3d.foco === g ? '' : g); toast(`${nombreGrupo(g)}: ${o[g] || 0} series`); } }); }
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
  const acc = () => RANGOS[Math.max(0, D.rangoVisto || 0)].ac, opc = (fn, cual) => ({ colorDe: (z) => z === cual() ? acc() : '#8F99A6', volumen: () => .6, giro: .3, nombre: 'Toca un músculo', foco: cual() || '', tocar: (z) => z && fn(z) });
  const cuerpo = () => { const ya = $('#bcuerpo .c3d'); if (ya && !q) { ponCuerpo(ya, opc(pon, () => g)); $('#bcuerpo').querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === g)); const p = $('#bcuerpo .texto'); if (p) p.hidden = !!g; return; } $('#bcuerpo').innerHTML = q ? '' : `<div class="c3d elegir"></div>${g ? '' : '<p class="texto" style="text-align:center;margin-bottom:10px">Toca un músculo o escribe el nombre</p>'}<div class="chips f" style="justify-content:center">${MUS_ORDEN.map((m) => `<button class="chip ${m === g ? 'on' : ''}" data-m="${m}">${nombreGrupo(m)}</button>`).join('')}</div>`; ponCuerpo($('#bcuerpo .c3d'), opc(pon, () => g)); $('#bcuerpo').querySelectorAll('[data-m]').forEach((b) => b.onclick = () => pon(b.dataset.m)); };
  const pon = (m) => { g = g === m ? null : m; vibrar(10); cuerpo(); lista(); };
  function lista() {
    const ya = new Set(puestos()), mios = ejerciciosConocidos().map((x) => ({ ...x, g: grupoDe(x.id, x.nombre), eq: equipoDe(x.id, x.nombre), mio: true })), qf = _fichas(q);
    const mf = mios.filter((x) => (!g || q || x.g === g) && (!q || parecido(qf, { f: _fichas(x.nombre), fa: [..._fichas(x.nombre), ...(fichaEj(x.nombre)?.fa || [])] }) > 0)), vistos = new Set(mios.map((x) => _norm(x.nombre)));
    const lf = (q || g ? buscarLista(q, q ? null : g) : []).filter((x) => !vistos.has(x.k)), it = (x) => { const p = x.id && ya.has(x.id); return `<button class="item ${p ? 'puesto' : ''}" data-n="${esc(x.nombre || x.n)}" data-idx="${esc(x.id || '')}"><div class="c"><b>${esc(x.nombre || x.n)}</b><small>${nombreGrupo(x.g)}, ${EQUIPO[x.eq].toLowerCase()}</small></div><span class="mas">${p ? '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : IC.mas}</span></button>`; };
    const exacto = q && (vistos.has(_norm(q)) || LISTA_EJ.some((e) => e.k === _norm(q)));
    $('#blista').innerHTML = `${mf.length ? `<h2>Los que ya haces</h2><div class="lista">${mf.slice(0, q || g ? 40 : 12).map(it).join('')}</div>` : ''}${lf.length ? `<h2>${q ? 'De la lista' : nombreGrupo(g)}</h2><div class="lista">${lf.slice(0, 60).map(it).join('')}</div>` : ''}${q && !exacto ? `<button class="btn" id="bnuevo" style="margin-top:14px">Crear «${esc(q.trim())}»</button>` : ''}`;
    $('#blista').querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { if (b.classList.contains('puesto')) { toast('Ya lo tienes puesto'); return; } const x = b.dataset.idx ? null : LISTA_EJ.find((e) => e.n === b.dataset.n); tomar({ id: b.dataset.idx || slug(b.dataset.n), nombre: b.dataset.n, g: x?.g, eq: x?.eq }); });
    const n = $('#bnuevo'); if (n) n.onclick = () => crear(q.trim());
  }
  function tomar({ id, nombre, g: gg, eq: ee }) { if (gg) D.musculos = { ...(D.musculos || {}), [id]: gg }; if (ee) D.equipo = { ...(D.equipo || {}), [id]: ee }; const viejo = dias().flatMap((d) => d.ejercicios).find((e) => e.id === id); elegir({ id, nombre, series: viejo?.series || 3, reps: viejo?.reps || (gg === 'core' ? '12-15' : '8-12'), notas: '' }); if (cerrarAl) cerrarHoja(); else if ($('#blista')) lista(); }
  function crear(nombre) {
    const fi = fichaEj(nombre), rg = GRUPOS.find((x) => x[2].test(sinTilde(nombre))); let m = fi?.g || rg?.[0] || null, e = equipoDe('', nombre); const sabe = !!m; nombre = nombre[0].toUpperCase() + nombre.slice(1);
    $('#bcuerpo').innerHTML = ''; $('.busca').style.display = 'none';
    const pinta = () => { $('#blista').innerHTML = `<div class="card stack"><div><span class="lab">Nombre</span><input class="ent" id="cnom" value="${esc(nombre)}" maxlength="50"></div><div><span class="lab">${sabe ? 'Músculo: he puesto el que creo que es, cámbialo si no' : 'No sé qué músculo es. Tócalo en el cuerpo'}</span><div class="c3d elegir"></div><div class="chips f">${MUS_ORDEN.map((x) => `<button class="chip ${x === m ? 'on' : ''}" data-m="${x}" style="background:${x === m ? '' : 'var(--s2)'}">${nombreGrupo(x)}</button>`).join('')}</div></div><div><span class="lab">Con qué se hace</span><div class="chips f">${Object.entries(EQUIPO).map(([k, t]) => `<button class="chip ${k === e ? 'on' : ''}" data-e="${k}" style="background:${k === e ? '' : 'var(--s2)'}">${t}</button>`).join('')}</div></div></div><div class="stack" style="margin-top:14px"><button class="btn pri" id="cok">Crear y añadir</button><button class="btn hueco" id="cno">Volver a la lista</button></div>`;
      const t = (x) => { m = x; nombre = $('#cnom').value; pinta(); }; ponCuerpo($('#blista .c3d'), opc(t, () => m)); $('#blista').querySelectorAll('[data-m]').forEach((b) => b.onclick = () => t(b.dataset.m)); $('#blista').querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { e = b.dataset.e; nombre = $('#cnom').value; pinta(); });
      const vuelve = () => { $('.busca').style.display = ''; $('#bq').value = q = ''; cuerpo(); lista(); }; $('#cno').onclick = vuelve;
      $('#cok').onclick = () => { const n = $('#cnom').value.trim(); if (!n) { toast('Ponle nombre'); return; } if (!m) { toast('Elige qué músculo trabaja'); return; } const ya = ejerciciosConocidos().find((x) => _norm(x.nombre) === _norm(n)); if (ya && puestos().includes(ya.id)) { toast('Ya lo tienes puesto'); return; } vuelve(); tomar({ id: ya ? ya.id : slug(n), nombre: n, g: m, eq: e }); }; };
    pinta();
  }
  $('#bq').oninput = (e) => { const antes = !!q; q = e.target.value; if (antes !== !!q) cuerpo(); lista(); }; cuerpo(); lista();
}

/* ================= RUTINA ================= */
function vRutina() {
  const l = etapas(), sem = semanaRut() || Array(7).fill('');
  return `<header class="top"><h1>${esc(l[l.length - 1].nombre)}</h1></header>
  ${dias().length ? `<div class="card" style="margin-bottom:14px"><p class="texto" style="margin-bottom:12px">Toca un día de la semana para elegir qué entrenas.</p><div class="sem-l">${[1, 2, 3, 4, 5, 6, 0].map((w) => { const d = sem[w] && diaPorId(sem[w]); return `<label class="${d ? 'on' : ''}">${'DLMXJVS'[w]}<b>${d ? esc(etiquetaCorta(d.id)) : '–'}</b><select data-w="${w}" aria-label="${NOM_SEM[w]}"><option value="">Descanso</option>${dias().map((x) => `<option value="${esc(x.id)}" ${sem[w] === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>`; }).join('')}</div></div>`
    : `<div class="card" style="margin-bottom:14px"><b>Monta tu rutina</b><div class="pasos"><div><i>1</i>Añade un día y ponle nombre: Pierna, Pecho…</div><div><i>2</i>Mete sus ejercicios buscando o tocando el cuerpo.</div><div><i>3</i>Elige qué día de la semana toca cada uno.</div></div></div>`}
  <div class="stack">${dias().map((d, di) => `<div class="card dia-ed" data-di="${di}"><div class="cab"><input class="nom" value="${esc(d.nombre)}" aria-label="Nombre del día" maxlength="40"><button class="x" data-bdia aria-label="Borrar ${esc(d.nombre)}">${IC.x}</button></div>
    ${d.ejercicios.map((e, ei) => `<button class="item" data-ei="${ei}"><div class="c"><b>${esc(e.nombre)}</b><small>${grupoDe(e.id, e.nombre) === 'otro' ? '<span class="baja">Falta el músculo</span>' : nombreGrupo(grupoDe(e.id, e.nombre))}${e.ss && ei < d.ejercicios.length - 1 ? ', en superserie con el siguiente' : ''}${e.drop ? ', drop set' : ''}</small></div><div class="d">${e.series} × ${esc(e.reps)}</div></button>`).join('')}
    <button class="anadir" data-aej>Añadir ejercicio</button></div>`).join('')}<button class="btn ${dias().length ? '' : 'pri'}" id="addDia">Añadir un día</button></div>
  <h2>Objetivo</h2><div class="card"><p class="texto" style="margin-bottom:10px">Entrenos por semana</p><div class="chips f" style="margin:0">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="chip ${n === (D.rutina.objetivo || 4) ? 'on' : ''}" data-obj="${n}" style="padding:0;flex:1;text-align:center;${n === (D.rutina.objetivo || 4) ? '' : 'background:var(--s2)'}">${n}</button>`).join('')}</div></div>
  <h2>Tus rutinas</h2><div class="lista">${l.map((e, i) => { const n = fechasEntreno().filter((x) => enRango(x, rangoEtapa(i))).length; return `<button class="item" data-etapa="${i}"><div class="c"><b>${esc(e.nombre)}</b><small>Desde ${esc(fechaLarga(i === 0 ? (fechasEntreno()[0] || e.desde) : e.desde))}, ${n} entreno${n === 1 ? '' : 's'}</small></div>${e.actual ? '<span class="etq">Actual</span>' : IC.sigue}</button>`; }).join('')}</div>
  <button class="btn" id="nuevaRut" style="margin-top:12px">Empezar otra rutina</button><p class="texto" style="margin:10px 4px 0;font-size:14px">La de ahora se guarda con su progreso y podrás comparar las dos.</p>`;
}
const syncRut = () => { D.rutina.orden = dias().map((d) => d.id); guardar(); };
function aRutina() {
  document.querySelectorAll('[data-etapa]').forEach((b) => b.onclick = () => hojaEtapa(+b.dataset.etapa)); $('#nuevaRut').onclick = hojaNuevaRutina;
  document.querySelectorAll('.sem-l select').forEach((sel) => sel.onchange = () => { const s = (semanaRut() || Array(7).fill('')).slice(); s[+sel.dataset.w] = sel.value; D.rutina.semana = s.some(Boolean) ? s : null; D.hoyDia = null; guardar(); pintar(); });
  document.querySelectorAll('[data-obj]').forEach((b) => b.onclick = () => { D.rutina.objetivo = +b.dataset.obj; guardar(); pintar(); });
  document.querySelectorAll('.dia-ed').forEach((c) => { const d = dias()[+c.dataset.di];
    c.querySelector('.nom').onchange = (e) => { const v = e.target.value.trim(); if (!v) { e.target.value = d.nombre; return; } d.nombre = v; syncRut(); pintar(); };
    c.querySelector('[data-bdia]').onclick = () => { if (!confirm(`¿Borrar «${d.nombre}» de la rutina? Los entrenos que ya hiciste no se tocan.`)) return; D.rutina.dias = dias().filter((x) => x !== d); if (D.rutina.semana) D.rutina.semana = D.rutina.semana.map((x) => x === d.id ? '' : x); syncRut(); pintar(); };
    c.querySelectorAll('[data-ei]').forEach((b) => b.onclick = () => hojaEditar(d, +b.dataset.ei));
    c.querySelector('[data-aej]').onclick = () => hojaElegir({ titulo: d.nombre, puestos: () => d.ejercicios.map((x) => x.id), elegir: (e) => { d.ejercicios.push(e); syncRut(); pintar(); toast(`${e.nombre}, añadido`); } });
  });
  $('#addDia').onclick = () => { let k = 1; while (diaPorId('D' + k)) k++; D.rutina.dias.push({ id: 'D' + k, nombre: `Día ${dias().length + 1}`, ejercicios: [] }); syncRut(); pintar(); const c = [...document.querySelectorAll('.dia-ed')].at(-1); c.scrollIntoView({ block: 'center' }); const n = c.querySelector('.nom'); n.focus(); n.select(); };
}
/* todo se puede cambiar: nombre, series, reps, músculo, orden, y quitarlo */
function hojaEditar(d, i) {
  const e = d.ejercicios[i]; if (!e) return; const ult = i === d.ejercicios.length - 1, m = grupoDe(e.id, e.nombre), q = equipoDe(e.id, e.nombre);
  abrirHoja(`<div class="eyebrow">${esc(d.nombre)}</div><h1>${esc(e.nombre)}</h1><div class="card" style="margin-top:14px"><div class="form"><div class="w"><label for="edN">Nombre</label><input id="edN" value="${esc(e.nombre)}" maxlength="50"></div><div><label for="edS">Series</label><input id="edS" inputmode="numeric" value="${e.series}"></div><div><label for="edR">Repeticiones</label><input id="edR" value="${esc(e.reps)}"></div>
    <div><label for="edM">Músculo</label><select id="edM">${m === 'otro' ? '<option value="">Elige</option>' : ''}${MUS_ORDEN.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${nombreGrupo(x)}</option>`).join('')}</select></div><div><label for="edE">Con qué</label><select id="edE">${Object.entries(EQUIPO).map(([k, t]) => `<option value="${k}" ${k === q ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="w"><label for="edT">Nota para ti</label><input id="edT" value="${esc(e.notas || '')}" placeholder="Asiento en el 4, agarre ancho…" maxlength="120"></div></div></div>
   <div class="fila-btn" style="margin-top:12px"><button class="btn" id="edUp" ${i ? '' : 'disabled'}>Mover arriba</button><button class="btn" id="edDo" ${ult ? 'disabled' : ''}>Mover abajo</button></div>
   <div class="chips f" style="margin:12px 0"><button class="chip ${e.drop ? 'on' : ''}" id="edDrop">Drop set</button>${ult ? '' : `<button class="chip ${e.ss ? 'on' : ''}" id="edSS">Superserie con el siguiente</button>`}</div>
   <div class="stack"><button class="btn pri" id="edOk">Guardar</button><button class="btn" id="edHist">Ver historial</button><button class="btn peligro" id="edQuitar">Quitar de ${esc(d.nombre)}</button></div>`);
  const lee = () => { const n = $('#edN').value.trim() || e.nombre, s = Math.max(1, Math.min(10, parseInt($('#edS').value) || e.series)), mm = $('#edM').value;
    if (n !== e.nombre) { for (const x of [...dias(), ...(D.etapas || []).flatMap((t) => t.rutina?.dias || [])]) for (const y of x.ejercicios) if (y.id === e.id) y.nombre = n; for (const r of D.regs) if (r.ej === e.id) r.nombre = n; }
    e.nombre = n; e.series = s; e.reps = $('#edR').value.trim() || e.reps; e.notas = $('#edT').value.trim(); if (mm) D.musculos = { ...(D.musculos || {}), [e.id]: mm }; if ($('#edE').value !== q) D.equipo = { ...(D.equipo || {}), [e.id]: $('#edE').value }; syncRut(); };
  const mueve = (k) => { lee(); d.ejercicios.splice(i, 1); d.ejercicios.splice(i + k, 0, e); syncRut(); pintar(); hojaEditar(d, i + k); }; $('#edUp').onclick = () => mueve(-1); $('#edDo').onclick = () => mueve(1);
  $('#edOk').onclick = () => { lee(); cerrarHoja(); pintar(); toast('Guardado'); }; $('#edHist').onclick = () => { lee(); pintar(); hojaEjercicio(e.id, e.nombre, () => hojaEditar(d, i)); };
  $('#edDrop').onclick = () => { lee(); e.drop = !e.drop; syncRut(); pintar(); hojaEditar(d, i); }; const ss = $('#edSS'); if (ss) ss.onclick = () => { lee(); e.ss = !e.ss; if (e.ss) { if (d.ejercicios[i - 1]) d.ejercicios[i - 1].ss = false; d.ejercicios[i + 1].ss = false; } syncRut(); pintar(); hojaEditar(d, i); };
  $('#edQuitar').onclick = () => { d.ejercicios.splice(i, 1); syncRut(); cerrarHoja(); pintar(); toast(`${e.nombre}, fuera. Su historial se queda`); };
}

/* ================= PERFIL ================= */
const COLORES = { 25: '#FF9C8A', 20: '#94BCE4', 15: '#FFCF66', 10: '#8FE0B0', 5: '#E9EBE6', 2.5: '#A7B6C2', 1.25: '#8799A8' };
function vMas() {
  const R = rangos(), i = Math.max(0, D.rangoVisto || 0), pc = pesoCorporal(), sig = i < 6 ? RANGOS[i + 1] : null, p = i < 6 ? Math.max(3, Math.min(97, (R.nota - i) * 100)) : 100, faltan = !pc || !D.sexo, col = (g) => R.mus[g] ? RANGOS[R.mus[g].i].ac : 'var(--s3)', nl = Object.keys(D.logros || {}).length;
  const aj = (k, t, s) => `<button class="item" data-aj="${k}"><div class="c"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${IC.sigue}</button>`;
  return `<header class="perfil">${botonOrbe(R.hay ? p : 0)}<h1>${R.hay ? RANGOS[i].n : 'Sin rango'}</h1><p class="sub">${!R.hay ? 'Repite tus ejercicios un par de días y te digo en qué rango estás.' : sig ? `Llevas un ${Math.round(p)} % del camino a ${sig.n}` : 'No hay nada más arriba.'}</p></header>
  <div class="card"><div class="escala">${RANGOS.map((r, k) => `<div class="${R.hay && k <= i ? 'ya' : ''} ${R.hay && k === i ? 'aqui' : ''}"><i style="background:${r.ac}"></i>${r.n}</div>`).join('')}</div></div>
  ${faltan ? `<button class="card aviso-g" data-aj="cuerpo" style="margin-top:12px"><span class="ic"><svg class="i" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 9.5a5 5 0 0 1 8 0M12 9.5l1.5-2"/></svg></span><span><b>Pon tu peso y tu sexo</b><small>Así mido la barra y las mancuernas comparándolas con lo que pesas.</small></span></button>` : ''}
  <h2>Fuerza por músculo</h2><div class="card fisico"><div class="c3d" id="c3dPerfil"></div><div class="ficha" id="fichaMus" hidden></div>
   ${fechasEntreno().length > 2 ? `<div class="tiempo"><button id="tPlay" aria-label="Ver tu evolución"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></button><input type="range" id="tBar" min="0" max="${fechasEntreno().length - 1}" value="${fechasEntreno().length - 1}" aria-label="Fecha"><output id="tFe">Hoy</output></div>` : ''}</div>
  <div class="lista rmus" style="margin-top:12px">${MUS_ORDEN.map((g) => { const m = R.mus[g]; return `<button class="item" data-mus3d="${g}"><b>${nombreGrupo(g)}</b><span class="via"><i style="width:${m ? Math.max(4, 100 * (m.i >= 6 ? 1 : m.nota - m.i)) : 0}%;background:${m ? RANGOS[m.i].ac : 'none'}"></i></span><span class="r" style="color:${m ? RANGOS[m.i].ac : 'var(--mu2)'}">${m ? RANGOS[m.i].n : 'Sin datos'}</span></button>`; }).join('')}</div>
  <button class="btn hueco" data-aj="rangos" style="margin-top:12px">Cómo se calcula</button>
  <h2>Logros, ${nl} de ${LOGROS.length}</h2><div class="logros">${[...LOGROS].sort((a, b) => ((D.logros || {})[b.id] || '').localeCompare((D.logros || {})[a.id] || '')).slice(0, 4).map(cartaLogro).join('')}</div><button class="btn" data-aj="logros" style="margin-top:10px">Ver todos</button>
  <h2>Tus datos</h2><div class="lista">${aj('cuerpo', 'Peso y sexo', pc ? `${f(pc)} kg${D.sexo ? '' : ', falta el sexo'}` : 'Sin poner')}${aj('copia', 'Copia de seguridad', 'Tus entrenos viven solo en este móvil')}${aj('importar', 'Importar notas o Excel')}${aj('enlace', 'Cargar un enlace')}</div>
  <h2>Ajustes</h2><div class="lista">${aj('descanso', 'Descanso entre series', D.aj.descanso ? `${Math.floor(D.aj.descanso / 60)}:${pad(D.aj.descanso % 60)} min` : 'Sin temporizador')}${aj('nombre', 'Nombre del orbe', esc(D.aj.nombreBicho || 'Sin nombre'))}${aj('avisos', 'Avisos', 'Notification' in window && Notification.permission === 'granted' ? 'Activados' : 'Apagados')}${aj('calc', 'Calculadoras', 'Tu máximo a una repetición y discos por lado')}${aj('instalar', 'Instalarla en el móvil')}</div>
  <button class="btn peligro" id="reset" style="margin-top:14px">Borrar todo y empezar de cero</button>`;
}
const cartaLogro = (l) => { const h = (D.logros || {})[l.id]; return `<div class="card lg ${h ? '' : 'no'}"><div class="med">${ICONO[l.i]}</div><b>${esc(l.t)}</b><small>${h ? fechaLarga(h) : esc(l.d)}</small></div>`; };
function hojaRangoMus(g) {
  const m = rangos().mus[g]; if (!m) { toast('Repite un ejercicio de ese músculo dos días y lo mido'); return; }
  abrirHoja(`<div class="eyebrow">${nombreGrupo(g)}</div><h1 style="color:${RANGOS[m.i].ac}">${RANGOS[m.i].n}</h1><p class="texto" style="margin:4px 4px 14px">Cuentan tus dos mejores ejercicios. Para subir, mejora cualquiera de ellos.</p>
   <div class="lista">${m.ejs.map((e, k) => `<button class="item" data-rej="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="c"><b>${esc(e.nombre)}</b><small>${e.modo === 'peso' ? `${e.reps ? `${Math.round(e.v)} reps` : `Máximo ${f(e.v, 1)} kg`}, ${MODO_TXT.peso}` : `Has subido un ${f(e.sube, 0)} % desde que empezaste`}${e.falta ? `<br>Para ${RANGOS[e.i + 1].n}: ${e.falta}` : ''}${k < 2 ? ' <span class="etq">Cuenta</span>' : ''}</small></div><div class="d" style="color:${RANGOS[e.i].ac}">${RANGOS[e.i].n}</div></button>`).join('')}</div>`);
  document.querySelectorAll('[data-rej]').forEach((b) => b.onclick = () => hojaEjercicio(b.dataset.rej, b.dataset.nom, () => hojaRangoMus(g)));
}
const HOJAS = {
  cuerpo: () => { const peso = [...D.peso].sort((a, b) => a.fecha.localeCompare(b.fecha)); return `<h1>Peso y sexo</h1><p class="texto" style="margin:4px 4px 14px">Solo sirven para medir tu rango en barra, mancuernas y peso corporal. No salen de tu móvil.</p><div class="card">${peso.length >= 2 ? linea(peso.map((p) => ({ x: fCorta(p.fecha), y: p.kg }))) : ''}
    <span class="lab">Tu peso hoy</span><div style="display:flex;gap:8px"><div class="campo" style="flex:1"><input id="pesoIn" inputmode="decimal" placeholder="${peso.length ? f(peso.at(-1).kg) : '70'}"><span>kg</span></div><button class="btn peq pri" id="pesoOk" style="min-height:54px">Apuntar</button></div>${peso.length ? `<p class="texto" style="margin-top:8px">Último: <b>${f(peso.at(-1).kg)} kg</b>, ${fCorta(peso.at(-1).fecha)}${peso.length > 1 ? `. Desde el principio, ${(peso.at(-1).kg - peso[0].kg >= 0 ? '+' : '') + f(peso.at(-1).kg - peso[0].kg)} kg` : ''}</p>` : ''}</div>
    <div class="card" style="margin-top:12px"><span class="lab">Con qué baremo te mido</span><div class="chips f" style="margin:4px 0 0">${[['h', 'Hombre'], ['m', 'Mujer'], ['n', 'Solo contra mí']].map(([k, t]) => `<button class="chip ${D.sexo === k ? 'on' : ''}" data-sexo="${k}" ${D.sexo === k ? '' : 'style="background:var(--s2)"'}>${t}</button>`).join('')}</div></div>`; },
  rangos: () => `<h1>Cómo se calcula</h1><div class="stack" style="margin-top:12px"><div class="card"><h3>Barra, mancuernas y peso corporal</h3><p class="texto" style="margin-top:6px">Comparo tu máximo con lo que pesas y con tu sexo. En mancuernas cuenta lo que pesa una sola. Los cortes son nuestros y orientativos, no una tabla oficial.</p></div>
    <div class="card"><h3>Máquinas y poleas</h3><p class="texto" style="margin-top:6px">Cada máquina pesa distinto, así que aquí compites contigo: cuenta cuánto has subido desde tus primeros días. De Titanio para arriba, además, tienes que haberlo hecho 6 días o más.</p><table class="tabla" style="margin-top:8px">${RANGOS.slice(1).map((r, k) => `<tr><td style="color:${r.ac};font-weight:600">${r.n}</td><td>+${CORTES_MEJORA[k]} %</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Tu máximo</h3><p class="texto" style="margin-top:6px">Es lo que podrías levantar una sola vez, estimado con la fórmula de Epley. Solo es fiable hasta 10 repeticiones: si haces 15, cuento como si fueran 10 para no regalarte kilos. En las máquinas, donde compites contigo, las repes de más sí cuentan (hasta 20).</p></div>
    <div class="card"><h3>Rango general</h3><p class="texto" style="margin-top:6px">La media de pecho, espalda, hombro, bíceps, tríceps y pierna. El músculo que no entrenas cuenta cero, así que no vale saltarse la pierna. El rango conseguido no se pierde.</p></div></div>`,
  logros: () => `<h1>Logros</h1><div class="logros" style="margin-top:14px">${LOGROS.map(cartaLogro).join('')}</div>`,
  copia: () => `<h1>Copia de seguridad</h1><p class="texto" style="margin:4px 4px 14px">Todo se guarda <b>solo en este móvil</b>, sin cuentas. Si lo pierdes o borras la app, se va. Mándate una copia de vez en cuando.</p><div class="stack"><button class="btn pri" id="exp">Guardar o enviar copia</button><button class="btn" id="imp">Recuperar una copia</button><input type="file" id="impf" accept="application/json,.json" hidden></div>`,
  enlace: () => `<h1>Cargar un enlace</h1><div style="margin-top:14px">${cajaEnlace()}</div>`,
  descanso: () => `<h1>Descanso entre series</h1><div class="lista" style="margin-top:14px">${[0, 60, 90, 120, 150, 180, 240].map((s) => `<button class="item" data-desc="${s}"><div class="c"><b>${s ? `${Math.floor(s / 60)}:${pad(s % 60)} min` : 'Sin temporizador'}</b></div>${s === D.aj.descanso ? '<span class="etq">Puesto</span>' : ''}</button>`).join('')}</div>`,
  nombre: () => `<h1>¿Cómo se llama?</h1><div class="orbe" style="width:170px;height:170px;margin:8px auto"></div><input class="ent" id="nomBicho" placeholder="Ponle nombre" value="${esc(D.aj.nombreBicho || '')}" maxlength="18"><button class="btn pri" id="nomOk" style="margin-top:12px">Guardar</button>`,
  avisos: () => `<h1>Avisos</h1><p class="texto" style="margin:4px 4px 14px">Te aviso cuando acaba el descanso si estás en otra app, y cuando consigues un logro. En iPhone solo funciona con la app añadida a la pantalla de inicio.</p><button class="btn pri" id="avisos">${'Notification' in window && Notification.permission === 'granted' ? 'Ya están activados' : 'Activar avisos'}</button>`,
  calc: () => `<h1>Calculadoras</h1><h2>Tu máximo a una repetición</h2><div class="card"><div class="form"><div><label for="rk">Peso</label><input id="rk" inputmode="decimal" placeholder="kg"></div><div><label for="rr">Reps</label><input id="rr" inputmode="numeric" placeholder="reps"></div></div><div class="res" id="rres"></div></div>
    <h2>Discos por lado</h2><div class="card"><div class="form"><div><label for="dk">Peso total</label><input id="dk" inputmode="decimal" placeholder="kg"></div><div><label for="db">Barra</label><select id="db">${[20, 15, 10, 0].map((b) => `<option value="${b}" ${b === D.aj.barra ? 'selected' : ''}>${b ? b + ' kg' : 'Sin barra'}</option>`).join('')}</select></div></div><div id="dres"></div></div>`,
  instalar: () => `<h1>Instalarla en el móvil</h1><div class="stack" style="margin-top:12px"><div class="card"><h3>iPhone</h3><p class="texto">Ábrela en Safari, toca Compartir y luego «Añadir a pantalla de inicio».</p></div><div class="card"><h3>Android</h3><p class="texto">Ábrela en Chrome, menú ⋮ y «Instalar aplicación».</p></div><p class="texto" style="padding:0 4px">Hazlo antes de meter tus entrenos: la app instalada y el navegador guardan los datos por separado.</p></div>`,
};
function abrirAjuste(k) {
  if (k === 'importar') { hojaImportar(); return; } abrirHoja(HOJAS[k]()); colocarOrbe();
  const pon = (s, ev, fn) => { const e = $(s); if (e) e[ev] = fn; };
  document.querySelectorAll('[data-sexo]').forEach((b) => b.onclick = () => { D.sexo = b.dataset.sexo; guardar(); revisarRango(); pintar(); abrirAjuste('cuerpo'); });
  pon('#pesoOk', 'onclick', () => { const v = num($('#pesoIn').value); if (!v || v < 25 || v > 300) { toast('Pon tu peso en kilos'); return; } D.peso = D.peso.filter((p) => p.fecha !== hoy()); D.peso.push({ fecha: hoy(), kg: v }); guardar(); revisarRango(); pintar(); abrirAjuste('cuerpo'); toast('Peso apuntado'); revisarLogros(); });
  document.querySelectorAll('[data-desc]').forEach((b) => b.onclick = () => { D.aj.descanso = +b.dataset.desc; D.aj.descansoElegido = true; guardar(); cerrarHoja(); pintar(); });
  pon('#nomOk', 'onclick', () => { D.aj.nombreBicho = $('#nomBicho').value.trim(); guardar(); cerrarHoja(); pintar(); toast(D.aj.nombreBicho ? `Ahora se llama ${D.aj.nombreBicho}` : 'Sin nombre'); });
  pon('#avisos', 'onclick', async () => { if (!('Notification' in window)) { toast('En iPhone, añádela antes a la pantalla de inicio'); return; } const p = await Notification.requestPermission(); if (p === 'granted') { toast('Avisos activados'); notificar('Avisos activados', 'Así te aviso.'); } else toast('Sin permiso para avisar'); cerrarHoja(); pintar(); });
  const r1 = () => { const kg = num($('#rk').value), r = parseInt($('#rr').value), el = $('#rres'); if (!kg || !r) { el.innerHTML = ''; return; } if (r > 10) { el.innerHTML = '<p class="texto">Con más de 10 reps la estimación no es fiable. Prueba con un peso que te deje en 10 o menos.</p>'; return; } const m = e1rm(kg, r); el.innerHTML = `<div class="grande">${f(m, 1)} kg</div><table class="tabla" style="margin-top:8px">${[[95, 2], [90, 4], [85, 6], [80, 8], [75, 10]].map(([p, n]) => `<tr><td>Para unas ${n} reps</td><td>${f(Math.round(m * p / 100 / 1.25) * 1.25)} kg</td></tr>`).join('')}</table>`; }; pon('#rk', 'oninput', r1); pon('#rr', 'oninput', r1);
  const dc = () => { const t = num($('#dk').value), b = +$('#db').value, el = $('#dres'); D.aj.barra = b; guardar(); if (!t) { el.innerHTML = ''; return; } let l = (t - b) / 2; if (l < 0) { el.innerHTML = '<p class="texto res">Eso pesa menos que la barra.</p>'; return; } const ds = []; for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (l >= p - 1e-9) { ds.push(p); l -= p; } el.innerHTML = `<div class="discos"><div class="barra"></div>${ds.map((p) => `<div class="disco" style="background:${COLORES[p]};width:${p >= 10 ? 20 : 12}px;height:${22 + p * 2}px">${p >= 10 ? p : ''}</div>`).join('')}</div><p class="texto">${ds.length ? `Por lado: <b>${ds.map((p) => f(p)).join(' + ')}</b>` : 'Solo la barra.'}${l > .01 ? `. Sobran ${f(l * 2)} kg que no se pueden poner` : ''}</p>`; }; pon('#dk', 'oninput', dc); pon('#db', 'onchange', dc);
  pon('#exp', 'onclick', async () => { const txt = JSON.stringify(D, null, 1), nom = `gym-${hoy()}.json`; try { const fl = new File([txt], nom, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [fl] })) { await navigator.share({ files: [fl], title: 'Copia de mi Gym' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  pon('#imp', 'onclick', () => $('#impf').click());
  pon('#impf', 'onchange', async (e) => { const fl = e.target.files[0]; if (!fl) return; try { const o = JSON.parse(await fl.text()); if (!o || !o.rutina || !Array.isArray(o.regs)) throw 0; if (!confirm('Esto cambia todo lo de ahora por la copia. ¿Seguro?')) return; D = { ...nuevo(), ...o }; if (!o.logros) revisarLogros(true); revisarRango(true); guardar(); cerrarHoja(); pintar(); toast(`Copia recuperada: ${fechasEntreno().length} entrenos`); } catch { toast('Ese archivo no es una copia de la app'); } });
  atarCargar();
}
/* el cuerpo del perfil: se gira, se toca, y con la barra viaja por tus fechas */
let tTiempo = 0;
function aFisico() {
  const fs = fechasEntreno().slice().sort(), R0 = rangos(), cache = new Map(), fi = $('#fichaMus'), bar = $('#tBar'), pl = $('#tPlay'); let R = R0; clearInterval(tTiempo);
  const ver = (g) => { cuerpo3d.enfocar(g || ''); document.querySelectorAll('[data-mus3d]').forEach((b) => b.classList.toggle('on', b.dataset.mus3d === g)); if (!g) { fi.hidden = true; return; } const m = R.mus[g]; fi.hidden = false; fi.innerHTML = `<div class="c"><small>${nombreGrupo(g)}</small><b style="color:${m ? RANGOS[m.i].ac : 'var(--mu)'}">${m ? RANGOS[m.i].n : 'Sin datos'}</b><span>${m ? (m.i < 6 ? `Llevas un ${Math.round((m.nota - m.i) * 100)} % hacia ${RANGOS[m.i + 1].n}` : 'Lo más alto') : 'Repítelo dos días y lo mido'}</span></div>${m ? '<button class="btn peq" id="fMas">Ver por qué</button>' : ''}`; fi.classList.remove('sale'); void fi.offsetWidth; fi.classList.add('sale'); const b = $('#fMas'); if (b) b.onclick = () => hojaRangoMus(g); };
  const op = () => ({ colorDe: colorRango(R), volumen: volumenDe(R), giro: -.9, foco: cuerpo3d.foco, tocar: (g) => { vibrar(8); ver(g && g !== cuerpo3d.foco ? g : ''); } }); const host = $('#c3dPerfil'); ponCuerpo(host, { ...op(), foco: '' });
  document.querySelectorAll('[data-mus3d]').forEach((b) => b.onclick = () => { const g = b.dataset.mus3d; vibrar(8); ver(cuerpo3d.foco === g ? '' : g); const r = host.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) scrollTo({ top: r.top + scrollY - 70, behavior: _quieto() ? 'auto' : 'smooth' }); });
  if (!bar) return; const n = fs.length - 1;
  const va = () => { const i = +bar.value, x = fs[i]; if (i === n) R = R0; else { if (!cache.has(x)) cache.set(x, rangosEn(x)); R = cache.get(x); } bar.style.setProperty('--p', i / n); $('#tFe').textContent = i === n ? 'Hoy' : fCorta(x); for (const b of document.querySelectorAll('[data-mus3d]')) { const m = R.mus[b.dataset.mus3d], v = b.querySelector('.via i'), t = b.querySelector('.r'), c = m ? RANGOS[m.i].ac : 'var(--mu2)'; v.style.width = (m ? Math.max(4, 100 * (m.i >= 6 ? 1 : m.nota - m.i)) : 0) + '%'; v.style.background = c; t.style.color = c; t.textContent = m ? RANGOS[m.i].n : 'Sin datos'; } host._c3d = op(); cuerpo3d.pinta(colorRango(R), volumenDe(R)); if (cuerpo3d.foco && !fi.hidden) ver(cuerpo3d.foco); };
  const para = () => { clearInterval(tTiempo); tTiempo = 0; pl.classList.remove('on'); }; bar.oninput = () => { para(); va(); }; bar.style.setProperty('--p', 1);
  pl.onclick = () => { if (tTiempo) { para(); return; } ver(''); if (+bar.value === n) bar.value = 0; va(); pl.classList.add('on'); tTiempo = setInterval(() => { if (!bar.isConnected) { clearInterval(tTiempo); return; } bar.value = Math.min(n, +bar.value + Math.max(1, Math.round(n / 40))); va(); if (+bar.value >= n) { para(); vibrar(20); } }, Math.max(110, Math.min(420, 6500 / n))); };
}
function aMas() {
  moverAnillo(); document.querySelectorAll('[data-aj]').forEach((b) => b.onclick = () => abrirAjuste(b.dataset.aj)); aFisico();
  $('#reset').onclick = () => { if (!confirm('¿Borrar todos tus entrenos, pesos y la rutina?')) return; if (!confirm('¿Seguro del todo? No se puede deshacer.')) return; D = nuevo(); pestana = 'entreno'; guardar(); ponerColor(0); pintar(); scrollTo(0, 0); };
}
