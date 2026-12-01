# SHADOW avatar, banner (no logo, no name), og.png. Flat colors only.  python3 brand.py
from PIL import Image, ImageDraw, ImageFont
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ACC=(122,43,255); INK=(8,6,15); FG=(236,232,247); MUT=(142,134,166); LINE=(35,28,58); CARD=(14,11,25); RED=(255,74,94)
F=lambda n,s: ImageFont.truetype(f"fonts/{n}.ttf", s)
def avatar(size,path):  # disc + hard cast shadow on the violet tile (same as public/favicon.svg)
    S=size*4; k=S/64; im=Image.new("RGB",(S,S),ACC); d=ImageDraw.Draw(im)
    d.polygon([(19.5*k,39.4*k),(41.4*k,17.5*k),(64*k,40.1*k),(64*k,64*k),(44.1*k,64*k)],fill=(58,15,168))
    d.ellipse([14.5*k,12.5*k,45.5*k,43.5*k],fill=INK); im.resize((size,size),Image.LANCZOS).save(path)
avatar(1024,"img/pfp.png"); avatar(48,"shots/pfp-48.png")
def card(d,x0,y0,x1,y1,s=1):
    d.rectangle([x0,y0,x1,y1],fill=CARD,outline=LINE)
    d.text((x0+24*s,y0+20*s),"WHAT TRACKERS SEE",font=F("inter-sb",int(15*s)),fill=MUT)
    rows=[("0x0488…d87d","SHORT BTC 15x","$65.4M"),("0xecb6…2b00","SHORT ETH 15x","$20.2M"),("0xfc66…ca06","SHORT BTC 20x","$13.7M")]
    for i,(a,p,n) in enumerate(rows):
        y=y0+(62+i*46)*s; d.text((x0+24*s,y),a,font=F("grotesk",int(19*s)),fill=FG); d.text((x0+170*s,y),p,font=F("inter",int(17*s)),fill=RED); d.text((x1-24*s-d.textlength(n,font=F("grotesk",int(19*s))),y),n,font=F("grotesk",int(19*s)),fill=FG)
    y=y0+212*s; d.line([(x0,y),(x1,y)],fill=LINE)
    d.text((x0+24*s,y+20*s),"THE SAME TRADE, SHIELDED",font=F("inter-sb",int(15*s)),fill=MUT)
    d.text((x0+24*s,y+54*s),"fresh account · no link to you",font=F("grotesk",int(22*s)),fill=(190,160,255))
W,H=1500,500; im=Image.new("RGB",(W,H),ACC); d=ImageDraw.Draw(im)
d.text((470,120),"Your next trade",font=F("tight",70),fill=(255,255,255))
d.text((470,200),"won't be tracked.",font=F("tight",70),fill=INK)
d.text((472,300),"Private perps on HyperCore. USDC from Elysium.",font=F("inter",23),fill=(235,225,255))
card(d,1040,70,1450,420); im.save("img/x-banner.png")
W,H=1200,630; im=Image.new("RGB",(W,H),ACC); d=ImageDraw.Draw(im)
d.text((60,150),"Your Hyperliquid",font=F("tight",64),fill=(255,255,255)); d.text((60,224),"wallet is public.",font=F("tight",64),fill=(255,255,255))
d.text((60,310),"Your next trade",font=F("tight",64),fill=INK); d.text((60,384),"won't be.",font=F("tight",64),fill=INK)
card(d,690,150,1150,500,1.12); im.save("../public/og.png")
print("ok")
