// Truco: service worker de baja (la web ya no se instala). Borra caches, se des-registra y recarga.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => { e.waitUntil((async () => {
	for (const k of await caches.keys()) { await caches.delete(k); }
	await self.registration.unregister();
	for (const c of await self.clients.matchAll({ type: 'window' })) { c.navigate(c.url); }
})()); });
