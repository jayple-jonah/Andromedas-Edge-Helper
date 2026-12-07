import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {counts,inspectMoonInventory} from '../src/games/andromedas-edge/art/moon-inventory-contract.mjs';
import {moonReferences} from '../src/games/andromedas-edge/art/moon-reference-catalog.mjs';
const real=JSON.parse(readFileSync(new URL('../docs/research/AE_Moon_Inventory_Evidence_20261206.json',import.meta.url)));
const realResult=inspectMoonInventory(real,moonReferences.map(f=>({...f,status:'candidate'})));
assert.equal(realResult.ready,false);
assert.equal(realResult.recordedTotal,0);
assert.equal(realResult.expectedTotal,51);
const faces=Object.keys(counts).map(color=>({id:'fixture-'+color,color,status:'verified'}));
const tokens=Object.entries(counts).flatMap(([color,n])=>Array.from({length:n},(_,i)=>({id:color+'-'+i,color,faceId:'fixture-'+color,observation:{status:'direct',source:'synthetic-only',locator:color+'-'+i},reward:{status:'verified',ruleRef:'synthetic-only',id:'fixture'}})));
const base={schema:'ae-moon-inventory-v1',edition:'base',medium:'wood',tokens};
const modify=(i,patch)=>tokens.map((t,j)=>i===j?{...t,...patch}:t);
const cases=[
 ['synthetic valid',base,faces,true],
 ['short',{...base,tokens:tokens.slice(1)},faces,false],
 ['mixed materials',{...base,medium:'both'},faces,false],
 ['wrong edition',{...base,edition:'all-in'},faces,false],
 ['duplicate id',{...base,tokens:modify(1,{id:tokens[0].id})},faces,false],
 ['duplicate source locator',{...base,tokens:modify(1,{observation:tokens[0].observation})},faces,false],
 ['wrong face color',{...base,tokens:modify(0,{faceId:'fixture-red'})},faces,false],
 ['unknown reward',{...base,tokens:modify(0,{reward:{status:'unknown'}})},faces,false],
 ['candidate faces',base,faces.map(f=>({...f,status:'candidate'})),false],
 ['wrong counts',{...base,tokens:modify(0,{color:'red',faceId:'fixture-red'})},faces,false],
 ['missing physical evidence',{...base,tokens:modify(0,{observation:null})},faces,false],
 ['duplicate catalog',base,[...faces,faces[0]],false]
];
for(const [name,manifest,catalog,expected] of cases)assert.equal(inspectMoonInventory(manifest,catalog).ready,expected,name);
console.log(JSON.stringify({syntheticCases:cases.length,realResult}));
