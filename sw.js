/* עבודה בלי קליטה: קודם מהרשת, כדי שגרסה חדשה תופיע בפתיחה הבאה. העותק השמור משמש רק בלי רשת. */
const SHELL = 'kd-shell-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kd-shell') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== 'GET') return;
  const ours = url.origin === location.origin && url.pathname.startsWith(new URL(self.registration.scope).pathname);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(!ours && !font) return;
  e.respondWith(fetch(req).then(res => {
    if(res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(SHELL).then(c => c.put(ours && req.mode === 'navigate' ? './' : req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./') : undefined))));
});
