import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const art=resolve(process.cwd(),"src/games/andromedas-edge/art");
const paths={
  "module-commerce-back-v1.svg": ["progress-commerce"],
  "ceti-alpha-corrupted-v1.svg": ["repair"],
  "sia-corrupted-v1.svg": ["repair"],
  "reward-token-faces.svg": ["progress-industry", "progress-civilization"],
  "solo-welcome-fleet-event-front-v1.svg": ["progress-commerce", "progress-civilization", "progress-industry", "progress-science"],
  "event-call-obelisk-front-v1.svg": ["progress-commerce", "progress-civilization", "progress-industry", "progress-science"],
  "nethervoid-v1.svg": ["progress-commerce", "progress-civilization", "progress-industry", "progress-science"],
  "main-board.svg": ["progress-commerce", "progress-civilization", "progress-industry", "progress-science"],
  "unity-observatory-development-front-v1.svg": ["progress-science"],
  "zodian-faction-front-v1.svg": ["progress-industry"],
  "genesis-martian-faction-candidate-v1.svg": ["progress-science", "progress-commerce"],
  "maximus-v3.svg": ["progress-industry", "progress-science"],
  "scrapyard-board.svg": ["repair"],
  "station-blue-first-pass.svg": ["repair"],
  "station-yellow-first-pass.svg": ["repair"],
  "station-white-first-pass.svg": ["repair"],
  "station-purple.svg": ["repair"],
  "station-green-first-pass.svg": ["repair"],
  "unity-station-mat-v1.svg": ["progress-commerce","progress-civilization","progress-industry","progress-science"],
  "unity-captain-sky-front-v1.svg": [
    "repair",
    "module-square-frame",
    "progress-commerce",
    "progress-civilization",
    "progress-industry",
    "progress-science"
  ],
  "shrine-commerce-unrestored-v1.svg": [
    "progress-commerce"
  ],
  "shrine-civilization-unrestored-v1.svg": [
    "progress-civilization"
  ],
  "shrine-industry-unrestored-v1.svg": [
    "progress-industry"
  ],
  "shrine-science-unrestored-v1.svg": [
    "progress-science"
  ],
  "base-innovation-v2.svg": [
    "repair"
  ],
  "moon-masters-candidate.svg": [
    "repair"
  ]
};
function group(s,marker){const i=s.indexOf(marker);if(i<0)throw Error("missing "+marker);const a=s.lastIndexOf("<g",i);if(a<0)throw Error("missing group "+marker);let depth=0;for(const m of s.slice(a).matchAll(/<g(?=[\s>])[^>]*>|<\/g\s*>/g)){if(m[0].startsWith("</"))depth--;else if(!m[0].endsWith("/>"))depth++;if(depth===0)return s.slice(a,a+m.index+m[0].length)}throw Error("unclosed group "+marker)}
function check(master,files,paths){
 const approvedCommerce='<g id="ae-rule-progress-commerce" fill="#33342c"><path id="ae-commerce-arrow" d="M-30-8L-24 21 15-24 9-31-19 0Z"/><use href="#ae-commerce-arrow" transform="rotate(180)"/></g>';
 if(group(master,'id="ae-rule-progress-commerce"')!==approvedCommerce)throw Error("approved V5 commerce geometry changed");
 const out=["rule-symbol-masters.svg : approved V5 commerce"];for(const [file,keys] of Object.entries(paths)){const src=files[file];for(const k of keys){const id=k==="module-square-frame"?"ae-module-square-frame":`ae-rule-${k}`;const marker=`id="${id}"`;if(src.split(marker).length!==2||group(src,marker)!==group(master,marker))throw Error(file+" shared geometry differs: "+k);if(!src.includes(`href="#${id}"`))throw Error(file+" unused master: "+k);out.push(file+" : "+k)}}
 const pathsOnly=s=>Array.from(s.matchAll(/<path\b[^>]*\bd="([^"]+)"/g),x=>x[1]);
 const expected=pathsOnly(group(master,'id="ae-rule-repair"'));
 for(const [f,marker] of [["ancient-moon-repair-v1.svg",'id="repair"'],["base-shipyard-v1.svg",'data-trace="repair-symbol"']]){if(JSON.stringify(pathsOnly(group(files[f],marker)))!==JSON.stringify(expected))throw Error(f+" repair source differs");out.push(f+" : repair source")}
 return out;
}
const files=Object.fromEntries([...Object.keys(paths),"ancient-moon-repair-v1.svg","base-shipyard-v1.svg"].map(f=>[f,readFileSync(resolve(art,f),"utf8")]));
const result=check(readFileSync(resolve(art,"rule-symbol-masters.svg"),"utf8"),files,paths);
for(const line of result)console.log("PASS",line);
console.log(`Verified ${result.length} shared glyph/source checks. Visual and board checks are separate.`);
