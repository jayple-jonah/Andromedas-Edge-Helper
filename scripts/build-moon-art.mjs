import {fixedView65} from '../src/games/andromedas-edge/art/physical-scale.mjs';
import {moonSample,moonMetrics} from '../src/games/andromedas-edge/art/moon-scale.mjs';
// Source: AE_rulebook_main_final_part1.pdf p3 xref31 (yellow reverse), xref38 (yellow nanocarbon).
// Own planar vector painting, no source pixels. Printed crater design on a solid wooden disc.
// Diameter 18 mm: community estimate; wood thickness 3 mm: provisional visual model.
const color={yellow:{lit:'#fffbd6',mid:'#f4e33b',base:'#cca927',shadow:'#7f571a',rim:'#a27817',dark:'#75510b',hi:'#fff399'}};
const f=x=>Number(x.toFixed(4));
const pts=(a,b,r)=>Array.from({length:41},(_,i)=>{const t=(a+(b-a)*i/40);return [f(r*Math.cos(t)),f(r*Math.sin(t))]});
const coord=p=>p.map(f).join(' ');
export function buildYellowMoonSvg(){
 const {sin:S,cos:C}=fixedView65,{diameter:d,thickness:H}=moonSample,R=d/2,m=moonMetrics(),c=color.yellow;
 const top=-H*C/2,bottom=H*C/2,ry=R*S;
 // y grows down: positive y hemisphere is visible, z rises toward top.
 const edgePath='M'+[-R,top].join(' ')+' A'+R+' '+f(ry)+' 0 0 0 '+[R,top].join(' ')+' L'+[R,bottom].join(' ')+' A'+R+' '+f(ry)+' 0 0 1 '+[-R,bottom].join(' ')+'Z';
 const defs=[
 '<linearGradient id="moon-edge" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8c650f"/><stop offset=".18" stop-color="#d6aa23"/><stop offset=".46" stop-color="#ae7d12"/><stop offset=".79" stop-color="#856009"/><stop offset="1" stop-color="#b88b15"/></linearGradient>',
 '<linearGradient id="moon-field" x1=".2" y1="0" x2=".65" y2="1"><stop stop-color="'+c.lit+'"/><stop offset=".23" stop-color="'+c.mid+'"/><stop offset=".57" stop-color="'+c.base+'"/><stop offset="1" stop-color="'+c.shadow+'"/></linearGradient>',
 '<radialGradient id="moon-crater" cx=".62" cy=".28" r=".77"><stop stop-color="#987510"/><stop offset=".61" stop-color="#b18b0b"/><stop offset=".80" stop-color="#d9c32b"/><stop offset="1" stop-color="#edda51"/></radialGradient>',
 '<radialGradient id="moon-small" cx=".45" cy=".2" r=".9"><stop stop-color="#8b6a0b"/><stop offset=".68" stop-color="#c0a00e"/><stop offset=".90" stop-color="#e3c83b"/><stop offset="1" stop-color="#dfc038"/></radialGradient>',
 '<clipPath id="moon-circle"><circle r="9"/></clipPath>',
 '<filter id="moon-print-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" seed="31"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light"/></filter>'
 ];
 const body='<path data-part="wood-edge" d="'+edgePath+'" fill="url(#moon-edge)" stroke="#8c6411" stroke-width=".045"/>';
 // Flat printed landscape in the top plane. The large crater is offset to the upper-right,
 // surrounded by several shallower irregular craters and angular ridges visible in xref31.
 const large='<path data-part="large-crater" d="M-4.0-1.6Q-3.8-3.3-2.3-4.5Q-1.2-5.8.6-5.3Q2.4-5.0 3.1-3.9Q4.2-2.5 3.4-1.1Q3.0-.2 2.4.7L1.5 1.0Q.0 2.4-1.5 1.6L-2.8.3Q-3.7-.5-4.0-1.6Z" fill="#b99827" opacity=".90"/><path d="M-3.9-1.6Q-3.8-3.0-2.4-4.1Q-1.1-5.6.8-5.15Q2.3-4.85 3.1-3.8" fill="none" stroke="#f8df50" stroke-width=".23" opacity=".68"/><ellipse cx=".85" cy="-3.0" rx="1.78" ry="1.68" fill="url(#moon-crater)" stroke="#f0d440" stroke-width=".25"/><path d="M-3.6-.9Q-2.7.2-1.8.8T.05 1.8Q.8 1.9 1.4 1.1" fill="none" stroke="#fff064" stroke-width=".42" opacity=".72"/><path d="M-4.0-2.2Q-3.0-1.6-2.3-1.1" stroke="#f0d143" stroke-width=".24" fill="none"/><ellipse cx="-1.75" cy="-.35" rx="1.13" ry=".99" fill="url(#moon-small)" opacity=".86"/><ellipse cx="1.0" cy="2.77" rx="1.24" ry="1.04" fill="url(#moon-small)" opacity=".82"/><path d="M.1 2.45Q.7 1.6 1.55 2.0T2.15 3.0" stroke="#a47b1b" fill="none" stroke-width=".2"/><path d="M.0 3.45Q.75 3.86 1.65 3.46" stroke="#d8b947" fill="none" stroke-width=".22"/>';
 const small=[[-3.2,-.45,.4,.38],[3.05,-.42,.42,.42],[-6.0,-2.55,.5,.8],[5.2,2.65,.68,.63],[-4.3,3.62,.58,.52],[3.2,5.4,.55,.74],[-6.4,4.2,.71,.52]].map(([x,y,rx,ry])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="url(#moon-small)" opacity=".55"/>').join('');
 // Broad broken surface patches trace the reference's bright upper hemisphere and ochre lower hemisphere.
 const patches=[
 ['M-8.6-2.7Q-8.3-5.3-6.2-6.8L-4.4-7.8-4.9-5.9-6.6-4.7-6.1-3.6-7.6-1.4Z','#fff8b3',.36],
 ['M-4.7-8.1Q-2.5-8.9-.6-8.7L-1.7-6.8-3.0-6.6-3.5-5.5-4.6-6.3Z','#fffbd2',.39],
 ['M.0-8.7Q4.8-8.0 6.1-6.4L5.1-5.4 4.0-5.8 3.6-4.8 2.1-6.1 1.2-6.5Z','#fffad0',.40],
 ['M6.2-6.6Q8.2-4.4 8.7-1.0L7.4-1.7 7.1-3.5 5.6-4.1 5.8-5.2Z','#fff6a6',.38],
 ['M-8.7.5Q-6.7-1.6-5.3-.7L-4.4 1.0-5.0 2.4-6.8 3.0-7.3 4.8Z','#926b18',.32],
 ['M-6.4 2.3Q-4.5 1.8-3.6 2.5L-1.8 3.9-2.9 5.7-4.2 5.2-4.3 6.9-6.4 4.7Z','#885e1c',.43],
 ['M2.9 1.2Q5.6-.1 6.7 1.6L7.1 3.4 5.5 3.6 4.7 5.8 3.6 4.7 2.5 3.1Z','#a2771a',.39],
 ['M-3.8 6.0Q-2.8 4.6-1.0 5.4L.3 4.8 1.8 5.9 3.5 5.1 3.4 7.7 1.3 8.3-2.4 8.1Z','#694d19',.23]
 ];
 const ridges=['M-7.5-2.8Q-6.6-4.2-6.0-3.8T-4.6-5.0','M-6.5-5.2Q-5.6-5.4-5.1-6.3T-3.6-7.0','M-1.6-7.1Q-.6-6.6.1-7.3T2.8-7.0','M4.4-6.8Q4.2-5.4 5.8-5.0T6.2-3.6','M6.1-2.0Q7.3-.6 6.4.8T7.0 2.5','M-8.1 1.0Q-7.0 1.6-7.0 3.1T-5.9 4.2','M-4.9 5.5Q-4.3 4.2-3.5 5.4T-2.4 6.6','M3.3 6.6Q4.5 5.8 4.7 4.8T6.1 3.8','M-2.9 2.1Q-1.8 2.8-.4 2.0'];
 const landscape='<circle r="9" fill="url(#moon-field)"/><g clip-path="url(#moon-circle)" filter="url(#moon-print-grain)">'+patches.map(([d,c,o])=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>').join('')+large+small+ridges.map((d,i)=>'<path d="'+d+'" stroke="'+(i<4?'#fff5a5':'#d5b244')+'" stroke-width="'+(i<4?.29:.22)+'" fill="none" opacity="'+(i<4?.61:.42)+'" stroke-linejoin="round"/>').join('')+'</g><circle r="8.94" fill="none" stroke="#e8ca56" stroke-width=".075" opacity=".38"/>';
 // xref38: black-gray angular nanocarbon stone, white outline, not a gear.
 const icon='<g data-part="nanocarbon-print" transform="translate(.05 .05) scale(.95)"><path d="M-4.0-3.6-2.1-4.4.2-4.9 2.8-3.4 4.2-.2 4.6 2.9 2.6 4.5-1.5 4.3-4.8 2.7-4.5-.9Z" fill="#292b30" stroke="#514525" stroke-width=".92" stroke-linejoin="round"/><path d="M-4.0-3.6-2.1-4.4.2-4.9 2.8-3.4 4.2-.2 4.6 2.9 2.6 4.5-1.5 4.3-4.8 2.7-4.5-.9Z" fill="#4d5056" stroke="#d8d8ce" stroke-width=".25" stroke-linejoin="round"/><path d="M-4.0-3.6-2.1-4.4.2-4.9 2.8-3.4.1-3.1-1.8-1.3-3.6-1.8Z" fill="#9a9ca0"/><path d="M.1-3.1 2.8-3.4 4.2-.2 4.6 2.9 2.6 4.5 1.6 1.6Z" fill="#24272d"/><path d="M-1.8-1.3-.3-2.0 1.3-.7 1.6 1.6.5.8-.2 3.7-1.5 4.3-1.5 1.1-3.7.3Z" fill="#787b81"/><path d="M-4.5-.9-3.7.3-3.4 2.6-4.8 2.7Z" fill="#33363b"/><path d="M.1-3.1 1.6 1.6 2.6 4.5 3.2 3.3 2.2-.7Z" fill="#a2a4a4" opacity=".78"/></g>';
 const render=(id,front)=>'<symbol id="'+id+'" viewBox="'+[-m.w/2,-m.frameH/2,m.w,m.frameH].map(f).join(' ')+'">'+body+'<g data-part="flat-print" transform="translate(0 '+f(top)+') scale(1 '+f(S)+')">'+landscape+(front?icon:'')+'</g></symbol>';
 return '<svg xmlns="http://www.w3.org/2000/svg"><!-- Candidate yellow planetary moon, source xrefs31/38. --><defs>'+defs.join('')+render('moon-yellow-back',false)+render('moon-yellow-nanocarbon',true)+'</defs></svg>\n';
}

// Reference faces directly visible in the official rulebook p3, xrefs 27–38/162–164.
// Same crater family; per-color print fields and hand-authored surface contours.
// These are examples, NOT a complete token manifest or inferred reward distribution.
const variants={
 blue:{xref:27,colors:['#c6f6ff','#24b4e6','#1383ba','#063c60','#07577d','#137aa2','#72d8f7','#053951','#25a4d9','#0780ac','#2b9cc7','#0a6494','#83dbf7','#12658e','#0c4773','#145e89','#073a5b'],accent:'M-7-5Q-4-8-2-6T2-7Q5-7 7-4M-7 1Q-5 2-6 4T-3 6M4 4Q6 2 7 4',ink:'#8de1f4'},
 brown:{xref:28,colors:['#ffe3a1','#d8a052','#926234','#35271f','#60401d','#8f6634','#d7b16b','#412d1d','#a67742','#78532a','#96724b','#624323','#e8b36b','#6e4e30','#38291e','#73502b','#32261e'],accent:'M-8-3Q-6-5-5-4T-3-7M-4-7Q-1-5 0-7T5-6M5-2Q7-3 8 1M-6 4L-4 6-1 7 2 6 5 5',ink:'#d3a66a'},
 green:{xref:29,colors:['#a5efad','#50bc78','#168960','#074639','#086348','#258858','#69c993','#06463c','#329e6d','#18815b','#319c69','#176846','#8ddca0','#136b50','#0b4c39','#23764c','#063c30'],accent:'M-7-4Q-5-6-3-5T1-7M2-6Q4-7 6-5L7-3M-8 2Q-5 1-6 4T-3 6M4 5Q7 4 7 1',ink:'#7bd298'},
 red:{xref:30,colors:['#ffe19a','#ec5631','#ba191e','#5e111b','#7c2420','#b73524','#e9ae42','#671419','#d4492d','#a01b20','#c33a26','#8a201b','#eab343','#9c271e','#66121b','#ae3027','#541017'],accent:'M-8-4L-5-6-5-7-2-6-1-8 2-6 4-7 7-4M-7-1L-5-2-6-4M5-4L4-2 7-1M-7 4L-4 5-2 7M4 6L6 4 8 3',ink:'#e1a532'},
 nebula:{xref:162,colors:['#d1ead4','#7bb8b9','#55738a','#344263','#435b72','#637e93','#b5d5a0','#2d3d61','#6d9fa0','#52698c','#759c9c','#4e6882','#b8d49b','#556f83','#354363','#68828c','#323d5e'],accent:'M-8-3Q-5-6-4-5T0-7T5-5M-6-2Q-5 0-3-1T0 1T4-1M-7 4Q-4 2-3 4T1 6M4 5Q7 4 7 1',ink:'#bbd6a0'}
};
const yellowMap=['#fffbd6','#f4e33b','#cca927','#7f571a','#8c650f','#d6aa23','#ebd34c','#75510b','#b99827','#987510','#b18b0b','#8b6a0b','#fff8b3','#926b18','#694d19','#a2771a','#7c560e'];
function tint(hex,variant){
 const i=yellowMap.indexOf(hex.toLowerCase());if(i>=0)return variant.colors[i];
 const q=hex.slice(1);if(q.length!==6)return hex;
 const rgb=[0,2,4].map(i=>parseInt(q.slice(i,i+2),16)),t=Math.max(0,Math.min(1,(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])/255));
 const a=variant.colors[3].slice(1),b=variant.colors[0].slice(1);
 return '#'+[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
const outline=(d,fill)=>'<path d="'+d+'" fill="'+fill+'" stroke="#20252a" stroke-width="1.05" stroke-linejoin="round" paint-order="stroke"/><path d="'+d+'" fill="'+fill+'" stroke="#eee9d9" stroke-width=".24" stroke-linejoin="round"/>';
const energy=()=>'<g data-part="energy-print">'+outline('M1.35-5.5-4.3.7-.8.7-2.0 5.4 4.55-1.0 1.0-1.0Z','#70c646')+'<path d="M1.35-5.5-.8.7-4.3.7M1-1 4.55-1-2 5.4" fill="#d8ef9a"/><path d="M-.8.7 1-1 4.55-1-2 5.4Z" fill="#2e9251"/><path d="M1.35-5.5-.8.7-2 5.4" stroke="#e1f0a7" stroke-width=".22" fill="none"/></g>';
const star=()=>'<g data-part="vp-print">'+outline('M0-5.2 1.35-1.9 5.0-1.65 2.2.75 3.1 4.45 0 2.4-3.1 4.45-2.2.75-5-1.65-1.35-1.9Z','#e44b9e')+'<path d="M0-5.2 0 2.4-3.1 4.45-2.2.75-5-1.65-1.35-1.9Z" fill="#f58bc5"/><path d="M-.85-.9.05-1.5V2.15M-.95 2.15H1.05" stroke="#fff" stroke-width=".52" fill="none" stroke-linecap="round"/></g>';
const card=()=>'<g data-part="tactics-print"><rect x="-3.2" y="-4.85" width="6.4" height="9.7" rx=".7" fill="#da5039" stroke="#22282a" stroke-width=".94" paint-order="stroke"/><rect x="-3.2" y="-4.85" width="6.4" height="9.7" rx=".7" fill="#de5a42" stroke="#f8eee0" stroke-width=".26"/><path d="M-2.65-4.2H2.65V4.15H-2.65Z" fill="none" stroke="#f3a18b" stroke-width=".16"/><g fill="none" stroke="#fff3d7" stroke-width=".48" stroke-linecap="round" stroke-linejoin="round"><path d="M0-2.55V.45M-1.05-2.4V-.8L-1.85-.05V1.05L0 2.65 1.85 1.05V-.05L1.05-.8V-2.4M-2.1-.25Q-3.3.65-2.25 1.25Q-1.75 1.6-1.4.95M2.1-.25Q3.3.65 2.25 1.25Q1.75 1.6 1.4.95"/><circle cy="1.02" r=".57"/></g></g>';
const ice=()=>'<g data-part="ice-print">'+outline('M-3.7-3.7-2.2-4.7.5-4.4 1.1-3.6 3.3-3.8 4.4-2.4 3.95-.8 4.45 2.8 2.5 4.35-.7 4.7-3.8 3.1-4.5.6-3.8-.9Z','#89cde9')+'<path d="M-3.7-3.7-2.2-4.7.5-4.4 1.1-3.6 3.3-3.8 4.4-2.4 1.4-1.4-1.4-2.2-3.8-.9Z" fill="#d6f6ff"/><path d="M-3.8-.9-1.4-2.2-.7 4.7-3.8 3.1-4.5.6Z" fill="#48a2cf"/><path d="M1.4-1.4 4.4-2.4 3.95-.8 4.45 2.8 2.5 4.35 2.2.5Z" fill="#57a8d4"/><path d="M-1.4-2.2 1.4-1.4 2.2.5 2.5 4.35-.7 4.7Z" fill="#abe4f7"/><path d="M-3.7-3.7-2.2-4.7-.6-3.3-1.4-2.2M1.1-3.6 1.4-1.4 3.7-.2M-.7 4.7-1.2.8M-3.8-.9-2.6.1" stroke="#f5feff" stroke-width=".35" fill="none"/></g>';
const titanium=()=>'<g data-part="titanium-print">'+outline('M-4.65-1.55-.35-4.0 4.25-2.45 4.85.75 1.8 4.05-3.75 2.2Z','#5f6773')+'<path d="M-4.65-1.55-.35-4.0 4.25-2.45.05.05Z" fill="#c5cbd0"/><path d="M.05.05 4.25-2.45 4.85.75 1.8 4.05Z" fill="#8c9aab"/><path d="M-4.65-1.55.05.05 1.8 4.05-3.75 2.2Z" fill="#363d4b"/><path d="M-2.7-2.55-1.7-3.15 2.8-1.6 3.25 2.65 2.4 3.45 1.8-.72Z" fill="#f29130"/><path d="M.3-3.75 1.3-3.4-2.4-1.03-1.05 2.95-2.1 2.65-3.5-1.1Z" fill="#eee9d6"/><path d="M-4.65-1.55.05.05 4.25-2.45M.05.05 1.8 4.05" stroke="#222b36" stroke-width=".28" fill="none"/><path d="M-3.4.12-1.95.62M-3.0 1.05-1.55 1.57" stroke="#aeb9cb" stroke-width=".25"/></g>';
const toolsIcon=()=>'<g data-part="repair-print" fill="#e9e9e0" stroke="#263935" stroke-width=".85" stroke-linejoin="round" paint-order="stroke"><path d="M-4.9-3.0-3.8-4.4-2.9-3.4-1.9-3.8-1.3-4.9-.1-4.2-1.6-2.15-2.75-2.1 4.3 4.2 3.2 5.15-3.85-1.45-4.85-2.0Z"/><path d="M2.45-4.7 3.75-5.0 3.1-3.7 3.8-3.1 4.9-4.1 5.0-2.7 3.7-1.25 2.6-1.05-3.7 5.1-4.75 4.05 1.55-2.15 1.45-3.25Z"/><circle cx="-3.7" cy="4.0" r=".39" fill="#263935" stroke="none"/><circle cx="3.4" cy="4.05" r=".39" fill="#263935" stroke="none"/></g>';
const pos=(s,x=0,y=0,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
const slash='<path data-part="choice-divider" d="M-3.2 5.6 3.15-5.6" stroke="#212527" stroke-width=".98" stroke-linecap="square"/><path d="M-3.2 5.6 3.15-5.6" stroke="#f7f5e9" stroke-width=".64"/>';
export function buildMoonSvg(){
 const yellow=buildYellowMoonSvg(),body=yellow.match(/<defs>([\s\S]*)<\/defs>/)[1];
 const all=[...body.matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/g)],back=all.find(x=>x[1]==='moon-yellow-back'),front=all.find(x=>x[1]==='moon-yellow-nanocarbon');
 const defs=body.slice(0,body.indexOf('<symbol ')),nanocarbon=front[3].slice(front[3].indexOf('<g data-part="nanocarbon-print"'),-4);
 const make=(id,view,b)=>'<symbol id="'+id+'" viewBox="'+view+'">'+b+'</symbol>';
 const backs={yellow:back[3]},extraDefs=[];
 for(const [id,v] of Object.entries(variants)){
  const change=s=>s.replace(/#[0-9a-fA-F]{6}\b/g,h=>tint(h,v)).replaceAll('moon-','moon-'+id+'-');
  extraDefs.push(change(defs));
  const surface=change(back[3]);
  // Additional traced regional ridge contours, not a flat color swap.
  const ridge='<g clip-path="url(#moon-'+id+'-circle)" data-part="regional-print"><path d="'+v.accent+'" fill="none" stroke="'+v.ink+'" stroke-width=".24" opacity=".55" stroke-linejoin="round" stroke-linecap="round"/></g>';
  backs[id]=surface.slice(0,-4)+ridge+'</g>';
 }
 const faces=[
 ['blue-tactics','blue',pos(card(),0,0,1.05)],
 ['blue-vp-ice','blue',pos(star(),-1.8,-1.7,.84)+pos(ice(),2.0,1.7,.84)],
 ['brown-energy-titanium','brown',slash+pos(energy(),-3,-2.0,.74)+pos(titanium(),2.5,2.1,.72)],
 ['green-repair','green',toolsIcon()],
 ['red-nanocarbon-energy','red',slash+pos(nanocarbon,-3,-2.1,.62)+pos(energy(),3,2.1,.76)],
 ['yellow-ice-titanium','yellow',pos(ice(),-1.9,-2.1,.86)+pos(titanium(),1.7,2.4,.93)],
 ['nebula-energy-pair','nebula',pos(energy(),-1.7,-1.0,1.0)+pos(energy(),1.7,1.1,1.0)],
 ['nebula-vp-tactics','nebula',pos(star(),-1.85,-1.5,.91)+pos(card(),2.0,1.15,.83)]
 ];
 const added=Object.entries(backs).filter(([id])=>id!=='yellow').map(([id,b])=>make('moon-'+id+'-back',back[2],b)).join('')+faces.map(([id,color,print])=>make('moon-'+id,back[2],backs[color].slice(0,-4)+print+'</g>')).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg"><!-- 15 source-observed reference faces, not full inventory. --><defs>'+defs+extraDefs.join('')+all.map(m=>m[0]).join('')+added+'</defs></svg>\n';
}

import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const path='src/games/andromedas-edge/art/moon-masters-candidate.svg',svg=buildMoonSvg();if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),svg);else writeFileSync(path,svg);
