"""Render the candidate SVG with Chromium and verify exact RGBA WebP round trips.
Run from AE repo root: python scripts/bake-ae-vortex-brilliance-v2.py
The output is a candidate, not an automatic runtime mapping or deployment.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, hashlib, json, os
ap=argparse.ArgumentParser()
ap.add_argument("--asset-dir",type=Path,default=Path("src/games/andromedas-edge/art"))
ap.add_argument("--out-dir",type=Path,default=Path("vortex-brilliance-v2-evidence"))
ap.add_argument("--chromium",default=os.environ.get("CHROMIUM_PATH"))
a=ap.parse_args()
a.out_dir.mkdir(parents=True,exist_ok=True)
srcpath=a.asset_dir/"vortex-brilliance-v2.svg"
data=srcpath.read_bytes()
# Git blob header includes one literal NUL.
blob=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\x00"+data).hexdigest()
expected="02d1253add37e69a746820f0ae6d26271d8391ab"
if blob!=expected: raise SystemExit("Unexpected source blob: "+blob)
out={"sourceBlob":blob,"renders":{}}
with sync_playwright() as p:
    opts={"args":["--no-sandbox"]}
    if a.chromium: opts["executable_path"]=a.chromium
    browser=p.chromium.launch(**opts)
    page=browser.new_page(viewport={"width":1080,"height":840},device_scale_factor=1)
    for key,w,h in [("detail",1080,840),("base",540,420),("small",180,140)]:
        page.set_viewport_size({"width":w,"height":h})
        page.set_content('<html><head><style>html,body{margin:0;padding:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style></head><body>'+data.decode("utf8")+'</body></html>')
        png=a.out_dir/("v2-"+key+".png")
        page.screenshot(path=str(png),omit_background=True)
        im=Image.open(png).convert("RGBA")
        item={"size":[w,h],"pngSHA256":hashlib.sha256(png.read_bytes()).hexdigest()}
        if key!="small":
            dst=a.out_dir/("vortex-brilliance-v2-"+key+".webp")
            im.save(dst,lossless=True,method=6,exact=True)
            dec=Image.open(dst).convert("RGBA")
            if dec.size!=im.size or dec.tobytes()!=im.tobytes(): raise RuntimeError("WebP RGBA mismatch "+key)
            item.update({"webpSHA256":hashlib.sha256(dst.read_bytes()).hexdigest(),"webpBytes":dst.stat().st_size,"exactRGBA":True})
        out["renders"][key]=item
    browser.close()
(a.out_dir/"manifest.json").write_text(json.dumps(out,indent=2)+"\n")
print(json.dumps(out,indent=2))
