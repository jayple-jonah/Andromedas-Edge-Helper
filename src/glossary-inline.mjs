// Pure text-span matcher; only curated Korean terms, no HTML mutation.
export function findInlineTerms(text,records) {
  const terms=records.flatMap(r=>[r.name,...r.aliases].filter(t=>/^[가-힣 ]+$/.test(t)).map(word=>({word,id:r.id}))).sort((a,b)=>b.word.length-a.word.length);
  const result=[],seen=new Set();
  const suffix=/^(?:에서부터|으로부터|에서는|에게는|에서|에게|까지|부터|으로|처럼|보다|에는|과는|와는|이라면|이라|이며|이다|입니다|이고|인|이|가|은|는|을|를|과|와|의|도|만|에|로|할|하는|하여|하고|하면|합니다|한다|된|되는|됩니다)(?:$|[^가-힣])/u;
  for(let i=0;i<text.length;){
    if(i>0&&/[\p{L}\p{N}]/u.test(text[i-1])){i++;continue;}
    const match=terms.find(t=>{if(!text.startsWith(t.word,i))return false;const tail=text.slice(i+t.word.length);return !tail||!/[가-힣]/u.test(tail[0])||suffix.test(tail);});
    if(!match){i++;continue;}
    const end=i+match.word.length;
    if(!seen.has(match.id)){result.push({start:i,end,id:match.id});seen.add(match.id);}
    i=end;
  }
  return result;
}
