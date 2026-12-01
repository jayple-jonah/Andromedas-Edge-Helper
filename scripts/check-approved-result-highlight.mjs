// Approved reference 1.5.14 (35a91e91b95f492a5529116eb8f818a49cde8113). Do not rebaseline unless the user explicitly requests a change to result highlights.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const snapshots=[
  {
    "path": "src/launcher/ae-progress.css",
    "start": "/* v1.5.10 — continuous light band.",
    "end": "/* v1.5.12:",
    "expected": "/* v1.5.10 — continuous light band. No word boxes, no solid white panel. */\n.ae-full-recall .ae-result-reserve,.ae-full-recall .ae-result-typed{white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal}\n.ae-full-recall .ae-result-ink{\n display:inline;color:#152629;border-radius:4px;padding-block:1.5px;padding-inline:3px;margin-inline:-3px;\n background-image:linear-gradient(180deg,rgba(189,225,217,0) 0%,rgba(196,229,222,.82) 12%,#e5f1ed 30%,#d9ebe5 72%,rgba(182,222,212,.8) 88%,rgba(175,220,207,0) 100%),radial-gradient(ellipse at right center,#e5f1ed 0%,rgba(217,235,229,.97) 55%,rgba(189,225,217,.4) 80%,transparent 100%),radial-gradient(ellipse at left center,#e5f1ed 0%,rgba(217,235,229,.97) 55%,rgba(189,225,217,.4) 80%,transparent 100%);\n background-size:calc(100% - 4px) 100%,3px 100%,3px 100%;background-position:center,left center,right center;background-repeat:no-repeat;\n box-decoration-break:clone;-webkit-box-decoration-break:clone;\n box-shadow:0 0 calc(2px + 3px * var(--ae-result-glow,0)) .6px rgba(175,230,216,calc(.12 + .15 * var(--ae-result-glow,0)));\n}\n.ae-full-recall .ae-result-ink:empty{background:none;box-shadow:none;padding-inline:0;margin-inline:0}\n.ae-full-recall .ae-result-unread{display:inline;visibility:hidden}\n@media(prefers-reduced-motion:reduce){.ae-full-recall .ae-result-ink{box-shadow:none}}"
  },
  {
    "path": "src/launcher/ae-return-film.js",
    "start": "function prepareResultText(",
    "end": "function drawCueCopy(",
    "expected": "function prepareResultText(node,copy){\n const ink=el('span','ae-result-ink'),reserve=el('span','ae-result-unread',copy);\n node.append(ink,reserve);node.__resultChars=Array.from(copy);node.__resultInk=ink;node.__resultUnread=reserve;node.__resultCount=-1;\n}\nfunction paintResultText(node,count,glow){\n if(node.__resultCount!==count){node.__resultCount=count;const chars=node.__resultChars,shown=chars.slice(0,count).join(''),rest=chars.slice(count).join('');if(node.__resultInk.textContent!==shown)node.__resultInk.textContent=shown;if(node.__resultUnread.textContent!==rest)node.__resultUnread.textContent=rest;node.dataset.revealed=String(count);}\n const value=glow.toFixed(3);if(node.dataset.glow!==value){node.dataset.glow=value;node.style.setProperty('--ae-result-glow',value);}\n}"
  },
  {
    "path": "src/launcher/ae-progress.js",
    "start": "function prepareResultText(",
    "end": "function createFilm(",
    "expected": "function prepareResultText(node,copy){\n const ink=el('span','ae-result-ink'),reserve=el('span','ae-result-unread',copy);\n node.append(ink,reserve);node.__resultChars=Array.from(copy);node.__resultInk=ink;node.__resultUnread=reserve;node.__resultCount=-1;\n}\nfunction paintResultText(node,count,glow){\n if(node.__resultCount!==count){node.__resultCount=count;const chars=node.__resultChars,shown=chars.slice(0,count).join(''),rest=chars.slice(count).join('');if(node.__resultInk.textContent!==shown)node.__resultInk.textContent=shown;if(node.__resultUnread.textContent!==rest)node.__resultUnread.textContent=rest;node.dataset.revealed=String(count);}\n const value=glow.toFixed(3);if(node.dataset.glow!==value){node.dataset.glow=value;node.style.setProperty('--ae-result-glow',value);}\n}"
  },
  {
    "path": "src/launcher/ae-progress.css",
    "start": "/* v1.5.21: user-approved white text / black interior / feathered luminous edge.",
    "end": "@media(prefers-reduced-motion:reduce){\n .ae-full-recall .ae-cue-context[data-result-light]",
    "expected": "/* v1.5.21: user-approved white text / black interior / feathered luminous edge.\n   Only the border and its glow follow the reading clock. No text color/opacity change.\n   Preserve the existing inline geometry, whitespace, and cloned line fragments. */\n.ae-full-recall .ae-cue-context[data-result-light] .ae-result-ink:not(:empty){\n color:#fff;\n background:#07090a;\n border-radius:4px;\n box-shadow:\n  0 0 0 .65px rgba(195,235,224,calc(.72 * var(--ae-result-light,1))),\n  0 0 2px 1px rgba(181,231,217,calc(.30 * var(--ae-result-light,1))),\n  0 0 calc(3px + 2px * var(--ae-result-glow,0)) 1.2px rgba(166,222,209,calc((.17 + .10 * var(--ae-result-glow,0)) * var(--ae-result-light,1))),\n  inset 0 0 1.5px .25px rgba(189,230,220,calc(.20 * var(--ae-result-light,1)));\n}\n.ae-full-recall .ae-cue-context[data-result-light=\"0.000\"] .ae-result-ink:not(:empty){box-shadow:none}"
  }
];
function extract(s,r){const a=s.indexOf(r.start),b=s.indexOf(r.end,a+1);if(a<0||b<0)throw Error('Protected block missing: '+r.path);return s.slice(a,b).trim()}
let failed=false;
for(const r of snapshots){try{const actual=extract(readFileSync(resolve(root,r.path),'utf8'),r);if(actual!==r.expected)throw Error('Approved highlight changed');console.log('PASS '+r.path)}catch(e){failed=true;console.error('FAIL '+r.path+': '+e.message)}}
if(failed)process.exitCode=1;
