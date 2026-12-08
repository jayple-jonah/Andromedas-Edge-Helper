from pathlib import Path
import re, random, math, argparse
parser=argparse.ArgumentParser()
parser.add_argument('--asset-dir', type=Path, default=Path(__file__).parent)
args=parser.parse_args(); p=args.asset_dir
r=random.Random(4519)
f=lambda n:f'{n:.2f}'

template=(p/'print-source.txt').read_text()

def grad(id,st,xy='x1="0" y1="0" x2=".1" y2="1"'):
    return f'<linearGradient id="{id}" {xy}>'+''.join(f'<stop offset="{i}" stop-color="{c}"/>' for i,c in st)+'</linearGradient>'
def rad(id,col):
    return f'<radialGradient id="{id}">'+''.join(f'<stop offset="{i}" stop-color="{c}" stop-opacity="{a}"/>' for i,c,a in col)+'</radialGradient>'

defs=''.join([
    grad('cSky',[(0,'#020610'),(.36,'#071d37'),(.68,'#204e84'),(1,'#d8dbbe')]),
    grad('cLand',[(0,'#fff0a3'),(.16,'#e2aa21'),(.55,'#bc7d09'),(1,'#744316')]),
    grad('cTop',[(0,'#ffe888'),(.34,'#efbc31'),(.75,'#ca8c16'),(1,'#a56a09')]),
    grad('cWall',[(0,'#cd8e18'),(.18,'#a96209'),(.48,'#754105'),(.9,'#b0740c'),(1,'#e5b543')]),
    grad('cArchGold',[(0,'#fff1c5'),(.14,'#f4d46c'),(.45,'#d79a24'),(.78,'#855213'),(1,'#efc45e')]),
    grad('cArchCore',[(0,'#fffefc'),(.42,'#fff7e3'),(1,'#fff0b7')], 'x1="0" y1="0" x2="0" y2="1"'),
    rad('cHalo',[(0,'#ffffe6',1),(.12,'#fff6d0',.9),(.45,'#ffe3a0',.34),(1,'#b5cae5',0)]),
    rad('cNeb',[(0,'#62a6ff',.63),(.4,'#3568b7',.29),(1,'#28477f',0)]),
    rad('cStar',[(0,'#ffffff',1),(.13,'#edfaff',1),(.4,'#9cdfff',.6),(1,'#92cbff',0)]),
    rad('cWhitePool',[(0,'#fffef8',.98),(.18,'#fff7e8',.82),(.44,'#fff0c9',.40),(1,'#ffd46a',0)]),
    '''<clipPath id="cTerrain"><path d="M-5 182 Q180 104 365 172V284H-5Z"/></clipPath>
    <filter id="cCloud" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".017 .032" numOctaves="4" seed="12" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="33" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="cGrain"><feTurbulence type="fractalNoise" baseFrequency=".045 .095" numOctaves="4" seed="91" result="n"/><feDiffuseLighting in="n" surfaceScale="1.2" diffuseConstant="1.06" lighting-color="#f8cf7e"><feDistantLight azimuth="232" elevation="36"/></feDiffuseLighting></filter>
    <filter id="cFine"><feTurbulence type="fractalNoise" baseFrequency=".08 .14" numOctaves="4" seed="67" result="noise"/><feDiffuseLighting in="noise" surfaceScale=".6" diffuseConstant="1.0" lighting-color="#f3cf8a"><feDistantLight azimuth="232" elevation="30"/></feDiffuseLighting></filter>
    <filter id="cGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="cWideGlow" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="5.2"/></filter>'''
])
# stars
star=[]
for _ in range(950):
    x,y=r.uniform(0,360),r.uniform(0,181)
    star.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r.uniform(.07,.45))}" fill="{r.choice(["#c8e8ff","#ffffff","#e7b2ff"])}" opacity="{f(r.uniform(.13,.76))}"/>')
for x,y,sz in [(113,69,3.8),(182,88,4.6),(258,54,2.9),(320,145,2.4),(145,116,2.3)]:
    star.append(f'<circle cx="{x}" cy="{y}" r="{sz*2.7}" fill="url(#cStar)" opacity=".65"/><path d="M{x-sz} {y}h{2*sz}M{x} {y-sz}v{2*sz}" stroke="#d9f3ff" stroke-width=".2" opacity=".65"/>')
