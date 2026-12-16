'use strict';
// Keep each GitHub Pages project isolated on a shared host.
const ROOT = self.registration.scope;
const PREFIX = 'klubkom:' + ROOT + ':';
const CACHE = PREFIX + 'v15-6d76510dbae2';
const FILES = [
  "apple-touch-icon.png",
  "art.js?v=12",
  "atelier.js?v=9",
  "audio/basket.mp3?v=9",
  "audio/bell.mp3?v=9",
  "audio/bloom.mp3?v=9",
  "audio/button.mp3?v=9",
  "audio/chime.mp3?v=9",
  "audio/combo1.mp3?v=9",
  "audio/combo2.mp3?v=9",
  "audio/combo3.mp3?v=9",
  "audio/combo4.mp3?v=9",
  "audio/flutter.mp3?v=9",
  "audio/harbour.mp3?v=9",
  "audio/heights.mp3?v=9",
  "audio/hills.mp3?v=9",
  "audio/jump.mp3?v=9",
  "audio/key.mp3?v=9",
  "audio/lantern.mp3?v=9",
  "audio/letter.mp3?v=9",
  "audio/merge.mp3?v=9",
  "audio/merge1.mp3?v=9",
  "audio/paw0.mp3?v=9",
  "audio/paw1.mp3?v=9",
  "audio/paw2.mp3?v=9",
  "audio/purr.mp3?v=14",
  "audio/purr1.mp3?v=14",
  "audio/purr2.mp3?v=14",
  "audio/rest.mp3?v=9",
  "audio/sea.mp3?v=14",
  "audio/sheet.mp3?v=9",
  "audio/splash.mp3?v=9",
  "audio/square.mp3?v=9",
  "audio/starlight.mp3?v=14",
  "audio/starlight1.mp3?v=14",
  "audio/starlight2.mp3?v=14",
  "audio/tap.mp3?v=9",
  "audio/tap1.mp3?v=9",
  "audio/thread.mp3?v=9",
  "audio/twins.mp3?v=9",
  "audio/wool.mp3?v=9",
  "audio/wool1.mp3?v=9",
  "bay.webp?v=13",
  "beacon.webp?v=9",
  "bookends.js?v=14",
  "breath.js?v=9",
  "cards.js?v=9",
  "cast.js?v=14",
  "charms.js?v=10",
  "cinema.css?v=14",
  "cinema.js?v=14",
  "clouds.webp?v=10",
  "coast0.webp?v=13",
  "coast1.webp?v=13",
  "coast10.webp?v=13",
  "coast11.webp?v=13",
  "coast12.webp?v=13",
  "coast13.webp?v=13",
  "coast14.webp?v=13",
  "coast15.webp?v=13",
  "coast16.webp?v=13",
  "coast17.webp?v=13",
  "coast18.webp?v=13",
  "coast19.webp?v=13",
  "coast2.webp?v=13",
  "coast20.webp?v=13",
  "coast21.webp?v=13",
  "coast22.webp?v=13",
  "coast23.webp?v=13",
  "coast24.webp?v=13",
  "coast3.webp?v=13",
  "coast4.webp?v=13",
  "coast5.webp?v=13",
  "coast6.webp?v=13",
  "coast7.webp?v=13",
  "coast8.webp?v=13",
  "coast9.webp?v=13",
  "dusk.js?v=11",
  "early.js?v=14",
  "encore.css?v=10",
  "encore.js?v=11",
  "engine.js?v=12",
  "fabric.js?v=9",
  "game.css?v=9",
  "game.js?v=14",
  "grand.js?v=9",
  "guide.css?v=14",
  "guide.js?v=14",
  "harbour.js?v=9",
  "icon-192.png",
  "icon-512.png",
  "icon.svg?v=9",
  "index.html",
  "install.js",
  "lanes.css?v=14",
  "late.js?v=14",
  "life.js?v=9",
  "loom.css?v=10",
  "loom.js?v=12",
  "manifest.webmanifest",
  "map.webp?v=9",
  "nunito.ttf",
  "plyusha.mp4?v=14",
  "pocket.css?v=11",
  "pocket.js?v=14",
  "quiet.css?v=9",
  "quiet.js?v=9",
  "residents.js?v=13",
  "sky.webp?v=9",
  "soul.js?v=9",
  "sound.js?v=15",
  "streets.js?v=13",
  "tales.js?v=14",
  "thread.js?v=14",
  "town.js?v=14",
  "ui.js?v=9"
].map(file => new URL(file, ROOT).href);
const HOME = new URL('index.html', ROOT).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(url => new Request(url, {cache:'reload'})))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT) || req.headers.has('range')) return;
  const url = req.url.split('?')[0];
  const key = (url === ROOT || url === HOME) ? HOME : req.url;
  if (!FILES.includes(key)) return;
  event.respondWith(caches.match(key, {cacheName:CACHE})
    .catch(() => undefined)
    .then(hit => hit || fetch(req)));
});
