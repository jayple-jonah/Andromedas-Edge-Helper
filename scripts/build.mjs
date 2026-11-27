import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const sha = s => createHash('sha256').update(s).digest('hex');
const [assetSource] = process.argv.slice(2);
if (!assetSource) throw Error('Usage: node scripts/build.mjs /path/to/authorized-worker-backup.js');
const backup = await readFile(assetSource, 'utf8');
const start = backup.indexOf(';const symbols=');
const end = backup.lastIndexOf('export default');
if (start < 0 || end <= start) throw Error('Invalid authorized worker backup');
const assets = backup.slice(start,end);
const registry = JSON.parse(await readFile('assets/manifest.json','utf8'));
const maps = {};
for (const m of assets.matchAll(/;const (symbols|components|appIcons)=(\{[^;]*\})(?=;)/g)) maps[m[1]]=JSON.parse(m[2]);
for (const a of registry.assets) {
  const b64=maps[a.group]?.[a.key];
  if (!b64) throw Error('Missing asset '+a.path);
  const b=Buffer.from(b64,'base64');
  if (b.length!==a.bytes || sha(b)!==a.sha256) throw Error('Asset mismatch '+a.path);
}
const html=await readFile('src/index.html','utf8');
const manifest=JSON.stringify(JSON.parse(await readFile('src/manifest.webmanifest','utf8')));
const sw=await readFile('src/sw.js','utf8');
const router=await readFile('src/worker-router.js','utf8');
const source='const html='+JSON.stringify(html)+';const manifest='+manifest+';const sw='+JSON.stringify(sw)+assets+router;
await mkdir('dist',{recursive:true});
await writeFile('dist/_worker.js',source);
console.log('Worker SHA-256:',sha(source));
console.log('Reference v0.8.1:',registry.sourceSha256);
