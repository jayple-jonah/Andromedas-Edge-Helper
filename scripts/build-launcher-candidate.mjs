import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Build only. Does not deploy or mutate Cloudflare resources.
const mode=process.argv[2];
if(!['launcher','recovery'].includes(mode))throw Error('Usage: node scripts/build-launcher-candidate.mjs launcher|recovery');
const files={};
const paths=[['/launcher-preview.html','src/launcher-preview.html','text/html; charset=utf-8'],['/launcher/core.js','src/launcher/core.js','application/javascript; charset=utf-8'],['/launcher/styles.css','src/launcher/styles.css','text/css; charset=utf-8'],['/launcher/game-ae.js','src/launcher/game-ae.js','application/javascript; charset=utf-8'],['/manifest.webmanifest','src/manifest.webmanifest','application/manifest+json; charset=utf-8'],['/sw.js','src/launcher/production-candidate-sw.js','application/javascript; charset=utf-8']];
for(const [url,path,type] of mode==='launcher'?paths:[['/sw.js','src/launcher/recovery-sw.js','application/javascript; charset=utf-8']])files[url]=[await readFile(path,'utf8'),type];
const router=await readFile('src/launcher/candidate-router.js','utf8');
const source='const MODE='+JSON.stringify(mode)+';const FILES='+JSON.stringify(files)+';\n'+router;
await mkdir('dist/launcher-candidate',{recursive:true});
await writeFile('dist/launcher-candidate/'+mode+'.js',source);
console.log(mode+' candidate SHA256: '+createHash('sha256').update(source).digest('hex'));
console.log('No deployment performed. Bind AE_SOURCE to the verified current source on an isolated candidate origin.');
