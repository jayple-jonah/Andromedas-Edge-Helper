import assert from 'node:assert/strict';
import {getShipReference,shipRule} from '../src/games/andromedas-edge/ship-reference.mjs';
for(const [id,range,weapons,ability] of [['transport',1,1,'개척'],['fighter',2,2,'공격'],['science',2,2,'항해'],['cruiser',1,3,'도약 및 방패']]){const v=getShipReference(id);assert.equal(v.range,range);assert.equal(v.weapons,weapons);assert.equal(v.ability,ability);assert.equal(v.rule.ruleId,'B10-01')}
assert.equal(getShipReference('energy'),null);assert.equal(getShipReference('__proto__'),null);
assert.equal(shipRule.details.length,7);assert.equal(shipRule.refs.length,3);
assert.ok(shipRule.details.some(x=>x.includes('도약이 항해나 다른 진입 제한까지 없애지는 않습니다.')));
assert.ok(shipRule.details.some(x=>x.includes('영구 개발 배정된 수송선은 다시 건조할 수 없습니다.')));
console.log('ship-reference: four base ships, provenance and two key exceptions passed');
