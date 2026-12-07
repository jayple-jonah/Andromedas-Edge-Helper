import assert from 'node:assert/strict';
import {planSurfaceDetail} from '../src/games/andromedas-edge/surface-detail.mjs';
import {createBoardView,createBoardRenderer} from '../src/engine/board-view.mjs';
const assets={board:{width:948,height:1195},station:{width:970,height:667}};
const board={type:'surface',id:'b',asset:'board',x:474,y:597.5,w:948,h:1195};
const station={type:'surface',id:'s',asset:'station',x:485,y:1563.5,w:970,h:667};
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++};
for(const dpr of [1,2])for(const z of [.4,1,2,4])for(const [x,y] of [[474,597],[485,1563],[0,0],[-2000,-2000],[474,1215]]){
 const view={width:390*dpr,height:650*dpr},rows=planSurfaceDetail([board,station],{x,y,z},view,assets);
 check(rows.reduce((n,r)=>n+r.pw*r.ph*4,0)<=4*1024*1024,'budget');
 check(rows.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=r.sourceW&&r.y+r.h<=r.sourceH),'bounds');
 if(z<=1)check(rows.length===0,'no unnecessary detail');
 if(x===-2000)check(rows.length===0,'no offscreen detail');
 if(z===4&&x===474&&y===597)check(rows.length===1&&rows[0].pw>rows[0].w,'visible zoom detail');
}
const calls=[],ctx=new Proxy({}, {get:(o,k)=>o[k]??((...a)=>calls.push([k,...a])),set:(o,k,v)=>(o[k]=v,true)});
const renderer=createBoardRenderer(ctx,createBoardView({width:390,height:650}),{asset:id=>id,background:()=>{},cull:true,detail:(_,r)=>calls.push(['detail',r.id])});
renderer.draw({x:474,y:597,z:4},[board,station,{...board,id:'piece',type:'piece',asset:'ship',w:20,h:20}]);
check(calls.filter(c=>c[0]==='drawImage').length===2,'offscreen culled');
check(calls.findIndex(c=>c[0]==='detail'&&c[1]==='b')<calls.findIndex(c=>c[0]==='drawImage'&&c[1]==='ship'),'detail below piece');
console.log(JSON.stringify({checks,status:'pass',limits:'pure geometry and mock drawing; not browser pixels'}));
