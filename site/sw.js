// Mise en cache pour l'usage hors ligne. La version change à chaque construction du site.
const CACHE = "hgn-/*VERSION*/";
const AUDIO = "hgn-audio"; // conservé d'une version à l'autre
const LIB = "hgn-lib"; // three.js et textures du village 3D : conservés d'une version à l'autre
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AUDIO && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  if (same && url.pathname.includes("/audio/") && url.pathname.endsWith(".mp3")) {
    // Audio : cache d'abord, puis réseau en gardant une copie. Réponse complète même si le lecteur demande un extrait.
    e.respondWith(caches.open(AUDIO).then(c => c.match(url.pathname).then(r => r || fetch(url.pathname).then(resp => { if (resp.ok) c.put(url.pathname, resp.clone()); return resp; }))));
  } else if (same && url.pathname.includes("/lib/")) {
    // Village 3D (three.js, ~2 Mo) : copie locale tout de suite, mise à jour discrète en arrière-plan.
    e.respondWith(caches.open(LIB).then(c => c.match(url.pathname).then(r => {
      const net = fetch(req).then(resp => { if (resp.ok) c.put(url.pathname, resp.clone()); return resp; });
      if (r) { e.waitUntil(net.catch(() => {})); return r; }
      return net;
    })));
  } else if (same) {
    // Réseau d'abord (pour récupérer les nouveaux cours). Si le réseau est lent (plus de 3,5 s), on ouvre tout de suite la copie locale :
    // l'appli reste instantanée avec un mauvais signal, et la copie se met à jour en arrière-plan.
    e.respondWith(new Promise(res => {
      let done = false;
      const local = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("index.html"));
      const timer = setTimeout(() => { local().then(r => { if (r && !done) { done = true; res(r); } }); }, 3500);
      fetch(req, { cache: "no-store" }).then(r => {
        clearTimeout(timer);
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        if (!done) { done = true; res(r); }
      }).catch(() => {
        clearTimeout(timer);
        if (!done) local().then(r => { done = true; res(r || Response.error()); });
      });
    }));
  } else if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    // Polices : cache d'abord. Tout le reste (dont la synchronisation GitHub) passe directement par le réseau.
    e.respondWith(
      caches.match(req).then(r => r || fetch(req).then(resp => { const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return resp; }).catch(() => new Response("", { status: 504 })))
    );
  }
});
