// Isolated, deterministic teaching deck. These are reference-text faces, not
// reproductions of printed card artwork. No live table or hidden deck is read.
import {sourceRows} from './source-reference-appendix.mjs';
const catalog=new Map(sourceRows.filter(r=>r.id.startsWith('A06-')&&r.card).map(r=>[r.id,r]));
const instances=Object.freeze([
 Object.freeze({id:'example-sustain',reference:'A06-41',owner:'example-player',initial:'sustain'}),
 Object.freeze({id:'example-drawn',reference:'A06-04',owner:'example-player',initial:'deck'})
]);
export function recallCardView(chapter,time,viewer='example-player'){
 if(!['architect','return'].includes(chapter)||!Number.isFinite(time)||time<0)return [];
 return instances.map(card=>{
  const zone=card.initial==='sustain'?(chapter==='return'&&time>=5550?'discard':'sustain'):
    chapter==='architect'&&time<5400?'deck':'hand';
  const visible=zone==='discard'||zone==='sustain'||zone==='hand'&&viewer===card.owner;
  const ref=visible?catalog.get(card.reference):null;
  return {id:card.id,zone,face:visible&&ref?'reference':'back',...(ref?{title:ref.title,text:ref.variants[0].core,source:ref.id}:{})};
 }).filter(c=>chapter==='return'||c.id==='example-drawn');
}
export function renderRecallCards(host,chapter,time){
 const cards=recallCardView(chapter,time);
 if(!cards.length)return;
 let list=host.querySelector('[data-recall-cards]');
 if(!list){list=document.createElement('div');list.dataset.recallCards='';list.style.cssText='display:grid;gap:6px';host.append(list)}
 const names={deck:'전술 덱',hand:'내 손패',sustain:'지속 카드 영역',discard:'공개 버림 더미'};
 for(const card of cards){
  let row=[...list.children].find(n=>n.dataset.cardId===card.id);
  if(!row){row=document.createElement('div');row.dataset.cardId=card.id;row.style.cssText='border:1px solid #536a70;border-radius:6px;padding:6px';list.append(row)}
  const signature=card.zone+card.face;if(row.dataset.state===signature)continue;row.dataset.state=signature;row.replaceChildren();
  const label=document.createElement('strong');label.textContent=names[card.zone];row.append(label);
  if(card.face==='back'){const img=document.createElement('img');img.src='./art/tactics-card-back-v1.svg';img.alt='전술 카드 뒷면';img.style.cssText='display:block;width:38px;height:auto';row.append(img)}
  else {const title=document.createElement('div'),body=document.createElement('small');title.textContent=card.title;body.textContent=card.text+' · '+card.source;row.append(title,body)}
 }
}
