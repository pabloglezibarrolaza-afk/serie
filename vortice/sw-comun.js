/* Uso sin conexión. Lo cargan vortice/sw.js y desierto/sw.js, que definen PREFIJO, VERSION, COMUN y ARCHIVOS.
   Comparten dominio con la app antigua: al limpiar, cada uno borra solo las cachés con su PREFIJO.
   Los datos de ../d/ no pasan por aquí: nunca salen viejos. */
const BASE = new URL('./', self.location).pathname;
const BASE_COMUN = new URL(COMUN, self.location).pathname;
const llave = (u) => {
  const x = new URL(u, self.location);
  return x.origin + x.pathname;
};

// guarda lo que falte (también si la app antigua, al actualizarse, borró esta caché)
const repasa = async () => {
  const c = await caches.open(VERSION);
  await Promise.all(
    ARCHIVOS.map(async (a) => {
      if (await c.match(llave(a))) return;
      const r = await fetch(a, { cache: 'reload' });
      if (r.ok) await c.put(llave(a), r);
    }),
  );
};

// sin skipWaiting: la versión nueva entra al volver a abrir, nunca en mitad de un entreno
self.addEventListener('install', (e) => e.waitUntil(repasa()));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      const viejas = (await caches.keys()).filter((k) => k.startsWith(PREFIJO) && k !== VERSION);
      await Promise.all(viejas.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('message', (e) => {
  if (e.data === 'repasa') e.waitUntil(repasa().catch(() => {}));
});

// red primero; si no hay (o tarda más de 4 s), lo guardado
self.addEventListener('fetch', (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  if (!u.pathname.startsWith(BASE) && !u.pathname.startsWith(BASE_COMUN)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(VERSION),
        k = llave(u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.href);
      const red = fetch(req, { cache: 'no-cache' }).then(async (r) => {
        if (r.ok) await c.put(k, r.clone());
        return r;
      });
      red.catch(() => {});
      const lenta = new Promise((ok) => setTimeout(ok, 4000));
      try {
        const r = await Promise.race([red, lenta]);
        if (r) return r;
      } catch {}
      const guardado = await c.match(k);
      if (guardado) return guardado;
      return red.catch(async () => (req.mode === 'navigate' && (await c.match(llave('app.html')))) || Response.error());
    })(),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((cs) => {
      const abierta = cs.find((x) => new URL(x.url).pathname.startsWith(BASE));
      return abierta ? abierta.focus() : self.clients.openWindow('app.html');
    }),
  );
});
