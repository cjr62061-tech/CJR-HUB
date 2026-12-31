const CACHE = "cjr-game-v1";
const FILES = ["./", "./index.html", "./style.css", "./app.js", "./chat.js",
  "./admin.js", "./chess.js", "./mario.js", "./running.js", "./fight.js",
  "./snake.js", "./moregames.js", "./firebase.js", "./manifest.json",
  "./CJR-hub.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = e.request.url;
  if (url.includes("firestore") || url.includes("googleapis") ||
      url.includes("threejs.org")) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});