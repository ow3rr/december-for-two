const prefix='december-for-two-'
const version=prefix+'__REV__'
const files=['__FILES__']
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())
))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const target=request.mode==='navigate'?'index.html':request
  const saved=await cache.match(target,{ignoreSearch:true})
  if(saved)return saved
  try{
   const r=await fetch(request)
   if(r.ok){await cache.put(request,r.clone());return r}
   if(request.destination!=='image')return r
  }catch{}
  const fallback=await cache.match(request.url.replace(/\.webp$/,'-sm.webp'))
  return fallback||Response.error()
 })())
})