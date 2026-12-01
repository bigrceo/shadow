# SHADOW mark: a hunted whale gone dark — black whale casting a long 45deg shadow on a halftone violet tile.
# Same geometry drives the SVG (site/favicon) and the PNG (X avatar, coin image).
from PIL import Image, ImageDraw
import math
V=(122,43,255); VD=(52,14,150); INK=(8,7,13)
K=[(8,25),(10,21),(16,19),(28,19),(38,21),(46,26),(52,31),(55,29),(58,24),(62,22),(61,27),(58.5,32),(57.5,34),(61,38),(60,41),(55,38.5),(51,37.5),(44,40),(34,42.5),(22,42.5),(14,41.5),(10,39.5),(8,35),(7.5,30)]
def smooth(P,n=6):
    out=[];L=len(P)
    for i in range(L):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%L],P[(i+2)%L]
        for s in range(n):
            t=s/n;t2=t*t;t3=t2*t
            out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
    return out
# shift the whale so it sits slightly up-left, leaving room for its shadow
WH=[(x-2,y-6) for x,y in smooth(K)]
EYE=(12.5,24.5,1.6)
def png(size,path,round_=True):
    S=size*4;k=S/64;im=Image.new("RGB",(S,S),V);d=ImageDraw.Draw(im)
    # halftone: dots grow toward bottom-right (light from top-left)
    step=S/32
    for gy in range(33):
        for gx in range(33):
            cx,cy=gx*step,gy*step;r=step*0.42*(0.15+0.85*min(1,(gx+gy)/64))
            d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(104,30,232))
    # long 45deg cast shadow
    for t in range(0,90):
        o=t*0.5*k
        d.polygon([(x*k+o,y*k+o) for x,y in WH],fill=VD)
    d.polygon([(x*k,y*k) for x,y in WH],fill=INK)
    m=Image.new("L",im.size,0);ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in WH],fill=255)
    tex=Image.new("RGB",im.size,INK);td=ImageDraw.Draw(tex)
    for gy in range(65):
        for gx in range(65):
            cx,cy=gx*S/64,gy*S/64;r=S/64*0.3*(1-min(1,(gx+gy)/80))
            td.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(44,30,80))
    im.paste(tex,(0,0),m);d=ImageDraw.Draw(im)
    ex,ey,er=EYE;d.ellipse([(ex-er)*k,(ey-er)*k,(ex+er)*k,(ey+er)*k],fill=(190,160,255))
    im=im.resize((size,size),Image.LANCZOS)
    if round_ is False: pass
    im.save(path);return im
def svg(path,rx=14):
    pts=" ".join(f"{x:.2f},{y:.2f}" for x,y in WH)
    shadows="".join(f'<polygon transform="translate({t},{t})" points="{pts}"/>' for t in (1,2,3,4,6,8,11,15,20,26,33,41))
    s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><pattern id="h" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".62" fill="#681EE8"/></pattern><pattern id="t" width="1" height="1" patternUnits="userSpaceOnUse"><circle cx=".5" cy=".5" r=".22" fill="#2C1E50"/></pattern><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="m"><rect width="64" height="64" fill="url(#g)"/></mask><clipPath id="c"><rect width="64" height="64" rx="{rx}"/></clipPath></defs><g clip-path="url(#c)"><rect width="64" height="64" fill="#7A2BFF"/><rect width="64" height="64" fill="url(#h)" mask="url(#m)"/><g fill="#34108F">{shadows}</g><polygon points="{pts}" fill="#08070D"/><polygon points="{pts}" fill="url(#t)"/><circle cx="{EYE[0]}" cy="{EYE[1]}" r="{EYE[2]}" fill="#BEA0FF"/></g></svg>'''
    open(path,'w').write(s);return s
png(1024,"../x-launch-pack/img/pfp.png");png(800,"../x-launch-pack/img/coin.png")
svg("logo.svg");svg("../public/favicon.svg")
pv=Image.new("RGB",(330,100),(18,18,24))
for i,s in enumerate((96,48,32)):pv.paste(png(s,"/tmp/x.png"),(10+i*110,(100-s)//2))
pv.save("logo-sizes.png");print("ok")
