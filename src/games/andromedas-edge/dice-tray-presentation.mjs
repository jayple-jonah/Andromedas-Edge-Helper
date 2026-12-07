import {standardDieWorld,fixedView65} from './art/physical-scale.mjs';
// Local 3D geometry projected through the existing board camera; deterministic
// outcome-driven animation, NOT a physics RNG or full collision simulation.
// Shared resin geometry: publisher production photos and game photographs. White expansion palette is provisional; exact dimensions and full face orientation remain candidates.
export const diceTrayRect=Object.freeze({x:1780,y:910,w:600,h:250});
export const diceDuration=1650;
const dieHalf=standardDieWorld/2,dieGround=dieHalf+1.2,dieRatio=dieHalf/22;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,u)=>a+(b-a)*u;
const smooth=u=>u*u*(3-2*u);
const slots=i=>({x:235+(i%3)*125,y:66+Math.floor(i/3)*114});
const waiting=i=>({x:38+(i%2)*70,y:43+Math.floor(i/2)*79});
const faceDefs=[
 {n:1,normal:[0,0,1],u:[1,0,0],v:[0,1,0]},
 {n:6,normal:[0,0,-1],u:[1,0,0],v:[0,-1,0]},
 {n:2,normal:[0,-1,0],u:[1,0,0],v:[0,0,1]},
 {n:5,normal:[0,1,0],u:[-1,0,0],v:[0,0,1]},
 {n:3,normal:[1,0,0],u:[0,1,0],v:[0,0,1]},
 {n:4,normal:[-1,0,0],u:[0,-1,0],v:[0,0,1]}
];
const endRotation={1:[0,0],6:[Math.PI,0],2:[-Math.PI/2,0],5:[Math.PI/2,0],3:[0,-Math.PI/2],4:[0,Math.PI/2]};
export function rotateDie(p,rx,ry,rz){
 const [x,y,z]=p,c=Math.cos(rx),s=Math.sin(rx),b=Math.cos(ry),a=Math.sin(ry),d=Math.cos(rz),e=Math.sin(rz);
 const yy=y*c-z*s,zz=y*s+z*c,xx=x*b+zz*a,zzz=-x*a+zz*b;
 return [xx*d-yy*e,xx*e+yy*d,zzz];
}
export function upwardFace(rx,ry,rz=0){return faceDefs.reduce((a,b)=>rotateDie(b.normal,rx,ry,rz)[2]>rotateDie(a.normal,rx,ry,rz)[2]?b:a).n}
export function diceReplay(state,index=state.history.length-1){
 if(!Number.isInteger(index)||index<0||index>=state.history.length)return null;
 const values=Array(state.count).fill(null);
 for(let i=0;i<=index;i++){const h=state.history[i];if(i===index)return {before:[...values],after:values.map((v,j)=>h.indices.includes(j)?h.values[h.indices.indexOf(j)]:v),indices:[...h.indices],target:state.target,mode:h.mode,rollNumber:i+1};h.indices.forEach((j,k)=>values[j]=h.values[k])}
 return null;
}
export function dicePose(state,replay,t){
 const a=clamp(t/diceDuration,0,1);
 return Array.from({length:state.count},(_,i)=>{
  const moving=!!replay?.indices.includes(i),before=replay?replay.before[i]:state.values?.[i]??null,face=replay?replay.after[i]:before;
  const dest=face===null?waiting(i):slots(i),source=before===null?waiting(i):slots(i),r=endRotation[face??1],old=endRotation[before??1];
  // Bounded, damped arcs in separate destination lanes. Visual only.
  if(!moving||a>=1)return {...dest,id:i,face,waiting:face===null,rolling:false,z:dieGround,rx:r[0],ry:r[1],rz:(i%3-1)*.12,eligible:face!==null&&face<state.target};
  const u=smooth(a),bounce=Math.abs(Math.sin(a*Math.PI*3))*Math.pow(1-a,1.55),travel=before===null?u:1;
  const sway=Math.sin(Math.PI*a)*Math.sin((i+1)*2.1)*16;
  const rx=mix(old[0],r[0]+Math.PI*2*(2+i%2),u),ry=mix(old[1],r[1]+Math.PI*2*(1+i%3),u),rz=(i%3-1)*.12+Math.PI*2*Math.sin(Math.PI*a);
  const extent=dieHalf*([ [1,0,0],[0,1,0],[0,0,1] ].reduce((sum,v)=>sum+Math.abs(rotateDie(v,rx,ry,rz)[2]),0));
  return {id:i,face:null,waiting:false,rolling:true,x:mix(source.x,dest.x,travel)+sway,y:mix(source.y,dest.y,travel)+Math.sin(a*Math.PI*2)*11*(1-a),z:Math.max(dieGround,extent+1.2)+36*dieRatio*bounce,rx,ry,rz,eligible:false};
 });
}
const pips={1:[[0,0]],2:[[-.51,-.51],[.51,.51]],3:[[-.51,-.51],[0,0],[.51,.51]],4:[[-.51,-.51],[.51,-.51],[-.51,.51],[.51,.51]],5:[[-.51,-.51],[.51,-.51],[0,0],[-.51,.51],[.51,.51]],6:[[-.51,-.55],[.51,-.55],[-.51,0],[.51,0],[-.51,.55],[.51,.55]]};
const poly=(ctx,points,fill,stroke)=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}};
const shade=(base,k)=>'rgb('+base.map(x=>Math.round(clamp(x*k,0,255))).join(',')+')';
// Player die material observed in publisher production update #29 (purple sample).
// Rounded resin geometry is a visual approximation, not measured dimensions.
const roundRadius=.27,inner=1-roundRadius;
const grid=[-1,-inner,inner,1];
function roundedPoint(v){
 const core=v.map(n=>clamp(n,-inner,inner)),delta=v.map((n,i)=>n-core[i]),len=Math.hypot(...delta)||1;
 return {p:core.map((n,i)=>n+roundRadius*delta[i]/len),n:delta.map(n=>n/len)};
}
export const playerDieMesh=Object.freeze(faceDefs.flatMap(f=>grid.slice(0,-1).flatMap((u,i)=>grid.slice(0,-1).map((v,j)=>{
 const point=(x,y)=>roundedPoint(f.normal.map((n,k)=>n+f.u[k]*x+f.v[k]*y));
 const vertices=[point(u,v),point(grid[i+1],v),point(grid[i+1],grid[j+1]),point(u,grid[j+1])];
 const normal=vertices[0].n.map((_,k)=>vertices.reduce((a,q)=>a+q.n[k],0)/4),len=Math.hypot(...normal)||1;
 return Object.freeze({face:f.n,flat:i===1&&j===1,p:Object.freeze(vertices.map(q=>Object.freeze(q.p))),normal:Object.freeze(normal.map(n=>n/len))});
}))));
// Shared mesh/material paths; values are approximate reference-photo tones, not measured paint colors.
export const dicePalettes=Object.freeze({
 purple:Object.freeze({label:'보라색',base:Object.freeze([118,37,105]),band:'rgba(227,165,216,.22)',shade:'rgba(44,12,45,.20)',sheen:'rgba(251,215,244,.23)',rim:'#4a2049',pip:Object.freeze([249,244,231])}),
 blue:Object.freeze({label:'파란색',base:Object.freeze([14,103,154]),band:'rgba(119,221,249,.24)',shade:'rgba(6,32,73,.20)',sheen:'rgba(210,248,255,.24)',rim:'#153d67',pip:Object.freeze([249,244,231])}),
 green:Object.freeze({label:'초록색',base:Object.freeze([29,120,47]),band:'rgba(173,239,147,.23)',shade:'rgba(4,49,18,.20)',sheen:'rgba(231,255,199,.24)',rim:'#245229',pip:Object.freeze([249,244,231])}),
 yellow:Object.freeze({label:'노란색',base:Object.freeze([185,136,18]),band:'rgba(255,232,140,.25)',shade:'rgba(106,60,5,.20)',sheen:'rgba(255,248,211,.24)',rim:'#846015',pip:Object.freeze([249,244,231])}),
 white:Object.freeze({label:'흰색 (확장 참고)',base:Object.freeze([195,199,200]),band:'rgba(255,255,255,.32)',shade:'rgba(93,104,114,.20)',sheen:'rgba(255,255,255,.35)',rim:'#a0a7ad',pip:Object.freeze([39,43,48])}),
 raider:Object.freeze({label:'갈색 약탈자',base:Object.freeze([125,76,28]),band:'rgba(228,181,91,.25)',shade:'rgba(49,22,8,.23)',sheen:'rgba(255,226,160,.24)',rim:'#583817',pip:Object.freeze([249,244,231])})
});
export function resolveDicePalette(color,raider=false){return raider?dicePalettes.raider:Object.hasOwn(dicePalettes,color)&&color!=='raider'?dicePalettes[color]:dicePalettes.purple;}

