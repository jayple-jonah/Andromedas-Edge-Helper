import {readFileSync} from "node:fs";
import {resolve} from "node:path";
const art=resolve(process.cwd(),"src/games/andromedas-edge/art");
const paths={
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
 const out=[];for(const [file,keys] of Object.entries(paths)){const src=files[file];for(const k of keys){const id=k==="module-square-frame"?"ae-module-square-frame":`ae-rule-${k}`;const marker=`id="${id}"`;if(src.split(marker).length!==2||group(src,marker)!==group(master,marker))throw Error(file+" shared geometry differs: "+k);if(!src.includes(`href="#${id}"`))throw Error(file+" unused master: "+k);out.push(file+" : "+k)}}
 const pathsOnly=s=>Array.from(s.matchAll(/<path\b[^>]*\bd="([^"]+)"/g),x=>x[1]);
 const expected=pathsOnly(group(master,'id="ae-rule-repair"'));
 for(const [f,marker] of [["ancient-moon-repair-v1.svg",'id="repair"'],["base-shipyard-v1.svg",'data-trace="repair-symbol"']]){if(JSON.stringify(pathsOnly(group(files[f],marker)))!==JSON.stringify(expected))throw Error(f+" repair source differs");out.push(f+" : repair source")}
 return out;
}
const files=Object.fromEntries([...Object.keys(paths),"ancient-moon-repair-v1.svg","base-shipyard-v1.svg"].map(f=>[f,readFileSync(resolve(art,f),"utf8")]));
const result=check(readFileSync(resolve(art,"rule-symbol-masters.svg"),"utf8"),files,paths);
for(const line of result)console.log("PASS",line);
console.log(`Verified ${result.length} shared glyph/source checks. Visual and board checks are separate.`);
