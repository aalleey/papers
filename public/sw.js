const CACHE_VERSION = "v15";
const STATIC_CACHE = `paperwala-static-${CACHE_VERSION}`;
const PAGES_CACHE = `paperwala-pages-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

const PRIVATE_PATH_PREFIXES = [
  "/api",
  "/admin",
  "/login",
  "/register",
  "/profile",
  "/verification-pending",
];

function isPrivatePath(pathname) {
  return PRIVATE_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/favicon.ico" ||
    pathname === "/icon" ||
    pathname === "/apple-icon" ||
    /\.(?:png|jpg|jpeg|webp|svg|gif|ico|woff2?|ttf|otf|css|js)$/i.test(pathname)
  );
}

function isCacheableHtmlResponse(response) {
  if (!response || !response.ok || response.redirected) {
    return false;
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return false;
  }
  const cacheControl = (response.headers.get("cache-control") || "").toLowerCase();
  if (cacheControl.includes("no-store") || cacheControl.includes("private")) {
    return false;
  }
  return true;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        )
      )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("paperwala-") &&
                key !== STATIC_CACHE &&
                key !== PAGES_CACHE
            )
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET requests over HTTP(S) without Range headers
  if (request.method !== "GET" || request.headers.has("range")) {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return;
  }

  // Never intercept cross-origin requests or the service worker script itself
  if (url.origin !== self.location.origin || url.pathname === "/sw.js") {
    return;
  }

  // Never intercept API endpoints or Next.js RSC flight/prefetch requests
  if (
    url.pathname.startsWith("/api/") ||
    request.headers.get("RSC") === "1" ||
    request.headers.get("Next-Router-Prefetch") === "1" ||
    url.searchParams.has("_rsc")
  ) {
    return;
  }

  // Page navigations
  if (request.mode === "navigate") {
    // Private/authenticated routes: network-only with offline fallback
    if (isPrivatePath(url.pathname)) {
      event.respondWith(
        fetch(request).catch(async () => {
          const cachedOffline = await caches.match(OFFLINE_URL);
          return cachedOffline || Response.error();
        })
      );
      return;
    }

    // Public routes: network-first, update cache on cacheable 200 HTML, fallback to cache -> /offline
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheableHtmlResponse(response)) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;
          const cachedOffline = await caches.match(OFFLINE_URL);
          return cachedOffline || Response.error();
        })
    );
    return;
  }

  // Web App Manifest: network-first so manifest updates propagate, with offline cache fallback
  if (url.pathname === "/manifest.webmanifest") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === "basic") {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedManifest = await caches.match(request);
          return cachedManifest || Response.error();
        })
    );
    return;
  }

  // Static assets: cache-first with network fallback & cache refresh
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response.ok && response.type === "basic") {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => Response.error());
      })
    );
  }
});
