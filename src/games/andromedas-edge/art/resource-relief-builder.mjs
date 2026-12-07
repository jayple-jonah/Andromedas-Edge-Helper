/* Five resource solids. Existing symbol motifs are preserved; the visible
 * colored faces are independently shaded. No photos in the runtime. */
const colors={
 energy:['#b3ed76','#6bbd36','#346d29'],titanium:['#f7b660','#d47d34','#733e20'],
 ice:['#e4ffff','#81d4dc','#377e9b'],nanocarbon:['#8ca1a3','#455b5f','#1d292d'],
 credit:['#ffec9b','#dba435','#815c22']
};
export function buildResourceRelief(source){
 const defs=source.match(/<defs>([\s\S]*?)<\/defs>/)?.[1];
 if(!defs)throw Error('resource definitions missing');
 const symbols=[...defs.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)];
 if(symbols.length!==5)throw Error('resource symbol count');
 const shared=defs.replace(/<symbol\b[\s\S]*?<\/symbol>/g,'');
 let ramps='';
 const grad=(id,a,b,c)=>'<linearGradient id="'+id+'" x1="10%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="'+a+'"/><stop offset=".42" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
 const rgbMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const rows=symbols.map(s=>{
  const id=s[1],[hi,mid,lo]=colors[id];ramps+=grad(id+'Face',hi,mid,lo)+grad(id+'Side',mid,rgbMix(mid,lo,.45),lo);
  let b=s[3];
  // The original first face is the cast lower body, second the upper skin.
  // Keep their respective silhouettes and sculpt separate recesses/facets.
  const tag=/<(?:rect|path)\b[^>]*\/>/g;
  let k=0;b=b.replace(tag,t=>{
   k++;if(k===1)return t.replace(/fill="[^"]+"/,'fill="url(#'+id+'Side)"');
   if(k===2)return t.replace(/fill="[^"]+"/,'fill="url(#'+id+'Face)"');
   return t;
  });
  if(id==='energy'){
   b=b.replace('<rect x="5" y="7" width="90" height="86" rx="19"','<rect x="5" y="11" width="90" height="87" rx="19"');
   b=b.replace('fill="#69de32" stroke="#183d21"','fill="url(#energyFace)" stroke="#326d29"');
   b=b.replace('fill="#d0ff8b" stroke="#1d4b20" stroke-width="2.8"','fill="#bcf08c" stroke="#376b2b" stroke-width="1.8"');
   b=b.replace('<path d="M55 24','<path d="M31 48L47 48 42 70 45 73 50 51 35 51Z" fill="#2e7729" opacity=".78"/><path d="M55 24');
   b=b.replace('M21 86Q50 91 80 86','M18 88Q50 96 82 88');
  }
  if(id==='titanium'){
   b=b.replace('fill="#93adb3"','fill="url(#metalTop)"').replace('fill="#354a55"','fill="#526a71"');
   b=b.replace('<path d="M33 26','<path d="M20 53 46 68 86 42 84 49 46 75 20 60Z" fill="#40535a"/><path d="M39 44 80 20 81 23 40 47Z" fill="#eaf2e9" opacity=".82"/><path d="M33 26');
  }
  if(id==='ice'){
   b=b.replace('fill="#efffff"','fill="#dbffff"').replace('fill="#60bdd0"','fill="#69bdcf"').replace('fill="#54b3d0"','fill="#4597b6"');
   b=b.replace('<path d="M45 32 40 49','<path d="M30 78 44 74 59 81 73 75 58 87 45 80 30 84Z" fill="#438da5" opacity=".8"/><path d="M45 32 40 49');
  }
  if(id==='nanocarbon'){
   b=b.replace('fill="#70878b"','fill="#7d9396"').replace('fill="#899a9d"','fill="#627c80"');
   b=b.replace('<path d="M30 21','<path d="M25 29 39 35 45 55 41 58 35 39 23 34Z" fill="#94a7a8" opacity=".55"/><path d="M45 55 61 54 61 70 56 72 57 58 44 59Z" fill="#18282c"/><path d="M30 21');
  }
  if(id==='credit'){
   b=b.replace('fill="#f6cc31" stroke="#1d2628" stroke-width="3.3"','fill="url(#creditFace)" stroke="#8a6629" stroke-width="2.1"');
   b=b.replace('<circle cx="50" cy="47" r="12.5"','<circle cx="50" cy="49" r="15" fill="#765723"/><circle cx="50" cy="47" r="12.5"');
   b=b.replace('fill="#eef3eb" stroke="#26302c" stroke-width="4.6"','fill="#e2e3cc" stroke="#8d702f" stroke-width="2.8"');
  }
  return '<symbol id="'+id+'" viewBox="'+s[2]+'">'+b+'</symbol>';
 });
 return '<svg xmlns="http://www.w3.org/2000/svg"><defs>'+shared+ramps+rows.join('')+'</defs></svg>';
}
