import assert from 'node:assert/strict';
import {sourceRows as base} from '../src/games/andromedas-edge/source-reference-base.mjs';
import {sourceRows as appendix} from '../src/games/andromedas-edge/source-reference-appendix.mjs';
import {sourceRows as icons} from '../src/games/andromedas-edge/source-reference-icons.mjs';
import * as extra from '../src/games/andromedas-edge/source-reference-extra.mjs';
import {getPublicSource,sourceProfile,getPublicFigures,sourceReferenceMeta} from '../src/games/andromedas-edge/source-reference-loader.mjs';
import {publicReferenceRows} from '../src/games/andromedas-edge/public-reference-index.mjs';
import {findPublicReferences} from '../src/games/andromedas-edge/table-search.mjs';
const rows=[...base,...appendix,...icons];

 assert.equal(rows.length,433);assert.equal(new Set(rows.map(r=>r.id)).size,433);assert.equal(rows.filter(r=>r.card).length,209);assert.equal(rows.filter(r=>r.category==='아이콘').length,52);
 assert.equal(publicReferenceRows.length,642);assert.equal(new Set(publicReferenceRows.map(r=>r[0])).size,642);
 const ids=new Set(rows.map(r=>r.id));
 for(const r of rows){
  assert.ok(r.title&&r.refs.length&&r.variants.length,r.id);assert.ok(r.related.every(id=>ids.has(id)),r.id);
  const entry=await getPublicSource(r.id);assert.equal(entry?.row.id,r.id);
  const item=findPublicReferences(publicReferenceRows,r.id,{limit:30});assert.ok(item.items.some(x=>x.id===r.id),r.id);
  for(const p of sourceReferenceMeta.profiles){const v=sourceProfile(r,p.id);assert.ok(v&&typeof v.core==='string'&&v.details.every(s=>typeof s==='string')&&typeof v.applicable==='boolean',r.id+' '+p.id)}
  if(r.card)assert.ok(findPublicReferences(publicReferenceRows,r.id,{filter:'cards'}).items.some(x=>x.id===r.id),r.id);
 }
 for(const r of publicReferenceRows){assert.ok(ids.has(r[4])||r[4]==='components'||r[4]==='terms',r[0]);assert.ok(findPublicReferences(publicReferenceRows,r[0],{limit:30}).items.some(x=>x.id===r[0]),r[0])}
 for(const c of extra.componentRows)assert.equal((await getPublicSource('component-'+c.id))?.row.id,c.id);
 for(const t of extra.glossaryRows)assert.equal((await getPublicSource(t.id))?.row.id,t.id);
 for(const f of extra.figureRows)assert.ok((await getPublicFigures(f.rule)).some(x=>x.key===f.key),f.key);
 assert.equal(await getPublicSource('private-hand'),null);assert.equal(await getPublicSource('deck-secret-1'),null);
 assert.equal(findPublicReferences(publicReferenceRows,'private-hand').total,0);
 assert.equal(findPublicReferences(publicReferenceRows,'B17-02',{filter:'cards'}).total,0);
 assert.ok(findPublicReferences(publicReferenceRows,'조준 컴퓨터',{filter:'cards'}).items.some(x=>x.category==='전술 카드'));
 assert.ok(findPublicReferences(publicReferenceRows,'I01-06').items.some(x=>x.category==='아이콘'));
 assert.ok(findPublicReferences(publicReferenceRows,'G01-02').items.some(x=>x.category==='제네시스'));

console.log('E12 pinned public source, profile and search checks');
