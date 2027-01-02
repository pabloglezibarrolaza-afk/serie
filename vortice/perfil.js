/* ================= PERFIL, RUTINA, CHAT Y ENTRADA ================= */
'use strict';
const NOMBRE_APP = 'Ayron';
const pfMayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const repinta = () => {
  const y = scrollY;
  pintar();
  scrollTo(0, y);
};

/* al entrar desde otra pestaña: la rutina se abre en hoy y en lectura, y la escultura hace su entrada */
let rutW = null,
  rutD = null,
  rutEditar = false,
  pfEntra = false;
document.querySelectorAll('nav.tabs button').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.dataset.t === pestana) return;
    if (b.dataset.t === 'rutina') {
      rutW = rutD = null;
      rutEditar = false;
    }
    if (b.dataset.t === 'mas') pfEntra = true;
  }),
);

/* ================= PERFIL ================= */
const flecha = () => IC.sigue;
/* bajo el nombre del nivel */
function subNivel() {
  const N = nivelFuerza(),
    e = mascEtapa(N);
  if (N.sin === 'rutina') return N.total ? `Completa tu rutina una vez · ${N.hechos} de ${plur(N.total, 'día')}` : 'Sale al completar tu rutina una vez';
  if (N.sin) return 'Mide lo fuerte que estás para lo que pesas';
  return `Nivel ${e} de 7${N.faltan.length ? ' · provisional' : e < 7 ? ` · ${Math.round(100 * avanceNivel(N))} % hacia ${NIVELES_M[e]}` : ''}`;
}
/* lo que se dice debajo de la forma elegida */
function textoForma(k) {
  const N = nivelFuerza();
  if (!N.sin && k === mascEtapa(N)) return textoFalta(true);
  if (k === 1) return `${NIVELES_M[0]}: el punto de partida.`;
  const c = cortesEj('', 'Press banca').c[k - 2];
  return `${NIVELES_M[k - 1]}: más fuerte que el ${PCT_CORTES[k - 1]} % de la gente ${N.sin === 'datos' ? 'de tu peso' : `de ${f(pesoCorporal())} kg`}. En press banca, un máximo de unos ${f(c, 0)} kg.`;
}
/* la constancia no da nivel: tiene su medalla. La última que has ganado o, si no hay, la que viene */
function medallaConstancia() {
  const l = LOGROS.filter((x) => x.fam === 'constancia'),
    s = statsLogros(),
    mia = l.filter((x) => (D.logros || {})[x.id] && x.n).pop(),
    sig = l.find((x) => x.n && !(D.logros || {})[x.id]),
    m = mia || sig;
  return `<button class="logros-res nicho pf-med" data-logros><span class="f"><img class="${mia ? '' : 'no'}" src="${insigniaDe(m)}" alt=""></span><span class="c"><b>${mia ? esc(mia.t) : 'Medalla de constancia'}</b><small>${sig ? `Siguiente: ${esc(sig.t).toLowerCase()}, ${Math.min(sig.m, sig.v(s))}/${sig.m}` : 'Las tienes todas'}</small></span>${flecha()}</button>`;
}
/* el mapa del cuerpo y los siete músculos, cada uno con su nivel */
const musculosNivel = (R = nivelFuerza().sin ? { mus: {} } : rangos()) => `<div class="card fisico"><div id="c3dPerfil" class="nicho cu"></div></div>
    <div class="lista rmus">${MUS_ORDEN.map((g) => {
      const m = R.mus[g];
      return `<button class="item" data-mus3d="${g}"><b>${nombreGrupo(g)}</b><span class="via">${RANGOS.map((r, k) => `<i style="${m && k <= m.i ? `background:${RANGOS[m.i].ac}` : ''}"></i>`).join('')}</span><span class="r">${m ? RANGOS[m.i].n : 'Sin datos'}</span></button>`;
    }).join('')}</div>`;
