// Structural gate only: direct evidence and visual verification still require human review.
// References in moon-reference-catalog.mjs are examples, not individual tokens.
export const counts=Object.freeze({"blue":9,"brown":9,"green":9,"red":9,"yellow":9,"nebula":6});
export function inspectMoonInventory(manifest,faceCatalog){
 const issues=[],countsByColor=Object.fromEntries(Object.keys(counts).map(c=>[c,0])),ids=new Set(),locations=new Set();
 const validString=v=>typeof v==="string"&&v.trim().length>0;
 const rows=Array.isArray(manifest?.tokens)?manifest.tokens:[];
 if(manifest?.schema!=="ae-moon-inventory-v1")issues.push("schema");
 if(manifest?.edition!=="base")issues.push("edition");
 if(!["wood","cardboard"].includes(manifest?.medium))issues.push("medium");
 if(rows.length!==51)issues.push("total:"+rows.length+"/51");
 const catalog=new Map();
 for(const f of Array.isArray(faceCatalog)?faceCatalog:[]){
  if(!validString(f?.id)||!Object.hasOwn(counts,f?.color)||catalog.has(f.id)){issues.push("face-catalog");continue;}
  catalog.set(f.id,f);
 }
 for(const [i,row] of rows.entries()){
  const at="token["+i+"]:";
  if(!row||typeof row!=="object"){issues.push(at+"record");continue;}
  if(!Object.hasOwn(counts,row.color)){issues.push(at+"color");}else countsByColor[row.color]++;
  if(!validString(row.id)||ids.has(row.id))issues.push(at+"id");else ids.add(row.id);
  const f=catalog.get(row.faceId);
  if(!f||f.color!==row.color||f.status!=="verified")issues.push(at+"face-unverified");
  if(row.observation?.status!=="direct"||!validString(row.observation?.source)||!validString(row.observation?.locator)){issues.push(at+"physical-evidence");}
  else {const key=JSON.stringify([row.observation.source,row.observation.locator]);if(locations.has(key))issues.push(at+"duplicate-observation");else locations.add(key);}
  if(row.reward?.status!=="verified"||!validString(row.reward?.ruleRef)||!validString(row.reward?.id))issues.push(at+"reward-unverified");
 }
 for(const [c,n] of Object.entries(counts))if(countsByColor[c]!==n)issues.push(c+":"+countsByColor[c]+"/"+n);
 return {ready:issues.length===0,expectedTotal:51,recordedTotal:rows.length,countsByColor,issues};
}
