const CACHE_NAME = 'carnet-entretiens-v18';
const ASSETS = [
    './',
    './index.html',
    './css/styles.css',
    './js/db.js',
    './js/schedules.js',
    './js/app.js',
    './manifest.json',
    './icons/icon.svg',
    './supabase/schema.sql'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

// Network-first pour les ressources de l'app : les mises à jour sont
// récupérées immédiatement en ligne, le cache sert de fallback hors-ligne.
// Les appels API (Supabase, autre origine) ne sont jamais interceptés.
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then(response => {
                const clone = response.clone();
                caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
