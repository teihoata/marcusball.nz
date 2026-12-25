/*
 * The service worker, so the installed app opens and hatches with no network. The build writes in
 * VERSION and FILES (see vite.config.ts); it is never used by the dev server.
 *
 * Nobody is trapped on an old version: the page comes from the network whenever there is one, the
 * built files have their contents in their names, and a new worker takes over only after a tap.
 */
const VERSION = 'f2db4fe701ce';
const FILES = ["./assets/index-CJrVTyse.js","./assets/choir-CL-ggKhw.js","./assets/choir-sheet-CuOBqmfS.js","./assets/grow-esCVB7Ph.js","./assets/lane-i3efm1-g.js","./assets/maker-BuTeKLRs.js","./assets/open-x_thdek-.js","./assets/play-DUD8JmDv.js","./assets/print-DFH7dQmR.js","./assets/render-DCgMqZqx.js","./assets/scene-C8cws_u0.js","./assets/sheet-D9VW3AUH.js","./assets/grandstander-latin-ext-wght-normal-CbHBOYCY.woff2","./assets/grandstander-latin-wght-normal-CQwu0ja0.woff2","./assets/greensleeves-CWpfyFB_.webp","./assets/index-DfqiAhgp.css","./assets/lane-t9esf8T6.css","./assets/nunito-latin-ext-wght-normal-CXYtwYOx.woff2","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2","./assets/ode-DpGgzHjG.webp","./assets/play-D82MDR1-.css","./assets/scene-DNjX6shf.css","./assets/sheet-C1z-Jkgt.css","./assets/twinkle-BJqXp1ai.webp","./assets/worker-X9m2cx0y.js","./index.html","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest"];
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
