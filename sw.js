'use strict';
// Network-first: always try the newest file, fall back to cache when offline.
// Install never fails because one file is missing (the old version did, which left phones stuck on an old app).
const CACHE_NAME = 'sae-jlpt-n5-r21';
const CORE = [
  './', './index.html', './styles.css', './polish.css', 
  './app-01-core.js', './app-02-events-init.js', './app-03-home-kana-lesson.js', './app-04-series-pdf-mocks.js', './app-05-exams.js', './app-06-tools.js', './app-07-actions-features.js', './app-08-boot.js', './app-09-effects.js', './app-10-splash.js',
  './course.json',
  './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  './ui-regular.woff', './ui-bold.woff'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    Promise.all(CORE.map(u => fetch(new Request(u, { cache: 'reload' }))
      .then(r => { if (r && r.ok) return cache.put(u, r); })
      .catch(() => {})))
  ).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
      }
      return response;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(c => c || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
