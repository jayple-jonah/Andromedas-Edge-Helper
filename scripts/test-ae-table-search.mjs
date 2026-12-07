import assert from 'node:assert/strict';
import {makePhysicalTable} from '../src/games/andromedas-edge/physical-table.mjs';
import {getComponentReference,findQuickQuestion,quickQuestionExamples} from '../src/games/andromedas-edge/component-reference.mjs';
import {buildTableSearch,findTableReferences} from '../src/games/andromedas-edge/table-search.mjs';
const {world,assets}=makePhysicalTable();
const baseline=world.snapshot();
const opts={
 labelFor:p=>({transport:'수송선',fighter:'전투기',science:'과학선',cruiser:'중순양함',energy:'에너지',ice:'얼음',credit:'크레딧',titanium:'티타늄',nanocarbon:'나노카본'}[p.asset]||assets[p.asset]?.label),
 referenceFor:p=>getComponentReference(p.id==='energy-tray'?'energy':p.asset),
};
const pieces=world.displayList();
const index=buildTableSearch([...pieces,{id:'private-hand',asset:'transport',visible:false},{id:'fake-surface',asset:'transport',selectable:false}],opts);
const get=(q,limit)=>findTableReferences(index,q,limit?{limit}:undefined);
const results=get('수 송 선');
assert.equal(results.items[0].asset,'transport');
assert.ok(!results.items[0].pieceIds.includes('private-hand')&&!results.items[0].pieceIds.includes('fake-surface'));
assert.equal(get('막시무스').items[0].route,'B06-07');
assert.ok(get('Ｂ０６－０７').items.some(v=>v.asset==='base-maximus'));
assert.equal(get('에너지').items[0].asset,'energy');
assert.equal(get('에너지').items.filter(v=>v.asset==='energy').length,1);
assert.equal(get('에너지').items[0].pieceIds.length,50);
assert.equal(get('도시',1).items.length,1);
assert.ok(get('개인 보관 한도').total>1);
assert.equal(get('???').total,0);
assert.equal(get('존재하지않는검색').total,0);
assert.equal(world.undo(),false);
assert.deepEqual(world.snapshot(),baseline);
console.log(JSON.stringify({indexed:index.length,assertions:13}));

// Representative direct questions are read-only and retain a grounded rule reference.
assert.equal(quickQuestionExamples.length,12);
for(const q of quickQuestionExamples){const answer=findQuickQuestion(q.query);assert.equal(answer?.id,q.id);assert.equal(answer.ruleId,q.ruleId);assert.ok(answer.lines.length&&answer.refs.length);assert.ok(getComponentReference(answer.asset).rules.some(r=>r.ruleId===answer.ruleId))}
assert.equal(findQuickQuestion('에너지 몇 개까지')?.lines[0],'개인 보관 한도 10개');
assert.equal(findQuickQuestion('크레딧으로 에너지')?.id,'resource-credit-substitute');
assert.equal(findQuickQuestion('확장판 에너지 무제한'),null);
assert.equal(findQuickQuestion('???'),null);
assert.deepEqual(world.snapshot(),baseline);
