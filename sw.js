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
    'data-moves.js',
    'moves/barbell-bench-press-medium-grip.webp',
    'moves/barbell-curl.webp',
    'moves/barbell-deadlift.webp',
    'moves/barbell-hip-thrust.webp',
    'moves/barbell-incline-bench-press-medium-grip.webp',
    'moves/barbell-shoulder-press.webp',
    'moves/barbell-shrug.webp',
    'moves/barbell-squat.webp',
    'moves/bent-arm-dumbbell-pullover.webp',
    'moves/bent-over-barbell-row.webp',
    'moves/butterfly.webp',
    'moves/cable-crossover.webp',
    'moves/cable-crunch.webp',
    'moves/chin-up.webp',
    'moves/close-grip-barbell-bench-press.webp',
    'moves/close-grip-front-lat-pulldown.webp',
    'moves/crunches.webp',
    'moves/dips-chest-version.webp',
    'moves/dumbbell-bench-press.webp',
    'moves/dumbbell-bicep-curl.webp',
    'moves/dumbbell-flyes.webp',
    'moves/dumbbell-shoulder-press.webp',
    'moves/ez-bar-skullcrusher.webp',
    'moves/front-barbell-squat.webp',
    'moves/hack-squat.webp',
    'moves/hammer-curls.webp',
    'moves/hanging-leg-raise.webp',
    'moves/hyperextensions-back-extensions.webp',
    'moves/incline-dumbbell-curl.webp',
    'moves/incline-dumbbell-press.webp',
    'moves/leg-extensions.webp',
    'moves/leg-press.webp',
    'moves/machine-bench-press.webp',
    'moves/one-arm-dumbbell-row.webp',
    'moves/preacher-curl.webp',
    'moves/pullups.webp',
    'moves/pushups.webp',
    'moves/reverse-flyes.webp',
    'moves/reverse-machine-flyes.webp',
    'moves/romanian-deadlift.webp',
    'moves/seated-cable-rows.webp',
    'moves/seated-leg-curl.webp',
    'moves/side-bridge.webp',
    'moves/side-lateral-raise.webp',
    'moves/smith-single-leg-split-squat.webp',
    'moves/standing-calf-raises.webp',
    'moves/standing-dumbbell-triceps-extension.webp',
    'moves/straight-arm-pulldown.webp',
    'moves/triceps-pushdown.webp',
    'moves/wide-grip-lat-pulldown.webp',
    'moves/face-pull.webp',
    'moves/ab-roller-0.jpg',
    'moves/ab-roller-1.jpg',
    'moves/barbell-bench-press-medium-grip-0.jpg',
    'moves/barbell-bench-press-medium-grip-1.jpg',
    'moves/barbell-curl-0.jpg',
    'moves/barbell-curl-1.jpg',
    'moves/barbell-deadlift-0.jpg',
    'moves/barbell-deadlift-1.jpg',
    'moves/barbell-hip-thrust-0.jpg',
    'moves/barbell-hip-thrust-1.jpg',
    'moves/barbell-incline-bench-press-medium-grip-0.jpg',
    'moves/barbell-incline-bench-press-medium-grip-1.jpg',
    'moves/barbell-shoulder-press-0.jpg',
    'moves/barbell-shoulder-press-1.jpg',
    'moves/barbell-shrug-0.jpg',
    'moves/barbell-shrug-1.jpg',
    'moves/barbell-squat-0.jpg',
    'moves/barbell-squat-1.jpg',
    'moves/bent-arm-dumbbell-pullover-0.jpg',
    'moves/bent-arm-dumbbell-pullover-1.jpg',
    'moves/bent-over-barbell-row-0.jpg',
    'moves/bent-over-barbell-row-1.jpg',
    'moves/butterfly-0.jpg',
    'moves/butterfly-1.jpg',
    'moves/cable-crossover-0.jpg',
    'moves/cable-crossover-1.jpg',
    'moves/cable-crunch-0.jpg',
    'moves/cable-crunch-1.jpg',
    'moves/chin-up-0.jpg',
    'moves/chin-up-1.jpg',
    'moves/close-grip-barbell-bench-press-0.jpg',
    'moves/close-grip-barbell-bench-press-1.jpg',
    'moves/close-grip-front-lat-pulldown-0.jpg',
    'moves/close-grip-front-lat-pulldown-1.jpg',
    'moves/crunches-0.jpg',
    'moves/crunches-1.jpg',
    'moves/dips-chest-version-0.jpg',
    'moves/dips-chest-version-1.jpg',
    'moves/dumbbell-bench-press-0.jpg',
    'moves/dumbbell-bench-press-1.jpg',
    'moves/dumbbell-bicep-curl-0.jpg',
    'moves/dumbbell-bicep-curl-1.jpg',
    'moves/dumbbell-flyes-0.jpg',
    'moves/dumbbell-flyes-1.jpg',
    'moves/dumbbell-lunges-0.jpg',
    'moves/dumbbell-lunges-1.jpg',
    'moves/dumbbell-shoulder-press-0.jpg',
    'moves/dumbbell-shoulder-press-1.jpg',
    'moves/ez-bar-skullcrusher-0.jpg',
    'moves/ez-bar-skullcrusher-1.jpg',
    'moves/face-pull-0.jpg',
    'moves/face-pull-1.jpg',
    'moves/front-barbell-squat-0.jpg',
    'moves/front-barbell-squat-1.jpg',
    'moves/hack-squat-0.jpg',
    'moves/hack-squat-1.jpg',
    'moves/hammer-curls-0.jpg',
    'moves/hammer-curls-1.jpg',
    'moves/hanging-leg-raise-0.jpg',
    'moves/hanging-leg-raise-1.jpg',
    'moves/hyperextensions-back-extensions-0.jpg',
    'moves/hyperextensions-back-extensions-1.jpg',
    'moves/incline-dumbbell-curl-0.jpg',
    'moves/incline-dumbbell-curl-1.jpg',
    'moves/incline-dumbbell-press-0.jpg',
    'moves/incline-dumbbell-press-1.jpg',
    'moves/leg-extensions-0.jpg',
    'moves/leg-extensions-1.jpg',
    'moves/leg-press-0.jpg',
    'moves/leg-press-1.jpg',
    'moves/lying-leg-curls-0.jpg',
    'moves/lying-leg-curls-1.jpg',
    'moves/machine-bench-press-0.jpg',
    'moves/machine-bench-press-1.jpg',
    'moves/one-arm-dumbbell-row-0.jpg',
    'moves/one-arm-dumbbell-row-1.jpg',
    'moves/plank-0.jpg',
    'moves/plank-1.jpg',
    'moves/preacher-curl-0.jpg',
    'moves/preacher-curl-1.jpg',
    'moves/pullups-0.jpg',
    'moves/pullups-1.jpg',
    'moves/pushups-0.jpg',
    'moves/pushups-1.jpg',
    'moves/reverse-flyes-0.jpg',
    'moves/reverse-flyes-1.jpg',
    'moves/reverse-machine-flyes-0.jpg',
    'moves/reverse-machine-flyes-1.jpg',
    'moves/romanian-deadlift-0.jpg',
    'moves/romanian-deadlift-1.jpg',
    'moves/seated-cable-rows-0.jpg',
    'moves/seated-cable-rows-1.jpg',
    'moves/seated-leg-curl-0.jpg',
    'moves/seated-leg-curl-1.jpg',
    'moves/side-bridge-0.jpg',
    'moves/side-bridge-1.jpg',
    'moves/side-lateral-raise-0.jpg',
    'moves/side-lateral-raise-1.jpg',
    'moves/smith-single-leg-split-squat-0.jpg',
    'moves/smith-single-leg-split-squat-1.jpg',
    'moves/standing-calf-raises-0.jpg',
    'moves/standing-calf-raises-1.jpg',
    'moves/standing-dumbbell-triceps-extension-0.jpg',
    'moves/standing-dumbbell-triceps-extension-1.jpg',
    'moves/straight-arm-pulldown-0.jpg',
    'moves/straight-arm-pulldown-1.jpg',
    'moves/triceps-pushdown-0.jpg',
    'moves/triceps-pushdown-1.jpg',
    'moves/wide-grip-lat-pulldown-0.jpg',
    'moves/wide-grip-lat-pulldown-1.jpg',
    'index.html',
    'style.css',
    'be-vietnam-pro-latin-400-normal.woff2',
    'be-vietnam-pro-latin-600-normal.woff2',
    'be-vietnam-pro-latin-700-normal.woff2',
    'rajdhani-latin-600-normal.woff2',
    'rajdhani-latin-700-normal.woff2',
    'be-vietnam-pro-vietnamese-400-normal.woff2',
    'be-vietnam-pro-vietnamese-600-normal.woff2',
    'be-vietnam-pro-vietnamese-700-normal.woff2',
    'data.js',
    'data-train.js',
    'store.js',
    'tab-today.js',
    'plan.js',
    'suggest.js',
    'tab-food.js',
    'tab-activity.js',
    'tab-weight.js',
    'drag.js',
    'train-history.js',
    'train-session.js',
    'train-timer.js',
    'train-edit.js',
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
