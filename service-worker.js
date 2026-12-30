const CACHE_NAME='atlas-v11-65-consolidation-antechrist-nietzsche-wagner-da-app-20261230';
const CORE=['./','./index.html','./manifest.webmanifest','./atlas-bull.svg','./atlas-icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./atelier.css','./atlas1-operative.js','./atlas1-pedagogie-data.js','./atlas1-pedagogie.js','./atlas1-pedagogie.css','./atelier.js','./oeuvre.js','./atlas2.css','./atlas2-data.js','./atlas2-content.js','./atlas2-audit.js','./atlas2-relations.js','./atlas2.js','./atlas2-v43-data.js','./atlas-hub.js','./atlas-hub.css','./atlas1-v11.js?v=11.65','./atlas1-v11.css?v=11.65','./atlas3.css','./atlas3-content.js','./atlas3-v15.js','./atlas3-reader.js','./atlas3-fondations.js','./atlas3-artaud.js','./atlas3-bataille.js','./atlas3-nectar.js'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(res=>{const copy=res.clone();const cacheKey=url.pathname.endsWith('/atlas2-lecteur-v43.html')?'./atlas2-lecteur-v43.html':'./index.html';caches.open(CACHE_NAME).then(c=>c.put(cacheKey,copy));return res}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));return;
  }
  // Atlas 3 only: fallback to precached asset on network/HTTP failure.
  const atlas3File=url.pathname.split('/').pop();
  const atlas3Asset=/^atlas3(?:-content|-reader|-v15|-fondations|-artaud|-bataille|-nectar)\.js$|^atlas3\.css$/.test(atlas3File)
    && CORE.includes('./'+atlas3File)
    && new URL('./'+atlas3File,self.location.href).pathname===url.pathname;
  if(atlas3Asset&&(req.destination==='script'||req.destination==='style')){
    const fallback=()=>caches.open(CACHE_NAME).then(c=>c.match(req).then(r=>r||c.match('./'+atlas3File)));
    event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      if(res&&res.ok){const copy=res.clone();return caches.open(CACHE_NAME).then(c=>c.put(req,copy)).catch(()=>{}).then(()=>res);}
      return fallback().then(cached=>cached||res);
    },error=>fallback().then(cached=>{if(cached)return cached;throw error;})));
    return;
  }
  if(req.destination==='script'||req.destination==='style'){event.respondWith(fetch(req,{cache:'no-store'}).then(res=>{if(res&&res.ok)caches.open(CACHE_NAME).then(c=>c.put(req,res.clone()));return res}).catch(()=>caches.match(req)));return;}
  event.respondWith(caches.match(req).then(cached=>{const network=fetch(req).then(res=>{if(res&&res.ok)caches.open(CACHE_NAME).then(c=>c.put(req,res.clone()));return res}).catch(()=>cached);return cached||network}));
});
