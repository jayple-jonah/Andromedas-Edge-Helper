from pathlib import Path
from PIL import Image
import numpy as np, base64, json, hashlib, re, argparse, os
from lxml import etree
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument("--asset-dir",type=Path,default=Path(__file__).parent);args=parser.parse_args();p=args.asset_dir
svg=p/'planet-commerce-v2.svg'
s=svg.read_text();old=(p/'planet-commerce-v1-print-source.txt').read_text() if (p/'planet-commerce-v1-print-source.txt').exists() else (p/'print-source.txt').read_text();marker='        <path d="M119 54 129 44H231L241 54V71L231 77H129L119 71Z"'
root=etree.parse(str(svg));ids=root.xpath('//@id');refs=re.findall(r'url\(#([^)]*)\)',s)
assert s[s.index(marker):]==old[old.index(marker):]
assert len(ids)==len(set(ids)) and all(x in ids for x in refs)
assert not root.xpath('//*[local-name()="image" or local-name()="script"]')
results={}
for k in ['base','detail']:
    a=Image.open(p/f'planet-commerce-v2-{k}.png').convert('RGBA');b=Image.open(p/f'planet-commerce-v2-{k}.webp').convert('RGBA');ar=np.array(a);br=np.array(b)
    assert np.array_equal(ar[:,:,3],br[:,:,3]) and np.array_equal(ar[ar[:,:,3]>0],br[ar[:,:,3]>0])
    results[k]={'size':a.size,'png':(p/f'planet-commerce-v2-{k}.png').stat().st_size,'webp':(p/f'planet-commerce-v2-{k}.webp').stat().st_size,'visibleRGBAEqual':True,'alphaEqual':True,'decodedBytes':a.width*a.height*4}
    results[k]['fileReductionPercent']=round(100*(1-results[k]['webp']/results[k]['png']),2)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page()
 for k in ['base','detail']:
    w,h=results[k]['size'];raw=(p/f'planet-commerce-v2-{k}.webp').read_bytes()
    args={'w':w,'h':h,'svg':s,'webp':base64.b64encode(raw).decode()}
    times=page.evaluate('''async ({w,h,svg,webp})=>{let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;let ctx=canvas.getContext('2d',{willReadFrequently:true});let bin=Uint8Array.from(atob(webp),x=>x.charCodeAt(0));let records={svg:[],webp:[]};for(let n=0;n<7;n++){for(const kind of n%2?['webp','svg']:['svg','webp']){let blob=kind==='svg'?new Blob([svg],{type:'image/svg+xml'}):new Blob([bin],{type:'image/webp'});let url=URL.createObjectURL(blob);let t=performance.now();let im=new Image();im.src=url;await im.decode();ctx.clearRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);ctx.getImageData(0,0,w,h);let dt=performance.now()-t;URL.revokeObjectURL(url);if(n)records[kind].push(dt)}}return records}''',args)
    results[k]['benchmarkLocalChromium']={kind:{'medianMs':round(float(np.median(arr)),2),'samplesMs':[round(x,2) for x in arr]} for kind,arr in times.items()}
 b.close()
results['checks']={'xmlParse':True,'protectedPrintExact':True,'localReferences':True,'noExternalImageOrScript':True,'viewBox':'0 0 360 280','scope':'isolated local Chromium decode + canvas draw/readback; not full app FPS or device'}
(p/'bake-checks.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,indent=2))
