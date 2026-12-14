const prefix='gpu-lab:'+self.registration.scope+':';
const version=prefix+'research-1';
const assets=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  await cache.addAll(assets.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  const file=req.url.slice(self.registration.scope.length).split('?')[0]||'index.html';
  if(!assets.includes(file))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    const key=new URL(file,self.registration.scope).href;
    const cached=await cache.match(key);
    return cached||fetch(req);
  })());
});
