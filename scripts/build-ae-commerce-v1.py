from pathlib import Path
import re,random,math,sys
p=Path(__file__).parent
# Accept the repository's original SVG sprite or the extracted print template.
if len(sys.argv)>1:
    src=Path(sys.argv[1]).read_text(); sym=re.search(r'<symbol id="planet-commerce" viewBox="0 0 360 280">([\s\S]*?)</symbol>',src)[1]; marker='        <path d="M119 54 129 44H231L241 54V71L231 77H129L119 71Z"'; defs=''.join(m[0] for m in re.finditer(r'<(?:linearGradient|clipPath)\b[^>]*id="(?:goldTop|tile-cut|planet-commerce-label)"[^>]*>[\s\S]*?</(?:linearGradient|clipPath)>',src)); template='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 280" width="720" height="560"><title>상업 행성</title><defs>'+defs+'</defs><!--SCENE-->'+sym[sym.index(marker):]+'</svg>\n'
else:
    template=(p/'print-source.txt').read_text()
r=random.Random(4519); f=lambda n:f'{n:.2f}'
def grad(id,st,xy='x1="0" y1="0" x2=".1" y2="1"'):
 return f'<linearGradient id="{id}" {xy}>'+''.join(f'<stop offset="{i}" stop-color="{c}"/>' for i,c in st)+'</linearGradient>'
def rad(id,col):
 return f'<radialGradient id="{id}">'+''.join(f'<stop offset="{i}" stop-color="{c}" stop-opacity="{a}"/>' for i,c,a in col)+'</radialGradient>'
defs=grad('cSky',[(0,'#020610'),(.36,'#071d37'),(.68,'#204e84'),(1,'#d8dbbe')])+grad('cLand',[(0,'#fff0a3'),(.16,'#e2aa21'),(.55,'#bc7d09'),(1,'#744316')])+grad('cTop',[(0,'#ffe888'),(.34,'#efbc31'),(.75,'#ca8c16'),(1,'#a56a09')])+grad('cWall',[(0,'#cd8e18'),(.18,'#a96209'),(.48,'#754105'),(.9,'#b0740c'),(1,'#e5b543')])+grad('cInset',[(0,'#8f5b0c'),(.5,'#ba8b18'),(1,'#e9bd50')])+rad('cHalo',[(0,'#ffffe6',1),(.12,'#fff6d0',.9),(.45,'#ffe3a0',.34),(1,'#b5cae5',0)])+rad('cNeb',[(0,'#62a6ff',.63),(.4,'#3568b7',.29),(1,'#28477f',0)])+rad('cStar',[(0,'#ffffff',1),(.13,'#edfaff',1),(.4,'#9cdfff',.6),(1,'#92cbff',0)])+'''<clipPath id="cTerrain"><path d="M-5 182 Q180 104 365 172V284H-5Z"/></clipPath><filter id="cCloud" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".017 .032" numOctaves="4" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="33" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="cGrain"><feTurbulence type="fractalNoise" baseFrequency=".045 .095" numOctaves="4" seed="91" result="n"/><feDiffuseLighting in="n" surfaceScale="1.25" diffuseConstant="1.1" lighting-color="#f8cf7e"><feDistantLight azimuth="232" elevation="36"/></feDiffuseLighting></filter>'''
# Star field and diagonally flowing blue nebula, as visible in the photographed yellow tile.
star=[]
for _ in range(950):
 x,y=r.uniform(0,360),r.uniform(0,181); star.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r.uniform(.07,.45))}" fill="{r.choice(["#c8e8ff","#ffffff","#e7b2ff"])}" opacity="{f(r.uniform(.13,.76))}"/>')
for x,y,sz in [(113,69,3.8),(182,88,4.6),(258,54,2.9),(320,145,2.4),(145,116,2.3)]:
 star.append(f'<circle cx="{x}" cy="{y}" r="{sz*2.7}" fill="url(#cStar)" opacity=".65"/><path d="M{x-sz} {y}h{2*sz}M{x} {y-sz}v{2*sz}" stroke="#d9f3ff" stroke-width=".2" opacity=".65"/>')
