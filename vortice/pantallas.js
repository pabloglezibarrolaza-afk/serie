/* ================= PANTALLAS: Hoy, Rutina, Perfil y elegir ejercicio ================= */
'use strict';
/* iconos del sprite de la marca */
const ICO = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="marca/iconos.svg#${n}"/></svg>`;
const IC = {
  check: ICO('hecho'),
  x: ICO('mas', 'x45'),
  atras: ICO('atras'),
  mas: ICO('mas'),
  lupa: ICO('buscar'),
  sigue: ICO('atras', 'sigue'),
};
/* la escultura dentro de su anillo de avance; en Hoy lleva al Perfil */
const figura = (cls = '') => {
  const t = cls.includes('hv-fig') ? 'button' : 'div';
  return `<${t} class="figura ${cls}" ${t === 'button' ? 'aria-label="Ver tu perfil"' : ''}>${anilloNivel()}<span class="orbe"></span></${t}>`;
};
/* claro u oscuro, a mano en las cuatro pestañas: el icono lo decide el CSS */
const botonTema = () =>
  `<button class="b-chat b-tema" data-cambia-tema aria-label="Cambiar entre claro y oscuro">${ICO('sol', 'sol')}${ICO('luna', 'luna')}</button>`;
const botonChat = () =>
  `<button class="b-chat ${(D.chatNoLeido || 0) > 0 ? 'aviso' : ''}" data-chat aria-label="Preguntar">${ICO('chat')}</button>`;

/* ================= BIENVENIDA (app sin rutina) ================= */
const cajaEnlace =
  () => `<div class="card stack"><p class="texto">Copia el enlace que te han pasado y toca aquí: carga las marcas, el progreso y la rutina.</p><button class="btn pri" id="codPegar">Pegar enlace y cargar</button>
  <div style="display:flex;gap:8px"><input class="ent" id="codIn2" placeholder="o pégalo a mano" autocomplete="off" autocapitalize="off"><button class="btn peq" id="codOk2">Cargar</button></div></div>`;
const logoLinea = () =>
  `<div class="logo-l"><img src="marca/logo-piedra.webp" alt=""><span class="palabra">${NOMBRE_APP.toUpperCase()}</span></div>`;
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
const seriesPorMusculo = (rs) => {
  const o = {};
  for (const r of rs) {
    const g = grupoDe(r.ej, r.nombre);
    o[g] = (o[g] || 0) + normales(r).length;
  }
  return o;
};
function cuerpoTrabajo(el, rs) {
  if (!el) return;
  const o = seriesPorMusculo(rs),
    mx = Math.max(1, ...Object.values(o)),
    ac = _rgb(_css('--musculo')),
    base = _rgb('#8A6A2C');
  ponCuerpo(el, {
    colorDe: (g) => (o[g] ? _aHex(_mez(base, ac, 0.35 + (0.65 * o[g]) / mx)) : ''),
    tocar: (g) => toast(`${nombreGrupo(g)}: ${plur(o[g] || 0, 'serie')}`),
  });
}
function hojaEjHoy() {
  const dia = diaPorId(diaDeHoy());
  if (!dia) return;
  let siempre = false;
  hojaElegir({
    titulo: 'Añadir ejercicio',
    extra: `<div class="chips f"><button class="chip on" data-si="0">Solo hoy</button><button class="chip" data-si="1">Siempre en ${esc(dia.nombre)}</button></div>`,
    puestos: () => ejsHoy(dia).map((x) => x.id),
    atar: () =>
      document.querySelectorAll('[data-si]').forEach(
        (b) =>
          (b.onclick = () => {
            siempre = b.dataset.si === '1';
            document.querySelectorAll('[data-si]').forEach((c) => c.classList.toggle('on', c === b));
          }),
      ),
    elegir: (e) => {
      if (siempre) dia.ejercicios.push(e);
      else
        D.extraHoy = {
          fecha: hoy(),
          dia: dia.id,
          ejercicios: [...(D.extraHoy && D.extraHoy.fecha === hoy() && D.extraHoy.dia === dia.id ? D.extraHoy.ejercicios : []), e],
        };
      D.hoyDia = { fecha: hoy(), dia: dia.id };
      guardar();
      pintar();
      toast(siempre ? `${e.nombre}, añadido a ${dia.nombre}` : `${e.nombre}, solo hoy`);
    },
  });
}

/* ================= ELEGIR UN EJERCICIO =================
   Escribiendo o tocando el cuerpo. Primero salen los que ya haces. Si no existe, se crea y la app propone el músculo. */
function hojaElegir({ titulo, extra = '', elegir, puestos = () => [], atar, cerrarAl = false }) {
  let g = null,
    q = '',
    eq = null;
  const abiertos = new Set();
  abrirHoja(
    `<h1>${titulo}</h1>${extra}<div class="busca">${IC.lupa}<input class="ent" id="bq" placeholder="Busca: press, remo, sentadilla…" autocomplete="off" autocapitalize="off" enterkeyhint="search"></div><div id="bcuerpo"></div><div id="blista"></div>`,
    { alta: true },
  );
  if (atar) atar();
  const acc = () => _css('--ac'),
    opc = (fn, cual) => ({ colorDe: (z) => (z === cual() ? acc() : ''), nombre: 'Toca un músculo', tocar: (z) => z && fn(z) });
  const cuerpo = () => {
    const ya = $('#bcuerpo .c3d');
    if (ya && !q) {
      ponCuerpo(
        ya,
        opc(pon, () => g),
      );
      $('#bcuerpo')
        .querySelectorAll('[data-m]')
        .forEach((b) => b.classList.toggle('on', b.dataset.m === g));
      const p = $('#bcuerpo .texto');
      if (p) p.hidden = !!g;
      return;
    }
    $('#bcuerpo').innerHTML = q
      ? ''
      : `<div class="c3d elegir"></div>${g ? '' : '<p class="texto" style="text-align:center;margin-bottom:10px">Toca un músculo o escribe el nombre</p>'}<div class="chips f" style="justify-content:center">${MUS_ORDEN.map((m) => `<button class="chip ${m === g ? 'on' : ''}" data-m="${m}">${nombreGrupo(m)}</button>`).join('')}</div>`;
    ponCuerpo(
      $('#bcuerpo .c3d'),
      opc(pon, () => g),
    );
    $('#bcuerpo')
      .querySelectorAll('[data-m]')
      .forEach((b) => (b.onclick = () => pon(b.dataset.m)));
  };
  const pon = (m) => {
    g = g === m ? null : m;
    vibrar(10);
    cuerpo();
    lista();
  };
  function lista() {
    const ya = new Set(puestos()),
      mios = ejerciciosConocidos().map((x) => ({ ...x, g: grupoDe(x.id, x.nombre), eq: equipoDe(x.id, x.nombre), mio: true })),
      qf = _fichas(q);
    const mf = mios.filter(
        (x) =>
          (!g || q || x.g === g) &&
          (!q || parecido(qf, { f: _fichas(x.nombre), fa: [..._fichas(x.nombre), ...(fichaEj(x.nombre)?.fa || [])] }) > 0),
      ),
      vistos = new Set(mios.map((x) => _norm(x.nombre)));
    const lf = (q || g ? buscarLista(q, q ? null : g) : []).filter((x) => !vistos.has(x.k)),
      it = (x) => {
        const p = x.id && ya.has(x.id);
        return `<button class="item ${p ? 'puesto' : ''}" data-n="${esc(x.nombre || x.n)}" data-idx="${esc(x.id || '')}"><div class="c"><b>${esc(x.nombre || x.n)}</b><small>${nombreGrupo(x.g)}, ${EQUIPO[x.eq].toLowerCase()}</small></div><span class="mas">${p ? IC.check : IC.mas}</span></button>`;
      };
    const exacto = q && (vistos.has(_norm(q)) || LISTA_EJ.some((e) => e.k === _norm(q)));
    $('#blista').innerHTML = `${
      mf.length
        ? `<h2>Los que ya haces</h2><div class="lista">${mf
            .slice(0, q || g ? 40 : 12)
            .map(it)
            .join('')}</div>`
        : ''
    }${lf.length ? `<h2>${q ? 'De la lista' : nombreGrupo(g)}</h2><div class="lista">${lf.slice(0, 60).map(it).join('')}</div>` : ''}${q && !exacto ? `<button class="btn" id="bnuevo" style="margin-top:14px">Crear «${esc(q.trim())}»</button>` : ''}${
      !q && !g
        ? `<h2>Todos los ejercicios</h2><div class="lista todos">${MUS_ORDEN.map((m) => {
            const l = LISTA_EJ.filter((e) => e.g === m);
            return `<details data-mt="${m}" ${abiertos.has(m) ? 'open' : ''}><summary><b>${nombreGrupo(m)}</b><span>${l.length}</span>${IC.sigue}</summary>${l.map((e) => it(mios.find((x) => _norm(x.nombre) === e.k || (D.ficha || {})[x.id] === e.n) || e)).join('')}</details>`;
          }).join('')}</div>`
        : ''
    }`;
    $('#blista')
      .querySelectorAll('[data-mt]')
      .forEach((d) => (d.ontoggle = () => abiertos[d.open ? 'add' : 'delete'](d.dataset.mt)));
    $('#blista')
      .querySelectorAll('[data-n]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            if (b.classList.contains('puesto')) {
              toast('Ya lo tienes puesto');
              return;
            }
            const x = b.dataset.idx ? null : LISTA_EJ.find((e) => e.n === b.dataset.n);
            tomar({ id: b.dataset.idx || slug(b.dataset.n), nombre: b.dataset.n, g: x?.g, eq: x?.eq, ficha: x?.n });
          }),
      );
    const n = $('#bnuevo');
    if (n)
      n.onclick = () => {
        const l = candidatosEj(q);
        if (l.length) sera(q.trim(), l);
        else crear(q.trim());
      };
  }
  /* antes de crear uno: puede ser uno de la lista con otro nombre */
  function sera(nombre, l) {
    nombre = nombre[0].toUpperCase() + nombre.slice(1);
    $('#bcuerpo').innerHTML = '';
    $('.busca').style.display = 'none';
    $('#blista').innerHTML =
      `<h2>¿«${esc(nombre)}» es alguno de estos?</h2><p class="texto sangria">Se queda con tu nombre y se compara con el ejercicio correcto.</p><div class="lista">${l.map((e) => `<button class="item" data-es="${esc(e.n)}"><div class="c"><b>${esc(e.n)}</b><small>${nombreGrupo(e.g)}, ${EQUIPO[e.eq].toLowerCase()}</small></div>${IC.sigue}</button>`).join('')}</div><div class="stack" style="margin-top:12px"><button class="btn" id="noes">Ninguno, crear el mío</button><button class="btn hueco" id="cno">Volver</button></div>`;
    $('#cno').onclick = () => {
      $('.busca').style.display = '';
      cuerpo();
      lista();
    };
    $('#noes').onclick = () => crear(nombre);
    $('#blista')
      .querySelectorAll('[data-es]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            const x = LISTA_EJ.find((e) => e.n === b.dataset.es),
              ya = ejerciciosConocidos().find((y) => _norm(y.nombre) === _norm(nombre));
            if (ya && puestos().includes(ya.id)) {
              toast('Ya lo tienes puesto');
              return;
            }
            $('.busca').style.display = '';
            $('#bq').value = q = '';
            cuerpo();
            lista();
            tomar({ id: ya ? ya.id : slug(nombre), nombre, g: x.g, eq: x.eq, ficha: x.n });
          }),
      );
  }
  function tomar({ id, nombre, g: gg, eq: ee, ficha }) {
    if (ficha != null) D.ficha = { ...(D.ficha || {}), [id]: ficha };
    if (gg) D.musculos = { ...(D.musculos || {}), [id]: gg };
    if (ee) D.equipo = { ...(D.equipo || {}), [id]: ee };
    const viejo = dias()
      .flatMap((d) => d.ejercicios)
      .find((e) => e.id === id);
    elegir({ id, nombre, series: viejo?.series || 3, reps: viejo?.reps || (gg === 'core' ? '12-15' : '8-12'), notas: '' });
    if (cerrarAl) cerrarHoja();
    else if ($('#blista')) lista();
  }
  function crear(nombre) {
    const fi = fichaEj(nombre),
      rg = GRUPOS.find((x) => x[2].test(sinTilde(nombre)));
    let m = fi?.g || rg?.[0] || null,
      e = equipoDe('', nombre);
    const sabe = !!m;
    nombre = nombre[0].toUpperCase() + nombre.slice(1);
    $('#bcuerpo').innerHTML = '';
    $('.busca').style.display = 'none';
    const pinta = () => {
      $('#blista').innerHTML =
        `<div class="card stack"><div><span class="lab">Nombre</span><input class="ent" id="cnom" value="${esc(nombre)}" maxlength="50"></div><div><span class="lab">${sabe ? 'Músculo: el más probable, cámbialo si no es' : 'Toca en el cuerpo qué músculo trabaja'}</span><div class="c3d elegir"></div><div class="chips f">${MUS_ORDEN.map((x) => `<button class="chip ${x === m ? 'on' : ''}" data-m="${x}" >${nombreGrupo(x)}</button>`).join('')}</div></div><div><span class="lab">Con qué se hace</span><div class="chips f">${Object.entries(
          EQUIPO,
        )
          .map(([k, t]) => `<button class="chip ${k === e ? 'on' : ''}" data-e="${k}" >${t}</button>`)
          .join(
            '',
          )}</div></div></div><div class="stack" style="margin-top:14px"><button class="btn pri" id="cok">Crear y añadir</button><button class="btn hueco" id="cno">Volver a la lista</button></div>`;
      const t = (x) => {
        m = x;
        nombre = $('#cnom').value;
        pinta();
      };
      ponCuerpo(
        $('#blista .c3d'),
        opc(t, () => m),
      );
      $('#blista')
        .querySelectorAll('[data-m]')
        .forEach((b) => (b.onclick = () => t(b.dataset.m)));
      $('#blista')
        .querySelectorAll('[data-e]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              e = b.dataset.e;
              nombre = $('#cnom').value;
              pinta();
            }),
        );
      const vuelve = () => {
        $('.busca').style.display = '';
        $('#bq').value = q = '';
        cuerpo();
        lista();
      };
      $('#cno').onclick = vuelve;
      $('#cok').onclick = () => {
        const n = $('#cnom').value.trim();
        if (!n) {
          toast('Ponle nombre');
          return;
        }
        if (!m) {
          toast('Elige qué músculo trabaja');
          return;
        }
        const ya = ejerciciosConocidos().find((x) => _norm(x.nombre) === _norm(n));
        if (ya && puestos().includes(ya.id)) {
          toast('Ya lo tienes puesto');
          return;
        }
        vuelve();
        tomar({ id: ya ? ya.id : slug(n), nombre: n, g: m, eq: e, ficha: fichaEj(_limpio(n))?.n || '' });
      };
    };
    pinta();
  }
  $('#bq').oninput = (e) => {
    const antes = !!q;
    q = e.target.value;
    if (antes !== !!q) cuerpo();
    lista();
  };
  cuerpo();
  lista();
}

/* ================= RUTINA ================= */
/* lo que trabaja la sesión, sobre el cuerpo entero de frente y de espaldas: cuantas más series, más encendido */
function musSesion(d) {
  const n = {};
  for (const e of d.ejercicios) {
    const g = grupoDe(e.id, e.nombre);
    if (MUS_ORDEN.includes(g)) n[g] = (n[g] || 0) + (+e.series || 0);
  }
  return Object.entries(n)
    .filter((x) => x[1])
    .sort((x, y) => y[1] - x[1] || MUS_ORDEN.indexOf(x[0]) - MUS_ORDEN.indexOf(y[0]));
}
/* la pantalla Rutina y la edición de ejercicios están en perfil.js */

/* ================= PERFIL ================= */
const COLORES = {
  25: 'var(--rango-7)',
  20: 'var(--rango-5)',
  15: 'var(--rango-2)',
  10: 'var(--rango-4)',
  5: 'var(--tx)',
  2.5: 'var(--tx2)',
  1.25: 'var(--rango-3)',
};
/* la pantalla Perfil está en perfil.js */
/* cuanto más arriba, más fuerza */
const escalera = (i) =>
  `<div class="escalera">${RANGOS.map((r, k) => `<div class="${k === i ? 'aqui' : k < i ? 'ya' : ''}">${capasRango(k)}<b>${r.n}</b><small>${k ? `más que el ${PCT_CORTES[k]} %` : 'el punto de partida'}</small></div>`).join('')}</div>`;
const formCuerpo = (extra = '') =>
  `<div class="card"><span class="lab">Tu peso</span><div class="campo"><input id="fcP" inputmode="decimal" placeholder="70" value="${pesoCorporal() ? f(pesoCorporal()) : ''}" aria-label="Tu peso en kilos"><span>kg</span></div>${extra}<span class="lab" style="margin-top:14px">Sexo, para comparar con gente como tú</span><div class="chips f" id="fcS" style="margin:4px 0 14px">${[
    ['h', 'Hombre'],
    ['m', 'Mujer'],
    ['n', 'Prefiero no decirlo'],
  ]
    .map(([k, t]) => `<button class="chip ${D.sexo === k ? 'on' : ''}" data-s="${k}">${t}</button>`)
    .join('')}</div><button class="btn pri" id="fcOk">Ver mi nivel</button></div>`;
/* sin peso ni sexo no hay nivel: se pide donde se vería */
const avisoPeso = () =>
  faltanDatos() && D.regs.length
    ? `<button class="card aviso-g" data-ppeso><span><b>Pon tu peso y verás tu nivel</b><small>Sale de lo que levantas, comparado con gente de tu peso.</small></span>${IC.sigue}</button>`
    : '';
const atarAvisoPeso = (donde) => donde.querySelectorAll('[data-ppeso]').forEach((b) => (b.onclick = () => abrirAjuste('cuerpo')));
/* de la edad se guarda el año en que naces, para que cumplas años solo */
const edadMia = () => (D.nacio ? new Date().getFullYear() - D.nacio : 0);
function ponMedidas(edad, altura) {
  if (edad >= 10 && edad <= 99) D.nacio = new Date().getFullYear() - Math.round(edad);
  if (altura >= 120 && altura <= 230) D.altura = Math.round(altura);
}
function ponCuerpoMio(kg, sexo) {
  D.sexo = sexo;
  if (kg !== pesoCorporal()) {
    D.peso = D.peso.filter((p) => p.fecha !== hoy());
    D.peso.push({ fecha: hoy(), kg });
  }
  recalcularNivel();
  guardar();
}
function atarForm(cierra) {
  const ok = $('#fcOk');
  if (!ok) return;
  let s = D.sexo;
  document.querySelectorAll('#fcS [data-s]').forEach(
    (b) =>
      (b.onclick = () => {
        s = b.dataset.s;
        document.querySelectorAll('#fcS [data-s]').forEach((c) => c.classList.toggle('on', c === b));
      }),
  );
  ok.onclick = () => {
    const v = num($('#fcP').value);
    if (!v || v < 25 || v > 300) {
      toast('Pon tu peso en kilos');
      $('#fcP').focus();
      return;
    }
    if (!s) {
      toast('Elige una de las tres opciones');
      return;
    }
    const nuevoR = faltanDatos();
    if ($('#fcA')) ponMedidas(num($('#fcE').value), num($('#fcA').value));
    ponCuerpoMio(v, s);
    if (cierra) cerrarHoja();
    const sale = nuevoR && !nivelFuerza().sin,
      ensena = sale && !D.revelado;
    if (sale) {
      pestana = 'mas'; // tu nivel, a lo grande
      pfEntra = true;
      scrollTo(0, 0);
    }
    pintar();
    if (ensena) {
      revisarEtapa(true);
      revelacion();
    } else toast(sale ? `Tu nivel: ${nombreNivel()}` : 'Guardado');
    revisarLogros();
  };
}
const reglaRango = (e) =>
  `<div class="regla"><div class="tr">${RANGOS.map((r, k) => `<i style="${k <= e.i ? `background:${RANGOS[e.i].ac}` : ''}"></i>`).join('')}</div>${e.nota0 < e.nota - 0.04 ? `<s style="left:${(e.nota0 / 7) * 100}%"></s>` : ''}<u style="left:${(e.nota / 7) * 100}%"></u></div>`;
function hojaRangoMus(g, volver = null) {
  if (faltanDatos()) {
    toast('Primero pon tu peso');
    return;
  }
  if (nivelFuerza().sin) {
    toast('Sale al completar tu rutina una vez');
    return;
  }
  const m = rangos().mus[g];
  if (!m) {
    toast('Entrena ese músculo para ver su nivel');
    return;
  }
  abrirHoja(
    `<div class="eyebrow">${nombreGrupo(g)}</div><h1 style="color:${RANGOS[m.i].ac}">${RANGOS[m.i].n}</h1><p class="texto" style="margin:4px 4px 14px">Cuentan tus tres mejores ejercicios.</p>
   <div class="stack">${m.ejs.map((e, k) => `<button class="card rej" data-rej="${esc(e.id)}" data-nom="${esc(e.nombre)}"><div class="ej-h"><b>${esc(e.nombre)}</b><b style="color:${RANGOS[e.i].ac}">${RANGOS[e.i].n}</b></div>${reglaRango(e)}<small>${e.reps ? `Haces ${Math.round(e.v)}. La mitad de la gente, ${Math.round(e.normal)} o más.` : `Tu máximo ronda los <b>${f(e.v, 0)} kg</b>. La mitad de la gente de tu peso pasa de <b>${f(e.normal, 0)} kg</b>.`} ${frasePct(e)}${e.falta ? ` Para ${RANGOS[e.i + 1].n}, ${e.falta}.` : ''}${e.doble ? ' Cuenta la mitad: parece la suma de las dos mancuernas.' : ''}${k < 3 ? '' : ' Este no cuenta.'}</small></button>`).join('')}</div>`,
    { volver },
  );
  document
    .querySelectorAll('[data-rej]')
    .forEach((b) => (b.onclick = () => hojaEjercicio(b.dataset.rej, b.dataset.nom, () => hojaRangoMus(g, volver))));
}
const HOJAS = {
  tema: () =>
    `<h1>Aspecto</h1><h2>Estilo</h2><div class="lista">${Object.entries(PIELES)
      .map(
        ([k, x]) =>
          `<button class="item" data-piel-op="${k}"><div class="c"><b>${x.nombre}</b><small>${x.sub}</small></div>${pielPuesta() === k ? '<span class="etq">Puesto</span>' : ''}</button>`,
      )
      .join('')}</div><h2>Claro u oscuro</h2><div class="lista">${Object.entries(TEMAS)
      .map(
        ([k, t]) =>
          `<button class="item" data-tema-op="${k}"><div class="c"><b>${t}</b>${k === 'sistema' ? '<small>Como tengas el móvil</small>' : ''}</div>${(D.aj.tema || 'oscuro') === k ? '<span class="etq">Puesto</span>' : ''}</button>`,
      )
      .join('')}</div>`,
  cuerpo: () => {
    const peso = [...D.peso].sort((a, b) => a.fecha.localeCompare(b.fecha));
    return `<h1>Peso, altura y edad</h1><p class="texto" style="margin:4px 4px 14px">El nivel sale del peso y el sexo. No salen de este móvil.</p>${formCuerpo(`<div class="fc-dos"><div><span class="lab">Altura</span><div class="campo"><input id="fcA" inputmode="numeric" placeholder="175" value="${D.altura || ''}" aria-label="Tu altura en centímetros"><span>cm</span></div></div><div><span class="lab">Edad</span><div class="campo"><input id="fcE" inputmode="numeric" placeholder="25" value="${edadMia() || ''}" aria-label="Tu edad"><span>años</span></div></div></div>`).replace('Ver mi nivel', faltanDatos() && D.regs.length ? 'Ver mi nivel' : 'Guardar')}${peso.length >= 2 ? `<h2>Tu peso</h2><div class="card">${linea(peso.map((p) => ({ x: fCorta(p.fecha), y: p.kg })))}</div>` : ''}`;
  },
  rangos: () => `<h1>Cómo se calcula</h1><div class="stack" style="margin-top:12px">
    <div class="card"><h3>Tu máximo</h3><p class="texto" style="margin-top:6px">Lo que podrías levantar una sola vez, según los kilos y las repeticiones de tu mejor serie.</p></div>
    <div class="card"><h3>Fuerza relativa</h3><p class="texto" style="margin-top:6px">No cuentan los kilos a secas, sino los kilos para lo que pesas. Ese máximo se compara con gente de tu peso y tu sexo en el mismo ejercicio: levantando lo mismo, quien pesa menos tiene más nivel.</p></div>
    <div class="card"><h3>Tu nivel</h3><p class="texto" style="margin-top:6px">Sale al completar la rutina una vez. Es la media de pecho, espalda, hombro, bíceps, tríceps y pierna. No baja por descansar.</p></div>
    <div class="card"><h3>Los niveles</h3><table class="tabla" style="margin-top:8px">${RANGOS.map((r, k) => `<tr><td><b style="color:${r.ac}">${r.n}</b></td><td>${k ? `más que el ${PCT_CORTES[k]} %` : 'el punto de partida'}</td></tr>`).join('')}</table></div>
    <p class="texto" style="padding:0 4px;font-size:14px">Datos públicos de Strength Level. Es orientativo.</p></div>`,
  copia: () =>
    `<h1>Copia de seguridad</h1><p class="texto" style="margin:4px 4px 14px">Todo se guarda <b>solo en este móvil</b>, sin cuentas. Si lo pierdes o borras la app, se va. Mándate una copia de vez en cuando.</p><div class="stack"><button class="btn pri" id="exp">Guardar o enviar copia</button><button class="btn" id="imp">Recuperar una copia</button><button class="btn hueco" id="csv">Exportar a Excel (CSV)</button>${lee(ANTES) ? '<button class="btn hueco" id="deshaz">Volver a lo que tenía antes de poner la copia</button>' : ''}<input type="file" id="impf" accept="application/json,.json" hidden></div>`,
  enlace: () => `<h1>Abrir un enlace de ${NOMBRE_APP}</h1><p class="texto sangria">Para poner una rutina o unos entrenos que te han mandado con un enlace de la app. Si lo que tienes son notas o un Excel, usa «Importar».</p><div style="margin-top:14px">${cajaEnlace()}</div>`,
  descanso: () =>
    `<h1>Descanso entre series</h1><div class="lista" style="margin-top:14px">${[0, 60, 90, 120, 150, 180, 240].map((s) => `<button class="item" data-desc="${s}"><div class="c"><b>${s ? `${Math.floor(s / 60)}:${pad(s % 60)} min` : 'Sin temporizador'}</b></div>${s === D.aj.descanso ? '<span class="etq">Puesto</span>' : ''}</button>`).join('')}</div>`,
  avisos: () =>
    `<h1>Avisos</h1><p class="texto" style="margin:4px 4px 14px">Al acabar el descanso y al conseguir un logro. En iPhone hace falta tener la app en la pantalla de inicio. Con el móvil bloqueado, el del descanso puede no llegar.</p><button class="btn pri" id="avisos">${avisosPuestos() ? 'Ya están activados' : 'Activar avisos'}</button>`,
  calc: () => {
    const l = ejsCalc();
    return `<h1>Calculadoras</h1><h2>Tu máximo en un ejercicio</h2><div class="card"><label class="lab" for="rj">Ejercicio</label><select class="ent" id="rj">${l.map((x) => `<option value="${esc(x.id)}">${esc(x.nombre)}</option>`).join('')}${l.length ? '' : '<option value="">Cualquiera</option>'}</select>
    <div class="form calc3" style="margin-top:12px"><div><label for="rk">Peso</label><input id="rk" inputmode="decimal" placeholder="kg"></div><div><label for="rr">Reps</label><input id="rr" inputmode="numeric" placeholder="reps"></div><div><label for="rq">Te quedaban</label><select id="rq">${[0, 1, 2, 3].map((v) => `<option value="${v}">${textoRir(v)}</option>`).join('')}</select></div></div><div class="res" id="rres"></div></div>
    <h2>Discos por lado</h2><div class="card"><div class="form"><div><label for="dk">Peso total</label><input id="dk" inputmode="decimal" placeholder="kg"></div><div><label for="db">Barra</label><select id="db">${[20, 15, 10, 0].map((b) => `<option value="${b}" ${b === D.aj.barra ? 'selected' : ''}>${b ? b + ' kg' : 'Sin barra'}</option>`).join('')}</select></div></div><div id="dres"></div></div>`;
  },
};
/* ejercicios para la calculadora: los que se hacen con kilos, primero los últimos que has hecho */
function ejsCalc() {
  const u = new Map();
  for (const r of D.regs) if (deFuerza(r).some((s) => s.kg > 0) && !((u.get(r.ej) || '') > r.fecha)) u.set(r.ej, r.fecha);
  return ejerciciosConocidos()
    .filter((e) => u.has(e.id) || equipoDe(e.id, e.nombre) !== 'c')
    .sort((a, b) => (u.get(b.id) || '').localeCompare(u.get(a.id) || ''));
}
const mejorReciente = (id) => {
  const rs = regsDe(id),
    l = rs.length ? deFuerza(rs[rs.length - 1]).filter((s) => s.kg > 0) : [];
  return l.length ? l.reduce((a, s) => (e1s(s) > e1s(a) ? s : a)) : null;
};
const esPrensa = (id, n) => grupoDe(id, n) === 'pierna' && /prensa/.test(sinTilde(n)) && !/gemel/.test(sinTilde(n));
/* prensa: qué parte del máximo es un peso con el que salen r reps (Nuzzo 2024: 13 reps al 80 % y unas 9 al 90 %) */
const pctPrensa = (r) => (r <= 1 ? 1 : r <= 9 ? 1 - (0.1 * (r - 1)) / 8 : 0.9 - (0.1 * (r - 9)) / 4.1);
const pasoDe = (id, n, kg) => porEj(id).paso || (equipoDe(id, n) === 'm' ? (kg < 10 ? 1 : 2) : 2.5);
let deAjustes = false; // ¿se ha entrado desde Ajustes? entonces hay botón de volver
const volverAjustes = () => (deAjustes ? () => abrirAjuste('ajustes') : null);
function abrirAjuste(k) {
  if (k === 'ajustes') deAjustes = false;
  if (k === 'logros') {
    irLogros();
    return;
  }
  if (k === 'importar') {
    hojaImportar();
    return;
  }
  abrirHoja(HOJAS[k](), { volver: k === 'ajustes' ? null : volverAjustes() });
  colocarOrbe();
  const pon = (s, ev, fn) => {
    const e = $(s);
    if (e) e[ev] = fn;
  };
  atarForm(true);
  document.querySelectorAll('[data-aj2]').forEach(
    (b) =>
      (b.onclick = () => {
        deAjustes = true;
        abrirAjuste(b.dataset.aj2);
      }),
  );
  document.querySelectorAll('[data-piel-op]').forEach(
    (b) =>
      (b.onclick = () => {
        D.aj.piel = b.dataset.pielOp;
        guardar();
        aplicarTema();
        pintar();
        abrirAjuste('tema');
      }),
  );
  document.querySelectorAll('[data-tema-op]').forEach(
    (b) =>
      (b.onclick = () => {
        D.aj.tema = b.dataset.temaOp;
        guardar();
        aplicarTema();
        pintar();
        abrirAjuste('tema');
      }),
  );
  pon('#reset', 'onclick', async () => {
    if (!(await pregunta('¿Borrar todo?', 'Tus entrenos, tus pesos y la rutina. No se puede deshacer.', 'Borrar todo'))) return;
    const q = new URLSearchParams(location.search),
      ya = [...new Set([...(D.yaCargados || []), D.cargado, D.rutinaCargada, q.get('cargar'), q.get('rutina')].filter(Boolean))];
    D = { ...nuevo(), yaCargados: ya };
    olvidaCopias();
    pestana = 'entreno';
    guardar();
    aplicarTema();
    cerrarHoja();
    ponerColor(0);
    pintar();
    scrollTo(0, 0);
  });
  document.querySelectorAll('[data-desc]').forEach(
    (b) =>
      (b.onclick = () => {
        D.aj.descanso = +b.dataset.desc;
        D.aj.descansoElegido = true;
        guardar();
        cerrarHoja();
        pintar();
      }),
  );
  document.querySelectorAll('[data-rir]').forEach(
    (b) =>
      (b.onclick = () => {
        D.aj.rir = !D.aj.rir;
        guardar();
        vibrar(8);
        b.setAttribute('aria-checked', D.aj.rir);
      }),
  );
  pon('#csv', 'onclick', exportarCSV);
  pon('#ajNomOk', 'onclick', () => {
    D.quien = $('#ajNom').value.trim();
    guardar();
    abrirAjuste('ajustes');
  });
  pon('#avisos', 'onclick', async () => {
    if (!('Notification' in window)) {
      toast('En iPhone, añádela antes a la pantalla de inicio');
      return;
    }
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      toast('Avisos activados');
      notificar('Avisos activados', 'Salen así.');
    } else toast('Sin permiso para avisar');
    cerrarHoja();
    pintar();
  });
  const r1 = () => {
    const id = $('#rj').value,
      kg = num($('#rk').value),
      r = parseInt($('#rr').value),
      q = +$('#rq').value,
      el = $('#rres');
    if (!(kg > 0) || !(r > 0)) {
      el.innerHTML = '';
      return;
    }
    const n = r + q;
    const nom = nomEj(id, ejsCalc().find((x) => x.id === id)?.nombre || ''),
      m = e1rm(kg, n),
      prensa = esPrensa(id, nom),
      bajo = prensa ? kg / pctPrensa(Math.min(n, 10)) : m,
      paso = pasoDe(id, nom, kg),
      red = (v) => f(Math.max(paso, Math.round(v / paso) * paso));
    const kg2 = subirPeso(kg, id),
      sal = Math.round((kg2 / kg - 1) * 100),
      quedan = Math.max(0, Math.floor(30 * (m / kg2 - 1) + 1e-6));
    el.innerHTML = `<div class="grande">${prensa && f(bajo, 0) !== f(m, 0) ? `${f(bajo, 0)} a ${f(m, 0)}` : f(m, m < 30 ? 1 : 0)} kg</div><p class="texto">Lo que podrías levantar una vez.${prensa ? ' En prensa se aguantan más repeticiones con el mismo peso, por eso es un margen.' : ''}${n > 10 ? ' Cuentan 10 repeticiones como mucho: por encima deja de ser fiable.' : ''}</p>
     <table class="tabla" style="margin-top:8px">${[3, 5, 8, 10].map((k) => `<tr><td>Para ${k} reps</td><td>${red(m / (1 + k / 30))} kg</td></tr>`).join('')}</table>
     <p class="texto" style="margin-top:10px"><b>Siguiente peso: ${f(kg2)} kg.</b> Es un ${sal} % más${quedan ? `: te saldrían unas ${plur(quedan, 'repetición', 'repeticiones')}.` : ': todavía es mucho salto.'}</p>`;
  };
  const rjCambia = () => {
    const b = mejorReciente($('#rj').value);
    $('#rk').value = b ? f(b.kg) : '';
    $('#rr').value = b ? b.reps : '';
    $('#rq').value = b && b.tipo !== 'f' ? Math.min(b.rir || 0, 3) : 0;
    r1();
  };
  pon('#rj', 'onchange', rjCambia);
  pon('#rk', 'oninput', r1);
  pon('#rr', 'oninput', r1);
  pon('#rq', 'onchange', r1);
  if ($('#rj')) rjCambia();
  const dc = () => {
    const t = num($('#dk').value),
      b = +$('#db').value,
      el = $('#dres');
    D.aj.barra = b;
    guardar();
    if (!t) {
      el.innerHTML = '';
      return;
    }
    let l = (t - b) / 2;
    if (l < 0) {
      el.innerHTML = '<p class="texto res">Eso pesa menos que la barra.</p>';
      return;
    }
    const ds = [];
    for (const p of [25, 20, 15, 10, 5, 2.5, 1.25])
      while (l >= p - 1e-9) {
        ds.push(p);
        l -= p;
      }
    el.innerHTML = `<div class="discos"><div class="barra"></div>${ds.map((p) => `<div class="disco" style="background:${COLORES[p]};width:${p >= 10 ? 20 : 12}px;height:${22 + p * 2}px">${p >= 10 ? p : ''}</div>`).join('')}</div><p class="texto">${ds.length ? `Por lado: <b>${ds.map((p) => f(p)).join(' + ')}</b>` : 'Solo la barra.'}${l > 0.01 ? `. Sobran ${f(l * 2)} kg que no se pueden poner` : ''}</p>`;
  };
  pon('#dk', 'oninput', dc);
  pon('#db', 'onchange', dc);
  pon('#exp', 'onclick', async () => {
    const txt = JSON.stringify(D, null, 1),
      nom = `gym-${hoy()}.json`;
    try {
      const fl = new File([txt], nom, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [fl] })) {
        await navigator.share({ files: [fl], title: 'Copia de mi Gym' });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' }));
    a.download = nom;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  pon('#deshaz', 'onclick', async () => {
    if (
      !(await pregunta(
        '¿Volver a lo de antes?',
        'Quita la copia que pusiste y deja tus entrenos como estaban. Lo apuntado después de ponerla se pierde.',
        'Volver a lo de antes',
      ))
    )
      return;
    if (!deshazCopia()) {
      toast('No se ha podido recuperar');
      return;
    }
    aplicarTema();
    cerrarHoja();
    pintar();
    toast(`Como estaba: ${plur(fechasEntreno().length, 'entreno')}`);
  });
  pon('#imp', 'onclick', () => $('#impf').click());
  pon('#impf', 'onchange', async (e) => {
    const fl = e.target.files[0];
    if (!fl) return;
    try {
      const o = JSON.parse(await fl.text());
      if (!esCopia(o)) throw 0;
      if (!(await pregunta('¿Poner esta copia?', 'Sustituye todo lo que tienes ahora en la app.', 'Poner la copia'))) return;
      ponCopia(o);
      aplicarTema();
      cerrarHoja();
      pintar();
      toast(`Copia recuperada: ${plur(fechasEntreno().length, 'entreno')}`);
    } catch {
      toast('Ese archivo no es una copia de la app');
    }
  });
  atarCargar();
  if (ATAR_AJUSTE[k]) ATAR_AJUSTE[k]();
}
