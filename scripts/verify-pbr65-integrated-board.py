#!/usr/bin/env python3
"""Actual tabletop integration check; compare PNG encoding only, no deployment."""
import functools
import http.server
import json
import os
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript'}
    def log_message(self,*args):pass

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT/'src')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/games/andromedas-edge/table.html"
results=[]
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("AE_CHROMIUM_EXECUTABLE") or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for viewport,dpr in [({"width":390,"height":844},2),({"width":1280,"height":900},1)]:
            frames={}
            for mode in ['original-png','optimized-png','fallback']:
                if mode=='fallback' and dpr==1:continue
                page=browser.new_page(viewport=viewport,device_scale_factor=dpr)
                page.set_default_timeout(60000)
                errors=[]
                requests=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('response',lambda r:requests.append({"url":r.url,"status":r.status}) if '-source-pbr65-v1' in r.url else None)
                def hook(route):
                    r=route.fetch()
                    html=r.text()
                    marker='ui.focus(areas.board);{const p=ui.assetProgress()'
                    assert marker in html
                    html=html.replace(marker,'window.benchApp={ui,world};'+marker)
                    if mode=='original-png':
                        marker='progressive:true}),onAssetProgress:'
                        assert marker in html
                        html=html.replace(marker,'progressive:true,optimized:false}),onAssetProgress:')
                    route.fulfill(response=r,body=html)
                page.route('**/table.html',hook)
                if mode=='fallback':
                    page.route('**/vorticon-striker-source-pbr65-v1-opt.png',lambda route:route.fulfill(status=404,body='test missing optimized asset'))
                page.goto(url,wait_until='domcontentloaded')
                page.wait_for_function("window.benchApp && window.benchApp.ui.assetProgress().done")
                page.evaluate("async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}")
                data=page.evaluate("""async ()=>{
                  const {ui,world}=benchApp,canvas=document.querySelector('#table'),progress=ui.assetProgress();
                  const samples=[];
                  const wait=ms=>new Promise(r=>setTimeout(r,ms));
                  for(const id of ['cruiser','raider-mortality-sphere-1']){
                    const row=world.displayList().find(x=>x.id===id||x.asset===id);
                    if(!row)throw Error('missing '+id);
                    const css=canvas.getBoundingClientRect();
                    ui.restoreCamera({x:row.x,y:row.y,zoomCss:4*css.width/canvas.width});
                    await wait(800);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                    samples.push({id,frame:canvas.toDataURL(),pose:ui.getCameraPose()});
                  }
                  const rs=performance.getEntriesByType('resource').filter(r=>r.name.includes('-source-pbr65-v1')&&r.encodedBodySize>0);
                  return {progress,samples,assets:rs.map(r=>({name:r.name.split('/').at(-1),bytes:r.encodedBodySize})),totalMs:performance.now()};
                }""")
                assert data['progress']['failed']==0 and data['progress']['ready']==data['progress']['total'],data['progress']
                assert not errors,errors
                initial={x['name']:x['bytes'] for x in data['assets'] if x['name'].endswith('.png')}
                if mode=='original-png':
                    assert len(initial)==19 and sum(initial.values())==8383132,initial
                elif mode=='optimized-png':
                    assert len(initial)==19 and sum(initial.values())==6631116,initial
                else:
                    assert any(x['url'].endswith('vorticon-striker-source-pbr65-v1.png') and x['status']==200 for x in requests),requests
                frames[mode]=data.pop('samples')
                if mode=='optimized-png':
                    # Compare entire canvas at identical camera poses, not just standalone PNGs.
                    for a,b in zip(frames['original-png'],frames[mode]):
                        assert a['pose']==b['pose'],(a['pose'],b['pose'])
                        assert a['frame']==b['frame'],('canvas mismatch',a['id'],viewport)
                data['mode']=mode;data['viewport']=viewport;data['dpr']=dpr;data['uniquePbrBodyBytes']=sum(initial.values())
                results.append(data);print(json.dumps({k:v for k,v in data.items() if k!='assets'},ensure_ascii=False),flush=True)
                page.close()
        browser.close()
    print('PASS full board 5 scenarios, 4 exact canvas comparisons, 19 source requests, original bake fallback')
finally:
    server.shutdown()
