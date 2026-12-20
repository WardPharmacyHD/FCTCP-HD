const CACHE='e-parameters-hd-v2.7.3';
const assets=['./index.html','./manifest.json','../icon-192.png','../icon-512.png'].map(p=>new URL(p,self.location.href).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:"reload"}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('e-parameters-hd-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return; const u=new URL(e.request.url);if(u.origin!==self.location.origin)return; if(e.request.mode==='navigate'&&u.pathname.startsWith(new URL('./',self.location.href).pathname)){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match(assets[0]))));return;}if(assets.includes(u.href))e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));});
