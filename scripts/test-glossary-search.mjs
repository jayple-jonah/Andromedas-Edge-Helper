import {normalizeTerm,createGlossaryIndex} from '../src/glossary-search.mjs';
function verifyFoundation(normalizeTerm,createGlossaryIndex){
  const checks=[];const check=(name,condition)=>{if(!condition)throw Error(name);checks.push(name);};
  const index=createGlossaryIndex([
    {id:'progress',name:'진보트랙',en:'Progress Track',aliases:['발전 트랙'],category:'규칙',relatedIds:['points']},
    {id:'return',name:'회수',en:'Return to Station',aliases:['귀환'],category:'규칙'},
    {id:'shield',name:'방패',en:'Shields',aliases:['보호막'],category:'규칙'},
    {id:'range',name:'사거리',en:'Range',aliases:['이동 거리'],category:'규칙'},
    {id:'range-plus',name:'사거리 +1',en:'Range +1',category:'아이콘'},
    {id:'range-minus',name:'사거리 -1',en:'Range -1',category:'테스트'},
    {id:'exo',name:'엑소테크',en:'Exotech',category:'제네시스',active:false},
    {id:'shrine',name:'신전',en:'Shrine',category:'제네시스',active:false},
    {id:'module',name:'모듈',en:'Module',category:'규칙'},
    {id:'unrelated',name:'개인 준비',en:'Player Setup',category:'규칙',passages:[{text:'모듈을 공급처에 둡니다.',route:'personal'}]},
    {id:'points',name:'승점',en:'VP',category:'규칙'}
  ]);
  for(const [q,id] of [['진보 트랙','progress'],['발전트랙','progress'],['PROGRESS-TRACK','progress'],['귀환','return'],['보호막','shield'],['이동 거리','range'],['엑소테크','exo'],['EXOTECH','exo'],['신전','shrine'],['사거리 +1','range-plus'],['사거리 -1','range-minus'],['VP','points'],['모듈','module']])check('exact: '+q,index.search(q).hits[0]?.record.id===id&&index.search(q).exactCount>=1);
  check('body-only excluded from auto suggestions',!index.search('모듈').hits.some(x=>x.record.id==='unrelated'));
  check('body separately found',index.searchBody('모듈').hits[0]?.record.id==='unrelated');
  check('short fragment suppressed',index.search('모').total===0&&index.search('m').total===0);
  check('no result for unknown',index.search('사과주스').total===0);
  check('empty query',index.search('  ').total===0);
  check('signed values separate',normalizeTerm('사거리 +1')!==normalizeTerm('사거리 -1'));
  check('explicit related separate',index.search('진보트랙').related[0]?.record.id==='points');
  check('category filter',index.search('신전',{category:'규칙'}).total===0);
  check('unique results',new Set(index.search('사거리').hits.map(x=>x.record.id)).size===index.search('사거리').hits.length);
  const ambiguous=createGlossaryIndex([{id:'a',name:'방패'},{id:'b',name:'보호막',aliases:['방패']}]);
  check('ambiguity retained',ambiguous.search('방패').exactCount===2&&ambiguous.collisions.length===1);
  let duplicate=false;try{createGlossaryIndex([{id:'a',name:'하나'},{id:'a',name:'둘'}]);}catch{duplicate=true;}
  check('duplicate id rejected',duplicate);
  return checks;
}
const checks=verifyFoundation(normalizeTerm,createGlossaryIndex);console.log(JSON.stringify({passed:checks.length,checks},null,2));
