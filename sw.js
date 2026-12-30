// Coquille de l'app : réseau d'abord (mises à jour immédiates), cache en secours hors ligne.
// Les tafsirs ne passent pas ici : ils sont rangés dans IndexedDB (js/store.js).
const CACHE = 'sakina-v61';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css', 'data/surahs.json', 'data/adhkar.json', 'data/pages.json', 'data/coran-ar.json', 'data/coran-fr.json', 'data/coran-tr.json', 'data/coran-en.json',
  'js/app.js', 'js/ui.js', 'js/store.js', 'js/prayer-times.js', 'js/prayer-view.js',
  'js/mosques.js', 'js/mosques-view.js', 'js/map.js', 'js/quran.js', 'js/quran-view.js', 'js/tajwid-rules.js',
  'js/i18n.js', 'js/tr.js', 'js/tajwid-tr.js', 'js/tajwid-en.js', 'js/strings.js', 'js/recitation.js', 'js/offline.js', 'js/offline-view.js',
  'js/progress.js', 'js/revision.js', 'js/kahf.js', 'js/native.js', 'js/android.js', 'js/metals.js', 'js/hawl.js', 'js/salat.js', 'js/salat-view.js', 'js/revision-view.js', 'js/progress-view.js', 'js/calendar.js', 'js/events.js', 'js/compass.js', 'js/widget.js', 'js/sky.js', 'js/kaaba.js', 'js/logos.js', 'js/moon.js', 'js/palette.js', 'js/settings-view.js', 'js/tools-view.js', 'js/phonetic.js', 'js/adhkar-view.js', 'js/schedule.js', 'js/quiz.js', 'js/quiz-view.js', 'js/moments.js', 'js/hadiths.js', 'js/hadith-day.js', 'js/hadith-view.js', 'js/alerts.js', 'js/alerts-view.js', 'js/tajwid-view.js', 'js/tafsir.js', 'js/tafsir-view.js',
  'fonts/amiri-quran.woff2', 'fonts/noto-naskh-arabic.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL);
    // Langue ajoutée (data/lang, son Coran) : reprise dans la nouvelle version si l'ancienne l'avait.
    for (const old of await caches.keys()) {
      if (old === CACHE) continue;
      for (const { url } of await (await caches.open(old)).keys()) if (/\/data\/(lang\/|coran-)/.test(url) && !(await cache.match(url))) await cache.add(url).catch(() => {});
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: 'window' });
    const link = e.notification.data?.link || '#/prieres';
    if (!open) return self.clients.openWindow(`./${link}`);
    open.postMessage({ open: link });
    return open.focus();
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;

  if (new URL(request.url).origin !== location.origin) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Le Coran est lourd et ne change qu'avec le numéro de version : la copie d'abord.
    if (/\/data\/coran-/.test(request.url)) { const hit = await cache.match(request); if (hit) return hit; }
    try {
      const res = await fetch(request);
      if (res.ok) await cache.put(request, res.clone());
      return res;
    } catch {
      return (await cache.match(request, { ignoreSearch: true }))
        || (request.mode === 'navigate' ? cache.match('index.html') : Response.error());
    }
  })());
});
