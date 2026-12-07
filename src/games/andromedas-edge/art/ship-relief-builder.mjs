/* 65-degree sculpted relief candidate, derived from the official rules PDF
 * AE_rulebook_main_final_part1.pdf, p.3, image xrefs 125/123/124/122.
 * Independent own vector geometry; no original raster pixels.
 * Individual surface heights are interpreted from visible shapes; only
 * W/H/D are official measurements. The approved top master stays immutable. */
import {shipReliefMetrics} from './miniature-scale.mjs';
const IDS=['transport','fighter','science','cruiser'];
// Coordinates of the original approved outline, NOT transparent image bounds.
const BOUNDS={transport:[2,1,248,186],fighter:[1,1,114,190],science:[0,1,133,235],cruiser:[1,1,124,280]};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const sin=Math.sin(65*Math.PI/180),cos=Math.cos(65*Math.PI/180);
const r=n=>Number(n.toFixed(4)),pt=p=>r(p.x)+' '+r(p.y);
const lerp=(a,b,t)=>a+(b-a)*t;
// y, centre, half-width, peak height (fractions of source plan / official H).
// The shoulders are independently modelled rather than one silhouette extrusion.
const profiles={
 transport:[
 [[0,.5,.04,.25],[.05,.5,.21,.58],[.18,.5,.21,.66],[.38,.5,.16,.70],[.56,.5,.13,.56],[.76,.5,.10,.47],[.96,.5,.05,.31],[1,.5,.015,.16]],
 [[.015,.19,.17,.22],[.16,.23,.22,.36],[.28,.27,.19,.36],[.42,.33,.13,.26]],
 [[.015,.81,.17,.22],[.16,.77,.22,.36],[.28,.73,.19,.36],[.42,.67,.13,.26]],
 ],
 fighter:[
 [[0,.5,.016,.49],[.19,.5,.045,.62],[.47,.5,.075,.80],[.67,.5,.11,1],[.88,.5,.078,.73],[1,.5,.013,.22]],
 [[.11,.18,.027,.47],[.24,.15,.075,.66],[.44,.14,.12,.83],[.64,.14,.115,.85],[.85,.16,.075,.66],[1,.20,.017,.20]],
 [[.11,.82,.027,.47],[.24,.85,.075,.66],[.44,.86,.12,.83],[.64,.86,.115,.85],[.85,.84,.075,.66],[1,.80,.017,.20]],
 [[.54,.5,.34,.30],[.68,.5,.33,.37],[.82,.5,.25,.32],[.90,.5,.13,.22]],
 ],
 science:[
 [[0,.5,.06,.30],[.08,.5,.19,.63],[.24,.5,.19,.95],[.40,.5,.17,1],[.53,.5,.12,.73],[.67,.5,.09,.48],[.82,.5,.10,.35]],
 [[.03,.34,.09,.36],[.12,.22,.14,.62],[.32,.15,.14,.77],[.48,.20,.12,.72],[.57,.29,.06,.36]],
 [[.03,.66,.09,.36],[.12,.78,.14,.62],[.32,.85,.14,.77],[.48,.80,.12,.72],[.57,.71,.06,.36]],
 [[.64,.24,.10,.46],[.72,.24,.15,.70],[.83,.25,.12,.69],[.94,.26,.06,.49],[1,.26,.025,.17]],
 [[.64,.76,.10,.46],[.72,.76,.15,.70],[.83,.75,.12,.69],[.94,.74,.06,.49],[1,.74,.025,.17]],
 ],
 cruiser:[
 [[0,.5,.10,.44],[.05,.5,.24,.69],[.19,.5,.32,.91],[.30,.5,.29,1],[.39,.5,.17,.54],[.44,.5,.14,.39]],
 [[.39,.5,.11,.35],[.49,.5,.19,.65],[.65,.5,.18,.84],[.81,.5,.18,.77],[.93,.5,.11,.51]],
 [[.46,.19,.035,.32],[.58,.16,.075,.62],[.72,.17,.15,.81],[.85,.18,.17,.91],[.96,.22,.15,.70],[1,.24,.10,.39]],
 [[.46,.81,.035,.32],[.58,.84,.075,.62],[.72,.83,.15,.81],[.85,.82,.17,.91],[.96,.78,.15,.70],[1,.76,.10,.39]],
 [[.78,.5,.32,.25],[.89,.5,.35,.40],[.98,.5,.25,.27]],
 ]
};
function section(rows,u,v){
 if(v<rows[0][0]||v>rows.at(-1)[0])return 0;
 let i=0;while(i<rows.length-2&&v>rows[i+1][0])i++;
 const a=rows[i],b=rows[i+1],t=smooth((v-a[0])/(b[0]-a[0]));
 const x=lerp(a[1],b[1],t),w=lerp(a[2],b[2],t),h=lerp(a[3],b[3],t),q=Math.abs(u-x)/w;
 // domed/cast central surface, bevel drops to the thinner deck at its edge.
 return q>=1?0:h*Math.pow(1-q*q,.67)*smooth((1-q)*7);
}
const blob=(u,v,x,y,rx,ry,h)=>{const q=((u-x)/rx)**2+((v-y)/ry)**2;return q>=1?0:h*Math.pow(1-q,.65)};
export function reliefHeight(id,u,v){
 let h=.11;for(const s of profiles[id])h=Math.max(h,.09+.91*section(s,u,v));
 if(id==='transport'){
  // Source xref125: raised oval/cross rib, three recessed rear blocks, wing roots.
  h=Math.max(h,blob(u,v,.5,.35,.135,.145,1));
  for(const x of [.38,.50,.62])h=Math.max(h,blob(u,v,x,.105,.070,.105,.71));
 }
 if(id==='science')h=Math.max(h,blob(u,v,.5,.31,.10,.20,1));
 return clamp(h,.11,1);
}
function projector(id){
 const m=shipReliefMetrics(id),[x0,y0,x1,y1]=BOUNDS[id];
 const norm=p=>({u:(p.x-x0)/(x1-x0),v:(p.y-y0)/(y1-y0)});
 const project=(p,z)=>{const {u,v}=norm(p);return {x:(u-.5)*m.W,y:(v-.5)*m.D*sin-((z??reliefHeight(id,u,v))-.5)*m.H*cos}};
 return {m,norm,project};
}
// Original source uses only absolute M/L/H/V/Q/Z. Sample each segment to
// carry all printed panel boundaries over the same non-flat surface.
function parsePath(d,mirror){
 const t=d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)/g)||[];
 let i=0,cmd='',p={x:0,y:0},start=p,groups=[],g=null;
 const n=()=>{const x=Number(t[i++]);if(!Number.isFinite(x))throw Error('bad path '+d);return x};
 const pair=()=>({x:n(),y:n()});
 const push=q=>g.points.push(mirror===null?q:{x:mirror-q.x,y:q.y});
 function line(q){const a=p,count=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)/4));for(let k=1;k<=count;k++)push({x:lerp(a.x,q.x,k/count),y:lerp(a.y,q.y,k/count)});p=q}
 while(i<t.length){
  if(/^[A-Za-z]$/.test(t[i]))cmd=t[i++];
  if(cmd==='M'){p=pair();start=p;g={points:[],closed:false};groups.push(g);push(p);cmd='L'}
  else if(cmd==='L')line(pair());
  else if(cmd==='H')line({x:n(),y:p.y});
  else if(cmd==='V')line({x:p.x,y:n()});
  else if(cmd==='Q'){const a=p,b=pair(),c=pair(),count=Math.max(6,Math.ceil((Math.hypot(b.x-a.x,b.y-a.y)+Math.hypot(c.x-b.x,c.y-b.y))/4));for(let k=1;k<=count;k++){const u=k/count,v=1-u;push({x:v*v*a.x+2*u*v*b.x+u*u*c.x,y:v*v*a.y+2*u*v*b.y+u*u*c.y})}p=c}
  else if(cmd==='Z'){if(g&&!g.closed){line(start);g.closed=true}cmd='';}
  else throw Error('unsupported source path '+cmd);
 }
 return groups;
}
const pathD=(groups,project)=>groups.map(g=>'M'+g.points.map(p=>pt(project(p))).join(' L')+(g.closed?'Z':'')).join(' ');
const attr=(s,name)=>s.match(new RegExp('\\b'+name+'="([^"]*)"'))?.[1];
const shade=(n)=>{n=clamp(n);return 'rgb('+[26+Math.round(61*n),91+Math.round(93*n),95+Math.round(89*n)].join(',')+')'};
const polygon=(points,fill,opacity=1)=>'<path d="M'+points.map(pt).join(' L')+'Z" fill="'+fill+'" stroke="'+fill+'" stroke-width=".018" opacity="'+r(opacity)+'"/>';
function lightAt(id,m,u,v){
 const e=.006,dx=(reliefHeight(id,u+e,v)-reliefHeight(id,u-e,v))*m.H/(2*e*m.W),dy=(reliefHeight(id,u,v+e)-reliefHeight(id,u,v-e))*m.H/(2*e*m.D);
 // Shared light from upper left, normal (-dz/dx,-dz/dy,1).
 return clamp((.40*dx+.50*dy+.768)/Math.hypot(dx,dy,1));
}
function renderSymbol(id,s){
 const {m,norm,project}=projector(id),bounds=BOUNDS[id];
 const tokens=[...s[3].matchAll(/<g\b[^>]*>|<\/g>|<path\b[^>]*\/>|<ellipse\b[^>]*\/>/g)].map(x=>x[0]);
 let mirror=null,groups=[],parts=[];
 for(const tag of tokens){
  if(tag.startsWith('<g')){mirror=Number(tag.match(/translate\(([\d.]+)/)?.[1]);if(!Number.isFinite(mirror))throw Error('group transform')}
  else if(tag==='</g>')mirror=null;
  else{
   let q;
   if(tag.startsWith('<path'))q=parsePath(attr(tag,'d'),mirror);
   else{const cx=+attr(tag,'cx'),cy=+attr(tag,'cy'),rx=+attr(tag,'rx'),ry=+attr(tag,'ry');q=[{closed:true,points:Array.from({length:64},(_,i)=>{const a=i*Math.PI/32,x=cx+rx*Math.cos(a);return {x:mirror===null?x:mirror-x,y:cy+ry*Math.sin(a)}})}]}
   groups.push(q);
   const fill=attr(tag,'fill')||'none',stroke=attr(tag,'stroke')||'none',sw=+(attr(tag,'stroke-width')||0);
   const baseSw=sw*m.W/(bounds[2]-bounds[0]);
   const color=stroke==='#c7fff0'?'#b1f7e2':stroke==='#174e55'?'#287d7d':stroke;
   const alpha=fill==='none'?.64:1;
   parts.push('<path d="'+pathD(q,project)+'" fill="'+fill+'" stroke="'+color+'" stroke-width="'+r(baseSw*(fill==='none'?.69:.57))+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+alpha+'"/>');
  }
 }
 const contour=groups[0][0].points,area=contour.reduce((a,p,i)=>{const q=contour[(i+1)%contour.length];return a+p.x*q.y-p.y*q.x},0),sgn=area>=0?1:-1;
 const side=[],topClip=pathD([groups[0][0]],project),clip='sculpt-'+id;
 // Explicit forward-facing lower surfaces from the local profile, not uniform
 // extrusion. The high central dome / ridges do not thicken the whole wing.
 // Merge each continuous visible run into connected bevel and lower wall.
 // Each strip follows its own measured-outline/height profile; no seams
 // between neighbouring sampled sections of the same cast surface.
 const visibleEdges=contour.map((a,i)=>{const b=contour[(i+1)%contour.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);return len>.01&&-sgn*dx/len>.015});
 const n=contour.length,firstHidden=visibleEdges.findIndex(v=>!v);
 let run=[];
 function flushRun(){if(run.length<2){run=[];return}
  const A=run.map(p=>project(p)),B=run.map(p=>project(p,.035)),C=A.map((a,i)=>({x:lerp(a.x,B[i].x,.22),y:lerp(a.y,B[i].y,.22)}));
  const band=(a,b,fill)=>'<path d="M'+[...a,...b.slice().reverse()].map(pt).join(' L')+'Z" fill="url(#'+fill+')" stroke="none"/>';
  const y=run.reduce((s,p)=>s+p.y,0)/run.length;
  side.push({y,svg:band(A,B,'reliefWall')+band(A,C,'reliefBevel')});
  run=[];
 }
 for(let j=1;j<=n;j++){
  const i=(Math.max(0,firstHidden)+j)%n;
  if(visibleEdges[i]){if(!run.length)run.push(contour[i]);run.push(contour[(i+1)%n])}else flushRun();
 }flushRun();
 // A small fixed mesh samples the actual local normals, so convex hulls
 // and lower valleys get different light even INSIDE the outline. It is
 // baked into the cached SVG; there is no per-frame mesh rendering.
 const mesh=[],nx=24,ny=36,at=(u,v)=>({x:lerp(bounds[0],bounds[2],u),y:lerp(bounds[1],bounds[3],v)});
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const u=i/nx,v=j/ny,U=(i+1)/nx,V=(j+1)/ny;
  const L=lightAt(id,m,(u+U)/2,(v+V)/2),delta=L-.768;
  if(Math.abs(delta)<.045)continue;
  mesh.push(polygon([project(at(u,v)),project(at(U,v)),project(at(U,V)),project(at(u,V))],delta>0?'#d4fff0':'#06464c',Math.min(.30,Math.abs(delta)*.37)));
 }
 return {sideCount:side.length,meshCount:mesh.length,pathCount:parts.length,svg:'<symbol id="'+s[1]+'" viewBox="'+[-m.vw/2,-m.vh/2,m.vw,m.vh].map(r).join(' ')+'"><clipPath id="'+clip+'"><path d="'+topClip+'"/></clipPath><g data-sculpt-sides="'+id+'">'+side.sort((a,b)=>a.y-b.y).map(p=>p.svg).join('')+'</g><g data-sculpt-panels="'+id+'">'+parts.join('')+'</g><g clip-path="url(#'+clip+')" data-sculpt-light="'+id+'"><g filter="url(#reliefSmooth)">'+mesh.join('')+'</g></g></symbol>'};
}
export function buildShipReliefMaster(source){
 const def=source.match(/<defs>([\s\S]*?)<\/defs>/)?.[1]?.replace(/<symbol\b[\s\S]*?<\/symbol>/g,'');
 if(!def)throw Error('missing approved defs');
 // Softer cast-plastic palette based on cyan component rendering, retain
 // original panel geometry. No invented markings or surface decoration.
 const colors={'#b7fbe5':'#b2f3dd','#78d9c7':'#85deca','#3bafa9':'#56c6b6','#1a747c':'#369795','#c9ffec':'#c4f9e5','#8ee6d4':'#98e4d0','#49bdb5':'#67cbbb','#2b9195':'#439e98','#418f91':'#5cafaa','#216c73':'#348c87','#123e48':'#22676a','#a8f6dd':'#b0edd8','#57c4b7':'#71d0bb','#216b74':'#368b86','#d0fff1':'#c8f7e4','#92e8d7':'#99e4ce','#46b4af':'#61c2b4','#1e747c':'#398e8c','#103c44':'#296568','#2e7d80':'#4b9f96'};
 const shared=def.replace(/#[0-9a-f]{6}/gi,c=>colors[c]||c)+'<linearGradient id="reliefWall" x1="0%" y1="0%" x2="12%" y2="100%"><stop offset="0" stop-color="#479f96"/><stop offset=".32" stop-color="#378a85"/><stop offset="1" stop-color="#246968"/></linearGradient><linearGradient id="reliefBevel" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0" stop-color="#8cdbc7"/><stop offset="1" stop-color="#50aaa0"/></linearGradient><filter id="reliefSmooth" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation=".23"/></filter>';
 const symbols=[...source.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
 if(symbols.length!==4)throw Error('missing original four ships');
 const rows=symbols.map((s,i)=>renderSymbol(IDS[i],s));
 return {counts:Object.fromEntries(IDS.map((id,i)=>[id,{sides:rows[i].sideCount,lightingCells:rows[i].meshCount,panels:rows[i].pathCount}])),svg:'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs>'+shared+rows.map(x=>x.svg).join('')+'</defs></svg>'};
}
