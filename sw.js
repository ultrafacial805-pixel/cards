const C = "cards-1796964897204";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== "cards-audio").map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (e.request.mode === "navigate") { // 새 버전 우선, 지하철 등 오프라인이면 저장본
    e.respondWith(fetch(new Request(e.request.url, { cache: "no-store", credentials: "same-origin" })).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put("./index.html", cp)); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  if (/\/a\/[0-9a-f]{16}\.bin$/.test(e.request.url)) { // AI 성우 음성: 한 번 받으면 휴대폰에 저장(지하철에서도 재생)
    e.respondWith(caches.open("cards-audio").then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
