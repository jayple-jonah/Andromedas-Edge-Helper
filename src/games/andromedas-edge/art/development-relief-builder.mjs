/* Five existing development sculpts, finished for fixed 65-degree viewing.
 * Use the authored visible surface geometry (official development art and
 * campaign dimensions), not a copied raster or uniform silhouette extrusion.
 * Local profiles are visual interpretations, not exact CAD sections. */
import {developmentReliefMetrics} from './miniature-scale.mjs';
export const developmentSources=Object.freeze({
 observatory:{file:'observatory-mini-v6.svg',label:'관측소',bodyWidth:190,bodyTop:16,bodyBottom:290},
 factory:{file:'factory-mini-v2.svg',label:'공장',bodyWidth:190,bodyTop:27,bodyBottom:240},
 spaceport:{file:'spaceport-mini-v2.svg',label:'우주항',bodyWidth:204,bodyTop:16,bodyBottom:283},
 city:{file:'city-mini-v2.svg',label:'도시',bodyWidth:196,bodyTop:18,bodyBottom:354},
 obelisk:{file:'obelisk-mini-v2.svg',label:'오벨리스크',bodyWidth:184,bodyTop:18,bodyBottom:431}
});
const attr=(s,n)=>s.match(new RegExp('\\b'+n+'="([^"]+)"'))?.[1];
const round=n=>Number(n.toFixed(4));
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const gradient=(id,colors,x2,y2)=>'<linearGradient id="'+id+'" x1="0%" y1="0%" x2="'+x2+'%" y2="'+y2+'%">'+colors.map(([off,c])=>'<stop offset="'+off+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
export function buildDevelopmentRelief(id,source){
 const info=developmentSources[id],m=developmentReliefMetrics(id);if(!info)throw Error('unknown development');
 let svg=source;
 const originalPaths=[...source.matchAll(/<path\b[^>]*\bd="([^"]+)"[^>]*>/g)].map(x=>x[1]);
 const def=source.match(/<defs>([\s\S]*?)<\/defs>/)?.[1];if(!def)throw Error('missing source definitions');
 // Preserve the existing real local plates, recesses and molded shapes.
 // Different orientations use different light ramps, with restrained plastic
 // highlight and washed dark grooves instead of broad flat metallic stripes.
 const surfaceIds=id==='observatory'?['metal','edge','green','ring','paint','dome','crownL','crownR','panelL','panelR','trim','bevel']:['m','f','r','b','d','a'];
 const first=def.match(/<linearGradient id="(?:m|metal)"[^>]*>([\s\S]*?)<\/linearGradient>/)?.[1]||'';
 const colors=[...first.matchAll(/stop-color="(#[0-9a-f]{6})"/gi)].map(x=>x[1]);
 if(colors.length<3)throw Error('source material palette unavailable');
 const hi=colors[0],mid=colors[1],dark=colors[2],lo=colors.at(-1);
 const soften=c=>mix(c,mid,.12);
 let added='';
 if(id!=='observatory'){
  const ramps={
   m:[[0,mix(hi,'#ffffff',.18)],[.22,hi],[.58,mix(hi,mid,.30)],[1,mid]],
   f:[[0,mix(hi,mid,.34)],[.12,mix(hi,mid,.42)],[.55,mid],[.87,mix(mid,dark,.38)],[1,dark]],
   r:[[0,mix(mid,hi,.10)],[.35,mid],[.78,mix(mid,dark,.62)],[1,mix(dark,lo,.22)]],
   b:[[0,mix(hi,'#ffffff',.14)],[.16,hi],[.43,mid],[.72,mix(mid,dark,.40)],[1,dark]],
   d:[[0,mix(dark,mid,.25)],[.45,dark],[1,mix(dark,lo,.55)]]
  };
  for(const [name,ramp] of Object.entries(ramps)){
   const d=gradient(name,ramp,name==='r'?80:20,name==='m'?55:100);
   svg=svg.replace(new RegExp('<linearGradient id="'+name+'"[^>]*>[\\s\\S]*?<\\/linearGradient>'),d);
  }
 }else{
  // Crown and optical ring retain their source geometry and individual
  // material ramps. Lift the black wash slightly so the curved faces read.
  svg=svg.replace(/(<stop\b[^>]*stop-color=")(#[0-9a-f]{6})(")/gi,(_,a,c,z)=>a+soften(c)+z);
 }
 // The alpha edge belongs to each local solid face, not the whole miniature.
 // A one-sided inset bevel gives raised edges and a dark opposite lip.
 // Static SVG rasterization only; no per-frame blur or new image asset.
 added='<filter id="localSculptBevel" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">'+
 '<feOffset in="SourceAlpha" dx=".85" dy="1.10" result="down"/><feComposite in="SourceAlpha" in2="down" operator="out" result="upper"/><feFlood flood-color="#fff7e4" flood-opacity=".28" result="light"/><feComposite in="light" in2="upper" operator="in" result="lip"/>'+
 '<feOffset in="SourceAlpha" dx="-.85" dy="-1.10" result="up"/><feComposite in="SourceAlpha" in2="up" operator="out" result="lower"/><feFlood flood-color="#071917" flood-opacity=".34" result="dark"/><feComposite in="dark" in2="lower" operator="in" result="edgeShade"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="lip"/><feMergeNode in="edgeShade"/></feMerge></filter>';
 svg=svg.replace('</defs>',added+'</defs>');
 // Retain panel paths and only bevel substantial individual structural faces.
 let faces=0;
 const end=svg.indexOf('</defs>')+7;
 const body=svg.slice(end).replace(/<ellipse\b[^>]*fill="url\(#(?:s|shadow)\)"[^>]*\/>/g,'').replace(/<path\b[^>]*\/>/g,tag=>{
  const d=attr(tag,'d'),f=attr(tag,'fill'),fill=f?.match(/^url\(#([^)]*)\)$/)?.[1];
  if(!d||!fill||!surfaceIds.includes(fill)||d.length<42||!/[zZ]$/.test(d.trim())||tag.includes('filter='))return tag;
  faces++;return tag.replace(/\/>$/,' filter="url(#localSculptBevel)"/>');
 });
 svg=svg.slice(0,end)+body;
 // Existing visible geometry is an oblique sculpt, not a flat plan.
 // Fit its approximate body bounds to the projected physical frame; no second extrusion.
 const padX=info.bodyWidth*1.2/m.W,padY=(info.bodyBottom-info.bodyTop)*1.2/(m.vh-2.4);
 const vb=[120-info.bodyWidth/2-padX,info.bodyTop-padY,info.bodyWidth+2*padX,info.bodyBottom-info.bodyTop+2*padY].map(round).join(' ');
 svg=svg.replace(/<svg\b[^>]*>/,tag=>tag.replace(/\bwidth="[^"]+"/,'width="'+m.rasterWidth+'"').replace(/\bheight="[^"]+"/,'height="'+m.rasterHeight+'"').replace(/\bviewBox="[^"]+"/,'viewBox="'+vb+'"').replace(/>$/,' preserveAspectRatio="none">'));
 svg=svg.replace(/<title>[\s\S]*?<\/title>/,'<title>'+info.label+' · 65도 입체 조형</title>');
 if(!originalPaths.every(d=>svg.includes('d="'+d+'"')))throw Error('source contour changed '+id);
 if(faces<5)throw Error('insufficient sculpt faces '+id);
 return {svg,faces,paths:originalPaths.length,frame:vb};
}
