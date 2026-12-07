#!/usr/bin/env python3
"""Verify demand-only detail, real projected backing pixels, and fallback in existing board."""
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

def main():
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT/'src')))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}/games/andromedas-edge/table.html"
    results=[]
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('AE_CHROMIUM_EXECUTABLE') or None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            for width,height,dpr,mode in [(390,844,2,'baseline'),(390,844,2,'high'),(1280,900,1,'high'),(390,844,2,'fallback')]:
                page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=dpr)
                page.set_default_timeout(60000);errors=[];requests=[]
                page.on('pageerror',lambda e:errors.append(str(e)))
                page.on('request',lambda r:requests.append(r.url) if 'hi-candidate.png' in r.url else None)
                def html(route):
                    response=route.fetch()
                    body=response.text()
                    needle='ui.focus(areas.board);{const p=ui.assetProgress()'
                    assert needle in body
                    body=body.replace(needle,'window.benchApp={ui,world};'+needle)
                    if mode!='baseline':
                        needle="highDetail:new URLSearchParams(location.search).get('detail')==='high'"
                        assert needle in body
                        body=body.replace(needle,'highDetail:true')
                    route.fulfill(response=response,body=body)
                def renderer(route):
                    response=route.fetch();body=response.text()
                    needle='const refined=getDetail?.(r);'
                    assert needle in body
                    body=body.replace(needle,needle+'window.__zoomProbe?.(r,p,refined,im);')
                    route.fulfill(response=response,body=body)
                page.route('**/table.html',html)
                page.route('**/perspective-board-view.mjs',renderer)
                if mode=='fallback':
                    page.route('**/mortality-sphere-source-pbr65-hi-candidate.png',lambda route:route.fulfill(status=404,body='intentional test'))
                page.add_init_script("""window.probes={};window.__zoomProbe=(r,p,detail,im)=>{if(!r.asset.startsWith('raider-'))return;const x=detail?.canvas??im;window.probes[r.asset]={pixel:Math.max(x.width,x.height),projected:Math.round(Math.max(r.w,r.h)*p.s),detail:!!detail};};""")
                page.goto(url,wait_until='domcontentloaded')
                page.wait_for_function("window.benchApp&&benchApp.ui.assetProgress().done")
                assert page.evaluate("benchApp.ui.assetProgress().failed") == 0
                assert not requests,('high request during first board load',requests)
                data=page.evaluate("""async ()=>{
                  const {ui,world}=benchApp,c=document.querySelector('#table'),rect=c.getBoundingClientRect();
                  const rows=[];
                  for(const asset of ['raider-mortality-sphere','raider-galactic-kraken','raider-void-drake']){
                    const row=world.displayList().find(x=>x.asset===asset);
                    if(!row)throw Error('missing '+asset);
                    ui.restoreCamera({x:row.x,y:row.y,zoomCss:4*rect.width/c.width});
                    await new Promise(r=>setTimeout(r,1500));
                    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                    rows.push({asset,...window.probes[asset],camera:ui.getCameraPose()});
                  }
                  return rows;
                }""")
                assert not errors,errors
                first=data[0]
                if mode=='high':
                    assert any('mortality-sphere' in x for x in requests),requests
                    assert first['pixel']>640 and first['pixel']<=1024,first
                if mode=='fallback':
                    assert any('mortality-sphere' in x for x in requests),requests
                    assert first['pixel']==640,first
                if mode=='baseline':
                    assert not requests and first['pixel']<=640,first
                entry=dict(mode=mode,viewport=[width,height],dpr=dpr,results=data,highRequests=len(requests),firstLoadHighRequests=0)
                results.append(entry);print(json.dumps(entry,ensure_ascii=False),flush=True)
                page.close()
            browser.close()
        print('PASS 4 actual board conditions; initial high requests 0; centered high detail and original fallback')
    finally:
        server.shutdown()

if __name__=='__main__':
    main()
