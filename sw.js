/* NurseVault offline shell (v14)
   Opens the site quickly and keeps it working when the network is weak.
   Payments, login, downloads and AI still need internet.
   Change CACHE below whenever you want every visitor to refresh their saved copy. */
const CACHE = "nursevault-shell-v47";

/* Core shell: enough to paint home without waiting on the network.
   nck.js and tools.js are NOT pre-cached — they load on demand and are
   cached at runtime the first time the user opens those sections. */
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./styles.css",
  "./app.js", "./nv-terms.js",
  "./nv-plan.js",
  "./nv-boot.js",
  "./nv-events.js",
  "./nv-page.js",
  "./nv-welcome.js",
  "./nv-notify.js",
  "./nv-icons.js",
  "./nv-preview.js",
  "./nursing-bg-soft.jpg",
  "./whats-new.json"
];

/* Optional samples — skip quietly if missing from this deploy */
const OPTIONAL = [
  "./samples/sample-1.jpg",
  "./samples/sample-2.jpg",
  "./samples/sample-3.jpg",
  "./samples/sample-4.jpg",
  "./samples/sample-5.jpg"
];

const NAV_TIMEOUT_MS = 4000; // on slow mobile data, show the saved copy instead of a blank wait

async function clean(res) {
  if (!res || !res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

function save(cache, key, res) {
  if (res && res.status === 200 && res.type === "basic") return cache.put(key, res);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        SHELL.map((url) =>
          fetch(url).then(clean).then((res) => save(cache, url, res)).catch(() => {})
        ).concat(
          OPTIONAL.map((url) =>
            fetch(url).then(clean).then((res) => save(cache, url, res)).catch(() => {})
          )
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function offlinePage() {
  return caches.match("./index.html").then((r) => r || caches.match("./"));
}

const BASE = new URL("./", self.location).pathname;
const ADMIN_RE = new RegExp("^" + BASE + "admin(\\.html|[/-].*)?$");
function isHome(url) { return url.pathname === BASE || url.pathname === BASE + "index.html"; }

/* Same-origin static assets we are happy to cache at runtime (lazy chunks, etc.) */
function isCacheableAsset(url) {
  const p = url.pathname;
  return /\.(js|css|png|jpg|jpeg|webp|svg|woff2?|json)$/i.test(p);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (req.headers.has("range")) return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin !== self.location.origin) return;
  if (ADMIN_RE.test(url.pathname)) return;

  // Page navigations: network first (4s timeout), fall back to saved shell
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const network = fetch(req).then(async (res) => {
        if (res.ok && isHome(url)) {
          // Make both copies up front: cache.put() uses up a body, so cloning after the first save throws
          // and "./" would never refresh.
          const copyIndex = await clean(res.clone());
          const copyRoot = await clean(res.clone());
          caches.open(CACHE).then((c) => Promise.all([
            save(c, "./index.html", copyIndex),
            save(c, "./", copyRoot)
          ])).catch(() => {});
        }
        return res;
      });
      const timeout = new Promise((resolve) => setTimeout(() => resolve(null), NAV_TIMEOUT_MS));
      try {
        const first = await Promise.race([network, timeout]);
        if (first) return first;
        const cached = await offlinePage();
        if (cached) { network.catch(() => {}); return cached; }
        return await network;
      } catch (e) {
        return (await offlinePage()) || Response.error();
      }
    })());
    return;
  }

  // Static assets: cache-first, refresh in background (includes lazy nck.js / tools.js after first use)
  if (isCacheableAsset(url)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        const fresh = fetch(req)
          .then((res) => {
            if (res && res.status === 200 && res.type === "basic") {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      })
    );
    return;
  }

  // Everything else same-origin: network, with cache fallback if we happen to have it
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic" && isCacheableAsset(url)) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error()))
  );
});
