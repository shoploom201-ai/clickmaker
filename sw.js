/* make-app.js 가 버전과 파일 목록을 채운다. 새 버전은 앱을 완전히 닫았다가 열면 적용된다. */
const VERSION = '20261226-derpy-v2', FILES = ["./","css/app.css","fonts/BlackHanSans-Regular.ttf","fonts/DoHyeon-Regular.ttf","fonts/fonts.css","fonts/Gaegu-Bold.ttf","fonts/Jua-Regular.ttf","js/app.js","js/connect.js","js/draw.js","js/export.js","js/ink.js","js/parts-face.js","js/parts-scene.js","js/render.js","js/rules.js","js/shapes.js","js/store.js","js/vendor/jszip.min.js","js/vendor/perfect-freehand.js","js/vendor/qrcode.js","icon-180.png","icon-192.png","icon-512.png","js/device.js","js/install.js","manifest.webmanifest"], PREFIX = 'clickmaker-';
self.addEventListener('install', e => e.waitUntil(caches.open(PREFIX + VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== PREFIX + VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(PREFIX + VERSION), hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
