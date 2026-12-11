// Guarda o app (e o motor do cérebro offline) para abrir rápido e funcionar sem internet.
const CACHE = "jv8-v1";
const FILES = ["./jv8.html", "./jv8.json", "./jvn-192.png", "./jvn-512.png"];
const CDN = /^https:\/\/(esm\.run|cdn\.jsdelivr\.net)\//;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^(jv\d|jarvis|assistente)/.test(k) && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (CDN.test(e.request.url)) { // motor do cérebro offline: guarda e usa sem internet
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
    return;
  }
  if (url.origin !== location.origin) return; // chamadas à IA vão direto para a internet
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
