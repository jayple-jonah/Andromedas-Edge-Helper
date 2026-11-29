// Candidate-only wrapper. MODE is set at build time; never select mode via user query.
export default {async fetch(req,env){const url=new URL(req.url),p=url.pathname;if(!['GET','HEAD'].includes(req.method))return new Response('Method not allowed',{status:405});
const path=p==='/'&&MODE==='launcher'?'/launcher-preview.html':p;
const f=Object.hasOwn(FILES,path)?FILES[path]:null;
if(f){const body=path==='/launcher-preview.html'?f[0].replaceAll('https://andromedas-edge-helper.pages.dev',url.origin):f[0];return new Response(req.method==='HEAD'?null:body,{headers:{'Content-Type':f[1],'Cache-Control':'no-store','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff','Service-Worker-Allowed':'/'}})}
// Preserve all existing source routes including /share, /share-card and /robots.txt.
const r=await env.AE_SOURCE.fetch(req);const headers=new Headers(r.headers);headers.set('X-Robots-Tag','noindex');return new Response(req.method==='HEAD'?null:r.body,{status:r.status,headers})}};
