const CACHE = 'taskmaster-v3';
const ORIGIN = 'https://phu-lu.github.io/github.io';
const APP_SHELL = [
  ORIGIN + '/',
  ORIGIN + '/manifest.json',
  ORIGIN + '/icon-192.png',
  ORIGIN + '/icon-512.png',
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap',
  'https://accounts.google.com/gsi/client',
  'https://apis.google.com/js/api.js'
];

// Install: cache app shell ngay lập tức
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      // Cache từng cái, bỏ qua nếu lỗi
      return Promise.allSettled(APP_SHELL.map(url => cache.add(url)));
    })
  );
  self.skipWaiting();
});

// Activate: xóa cache cũ
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache first cho app shell, network only cho API/Drive
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = e.request.url;

  // Skip Google APIs và Drive
  if (url.includes('googleapis.com') || url.includes('accounts.google.com')) return;
  if (url.includes('ngrok')) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;

      return fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(cache => cache.put(e.request, clone));
        }
        return res;
      }).catch(() => {
        // Offline fallback → trả về trang chính
        if (e.request.destination === 'document') {
          return caches.match(ORIGIN + '/');
        }
      });
    })
  );
});
