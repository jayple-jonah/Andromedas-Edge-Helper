from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, os
parser=argparse.ArgumentParser(description="Bake a self-authored planet SVG to lossless textures")
parser.add_argument("--asset-dir",type=Path,default=Path(__file__).parent)
args=parser.parse_args();p=args.asset_dir
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':1120},device_scale_factor=1)
 svg=(p/'planet-supremacy-v6.svg').read_text()
 page.set_content('<style>html,body{margin:0;background:transparent}svg{display:block;width:1440px;height:1120px}</style>'+svg)
 page.locator('svg').screenshot(path=str(p/'master-render-v6.png'),omit_background=True,timeout=30000)
 b.close()
im=Image.open(p/'master-render-v6.png').convert('RGBA')
for w,h,n in [(540,420,'base'),(1080,840,'detail')]:
 img=im.resize((w,h),Image.Resampling.LANCZOS);img.save(p/f'planet-supremacy-v6-{n}.png',optimize=True);img.save(p/f'planet-supremacy-v6-{n}.webp',lossless=True,method=6,exact=True)
print([(x.name,x.stat().st_size) for x in p.glob('*.png')]);print([(x.name,x.stat().st_size) for x in p.glob('*.webp')])
