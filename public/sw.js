// NGF's previous website (GoDaddy, until 30 December 2026) left a service worker in visitors' browsers that can show its old pages.
// Browsers fetch this file in its place: it empties that storage, removes itself and opens the page again. This website uses no worker.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) await caches.delete(name);
      await self.registration.unregister();
      for (const page of await self.clients.matchAll({ type: 'window' })) page.navigate(page.url).catch(() => {});
    })(),
  );
});
