#!/usr/bin/env python3
"""Re-bake approved large raiders directly from vector masters at target pixel density.
Produce independent candidates and evidence; no runtime modifications.
"""
import base64
import functools
import hashlib
import http.server
import json
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/"src/games/andromedas-edge/art"
TARGETS={"mortality-sphere":1024,"galactic-kraken":896,"void-drake":768}
def rows(path):
    return json.JSONDecoder().raw_decode(path.read_text().split("Object.freeze(",1)[1].lstrip())[0]
def blob(b):
    return hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript'}
    def log_message(self,*args):pass

def main():
    out=Path(os.environ["RUNNER_TEMP"])/"pbr65-large"
    out.mkdir(parents=True,exist_ok=False)
    manifest={r["asset"]:r for r in rows(ART.parent/"pbr65-assets.mjs")}
    catalog={r["id"]:r for r in rows(ART.parent/"raider-catalog.mjs")}
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(ROOT/"src")))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f"http://127.0.0.1:{server.server_port}"
    results=[]
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("AE_CHROMIUM_EXECUTABLE") or None,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
            version=browser.version
            for key,width in TARGETS.items():
                r=catalog[key]; a=manifest[r["asset"]]
                svg=(ART/a["source"]).read_bytes()
                approved=(ART/a["file"]).read_bytes()
                assert blob(svg)==a["sourceBlob"] and blob(approved)==a["bakeBlob"]
                W,H,D=r["mm"];scale=W/r["bodyWidth"]
                spec=dict(id=key,kind="raider",W=W,H=H,D=D,w=r["view"][0]*scale,h=r["view"][1]*scale)
                page=browser.new_page()
                page.goto(base+"/games/andromedas-edge/art/"+a["file"])
                try:
                    result=page.evaluate("""async ({svg,approved,spec,width})=>{
                      const {bakeMaterialPbr}=await import('/labs/source-preserving-pbr-bake.mjs');
                      const orig=await createImageBitmap(new Blob([Uint8Array.from(atob(approved),x=>x.charCodeAt(0))],{type:'image/png'}));
                      const compare=(im,other,w,h)=>{
                        const read=x=>{const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingQuality='high';ctx.drawImage(x,0,0,w,h);return ctx.getImageData(0,0,w,h).data};
                        const a=read(im),b=read(other);let diff=0,max=0,alpha=0,alphaMax=0,common=0,union=0,inter=0,rgb=0,n=0,large=0;
                        for(let i=0;i<a.length;i+=4){const x=a[i+3],y=b[i+3];let m=0;
                         for(let j=0;j<4;j++)m=Math.max(m,Math.abs(a[i+j]-b[i+j]));
                         if(m)diff++;max=Math.max(max,m);alpha+=Math.abs(x-y);alphaMax=Math.max(alphaMax,Math.abs(x-y));
                         if(x>=128||y>=128)union++;if(x>=128&&y>=128)inter++;
                         if(x>=250&&y>=250){common++;for(let j=0;j<3;j++){const d=Math.abs(a[i+j]-b[i+j]);rgb+=d;n++;if(d>32)large++}}
                        }
                        return {changed:diff,max,alphaMae:alpha/(w*h),alphaMax,maskIoU:inter/Math.max(1,union),rgbMae:rgb/Math.max(1,n),largeRgbFraction:large/Math.max(1,n),opaqueOverlap:common};
                      };
                      const start=performance.now(),baseline=await bakeMaterialPbr(svg,spec,640);
                      const reproduction=compare(orig,baseline.output,orig.width,orig.height);
                      const hi=await bakeMaterialPbr(svg,spec,width);
                      const downsample=compare(orig,hi.output,orig.width,orig.height);
                      const elapsed=performance.now()-start;
                      const png=hi.output.toDataURL('image/png').split(',')[1];
                      orig.close();
                      return {reproduction,downsample,baselineInfo:baseline.info,info:hi.info,png,elapsed};
                    }""",dict(svg=svg.decode(),approved=base64.b64encode(approved).decode(),spec=spec,width=width))
                    data=base64.b64decode(result.pop("png"))
                    name=key+"-source-pbr65-hi-candidate.png"
                    (out/name).write_bytes(data)
                    with Image.open(out/name) as im:
                        assert im.size==(width,round(width*spec["h"]/spec["w"]))
                    result.update(id=key,asset=r["asset"],sourceBlob=a["sourceBlob"],approvedBlob=a["bakeBlob"],candidateBlob=blob(data),candidateFile=name,candidateBytes=len(data),spec=spec)
                    # A new resolution is not pixel-identical to a rescaled low-resolution
                    # bake. Require reproduction plus strong downsample similarity.
                    reproduction=result["reproduction"];down=result["downsample"]
                    result["baselinePass"]=reproduction["maskIoU"]>=.9999 and reproduction["rgbMae"]<=.5 and reproduction["alphaMae"]<=.1
                    result["similarityPass"]=down["maskIoU"]>=.995 and down["rgbMae"]<=5 and down["alphaMae"]<=1 and down["largeRgbFraction"]<=.015
                    info=result["info"]
                    result["preservationPass"]=all(info[k]==0 for k in ("alphaDiff","protectedDiff","protectedChanged","alphaChanged")) and info["sourcePaths"]==result["baselineInfo"]["sourcePaths"]
                    result["numericalCandidatePass"]=all(result[k] for k in ("baselinePass","similarityPass","preservationPass"))
                    results.append(result)
                    print(json.dumps(result,ensure_ascii=False),flush=True)
                except Exception as e:
                    results.append(dict(id=key,error=str(e)))
                    print(json.dumps(results[-1]),flush=True)
                finally:
                    page.close()
            browser.close()
        report=dict(browser=version,method="Existing approved SVG and PBR65 baker at native target width; 640px reproduction, downsample comparison; candidate only",targets=TARGETS,results=results,runtimeConnected=False,visualAcceptance=False)
        (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
        print("Candidate numerical gates:",sum(r.get("numericalCandidatePass",False) for r in results),"/",len(TARGETS),flush=True)
    finally:
        server.shutdown()

if __name__=="__main__":
    main()