# same terraces as v1
plates=[('M-8 172L48 154 89 158 107 172 68 183 8 199 -8 190Z',6),('M89 153L140 142 181 144 202 155 171 168 119 166Z',4),('M209 148L259 150 282 163 255 176 197 171 183 160Z',5),('M290 157L355 169 369 190 329 198 281 180Z',7),('M-7 207L43 185 92 181 124 195 108 208 54 224 7 226 -7 218Z',8),('M115 179L175 168 220 182 210 197 166 209 118 199Z',8),('M232 178L279 183 306 199 284 215 237 218 210 201Z',9),('M306 203L362 190 373 219 342 235 298 231 279 218Z',10),('M13 235L69 221 113 219 134 237 104 254 51 260 10 249Z',12),('M134 213L185 205 227 220 224 239 187 253 135 249 113 234Z',13),('M239 228L282 216 315 235 306 257 260 275 218 261 214 244Z',14),('M102 267L147 254 186 258 208 277 180 290 117 283Z',13)]
terr=[]
for i,(d,h) in enumerate(plates):
    pts=[tuple(map(float,m)) for m in re.findall(r"(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)",d)]
    jag=[]
    for j,(x,y) in enumerate(pts):
        nx,ny=pts[(j+1)%len(pts)]; dx,dy=nx-x,ny-y; dist=math.hypot(dx,dy); n=max(1,int(dist/3.6)); jag.append((x,y))
        for k in range(1,n):
            t=k/n; off=r.uniform(-1.5,1.5); jag.append((x+dx*t-dy/max(dist,1)*off,y+dy*t+dx/max(dist,1)*off))
    d='M'+'L'.join(f'{f(x)} {f(y)}' for x,y in jag)+'Z'
    strata=''.join(f'<path d="{d}" transform="translate(0 {f(k*h/7)})" fill="none" stroke="{r.choice(["#6c3c09","#dca344","#f3ce74"])}" stroke-width="{f(r.uniform(.22,.7))}" opacity=".55"/>' for k in range(2,7))
    terr.append(f'<g data-trace="terrace-{i+1}"><path d="{d}" transform="translate(0 {h})" fill="#4f3109" opacity=".30"/><path d="{d}" transform="translate(0 {h*.55})" fill="url(#cWall)" stroke="#9a5b10" stroke-width=".6"/>{strata}<path d="{d}" fill="url(#cTop)" stroke="#ffe9a3" stroke-width="{.22+h*.022}" stroke-opacity=".58"/><path d="{d}" fill="none" stroke="#ffffff" stroke-opacity=".09" stroke-width=".22"/></g>')
# subtle strata
lines=[]
for _ in range(950):
    x,y=r.uniform(-5,365),r.uniform(142,282); z=max(.18,(y-128)/155); w=r.uniform(2,15)*z; h=r.uniform(-1.6,1.6)*z
    lines.append(f'<path d="M{f(x)} {f(y)}l{f(w*.45)} {f(h)} {f(w*.55)} {f(-h*.23)}" fill="none" stroke="{r.choice(["#fff4b5","#ffe37d","#b77510","#83501b"])}" stroke-width="{f(r.uniform(.08,.42)*z)}" opacity="{f(r.uniform(.10,.30))}"/>')
# specific white/yellow placement approximations from original
white_patches=[]
patches=[
('M18 238Q45 226 82 227T130 219L118 236Q90 243 56 247T24 246Z', .22),
('M114 220Q145 210 183 216T225 228L210 238Q176 245 141 242T121 233Z', .25),
('M208 186Q234 178 271 186L263 196Q244 201 224 201T209 196Z', .20),
('M244 227Q272 218 302 227T318 242L306 254Q277 258 249 250T238 237Z', .22),
('M100 268Q125 258 160 263T188 276L176 286Q146 286 118 280T105 272Z', .18),
]
for d,o in patches:
    white_patches.append(f'<path d="{d}" fill="url(#cWhitePool)" opacity="{o}" filter="url(#cWideGlow)"/>')
    white_patches.append(f'<path d="{d}" fill="#fff9e8" opacity="{o*.35}"/>')
# thin white seams following key boundaries
seams=[]
for d,w in [
('M18 236Q46 222 87 224T128 219', .7),
('M114 219Q148 209 185 216T223 227', .74),
('M205 185Q235 178 271 186', .66),
('M244 227Q274 217 304 228', .72),
('M98 268Q126 259 162 264T186 276', .58)
]:
    seams.append(f'<path d="{d}" stroke="#fff7de" stroke-width="{w*5.2}" opacity=".08" fill="none" filter="url(#cWideGlow)" stroke-linecap="round"/>')
    seams.append(f'<path d="{d}" stroke="#fff9e9" stroke-width="{w*1.35}" opacity=".62" fill="none" filter="url(#cGlow)" stroke-linecap="round"/>')
    seams.append(f'<path d="{d}" stroke="#fffef7" stroke-width="{w*.48}" opacity=".86" fill="none" stroke-linecap="round"/>')
