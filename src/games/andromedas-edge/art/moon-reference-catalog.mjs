// Official rulebook p3 image reference examples, not inventory counts or hidden reward identities.
export const moonReferences=Object.freeze([
 {xref:32,color:'blue',id:'moon-blue-tactics',label:'파랑 · 전술 카드'},
 {xref:33,color:'blue',id:'moon-blue-vp-ice',label:'파랑 · 1점과 얼음'},
 {xref:34,color:'brown',id:'moon-brown-energy-titanium',label:'갈색 · 에너지 / 티타늄'},
 {xref:35,color:'green',id:'moon-green-repair',label:'초록 · 교차 도구 문양'},
 {xref:36,color:'red',id:'moon-red-nanocarbon-energy',label:'빨강 · 나노카본 / 에너지'},
 {xref:37,color:'yellow',id:'moon-yellow-ice-titanium',label:'노랑 · 얼음과 티타늄'},
 {xref:38,color:'yellow',id:'moon-yellow-nanocarbon',label:'노랑 · 나노카본'},
 {xref:163,color:'nebula',id:'moon-nebula-energy-pair',label:'성운 · 에너지 2개 문양'},
 {xref:164,color:'nebula',id:'moon-nebula-vp-tactics',label:'성운 · 1점과 전술 카드'}
].map(Object.freeze));
export const moonReverseXrefs=Object.freeze({blue:27,brown:28,green:29,red:30,yellow:31,nebula:162});
export const moonReference=xref=>moonReferences.find(r=>r.xref===Number(xref))??moonReferences.find(r=>r.xref===38);
export function moonPairAssets(xref=38){const r=moonReference(xref),id='moon-'+r.color+'-back';return Object.freeze(Object.fromEntries([[id,r.label.split(' · ')[0]+' 위성 뒷면 · 검수용'],[r.id,r.label+' · 검수용']].map(([id,label])=>[id,{url:new URL('./moon-masters-candidate.svg',import.meta.url),symbol:id,width:48,height:47,master:'moon-reference-v2',detailSprite:true,detailMax:256,label}])));}
