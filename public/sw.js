/* WeTask service worker：让这个每天都要打开的小站可以离线使用。 */
// __WETASK_PRECACHE_START__
const BUILD_ID = "dev";
const PRECACHE = ["./"];
// __WETASK_PRECACHE_END__

// 站点可能部署在子路径下（GitHub Pages），相对路径以 SW 自身位置为基准解析。
const SCOPE_URL = new URL("./", self.location).href;
const SCOPE_PATH = new URL(SCOPE_URL).pathname;
const CACHE_PREFIX = `wetask:${SCOPE_PATH}:`;
const CACHE_NAME = `${CACHE_PREFIX}${BUILD_ID}`;
const LEGACY_CACHE = "wetask-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE.map((url) => new URL(url, SCOPE_URL).href))),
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
              (key) => key === LEGACY_CACHE || (key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME),
            )
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});

function put(event, request, response) {
  if (!response || response.status !== 200 || response.type === "opaque" || response.redirected) {
    return response;
  }
  const copy = response.clone();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => put(event, request, response))
        .catch(
          async () =>
            (await caches.match(request)) || (await caches.match(SCOPE_URL)) || Response.error(),
        ),
    );
    return;
  }

  const cacheable = ["script", "style", "image", "font", "manifest"];
  if (!cacheable.includes(request.destination)) return;

  if (url.pathname.startsWith(`${SCOPE_PATH}_next/static/`)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => put(event, request, response))
          .catch(() => Response.error());
      }),
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => put(event, request, response))
      .catch(async () => (await caches.match(request)) || Response.error()),
  );
});
