/* GTROWEN service worker: red primero para páginas y código; caché para imágenes. No toca APIs. */
const V='gtr-v1',IMG=V+'-img';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>!x.startsWith(V)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/\.(webp|png|jpg|jpeg|svg|woff2)$/.test(u.pathname)){e.respondWith(caches.open(IMG).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>m);return m||f})));return}
 if(r.mode==='navigate'||/\.(css|js)$/.test(u.pathname)){e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r)))}});
