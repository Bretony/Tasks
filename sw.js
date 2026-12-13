const CACHE_NAME = "sarcini-app-v1";
const FISIERE_DE_SALVAT = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./img.icons8.png",
  "./sageata-alba.png"
];

// Instalare Service Worker și salvarea fișierelor în cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FISIERE_DE_SALVAT);
    })
  );
});

// Curățarea versiunilor vechi de cache când actualizezi aplicația
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((numeCache) => {
      return Promise.all(
        numeCache.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Servirea fișierelor din cache (funcționează și offline)
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((raspunsCache) => {
      return raspunsCache || fetch(event.request);
    })
  );
});
