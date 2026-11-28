import {readFileSync} from 'node:fs';
import {findInlineTerms} from '../src/glossary-inline.mjs';
function verifyInline(records,match){
 const t=(txt)=>match(txt,records).map(x=>x.id);
 const cases=[
 ["발사 구역에 있는 함선은 첫 발사에서 점유 지역을 피합니다.",["term-launch-bay","term-first-launch","term-occupied"]],
 ["활성 지역은 활성 지역으로 유지됩니다.",["term-active-region"]],
 ["후속 발사는 사거리와 항해 조건을 확인합니다.",["term-subsequent-launch","term-range","term-voyage"]],
 ["동맹 기지에서 위성 토큰과 위성을 비교합니다.",["term-alliance-base","term-moon"]],
 ["초과 발사대와 지역명은 다른 단어입니다.",[]],
 ["위성 획득 후 위성 토큰을 장착합니다.",["term-claim-moon","term-moon"]],
 ["발사 구역과 발사 구역에서 발사합니다.",["term-launch-bay","term-launch"]],
 ["지역이름과 공격력은 별개의 단어입니다.",[]]
 ];
 const checks=cases.map(([txt,expected])=>({txt,expected,actual:t(txt)}));for(const c of checks)if(JSON.stringify(c.expected)!==JSON.stringify(c.actual))throw Error(JSON.stringify(c));return checks.length;
}
const data=JSON.parse(readFileSync(new URL('../src/glossary-pilot-data.json',import.meta.url),'utf8'));
console.log('Passed',verifyInline(data,findInlineTerms));
