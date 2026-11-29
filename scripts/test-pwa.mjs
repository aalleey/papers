import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

// 1. Verify PNG assets
const expectedIcons = [
  ["public/icons/icon-192.png", 192, 192],
  ["public/icons/icon-512.png", 512, 512],
  ["public/icons/icon-maskable-192.png", 192, 192],
  ["public/icons/icon-maskable-512.png", 512, 512],
  ["public/icons/apple-touch-icon.png", 180, 180],
  ["public/icons/screenshot-mobile.png", 540, 960],
];

for (const [rel, w, h] of expectedIcons) {
  const buf = fs.readFileSync(rel);
  assert.ok(
    buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
    `${rel} is not a valid PNG`
  );
  assert.equal(buf.readUInt32BE(16), w, `${rel} width mismatch`);
  assert.equal(buf.readUInt32BE(20), h, `${rel} height mismatch`);
}
console.log("PASS: All 6 PNG assets verified with exact dimensions");

// 2. Simulate ServiceWorkerGlobalScope for public/sw.js
const listeners = {};
const store = new Map();

class MockResponse {
  constructor(body, init = {}) {
    this._body = body;
    this.status = init.status ?? 200;
    this.ok = this.status >= 200 && this.status < 300;
    this.type = init.type ?? "basic";
    this.redirected = init.redirected ?? false;
    this.headers = new Headers(init.headers || {});
  }
  clone() {
    return new MockResponse(this._body, {
      status: this.status,
      type: this.type,
      redirected: this.redirected,
      headers: this.headers,
    });
  }
  async text() {
    return this._body;
  }
  static error() {
    return new MockResponse("", { status: 0, type: "error" });
  }
}

function getCache(name) {
  if (!store.has(name)) store.set(name, new Map());
  const map = store.get(name);
  return {
    async add(req) {
      const url = typeof req === "string" ? req : req.url;
      map.set(
        url,
        new MockResponse(`cached:${url}`, {
          status: 200,
          headers: { "content-type": "text/html" },
        })
      );
    },
    async put(req, res) {
      const url = typeof req === "string" ? req : req.url;
      map.set(url, res);
    },
    async match(req) {
      const url = typeof req === "string" ? req : req.url;
      const found = map.get(url);
      return found ? found.clone() : undefined;
    },
  };
}

const cachesMock = {
  async open(name) {
    return getCache(name);
  },
  async keys() {
    return Array.from(store.keys());
  },
  async delete(name) {
    return store.delete(name);
  },
  async match(req) {
    const url = typeof req === "string" ? req : req.url;
    for (const map of store.values()) {
      if (map.has(url)) return map.get(url);
      try {
        const p = new URL(url).pathname;
        if (map.has(p)) return map.get(p);
      } catch {
        // ignore relative URL
      }
    }
    return undefined;
  },
};

let skipWaitingCount = 0;
let clientsClaimCalled = false;
let networkOnline = true;
let nextFetchOptions = {};

const sandbox = {
  self: {
    location: { origin: "https://www.paperwala.world" },
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    skipWaiting() {
      skipWaitingCount += 1;
      return Promise.resolve();
    },
    clients: {
      claim() {
        clientsClaimCalled = true;
        return Promise.resolve();
      },
    },
  },
  caches: cachesMock,
  Request: class MockRequest {
    constructor(url, init = {}) {
      this.url = url;
      this.cache = init.cache;
    }
  },
  Response: MockResponse,
  URL,
  Headers,
  Promise,
  fetch: async (req) => {
    const url = typeof req === "string" ? req : req.url;
    const opts = nextFetchOptions;
    nextFetchOptions = {};
    if (!networkOnline) throw new TypeError("Network offline");
    return new MockResponse(opts.body ?? `live:${url}`, {
      status: opts.status ?? 200,
      type: opts.type ?? "basic",
      redirected: opts.redirected ?? false,
      headers: opts.headers ?? { "content-type": "text/html" },
    });
  },
};

const swCode = fs.readFileSync("public/sw.js", "utf8");
const swVersionMatch = swCode.match(/const\s+CACHE_VERSION\s*=\s*["']([^"']+)["']/);
assert.ok(swVersionMatch, "CACHE_VERSION must be defined in public/sw.js");
const EXPECTED_STATIC_CACHE = `paperwala-static-${swVersionMatch[1]}`;
const EXPECTED_PAGES_CACHE = `paperwala-pages-${swVersionMatch[1]}`;
vm.runInNewContext(swCode, sandbox);

// Test install: precaches core assets and does NOT unconditionally skipWaiting
let installWait;
listeners.install({
  waitUntil(p) {
    installWait = p;
  },
});
await installWait;
assert.equal(skipWaitingCount, 0, "install must NOT unconditionally call skipWaiting");
assert.ok(store.has(EXPECTED_STATIC_CACHE), "static cache created");
assert.ok(store.get(EXPECTED_STATIC_CACHE).has("/offline"), "/offline precached");

// Test SKIP_WAITING message
listeners.message({ data: { type: "SKIP_WAITING" } });
assert.equal(skipWaitingCount, 1, "skipWaiting called on SKIP_WAITING message");

// Test activate cleans old paperwala caches only
store.set("paperwala-static-v0", new Map());
store.set("other-app-cache", new Map());
let activateWait;
listeners.activate({
  waitUntil(p) {
    activateWait = p;
  },
});
await activateWait;
assert.ok(clientsClaimCalled, "clients.claim called");
assert.ok(!store.has("paperwala-static-v0"), "old paperwala cache deleted");
assert.ok(store.has("other-app-cache"), "unrelated cache preserved");

