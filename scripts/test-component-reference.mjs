import assert from 'node:assert/strict';
import {getComponentReference,rules} from '../src/games/andromedas-edge/component-reference.mjs';
import {regionCatalog} from '../src/games/andromedas-edge/art/region-layout.mjs';
for(const r of regionCatalog){const v=getComponentReference(r.id);assert.ok(v,r.id);if(r.type==='planet'){assert.equal(v.stats[0][1],r.leaders);assert.ok(v.lines.some(x=>x.startsWith('인쇄 자원 비용:')))}if(r.type==='alliance')assert.ok(/^B06-0[5-9]$|^B06-10$/.test(v.route));if(r.type==='optional')assert.equal(v.rules.length,0)}
for(const id of ['energy','titanium','ice','nanocarbon','credit'])assert.equal(getComponentReference(id).stats[0][1],id==='energy'?10:5);
for(const id of ['observatory','factory','spaceport','city','obelisk'])assert.equal(getComponentReference('development-'+id).rules[0].ruleId,'B12-01');
for(const id of ['transport','fighter','science','cruiser'])assert.equal(getComponentReference(id).kind,'ship');
assert.equal(getComponentReference('unknown'),null);assert.equal(getComponentReference('__proto__'),null);
const development=rules['B12-01'],resources=rules['B03-08'];
assert.ok(development.details.some(x=>x.includes('제네시스 사용 시')&&x.includes('15장')),'Genesis development cards are described');
assert.ok(development.refs.some(({document,page,section})=>document==='제네시스 규칙서'&&page==='p.7'&&section==='New Development Cards'),'Genesis development card citation');
assert.ok(resources.details.some(x=>x.includes('초과 자원 및 전술 카드')&&x.includes('다음 자기 턴 종료')),'event overflow can be kept through the next own turn');
assert.ok(resources.refs.some(({document,page,section})=>document==='기본판 최종 영문 규칙서'&&page==='p.20'&&section==='Resolve Event Card'),'event overflow citation');
assert.ok(getComponentReference('planet-civilization').lines.includes('인쇄 자원 비용: 얼음 4개'));
console.log('component reference: 28 types, unknown asset handling, and rule/citation checks passed');
