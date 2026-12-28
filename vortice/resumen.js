/* ================= TU RESUMEN (año y mes) =================
   Una historia de páginas. Tocar a la derecha avanza; a la izquierda, vuelve. */
'use strict';
const NOM_MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const nomPeriodo = (p) => p.length === 4 ? p : NOM_MES[+p.slice(5) - 1];
function datosResumen(p) {
  const rs = D.regs.filter((r) => r.series.length && r.fecha.startsWith(p)), fechas = [...new Set(rs.map((r) => r.fecha))].sort(); if (!fechas.length) return null;
  const set = new Set(fechas), series = nSeries(rs), mus = {}, ej = new Map(), sem = Array(7).fill(0);
  for (const r of rs) { const g = grupoDe(r.ej, r.nombre); mus[g] = (mus[g] || 0) + normales(r).length; const e = ej.get(r.ej) || { n: 0 }; e.n += normales(r).length; e.nombre = nomEj(r.ej, r.nombre); ej.set(r.ej, e); }
  fechas.forEach((x) => sem[(new Date(x + 'T12:00').getDay() + 6) % 7]++);
  const ls = [...new Set(fechas.map(lunes))].sort(); let racha = 0, mr = 0, prev = null; for (const l of ls) { racha = prev && dias_(prev, l) === 7 ? racha + 1 : 1; mr = Math.max(mr, racha); prev = l; }
  const prs = rs.reduce((a, r) => a + r.series.filter((s) => s.pr).length, 0);
  // el mayor salto: mejor serie de los dos primeros días contra la mejor de después
  const saltos = [...ej.keys()].map((id) => { const l = rs.filter((r) => r.ej === id).sort((a, b) => a.fecha.localeCompare(b.fecha)), dd = [...new Set(l.map((r) => r.fecha))]; if (dd.length < 3) return null; const m = (x) => x.flatMap(deFuerza).filter((s) => s.kg > 0).reduce((a, s) => !a || e1rm(s.kg, s.reps) + s.reps * 1e-5 > e1rm(a.kg, a.reps) + a.reps * 1e-5 ? s : a, null); const a = m(l.filter((r) => dd.indexOf(r.fecha) < 2)), b = m(l.filter((r) => dd.indexOf(r.fecha) >= 2)); return a && b ? { nombre: ej.get(id).nombre, a, b, s: (e1rm(b.kg, b.reps) / e1rm(a.kg, a.reps) - 1) * 100 } : null; }).filter((x) => x && x.s > 0).sort((a, b) => b.s - a.s);
  const mo = Object.entries(mus).filter((x) => x[0] !== 'otro').sort((a, b) => b[1] - a[1]);
  return { p, rs, fechas, set, series, mus, mo, ej: [...ej.values()].sort((a, b) => b.n - a.n), sem, racha: mr, prs, saltos };
}
/* qué resúmenes hay para enseñar */
function resumenesHay() { const h = hoy(), fs = fechasEntreno(), meses = [...new Set(fs.map((x) => x.slice(0, 7)))].sort().reverse(), an = [...new Set(fs.map((x) => x.slice(0, 4)))].sort().reverse(); return { meses: meses.filter((m) => m < h.slice(0, 7) || fs.filter((x) => x.startsWith(m)).length >= 3), an: an.filter((y) => fs.filter((x) => x.startsWith(y)).length >= 3).filter((y) => y < h.slice(0, 4) || h.slice(5, 7) >= '11') }; }
function tarjetasResumen(todos) {
  const { meses, an } = resumenesHay(); if (!meses.length && !an.length) return ''; const fl = ICO('atras', 'sigue');
  if (!todos && !an.length) return `<button class="res-card" data-res="${meses[0]}"><div class="c"><b>Tu ${nomPeriodo(meses[0])} en un minuto</b><small>El resumen del mes</small></div>${fl}</button>`;
  return `${an.length ? `<button class="res-card" data-res="${an[0]}"><div class="c"><b>Tu ${an[0]} en un minuto</b><small>El resumen de tu año${an[0] === hoy().slice(0, 4) ? ' hasta hoy' : ''}</small></div>${fl}</button>` : ''}
  ${todos && (meses.length || an.length > 1) ? `<div class="seg">${meses.map((m) => `<button data-res="${m}">Resumen de ${nomPeriodo(m)}</button>`).join('')}${an.slice(1).map((y) => `<button data-res="${y}">Tu ${y}</button>`).join('')}</div>` : ''}`;
}
/* en la portada solo sale el que toca y no has visto */
function resumenPendiente() { const h = hoy(), { meses, an } = resumenesHay(), vis = D.resVistos || {}, [y, m, d] = h.split('-').map(Number), ant = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`; if ((m === 12 && d >= 15) && an.includes(String(y)) && !vis[y]) return String(y); if (m === 1 && an.includes(String(y - 1)) && !vis[y - 1]) return String(y - 1); if (d <= 10 && meses.includes(ant) && !vis[ant]) return ant; return null; }


const _barras = (l) => { const mx = Math.max(1, ...l.map((x) => x[1])); return `<div class="r-barras">${l.map(([n, v]) => `<div><span>${esc(n)}</span><i style="width:${Math.max(4, 100 * v / mx)}%"></i><em class="cifra">${v}</em></div>`).join('')}</div>`; };
function _calendario(S) {
  const y = +S.p.slice(0, 4), ms = S.p.length === 4 ? [...Array(12).keys()] : [+S.p.slice(5) - 1];
  return `<div class="r-cal ${ms.length > 1 ? 'anual' : ''}">${ms.map((m) => { const h0 = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate(); return `<div>${'<u></u>'.repeat(h0)}${Array.from({ length: nd }, (_, d) => `<i class="${S.set.has(`${y}-${pad(m + 1)}-${pad(d + 1)}`) ? 'si' : ''}"></i>`).join('')}</div>`; }).join('')}</div>`;
}
/* dos periodos lado a lado: una pieza por entreno */
const _pila = (n, on) => `<div class="r-pila ${on ? 'on' : ''}">${'<i></i>'.repeat(n)}</div>`;
function paginasResumen(S, R) {
  const an = S.p.length === 4, ri = Math.max(0, D.rangoVisto || 0), P = [], nom = an ? S.p : nomPeriodo(S.p), dia = S.sem.indexOf(Math.max(...S.sem));
  P.push({ a: `<div class="g">${an ? 'Este ha sido tu año' : `Así ha ido ${nom}`}</div>`, m: mascHTML('idle', mascEtapa(), 'grande'), b: `<p><b>${plur(S.fechas.length, 'entreno')}</b> y <b>${plur(S.series, 'serie')}</b>.${an && S.p === hoy().slice(0, 4) && hoy().slice(5) < '12-31' ? ' Y aún no ha terminado.' : ''}</p>` });
  P.push({ a: `<div class="g">${S.racha > 1 ? `${S.racha} semanas seguidas viniendo` : 'Cada bloque, un día que fuiste'}</div>`, m: _calendario(S), b: `<p>${S.racha > 1 ? (an ? 'En todas entrenaste al menos un día. ' : 'En todas viniste al menos un día. ') : ''}Tu día es el <b>${['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'][dia]}</b>: ${S.sem[dia]} de tus ${plur(S.fechas.length, 'entreno')}.</p>` });
  if (S.mo.length) P.push({ a: `<div class="g">Lo tuyo: ${nombreGrupo(S.mo[0][0]).toLowerCase()}</div>`, m: _barras(S.mo.map(([g, n]) => [nombreGrupo(g), n])), b: '<p>Series por músculo.</p>' });
  if (an && S.ej.length >= 3) P.push({ a: '<div class="g">Los que más has repetido</div>', m: _barras(S.ej.slice(0, 5).map((e) => [e.nombre, e.n])), b: '<p>Series de cada ejercicio.</p>' });
  if (S.prs || S.saltos.length) { const s = S.saltos[0]; P.push({ a: `<div class="g">${S.prs ? `${S.prs} récord${S.prs > 1 ? 's' : ''}` : 'Tu mayor salto'}</div>`, m: s ? `<div class="r-salto"><small>${esc(s.nombre)}</small><span class="cifra">${f(s.a.kg)} × ${s.a.reps}</span><b class="cifra">${f(s.b.kg)} × ${s.b.reps}</b></div>` : mascHTML('celebrate', mascEtapa(), 'grande'), b: s ? '<p>Tu mayor salto: de los primeros días a tu mejor serie.</p>' : '<p>Tantas veces mejor que nunca.</p>' }); }
  if (!an) { const [y, m] = S.p.split('-').map(Number), ant = datosResumen(m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`); if (ant) { const dif = S.fechas.length - ant.fechas.length; P.push({ a: `<div class="g">${dif > 0 ? `${dif} entreno${dif > 1 ? 's' : ''} más que en ${nomPeriodo(ant.p)}` : dif < 0 ? `${-dif} entreno${dif < -1 ? 's' : ''} menos que en ${nomPeriodo(ant.p)}` : `Igual que en ${nomPeriodo(ant.p)}`}</div>`, m: `<div class="r-pilas">${_pila(ant.fechas.length)}${_pila(S.fechas.length, true)}</div>`, b: `<p>${plur(S.fechas.length, 'entreno')} contra ${ant.fechas.length}. Series: <b>${S.series}</b> contra ${ant.series}.</p>` }); } }
  if (R.hay) P.push({ a: `<div class="g">${an ? 'Acabas en' : 'Ahora mismo eres'} ${RANGOS[ri].n}</div>`, m: capasRango(ri), b: `<p>${(() => { const m = MUS_ORDEN.filter((g) => R.mus[g]).sort((a, b) => R.mus[b].nota - R.mus[a].nota)[0]; return m ? `Tu músculo más avanzado es <b>${nombreGrupo(m).toLowerCase()}</b>, en ${RANGOS[R.mus[m].i].n}.` : ''; })()}${ri < 6 ? ` Lo siguiente es ${RANGOS[ri + 1].n}.` : ''}</p>` });
  P.push({ a: `<div class="g">${an ? `Mi ${S.p}` : `Mi ${nom}`} en el gym</div>`, m: _calendario(S), b: `<p><b>${S.fechas.length}</b> ${S.fechas.length === 1 ? 'entreno' : 'entrenos'} · <b>${S.series}</b> ${S.series === 1 ? 'serie' : 'series'} · <b>${S.prs}</b> ${S.prs === 1 ? 'récord' : 'récords'}</p><button class="btn pri" data-compartir>Compartir</button>`, fin: true });
  return P;
}
function abrirResumen(p) {
  const S = datosResumen(p); if (!S) { toast('Aún no hay entrenos en esas fechas'); return; } const pg = paginasResumen(S, rangos()); let i = -1, tm = 0, t0 = 0, queda = 0, parado = false; const DUR = 7000, an = p.length === 4;
  D.resVistos = { ...(D.resVistos || {}), [p]: hoy() }; guardar();
  const el = abrirPantalla(`<div class="ry">${pg.map(() => '<i><b></b></i>').join('')}</div><button class="cerrar" aria-label="Cerrar">${ICO('mas', 'x45')}</button><div class="hist"></div>`, 'resumen'), bs = [...el.querySelectorAll('.ry b')];
  const cerrar = () => { clearTimeout(tm); el.remove(); removeEventListener('keydown', tecla); pintar(); };
  const tiempo = (ms) => { clearTimeout(tm); t0 = performance.now(); queda = ms; if (!pg[i].fin && !_quieto()) tm = setTimeout(() => ir(i + 1), ms); };
  function ir(n) { if (n < 0) n = 0; if (n >= pg.length) return; i = n; const q = pg[i]; el.querySelector('.hist').innerHTML = `${q.a}<div class="r-m">${q.m}</div>${q.b}`;
    bs.forEach((b, k) => { b.style.transition = 'none'; b.style.width = k < i || (k === i && (q.fin || _quieto())) ? '100%' : '0'; }); if (!q.fin && !_quieto()) requestAnimationFrame(() => requestAnimationFrame(() => { bs[i].style.transition = `width ${DUR}ms linear`; bs[i].style.width = '100%'; }));
    vibrar(8); tiempo(DUR); const c = el.querySelector('[data-compartir]'); if (c) c.onclick = (e) => { e.stopPropagation(); compartir(); }; }
  /* mantener pulsado lo para; un toque corto pasa de página */
  let abajo = 0; el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; abajo = performance.now(); parado = true; clearTimeout(tm); queda -= performance.now() - t0; const b = bs[i]; b.style.width = getComputedStyle(b).width; b.style.transition = 'none'; });
  const suelta = (e) => { if (!parado) return; parado = false; if (performance.now() - abajo < 280 && e.type === 'pointerup') { ir(e.clientX < innerWidth * .3 ? i - 1 : i + 1); return; } if (!pg[i].fin) { bs[i].style.transition = `width ${Math.max(300, queda)}ms linear`; bs[i].style.width = '100%'; tiempo(Math.max(300, queda)); } };
  el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); if (e.key === 'ArrowRight') ir(i + 1); if (e.key === 'ArrowLeft') ir(i - 1); }; addEventListener('keydown', tecla); el.querySelector('.cerrar').onclick = cerrar;
  /* la imagen para stories se dibuja aparte, a 1080 × 1920, siempre sobre carbón: la piedra lo necesita */
  async function imagen() {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d'), marfil = '#F1D9B6', arena = '#E0B986', suave = '#C0AD9B';
    try { await document.fonts.ready; await document.fonts.load('700 100px Sora'); await document.fonts.load('600 60px Inter'); } catch {}
    const carga = async (src) => { const i = new Image(); i.src = src; try { await i.decode(); return i; } catch { return null; } };
    x.fillStyle = '#171513'; x.fillRect(0, 0, 1080, 1920);
    const luz = x.createRadialGradient(540, 840, 0, 540, 840, 760); luz.addColorStop(0, '#5C4433'); luz.addColorStop(.4, '#33271F'); luz.addColorStop(1, '#171513'); x.fillStyle = luz; x.fillRect(0, 0, 1080, 1920);
    const t = (s, xx, y, z, col, w = 700, fam = 'Sora') => { x.font = `${w} ${z}px ${fam}, sans-serif`; x.fillStyle = col; x.fillText(s, xx, y); };
    const logo = await carga('marca/logo-piedra.webp'); if (logo) x.drawImage(logo, 80, 76, 96 * logo.width / logo.height, 96);
    x.letterSpacing = '12px'; t('LABRA', 204, 144, 44, marfil, 600); x.letterSpacing = '0px';
    t(an ? `Mi ${p}` : `Mi ${nomPeriodo(p)}`, 80, 330, 120, marfil); t('en el gym', 80, 420, 60, arena, 600);
    const m = await carga(mascSrc(mascEtapa())); if (m) { const h = 760 * +escalaM(mascEtapa()), w = h * m.width / m.height; x.drawImage(m, 540 - w / 2, 1260 - h, w, h); }
    x.textAlign = 'center'; t(`Nivel ${NIVELES_M[mascEtapa() - 1]}`, 540, 1330, 40, suave, 500, 'Inter'); x.textAlign = 'left';
    // una barra por semana con entrenos
    const sem = new Map(); for (const d of S.fechas) sem.set(lunes(d), (sem.get(lunes(d)) || 0) + 1);
    const l = [...sem.values()].slice(-52), mx = Math.max(...l), paso = 920 / l.length, ancho = Math.min(120, paso * .66);
    l.forEach((n, k) => { const h = 200 * n / mx; x.fillStyle = ['#E0B986', '#B79574', '#8D745E'][k % 3]; x.beginPath(); x.roundRect(80 + k * paso + (paso - ancho) / 2, 1600 - h, ancho, h, Math.min(8, ancho / 2)); x.fill(); });
    [[S.fechas.length, S.fechas.length === 1 ? 'entreno' : 'entrenos'], [S.series, S.series === 1 ? 'serie' : 'series'], [S.prs, S.prs === 1 ? 'récord' : 'récords']].forEach(([a, b], k) => { const xx = [80, 420, 760][k]; t(String(a), xx, 1750, 92, marfil, 700, 'Inter'); t(b, xx, 1808, 40, suave, 500, 'Inter'); });
    return c;
  }
  el._imagen = imagen;
  async function compartir() { (await imagen()).toBlob(async (b) => { const fl = new File([b], `mi-${nomPeriodo(p)}-labra.png`, { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [fl] })) { await navigator.share({ files: [fl] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fl.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast('Imagen guardada'); }, 'image/png'); }
  el._ir = ir; ir(0);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-res]'); if (b) abrirResumen(b.dataset.res); });
