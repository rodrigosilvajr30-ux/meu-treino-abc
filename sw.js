// Guarda o app para abrir sem internet. Busca versão nova quando há rede.
const C = "meu-treino-1", F = "https://cdn.jsdelivr.net/npm/@fontsource/big-shoulders-display@5.3.1/files/big-shoulders-display-latin-800-normal.woff2";
const A = ["./", "manifest.webmanifest", "icon-180.png", "icon.svg"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(A).then(() => c.add(F).catch(() => {}))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("meu-treino-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || (new URL(e.request.url).origin !== location.origin && e.request.url !== F)) return;
  const k = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const net = fetch(e.request).then(r => { if (r.ok) c.put(k, r.clone()); return r; });
    const old = await c.match(k);
    if (old) { e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
