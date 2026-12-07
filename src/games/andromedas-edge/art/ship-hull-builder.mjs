/* Separate vector hull surfaces, generated from the approved top contour.
 * Official campaign starships reference: https://imgcdn.gamefound.com/richtextimage/richtext/ca365031-0a67-4cdc-a778-f3317b7f940e.png
 * Campaign maximum heights are trusted; individual cross-sections are visual
 * estimates, NOT a reconstructed production CAD mesh. No copied image pixels. */
import {shipHullMetrics} from './miniature-scale.mjs';
const ids=['transport','fighter','science','cruiser'];
const round=n=>Number(n.toFixed(3));
const point=p=>round(p.x)+' '+round(p.y);
function outlinePoints(d){
 const t=d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)/g)||[];
 let i=0,cmd='',p={x:0,y:0},points=[];
 const read=()=>{const n=Number(t[i++]);if(!Number.isFinite(n))throw Error('invalid contour');return n};
 const pair=()=>({x:read(),y:read()});
 const push=q=>{p=q;points.push(q)};
 while(i<t.length){
  if(/^[A-Za-z]$/.test(t[i]))cmd=t[i++];
  if(cmd==='M'){push(pair());cmd='L'}
  else if(cmd==='L')push(pair());
  else if(cmd==='H')push({x:read(),y:p.y});
  else if(cmd==='V')push({x:p.x,y:read()});
  else if(cmd==='Q'){const a=p,b=pair(),c=pair();for(let k=1;k<=8;k++){const u=k/8,v=1-u;push({x:v*v*a.x+2*v*u*b.x+u*u*c.x,y:v*v*a.y+2*v*u*b.y+u*u*c.y})}}
  else if(cmd==='Z')break;
  else throw Error('unsupported contour '+cmd);
 }
 return points;
}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
/* Four different tapered cross-sections. The ends of the wings remain thin;
 * the main body / engine nacelles have solid mass, not a uniform outline. */
function thickness(id,p,m){
 const u=clamp((p.x+5)/m.vw),v=clamp((p.y+5)/m.vh),c=1-Math.abs(2*u-1);
 if(id==='transport')return .33+.58*Math.pow(c,1.5)*(.78+.22*Math.sin(v*Math.PI));
 if(id==='fighter')return .34+.52*Math.pow(c,2)+.08*Math.sin(v*Math.PI);
 if(id==='science')return .36+.46*Math.pow(c,1.6)+.07*Math.sin(v*Math.PI);
 return .57+.37*Math.pow(c,.8)-.13*(1-v);
}
function poly(points,color){return '<path d="M'+points.map(point).join(' L')+'Z" fill="'+color+'" stroke="'+color+'" stroke-width=".18" stroke-linejoin="round"/>'}
const tone=(v)=>{const n=clamp(v);return 'rgb('+[22+Math.round(38*n),77+Math.round(76*n),83+Math.round(72*n)].join(',')+')'};
function sideFaces(id,points,m){
 const area=points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p.x*q.y-q.x*p.y},0);
 const sign=area>=0?1:-1;
 const center=m.vw/2-5;
 const lower=p=>({x:p.x+(center-p.x)*.012,y:p.y+m.extra*thickness(id,p,m)});
 const faces=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  if(len<.001)continue;
  // Only faces facing the camera, not a translated silhouette/drop shadow.
  const ny=-sign*dx/len,nx=sign*dy/len;if(ny<=.015)continue;
  const A=lower(a),B=lower(b),a1=mix(a,A,.17),b1=mix(b,B,.17),a2=mix(a,A,.80),b2=mix(b,B,.80);
  const light=clamp(.48+.30*(-nx)+.10*ny);
  const parts=[poly([a,b,b1,a1],tone(light+.27)),poly([a1,b1,b2,a2],tone(light)),poly([a2,b2,B,A],tone(light-.25))];
  // Long forward hull faces have a subtle bevel lip, not a black double outline.
  if(len>m.vw*.055)parts.push('<path d="M'+point(mix(a,A,.22))+' L'+point(mix(b,B,.22))+'" fill="none" stroke="#a3e6d7" stroke-opacity=".36" stroke-width=".65"/>');
  faces.push({y:(a.y+b.y)/2,svg:parts.join('')});
 }
 return {count:faces.length,svg:faces.sort((a,b)=>a.y-b.y).map(f=>f.svg).join('')};
}
export function buildShipHullMaster(source){
 const shared=source.match(/<defs>([\s\S]*?)<\/defs>/)?.[1]?.replace(/<symbol\b[\s\S]*?<\/symbol>/g,'');
 if(!shared)throw Error('missing approved definitions');
 const symbols=[...source.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
 if(symbols.length!==4)throw Error('expected four approved ships');
 const counts={},out=symbols.map((s,i)=>{
  const id=ids[i],m=shipHullMetrics(id),frame=s[2].split(/\s+/).map(Number),d=s[3].match(/<path d="([^"]+)"/)?.[1];if(!d||frame[2]!==m.vw||frame[3]!==m.vh)throw Error('approved contour mismatch '+id);
  const f=sideFaces(id,outlinePoints(d),m);if(f.count<8)throw Error('missing structural faces '+id);counts[id]=f.count;
  return '<symbol id="'+s[1]+'" viewBox="'+[frame[0],frame[1],frame[2],round(m.vh+m.extra)].join(' ')+'"><g data-hull="'+id+'">'+f.svg+'</g><g data-approved-top="'+id+'">'+s[3]+'</g></symbol>';
 }).join('');
 return {counts,svg:'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs>'+shared+out+'</defs></svg>'};
}