# Individually shaped golden terraces and broad illuminated bands. Their fine locations are an approximation to the occluded photo.
plates=[('M-8 172L48 154 89 158 107 172 68 183 8 199 -8 190Z',6),('M89 153L140 142 181 144 202 155 171 168 119 166Z',4),('M209 148L259 150 282 163 255 176 197 171 183 160Z',5),('M290 157L355 169 369 190 329 198 281 180Z',7),('M-7 207L43 185 92 181 124 195 108 208 54 224 7 226 -7 218Z',8),('M115 179L175 168 220 182 210 197 166 209 118 199Z',8),('M232 178L279 183 306 199 284 215 237 218 210 201Z',9),('M306 203L362 190 373 219 342 235 298 231 279 218Z',10),('M13 235L69 221 113 219 134 237 104 254 51 260 10 249Z',12),('M134 213L185 205 227 220 224 239 187 253 135 249 113 234Z',13),('M239 228L282 216 315 235 306 257 260 275 218 261 214 244Z',14),('M102 267L147 254 186 258 208 277 180 290 117 283Z',13)]
terr=[]
for i,(d,h) in enumerate(plates):
 # Displace long straight edges with intermediate points, preserving the authored vertices.
 pts=[tuple(map(float,m)) for m in re.findall(r"(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)",d)]
 jag=[]
 for j,(x,y) in enumerate(pts):
  nx,ny=pts[(j+1)%len(pts)]; dx,dy=nx-x,ny-y; dist=math.hypot(dx,dy); n=max(1,int(dist/3.6)); jag.append((x,y))
  for k in range(1,n):
   t=k/n; off=r.uniform(-1.5,1.5); jag.append((x+dx*t-dy/max(dist,1)*off,y+dy*t+dx/max(dist,1)*off))
 d='M'+'L'.join(f'{f(x)} {f(y)}' for x,y in jag)+'Z'
 strata=''.join(f'<path d="{d}" transform="translate(0 {f(k*h/7)})" fill="none" stroke="{r.choice(["#6c3c09","#dca344","#f3ce74"])}" stroke-width="{f(r.uniform(.22,.7))}" opacity=".55"/>' for k in range(2,7))
 terr.append(f'<g data-trace="terrace-{i+1}"><path d="{d}" transform="translate(0 {h})" fill="#4f3109" opacity=".30"/><path d="{d}" transform="translate(0 {h*.55})" fill="url(#cWall)" stroke="#9a5b10" stroke-width=".6"/>{strata}<path d="{d}" fill="url(#cTop)" stroke="#ffe9a3" stroke-width="{.22+h*.022}" stroke-opacity=".58"/><path d="{d}" fill="none" stroke="#ffffff" stroke-opacity=".09" stroke-width=".22"/></g>')
# Distributed narrow strata, fine relief and irregular highlights; no invented commerce buildings or extra rule symbols.
lines=[]
for _ in range(1250):
 x,y=r.uniform(-5,365),r.uniform(142,282); z=max(.18,(y-128)/155); w=r.uniform(2,17)*z; h=r.uniform(-1.8,1.8)*z
 lines.append(f'<path d="M{f(x)} {f(y)}l{f(w*.45)} {f(h)} {f(w*.55)} {f(-h*.23)}" fill="none" stroke="{r.choice(["#fff4b5","#ffe37d","#b77510","#83501b"])}" stroke-width="{f(r.uniform(.08,.5)*z)}" opacity="{f(r.uniform(.10,.36))}"/>')
# Pale pathways following the segmented topography; only artwork, no gameplay data.
paths=['M-8 196Q53 177 102 178T206 166 365 181','M-8 226Q62 203 114 210T216 199 365 205','M-5 252Q50 232 109 237T221 222 366 238','M72 279Q111 254 147 250T231 232 282 219','M143 174Q153 194 190 201T239 232']
net=''.join(f'<path d="{d}" stroke="#8f5b13" stroke-width="{2.8-i*.12}" opacity=".37"/><path d="{d}" stroke="#fff4b2" stroke-width="{.85-i*.08}" opacity=".61"/>' for i,d in enumerate(paths))
scene=f'''<path d="M180 3 357 70V210L180 277 3 210V70Z" transform="translate(0 2)" fill="#0b1218" stroke="#111c22" stroke-width="4"/><g clip-path="url(#tile-cut)"><rect width="360" height="280" fill="url(#cSky)"/><g data-trace="blue-streaks" filter="url(#cCloud)"><ellipse cx="150" cy="90" rx="22" ry="110" transform="rotate(55 150 90)" fill="url(#cNeb)"/><ellipse cx="212" cy="105" rx="35" ry="120" transform="rotate(48 212 105)" fill="url(#cNeb)"/><ellipse cx="287" cy="73" rx="12" ry="96" transform="rotate(55 287 73)" fill="url(#cNeb)"/></g><g data-trace="starfield">{''.join(star)}</g><g data-trace="horizon"><ellipse cx="172" cy="145" rx="151" ry="76" fill="url(#cHalo)" opacity=".79"/><ellipse cx="172" cy="145" rx="61" ry="36" fill="url(#cHalo)"/><path d="M-5 182 Q180 104 365 172" stroke="#f7efd1" stroke-width="8" fill="none" opacity=".28"/><path d="M-5 182 Q180 104 365 172" stroke="#ffffe4" stroke-width="2.6" fill="none"/></g><g clip-path="url(#cTerrain)"><path data-trace="yellow-planet" d="M-5 182 Q180 104 365 172V284H-5Z" fill="url(#cLand)"/><g data-trace="terraces">{''.join(terr)}</g><rect y="134" width="360" height="150" filter="url(#cGrain)" opacity=".44" style="mix-blend-mode:overlay"/><g data-trace="surface-strata">{''.join(lines)}</g><g data-trace="pale-surface-bands" fill="none" stroke-linecap="round">{net}</g><path d="M-5 182 Q180 104 365 172" stroke="#fff4cb" stroke-width="2.1" fill="none" opacity=".7"/></g>'''
master=template.replace('</defs>',defs+'</defs>',1).replace('<!--SCENE-->',scene)
(p/'planet-commerce-v1.svg').write_text(master)
print('wrote',len(master.encode()))
