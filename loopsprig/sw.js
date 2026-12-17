const prefix='loopsprig-safari-';
const current=prefix+'ae90b826cba2';
const base=new URL('./',self.location.href);
const files=['index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
const urls=files.map(f=>new URL(f,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(current);
  const responses=await Promise.all(urls.map(url=>fetch(url,{cache:'reload'})));
  if(responses.some(r=>!r.ok)) throw Error('Incomplete release');
  const page=await responses[0].clone().text();
  if(!page.includes('data-build="ae90b826cba2"'))throw Error('Mixed release');
  await Promise.all(responses.map((r,i)=>cache.put(urls[i],r)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET' || u.origin!==base.origin || !u.pathname.startsWith(base.pathname))return;
  const path=u.pathname.slice(base.pathname.length)||'index.html';
  if(!files.includes(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    const cached=await cache.match(new URL(path,base).href);
    return cached || fetch(event.request);
  })());
});
