"""Render ancient moon v2 SVGs and verify lossless WebP pixel equality."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, hashlib, json, os, re
import xml.etree.ElementTree as ET
ap=argparse.ArgumentParser()
ap.add_argument('--asset-dir',type=Path,default=Path('src/games/andromedas-edge/art'))
ap.add_argument('--out-dir',type=Path,default=Path('ancient-moon-extra-v2-evidence'))
ap.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'))
a=ap.parse_args()
a.out_dir.mkdir(parents=True,exist_ok=True)
expected={'tactics-carbon':'e8fc71a0dc64b7e0874c529f98c57f204019c456','back':'c71b171e026cb2c69b802938c2ad3d7958624e89'}
result={}
with sync_playwright() as p:
    opts={'args':['--no-sandbox']}
    if a.chromium: opts['executable_path']=a.chromium
    browser=p.chromium.launch(**opts)
    page=browser.new_page(device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for face,sha in expected.items():
        name='ancient-moon-'+face+'-v2'
        data=(a.asset_dir/(name+'.svg')).read_bytes()
        blob=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\x00'+data).hexdigest()
        assert blob==sha, name
        root=ET.fromstring(data)
        ids=[e.attrib['id'] for e in root.iter() if 'id' in e.attrib]
        refs=re.findall(r'url\(#([^)]*)\)|href="#([^"]+)"',data.decode())
        assert len(ids)==len(set(ids)) and all((x or y) in ids for x,y in refs)
        assert not root.findall('.//{http://www.w3.org/2000/svg}image')
        item={'sourceBlob':blob,'svgBytes':len(data),'ids':len(ids),'refs':len(refs),'renders':{}}
        for key,n in [('small',80),('base',240),('detail',480)]:
            page.set_viewport_size({'width':n,'height':n})
            page.set_content('<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>'+data.decode())
            page.evaluate('document.fonts.ready')
            png=a.out_dir/(name+'-'+key+'.png')
            page.screenshot(path=str(png),omit_background=True)
            im=Image.open(png).convert('RGBA')
            dst=png.with_suffix('.webp')
            im.save(dst,lossless=True,method=6,exact=True)
            assert Image.open(dst).convert('RGBA').tobytes()==im.tobytes()
            item['renders'][key]={'size':[n,n],'webpBytes':dst.stat().st_size,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'exactRGBA':True}
        result[face]=item
    browser.close()
    assert not errors, errors
(a.out_dir/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
