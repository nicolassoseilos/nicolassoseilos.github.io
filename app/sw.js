// Network first, so a new version shows the next time the app opens; the cache is only for when there is no signal.
const C = 'agentium-app-4', FILES = ['./', 'app.css', 'app.js', 'fonts/fredoka.woff2', 'fonts/figtree.woff2', 'icon-192.png', 'robot-happy.webp', 'robot-sleep.webp', 'robot-worry.webp', 'robot-party.webp'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('agentium-app-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/app/')) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { }
  e.waitUntil(self.registration.showNotification(d.title || 'Agentium needs you', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.id || 'agentium' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => { for (const c of w) if (c.url.includes('/app/')) { c.navigate('./#home'); return c.focus(); } return self.clients.openWindow('./#home'); }));
});
