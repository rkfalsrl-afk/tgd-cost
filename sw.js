/* 태극당 원가 계산기 — 오프라인 캐시 서비스워커
   앱은 단일 HTML 파일이라 화면 전체(HTML·CSS·JS·로고)가 캐시 하나로 열린다.
   자료는 브라우저 localStorage 에 남으므로 인터넷이 끊겨도 계산·인쇄가 모두 된다. */
const CACHE = 'tgd-cost-app-v16';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      /* 파일 하나가 없어도 설치가 통째로 실패하지 않게 하나씩 담는다 */
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k.indexOf('tgd-cost-app-') === 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;                 /* 저장·내보내기는 네트워크 그대로 */
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;  /* 바깥 주소는 건드리지 않는다 */
  if (req.mode === 'navigate') {                    /* 화면 열기 — 새 파일 우선, 없으면 캐시 */
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
    );
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
