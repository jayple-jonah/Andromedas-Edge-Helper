import {fixedView65,fixedViewDepth,fixedViewProject} from '../src/games/andromedas-edge/art/physical-scale.mjs';
// Own vector projection. Campaign dimensions: 8 x 15.5 x 8 mm (W,H,D).
// Photo-based candidate: square head, narrower cylindrical peg, subtle plastic surface.
export const leaderColors=Object.freeze({purple:[151,47,128],blue:[24,156,190],green:[91,157,44],yellow:[214,176,36],white:[209,212,207]});
export const leaderFrame=Object.freeze({w:11.6,h:17.4,yaw:Math.PI/12});
export function buildLeaderSvg(){
 const {w,h,yaw}=leaderFrame,S=fixedView65.sin,C=fixedView65.cos,cy=Math.cos(yaw),sy=Math.sin(yaw);
 const f=x=>Number(x.toFixed(4)),rot=([x,y,z])=>[x*cy-y*sy,x*sy+y*cy,z],p=v=>{const [x,y,z]=rot(v);return fixedViewProject([x,y,z-7.75])},xy=a=>a.map(f).join(' '),path=points=>'M'+points.map(v=>xy(p(v))).join('L')+'Z';
 const shade=(a,k)=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v*k))).toString(16).padStart(2,'0')).join('');
 const bevelRing=(half,ch,z)=>[[-half+ch,-half,z],[half-ch,-half,z],[half,-half+ch,z],[half,half-ch,z],[half-ch,half,z],[-half+ch,half,z],[-half,half-ch,z],[-half,-half+ch,z]];
 // Narrow lower mating peg, wider upper body. Tiny bevel only: actual piece is angular.
 const circle=(r,z)=>Array.from({length:32},(_,i)=>{const t=-3*Math.PI/4+i*Math.PI/16;return [r*Math.cos(t),r*Math.sin(t),z]});
 // Smooth cylindrical mating peg and full square body; independent surfaces, no invented square peg.
 const peg=[circle(2.65,0),circle(2.9,.25),circle(2.9,7.2)];
 const head=[bevelRing(3.72,.20,7.2),bevelRing(4,.18,7.48),bevelRing(4,.18,15.24),bevelRing(3.78,.20,15.5)];
 const rings=head;
 const polys=[];for(const part of [peg,head])for(let j=0;j<part.length-1;j++)for(let i=0;i<part[j].length;i++){const npts=part[j].length,a=part[j][i],b=part[j][(i+1)%npts],c=part[j+1][(i+1)%npts],d=part[j+1][i];const u=b.map((x,k)=>x-a[k]),v=d.map((x,k)=>x-a[k]),n=rot([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),len=Math.hypot(...n)||1;for(let k=0;k<3;k++)n[k]/=len;if(fixedViewDepth(n)<=.001)continue;const pts=[a,b,c,d];polys.push({pts,n,part:part===peg?'peg':'head',depth:pts.reduce((s,v)=>{const q=rot(v);return s+fixedViewDepth(q)},0)/4});}
 polys.push({pts:rings.at(-1),n:[0,0,1],part:'top',depth:15.5*S});polys.sort((a,b)=>a.depth-b.depth);
 const defs=[],symbols=[];
 for(const [id,rgb] of Object.entries(leaderColors)){
  let body='',i=0;
  for(const q of polys){const d=path(q.pts),lit=.65+.50*Math.max(0,-.42*q.n[0]+.4*q.n[1]+.82*q.n[2]),key=id+'-'+(++i),a=p(q.pts[0]),b=p(q.pts[2]??q.pts[1]);defs.push('<linearGradient id="'+key+'" gradientUnits="userSpaceOnUse" x1="'+f(a[0])+'" y1="'+f(a[1])+'" x2="'+f(b[0])+'" y2="'+f(b[1])+'"><stop stop-color="'+shade(rgb,lit+.10)+'"/><stop offset=".52" stop-color="'+shade(rgb,lit)+'"/><stop offset="1" stop-color="'+shade(rgb,lit-.07)+'"/></linearGradient>');body+='<path data-part="'+q.part+'" d="'+d+'" fill="url(#'+key+')" stroke="'+shade(rgb,lit-.035)+'" stroke-width=".032" stroke-linejoin="round"/>';}
  // Subtle molded vertical fluting observed on the broad head; exact fine pattern remains provisional.
  for(let j=0;j<5;j++){const x=-2.65+j*1.25,A=p([x,4,8.2]),B=p([x,4,14.5]);body+='<path d="M'+xy(A)+'L'+xy(B)+'" stroke="'+shade(rgb,.68)+'" stroke-width=".15" opacity=".44" fill="none"/>';}
  // Soft edge sheen, no invented insignia.
  const a=p([-3.25,-3.65,15.5]),b=p([3.1,-3.65,15.5]);body+='<path d="M'+xy(a)+'L'+xy(b)+'" stroke="'+shade(rgb,1.38)+'" stroke-width=".12" stroke-linecap="round" opacity=".75" fill="none"/>';
  symbols.push('<symbol id="leader-'+id+'" viewBox="'+[-w/2,-h/2,w,h].join(' ')+'">'+body+'</symbol>');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg"><!-- leader: fixed 65-degree vector, cylindrical peg, source-based candidate, not CAD --><defs>'+defs.join('')+symbols.join('')+'</defs></svg>\n';
}

import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const output='src/games/andromedas-edge/art/leader-masters.svg',svg=buildLeaderSvg();if(process.argv.includes('--check'))assert.equal(readFileSync(output,'utf8'),svg);else writeFileSync(output,svg);
