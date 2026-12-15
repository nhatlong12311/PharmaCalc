const name="pharmadesk-b7c868c1cad9";
const files=['./','./index.html','./icon-180.png','./icon-192.png','./icon-512.png','./manifest.webmanifest','./PharmaDesk.html'];
const urls=files.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('pharmadesk-')&&k!==name).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const url = new URL(e.request.url);
  // Tabs share the same HTML document, including on an offline reload.
  url.hash='';
  if(e.request.method!=='GET' || !urls.includes(url.href))return;
  e.respondWith(fetch(e.request).catch(async()=> (await caches.open(name)).match(url.href)));
});
