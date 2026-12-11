"""Render three ancient relic moon SVGs and verify lossless WebP pixel equality.
Run from the AE repository root. Candidate QA only; no deployment."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, hashlib, json, os, re
import xml.etree.ElementTree as ET
ap=argparse.ArgumentParser()
ap.add_argument("--asset-dir",type=Path,default=Path("src/games/andromedas-edge/art"))
ap.add_argument("--out-dir",type=Path,default=Path("ancient-moon-v1-evidence"))
ap.add_argument("--chromium",default=os.environ.get("CHROMIUM_PATH"))
a=ap.parse_args()
a.out_dir.mkdir(parents=True,exist_ok=True)
expected={"credit":"e786e05f35b7ad36a52884a871a0d334175b508d","blank":"d952d0b79657460472be273e70819fb43b7a04b8","repair":"41c705d89a4cf07369f6b7da05091c14709124b6"}
out={}
with sync_playwright() as p:
    opts={"args":["--no-sandbox"]}
    if a.chromium: opts["executable_path"]=a.chromium
    browser=p.chromium.launch(**opts)
    page=browser.new_page(device_scale_factor=1)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    for face,sha in expected.items():
        name="ancient-moon-"+face+"-v1"
        data=(a.asset_dir/(name+".svg")).read_bytes()
        blob=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\x00"+data).hexdigest()
        if blob!=sha: raise RuntimeError("Unexpected source "+name)
        root=ET.fromstring(data)
        ids=[e.attrib["id"] for e in root.iter() if "id" in e.attrib]
        refs=re.findall(r'url\(#([^)]*)\)|href="#([^"]+)"',data.decode())
        assert len(ids)==len(set(ids)) and all((x or y) in ids for x,y in refs)
        assert not root.findall(".//{http://www.w3.org/2000/svg}image")
        item={"sourceBlob":blob,"renders":{}}
        for key,w,h in [("detail",480,480),("base",240,240),("small",80,80)]:
            page.set_viewport_size({"width":w,"height":h})
            page.set_content('<html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style></head><body>'+data.decode()+'</body></html>')
            page.evaluate("document.fonts.ready")
            png=a.out_dir/(name+"-"+key+".png")
            page.screenshot(path=str(png),omit_background=True)
            im=Image.open(png).convert("RGBA")
            dst=png.with_suffix(".webp")
            im.save(dst,lossless=True,method=6,exact=True)
            assert Image.open(dst).convert("RGBA").tobytes()==im.tobytes()
            item["renders"][key]={"size":[w,h],"webpBytes":dst.stat().st_size,"exactRGBA":True}
        out[face]=item
    browser.close()
    if errors: raise RuntimeError(str(errors))
(a.out_dir/"manifest.json").write_text(json.dumps(out,indent=2)+"\n")
print(json.dumps(out,indent=2))
