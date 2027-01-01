'use strict';
// ================= CONSEJOS DEL BICHO =================
// ================= EL BICHO: chat con cerebro propio (sin internet, con tus datos) =================
const nombreBicho = () => (D.aj.nombreBicho || '').trim() || '';
const PALABRAS_VACIAS = new Set(
  'el la los las un una unos unas de del al en y o que me mi mis tu tus te se lo le les por para con como cuanto cuanta cuantos cuantas cual cuales hoy ayer he has ha hemos voy vas va hago hice hizo esta este esto estoy estas eso ese esa muy mas menos pero ya si no yo tú tu es son ser fue era hay oye bicho dime sabes puedes quiero quieres algo cosa cosas tengo tienes mucho poco bien mal tal sobre semana dia dias'.split(
    ' ',
  ),
);
const MUSCULOS = [
  ['pecho', /pecho|pectoral/],
  ['espalda', /espalda|dorsal/],
  ['pierna', /pierna|cuadricep|gluteo|culo|femoral|isquio|gemelo/],
  ['hombro', /hombro|deltoid/],
  ['biceps', /bicep/],
  ['triceps', /tricep/],
  ['core', /abdom|abs\b|\bcore|tableta/],
];
const DIAS_SEM = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const MESES_N = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};
function ejerciciosConocidos() {
  const m = new Map();
  for (const r of D.regs) if (r.series.length) m.set(r.ej, nomEj(r.ej, r.nombre));
  for (const d of dias()) for (const e of d.ejercicios) if (!m.has(e.id)) m.set(e.id, e.nombre);
  return [...m].map(([id, nombre]) => ({ id, nombre }));
}
function buscarEjercicio(q) {
  const toks = sinTilde(q)
    .replace(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !PALABRAS_VACIAS.has(t));
  if (!toks.length) return null;
  let mejorE = null,
    mejorP = 0;
  for (const e of ejerciciosConocidos()) {
    const n = sinTilde(e.nombre)
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/);
    let p = 0;
    for (const t of toks)
      if (n.some((w) => w.length >= 3 && (w.startsWith(t.slice(0, 5)) || t.startsWith(w.slice(0, 5))))) p += t.length >= 5 ? 2 : 1;
    if (p > mejorP) {
      mejorP = p;
      mejorE = e;
    }
  }
  return mejorP >= 2 ? mejorE : null;
}
function fechaDeTexto(q) {
  const h = new Date(hoy() + 'T12:00'),
    n = sinTilde(q);
  if (/\bayer\b/.test(n)) {
    h.setDate(h.getDate() - 1);
    return fechaDe(h);
  }
  if (/\bhoy\b/.test(n) && /(hice|he hecho|entrene|llevo)/.test(n)) return hoy();
  let m = n.match(
    /\b(\d{1,2})\s*(?:de\s*)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)/,
  );
  if (m) return `${h.getFullYear()}-${pad(MESES_N[m[2]])}-${pad(+m[1])}`;
  m = n.match(/\b(\d{1,2})\/(\d{1,2})\b/);
  if (m) return `${h.getFullYear()}-${pad(+m[2])}-${pad(+m[1])}`;
  const ds = DIAS_SEM.findIndex((d) => new RegExp(`\\b(el )?${d}\\b`).test(n));
  if (ds >= 0 && /(hice|entrene|que tal|el )/.test(n)) {
    const d = new Date(h);
    do d.setDate(d.getDate() - 1);
    while (d.getDay() !== ds);
    return fechaDe(d);
  }
  return null;
}
const listaSeries = (r) =>
  r.series
    .map(
      (x) =>
        `${x.drop ? 'bajada a ' : ''}${x.kg > 0 ? f(x.kg) + '×' : ''}${x.reps}${esCal(x) ? ' (calentamiento)' : x.tipo === 'f' ? ' (al fallo)' : ''}${x.pr ? ' (récord)' : ''}`,
    )
    .join(' · ');
