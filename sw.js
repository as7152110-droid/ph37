const prefix = "ph37-shell:" + self.registration.scope + ":";
const name = prefix + "9cdee6b74e92d705";
const fromScope = (file) => new URL(file, self.registration.scope).href;
const index = fromScope("./index.html");
const pages = [self.registration.scope, index, ...["demo.html","share.html","ph37.html","1x.html","app.html"].map(fromScope)];
const assets = ["./1x.html","./admin/badges/index.html","./admin/multisig/index.html","./app.html","./assets/PolygonPanel-CsoV9m4B.js","./assets/Scanner-C-TZmhlL.js","./assets/index-B288Bksp.js","./assets/index-EywJze0T.css","./assets/inter-cyrillic-wght-normal-2agz58b6.woff2","./assets/inter-latin-wght-normal-B-_oQOMI.woff2","./assets/jetbrains-mono-cyrillic-wght-normal-D73BlboJ.woff2","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./demo.html","./fonts/Roboto-OFL.txt","./fonts/roboto-cyrillic.woff2","./fonts/roboto-latin.woff2","./index.html","./manifest.webmanifest","./ph37-health.json","./ph37-runner-192.png","./ph37-runner-384.png","./ph37-runner-512.png","./ph37.html","./puzzle/index.html","./quests/index.html","./runner.webp","./seated-180.png","./seated-192.png","./seated-48.png","./seated-512.png","./seated-mask.png","./share.html","./track.webp"].map(fromScope);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(assets.map(url=>new Request(url,{cache:"reload"})))));
});
self.addEventListener("message", event => {
  if(event.data==="ph37-apply-update")event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys
    .filter((key) => key.startsWith(prefix) && key !== name)
    .map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("push", event => {
  let test = false;
  try { test = event.data?.json()?.test === true; } catch {}
  event.waitUntil(self.registration.showNotification("Ph3/7", {
    body: test ? "Проверка прошла. Push работает." : "Новое личное сообщение", tag: test ? "ph37-test" : "ph37-inbox", icon: fromScope("./seated-192.png")
  }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window" });
    const client = windows.find(item => item.url.startsWith(self.registration.scope));
    if (!client) return self.clients.openWindow(fromScope("./app.html#chats"));
    await client.focus();
    client.postMessage("ph37-chats");
  })());
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const navigation = request.mode === "navigate" && pages.includes(url.origin + url.pathname);
  if (navigation) {
    event.respondWith(fetch(request).then(async response => {
      if (![403,451,502,503,504].includes(response.status)) return response;
      const cache = await caches.open(name);
      return await cache.match(index) || response;
    }).catch(async () => {
      const cache = await caches.open(name);
      return await cache.match(index) || Response.error();
    }));
  } else if (assets.includes(request.url) && !url.pathname.endsWith("/ph37-health.json")) {
    event.respondWith(caches.open(name).then((cache) => cache.match(request, { ignoreVary: true }))
      .then((response) => response || fetch(request)));
  }
});
