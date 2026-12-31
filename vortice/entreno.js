'use strict';
// ================= ENTRENO =================
// "+ Serie" cuando ya están todas: añade una fila más pidiendo una serie extra
const pendDrop = {},
  pendCal = {};
D.extrasSer = Object.fromEntries(Object.entries(D.extrasSer || {}).filter(([k]) => k.startsWith(hoy())));
const extrasO = () => (D.extrasSer ||= {});
const seriesHoy = (e) => {
  const x = extrasO()[claveExtra(e.id)] || 0,
    hechas = (regHoy(e.id)?.series || []).filter((y) => !y.drop && !esCal(y)).length;
  return Math.max(1, e.series + x, hechas);
};
const ejsHoy = (dia) => {
  if (!dia) return [];
  const x = D.extraHoy && D.extraHoy.fecha === hoy() && D.extraHoy.dia === dia.id ? D.extraHoy.ejercicios : [];
  return [...dia.ejercicios, ...x.filter((y) => !dia.ejercicios.some((z) => z.id === y.id)).map((y) => ({ ...y, soloHoy: true }))];
};
const claveExtra = (id) => `${hoy()}|${diaDeHoy()}|${id}`;
function apuntarVacia(e) {
  const k = claveExtra(e.id);
  extrasO()[k] = (extrasO()[k] || 0) + 1;
  guardar();
}

// confirmar, terminar y las pantallas de Hoy y del entreno están en hoy.js

// --- crono de la sesión
let tCrono;
function reloj() {
  clearInterval(tCrono);
  const el = $('#crono');
  if (!el || !D.activa) return;
  const tick = () => {
    if (!D.activa) {
      clearInterval(tCrono);
      return;
    }
    const s = Math.floor((Date.now() - D.activa.inicio) / 1000);
    el.textContent =
      s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
  };
  tick();
  tCrono = setInterval(tick, 1000);
}
// --- descanso
let tDesc,
  fin = 0,
  total = 0;
function descanso(seg) {
  if (!seg) return;
  total = seg;
  fin = Date.now() + seg * 1000;
  $('#descanso').classList.add('on');
  $('#descanso').classList.remove('fin');
  document.body.classList.add('con-descanso');
  bajarChat();
  setTimeout(() => avisarBicho('descanso'), 30);
  clearInterval(tDesc);
  guardaD();
  tickD();
  tDesc = setInterval(tickD, 250);
}
function tickD() {
  const q = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
  $('#dt').textContent = `${Math.floor(q / 60)}:${pad(q % 60)}`;
  $('#dbar').style.transform = `scaleX(${q / total})`;
  if (q === 0) {
    clearInterval(tDesc);
    $('#descanso').classList.add('fin');
    $('#dt').textContent = 'A por la siguiente';
    vibrar([200, 100, 200]);
    if (document.hidden) notificar('Descanso terminado', 'A por la siguiente serie.');
    avisarBicho('descanso-fin', true);
    setTimeout(cerrarD, 4000);
  }
}
const guardaD = () => {
  try {
    localStorage.setItem('vortice.desc', JSON.stringify({ fin, total }));
  } catch {}
};
// al volver (móvil bloqueado, app en segundo plano o cerrada) el contador sale de la hora, no de los tics
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && $('#descanso').classList.contains('on') && !$('#descanso').classList.contains('fin')) tickD();
});
function sigueDescanso() {
  try {
    const d = JSON.parse(localStorage.getItem('vortice.desc'));
    if (!d || d.fin <= Date.now()) return;
    fin = d.fin;
    total = d.total;
    $('#descanso').classList.add('on');
    document.body.classList.add('con-descanso');
    tickD();
    tDesc = setInterval(tickD, 250);
  } catch {}
}
function bajarChat() {
  const l = document.getElementById('chatLista');
  if (l)
    setTimeout(() => {
      l.scrollTop = l.scrollHeight;
    }, 280);
}
window.descansoFrac = () => (total ? Math.max(0, Math.min(1, (fin - Date.now()) / (total * 1000))) : 0);
window.calmarBichoToque = () => {
  const habia = !!D.preguntaSinResp;
  return calmarBicho(true) ? true : habia ? 'resp' : false;
};
function cerrarD() {
  const on = $('#descanso').classList.contains('on');
  clearInterval(tDesc);
  $('#descanso').classList.remove('on', 'fin', 'conrec');
  document.getElementById('record')?.classList.remove('on');
  document.body.classList.remove('con-descanso');
  try {
    localStorage.removeItem('vortice.desc');
  } catch {}
  if (on) avisarBicho('descanso-fin', false);
}
$('#dmenos').onclick = () => {
  fin -= 15000;
  total = Math.max(1, total - 15);
  guardaD();
  tickD();
};
$('#dmas').onclick = () => {
  fin += 15000;
  total += 15;
  guardaD();
  tickD();
};
$('#dfin').onclick = cerrarD;

function siguiente(id) {
  const px = proximoDiaSemana(1);
  if (px) {
    const d = diaPorId(px.dia);
    return `${d.nombre} (${px.k === 1 ? 'mañana' : 'el ' + NOM_SEM[px.w]})`;
  }
  const o = D.rutina.orden?.length ? D.rutina.orden : dias().map((d) => d.id);
  const n = o[(o.indexOf(id) + 1) % o.length];
  const d = diaPorId(n);
  return d ? d.nombre : n;
}
const fechasEntreno = () => [...new Set(D.regs.filter(hayEf).map((r) => r.fecha))].sort();
const semanaActual = () => {
  const l = lunes(hoy());
  return fechasEntreno().filter((x) => x >= l).length;
};
