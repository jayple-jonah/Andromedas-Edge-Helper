// Same-origin production entry for the verified AE native UI release.
// Serve the physical board and pinned common engine from this deployment.
// Original AE_SOURCE service and PWA identity remain unchanged.
const BUILD='20261215-native-assets';
const TABLE='/games/andromedas-edge/table.html', RULES='/rules.html';
const rootHead='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>안드로메다 엣지 헬퍼</title><meta name="theme-color" content="#0b181e"><meta name="description" content="안드로메다 엣지 실물 게임판 및 규칙 도우미"><meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="안드로메다 엣지 헬퍼"><meta property="og:description" content="안드로메다 엣지 실물 게임판 및 규칙 도우미"><meta property="og:url" content="https://andromedas-edge-helper.pages.dev/"><meta property="og:image" content="https://andromedas-edge-helper.pages.dev/share-card-v2.jpg"><meta property="og:image:width" content="400"><meta property="og:image:height" content="210"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192-v3.png"><link rel="apple-touch-icon" href="/icon-192-v3.png">';
const sw=String.raw`const VERSION='ae-native-${BUILD}',LEGACY='ae-helper-0.9.46-refclean1',TABLE='${TABLE}',RULES='${RULES}';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;
const nav=req.mode==='navigate',physical=u.pathname.startsWith('/games/andromedas-edge/')||u.pathname.startsWith('/engine/'),legacy=u.pathname.startsWith('/components/')||u.pathname.startsWith('/symbols/')||u.pathname.startsWith('/icon-')||u.pathname==='/share-card-v2.jpg';
if(u.pathname==='/sw.js'||u.pathname==='/manifest.webmanifest')return;
if(nav||physical||legacy)e.respondWith((async()=>{const cache=await caches.open(VERSION);try{const r=await fetch(req,{cache:nav||/\/(mobile-fixed-cue|receipt-native-cue|compact-layout|development-construction-practice)\.mjs$/.test(u.pathname)?'no-store':'default'});if(r.ok)await cache.put(req,r.clone()).catch(()=>{});return r}catch(err){const hit=await cache.match(req);if(hit)return hit;if(legacy){const old=await caches.match(req);if(old)return old}if(nav&&(u.pathname===RULES||u.pathname==='/')){const old=await caches.open(LEGACY).then(c=>c.match('/'));if(old)return old}return new Response('오프라인 상태입니다. 연결 후 다시 열어 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());
});`;
const headers=(type)=>({'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-AE-Release':BUILD});
const register='<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).catch(console.warn);</script>';
const start='<!doctype html><html lang="ko"><head>'+rootHead+'</head><body style="background:#0b181e;color:#e8eeeb;font:16px system-ui;padding:24px"><p>안드로메다 엣지 헬퍼</p><a style="color:#a4ffe0" href="'+TABLE+'">실물 게임판 열기</a> · <a style="color:#a4ffe0" href="'+RULES+'">기존 규칙서</a>'+register+'<script>location.replace((location.hash&&location.hash!=="#")?"'+RULES+'"+location.search+location.hash:"'+TABLE+'"+location.search);</script></body></html>';
export default {async fetch(request,env){
 const u=new URL(request.url),p=u.pathname,head=request.method==='HEAD';if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 if(p==='/'||p==='/index.html')return new Response(head?null:start,{headers:headers('text/html; charset=utf-8')});
 if(p==='/sw.js')return new Response(head?null:sw,{headers:{...headers('application/javascript; charset=utf-8'),'Service-Worker-Allowed':'/'}});
 if(p===RULES){const src=new URL(u);src.pathname='/';const response=await env.AE_SOURCE.fetch(new Request(src,request));if(!response.ok||head)return response;return new HTMLRewriter().on('head',{element(el){el.append('<base href="/">'+register,{html:true})}}).transform(response)}
 if(p.startsWith('/games/andromedas-edge/')||p.startsWith('/engine/')||p==='/icon-192-v3.png'){
 const local=new URL(request.url);
 if(p.endsWith('.html'))local.pathname=p.slice(0,-5);
 const res=await env.ASSETS.fetch(new Request(local,request));
 if(!res.ok)return new Response('실물판 파일을 불러오지 못했습니다.',{status:res.status,headers:headers('text/plain; charset=utf-8')});const h=new Headers(res.headers);h.set('X-AE-Release',BUILD);h.set('Cache-Control',p===TABLE||/\/(mobile-fixed-cue|receipt-native-cue|compact-layout|development-construction-practice)\.mjs$/.test(p)?'no-store':'public,max-age=3600');h.delete('content-length');const out=new Response(head?null:res.body,{status:res.status,headers:h});if(p!==TABLE||head)return out;return new HTMLRewriter().on('head',{element(el){el.append('<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/icon-192-v3.png"><link rel="apple-touch-icon" href="/icon-192-v3.png">'+register,{html:true})}}).on('#expansion-pieces',{element(el){el.after('<a href="/games/andromedas-edge/ancient-moon-view.html" style="display:inline-flex;align-items:center;justify-content:center;padding:7px 9px;border:1px solid #657786;border-radius:6px;color:#e7f1ee;text-decoration:none;font-size:inherit">색상별 위성 뒷면</a>',{html:true})}}).on('a[href="https://andromedas-edge-helper.pages.dev/"]',{element(el){el.setAttribute('href',RULES)}}).transform(out)}
 return env.AE_SOURCE.fetch(request)
}};
