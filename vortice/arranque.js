'use strict';
// ================= ENLACE CON TUS DATOS (?cargar=código) =================
// Carga la copia d/<código>.json una sola vez. El enlace NO se limpia: así, al añadir la app a la pantalla
// de inicio del iPhone (que tiene su propia memoria, aparte de Safari), la app instalada también lo lee.
// Los datos se SUMAN: lo que ya hayas apuntado en días que no vienen en el archivo (p. ej. hoy) se queda.
// mismo día en el móvil y en el archivo: se queda todo. Si coincide el ejercicio, la versión con más series.
function unirRegs(archivo, movil) {
  const k = (r) => r.fecha + '|' + r.ej,
    m = new Map(archivo.map((r) => [k(r), r]));
  for (const r of movil) {
    const a = m.get(k(r));
    if (!a || r.series.length > a.series.length) m.set(k(r), r);
  }
  return [...m.values()].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
function unirSesiones(archivo, movil, regs) {
  const m = new Map(archivo.map((x) => [x.fecha, x]));
  for (const x of movil) m.set(x.fecha, { ...x, ...(m.get(x.fecha) || {}) });
  const n = {};
  for (const r of regs) n[r.fecha] = (n[r.fecha] || 0) + efectivas(r).length;
  return [...m.values()].map((x) => (n[x.fecha] ? { ...x, series: n[x.fecha] } : x)).sort((a, b) => a.fecha.localeCompare(b.fecha));
}
async function cargarCodigo(cod, manual = false) {
  if (!cod || !/^[a-z0-9]{6,20}$/.test(cod)) {
    if (manual) toast('Ese enlace no vale');
    return;
  }
  const limpiar = () => {};
  if (!manual && (D.cargado === cod || (D.yaCargados || []).includes(cod))) return; // lo borrado no vuelve solo
  try {
    const r = await fetch(`${RAIZ}d/${cod}.json`, { cache: 'no-store' });
    if (!r.ok) throw 0;
    const o = await r.json();
    if (!o || !o.rutina || !Array.isArray(o.regs)) throw 0;
    const regs = unirRegs(o.regs, D.regs);
    const sesiones = unirSesiones(o.sesiones || [], D.sesiones, regs);
    const pesos = [...(o.peso || []), ...D.peso.filter((x) => !(o.peso || []).some((y) => y.fecha === x.fecha))].sort((a, b) =>
      a.fecha.localeCompare(b.fecha),
    );
    // los nombres de los días que había (en el móvil y en el archivo) se guardan para que el historial no cambie de nombre
    const viejos = {
      ...(D.diasViejos || {}),
      ...Object.fromEntries((D.rutina.dias || []).map((d) => [d.id, d.nombre])),
      ...(o.diasViejos || {}),
    };
    for (const d of o.rutina.dias)
      for (const e of d.ejercicios) {
        if (Array.isArray(e.alt)) {
          const c = new Set(regs.map((x) => x.ej));
          const id = [e.id, ...e.alt].find((x) => c.has(x));
          if (id) e.id = id;
          delete e.alt;
        }
      }
    D = {
      ...nuevo(),
      ...D,
      prVersion: 4,
      rutina: o.rutina,
      regs,
      sesiones,
      peso: pesos,
      cargado: cod,
      diasViejos: viejos,
      rutinaDesde: o.rutinaDesde || D.rutinaDesde || null,
      etapas: o.etapasV === 1 && Array.isArray(o.etapas) ? o.etapas : [],
      etapasV: o.etapasV === 1 ? 1 : 0,
      musculos: { ...(D.musculos || {}), ...(o.musculos || {}) },
      hoyDia: null,
      rutinaCargada: o.rutinaCodigo || D.rutinaCargada,
    };
    recalcularRecords();
    revisarLogros(true);
    recalcularNivel();
    cerrarHoja();
    guardar();
    pintar();
    entrada();
    setTimeout(revelaPendiente, 500);
    presentarRango();
    delete D.rangoPend;
    setTimeout(() => tio.cargar().catch(() => {}), 800);
    toast(`Cargados tus entrenos: ${fechasEntreno().length}`);
    setTimeout(() => window.bichoDecir && window.bichoDecir('Ya tengo todo tu historial. Mira en Progreso cuánto has subido.', 7), 2500);
  } catch {
    limpiar();
    toast(
      navigator.onLine
        ? 'No se han podido cargar los datos de este enlace'
        : 'Sin conexión: los datos del enlace se cargan cuando vuelvas a tener',
    );
  }
}
cargarCodigo(new URLSearchParams(location.search).get('cargar'));
async function cargarRutina(cod) {
  if (!cod || !/^[a-z0-9]{6,20}$/.test(cod) || D.rutinaCargada === cod || (D.yaCargados || []).includes(cod)) return;
  try {
    const r = await fetch(`${RAIZ}d/r-${cod}.json`, { cache: 'no-store' });
    if (!r.ok) throw 0;
    const o = await r.json();
    if (!o || !o.rutina || !Array.isArray(o.rutina.dias)) throw 0;
    const conocidos = new Set(D.regs.map((x) => x.ej));
    for (const d of o.rutina.dias)
      for (const e of d.ejercicios) {
        if (Array.isArray(e.alt)) {
          const id = [e.id, ...e.alt].find((x) => conocidos.has(x));
          if (id) e.id = id;
          delete e.alt;
        }
      }
    D.diasViejos = { ...(D.diasViejos || {}), ...Object.fromEntries(D.rutina.dias.map((d) => [d.id, d.nombre])) };
    D.rutinaDesde = hoy();
    asegurarEtapas();
    const l = etapas();
    if (D.regs.some((r) => r.series.length && r.fecha >= (l.at(-1).desde || '')) && l.at(-1).desde < hoy()) {
      nuevaEtapa(`Rutina ${l.length + 1}`, hoy(), false);
      D.rutina = { ...o.rutina, nombre: D.rutina.nombre, desde: D.rutina.desde };
    } else D.rutina = { ...o.rutina, nombre: D.rutina.nombre, desde: D.rutina.desde };
    D.hoyDia = null;
    D.rutinaCargada = cod;
    guardar();
    pintar();
    toast('Rutina nueva puesta. Tus entrenos siguen igual');
    setTimeout(
      () =>
        window.bichoDecir &&
        window.bichoDecir(
          `Rutina nueva. Hoy toca ${hoyDescanso() ? 'descansar' : diaPorId(diaDeHoy())?.nombre.toLowerCase()}. A por ello.`,
          6,
        ),
      2000,
    );
  } catch {
    toast('No se ha podido cargar la rutina de este enlace');
  }
}
cargarRutina(new URLSearchParams(location.search).get('rutina'));
if (D.prVersion !== 4) {
  recalcularRecords();
  D.prVersion = 4;
  D.logros = Object.fromEntries(Object.entries(D.logros || {}).filter(([k]) => RETIRADOS[k]));
  D.logrosV = 0;
  guardar();
}
if (!D.logros || Object.values(D.logros).includes('-')) revisarLogros(true);
// 1-ene-2027: el nivel pasa a medir la fuerza (antes, la constancia). Se recoloca una vez, sin avisos
if (D.rangoV !== 4) {
  D.rangoV = 4;
  D.etapaVista = 0;
  D.nivelFijo = 0;
  D.rangoVisto = null;
  D.rangosMus = {};
  delete D.rangoPend;
  guardar();
}
function presentarRango() {
  if (D.rangoVisto != null) return;
  const R = rangos();
  if (!R.hay) return;
  revisarRango(true);
}
const versionEnlace = new URLSearchParams(location.search).get('version');
if (versionEnlace === 'sencilla' || versionEnlace === 'completa') ponVersion(versionEnlace);
aplicarTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  aplicarTema();
  pintar();
});
if (!D.etapaVista || !D.rankeado) revisarEtapa(true);
pintar();
entrada();
setTimeout(revelaPendiente, 500); // si la entrada está delante, lo abre ella al irse
presentarRango();
delete D.rangoPend;
setTimeout(() => tio.cargar().catch(() => {}), 800);
sigueDescanso();
// que el móvil no borre los datos si le falta sitio
try {
  navigator.storage?.persist?.().catch(() => {});
} catch {}
// sin conexión: el service worker solo manda en la carpeta por la que se ha entrado. Lo nuevo entra al volver a abrir, nunca a mitad de un entreno.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register(`${CASA}sw.js`, { scope: CASA }).catch(() => {});
  navigator.serviceWorker.ready.then((r) => r.active?.postMessage('repasa')).catch(() => {});
}
if (avisoGuardado) setTimeout(() => toast(avisoGuardado), 600);
else copiaDelDia();
