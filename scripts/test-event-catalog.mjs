import assert from 'node:assert/strict';
import {eventCatalog,eventDecks,eventById,findEventReferences} from '../src/games/andromedas-edge/event-catalog.mjs';
assert.equal(eventCatalog.length,30);assert.equal(new Set(eventCatalog.map(r=>r.catalogId)).size,30);
assert.deepEqual(eventDecks.map(d=>d.count),[10,10,10]);
assert.deepEqual(eventDecks.filter(d=>d.physical).map(d=>d.id),['dawn']);
for(const n of [17,18,19,20,21])assert.equal(eventById('A04-'+n).deck,'twilight');
assert.equal(eventById('A04-16').deck,'shadows');
for(const r of eventCatalog){assert.ok(r.lines.length&&r.page>=14&&r.page<=17);assert.equal(Object.hasOwn(r,'instanceId'),false);assert.ok(findEventReferences(r.title).includes(r));}
assert.equal(findEventReferences('우주의 황혼').length,10);
assert.equal(findEventReferences('','shadows').length,10);
assert.equal(findEventReferences('unknown').length,0);
console.log('Event appendix directory: 30 public references; corrected p16 column classification');
