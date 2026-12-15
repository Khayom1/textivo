const CACHE='textivo-v16';
const FILES=['./','./index.html','./css/style.css?v=16','./js/app.js?v=16','./manifest.json','./assets/textivo-icon.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('textivo-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
// A failed cache write must not discard a successful network response.
async function cacheResponse(request,response){
  if(!response.ok||response.status===206)return;
  try{
    const cache=await caches.open(CACHE);
    await cache.put(request,response.clone());
  }catch(error){
    // Cache Storage can reject writes (for example, quota or Vary: *).
    // Keep serving the network response; existing offline entries stay intact.
  }
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  const scope=new URL(self.registration.scope);
  const scopePrefix=scope.pathname.endsWith('/')?scope.pathname:`${scope.pathname}/`;
  if(url.origin!==scope.origin||(url.pathname!==scope.pathname&&!url.pathname.startsWith(scopePrefix)))return;
  const isAppAsset=(url.pathname.endsWith('/index.html')||url.pathname.endsWith('/'))||url.pathname.endsWith('/js/app.js')||url.pathname.endsWith('/css/style.css');
  if(isAppAsset){
    event.respondWith((async()=>{
      try{
        const fresh=await fetch(event.request,{cache:'no-store'});
        await cacheResponse(event.request,fresh);
        return fresh;
      }catch(error){return (await caches.match(event.request))||Response.error();}
    })());
    return;
  }
  event.respondWith((async()=>{
    const cached=await caches.match(event.request);
    if(cached)return cached;
    const response=await fetch(event.request);
    await cacheResponse(event.request,response);
    return response;
  })());
});
