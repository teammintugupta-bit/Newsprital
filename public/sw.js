// Breaking-news push notifications + PWA-installability service worker.
// Scope is the site root (served from /sw.js), so it can receive pushes for
// the whole site and qualify the site for "Add to Home Screen" alongside
// manifest.json. Kept deliberately tiny — no caching/offline logic here,
// every request still just goes to the network. A real offline cache is a
// separate, bigger feature than installability and isn't attempted here.

self.addEventListener("fetch", (event) => {
  event.respondWith(fetch(event.request));
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "हिंदी समाचार", body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "हिंदी समाचार";
  const options = {
    body: data.body || "",
    icon: "/icon.png",
    badge: "/icon.png",
    data: { url: data.url || "/" },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data && event.notification.data.url ? event.notification.data.url : "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url === url && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
