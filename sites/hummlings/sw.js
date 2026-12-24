/*
 * The service worker, so the installed app opens and hatches with no network. The build writes in
 * VERSION and FILES (see vite.config.ts); it is never used by the dev server.
 *
 * Nobody is trapped on an old version: the page comes from the network whenever there is one, the
 * built files have their contents in their names, and a new worker takes over only after a tap.
 */
const VERSION = 'd7279eb571b6';
const FILES = ["./assets/index-CVxN4RX6.js","./assets/choir-DwIkU4qX.js","./assets/choir-sheet-iS_ZRBQp.js","./assets/grow-B-VjXSJo.js","./assets/maker-DaU7pZPl.js","./assets/open-UZsIc_UI.js","./assets/play-C5ovib01.js","./assets/print-C1iS9H1Y.js","./assets/render-DVSN4Gsk.js","./assets/scene-CpqdrMkn.js","./assets/sheet-DKaNJek_.js","./assets/grandstander-latin-ext-wght-normal-CbHBOYCY.woff2","./assets/grandstander-latin-wght-normal-CQwu0ja0.woff2","./assets/index-Cr3qsus0.css","./assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2","./assets/play-DcwyR_aP.css","./assets/scene-CT5rkD1V.css","./assets/sheet-C1z-Jkgt.css","./assets/worker-X9m2cx0y.js","./index.html","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest"];
const PREFIX = `hummlings ${self.registration.scope} `;
const CACHE = PREFIX + VERSION;
const PAGE = new URL('./index.html', self.registration.scope).href;
const PATIENCE = 4000; // ms before a slow network gives way to the saved page

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(FILES.map((file) => new Request(new URL(file, self.registration.scope), { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'take over') void self.skipWaiting();
});

const saved = async (request) => (await caches.open(CACHE)).match(request, { ignoreVary: true });

/** The app itself, whatever follows its address (?gallery, ?tune=, links after #). */
const isPage = (request) => {
  const { origin, pathname } = new URL(request.url);
  return request.mode === 'navigate' && [self.registration.scope, PAGE].includes(origin + pathname);
};

async function page(request) {
  let timer;
  const slow = new Promise((resolve, reject) => (timer = setTimeout(reject, PATIENCE)));
  try {
    const response = await Promise.race([fetch(request), slow]);
    if (response.status >= 500) throw new Error(String(response.status));
    return response;
  } catch (error) {
    const copy = await saved(PAGE);
    if (copy) return copy;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(isPage(request) ? page(request) : saved(request).then((copy) => copy ?? fetch(request)));
});
