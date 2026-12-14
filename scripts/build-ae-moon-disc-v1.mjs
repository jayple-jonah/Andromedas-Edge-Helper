// Rebuild from the user-approved v4 round faces; no generated images.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
function makeMoonDisc(source,accent,label){
 const radius=98,angle=65*Math.PI/180,sin=Math.sin(angle),cos=Math.cos(angle),ry=radius*sin,depth=2*radius/6*cos,top=100-depth/2,bottom=100+depth/2;
 const fmt=n=>String(Number(n.toFixed(6))),mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,"0")).join("");
 const inner=source.replace(/^\s*<svg\b[^>]*>/,"").replace(/<\/svg>\s*$/,"");
 if(inner===source||!inner.includes('<circle cx="100" cy="100" r="98"'))throw Error("invalid approved source");
 const side=`M2 ${fmt(top)}V${fmt(bottom)}A98 ${fmt(ry)} 0 0 0 198 ${fmt(bottom)}V${fmt(top)}Z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label} 원형 위성 타일"><defs><linearGradient id="disc-wall-v1" gradientUnits="userSpaceOnUse" x1="2" y1="0" x2="198" y2="0"><stop stop-color="${mix(accent,"#111822",.65)}"/><stop offset=".16" stop-color="${mix(accent,"#111822",.26)}"/><stop offset=".38" stop-color="${mix(accent,"#e4e5d7",.12)}"/><stop offset=".63" stop-color="${mix(accent,"#111822",.20)}"/><stop offset=".85" stop-color="${mix(accent,"#111822",.42)}"/><stop offset="1" stop-color="${mix(accent,"#111822",.68)}"/></linearGradient></defs><path data-part="curved-side" d="${side}" fill="url(#disc-wall-v1)" stroke="${mix(accent,"#101820",.62)}" stroke-width=".65"/><path data-part="bottom-seam" d="M2.7 ${fmt(bottom-.7)}A97.3 ${fmt(ry-.7)} 0 0 0 197.3 ${fmt(bottom-.7)}" fill="none" stroke="${mix(accent,"#111822",.66)}" stroke-width="1.25"/><g data-part="approved-v4-top" transform="translate(0 ${fmt(top-100*sin)}) scale(1 ${fmt(sin)})">${inner}</g><path data-part="top-bevel" d="M3 ${fmt(top)}A97 ${fmt(97*sin)} 0 0 0 197 ${fmt(top)}" fill="none" stroke="${mix(accent,"#f1eee3",.24)}" opacity=".44" stroke-width=".9"/></svg>`;
}
const ids=["blue","brown","green","red","yellow","nebula","ancient"],colors=["#398bcd","#b78a52","#4ca979","#db5b46","#d6b837","#8aaeb7","#c264b3"],names=["파랑","갈색","초록","빨강","노랑","고아 성운","고대 성운"];
for(let i=0;i<ids.length;i++){const dir=new URL('../src/games/andromedas-edge/art/',import.meta.url),c=ids[i],source=readFileSync(new URL(c==='ancient'?'ancient-moon-back-v4.svg':'moon-back-v4-'+c+'.svg',dir),'utf8');writeFileSync(fileURLToPath(new URL('moon-disc-v1-'+c+'.svg',dir)),makeMoonDisc(source,colors[i],names[i]));}