function atarMusculos(volver) {
  const h = $('#c3dPerfil');
  if (h)
    ponCuerpo(h, {
      colorDe: colorRango(nivelFuerza().sin ? { mus: {} } : rangos()),
      tocar: (g) => {
        vibrar(8);
        hojaRangoMus(g, volver);
      },
    });
  document.querySelectorAll('[data-mus3d]').forEach((b) => (b.onclick = () => hojaRangoMus(b.dataset.mus3d, volver)));
}
function vLogrosPerfil() {
  if (typeof LOGROS === 'undefined') return '';
  const tiene = D.logros || {},
    hechos = LOGROS.filter((l) => tiene[l.id]).sort((a, b) => String(tiene[b.id]).localeCompare(String(tiene[a.id])));
  const prox = typeof cercaLogros === 'function' ? cercaLogros()[0] : null,
    ver = [...hechos, ...LOGROS.filter((l) => !tiene[l.id])].slice(0, 3);
  return `<h2>Logros</h2><button class="logros-res nicho" data-logros><span class="f">${typeof insigniaDe === 'function' ? ver.map((l) => `<img class="${tiene[l.id] ? '' : 'no'}" src="${insigniaDe(l)}" alt="">`).join('') : ''}</span><span class="c"><b>${hechos.length} de ${LOGROS.length}</b><small>${prox ? `Siguiente: ${esc(prox.l.t)}, ${esc(prox.txt)}` : hechos[0] ? esc(hechos[0].t) : 'Se ganan entrenando'}</small></span>${flecha()}</button>`;
}
/* las piezas de Perfil (en la versión sencilla no hay Perfil: ver sencilla.js) */
function piezasPerfil() {
  const N = nivelFuerza(),
    e = mascEtapa(N),
    c = recuento(D),
    obj = D.rutina.objetivo || 4,
    pc = pesoCorporal();
  return {
    cab: () =>
      `<header class="top perfil-cab"><h1>${D.quien ? esc(D.quien) : 'Perfil'}</h1><div class="b-cab">${botonTema()}<button class="pf-ajustes" data-aj="ajustes">Ajustes</button></div></header>`,
    hero: `<section class="pf-hero nicho ${pfEntra ? 'entra' : ''}" aria-label="Tu escultura">${figura('grande')}<h2 class="pf-nivel">${nombreNivel()}</h2><p class="pf-de cifra">${subNivel()}</p></section>${avisoPeso()}`,
    niveles: `<h2>Niveles</h2>
  <div class="pf-formas nicho" role="group" aria-label="Los siete niveles">${NIVELES_M.map((n, k) => `<button data-forma="${k + 1}" class="${nivelFuerza().sin ? 'falta' : k + 1 === e ? 'aqui sel' : k + 1 > e ? 'falta' : ''}" aria-pressed="${k + 1 === e && !nivelFuerza().sin}">${mascHTML(k + 1)}<b>${n}</b></button>`).join('')}</div>
  <p class="pf-falta" id="pfInfo" aria-live="polite">${textoFalta(true)}</p>
  <button class="btn hueco" id="pfCmp">Comparar</button>`,
    constancia: `<button class="pf-const" data-hist-cal aria-label="Ver calendario y entrenos"><span><b class="cifra">${c.entrenos}</b><small>${c.entrenos === 1 ? 'día entrenado' : 'días entrenados'}</small></span><span><b class="cifra">${c.semanas}</b><small>${c.semanas === 1 ? 'semana cumplida' : 'semanas cumplidas'}</small></span><span><b class="cifra">${semanaActual()}/${obj}</b><small>esta semana</small></span></button>`,
    objetivo: `<p class="texto" style="margin-bottom:10px">Entrenos por semana</p><div class="chips f obj-ch">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="chip ${n === obj ? 'on' : ''}" data-obj="${n}" aria-pressed="${n === obj}">${n}</button>`).join('')}</div>`,
    peso: `<button class="enlace" data-aj="cuerpo">${pc ? `Tu peso: ${f(pc)} kg` : 'Apuntar tu peso'}</button>`,
  };
}
function vMas() {
  const p = piezasPerfil();
  return `${p.cab()}
  ${p.hero}
  ${p.niveles}
  <button class="btn pf-preg" data-chat>Preguntar</button>
  <h2>Constancia</h2>
  ${p.constancia}${medallaConstancia()}
  ${vLogrosPerfil()}
  <h2>Objetivo</h2><div class="card">${p.objetivo}${p.peso}</div>`;
}
/* la de ahora y la que viene, a pantalla grande; tocando una se ve sola */
function compararFormas(k) {
  const e = mascEtapa();
  if (!k || k === e) k = e < 7 ? e + 1 : 6;
  const par = [e, k].sort((a, b) => a - b),
    p = document.createElement('div');
  p.className = 'pantalla pf-cmp nicho';
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-label', 'Comparar');
  p.innerHTML = `<div class="pf-cmp-cab"><button class="pf-atras" aria-label="Volver">${IC.atras}</button><b>Comparar</b><span></span></div>
    <div class="pf-cmp-par">${par.map((n) => `<button data-una aria-label="Ver ${NIVELES_M[n - 1]} en grande">${mascHTML(n, '', 'real')}<b>${NIVELES_M[n - 1]}</b><small>${n === e ? 'Ahora' : `Nivel ${n}`}</small></button>`).join('')}</div>
    <p>${textoForma(k)}</p><small class="pf-pista">Toca una para ampliarla</small>`;
  document.body.append(p);
  p.querySelector('.pf-atras').onclick = () => p.remove();
  const caja = p.querySelector('.pf-cmp-par');
  p.querySelectorAll('[data-una]').forEach(
    (b) =>
      (b.onclick = () => {
        const ya = b.classList.contains('sola');
        caja.querySelectorAll('button').forEach((x) => x.classList.remove('sola'));
        caja.classList.toggle('una', !ya);
        b.classList.toggle('sola', !ya);
        p.querySelector('.pf-pista').textContent = ya ? 'Toca una para ampliarla' : 'Toca para volver a las dos';
        vibrar(8);
      }),
  );
  p.querySelector('.pf-atras').focus({ preventScroll: true });
}
/* los siete niveles que se deslizan, con su texto y «Comparar» */
function atarFormas() {
  const e = mascEtapa();
  let sel = e;
  const fila = $('#app .pf-formas'),
    bs = [...fila.children],
    info = $('#pfInfo'),
    cmp = $('#pfCmp');
  const centro = (b) => b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2;
  const elige = (k) => {
    if (k === sel) return;
    sel = k;
    vibrar(6);
    bs.forEach((b, i) => {
      b.classList.toggle('sel', i === k - 1);
      b.setAttribute('aria-pressed', i === k - 1);
    });
    info.textContent = textoForma(k);
  };
  fila.scrollLeft = centro(bs[e - 1]);
  let t,
    tocada = 0;
  fila.onscroll = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      if (Date.now() - tocada < 700) return;
      const m = fila.scrollLeft + fila.clientWidth / 2;
      let k = 0,
        d = 1e9;
      bs.forEach((b, i) => {
        const x = Math.abs(b.offsetLeft + b.offsetWidth / 2 - m);
        if (x < d) {
          d = x;
          k = i;
        }
      });
      elige(k + 1);
    }, 70);
  };
  bs.forEach(
    (b, i) =>
      (b.onclick = () => {
        tocada = Date.now();
        elige(i + 1);
        fila.scrollTo({ left: centro(b), behavior: _quieto() ? 'auto' : 'smooth' });
      }),
  );
  cmp.onclick = () => compararFormas(sel);
}
function aMas() {
  atarFormas();
  document.querySelectorAll('#app [data-aj]').forEach(
    (b) =>
      (b.onclick = () => {
        deAjustes = false;
        abrirAjuste(b.dataset.aj);
      }),
  );
  document.querySelectorAll('#app [data-logros]').forEach((b) => (b.onclick = irLogros));
  document.querySelectorAll('#app [data-obj]').forEach(
    (b) =>
      (b.onclick = () => {
        D.rutina.objetivo = +b.dataset.obj;
        guardar();
        repinta();
      }),
  );
  $('#app [data-hist-cal]').onclick = () => {
    pestana = 'progreso';
    progTiempo = 'historial';
    pintar();
    scrollTo(0, 0);
  };
  pfEntra = false;
}

/* ================= AJUSTES ================= */
HOJAS.ajustes = () => {
  const pc = pesoCorporal(),
    aj = (k, tt, s) =>
      `<button class="item" data-aj2="${k}"><div class="c"><b>${tt}</b>${s ? `<small>${s}</small>` : ''}</div>${IC.sigue}</button>`,
    rir = `<button class="item" data-rir role="switch" aria-checked="${!!D.aj.rir}"><div class="c"><b>Repeticiones en reserva</b><small>Al marcar una serie, apunta cuántas te quedaban</small></div><span class="sw" aria-hidden="true"></span></button>`;
  if (sencilla()) return ajustesSencillos(aj, rir);
  return `<h1>Ajustes</h1><h2>Tú</h2><div class="lista">${aj('nombre', 'Nombre de usuario', D.quien ? esc(D.quien) : 'Sin poner')}${aj('cuerpo', 'Peso, altura y edad', pc ? `${f(pc)} kg${D.sexo ? '' : ', falta el sexo'}` : 'Sin poner')}${aj('fuerza', 'De dónde sale tu nivel', 'Músculo a músculo, con gente de tu peso')}</div>
  <h2>La app</h2><div class="lista">${aj('descanso', 'Descanso entre series', D.aj.descanso ? `${Math.floor(D.aj.descanso / 60)}:${pad(D.aj.descanso % 60)} min` : 'Sin temporizador')}${rir}${aj('tema', 'Aspecto', `${piel().nombre}, ${TEMAS[D.aj.tema || 'oscuro'].toLowerCase()}`)}${aj('version', 'Versión de la app', 'Completa')}${aj('avisos', 'Avisos', avisosPuestos() ? 'Activados' : 'Apagados')}</div>
  <h2>Tus entrenos</h2><div class="lista">${aj('copia', 'Copia de seguridad', 'Viven solo en este móvil')}${aj('importar', 'Importar notas o Excel', 'Pega lo que tenías apuntado y se convierte en entrenos')}${aj('enlace', `Abrir un enlace de ${NOMBRE_APP}`, 'Una rutina o unos entrenos que te han mandado')}</div><h2>Herramientas</h2><div class="lista">${aj('calc', 'Calculadoras', 'Tu máximo en cada ejercicio y los discos')}${aj('guia', 'Cómo funciona')}<a class="item" href="${CASA}index.html"><div class="c"><b>Ver la portada</b></div>${IC.sigue}</a></div><button class="btn peligro" id="reset" style="margin-top:14px">Borrar todo y empezar de cero</button>`;
};
HOJAS.nombre = () =>
  `<h1>Nombre de usuario</h1><p class="texto sangria">Sale al abrir la app y en tu perfil. Se guarda en este móvil, sin cuenta ni correo.</p><input class="ent" id="ajNom" maxlength="24" autocomplete="nickname" aria-label="Nombre de usuario" value="${esc(D.quien || '')}"><button class="btn pri" id="ajNomOk" style="margin-top:12px">Guardar</button>`;
/* de dónde sale el nivel, músculo a músculo */
HOJAS.fuerza = () => {
  const N = nivelFuerza(),
    cab = `<h1>De dónde sale tu nivel</h1><p class="texto sangria">Cada ejercicio se compara con lo que levanta en ese mismo ejercicio la gente de tu peso.</p>`,
    i = N.sin ? -1 : mascEtapa(N) - 1;
  if (N.sin === 'datos') return `${cab}${formCuerpo()}<h2>Los siete niveles</h2>${escalera(-1)}`;
  return `${cab}<div class="card rango-c"><div class="c"><b class="rn">${nombreNivel()}</b><p class="texto">${textoFalta()}</p></div>${capasRango(i)}</div>
    <h2>Por músculo</h2>${musculosNivel()}
    <h2>Los siete niveles</h2>${escalera(i)}<button class="btn hueco" data-aj2="rangos" style="margin-top:12px">Cómo se calcula</button>`;
};
/* lo que hay que enganchar en esas hojas (abrirAjuste lo llama al abrirlas) */
const ATAR_AJUSTE = {
  fuerza: () => {
    const de = deAjustes,
      volver = () => {
      deAjustes = de;
      abrirAjuste('fuerza');
    };
    atarMusculos(volver);
    const y = $('#hoja .escalera .aqui');
    if (y) y.parentNode.scrollLeft = y.offsetLeft - y.parentNode.clientWidth / 2 + y.offsetWidth / 2;
  },
};

/* ================= RUTINA ================= */
const DOW = [1, 2, 3, 4, 5, 6, 0];
const seriesDe = (d) => d.ejercicios.reduce((a, e) => a + (+e.series || 0), 0);
const sinMusculo = (d) => d.ejercicios.filter((e) => grupoDe(e.id, e.nombre) === 'otro');
/* frente y espalda, con lo que se trabaja encendido */
const cuerpoSesion = (d, chips = true) => {
  if (!d.ejercicios.length) return '';
  const m = musSesion(d);
  return `<div class="mus-ses nicho"><div class="rut-cuerpo"><div class="c3d"></div><div class="rut-lados" aria-hidden="true"><span>Frente</span><span>Espalda</span></div></div>${chips && m.length ? `<div class="rut-mus">${m.map(([g, k]) => `<button data-mus="${g}"><b>${nombreGrupo(g)}</b> ${k}<span class="solo-voz"> series, ver ejercicios</span></button>`).join('')}</div>` : ''}</div>`;
};
function pintaSesion(el, d, tocar) {
  if (!el) return;
  const m = Object.fromEntries(musSesion(d)),
    mx = Math.max(1, ...Object.values(m));
  ponCuerpo(el, {
    nombre: Object.keys(m).length
      ? `Trabaja ${Object.keys(m)
          .map((g) => nombreGrupo(g).toLowerCase())
          .join(', ')}`
      : 'Sin músculos asignados',
    colorDe: (g) => (m[g] ? _aHex(_mez(_rgb('#B58A35'), _rgb(_css('--musculo')), m[g] / mx)) : ''),
    tocar: tocar || ((g) => toast(m[g] ? `${nombreGrupo(g)}: ${plur(m[g], 'serie')}` : `${nombreGrupo(g)}: en esta sesión no`)),
  });
}
/* el siguiente día con entreno contando desde el que se está mirando */
function siguienteDesde(w) {
  const sem = semanaRut();
  if (!sem) return null;
  for (let k = 1; k <= 7; k++) {
    const x = (w + k) % 7,
      d = sem[x] && diaPorId(sem[x]);
    if (d) return { d, w: x, k };
  }
  return null;
}
const metaEj = (e, ult) => `${plur(e.series, 'serie')} · ${esc(e.reps)} reps${e.drop ? ' · con bajada de peso' : ''}`;

function vRutina() {
  const l = etapas(),
    sem = semanaRut() || Array(7).fill(''),
    ds = dias(),
    hayS = !!semanaRut(),
    hw = new Date().getDay();
  if (!ds.length) rutEditar = false;
  if (rutW == null && rutD == null) {
    rutW = hayS ? hw : null;
    rutD = hayS ? sem[hw] || null : ds[0]?.id || null;
  }
  if (rutD && !diaPorId(rutD)) rutD = null;
  const d = rutD && diaPorId(rutD),
    di = d ? ds.indexOf(d) : -1,
    nom = D.rutina.nombre || l[l.length - 1].nombre;
  const nSem = hayS ? sem.filter((x) => x && diaPorId(x)).length : D.rutina.objetivo || 4;
  const cab = `<header class="top rut-cab"><div><h1>Mi rutina</h1>${ds.length ? `<p class="sub">${sencilla() ? `${esc(baseRut(nom))} · ` : ''}${plur(nSem, 'día')} por semana${hayS && nSem !== (D.rutina.objetivo || 4) ? `, objetivo ${D.rutina.objetivo || 4}` : ''}</p>` : ''}</div><div class="b-cab">${sencilla() && rutEditar ? '' : botonTema()}${sencilla() && !rutEditar ? botonChat() + botonAjustes() : ''}${ds.length && (!sencilla() || rutEditar) ? `<button class="rut-modo ${rutEditar ? 'on' : ''}" id="rutModo">${rutEditar ? 'Listo' : 'Editar'}</button>` : ''}</div></header>`;
  const cambia = sencilla()
    ? ds.length && !rutEditar
      ? '<div class="sen-par"><button class="btn hueco" id="rutModo">Editar</button><button class="btn hueco" id="rutCambia">Otra rutina</button></div>'
      : ''
    : ds.length || l.length > 1
      ? `<button class="rut-cambia" id="rutCambia"><span><small>Rutina</small><b>${esc(baseRut(nom))}</b></span><em>Cambiar</em>${IC.sigue}</button>`
      : '';
  if (!ds.length)
    return `${cab}${cambia}<div class="card stack rut-vacia"><h3>Todavía no hay rutina</h3><p class="texto">Crea un día (Pierna, Pecho…), mete sus ejercicios y di qué días de la semana toca.</p><button class="btn pri" id="addDia">Crear mi primer día</button><button class="btn hueco" id="rutEjemplo">Elegir una de ejemplo</button></div>${l.length > 1 ? vRutinas(l) : ''}`;

  const semana =
    hayS || rutEditar
      ? `<div class="semana7" role="group" aria-label="Día de la semana">${DOW.map((w) => {
          const x = sem[w] && diaPorId(sem[w]);
          return `<button data-dsem="${w}" class="${rutW === w ? 'on' : ''} ${x ? 'entrena' : ''}" aria-pressed="${rutW === w}" aria-label="${NOM_SEM[w]}: ${x ? esc(x.nombre) : 'descanso'}">${'DLMXJVS'[w]}<i></i></button>`;
        }).join('')}</div>`
      : '';
  const sueltas = ds.filter((x) => !sem.includes(x.id)),
    lista = rutEditar || !hayS ? ds : sueltas;
  const saltos =
    lista.length || rutEditar
      ? `<div class="rut-saltos">${!rutEditar && hayS ? '<p class="texto">Sin día fijo</p>' : ''}<div class="chips f saltos">${lista.map((x) => `<button class="chip ${x.id === rutD ? 'on' : ''}" data-salto="${esc(x.id)}">${esc(x.nombre)}</button>`).join('')}${rutEditar ? '<button class="chip" id="addDia">Añadir un día</button>' : ''}</div></div>`
      : '';
  const titulo = rutW != null ? `${pfMayus(NOM_SEM[rutW])}${rutW === hw ? ', hoy' : ''}` : '';
  let cuerpo;
  if (!d) {
    const px = rutW != null ? siguienteDesde(rutW) : null;
    cuerpo = `<section class="card rut-desc"><div class="rut-desc-t"><div><p class="sub">${titulo}</p><h2>Descanso</h2>${px ? `<p class="texto">Después toca <b>${esc(px.d.nombre)}</b>, ${px.k === 1 && rutW === hw ? 'mañana' : 'el ' + NOM_SEM[px.w]}.</p>` : '<p class="texto">No hay ningún día con sesión puesta.</p>'}</div><span class="rut-desc-m nicho" aria-hidden="true">${mascHTML(mascEtapa(), '', true)}</span></div>
      <button class="btn pri" id="rutAsignar">Asignar sesión</button></section>`;
  } else {
    const otros = sinMusculo(d),
      n = d.ejercicios.length;
    const aviso = otros.length
      ? `<div class="rut-aviso"><p><b>${otros.length === 1 ? 'Sin músculo asignado' : `${otros.length} ejercicios sin músculo asignado`}</b>No se pintan en el cuerpo.</p>${otros.map((e) => `<button data-sinm="${esc(e.id)}"><span>${esc(e.nombre)}</span><b>Elegir músculo</b></button>`).join('')}</div>`
      : '';
    const vacio = n ? '' : '<p class="texto rut-nada">Este día todavía no tiene ejercicios.</p>';
    if (!rutEditar)
      cuerpo = `<div class="rut-dia">${titulo ? `<p class="sub">${titulo}</p>` : ''}<h2>${esc(d.nombre)}</h2><p class="sub">${plur(n, 'ejercicio')} · ${plur(seriesDe(d), 'serie')}</p></div>
      ${cuerpoSesion(d)}${aviso}${vacio}
      ${n ? `<div class="rut-lista">${d.ejercicios.map((e, i) => `<button data-ver="${i}"><span><b>${esc(e.nombre)}</b><small>${metaEj(e, i === n - 1)}</small>${e.notas ? `<small>${esc(e.notas)}</small>` : ''}</span>${IC.sigue}</button>`).join('')}</div>` : ''}
      <button class="rut-anadir" data-aej>${IC.mas}Añadir ejercicio</button>`;
    else
      cuerpo = `${rutW == null ? '' : ''}<div class="card dia-ed" data-di="${di}"><div class="cab"><div class="t"><label class="lab" for="rutNom">Nombre del día</label><input class="nom ent" id="rutNom" value="${esc(d.nombre)}" maxlength="40"><small>${plur(n, 'ejercicio')} · ${plur(seriesDe(d), 'serie')}</small></div></div>${cuerpoSesion(d)}${aviso}${vacio}
      ${d.ejercicios.map((e, i) => `<div class="rut-fila"><div class="rut-mov"><button data-sube="${i}" aria-label="Subir ${esc(e.nombre)}" ${i ? '' : 'disabled'}>${ICO('atras', 'arriba')}</button><button data-baja="${i}" aria-label="Bajar ${esc(e.nombre)}" ${i < n - 1 ? '' : 'disabled'}>${ICO('atras', 'abajo')}</button></div><button class="item" data-ei="${i}"><div class="c"><b>${esc(e.nombre)}</b><small>${metaEj(e, i === n - 1)}</small></div></button><button class="x" data-quita="${i}" aria-label="Quitar ${esc(e.nombre)}">${IC.x}</button></div>`).join('')}
      <button class="anadir" data-aej>${IC.mas}Añadir ejercicio</button>
      <div class="dia-acc">${di ? `<button data-mdia="-1" aria-label="Poner antes ${esc(d.nombre)}">${ICO('atras')}Poner antes</button>` : ''}${di < ds.length - 1 ? `<button data-mdia="1" aria-label="Poner después ${esc(d.nombre)}">Poner después${ICO('atras', 'sigue')}</button>` : ''}<span></span><button data-bdia aria-label="Borrar ${esc(d.nombre)}">${ICO('borrar')}Borrar día</button></div></div>`;
  }
  if (!rutEditar) return `${cab}${cambia}${semana}${!hayS ? saltos : ''}${cuerpo}${hayS ? saltos : ''}`;
  const toca =
    rutW == null
      ? '<p class="texto rut-ayuda">Toca un día de la semana para decir qué sesión va.</p>'
      : `<label class="elige-dia"><span>El ${NOM_SEM[rutW]} toca</span><select data-w="${rutW}"><option value="">Descanso</option>${ds.map((x) => `<option value="${esc(x.id)}" ${sem[rutW] === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label>`;
  return `${cab}<label class="lab" for="rutNombre">Nombre de la rutina</label><input class="ent rut-nombre" id="rutNombre" value="${esc(nom)}" maxlength="30">${semana}${toca}${cuerpo}<h2>Tus sesiones</h2>${saltos}
  <h2>Objetivo</h2><div class="card"><p class="texto" style="margin-bottom:10px">Entrenos por semana</p><div class="chips f obj-ch">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="chip ${n === (D.rutina.objetivo || 4) ? 'on' : ''}" data-obj="${n}" aria-pressed="${n === (D.rutina.objetivo || 4)}">${n}</button>`).join('')}</div></div>${vRutinas(l)}`;
}
const vRutinas = (l) => `<h2>Tus rutinas</h2><div class="lista">${l
  .map((e, i) => {
    const n = fechasEntreno().filter((x) => enRango(x, rangoEtapa(i))).length;
    return `<button class="item" data-etapa="${i}"><div class="c"><b>${esc(e.nombre)}</b><small>Desde ${esc(fechaLarga(i === 0 ? fechasEntreno()[0] || e.desde : e.desde) || 'hoy')}, ${plur(n, 'entreno')}</small></div>${e.actual ? '<span class="etq">Actual</span>' : IC.sigue}</button>`;
  })
  .join('')}</div>
  <button class="btn" id="nuevaRut" style="margin-top:12px">Empezar otra rutina</button><p class="texto" style="margin:10px 4px 0;font-size:14px">La de ahora se guarda con su progreso y podrás comparar las dos.</p>`;
const syncRut = () => {
  D.rutina.orden = dias().map((d) => d.id);
  guardar();
};
function ponDia(w, id) {
  const s = (semanaRut() || Array(7).fill('')).slice();
  s[w] = id;
  D.rutina.semana = s.some(Boolean) ? s : null;
  D.hoyDia = null;
  rutD = id || null;
  rutW = w;
  guardar();
}
function nuevoDia(w = null) {
  let k = 1;
  while (diaPorId('D' + k)) k++;
  D.rutina.dias.push({ id: 'D' + k, nombre: `Día ${dias().length + 1}`, ejercicios: [] });
  if (w != null) ponDia(w, 'D' + k);
  else {
    rutW = null;
    rutD = 'D' + k;
  }
  rutEditar = true;
  syncRut();
  cerrarHoja();
  pintar();
  const n = $('#rutNom');
  if (n) {
    n.scrollIntoView({ block: 'center' });
    n.focus();
    n.select();
  }
}
function hojaAsignar(w) {
  abrirHoja(
    `<h1>Qué toca el ${NOM_SEM[w]}</h1><div class="lista" style="margin-top:14px">${dias()
      .map(
        (d) =>
          `<button class="item" data-pon="${esc(d.id)}"><div class="c"><b>${esc(d.nombre)}</b><small>${plur(d.ejercicios.length, 'ejercicio')} · ${plur(seriesDe(d), 'serie')}</small></div>${IC.sigue}</button>`,
      )
      .join('')}</div><button class="btn hueco" id="ponNuevo" style="margin-top:12px">Crear una sesión nueva</button>`,
  );
  document.querySelectorAll('[data-pon]').forEach(
    (b) =>
      (b.onclick = async () => {
        ponDia(w, b.dataset.pon);
        cerrarHoja();
        pintar();
        toast(`${pfMayus(NOM_SEM[w])}: ${diaPorId(b.dataset.pon).nombre}`);
        const n = (semanaRut() || []).filter((x) => x && diaPorId(x)).length,
          o = D.rutina.objetivo || 4;
        if (
          n > o &&
          (await pregunta(`Ahora tienes ${n} días`, `Tu objetivo semanal es ${o}. ¿Lo subo a ${n}?`, `Subir a ${n}`, `Dejarlo en ${o}`))
        ) {
          D.rutina.objetivo = n;
          guardar();
          pintar();
        }
      }),
  );
  $('#ponNuevo').onclick = () => nuevoDia(w);
}
/* tocar un músculo: con qué ejercicios se trabaja */
function hojaMusculo(d, g) {
  const l = d.ejercicios.filter((e) => grupoDe(e.id, e.nombre) === g),
    k = l.reduce((a, e) => a + (+e.series || 0), 0);
  abrirHoja(
    `<h1>${nombreGrupo(g)}</h1><p class="texto sangria">${l.length ? `${plur(k, 'serie')} en ${esc(d.nombre)}` : `${esc(d.nombre)} no lo trabaja.`}</p>${l.length ? `<div class="lista">${l.map((e) => `<button class="item" data-mej="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="c"><b>${esc(e.nombre)}</b><small>${plur(e.series, 'serie')} · ${esc(e.reps)} reps</small></div>${IC.sigue}</button>`).join('')}</div>` : ''}`,
  );
  document
    .querySelectorAll('[data-mej]')
    .forEach((b) => (b.onclick = () => hojaEjercicio(b.dataset.mej, b.dataset.nom, () => hojaMusculo(d, g))));
}
function hojaSinMusculo(e) {
  abrirHoja(
    `<h1>${esc(e.nombre)}</h1><p class="texto sangria">¿Qué músculo trabaja?</p><div class="chips f">${MUS_ORDEN.map((m) => `<button class="chip" data-pm="${m}">${nombreGrupo(m)}</button>`).join('')}</div>`,
  );
  document.querySelectorAll('[data-pm]').forEach(
    (b) =>
      (b.onclick = () => {
        D.musculos = { ...(D.musculos || {}), [e.id]: b.dataset.pm };
        guardar();
        cerrarHoja();
        repinta();
        toast(`${nombreGrupo(b.dataset.pm)}, guardado`);
      }),
  );
}
function aRutina() {
  const on = (s, fn) => document.querySelectorAll('#app ' + s).forEach((b) => (b.onclick = () => fn(b)));
  on('[data-etapa]', (b) => hojaEtapa(+b.dataset.etapa));
  on('#nuevaRut', hojaNuevaRutina);
  on('#rutCambia', hojaRutinas);
  on('#addDia', () => nuevoDia(dias().length ? null : new Date().getDay()));
  on('#rutEjemplo', () => {
    pestana = 'entreno';
    D.vistoIntro = true;
    guardar();
    pintar();
    scrollTo(0, 0);
  });
  on('#rutModo', () => {
    rutEditar = !rutEditar;
    vibrar(6);
    pintar();
    scrollTo(0, 0);
  });
  on('[data-dsem]', (b) => {
    rutW = +b.dataset.dsem;
    rutD = (semanaRut() || [])[rutW] || null;
    vibrar(6);
    repinta();
  });
  on('[data-salto]', (b) => {
    rutD = b.dataset.salto;
    const w = (semanaRut() || []).indexOf(rutD);
    rutW = w < 0 ? null : w;
    vibrar(6);
    pintar();
    scrollTo(0, 0);
  });
  on('[data-obj]', (b) => {
    D.rutina.objetivo = +b.dataset.obj;
    guardar();
    repinta();
  });
  on('#rutAsignar', () => hojaAsignar(rutW));
  const sel = $('#app .elige-dia select');
  if (sel)
    sel.onchange = () => {
      ponDia(+sel.dataset.w, sel.value);
      repinta();
    };
  const rn = $('#rutNombre');
  if (rn)
    rn.onchange = () => {
      const v = rn.value.trim();
      if (!v) {
        rn.value = D.rutina.nombre || '';
        return;
      }
      D.rutina.nombre = v;
      guardar();
      repinta();
    };
  const d = rutD && diaPorId(rutD);
  if (!d) return;
  pintaSesion($('#app .mus-ses .c3d'), d, (g) => {
    vibrar(8);
    hojaMusculo(d, g);
  });
  on('[data-mus]', (b) => hojaMusculo(d, b.dataset.mus));
  on('[data-sinm]', (b) => hojaSinMusculo(d.ejercicios.find((x) => x.id === b.dataset.sinm)));
  on('[data-ver]', (b) => {
    const e = d.ejercicios[+b.dataset.ver];
    hojaEjercicio(e.id, e.nombre);
  });
  on('[data-aej]', () =>
    hojaElegir({
      titulo: `Añadir a ${esc(d.nombre)}`,
      puestos: () => d.ejercicios.map((x) => x.id),
      elegir: (e) => {
        d.ejercicios.push(e);
        syncRut();
        repinta();
        toast(`${e.nombre}, añadido`);
      },
    }),
  );
  if (!rutEditar) return;
  const mueve = (i, k) => {
    const l = d.ejercicios;
    [l[i], l[i + k]] = [l[i + k], l[i]];
    syncRut();
    vibrar(6);
    repinta();
  };
  on('[data-sube]', (b) => mueve(+b.dataset.sube, -1));
  on('[data-baja]', (b) => mueve(+b.dataset.baja, 1));
  on('[data-quita]', async (b) => {
    const e = d.ejercicios[+b.dataset.quita],
      ws = (semanaRut() || []).map((x, w) => (x === d.id ? NOM_SEM[w] : '')).filter(Boolean);
    if (
      !(await pregunta(
        `¿Quitar ${e.nombre}?`,
        `${ws.length > 1 ? `${d.nombre} se usa ${ws.map((x) => 'el ' + x).join(' y ')}: se quita en todos. ` : `Se quita de ${d.nombre}. `}Su historial se queda.`,
        'Quitar',
      ))
    )
      return;
    d.ejercicios.splice(d.ejercicios.indexOf(e), 1);
    syncRut();
    repinta();
  });
  on('[data-ei]', (b) => hojaEditar(d, +b.dataset.ei));
  on('[data-mdia]', (b) => {
    const l = dias(),
      i = l.indexOf(d),
      j = i + +b.dataset.mdia;
    [l[i], l[j]] = [l[j], l[i]];
    syncRut();
    repinta();
  });
  const nom = $('#rutNom');
  nom.onchange = () => {
    const v = nom.value.trim();
    if (!v) {
      nom.value = d.nombre;
      return;
    }
    d.nombre = v;
    syncRut();
    repinta();
  };
  on('[data-bdia]', async () => {
    if (!(await pregunta(`¿Borrar ${d.nombre}?`, 'Sale de la rutina. Los entrenos que ya hiciste no se tocan.', 'Borrar'))) return;
    D.rutina.dias = dias().filter((x) => x !== d);
    if (D.rutina.semana) {
      D.rutina.semana = D.rutina.semana.map((x) => (x === d.id ? '' : x));
      if (!D.rutina.semana.some(Boolean)) D.rutina.semana = null;
    }
    rutD = rutW = null;
    syncRut();
    pintar();
  });
}
/* todo se puede cambiar: nombre, series, reps, músculo, orden, y quitarlo. El cuerpo cambia al momento */
function hojaEditar(d, i) {
  const e = d.ejercicios[i];
  if (!e) return;
  const ult = i === d.ejercicios.length - 1,
    m = grupoDe(e.id, e.nombre),
    q = equipoDe(e.id, e.nombre);
  abrirHoja(
    `<p class="sub" style="padding:0 4px">${esc(d.nombre)}</p><h1>${esc(e.nombre)}</h1>${cuerpoSesion(d, false)}<p class="texto rut-resumen" aria-live="polite"></p><div class="card"><div class="form"><div class="w"><label for="edN">Nombre</label><input id="edN" value="${esc(e.nombre)}" maxlength="50"></div><div><label for="edS">Series</label><input id="edS" inputmode="numeric" value="${e.series}"></div><div><label for="edR">Repeticiones</label><input id="edR" value="${esc(e.reps)}"></div>
    <div><label for="edM">Músculo</label><select id="edM">${m === 'otro' ? '<option value="">Elige</option>' : ''}${MUS_ORDEN.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${nombreGrupo(x)}</option>`).join('')}</select></div><div><label for="edE">Con qué</label><select id="edE">${Object.entries(
      EQUIPO,
    )
      .map(([k, t]) => `<option value="${k}" ${k === q ? 'selected' : ''}>${t}</option>`)
      .join(
        '',
      )}</select></div><div class="w"><label for="edC">Se compara con</label><select id="edC"><option value="">Con nadie, es mío</option>${MUS_ORDEN.map(
      (x) =>
        `<optgroup label="${nombreGrupo(x)}">${LISTA_EJ.filter((y) => y.g === x)
          .map((y) => `<option ${fichaDe(e.id, e.nombre) === y ? 'selected' : ''}>${esc(y.n)}</option>`)
          .join('')}</optgroup>`,
    ).join(
      '',
    )}</select></div><div class="w"><label for="edT">Nota para ti</label><input id="edT" value="${esc(e.notas || '')}" placeholder="Asiento en el 4, agarre ancho…" maxlength="120"></div></div></div>
   <div class="fila-btn" style="margin-top:12px"><button class="btn" id="edUp" ${i ? '' : 'disabled'}>Mover arriba</button><button class="btn" id="edDo" ${ult ? 'disabled' : ''}>Mover abajo</button></div>
   <div class="chips f" style="margin:12px 0"><button class="chip ${e.drop ? 'on' : ''}" id="edDrop" aria-pressed="${!!e.drop}">Con bajada de peso</button></div>
   <div class="stack"><button class="btn pri" id="edOk">Guardar</button><button class="btn" id="edHist">Ver historial</button><button class="btn peligro" id="edQuitar">Quitar de ${esc(d.nombre)}</button></div>`,
    { alta: true },
  );
  const cuerpo = () => {
    pintaSesion($('#hoja .mus-ses .c3d'), d, () => {});
    $('#hoja .rut-resumen').textContent =
      musSesion(d)
        .map(([g, k]) => `${nombreGrupo(g)} ${k}`)
        .join(' · ') || 'Elige el músculo para verlo en el cuerpo';
  };
  const lee = () => {
    const n = $('#edN').value.trim() || e.nombre,
      s = Math.max(1, Math.min(10, parseInt($('#edS').value) || e.series)),
      mm = $('#edM').value;
    const fa = fichaDe(e.id, e.nombre)?.n || '',
      fn = $('#edC').value;
    if (fn !== fa || (n !== e.nombre && fa)) D.ficha = { ...(D.ficha || {}), [e.id]: fn }; // al cambiarle el nombre sigue siendo el mismo ejercicio
    if (n !== e.nombre) {
      for (const x of [...dias(), ...(D.etapas || []).flatMap((t) => t.rutina?.dias || [])])
        for (const y of x.ejercicios) if (y.id === e.id) y.nombre = n;
      for (const r of D.regs) if (r.ej === e.id) r.nombre = n;
    }
    e.nombre = n;
    e.series = s;
    e.reps = $('#edR').value.trim() || e.reps;
    e.notas = $('#edT').value.trim();
    if (mm) D.musculos = { ...(D.musculos || {}), [e.id]: mm };
    if ($('#edE').value !== q) D.equipo = { ...(D.equipo || {}), [e.id]: $('#edE').value };
    syncRut();
  };
  const alMomento = () => {
    const s = parseInt($('#edS').value),
      mm = $('#edM').value;
    if (s >= 1) e.series = Math.min(10, s);
    if (mm) D.musculos = { ...(D.musculos || {}), [e.id]: mm };
    syncRut();
    cuerpo();
    repinta();
  };
  cuerpo();
  $('#edC').onchange = () => {
    const x = LISTA_EJ.find((y) => y.n === $('#edC').value);
    if (x) {
      $('#edM').value = x.g;
      $('#edE').value = x.eq;
      alMomento();
    }
  };
  $('#edS').oninput = alMomento;
  $('#edM').onchange = alMomento;
  const mueve = (k) => {
    lee();
    d.ejercicios.splice(i, 1);
    d.ejercicios.splice(i + k, 0, e);
    syncRut();
    repinta();
    hojaEditar(d, i + k);
  };
  $('#edUp').onclick = () => mueve(-1);
  $('#edDo').onclick = () => mueve(1);
  $('#edOk').onclick = () => {
    lee();
    cerrarHoja();
    repinta();
    toast('Guardado');
  };
  $('#edHist').onclick = () => {
    lee();
    repinta();
    hojaEjercicio(e.id, e.nombre, () => hojaEditar(d, i));
  };
  $('#edDrop').onclick = () => {
    lee();
    e.drop = !e.drop;
    syncRut();
    repinta();
    hojaEditar(d, i);
  };
  $('#edQuitar').onclick = () => {
    d.ejercicios.splice(i, 1);
    syncRut();
    cerrarHoja();
    repinta();
    toast(`${e.nombre}, fuera. Su historial se queda`);
  };
}

/* ================= CHAT: PREGUNTAR ================= */
const conRed = () => navigator.onLine !== false;
const ponEstado = () => {
  const e = $('#chatEst');
  if (e) e.textContent = iaPendiente ? 'Pensando…' : '';
};
/* la sesión que viene: la de hoy si aún no está hecha */
function sesionQueViene() {
  if (!dias().length) return null;
  const px = hoyDescanso() ? proximoDiaSemana(1) : null;
  return diaPorId(px ? px.dia : diaDeHoy());
}
/* tres preguntas según lo que hay apuntado */
function sugerencias() {
  const d = sesionQueViene();
  if (!d) return ['¿Qué puedo preguntarte?', '¿Cómo subo de nivel?', '¿Cuánto descanso entre series?'];
  const uno = D.sesiones.some((x) => x.fecha === hoy()) ? '¿Qué he hecho hoy?' : hoyDescanso() ? '¿Qué toca después?' : '¿Qué toca hoy?';
  const conHist = d.ejercicios.find((e) => regsDe(e.id).length),
    dos = conHist ? `¿Qué peso pruebo en ${conHist.nombre}?` : '¿Cómo va mi semana?';
  const tres =
    analisis(rangoMes()).ejs.length || D.regs.some((r) => r.fecha >= rangoMes().a && r.series.some((x) => x.pr))
      ? '¿Qué ha mejorado este mes?'
      : fechasEntreno().length
        ? conHist
          ? '¿Cómo va mi semana?'
          : '¿Cómo subo de nivel?'
        : '¿Cómo subo de nivel?';
  return [uno, dos, tres];
}
function rangoMes() {
  const d = new Date(hoy() + 'T12:00');
  d.setDate(d.getDate() - 30);
  return { a: fechaDe(d), b: '9999' };
}
/* respuestas propias de esas preguntas, sin conexión */
function respuestaExtra(n) {
  if (/peso pruebo/.test(n)) {
    const d = sesionQueViene(),
      l = ejerciciosConocidos(),
      e =
        l.filter((x) => n.includes(sinTilde(x.nombre))).sort((a, b) => b.nombre.length - a.nombre.length)[0] ||
        (d && d.ejercicios.find((x) => regsDe(x.id).length));
    if (!e || !regsDe(e.id).length)
      return {
        t: 'Todavía no tengo ninguna serie tuya de eso. Empieza con un peso con el que llegues justo a las repeticiones.',
        a: 'pensar',
      };
    const enRut = dias()
        .flatMap((x) => x.ejercicios)
        .find((x) => x.id === e.id) || { reps: '' },
      u = regsDe(e.id).at(-1),
      sg = sugerir(enRut, u);
    return {
      t: `En ${e.nombre}, la última vez (${fCorta(u.fecha)}) hiciste ${listaSeries(u)}.\nPrueba ${sg.kg > 0 ? `${f(sg.kg)} kg × ${sg.reps}` : `${sg.reps} repeticiones`}${sg.subir ? ', que ya llegaste al tope de repeticiones' : ''}. Si no sale limpio, quédate en lo de la última vez.`,
      a: 'pesa',
    };
  }
  if (/mejorado este mes/.test(n)) {
    const rg = rangoMes(),
      a = analisis(rg),
      sube = a.ejs
        .filter((e) => e.sube >= 1)
        .sort((x, y) => y.sube - x.sube)
        .slice(0, 3),
      prs = D.regs.filter((r) => r.fecha >= rg.a && r.series.some((x) => x.pr));
    const t = [
      sube.length ? `En los últimos 30 días, lo que más ha subido:\n${sube.map((e) => `· ${e.nombre}: ${pct(e.sube)}`).join('\n')}` : '',
      prs.length ? `Récords en ese tiempo: ${[...new Set(prs.map((r) => r.nombre))].slice(0, 4).join(', ')}.` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
    return {
      t:
        t ||
        (a.ejs.length
          ? 'En los últimos 30 días vas parecido: ningún ejercicio ha subido todavía.'
          : 'Aún no hay datos suficientes de este mes para compararlo.'),
      a: 'feliz',
    };
  }
  if (/(que toca despues|cuando vuelvo)/.test(n)) return { t: infoHoy(), a: 'pesa' };
  if (/que he hecho hoy/.test(n)) return { t: resumenDia(hoy()), a: 'pensar' };
  if (/(subo de nivel|gano niveles|como subo)/.test(n))
    return {
      t: `Levantando más: tu nivel compara tus marcas con las de gente de tu peso. ${textoFalta()}`,
      a: 'feliz',
    };
  return null;
}
function vBicho() {
  D.chat = D.chat || [];
  if (/^(Buenas|Hola)?,? ?soy /i.test(D.chat[0]?.txt || '')) D.chat.shift(); // el saludo de versiones de antes
  return `<div class="chat-vista ${D.chat.length ? '' : 'sin-msg'}">
    <div class="chat-cab"><button class="volver" id="chatVolver" aria-label="Volver">${IC.atras}</button><span class="chat-figura nicho" aria-hidden="true"><span class="orbe"></span></span><div class="chat-tit"><h1>Preguntar</h1><p class="chat-est" id="chatEst" role="status">${iaPendiente ? 'Pensando…' : ''}</p></div></div>
    <div class="chat-lista" id="chatLista">${D.chat.length ? D.chat.slice(-80).map(burbujaChat).join('') : `<div class="chat-nada">${mascHTML(mascEtapa(), 'grande', true)}<p class="texto">Pregunta qué toca, qué peso poner o cómo vas.</p></div>`}${iaPendiente ? ESCR : ''}</div>
    <div class="chat-sug" id="chatSug">${sugerencias()
      .map((s) => `<button type="button" data-sug="${esc(s)}">${esc(s)}</button>`)
      .join('')}</div>
    <form class="chat-caja" id="chatForm" autocomplete="off"><input id="chatIn" aria-label="Escribe tu pregunta" placeholder="Escribe tu pregunta" enterkeyhint="send"><button aria-label="Enviar">${ICO('atras', 'sube-i')}</button></form>
  </div>`;
}
function aBicho() {
  document.body.classList.add('en-chat');
  D.chatNoLeido = 0;
  guardar();
  marcarNoLeido();
  const lista = $('#chatLista');
  lista.scrollTop = lista.scrollHeight;
  bichoGrande = orbe;
  orbe.forma(iaPendiente ? 'pensar' : 'esfera');
  $('#chatVolver').onclick = () => {
    salirBicho();
    pestana = vuelta;
    pintar();
    window.scrollTo(0, 0);
  };
  $('#chatForm').onsubmit = (ev) => {
    ev.preventDefault();
    const inp = $('#chatIn'),
      v = inp.value.trim();
    if (!v) return;
    if (enviarChat(v)) inp.value = '';
  };
  document.querySelectorAll('[data-sug]').forEach((b) => (b.onclick = () => enviarChat(b.dataset.sug, true)));
}
function respuestaBicho(t, a) {
  iaPendiente = false;
  $('#escr')?.remove();
  anadirMsg('b', t);
  animGrande(a);
  ponEstado();
  const s = $('#chatSug');
  if (s) {
    s.innerHTML = sugerencias()
      .map((x) => `<button type="button" data-sug="${esc(x)}">${esc(x)}</button>`)
      .join('');
    s.querySelectorAll('[data-sug]').forEach((b) => (b.onclick = () => enviarChat(b.dataset.sug, true)));
  }
  if (pestana !== 'bicho') {
    D.chatNoLeido = (D.chatNoLeido || 0) + 1;
    guardar();
    marcarNoLeido();
    toast('Ya tienes la respuesta en Preguntar');
  }
}
/* rapida: las preguntas sugeridas se contestan al momento con lo apuntado, sin IA */
function enviarChat(v, rapida) {
  if (iaPendiente) {
    toast('Espera, que aún estoy con lo de antes');
    return false;
  }
  $('.chat-nada')?.remove();
  $('.chat-vista')?.classList.remove('sin-msg');
  anadirMsg('yo', v);
  D.ultHablado = Date.now();
  calmarBicho(false);
  contesta(v, rapida);
  return true;
}
function contesta(v, rapida) {
  iaPendiente = true;
  const l = $('#chatLista');
  if (l) {
    l.insertAdjacentHTML('beforeend', ESCR);
    l.scrollTop = l.scrollHeight;
  }
  ponEstado();
  try {
    bichoGrande && orbe.forma('pensar');
  } catch {}
  const local = () => {
    const r = responder(v);
    setTimeout(() => respuestaBicho(r.t, r.a), 400);
  };
  /* siempre la IA; sin red (o si falla), lo que sepa el móvil, sin decir nada */
  if (!IA_URL || !conRed() || (rapida && !responder(v).def)) {
    local();
    return;
  }
  const animDe = (t) =>
    /(récord|brutal|bestia|genial|enhorabuena|bien hecho)/i.test(t) ? 'estrella' : /(dolor|lesión|para)/i.test(t) ? 'pensar' : 'feliz';
  preguntarIA()
    .catch(() => new Promise((ok) => setTimeout(ok, 1500)).then(() => preguntarIA())) // un segundo intento por si fue la cobertura
    .then((t) => {
      respuestaBicho(t, animDe(t));
    })
    .catch(() => local());
}

/* ================= ENTRADA: tres pasos, se desliza o se pulsa, y siempre se puede saltar ================= */
const PASOS_INTRO = [
  [
    'Apunta cada serie',
    'La app te propone el peso y las repeticiones según tu último entreno. Si lo has hecho, tocas el ✓; si no, lo cambias.',
  ],
  ['Mira si mejoras', 'En Progreso tienes tus récords, cuánto sube cada ejercicio y qué músculos has trabajado.'],
  ['Tu escultura', 'Al completar tu rutina una vez descubres tu nivel: lo fuerte que estás para lo que pesas. Descansar no resta.'],
];
function vIntro() {
  const art = [
    '<div class="card ej i-ej" aria-hidden="true"><div class="ej-h"><h3>Press banca</h3><span class="cuenta">1/3</span></div><div class="series">' +
      [
        [60, 10, 1],
        [60, 10, 0],
        [60, 10, 0],
      ]
        .map(
          ([k, r, h], i) =>
            `<div class="fila ${h ? 'hecha' : i === 1 ? 'sig' : ''}"><span class="n">${i + 1}</span><div class="campo"><input disabled value="${k}"><span>kg</span></div><div class="campo"><input disabled value="${r}"><span>reps</span></div><span class="ok">${IC.check}</span></div>`,
        )
        .join('') +
      '</div></div>',
    '<div class="intro-cuerpo"></div>',
    `<div class="intro-niveles">${NIVELES_M.map((n, k) => `<figure>${mascHTML(k + 1)}<figcaption>${n}</figcaption></figure>`).join('')}</div>`,
  ];
  return `<section class="intro nicho" aria-label="Introducción"><div class="i-top"><button class="i-atras" aria-label="Paso anterior" disabled>${IC.atras}</button>${logoLinea()}<button class="i-saltar">Saltar</button></div>
    <div class="i-pista">${PASOS_INTRO.map(([t, p], k) => `<div class="i-paso"><div class="i-arte">${art[k]}</div><h1>${t}</h1><p>${p}</p></div>`).join('')}</div>
    <div class="i-puntos" aria-hidden="true"><i class="on"></i><i></i><i></i></div><button class="btn pri i-sig">Siguiente</button></section>`;
}
HOJAS.guia = () =>
  `<h1>Cómo funciona</h1>${[...PASOS_INTRO, ['Dónde se guarda', 'En este móvil, sin cuenta. Si cambias de móvil o borras los datos del navegador, se pierde: haz una copia en Ajustes, «Copia de seguridad».'], ['Bajada de peso', 'Es opcional. Acabas una serie, quitas peso y sigues sin descansar. Se guarda con ↓ y suma a los kilos movidos, pero no cuenta como serie, ni para récords, ni para tu fuerza.']].map(([t, p]) => `<div class="card" style="margin-top:10px"><h3>${t}</h3><p class="texto">${p}</p></div>`).join('')}`;
/* quien entra ya con sus datos también ve los tres pasos, encima de Hoy */
function introEncima() {
  document.querySelector('.pantalla')?.remove();
  const p = document.createElement('div');
  p.className = 'pantalla pt-intro';
  p.innerHTML = vIntro();
  document.body.append(p);
  aIntro(() => p.remove());
}
function aIntro(cierra) {
  const pista = $('.i-pista'),
    sig = $('.i-sig'),
    atras = $('.i-atras');
  let k = 0;
  const fin = () => {
    D.vistoIntro = true;
    guardar();
    if (cierra) cierra();
    revelaPendiente();
    pintar();
    scrollTo(0, 0);
    if (D.quien === undefined) entrada(true);
  };
  const pon = (n) => {
    k = n;
    document.querySelectorAll('.i-puntos i').forEach((p, i) => p.classList.toggle('on', i === k));
    sig.textContent = k === 2 ? 'Empezar' : 'Siguiente';
    atras.disabled = !k;
  };
  const ir = (n) => {
    pon(n);
    pista.scrollTo({ left: n * pista.clientWidth, behavior: _quieto() ? 'auto' : 'smooth' });
  };
  let t;
  pista.onscroll = () => {
    clearTimeout(t);
    t = setTimeout(() => {
      const n = Math.round(pista.scrollLeft / pista.clientWidth);
      if (n !== k) pon(n);
    }, 90);
  };
  sig.onclick = () => (k === 2 ? fin() : ir(k + 1));
  atras.onclick = () => ir(Math.max(0, k - 1));
  $('.i-saltar').onclick = fin;
  /* el cuerpo de ejemplo: un día de pecho y espalda */
  const c = $('.intro-cuerpo');
  if (c)
    ponCuerpo(c, {
      nombre: 'Cuerpo de frente y de espaldas con pecho y espalda marcados',
      colorDe: (g) => (g === 'pecho' || g === 'espalda' ? _css('--musculo') : ''),
    });
}