function dispatchFetch(url, opts = {}) {
  let respondedWith = null;
  const headers = new Headers(opts.headers || {});
  const req = {
    url,
    method: opts.method || "GET",
    mode: opts.mode || "cors",
    headers,
  };
  listeners.fetch({
    request: req,
    respondWith(p) {
      respondedWith = p;
    },
  });
  return respondedWith;
}

// Never intercept API, POST, cross-origin, Range, RSC, /sw.js
assert.equal(dispatchFetch("https://www.paperwala.world/api/auth/client/me"), null, "/api/ not intercepted");
assert.equal(dispatchFetch("https://www.paperwala.world/pricing", { method: "POST" }), null, "POST not intercepted");
assert.equal(dispatchFetch("https://supabase.co/rest/v1/questions"), null, "cross-origin not intercepted");
assert.equal(
  dispatchFetch("https://www.paperwala.world/video.mp4", { headers: { range: "bytes=0-10" } }),
  null,
  "Range not intercepted"
);
assert.equal(
  dispatchFetch("https://www.paperwala.world/pricing", { headers: { RSC: "1" } }),
  null,
  "RSC not intercepted"
);
assert.equal(dispatchFetch("https://www.paperwala.world/pricing?_rsc=abc"), null, "_rsc query not intercepted");
assert.equal(dispatchFetch("https://www.paperwala.world/sw.js"), null, "/sw.js not intercepted");

// Public navigation online caches HTML, then serves from cache when offline
networkOnline = true;
const homeRes = await dispatchFetch("https://www.paperwala.world/", { mode: "navigate" });
assert.equal(await homeRes.text(), "live:https://www.paperwala.world/");

networkOnline = false;
const homeOffline = await dispatchFetch("https://www.paperwala.world/", { mode: "navigate" });
assert.equal(await homeOffline.text(), "live:https://www.paperwala.world/");

// Uncached public page offline falls back to /offline
const pricingOffline = await dispatchFetch("https://www.paperwala.world/pricing", { mode: "navigate" });
assert.equal(await pricingOffline.text(), "cached:/offline");

// Private route (/admin/users) NEVER cached even when visited online, falls back to /offline when offline
networkOnline = true;
const adminOnline = await dispatchFetch("https://www.paperwala.world/admin/users", { mode: "navigate" });
assert.equal(await adminOnline.text(), "live:https://www.paperwala.world/admin/users");
assert.ok(
  !store.get(EXPECTED_PAGES_CACHE)?.has("https://www.paperwala.world/admin/users"),
  "/admin must not be cached"
);

networkOnline = false;
const adminOffline = await dispatchFetch("https://www.paperwala.world/admin/users", { mode: "navigate" });
assert.equal(await adminOffline.text(), "cached:/offline");

// Static asset cache-first
networkOnline = true;
const static1 = await dispatchFetch("https://www.paperwala.world/_next/static/chunk-123.js");
assert.equal(await static1.text(), "live:https://www.paperwala.world/_next/static/chunk-123.js");
networkOnline = false;
const static2 = await dispatchFetch("https://www.paperwala.world/_next/static/chunk-123.js");
assert.equal(await static2.text(), "live:https://www.paperwala.world/_next/static/chunk-123.js");

// Uncached static asset when offline resolves cleanly to Response.error() (no unhandled rejection)
const missingStatic = await dispatchFetch("https://www.paperwala.world/_next/static/uncached.js");
assert.equal(missingStatic.type, "error", "uncached static asset offline returns Response.error()");

// Redirected HTML response must NOT be cached
networkOnline = true;
nextFetchOptions = { redirected: true, body: "redirected-login-html" };
const redirectedRes = await dispatchFetch("https://www.paperwala.world/home", { mode: "navigate" });
assert.equal(await redirectedRes.text(), "redirected-login-html");
assert.ok(
  !store.get(EXPECTED_PAGES_CACHE)?.has("https://www.paperwala.world/home"),
  "redirected HTML must not be cached"
);

// Cache-Control: no-store / private HTML must NOT be cached
nextFetchOptions = {
  body: "private-html",
  headers: { "content-type": "text/html", "cache-control": "private, no-store" },
};
const privateRes = await dispatchFetch("https://www.paperwala.world/select-questions", {
  mode: "navigate",
});
assert.equal(await privateRes.text(), "private-html");
assert.ok(
  !store.get(EXPECTED_PAGES_CACHE)?.has("https://www.paperwala.world/select-questions"),
  "no-store/private HTML must not be cached"
);

// /manifest.webmanifest is Network-First when online and falls back to cache when offline
networkOnline = true;
nextFetchOptions = {
  body: '{"name":"PaperWala v2"}',
  headers: { "content-type": "application/manifest+json" },
};
const manifestOnline = await dispatchFetch("https://www.paperwala.world/manifest.webmanifest");
assert.equal(await manifestOnline.text(), '{"name":"PaperWala v2"}');
networkOnline = false;
const manifestOffline = await dispatchFetch("https://www.paperwala.world/manifest.webmanifest");
assert.equal(await manifestOffline.text(), '{"name":"PaperWala v2"}');

console.log("PASS: All Service Worker lifecycle & edge-case tests passed!");
