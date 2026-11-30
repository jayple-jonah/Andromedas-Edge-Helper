/* Isolated launcher preview worker. Never replace production until integration review. */
const CACHE='ae-launcher-preview-23',IMAGE_CACHE='ae-launcher-preview-images-23';
const RETAIN=['ae-launcher-preview-22','ae-launcher-preview-21','ae-launcher-preview-20','ae-launcher-preview-19','ae-launcher-preview-18','ae-launcher-preview-17','ae-launcher-preview-16','ae-launcher-preview-15','ae-launcher-preview-14'];
const SHELL=['/','/launcher-preview.html','/launcher/core.js?v=23','/launcher/game-ae.js?v=23','/launcher/styles.css?v=23','/launcher/platform.js?v=23','/icons/icon-192.webp','/manifest.webmanifest','/icon-192-v3.png','/icon-512-v3.png','/icon-maskable-192-v3.png','/icon-maskable-512-v3.png','/index.html'];
const STATIC=new Set(SHELL.filter(p=>p!=='/index.html'));
const OLD_ASSETS=new Set(['/launcher/core.js','/launcher/game-ae.js','/launcher/styles.css']);
const ICONS=["/components/board-main-01.webp","/components/station-01.webp","/components/concept-ship-types.webp","/components/region-first-launch.webp","/components/concept-science-activation.webp","/components/concept-planet.webp","/components/ship-concept-fighter.webp","/components/module-concept-main.webp","/components/city-01.webp","/components/concept-track-science.webp","/components/concept-track-event.webp","/components/dice-player-01.webp","/components/appendix-faction-01.webp","/components/appendix-commander-01.webp","/components/raider-standees-01.webp","/components/appendix-event-01.webp","/components/appendix-module-01.webp","/components/appendix-tactics-01.webp","/components/transport-01.webp"];
const imagePath=p=>/^\/(components|symbols)\/[a-zA-Z0-9_.-]+\.webp$/.test(p);
function cacheVersion(k){return Number(k.match(/^ae-launcher-preview-(?:images-)?(\d+)$/)?.[1]||0)}
async function migrateImages(){
 const keys=(await caches.keys()).filter(k=>cacheVersion(k)>0&&k!==CACHE&&k!==IMAGE_CACHE).sort((a,b)=>cacheVersion(b)-cacheVersion(a));
 const dest=await caches.open(IMAGE_CACHE),current=await caches.open(CACHE);
 for(const key of keys){const old=await caches.open(key);for(const req of await old.keys()){
  const u=new URL(req.url);if(u.origin!==self.location.origin||u.search||!imagePath(u.pathname)||await current.match(req)||await dest.match(req))continue;
  const r=await old.match(req);if(r?.ok&&r.headers.get('content-type')?.startsWith('image/'))await dest.put(req,r);
 }}
}
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll([...SHELL,...ICONS].map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{let migrated=false;try{await migrateImages();migrated=true}catch{}if(migrated){const keys=await caches.keys();await Promise.all(keys.filter(k=>cacheVersion(k)>0&&k!==CACHE&&k!==IMAGE_CACHE&&!RETAIN.includes(k)).map(k=>caches.delete(k)))}await self.clients.claim()})()));
async function read(req,networkFirst=false){const c=await caches.open(CACHE);if(!networkFirst){const hit=await c.match(req);if(hit)return hit}try{const r=await fetch(req);if(r.ok){await c.put(req,r.clone()).catch(()=>{});return r}const hit=await c.match(req);return hit||r}catch{return (await c.match(req))||Response.error()}}
async function readImage(req){const c=await caches.open(CACHE),hit=await c.match(req);if(hit)return hit;try{const r=await fetch(req);if(r.ok&&r.headers.get('content-type')?.startsWith('image/')){await c.put(req,r.clone()).catch(()=>{});return r}}catch{}for(const key of [IMAGE_CACHE,...RETAIN,...(await caches.keys()).filter(k=>cacheVersion(k)>0&&k!==CACHE&&k!==IMAGE_CACHE&&!RETAIN.includes(k)).sort((a,b)=>cacheVersion(b)-cacheVersion(a))]){const old=await caches.open(key),r=await old.match(req);if(r?.ok&&r.headers.get('content-type')?.startsWith('image/'))return r}return Response.error()}
async function previousAsset(req,version){const key=version==='22'?'ae-launcher-preview-22':version==='21'?'ae-launcher-preview-21':version==='20'?'ae-launcher-preview-20':version==='19'?'ae-launcher-preview-19':version==='18'?'ae-launcher-preview-18':version==='17'?'ae-launcher-preview-17':version==='16'?'ae-launcher-preview-16':version==='15'?'ae-launcher-preview-15':'ae-launcher-preview-14';const c=await caches.open(key);return (await c.match(req))||Response.error()}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;const p=u.pathname;if(STATIC.has(p+u.search)){e.respondWith(read(e.request));return}if(OLD_ASSETS.has(p)&&(!u.search||u.search==='?v=15'||u.search==='?v=16'||u.search==='?v=17'||u.search==='?v=18'||u.search==='?v=19'||u.search==='?v=20'||u.search==='?v=21'||u.search==='?v=22')){e.respondWith(previousAsset(e.request,u.searchParams.get('v')));return}if(p==='/index.html'){e.respondWith(read(e.request,true));return}if(imagePath(p)){e.respondWith(readImage(e.request));return}});

// v20 compact-height layout revision 2.
