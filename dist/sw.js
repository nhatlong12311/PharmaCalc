// Cache Storage is shared by every service worker on this origin.
const scope = self.registration.scope;
const prefix = 'pharmadesk:' + encodeURIComponent(scope) + ':';
const sourceId = '1d6c3658c742b4097ec9a52b253c858f877ca620407c28e97f6642d824cdc71d';
const openCatalog = sourceId.startsWith('catalog:');
const handbookHash = openCatalog ? sourceId.slice(8) : sourceId;
const cacheName = prefix + 'b7f8e49b024e:' + handbookHash;
const absolute = path => new URL(path, scope).href;
const shell = absolute('./');
const index = absolute('./index.html');
const handbook = openCatalog ? null : absolute('./handbook.pack?v=' + handbookHash);
const optional = [
  './icon-180.png', './icon-192.png', './icon-512.png',
  './manifest.webmanifest'
].map(absolute);
const fresh = url => new Request(url, {cache:'reload', redirect:'error'});

// Static hosts may ignore the query string or serve index.html for missing files.
// Validate the full binary before allowing a release to replace the active one.
async function downloadHandbook() {
  const response = await fetch(fresh(handbook));
  if (response.status !== 200 || response.headers.has('Content-Range')) {
    throw Error('Incomplete handbook (HTTP ' + response.status + ')');
  }
  const bytes = await response.clone().arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
  if (hash !== handbookHash) throw Error('Handbook checksum mismatch');
  return response;
}

async function cachedHandbook() {
  const cached = await caches.match(handbook, {cacheName}).catch(() => undefined);
  if (cached) return cached;
  // Recover after cache eviction. A storage quota error need not prevent online use.
  const response = await downloadHandbook().catch(() => null);
  if (!response) return Response.error();
  await caches.open(cacheName).then(cache => cache.put(handbook, response.clone())).catch(() => {});
  return response;
}

async function install() {
  const cache = await caches.open(cacheName);
  // The app bundles all scripts, styles, fonts and images in one document.
  // Refresh from the server even if the HTTP cache holds an earlier release.
  const preload = url => cache.add(fresh(url));
  try {
    await preload(shell);
    // During a rollout the host can still serve HTML for the previous pack.
    const page = await caches.match(shell, {cacheName});
    if (page?.status !== 200 || page.headers.has('Content-Range') ||
        !(await page.text()).includes('data-sha256="' + handbookHash + '"')) {
      throw Error('App shell does not match the handbook');
    }
    // The open library verifies and stores the catalog and groups on demand
    // in IndexedDB. Never prefetch a pack or a bulk export for this edition.
    if (!openCatalog) await cache.put(handbook, await downloadHandbook());
  } catch (error) {
    await caches.delete(cacheName).catch(() => {});
    throw error;
  }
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
  // Only serve the exact pack requested by this build. A different build's
  // requests pass through to the host while its new worker is installing.
  if (url.href === handbook) {
    event.respondWith(cachedHandbook());
    return;
  }
  url.search = '';
  const key = url.href === index ? shell : url.href;
  if (key === shell || optional.includes(key)) {
    event.respondWith(networkFirst(event.request, key));
  }
});
