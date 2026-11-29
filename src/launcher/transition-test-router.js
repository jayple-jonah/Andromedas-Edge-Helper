// Isolated same-origin migration test only. No global deployment switch.
export default {async fetch(req,env){const u=new URL(req.url),p=u.pathname;
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','Service-Worker-Allowed':'/'};
if(u.hostname!=='andromedas-edge-launcher-transition.purewater198.workers.dev')return new Response('isolated test only',{status:403});
if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
if(p==='/__transition/set'){const mode=u.searchParams.get('mode');if(!['legacy','launcher','recovery'].includes(mode))return new Response('invalid mode',{status:400});return new Response(mode,{headers:{...headers,'Set-Cookie':'ae_transition_mode='+mode+'; Path=/; Secure; HttpOnly; SameSite=Strict'}})}
if(p==='/__transition/harness')return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><title>AE 전환 검수</title><body><h1>격리 전환 검수</h1><div id="mount"></div></body></html>',{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
const mode=req.headers.get('Cookie')?.match(/(?:^|;\s*)ae_transition_mode=(legacy|launcher|recovery)(?:;|$)/)?.[1]||'legacy';
let f;if(p==='/sw.js'){if(mode==='launcher')f=FILES[p];else if(mode==='recovery')f=RECOVERY}else if(mode==='launcher'){const path=p==='/'?'/launcher-preview.html':p;f=FILES[path]}
if(f){const body=(p==='/'||p==='/launcher-preview.html')?f[0].replaceAll('https://andromedas-edge-helper.pages.dev',u.origin):f[0];return new Response(req.method==='HEAD'?null:body,{headers:{...headers,'Content-Type':f[1]}})}
const r=await env.AE_SOURCE.fetch(req);const hd=new Headers(r.headers);hd.set('X-Robots-Tag','noindex');return new Response(req.method==='HEAD'?null:r.body,{status:r.status,headers:hd})}};
