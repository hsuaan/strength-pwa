const CACHE='strength-pwa-1.13.0.0';
const CORE=[
  './manifest.webmanifest',
  './schedule_patch.js?v=1.13.0',
  './sync_guard.js?v=1.13.0',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE);
    const raw=await fetch('./index.html',{cache:'no-store'});
    if(!raw.ok) throw new Error("Unavailable HTML");
    await cache.put('./index.html',raw.clone());
    await cache.put('./',raw.clone());
  })());
  self.skipWaiting();
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith("strength-pwa-") && k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;
  const url=new URL(event.request.url);
  if(url.origin===location.origin){
    const isHtml=event.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
    if(isHtml){
      event.respondWith((async()=>{
        try{
          const req=new Request(event.request,{cache:'no-store'});
          const raw=await fetch(req);
          if(!raw.ok) throw new Error("Unavailable HTML");
          const cache=await caches.open(CACHE);
          await cache.put('./index.html',raw.clone());
          await cache.put('./',raw.clone());
          return raw;
        }catch(e){
          return (await caches.match(event.request))||(await caches.match('./index.html'));
        }
      })());
      return;
    }
    event.respondWith(fetch(event.request).then(response=>{
      if(!response.ok) return caches.match(event.request).then(hit=>hit||response);
      const copy=response.clone();
      caches.open(CACHE).then(cache=>cache.put(event.request,copy));
      return response;
    }).catch(()=>caches.match(event.request)));
    return;
  }
  if(url.hostname==='cdn.jsdelivr.net'){
    event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
      caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));
      return response;
    })));
  }
});
