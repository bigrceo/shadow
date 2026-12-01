# X banner in COREHUD's DA, SHADOW colours: ink + HUD grid, oversized dim mark, one headline, reticle-framed target. Bottom-left clear.
from PIL import Image, ImageDraw, ImageFont
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
INK=(8,7,13); SIG=(122,43,255); VL=(169,139,255); FG=(243,241,250); LINE=(26,21,42); MUT=(110,102,140)
F=lambda n,s: ImageFont.truetype(f"fonts/{n}.ttf", s)
S=2; W,H=1500*S,500*S
im=Image.new("RGB",(W,H),SIG); d=ImageDraw.Draw(im)
# same surface as the avatar: violet tile, halftone dots growing toward bottom-right
step=16*S
for gy in range(H//step+2):
    for gx in range(W//step+2):
        cx,cy=gx*step,gy*step;r=step*0.42*(0.15+0.85*min(1,(gx/(W//step)+gy/(H//step))/2))
        d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=(104,30,232))
# the avatar's long 45deg cast shadow, crossing the banner behind the card
d.polygon([(900*S,0),(1250*S,0),(1250*S+H,H),(900*S+H,H)],fill=(52,14,150))
# headline
d.text((400*S,160*S),"Trade Hyperliquid",font=F("grotesk",56*S),fill=(255,255,255))
d.text((400*S,230*S),"without being tracked.",font=F("grotesk",56*S),fill=INK)
# reticle-framed target: a tracked whale wallet, redacted
x0,y0,x1,y1=1060*S,95*S,1440*S,405*S
d.rectangle([x0,y0,x1,y1],fill=(12,10,19),outline=(46,39,70),width=2*S)
L,T=24*S,5*S
for (x,y,sx,sy) in [(x0-12*S,y0-12*S,1,1),(x1+12*S,y0-12*S,-1,1),(x0-12*S,y1+12*S,1,-1),(x1+12*S,y1+12*S,-1,-1)]:
    d.rectangle([min(x,x+sx*L),min(y,y+sy*T),max(x,x+sx*L),max(y,y+sy*T)],fill=INK)
    d.rectangle([min(x,x+sx*T),min(y,y+sy*L),max(x,x+sx*T),max(y,y+sy*L)],fill=INK)
cx,cy=(x0+x1)//2,(y0+y1)//2-18*S
# crosshair
for r in (70*S,44*S): d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=(60,40,110),width=2*S)
d.line([(cx-100*S,cy),(cx-52*S,cy)],fill=(60,40,110),width=2*S);d.line([(cx+52*S,cy),(cx+100*S,cy)],fill=(60,40,110),width=2*S)
d.line([(cx,cy-100*S),(cx,cy-52*S)],fill=(60,40,110),width=2*S);d.line([(cx,cy+52*S),(cx,cy+100*S)],fill=(60,40,110),width=2*S)
# the wallet the hunters were aiming at, now redacted
d.rectangle([cx-150*S,cy-16*S,cx+150*S,cy+16*S],fill=FG)
t="TARGET LOST";fo=F("grotesk",17*S);d.text((cx-d.textlength(t,font=fo)/2,y1-58*S),t,font=fo,fill=VL)
t="fresh HyperCore account";fo=F("inter",14*S);d.text((cx-d.textlength(t,font=fo)/2,y1-32*S),t,font=fo,fill=MUT)
im.resize((1500,500),Image.LANCZOS).save("img/x-banner.png");print("ok")
