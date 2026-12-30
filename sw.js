// Orée — cache hors ligne. Changer VERSION à chaque mise en ligne.
const VERSION = 'oree-0.4.0';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/store.js', './js/calc.js', './js/i18n.js', './js/icons.js', './js/ui.js', './js/forms.js', './js/demo.js',
  './js/crypto.js', './js/advisor.js', './js/bank.js', './banque.html',
  './js/views/home.js', './js/views/finance.js', './js/views/sections.js', './js/views/settings.js',
  './fonts/geist.woff2', './js/theme.js', './js/charts.js', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Réseau d'abord pour la page (mises à jour rapides), cache d'abord pour le reste.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    const key = new URL(req.url); key.search = ''; key.hash = '';
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); if (res.ok) caches.open(VERSION).then((c) => c.put(key.href, copy)); return res; })
      .catch(() => caches.match(key.href).then((hit) => hit || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
    return res;
  })));
});
