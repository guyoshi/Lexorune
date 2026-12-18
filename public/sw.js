// Only public, versioned static assets and the generic offline screen are cached.
// Never cache authentication, learner data, recordings, or assessment results.
const CACHE="lexorune-offline-v1";
const PRONUNCIATION_CACHE="lexorune-pronunciada-v2";
const PACKAGE_PATHS=new Set([
 "/pronunciada/v2/manifest.json",
 "/pronunciada/v2/pronunciada.js",
 "/pronunciada/v2/pronunciada-wasm-main.js",
 "/pronunciada/v2/pronunciada-wasm-main.wasm",
 ...[0,1,2].map(n=>"/pronunciada/v2/models/model-"+n+".bin"),
 ...["en","es"].flatMap(lang=>["/pronunciada/v2/models/pronunciada-"+lang+".bin","/pronunciada/v2/targets/"+lang+".json"])
]);
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.add("/offline.html")).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>(key.startsWith("lexorune-offline-")&&key!==CACHE)||(key.startsWith("lexorune-pronunciada-")&&key!==PRONUNCIATION_CACHE)).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function pronunciationAsset(request,pathname){
 // Keep large pinned models/WASM cache-first; keep targets/manifest network-first so new phrases arrive without re-downloading 52 MB.
 const fresh=pathname.endsWith(".json");
 let cache,saved;
 try{cache=await caches.open(PRONUNCIATION_CACHE);saved=await cache.match(request);if(saved&&!fresh)return saved;}catch{}
 try{
  const response=await fetch(request);
  if(cache&&response.ok&&response.status===200&&!response.redirected&&!/text\/html/i.test(response.headers.get("content-type")||"")){
   try{await cache.put(request,response.clone());}catch{}
  }
  return response;
 }catch(err){if(saved)return saved;throw err;}
}
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;
 if(request.mode!=="navigate"&&!url.search&&PACKAGE_PATHS.has(url.pathname)){event.respondWith(pronunciationAsset(request,url.pathname));return;}
 if(request.mode!=="navigate")return;
 event.respondWith(fetch(request).catch(()=>caches.match("/offline.html").then(response=>response||new Response("Sem conexão",{status:503}))));
});
