const CACHE = "ijazai-v1";
const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

// 1. Install - Sab files cache karo
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => {
      console.log("Ijaz Ai files cached");
      return cache.addAll(FILES);
    })
  );
  self.skipWaiting(); // Naya SW turant on ho jaye
});

// 2. Activate - Purana cache saaf karo
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// 3. Fetch - Pehle cache check karo, na mile to internet se
self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request).catch(() => {
        // Agar internet bhi nahi hai to offline page dikhao
        return caches.match("./index.html");
      });
    })
  );
});
