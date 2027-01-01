'use strict';
// ================= MÁS =================

/* Los logros están en progreso.js */

// ================= AVISOS (notificaciones del móvil) =================
/* 'no' = este navegador no puede (en iPhone, hasta que la app está en la pantalla de inicio) */
const permisoAvisos = () => ('Notification' in window ? Notification.permission : 'no');
const avisosPuestos = () => permisoAvisos() === 'granted';
async function notificar(titulo, cuerpo) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  try {
    const r = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : null;
    if (r) await r.showNotification(titulo, { body: cuerpo, icon: 'marca/icono-192.png', badge: 'marca/icono-192.png', tag: titulo });
    else new Notification(titulo, { body: cuerpo, icon: 'marca/icono-192.png' });
  } catch {}
}
