// ===== CJR Game - sw.js, offline wala =====
const CACHE = "cjr-game-v4";
const FILES = ["./", "./index.html", "./style.css", "./app.js", "./chat.js",
  "./admin.js", "./chess.js", "./mario.js", "./running.js", "./fight.js",
  "./snake.js",
  "./monster/data.js", "./monster/sound.js", "./monster/menu.js",
  "./monster/collection.js", "./monster/friends.js", "./monster/map.js",
  "./monster/battle.js",
  "./moregames.js", "./firebase.js", "./manifest.json", "./CJR-hub.png"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(FILES.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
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
  // Chat, login, bahar wali cheez hamesha internet se, purana na dikhe
  if (url.includes("firestore") || url.includes("googleapis") ||
      url.includes("identitytoolkit") || url.includes("firebase") ||
      url.includes("cdnjs") || url.includes("jsdelivr") ||
      url.includes("threejs.org")) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && url.startsWith(self.location.origin)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() =>
      caches.match(e.request)
        .then(hit => hit || caches.match("./index.html"))
    )
  );
});