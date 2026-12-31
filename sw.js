const V='jcos-v5';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js','https://fonts.googleapis.com/css2?family=Sora:wght@300;600;700&family=Manrope:wght@400;600;700&family=Fraunces:wght@300;600&family=Inter:wght@400;600;700&family=Space+Grotesk:wght@300;600&family=DM+Sans:wght@400;600;700&family=Barlow+Condensed:wght@300;600&family=Barlow:wght@400;600;700&family=Nunito:wght@300;400;600;700;800&family=Playfair+Display:wght@400;600&family=Source+Sans+3:wght@400;600;700&family=JetBrains+Mono:wght@300;600&family=IBM+Plex+Sans:wght@400;600;700&display=swap'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE);await Promise.allSettled(LIBS.map(u=>c.add(u)));
// save the latin font files too, so every font choice works offline
try{const css=await(await c.match(LIBS[1])).text();await Promise.allSettled(css.split('/* ').filter(b=>b.startsWith('latin */')).map(b=>c.add(b.match(/url\((.*?)\)/)[1])))}catch(err){}self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('jcos-')&&k!==V)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
if(e.request.method!=='GET')return;
const ours=u.origin===location.origin,lib=/(fonts\.googleapis|fonts\.gstatic|cdnjs\.cloudflare)\.com$/.test(u.hostname);
if(!ours&&!lib)return; // live prices always go to the network
e.respondWith((async()=>{const c=await caches.open(V),hit=await c.match(e.request,{ignoreSearch:ours});
const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});
if(hit){e.waitUntil(net.catch(()=>{}));return hit}
try{return await net}catch(err){return (e.request.mode==='navigate'&&await c.match('index.html'))||Response.error()}})())});
