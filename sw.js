const C='jcos-v2',CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
const own=u.origin===location.origin&&u.pathname.startsWith(new URL('./',location).pathname)&&!/\/(sync|ai|health)$/.test(u.pathname);
const lib=['fonts.googleapis.com','fonts.gstatic.com','cdnjs.cloudflare.com'].includes(u.hostname);
if(e.request.method!=='GET'||!(own||lib))return;
const save=r=>{if(r.ok||r.type==='opaque'){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r};
e.respondWith(own?fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))):caches.match(e.request).then(r=>r||fetch(e.request).then(save)))});
