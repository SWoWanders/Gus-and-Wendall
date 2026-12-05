// Lets the page use several processor cores for the Kokoro voices (and the on-phone minds).
// Browsers only allow that on "cross-origin isolated" pages, and GitHub Pages cannot send the two
// headers that turn it on, so this small service worker adds them to every response.
// "credentialless" keeps pictures and files from other sites (the CDN, Hugging Face, archives) working.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  let r = e.request;
  if (r.cache === 'only-if-cached' && r.mode !== 'same-origin') return;
  if (r.mode === 'no-cors') r = new Request(r, { credentials: 'omit' });   // what "credentialless" expects for pictures from other sites
  e.respondWith(fetch(r).then(res => {
    if (!res || res.status === 0 || res.type === 'opaque') return res;
    const h = new Headers(res.headers);
    h.set('Cross-Origin-Embedder-Policy', 'credentialless');
    h.set('Cross-Origin-Opener-Policy', 'same-origin');
    return new Response([101, 204, 205, 304].includes(res.status) ? null : res.body, { status: res.status, statusText: res.statusText, headers: h });
  }).catch(() => fetch(r)));
});
