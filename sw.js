// Service worker for the web/iPhone version: keeps a copy of the app on the phone so it opens with no signal.
// Bump the version number whenever any app file changes, or phones keep the old copy.
const CACHE = 'capacity-v4';
const FILES = ['./', 'index.html', 'logic.js', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))));
