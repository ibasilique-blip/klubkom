'use strict';
// Keep each GitHub Pages project isolated on a shared host.
const ROOT = self.registration.scope;
const PREFIX = 'klubkom:' + ROOT + ':';
const CACHE = PREFIX + 'v19-glint';
// These are independent of the app shell. Keep downloaded episodes when
// the shell changes. Revisions have separate URLs and cannot be mixed.
const FILMS = PREFIX + 'films';
const FILM_PATH = /^films\/(?:0\d|1[0-3])(?:\.mp4|\.webp|-(?:fx|music)\.m4a)\?v=[1-9]\d*$/;
const FILES = [
  "apple-touch-icon.png",
  "art.js?v=19",
  "atelier.js?v=19",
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
  "cinema.css?v=19",
  "cinema.js?v=19",
  "film-index.js?v=16",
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
  "encore.css?v=19",
  "encore.js?v=11",
  "route.js?v=17",
  "engine.js?v=19",
  "fabric.js?v=9",
  "game.css?v=19",
  "adventures.js?v=19",
  "game.js?v=19",
  "grand.js?v=9",
  "guide.css?v=19",
  "guide.js?v=19",
  "harbour.js?v=9",
  "icon-192.png",
  "icon-512.png",
  "icon.svg?v=9",
  "index.html",
  "install.js?v=19",
  "lanes.css?v=14",
  "late.js?v=14",
  "life.js?v=9",
  "adventures.css?v=19",
  "loom.css?v=19",
  "loom.js?v=19",
  "manifest.webmanifest",
  "map.webp?v=9",
  "nunito.ttf",
  "pocket.css?v=19",
  "pocket.js?v=19",
  "quiet.css?v=19",
  "quiet.js?v=19",
  "residents.js?v=19",
  "sky.webp?v=9",
  "soul.js?v=9",
  "sound.js?v=19",
  "streets.js?v=13",
  "tales.js?v=14",
  "thread.js?v=14",
  "town.js?v=19",
  "ui.js?v=19"
].map(file => new URL(file, ROOT).href);
const HOME = new URL('index.html', ROOT).href;

const AUDIO = FILES.filter(url => url.startsWith(ROOT+'audio/'));
const CORE = FILES.filter(url => !AUDIO.includes(url));
const reload = url => new Request(url, {cache:'reload'});
let loading;
function fillAudio(cache, urls) {
  if (loading) return loading;
  const pending = [...urls];
  async function load() {
    while (pending.length) {
      const url = pending.shift();
      try {
        const signal = globalThis.AbortSignal?.timeout?.(10000);
        await cache.addAll([new Request(url, {cache:'reload',signal})]);
      } catch {} // Keep the entire shell and all other sounds.
    }
  }
  loading = Promise.all(Array.from({length:6},load)).finally(() => {loading=undefined});
  return loading;
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE.map(reload));
    await fillAudio(cache,AUDIO);
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type!=='offline-status' || !event.source) return;
  event.waitUntil((async () => {
    const result={type:'offline-status',version:19,ready:false,missing:AUDIO.length};
    try {
      const cache=await caches.open(CACHE);
      const entries=async()=>new Set((await cache.keys()).map(req=>req.url));
      let saved=await entries();
      if(event.data.retry){
        await fillAudio(cache,AUDIO.filter(url=>!saved.has(url)));
        saved=await entries();
      }
      result.ready=CORE.every(url=>saved.has(url));
      result.missing=AUDIO.filter(url=>!saved.has(url)).length;
    } catch {}
    event.source.postMessage(result);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE && key !== FILMS)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
function serveFilm(event) {
  const req = event.request;
  let saved;
  const reply = caches.match(req, {cacheName:FILMS}).catch(() => null).then(async hit => {
    if (hit) return hit;
    const response = await fetch(req);
    if (response.status === 200 && !response.redirected) {
      const copy = response.clone();
      saved = caches.open(FILMS).then(cache => cache.put(req, copy)).catch(() => {});
    }
    return response;
  });
  event.waitUntil(reply.then(() => saved, () => {}));
  event.respondWith(reply);
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT) || req.headers.has('range')) return;
  if (FILM_PATH.test(req.url.slice(ROOT.length))) return serveFilm(event);
  const url = req.url.split('?')[0];
  const key = (url === ROOT || url === HOME) ? HOME : req.url;
  if (!FILES.includes(key)) return;
  event.respondWith(caches.match(key, {cacheName:CACHE})
    .catch(() => undefined)
    .then(hit => hit || fetch(req)));
});
