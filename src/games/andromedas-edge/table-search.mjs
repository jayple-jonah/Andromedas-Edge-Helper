// Scores only public, already-linked board references. It never changes game state.
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const match=(fields,part)=>fields.some(field=>field.includes(part));
const refText=info=>[
 info.caption,...(info.stats??[]).map(row=>row.join(' ')),...(info.lines??[]),
 ...info.rules.flatMap(rule=>[rule.core,...(rule.details??[])]),
];
export function buildTableSearch(pieces,{labelFor,referenceFor}){
 const grouped=new Map();
 for(const piece of pieces){
  if(piece.visible===false||piece.selectable===false||piece.pickVisibility==='hidden'||piece.visibility==='private'||!piece.id||!piece.asset)continue;
  const prior=grouped.get(piece.asset);
  if(prior){prior.pieceIds.push(piece.id);continue}
  const info=referenceFor(piece);
  const title=labelFor(piece);
  if(!info||!title)continue;
  const codes=[...new Set([info.route,...info.rules.map(rule=>rule.ruleId)].filter(Boolean))];
  grouped.set(piece.asset,{asset:piece.asset,title,pieceIds:[piece.id],codes,route:info.route,caption:info.caption,
   names:[normalize(title),normalize(piece.asset)],codeKeys:codes.map(normalize),fast:[...(info.lines??[]),...(info.stats??[]).map(row=>row.join(' '))].map(normalize),body:refText(info).map(normalize)});
 }
 return [...grouped.values()];
}
export function findTableReferences(index,query,{limit=12}={}){
 const input=String(query??'').slice(0,80);
 const whole=normalize(input),words=input.trim().split(/\s+/).map(normalize).filter(Boolean);
 if(!whole)return {items:[],total:0};
 const found=[];
 for(const entry of index){
  const {names,codeKeys,fast,body}=entry;
  const all=[...names,...codeKeys,...fast,...body];
  let score=-1;
  if(names[0]===whole||codeKeys.includes(whole))score=0;
  else if(names[1]===whole||names[0].startsWith(whole))score=1;
  else if(match(names,whole))score=2;
  else if(match(fast,whole))score=3;
  else if(match(body,whole))score=4;
  else if(words.length>1&&words.every(word=>match(all,word)))score=5;
  if(score!==-1)found.push({entry,score});
 }
 found.sort((a,b)=>a.score-b.score||a.entry.title.localeCompare(b.entry.title,'ko')||a.entry.asset.localeCompare(b.entry.asset));
 return {items:found.slice(0,limit).map(({entry})=>entry),total:found.length};
}

const publicRoute=/^(?:terms|components|[A-Z]\d{2}(?:-[a-zA-Z0-9]+)?)$/;
export function findPublicReferences(rows,query,{limit=12,filter='all'}={}){
 const value=String(query??'').slice(0,80),whole=normalize(value);
 if(!whole)return {items:[],total:0};
 const words=value.trim().split(/\s+/).map(normalize).filter(Boolean);
 const found=[];
 for(const [id,title,en,category,route,aliases] of rows){
  if(!publicRoute.test(route)||filter==='faq'&&(category!=='자주 묻는 질문'&&category!=='개정사항'&&!category.startsWith('용어'))||
     filter==='cards'&&!['세력','연합지휘관','약탈자','이벤트','모듈','전술 카드','분쟁 카드','부록 카드'].includes(category))continue;
  const titleKey=normalize(title),keys=[titleKey,normalize(id),normalize(en),...(aliases??[]).map(normalize)].filter(Boolean);
  const score=keys.includes(whole)?(titleKey===whole?0:1):keys.some(k=>k.startsWith(whole))?2:
   match(keys,whole)?3:words.length>1&&words.every(word=>match(keys,word))?4:Infinity;
  if(Number.isFinite(score))found.push({id,title,en,category,route,score});
 }
 found.sort((a,b)=>a.score-b.score||a.title.localeCompare(b.title,'ko')||a.id.localeCompare(b.id));
 return {items:found.slice(0,limit),total:found.length};
}
