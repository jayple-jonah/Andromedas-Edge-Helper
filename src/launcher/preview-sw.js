/* Isolated launcher preview worker. Never replace production until integration review. */
const CACHE='ae-launcher-preview-14';
const SHELL=['/','/launcher-preview.html','/launcher/core.js','/launcher/game-ae.js','/launcher/styles.css','/manifest.webmanifest','/icon-192-v3.png','/icon-512-v3.png','/icon-maskable-192-v3.png','/icon-maskable-512-v3.png','/index.html'];
const STATIC=new Set(SHELL.filter(p=>p!=='/index.html'));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ae-launcher-preview-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function read(req,networkFirst=false){const c=await caches.open(CACHE);if(!networkFirst){const hit=await c.match(req);if(hit)return hit}try{const r=await fetch(req);if(r.ok){await c.put(req,r.clone()).catch(()=>{});return r}const hit=await c.match(req);return hit||r}catch(e){return (await c.match(req))||Response.error()}}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;const p=u.pathname;if(STATIC.has(p)&&!u.search){e.respondWith(read(e.request));return}if(p==='/index.html'||/^\/(components|symbols)\/[a-zA-Z0-9_.-]+\.webp$/.test(p)){e.respondWith(read(e.request,p==='/index.html'));return}});