function playerResin(ctx,d,at,local,view,pt,scale,material){
 const dot=(a,b)=>a.reduce((sum,n,i)=>sum+n*b[i],0),light=[-.42,.46,.78];
 const visible=[];for(const q of playerDieMesh){const n=local(q.normal);if(dot(n,view)>.015)visible.push({q,n,depth:q.p.reduce((sum,v)=>sum+dot(local(v),view),0)/4});}visible.sort((a,b)=>a.depth-b.depth);
 const tint=(n,boost=0)=>shade(material.base,.57+.56*Math.max(0,dot(n,light))+.12*Math.max(0,n[2])+boost);
 for(const {q,n} of visible){
  const points=q.p.map(v=>at(v.map(n=>n*dieHalf)));
  if(!q.flat){poly(ctx,points,tint(n));continue;}
  const f=faceDefs.find(f=>f.n===q.face);
  const a=at(pt(f,-inner,-inner)),b=at(pt(f,inner,inner));
  const grad=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
  grad.addColorStop(0,tint(n,.24));grad.addColorStop(.38,tint(n,.02));grad.addColorStop(.71,tint(n,.30));grad.addColorStop(1,tint(n,-.12));
  poly(ctx,points,grad);
  // Low-count, deterministic local-coordinate pearlescent bands follow the rotating face.
  ctx.save();ctx.clip();
  const phase=(d.id*17+f.n*11)%7/7;
  for(let k=0;k<3;k++){
   const u=-.92+k*.68+(phase-.5)*.24;
   const A=at(pt(f,u-.28,-.88)),B=at(pt(f,u+.67,-.40)),C=at(pt(f,u-.46,.18)),D=at(pt(f,u+.31,.88));
   ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.bezierCurveTo(B.x,B.y,C.x,C.y,D.x,D.y);
   ctx.strokeStyle=k===1?material.band:material.shade;
   ctx.lineWidth=Math.max(.30,(k===1?5.4:3.2)*dieRatio*scale);ctx.stroke();
  }
  // Broad, directional resin sheen. No independent per-frame noise.
  const A=at(pt(f,-.66,-.63)),B=at(pt(f,.40,-.63));
  ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(B.x,B.y);ctx.strokeStyle=material.sheen;ctx.lineWidth=Math.max(.25,1.1*dieRatio*scale);ctx.stroke();
  ctx.restore();
  if(d.waiting)continue;
  for(const [u,v] of pips[f.n]){
   const ring=radius=>Array.from({length:16},(_,i)=>at(pt(f,u+radius*Math.cos(i*Math.PI/8),v+radius*Math.sin(i*Math.PI/8))));
   poly(ctx,ring(.145),material.rim);poly(ctx,ring(.119),shade(material.pip,.84+.16*Math.max(0,n[2])));
  }
 }
}
export function drawDiceTray(ctx,project,state,replay,t,{title='',raider=false,color='purple'}={}){
 const origin=diceTrayRect,material=resolveDicePalette(color,raider);
 const angle=65*Math.PI/180,cos65=Math.cos(angle),sin65=Math.sin(angle),view=fixedView65.towardViewer;
 const P=(x,y,z=0)=>{const p=project({x:origin.x+x,y:origin.y+y});if(z===0)return p;const q=project({x:origin.x+x,y:origin.y+y+1});return {x:p.x,y:p.y-z*Math.hypot(q.x-p.x,q.y-p.y)*cos65/sin65}};
 const corners=(x,y,w,h,z)=>[P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)];
 const rect=(x,y,w,h,z,fill,stroke)=>poly(ctx,corners(x,y,w,h,z),fill,stroke);
 const wall=(x,y,w,h)=>{const a=corners(x,y,w,h,0),b=corners(x,y,w,h,14);poly(ctx,[a[1],a[2],b[2],b[1]],'#253039');poly(ctx,[a[2],a[3],b[3],b[2]],'#141e24');poly(ctx,b,'#48565a','#788183')};
 rect(0,0,600,250,0,'#19282d','#788589');
 rect(10,10,150,230,0,'#293d43','#4c656a');rect(174,10,416,230,0,'#25433f','#4c656a');
 wall(0,0,600,10);wall(0,0,10,250);wall(160,10,14,230);wall(590,0,10,250);
 const scale=Math.abs(P(1,0).x-P(0,0).x);
 if(scale<.025)return;
 const pose=dicePose(state,replay,t);
 const label=(s,x,y,size=13,color='#c4d7d6')=>{const p=P(x,y,1);ctx.fillStyle=color;ctx.font=Math.max(8,size*scale)+'px system-ui';ctx.textAlign='center';ctx.fillText(s,p.x,p.y)};
 label('대기',85,19);label(title+' · 굴림',382,19);
 for(const d of [...pose].sort((a,b)=>a.y-b.y)){
  const p=P(d.x,d.y);ctx.beginPath();ctx.ellipse(p.x,p.y,29*dieRatio*scale,14*dieRatio*scale,0,0,2*Math.PI);ctx.fillStyle='rgba(0,0,0,.32)';ctx.fill();
  // Reuse six trig coefficients for every vertex/normal in this die pose.
  const size=dieHalf,c=Math.cos(d.rx),sinX=Math.sin(d.rx),b=Math.cos(d.ry),a=Math.sin(d.ry),cosZ=Math.cos(d.rz),sinZ=Math.sin(d.rz);
  const local=([x,y,z])=>{const yy=y*c-z*sinX,zz=y*sinX+z*c,xx=x*b+zz*a,zzz=-x*a+zz*b;return [xx*cosZ-yy*sinZ,xx*sinZ+yy*cosZ,zzz]};
  const at=v=>{const [x,y,z]=local(v);return P(d.x+x,d.y+y,d.z+z)};
  const pt=(f,u,v)=>f.normal.map((n,i)=>(n+f.u[i]*u+f.v[i]*v)*size);
  playerResin(ctx,d,at,local,view,pt,scale,material);
  if(!d.rolling&&!d.waiting){label(String(d.face),d.x,d.y+20,12,d.eligible?'#ffad96':'#e6f4ee');if(d.eligible){const p=P(d.x,d.y);ctx.strokeStyle='#ff947d';ctx.lineWidth=Math.max(1,2*scale);ctx.strokeRect(p.x-14*scale,p.y-17*scale,28*scale,27*scale);ctx.lineWidth=1}}
 }
 wall(0,240,600,10);
}
