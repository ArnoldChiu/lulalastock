const CACHE='investment-nav-pwa-v230-20261230';
const ASSETS=['./','./index.html','./style.css','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('investment-nav-pwa-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  // Never cache remote market requests or non-app endpoints.
  const scope=new URL(self.registration.scope);
  if(!u.pathname.startsWith(scope.pathname))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(async r=>{if(r.ok){try{await (await caches.open(CACHE)).put('./index.html',r.clone())}catch{}}return r}).catch(()=>caches.match('./index.html')));
  }else if(ASSETS.some(a=>new URL(a,scope).pathname===u.pathname)){
    e.respondWith(fetch(e.request).then(async r=>{if(r.ok){try{await (await caches.open(CACHE)).put(e.request,r.clone())}catch{}}return r}).catch(()=>caches.match(e.request)));
  }
});
