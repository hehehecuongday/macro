// =====================================================================
// sw.js : cho app chạy khi không có mạng
//
// Có mạng : luôn lấy bản mới nhất, rồi cất 1 bản vào bộ nhớ đệm.
// Mất mạng: dùng bản đã cất.
// Thêm file mới vào app thì nhớ thêm tên vào danh sách FILES.
// =====================================================================

const CACHE_NAME = 'macro-app';

const FILES = [
    './',
    'index.html',
    'style.css',
    'data.js',
    'data-train.js',
    'store.js',
    'tab-today.js',
    'tab-food.js',
    'tab-activity.js',
    'tab-weight.js',
    'tab-train.js',
    'app.js',
    'manifest.webmanifest',
    'icon-180.png',
    'icon-512.png'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(FILES);
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        fetch(event.request, { cache: 'no-cache' })
            .then(function (response) {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(event.request, copy);
                    });
                }
                return response;
            })
            .catch(function () {
                return caches.match(event.request, { ignoreSearch: true });
            })
    );
});
