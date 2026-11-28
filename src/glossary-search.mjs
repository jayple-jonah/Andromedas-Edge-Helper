// AE glossary foundation — pure engine; no DOM or live app wiring yet.
// Existing records must be mapped and semantically reviewed before production use.
export function normalizeTerm(value) {
  return String(value??'').normalize('NFKC').toLowerCase().trim()
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/gu,'-')
    .replace(/(?<=\p{L})-(?=\p{L})/gu,'')
    .replace(/\s+/gu,'');
}

export function createGlossaryIndex(records) {
  if(!Array.isArray(records))throw new TypeError('records must be an array');
  const byId=new Map(),exact=new Map(),entries=[];
  for(const item of records){
    if(!item.id||!normalizeTerm(item.name)||byId.has(item.id))throw new Error('Invalid or duplicate term ID: '+item.id);
    const row={...item,aliases:[...new Set((item.aliases||[]).filter(Boolean))],relatedIds:[...new Set(item.relatedIds||[])]};
    const keys=new Map();
    for(const [field,score,reason] of [[row.name,100,'대표명'],[row.en,95,'영문명'],...row.aliases.map(x=>[x,90,'유사어'])]){
      const k=normalizeTerm(field);if(!k)continue;
      if(!keys.has(k)||keys.get(k).score<score)keys.set(k,{score,reason,matched:field});
    }
    const entry={row,keys,title:normalizeTerm(row.name),english:normalizeTerm(row.en)};
    entries.push(entry);byId.set(row.id,entry);
    for(const [k,match] of keys){if(!exact.has(k))exact.set(k,[]);exact.get(k).push({entry,...match});}
  }
  const sort=(a,b)=>b.score-a.score||a.record.name.localeCompare(b.record.name,'ko')||a.record.id.localeCompare(b.record.id);
  const result=(entry,score,reason,matched)=>({record:entry.row,score,reason,matched});
  function search(raw,{category,limit=40,relatedLimit=6}={}){
    const q=normalizeTerm(raw);if(!q||!/[ \p{L}\p{N}]/u.test(q))return {hits:[],related:[],total:0,exactCount:0};
    const visible=e=>!category||e.row.category===category;
    const found=new Map();
    for(const x of exact.get(q)||[])if(visible(x.entry))found.set(x.entry.row.id,result(x.entry,x.score,x.reason,x.matched));
    const exactHits=[...found.values()].sort(sort);
    const partialAllowed=/\p{Script=Hangul}/u.test(q)?Array.from(q).length>=2:Array.from(q).length>=3;
    if(partialAllowed)for(const entry of entries){
      if(!visible(entry)||found.has(entry.row.id))continue;
      const match=[['대표명',entry.row.name,entry.title],['영문명',entry.row.en,entry.english]].map(([reason,label,key])=>({reason,label,score:key.startsWith(q)?80:key.includes(q)?65:0})).sort((a,b)=>b.score-a.score)[0];
      if(match.score)found.set(entry.row.id,result(entry,match.score,match.reason+' 부분 일치',match.label));
    }
    const hits=[...found.values()].sort(sort);
    const related=new Map();
    for(const hit of exactHits)for(const id of hit.record.relatedIds){
      const entry=byId.get(id);if(!entry||!visible(entry)||found.has(id)||related.has(id))continue;
      related.set(id,result(entry,40,'명시적 관련 용어',hit.record.name));
    }
    return {hits:hits.slice(0,Math.max(limit,exactHits.length)),related:[...related.values()].slice(0,relatedLimit),total:hits.length,exactCount:exactHits.length};
  }
  function searchBody(raw,{limit=50,category}={}){
    const q=normalizeTerm(raw);if(!q||Array.from(q).length<2)return {hits:[],total:0};
    const hits=[];
    for(const {row} of entries){
      if(category&&row.category!==category)continue;
      const passages=(row.passages||[]).filter(x=>typeof x.text==='string'&&normalizeTerm(x.text).includes(q));
      if(passages.length)hits.push({record:row,passages:passages.slice(0,3),count:passages.length});
    }
    return {hits:hits.slice(0,limit),total:hits.length};
  }
  const collisions=[...exact].filter(([,rows])=>rows.length>1).map(([key,rows])=>({key,ids:rows.map(x=>x.entry.row.id)}));
  return {search,searchBody,collisions,get:id=>byId.get(id)?.row,list:()=>entries.map(e=>e.row).sort((a,b)=>a.name.localeCompare(b.name,'ko')||a.id.localeCompare(b.id))};
}
