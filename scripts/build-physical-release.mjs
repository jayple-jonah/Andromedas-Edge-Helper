import {createHash} from 'node:crypto';
import {copyFile, mkdir, readFile} from 'node:fs/promises';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Run with the shared-engine checkout pinned in the migration record.
const [engineCheckout, output] = process.argv.slice(2);
if (!engineCheckout || !output) {
 throw new Error('Usage: node scripts/build-physical-release.mjs <shared-engine-checkout> <new-output-directory>');
}
const root = fileURLToPath(new URL('../', import.meta.url));
const readJSON = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const {sharedEngine} = await readJSON('docs/research/AE_Physical_Repository_Migration_20261208.json');
const pinned = new Map(sharedEngine.files.map(file => [file.path, file.blob]));
const paths = await readJSON('scripts/ae-physical-release-paths.json');
const inputs = [];
for (const path of paths) {
 if (!/^\/(?:engine\/|games\/andromedas-edge\/|icon-192-v3\.png$)/.test(path) || path.includes('..')) {
  throw new Error('Unexpected asset path: ' + path);
 }
 const key = 'src' + path;
 const expected = pinned.get(key);
 const input = resolve(expected ? engineCheckout : root, key);
 const bytes = await readFile(input);
 if (expected) {
  const actual = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  if (actual !== expected) throw new Error('Unexpected shared-engine revision for ' + path);
 }
 inputs.push([input, resolve(output, '.' + path)]);
}
await mkdir(output);
for (const [input, target] of inputs) {
 await mkdir(dirname(target), {recursive:true});
 await copyFile(input, target);
}
await copyFile(resolve(root, 'src/main-app-physical-entry-worker.mjs'), resolve(output, '_worker.js'));
console.log('Packaged ' + paths.length + ' assets and the entry Worker');
