// Cache Storage is shared by every service worker on this origin.
const scope = self.registration.scope;
const prefix = 'pharmadesk:' + encodeURIComponent(scope) + ':';
const cacheName = prefix + '848984ade0ee';
const absolute = path => new URL(path, scope).href;
const shell = absolute('./');
const index = absolute('./index.html');
const optional = [
  './icon-180.png', './icon-192.png', './icon-512.png',
  './manifest.webmanifest', './PharmaDesk.html'
].map(absolute);

async function install() {
  const cache = await caches.open(cacheName);
  // The app bundles all scripts, styles, fonts and images in one document.
  // Refresh from the server even if the HTTP cache holds an earlier release.
  const preload = url => cache.add(new Request(url, {cache:'reload', redirect:'error'}));
  await preload(shell);
  await Promise.allSettled(optional.map(preload));
  await self.skipWaiting();
}

async function activate() {
  const keys = await caches.keys();
  const obsolete = keys.filter(key => key.startsWith(prefix) && key !== cacheName);
  await Promise.all(obsolete.map(key => caches.delete(key)));
  await self.clients.claim();
}

async function networkFirst(request, key) {
  const response = await fetch(request).catch(() => null);
  // Preserve redirects, access restrictions and other non-server errors.
  if (response && response.status < 500) return response;
  const cached = await caches.match(key, {cacheName}).catch(() => undefined);
  return cached || response || Response.error();
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // Normalize only the offline lookup. Keep the network request unchanged.
  const url = new URL(event.request.url);
  url.hash = '';
  url.search = '';
  const key = url.href === index ? shell : url.href;
  if (key === shell || optional.includes(key)) {
    event.respondWith(networkFirst(event.request, key));
  }
});
