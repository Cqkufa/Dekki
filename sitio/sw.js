// Trabajador de la app: abre al instante con lo guardado y muestra los avisos.
// La pagina siempre se pide primero a la red; lo pesado se baja de nuevo solo si cambio (su direccion lleva la huella del contenido).
const BASE = ['__BASE__'], CAJA = 'dekki-base', FOTOS = 'dekki-fotos', TOPE = 400;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CAJA).then(async c => { for (const u of BASE) if (u === './' || !await c.match(u)) await c.add(new Request(u, { cache: 'no-cache' })); })); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CAJA), van = new Set(BASE.map(u => new URL(u, self.registration.scope).href));
  for (const r of await c.keys()) if (!van.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/version.json') || u.pathname.endsWith('/sw.js')) return;
  if (r.mode === 'navigate') return e.respondWith(pagina(r));
  if (u.searchParams.has('v')) return e.respondWith(guardado(e, r));
  if (/\/(fotos|arte)\/|\/(dorso|icono)[^/]*$/.test(u.pathname)) e.respondWith(foto(e, r));
});
async function pagina(r) {
  const c = await caches.open(CAJA);
  const red = fetch(r).then(x => { if (x.ok) c.put('./', x.clone()); return x; });
  const vieja = await c.match('./'); if (!vieja) return red;
  red.catch(() => {});
  return Promise.race([red.catch(() => vieja.clone()), new Promise(s => setTimeout(() => s(vieja.clone()), 3000))]); // red lenta: lo ultimo que se vio
}
async function guardado(e, r) {
  const c = await caches.open(CAJA), x = await c.match(r); if (x) return x;
  const n = await fetch(r); if (n.ok) e.waitUntil(c.put(r, n.clone())); return n;
}
async function foto(e, r) {
  const c = await caches.open(FOTOS), x = await c.match(r);
  const red = fetch(r).then(async n => { if (n.ok) { await c.put(r, n.clone()); const l = await c.keys(); for (const v of l.slice(0, l.length - TOPE)) await c.delete(v); } return n; });
  if (!x) return red;
  e.waitUntil(red.catch(() => {})); return x;
}
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.titulo || 'Dekki', { body: d.cuerpo || '', icon: 'icono-180.png', badge: 'insignia.png', tag: d.tag || 'dekki', renotify: true, lang: 'es-AR', data: { ir: d.ir } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const ir = ['tirar', 'tradeo'].includes(e.notification.data?.ir) ? e.notification.data.ir : 'tirar';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { if (l[0]) { l[0].postMessage({ ir }); return l[0].focus(); } return self.clients.openWindow('./?ir=' + ir); }));
});