function resumenDia(fecha) {
  const rs = D.regs.filter((r) => r.fecha === fecha && r.series.length);
  const nf = new Date(fecha + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!rs.length) return `${nf[0].toUpperCase() + nf.slice(1)}: no hay nada apuntado.`;
  const d = { nombre: nombreDia(rs[0].dia, fecha) };
  const prs = rs.filter((r) => r.series.some((x) => x.pr)).length;
  return (
    `El ${nf} hiciste ${d ? d.nombre.toLowerCase() : 'esto'}:\n` +
    rs.map((r) => `· ${nomEj(r.ej, r.nombre)}: ${listaSeries(r)}`).join('\n') +
    (prs ? `\n\nY ${prs} récord${prs > 1 ? 's' : ''} (marcados). Nada mal.` : '')
  );
}
function infoEjercicio(e) {
  const rs = regsDe(e.id);
  if (!rs.length) return `${e.nombre} lo tienes en la rutina pero aún no lo has apuntado nunca. Hazlo y te cuento.`;
  const m = mejor(e.id),
    u = rs[rs.length - 1],
    A = analisis(),
    x = A.ejs.find((y) => y.id === e.id);
  const enRut = dias()
      .flatMap((d) => d.ejercicios)
      .find((y) => y.id === e.id),
    sg = enRut ? sugerir(enRut, ultima(e.id)) : null;
  let t = `${e.nombre}:\n· Tu mejor serie: ${m.kg > 0 ? `${f(m.kg)} kg × ${m.reps}` : `${m.reps} reps`}${m.fecha ? ` (${fCorta(m.fecha)})` : ''}`;
  if (m.kg > 0) t += `\n· 1RM estimado: ${f(m.e1, 0)} kg`;
  t += `\n· Última vez (${fCorta(u.fecha)}): ${listaSeries(u)}`;
  if (x)
    t += `\n· Desde el ${fCorta(x.desde)} ${plano(x.sube) ? 'te mantienes' : `has ${x.sube > 0 ? 'subido' : 'bajado'} un ${pct(x.sube)}`}`;
  if (sg) t += `\n· La próxima vez: ${f(sg.kg)} kg × ${sg.reps}${sg.subir ? ' (toca subir peso)' : ''}`;
  if (x && x.ds.length >= 3) {
    const k = x.ds.slice(-3).map((y) => y.kg);
    if (k[0] === k[1] && k[1] === k[2]) t += `\n\nLlevas 3 sesiones con ${f(k[0])} kg. Busca una rep más en cada serie antes de subir.`;
  }
  return t;
}
function infoMusculo(g) {
  const A = analisis(),
    G = A.grupos.find((x) => x.g === g),
    nom = nombreGrupo(g).toLowerCase();
  if (!G) return `De ${nom} no tengo datos suficientes todavía. Necesito al menos un par de semanas del mismo ejercicio.`;
  const top = G.ejs[0],
    peor = G.ejs[G.ejs.length - 1],
    pos = A.grupos.indexOf(G) + 1;
  let t = `En ${nom} llevas un ${pct(G.sube)} de fuerza, unos ${pct(G.mes)} al mes. Es tu músculo número ${pos} de ${A.grupos.length} en subida.`;
  t += `\n· Lo que más tira: ${top.nombre} (${pct(top.sube)})`;
  if (G.ejs.length > 1) t += `\n· Lo que menos: ${peor.nombre} (${pct(peor.sube)})`;
  t += G.sube >= 20 ? '' : G.sube >= 5 ? '' : '\n\nAquí has subido poco. Prueba otro rango de repeticiones o una serie más.';
  return t;
}
function infoGeneral() {
  const A = analisis(),
    n = fechasEntreno().length;
  if (!n) return 'Todavía no has apuntado nada. Apunta tu primer entreno y empiezo a llevarte las cuentas.';
  if (!A.ejs.length) return `Llevas ${n} entreno${n > 1 ? 's' : ''}. Con un par de semanas más ya te digo cuánto subes.`;
  const top = A.grupos[0],
    bot = A.grupos[A.grupos.length - 1];
  return `Desde el ${fCorta(A.desde)} ${plano(A.sube) ? 'tu fuerza se mantiene' : `has ${A.sube > 0 ? 'subido' : 'bajado'} un ${pct(A.sube)} de media (unos ${pct(A.mes)} al mes)`} en ${plur(n, 'entreno')}.\n· Lo que más sube: ${top.nombre.toLowerCase()} (${pct(top.sube)})\n· Lo más lento: ${bot.nombre.toLowerCase()} (${pct(bot.sube)})\n\n${A.mes >= 8 ? 'Es un ritmo alto.' : A.mes >= 3 ? 'Es un ritmo normal.' : 'Es un ritmo lento. Suele venir de dormir o comer poco, o de quedarse corto de repeticiones.'}`;
}
function infoHoy() {
  if (hoyDescanso()) {
    const px = proximoDiaSemana(1),
      pd = px && diaPorId(px.dia);
    return `Hoy descansas.${pd ? ` ${px.k === 1 ? 'Mañana' : 'El ' + NOM_SEM[px.w]} toca ${pd.nombre.toLowerCase()}.` : ''}`;
  }
  const dia = diaPorId(diaDeHoy());
  if (!dia) return 'No tienes rutina montada. Ve a Rutina y crea tus días.';
  const cerrada = D.sesiones.find((x) => x.fecha === hoy());
  let t = `${cerrada ? `Hoy ya has hecho ${diaPorId(cerrada.dia)?.nombre.toLowerCase() || 'tu entreno'}. Lo siguiente sería` : 'Hoy toca'} ${dia.nombre.toLowerCase()}:\n`;
  t += dia.ejercicios
    .map((e) => {
      const sg = sugerir(e, ultima(e.id));
      return `· ${e.nombre}: ${sg ? `${f(sg.kg)} kg × ${sg.reps}${sg.subir ? ' ↑' : ''}` : `${e.series} × ${e.reps}`}`;
    })
    .join('\n');
  return t + '\n\nLos que llevan ↑ suben de peso.';
}
function infoSemana() {
  const sem = semanaActual(),
    obj = D.rutina.objetivo || 4,
    l = lunes(hoy()),
    series = nSeries(D.regs.filter((r) => r.fecha >= l));
  return `Esta semana llevas ${sem} de ${plur(obj, 'entreno')} y ${plur(series, 'serie')}.${sem >= obj ? ' Semana cumplida.' : ` Te falta${obj - sem > 1 ? 'n' : ''} ${obj - sem}.`}`;
}
function infoRecords() {
  const l = [];
  for (const r of [...D.regs].reverse())
    for (const x of r.series)
      if (x.pr && l.length < 6) l.push(`· ${nomEj(r.ej, r.nombre)}: ${x.kg > 0 ? f(x.kg) + ' kg × ' : ''}${x.reps} (${fCorta(r.fecha)})`);
  return l.length
    ? `Tus últimos récords:\n${l.join('\n')}`
    : 'Aún no hay récords. Salen al repetir un ejercicio con más peso o más repeticiones.';
}
function infoEstancados() {
  const A = analisis(),
    l = A.ejs.filter((e) => e.ds.length >= 3 && e.ds.slice(-3).every((x) => x.v <= e.ds[e.ds.length - 3].v + 0.5)).slice(0, 5);
  return l.length
    ? `Llevan 3 sesiones sin subir:\n${l.map((e) => `· ${e.nombre}`).join('\n')}\n\nPrueba una repetición más por serie.`
    : 'Ahora mismo no hay nada estancado.';
}
function responder(txt) {
  const n = sinTilde(txt).trim(),
    A = () => analisis();
  if (!n) return { t: '…', a: 'pensar' };
  const extra = respuestaExtra(n);
  if (extra) return extra; // las preguntas sugeridas (perfil.js)
  if ((/^(hola|buenas|ey|eh|hey|que pasa|buenos dias|buenas tardes)\b/.test(n) && n.length < 22) || /^que tal\W*$/.test(n)) {
    const sem = semanaActual(),
      obj = D.rutina.objetivo || 4;
    return { t: `Llevas ${sem} de ${obj} entrenos esta semana. ¿Qué quieres saber?`, a: 'feliz' };
  }
  if (/(como te llamas|tu nombre|quien eres|que eres)/.test(n))
    return { t: 'Soy el asistente de la app. Contesto con lo que tienes apuntado.', a: 'feliz' };
  if (/(gracias|grande|crack|maquina|te quiero|eres el mejor)/.test(n)) return { t: 'De nada.', a: 'corazon' };
  if (/(tonto|inutil|idiota|gilipollas|callate|pesado|mierda)/.test(n))
    return { t: 'Vale. Dime qué dato buscas y te lo doy.', a: 'enfado' };
  const fe = fechaDeTexto(n);
  if (fe) return { t: resumenDia(fe), a: 'pensar' };
  if (/(que toca|toca hoy|que hago hoy|entreno de hoy|rutina de hoy|que me toca|objetivo)/.test(n)) return { t: infoHoy(), a: 'pesa' };
  if (/(record|marca|pr\b|mejor serie)/.test(n) && !buscarEjercicio(n)) return { t: infoRecords(), a: 'estrella' };
  if (/(estanc|atasc|no subo|no avanzo|parado)/.test(n)) return { t: infoEstancados(), a: 'pensar' };
  if (/(semana|cuantos entrenos|cuantas veces|racha|constancia)/.test(n)) return { t: infoSemana(), a: 'feliz' };
  if (/(peso corporal|cuanto peso|mi peso|bascula|engord|adelgaz)/.test(n)) {
    const p = [...D.peso].sort((a, b) => a.fecha.localeCompare(b.fecha));
    return {
      t: p.length
        ? `Tu último peso: ${f(p[p.length - 1].kg)} kg (${fCorta(p[p.length - 1].fecha)}).${p.length > 1 ? ` Desde el principio: ${(p[p.length - 1].kg - p[0].kg >= 0 ? '+' : '') + f(p[p.length - 1].kg - p[0].kg)} kg.` : ''}`
        : 'No has apuntado tu peso. Se pone en Ajustes, «Peso y sexo».',
      a: 'pensar',
    };
  }
  if (/(descanso|descansar|cuanto descanso|entre series)/.test(n))
    return {
      t: `En lo pesado, 2-3 minutos. En aislamiento (bíceps, laterales…), 1-1:30. Tienes el temporizador en ${Math.round((D.aj.descanso / 60) * 10) / 10} min; se cambia en Ajustes.`,
      a: 'reloj',
    };
  if (/(proteina|comer|comida|dieta|creatina|batido)/.test(n))
    return {
      t: 'Lo básico: 1,6-2 g de proteína por kilo al día, repartida en 3-4 comidas. La creatina (3-5 g al día) es de lo poco que funciona de verdad. Y no te saltes la comida después de entrenar.',
      a: 'batido',
    };
  if (/(dolor|duele|lesion|me he hecho dano|molestia)/.test(n))
    return {
      t: 'Las agujetas se van en 2-3 días. Si el dolor es punzante, en una articulación o no se va, para ese ejercicio y que te lo mire un fisio.',
      a: 'pensar',
    };
  if (
    /(cansad|ganas|no me apetece|pereza|motivacion|animo|animame|no puedo|desmotiv|flojo|floja|sin fuerza|reventad|agotad|bajon|mal dia|destrozad|muerto)/.test(
      n,
    )
  )
    return { t: 'Haz solo el primer ejercicio y luego decides. Si no va, baja el peso o déjalo para mañana.', a: 'flexiones' };
  if (/(sueno|dormir|dormi|duerm)/.test(n))
    return { t: 'Entre 7 y 9 horas. Con menos, recuperas peor y se nota en el peso que mueves.', a: 'bostezo' };
  const mus = MUSCULOS.find(([, re]) => re.test(n));
  const ej = buscarEjercicio(n);
  if (
    ej &&
    (!mus ||
      (sinTilde(ej.nombre).split(' ').length > 1 &&
        /(press|curl|remo|jalon|prensa|femoral|extension|elevac|peck|fondos|sentadilla|hip|abductor|aductor|gemelo|aperturas|contractor|cruce|pullover|pajaros)/.test(
          n,
        )))
  )
    return { t: infoEjercicio(ej), a: 'pensar' };
  if (mus) return { t: infoMusculo(mus[0]), a: 'pensar' };
  if (/(como voy|progreso|he mejorado|he subido|evolucion|mejorando|resumen|estadistica)/.test(n)) return { t: infoGeneral(), a: 'feliz' };
  if (/(chiste|cuentame algo|aburr)/.test(n)) return { t: 'Chistes no tengo. Pregúntame por tus entrenos.', a: 'feliz' };
  if (/(adios|hasta luego|me voy|chao|nos vemos|buenas noches)/.test(n)) return { t: 'Hasta luego.', a: 'feliz' };
  if (/(como estas|que tal estas|como te encuentras)/.test(n)) return { t: 'Bien. ¿Qué quieres saber de tus entrenos?', a: 'feliz' };
  if (/(ayuda|que sabes|que puedes|que te pregunto)/.test(n))
    return {
      t: 'Qué toca hoy, cómo vas en un músculo, tu récord en un ejercicio, qué hiciste un día concreto o qué está estancado. También descanso, comida y sueño.',
      a: 'feliz',
    };
  return { t: 'Eso no sé contestarlo. Prueba con «¿cómo voy en pecho?» o «¿qué toca hoy?».', a: 'pensar', def: true };
}

