/* Versioned, scope-local release. Failed installs leave the prior cache active. */
importScripts('./release.js');
const cacheName='collectors-row-'+self.RELEASE;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(self.FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE')event.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('collectors-row-')&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
 const url=new URL(event.request.url),relative=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 const path=event.request.mode==='navigate'&&['','index.html'].includes(relative)?'index.html':relative;
 if(!self.FILES.includes(path))return;
 event.respondWith((async()=>{const cache=await caches.open(cacheName);return await cache.match(new URL(path,self.registration.scope))||fetch(event.request)})());
});
