'use strict';
const CACHE='tygr-pressing-days-v041-20261230';
const SCOPE=new URL(self.registration.scope);
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg'];
const KEYS=FILES.map(p=>new URL(p,SCOPE).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(KEYS.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('tygr-pressing-days-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 const key=new URL(url.pathname,SCOPE.origin).href;
 if(!KEYS.includes(key))return;
 event.respondWith((async()=>{
 const cache=await caches.open(CACHE);
 try{
  const response=await fetch(req);
  if(response.ok){await cache.put(key,response.clone());return response;}
  if(response.status!==404)return response;
 }catch(_){}
 const fallback=await cache.match(key);
 return fallback||new Response('Open Pressing Days online once to enable offline play.',{status:503,headers:{'Content-Type':'text/plain'}});
 })());
});

