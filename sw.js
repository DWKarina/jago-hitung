/* Service worker Jago Hitung: menyimpan aplikasi agar bisa dibuka tanpa internet.
   Naikkan VERSION setiap kali file aplikasi diubah. */
const VERSION = 'jh-v10';
const APP_FILES = [
  './',
  'index.html',
  'css/styles.css',
  'js/questions.js',
  'js/fondasi.js',
  'fondasi.html',
  'js/worksheet-fondasi.js',
  'kilat.html',
  'js/worksheet-kilat.js',
  'js/liburan.js', 'js/lanjutan.js', 'lanjutan.html', 'js/worksheet-lanjutan.js',
  'worksheet.html',
  'css/worksheet.css',
  'js/worksheet.js',
  'js/app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(APP_FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Ambil versi terbaru dari jaringan; jika offline, pakai salinan tersimpan.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
