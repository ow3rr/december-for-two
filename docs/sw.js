const prefix='december-for-two-'
const version=prefix+'64b8c54f06eac2'
const files=["app.webmanifest","art/petersburg.svg","art/tall-600.webp","art/tall-898.webp","art/wide-1200.webp","art/wide-1672.webp","assets/Map-BqWoU6hh.js","assets/Map-JRIpaTOP.css","assets/bad-script-cyrillic-400-normal-DiCCMyg0.woff2","assets/bad-script-latin-400-normal-BmdsbNWy.woff2","assets/cormorant-garamond-cyrillic-wght-normal-BWCqVJN0.woff2","assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","assets/index-BhJ7Dv2R.css","assets/index-G46Br-e4.js","assets/manrope-cyrillic-wght-normal-DfGDO6bq.woff2","assets/manrope-latin-wght-normal-B6Sd7_ZV.woff2","icon-192.png","icon-512.png","index.html","licenses/bad-script.txt","licenses/cormorant-garamond.txt","licenses/leaflet.txt","licenses/lucide-react.txt","licenses/manrope.txt","licenses/react-dom.txt","licenses/react.txt","mark.svg","mask-512.png","photos/bek-sm.webp","photos/books-sm.webp","photos/bridge-sm.webp","photos/bridge.webp","photos/canal-sm.webp","photos/cocoa-sm.webp","photos/dessert-sm.webp","photos/dreamers-sm.webp","photos/erarta-sm.webp","photos/fin-sm.webp","photos/fin.webp","photos/first-sm.webp","photos/food-sm.webp","photos/frost-sm.webp","photos/games-sm.webp","photos/guests-sm.webp","photos/hat-sm.webp","photos/holland-sm.webp","photos/ice-sm.webp","photos/ice.webp","photos/idiot-sm.webp","photos/isaac-sm.webp","photos/isaac.webp","photos/kiss-sm.webp","photos/kolomna-sm.webp","photos/kuznia-sm.webp","photos/letter-sm.webp","photos/letter.webp","photos/lights-sm.webp","photos/lovers-sm.webp","photos/lumo-sm.webp","photos/market-sm.webp","photos/moika-sm.webp","photos/morning-sm.webp","photos/music-sm.webp","photos/nevsky-sm.webp","photos/organ-sm.webp","photos/palace-sm.webp","photos/paper-sm.webp","photos/pier-sm.webp","photos/pio-sm.webp","photos/port-sm.webp","photos/pyshki-sm.webp","photos/reflection-sm.webp","photos/rene-sm.webp","photos/rink-sm.webp","photos/sever-sm.webp","photos/sky-sm.webp","photos/stamp-sm.webp","photos/street-sm.webp","photos/street.webp","photos/teplo-sm.webp","photos/waffle-sm.webp","photos/walk-sm.webp","photos/world-sm.webp","photos/world.webp","preview.jpg","touch.png"]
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