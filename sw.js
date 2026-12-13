// PlayRoom 앱 서비스 워커.
// 실시간 게임은 늘 최신 화면이 필요하므로 페이지·스크립트는 "네트워크 먼저, 안 되면 저장본"으로 연다.
// 사진·국기처럼 잘 안 바뀌는 파일과 글꼴·Firebase SDK는 저장본을 먼저 써서 빠르게 띄운다.
// Firebase 실시간 데이터(웹소켓·롱폴링)는 건드리지 않는다.
const VERSION = "playroom-v1";
const SHELL = `${VERSION}-shell`;
const PAGES = `${VERSION}-pages`;
const MEDIA = `${VERSION}-media`;
const MEDIA_MAX = 400;

const PRECACHE = [
  "/games/",
  "/quiz.html",
  "/app/app.js",
  "/app/offline.html",
  "/app/icon.svg",
  "/app/icons/icon-192.png",
  "/app/icons/icon-512.png",
  "/app/icons/apple-touch-icon.png",
  "/app/icons/favicon-32.png",
  "/manifest.webmanifest",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(SHELL)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isMedia = (url) => /\.(?:png|jpe?g|gif|webp|svg|ico|mp3|wav|ogg)$/i.test(url.pathname);

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic") cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = (await caches.match(req)) || (await caches.match(req, { ignoreSearch: true }));
    if (hit) return hit;
    if (req.mode === "navigate") return caches.match("/app/offline.html");
    throw err;
  }
}

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const fresh = fetch(req).then((res) => {
    if (res.ok || res.type === "opaque") {
      cache.put(req, res.clone()).then(() => trim(cacheName, MEDIA_MAX));
    }
    return res;
  }).catch(() => hit);
  return hit || fresh;
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname === "/sw.js") return;
    if (url.pathname.endsWith(".pdf")) return;
    e.respondWith(isMedia(url) ? staleWhileRevalidate(req, MEDIA) : networkFirst(req));
    return;
  }
  // 버전이 주소에 박힌 파일: 한 번 받으면 그대로 쓴다
  if (url.hostname === "fonts.gstatic.com" || (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/"))) {
    e.respondWith(cacheFirst(req, SHELL));
    return;
  }
  if (url.hostname === "fonts.googleapis.com") {
    e.respondWith(staleWhileRevalidate(req, SHELL));
  }
  // 그 밖의 외부 요청(Firebase 데이터 등)은 브라우저에 그대로 맡긴다
});
