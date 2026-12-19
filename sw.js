const CACHE_NAME = "sarcini-app-v3";
const FISIERE_DE_SALVAT = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        FISIERE_DE_SALVAT.map((url) => cache.add(url))
      );
    })
  );
});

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
    }).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener("push", (event) => {
  let date = {
    title: "🛒 Listă nouă de cumpărături!",
    body: "Ai primit sarcini noi de la o prietenă.",
    url: "./"
  };

  if (event.data) {
    try {
      date = { ...date, ...event.data.json() };
    } catch (e) {
      date.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(date.title, {
      body: date.body,
      vibrate: new Array(200, 100, 200),
      tag: "sarcina-noua",
      renotify: true,
      data: { url: date.url }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((lista) => {
      for (const client of lista) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(event.notification.data.url || "./");
    })
  );
});

