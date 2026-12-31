/* LABRA sin conexión. Manda solo en desierto/ y comparte origen con la app buena:
   al limpiar, únicamente cachés «desierto-». Los datos de ../d/ no pasan por aquí: nunca salen viejos. */
const V = 'desierto-v6';
const ARCHIVOS = ["./", "index.html", "app.html", "estilo.css", "portada.css", "portada.js", "manifest.webmanifest", "puntos.js", "mascota.js", "cuerpo.js", "ejercicios.js", "rangos.js", "companero.js", "resumen.js", "rewind.js", "comparar.js", "pantallas.js", "entrada.js", "entrada.css", "hoy.js", "progreso.js", "perfil.js", "hoy.css", "progreso.css", "perfil.css", "editor.js", "funciones.css", "marca/marca.css", "marca/iconos.svg", "marca/letras/inter.woff2", "marca/letras/space-grotesk.woff2", "tio/delante-mapa.webp", "tio/delante.webp", "tio/detras-mapa.webp", "tio/detras.webp", "portada/cuerpo-frente.webp", "portada/cuerpo-espalda.webp", "portada/entreno.webp", "portada/hoy.webp", "portada/progreso.webp", "portada/compartir.jpg", "marca/icono-180.png", "marca/icono-192.png", "marca/icono-512.png", "marca/icono-mascara-512.png", "marca/logo-piedra.webp", "marca/mascota/01-principiante.webp", "marca/mascota/02-basico.webp", "marca/mascota/03-intermedio.webp", "marca/mascota/04-normal.webp", "marca/mascota/05-avanzado.webp", "marca/mascota/06-elite.webp", "marca/mascota/07-extremo.webp", "marca/mascota/frente/01-principiante.webp", "marca/mascota/frente/02-basico.webp", "marca/mascota/frente/03-intermedio.webp", "marca/mascota/frente/04-normal.webp", "marca/mascota/frente/05-avanzado.webp", "marca/mascota/frente/06-elite.webp", "marca/mascota/frente/07-extremo.webp", "marca/chapas/primer.webp", "marca/chapas/e10.webp", "marca/chapas/e25.webp", "marca/chapas/plan.webp", "marca/chapas/semana.webp", "marca/chapas/racha4.webp", "marca/chapas/racha12.webp", "marca/chapas/vuelta.webp", "marca/chapas/completo1.webp", "marca/chapas/completo10.webp", "marca/chapas/variedad.webp", "marca/chapas/marcas3.webp", "marca/chapas/pr25.webp", "marca/chapas/pr100.webp", "marca/chapas/mejora1.webp", "marca/chapas/grupos3.webp", "marca/chapas/f10.webp", "marca/chapas/f25.webp", "marca/chapas/e50.webp", "marca/chapas/e100.webp", "marca/chapas/meses3.webp", "marca/insignias/avance.webp", "marca/insignias/constancia.webp", "marca/insignias/hito.webp", "marca/insignias/primer-ciclo.webp", "marca/insignias/progresion.webp", "marca/insignias/record.webp", "tema.css", "tema_portada.css", "marca/horizonte.webp", "marca/lamina.webp", "marca/sala.webp", "portada/desierto-movil.webp", "portada/desierto-pc.webp", "marca/letras/ibm-plex-mono.woff2", "marca/letras/space-grotesk.woff2"];
const BASE = new URL('./', self.location).pathname;
const llave = (u) => { const x = new URL(u, self.location); return x.origin + x.pathname; };
// guarda lo que falte (también si la app buena, al actualizarse, borró esta caché)
const repasa = async () => { const c = await caches.open(V); await Promise.all(ARCHIVOS.map(async (a) => { if (!(await c.match(llave(a)))) { const r = await fetch(a, { cache: 'reload' }); if (r.ok) await c.put(llave(a), r); } })); };
// sin skipWaiting: la versión nueva entra al volver a abrir, nunca en mitad de un entreno
self.addEventListener('install', (e) => e.waitUntil(repasa()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('desierto-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'repasa') e.waitUntil(repasa().catch(() => {})); });
// red primero; si no hay (o tarda más de 4 s), lo guardado
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  e.respondWith((async () => {
    const c = await caches.open(V), k = llave(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.href);
    const red = fetch(req, { cache: 'no-cache' }).then(async (r) => { if (r.ok) await c.put(k, r.clone()); return r; });
    red.catch(() => {});
    const lenta = new Promise((ok) => setTimeout(ok, 4000));
    try { const r = await Promise.race([red, lenta]); if (r) return r; } catch {}
    return (await c.match(k)) || red.catch(async () => (req.mode === 'navigate' && (await c.match(llave('app.html')))) || Response.error());
  })());
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => { const m = cs.find((x) => new URL(x.url).pathname.startsWith(BASE)); return m ? m.focus() : self.clients.openWindow('app.html'); })); });
