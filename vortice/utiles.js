'use strict';
// ================= utilidades =================
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pad = (n) => String(n).padStart(2, '0');
const fechaDe = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hoy = () => fechaDe(new Date());
const num = (v) => {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const f = (n, dec = 2) => (n == null ? '–' : String(Math.round(n * 10 ** dec) / 10 ** dec).replace('.', ','));
const fCorta = (s) => {
  const d = new Date(s + 'T12:00');
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '');
};
// Máximo a una repetición (Epley). Por encima de 10 reps deja de ser fiable: cuenta como si fueran 10.
const epley = (kg, reps) => (reps <= 1 ? kg : kg * (1 + reps / 30));
const e1rm = (kg, reps) => epley(kg, Math.min(reps, 10));
// lo que habrías hecho hasta el fallo: las reps hechas más las que te quedaban (RIR). Al fallo no quedaba ninguna y sin apuntar no se inventa nada
const repsFallo = (s) => s.reps + (s.tipo === 'f' || s.drop ? 0 : Math.min(s.rir || 0, 3));
const e1s = (s, con = true) => e1rm(s.kg, con ? repsFallo(s) : s.reps);
// para comparar dos días, el RIR solo entra si se apuntó en todos: si no, apuntarlo por primera vez parecería una mejora
const conRir = (rs) => rs.length > 0 && rs.every((r) => deFuerza(r).some((s) => s.tipo === 'f' || s.rir != null));
const repsNums = (r) => (String(r).match(/\d+/g) || []).map(Number);
const lunes = (s) => {
  const d = new Date(s + 'T12:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return fechaDe(d);
};
const slug = (t) =>
  (t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 30) || 'ej') +
  '_' +
  Math.random().toString(36).slice(2, 5);
// ---------- vibración ----------
// Android: navigator.vibrate. El iPhone no lo tiene, pero da un golpecito al mover un interruptor nativo:
// - gatilloVibra(boton) pone encima una etiqueta transparente unida a un interruptor oculto; al tocarla con el dedo, vibra.
// - por código solo funciona hasta iOS 26.4 (Apple lo cortó en 26.5), así que en los siguientes los patrones no hacen nada.
const vibraIphone = !navigator.vibrate && 'switch' in HTMLInputElement.prototype;
function interruptor() {
  const et = document.createElement('label'),
    sw = document.createElement('input');
  sw.type = 'checkbox';
  sw.setAttribute('switch', '');
  sw.tabIndex = -1;
  sw.style.cssText = 'position:absolute;width:1px;height:1px;margin:0;visibility:hidden';
  sw.addEventListener('click', (e) => e.stopPropagation()); // la copia del toque no llega dos veces al botón
  et.setAttribute('aria-hidden', 'true');
  et.append(sw);
  return et;
}
function gatilloVibra(boton) {
  if (!vibraIphone || boton.querySelector(':scope > .vibra')) return;
  const et = interruptor();
  et.className = 'vibra';
  et.style.cssText = 'position:absolute;inset:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
  if (getComputedStyle(boton).position === 'static') boton.style.position = 'relative';
  boton.append(et);
}
// en iPhone se espera un instante: si el botón se redibuja antes, el interruptor no llega a vibrar
const trasVibrar = (fn) => (vibraIphone ? setTimeout(fn, 0) : fn());
let etVibra;
const vibrar = (p) => {
  try {
    if (navigator.vibrate) return void navigator.vibrate(p);
    if (!vibraIphone || !Array.isArray(p)) return;
    if (!etVibra) {
      etVibra = interruptor();
      etVibra.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      etVibra.addEventListener('click', (e) => e.stopPropagation());
      document.body.append(etVibra);
    }
    let t = 0;
    p.forEach((ms, i) => {
      if (i % 2 === 0) setTimeout(() => etVibra.click(), t);
      t += ms + 30;
    });
  } catch {}
};
let tT;
function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(tT);
  tT = setTimeout(() => el.classList.remove('on'), 2400);
}