# arches positioned to follow specific areas only
arch_specs=[
('M8 255Q43 218 82 244', 1.0, (11,256), (79,245)),
('M86 246Q122 202 160 232', 1.02, (88,247), (158,233)),
('M154 228Q190 188 226 225', .98, (156,228), (224,225)),
('M221 236Q258 183 296 236', 1.12, (223,236), (294,236)),
]
arches=[]
for d,w,p0,p1 in arch_specs:
    arches.append(f'<path d="{d}" stroke="#fff5d2" stroke-width="{w*7.0}" opacity=".10" fill="none" filter="url(#cWideGlow)" stroke-linecap="round"/>')
    arches.append(f'<path d="{d}" stroke="#ffd86e" stroke-width="{w*5.0}" opacity=".14" fill="none" filter="url(#cGlow)" stroke-linecap="round"/>')
    arches.append(f'<path d="{d}" stroke="url(#cArchGold)" stroke-width="{w*3.5}" opacity=".95" fill="none" stroke-linecap="round"/>')
    arches.append(f'<path d="{d}" stroke="url(#cArchCore)" stroke-width="{w*.95}" opacity=".88" fill="none" stroke-linecap="round"/>')
    for x,y in [p0,p1]:
        arches.append(f'<path d="M{x} {y}l{-1.2 if x<180 else 1.2:.2f} {16*w:.2f}" stroke="#8d6118" stroke-width="{w*.85}" opacity=".34" fill="none" stroke-linecap="round"/>')
        arches.append(f'<path d="M{x} {y}l{-0.35 if x<180 else 0.35:.2f} {12*w:.2f}" stroke="#fff2c1" stroke-width="{w*.20}" opacity=".40" fill="none" stroke-linecap="round"/>')
# soft sky beams remain subtle
rayArt=''.join(
    f'<path d="{d}" fill="#9fcbff" opacity="{o}" filter="url(#cWideGlow)"/>'
    f'<path d="{d}" fill="#c7e7ff" opacity="{o*.18}"/>'
    for d,o in [('M70 161L302 34L94 168Z',.10),('M126 153L338 61L146 159Z',.08),('M179 148L360 93L193 152Z',.07)]
)
scene=f'''<path d="M180 3 357 70V210L180 277 3 210V70Z" transform="translate(0 2)" fill="#0b1218" stroke="#111c22" stroke-width="4"/><g clip-path="url(#tile-cut)"><rect width="360" height="280" fill="url(#cSky)"/><g data-trace="blue-streaks" filter="url(#cCloud)"><ellipse cx="150" cy="90" rx="22" ry="110" transform="rotate(55 150 90)" fill="url(#cNeb)"/><ellipse cx="212" cy="105" rx="35" ry="120" transform="rotate(48 212 105)" fill="url(#cNeb)"/><ellipse cx="287" cy="73" rx="12" ry="96" transform="rotate(55 287 73)" fill="url(#cNeb)"/></g><g data-trace="blue-light-shafts">{rayArt}</g><g data-trace="starfield">{''.join(star)}</g><g data-trace="horizon"><ellipse cx="172" cy="145" rx="151" ry="76" fill="url(#cHalo)" opacity=".79"/><ellipse cx="172" cy="145" rx="61" ry="36" fill="url(#cHalo)"/><path d="M-5 182 Q180 104 365 172" stroke="#f7efd1" stroke-width="8" fill="none" opacity=".28"/><path d="M-5 182 Q180 104 365 172" stroke="#ffffe4" stroke-width="2.6" fill="none"/></g><g clip-path="url(#cTerrain)"><path data-trace="yellow-planet" d="M-5 182 Q180 104 365 172V284H-5Z" fill="url(#cLand)"/><g data-trace="white-zone-placement">{''.join(white_patches)}{''.join(seams)}</g><g data-trace="terraces">{''.join(terr)}</g><rect y="134" width="360" height="150" filter="url(#cGrain)" opacity=".40" style="mix-blend-mode:overlay"/><rect y="138" width="360" height="146" filter="url(#cFine)" opacity=".15" style="mix-blend-mode:soft-light"/><g data-trace="surface-strata">{''.join(lines)}</g><g data-trace="arch-placement" fill="none" stroke-linecap="round">{''.join(arches)}</g><path d="M-5 182 Q180 104 365 172" stroke="#fff4cb" stroke-width="2.1" fill="none" opacity=".7"/></g>'''
master=template.replace('</defs>', defs+'</defs>', 1).replace('<!--SCENE-->', scene)
(p/'planet-commerce-v4.svg').write_text(master)
print('wrote', len(master.encode()))