// --- vista de la pestaña
let bichoGrande = null;
const chatHora = (t) => {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
// la vista del chat (vBicho, aBicho, enviarChat…) está en perfil.js
const burbujaChat = (m) =>
  `<div class="msg ${m.de === 'yo' ? 'yo' : 'el'}"><div class="txt">${esc(m.txt).replace(/\n/g, '<br>')}</div><small>${chatHora(m.t)}</small></div>`;
function salirBicho() {
  document.body.classList.remove('en-chat');
  bichoGrande = null;
  orbe.forma('esfera');
}
function animGrande(a) {
  if (!bichoGrande) return;
  orbe.forma('esfera');
  if (a === 'estrella') orbe.forma('corona', 3);
  else orbe.golpe();
}
function anadirMsg(de, txt) {
  D.chat = D.chat || [];
  D.chat.push({ de, t: Date.now(), txt });
  if (D.chat.length > 200) D.chat = D.chat.slice(-200);
  guardar();
  const l = $('#chatLista');
  if (l) {
    l.insertAdjacentHTML('beforeend', burbujaChat(D.chat[D.chat.length - 1]));
    l.scrollTop = l.scrollHeight;
  }
}
// IA: la app no guarda ninguna clave; pregunta a un puente (Cloudflare) que tiene la de Gemini.
const IA_URL = 'https://gym-bicho.gymbicho.workers.dev';
function contextoIA() {
  const fechas = fechasEntreno(),
    ult = fechas.slice(-4).reverse();
  return [
    `Eres el asistente de la app de gimnasio ${NOMBRE_APP}. No tienes nombre ni personaje: no te presentes, no saludes, no hagas bromas ni frases motivacionales. Hablas en español de España, tuteando, claro y directo, como un entrenador que va al dato.`,
    'Respuestas CORTAS (1-3 frases, sin listas largas ni títulos, sin emojis). Si te preguntan por sus datos, usa SOLO los datos de abajo y no te inventes cifras. Si algo no está en los datos, dilo.',
    'Si dice que está flojo, cansado o sin ganas, dale una opción práctica (bajar peso, hacer solo parte o descansar). Si habla de dolor o lesión, prudencia: que pare ese ejercicio y lo mire un fisio o un médico. Nada de consejos médicos ni de dietas extremas.',
    `Hoy es ${new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`,
    '--- DATOS DEL USUARIO ---',
    `Nivel (lo fuerte que está para lo que pesa): ${nombreNivel()} (escala, de menos a más: ${RANGOS.map((r) => r.n).join(', ')}). Por músculo: ${(() => {
      const R = rangos();
      return (
        MUS_ORDEN.filter((g) => R.mus[g])
          .map((g) => `${nombreGrupo(g)} ${RANGOS[R.mus[g].i].n}`)
          .join(', ') || 'sin datos'
      );
    })()}`,
    `Qué toca hoy: ${infoHoy()}`,
    `Objetivos del próximo entreno (lo que la app le propone levantar): ${(() => {
      const px = hoyDescanso() ? proximoDiaSemana(1) : null,
        id = px ? px.dia : diaDeHoy(),
        d = diaPorId(id);
      if (!d) return 'sin rutina';
      return (
        `${d.nombre}${px ? ` (${px.k === 1 ? 'mañana' : 'el ' + NOM_SEM[px.w]})` : ' (hoy)'}: ` +
        d.ejercicios
          .map((e) => {
            const rs = regsDe(e.id),
              u = rs.at(-1),
              sg = sugerir(e, u);
            return (
              `${e.nombre} ${e.series}×${e.reps}` +
              (sg ? ` → toca ${f(sg.kg)} kg × ${sg.reps}` : ' → primera vez') +
              (u ? ` (última ${fCorta(u.fecha)}: ${u.series.map((x) => `${f(x.kg)}×${x.reps}`).join(', ')})` : '')
            );
          })
          .join('; ')
      );
    })()}`,
    `Último entreno: ${(() => {
      const u = fechasEntreno().at(-1);
      if (!u) return 'ninguno todavía';
      const n = dias_(u, hoy());
      return `${fCorta(u)} (hace ${n} día${n === 1 ? '' : 's'})`;
    })()}. Entrenos esta semana: ${semanaActual()} de ${D.rutina.objetivo || 4}.`,
    'Contesta SIEMPRE a lo que te dice, aunque no sea una pregunta (si te cuenta algo, reacciona a eso usando sus datos). Nunca digas que no le entiendes. Escribe en español correcto y natural. Nada de tacos, palabrotas ni comentarios vulgares o sexuales.',
    `Progreso general: ${infoGeneral()}`,
    `Por músculo: ${
      analisis()
        .grupos.map((g) => `${g.nombre} ${pct(g.sube)}`)
        .join(', ') || 'aún sin datos'
    }`,
    `Semana: ${infoSemana()}`,
    `Récords recientes: ${infoRecords()}`,
    `Estancado: ${infoEstancados()}`,
    `Rutinas: ${etapas()
      .map((e, i) => {
        const A = analisis(rangoEtapa(i));
        return `${e.nombre} (desde ${fechaLarga(i === 0 ? fechasEntreno()[0] || e.desde : e.desde)}${e.actual ? ', la actual' : ''}${A.ejs.length ? `, fuerza ${pct(A.sube)}` : ''})`;
      })
      .join(' | ')}`,
    `Rutina actual: ${dias()
      .map((d) => `${d.nombre} (${d.ejercicios.map((e) => e.nombre).join(', ')})`)
      .join(' | ')}`,
    `Últimos entrenos:\n${ult.map((f) => resumenDia(f)).join('\n\n') || 'ninguno'}`,
  ].join('\n');
}
async function preguntarIA() {
  const ctl = new AbortController(),
    t = setTimeout(() => ctl.abort(), 28000); // si Gemini tarda, contesta el cerebro de siempre
  const r = await fetch(IA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contexto: contextoIA(), mensajes: (D.chat || []).slice(-12) }),
    signal: ctl.signal,
  }).finally(() => clearTimeout(t));
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.texto) throw new Error(j.error || 'sin respuesta');
  return j.texto;
}
let iaPendiente = false;
const ESCR = '<div class="msg el escribiendo" id="escr"><div class="txt"><i></i><i></i><i></i></div></div>';

// --- avisos del chat (no escribe solo)
function marcarNoLeido() {
  document.querySelectorAll('[data-chat]').forEach((b) => b.classList.toggle('aviso', (D.chatNoLeido || 0) > 0));
}
function calmarBicho(porToque) {
  const estaba = D.enfado && D.enfado.nivel > 0.05;
  D.enfado = { nivel: 0 };
  D.preguntaSinResp = null;
  guardar();
  try {
    window.bichoEnfado && window.bichoEnfado(0);
    bichoGrande && bichoGrande.enfado && bichoGrande.enfado(0);
  } catch {}
  ponEstado();
  return estaba;
}
