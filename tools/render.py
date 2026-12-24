"""Studio renderer: draws every garment in every colourway as its own transparent image.
Replace any file in public/products/ with a real photo of the same name to swap it in."""
import numpy as np, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from multiprocessing import Pool

W,H,S=600,750,2
WW,HH=W*S,H*S
COLORS={"black":(30,30,33),"white":(232,230,225),"beige":(196,174,141),"navy":(34,45,78),
 "olive":(92,96,54),"brown":(104,70,48),"grey":(130,131,134),"maroon":(108,31,42),"sky":(134,178,212)}

def chaikin(pts,n=3):
    # pts: (x,y) or (x,y,1) for a sharp corner
    P=[]
    for p in pts:
        P+= [p[:2]]*(3 if len(p)>2 else 1)
    P=np.array(P,float)
    for _ in range(n):
        Q=np.roll(P,-1,0)
        P=np.stack([0.75*P+0.25*Q,0.25*P+0.75*Q],1).reshape(-1,2)
    return P
def mirror(half):
    """right-half outline (top to bottom, x offsets from centre) -> full polygon"""
    r=[(300+p[0],p[1],*p[2:]) for p in half]
    l=[(300-p[0],p[1],*p[2:]) for p in half[::-1] if p[0]!=0]
    return r+l
def flip(pts): return [(600-p[0],p[1],*p[2:]) for p in pts]
def mask(poly):
    im=Image.new("L",(WW,HH),0)
    ImageDraw.Draw(im).polygon([(x*S,y*S) for x,y in chaikin(poly)],fill=255)
    return np.asarray(im)>127
def line_img(pts,width,dash=None):
    im=Image.new("L",(WW,HH),0);d=ImageDraw.Draw(im)
    P=[np.array(p,float) for p in pts]
    for a,b in zip(P,P[1:]):
        L=np.linalg.norm(b-a)
        if dash:
            t=0
            while t<L:
                p=a+(b-a)*t/L;q=a+(b-a)*min(L,t+dash*.62)/L
                d.line([tuple(p*S),tuple(q*S)],fill=255,width=max(1,int(width*S)));t+=dash
        else: d.line([tuple(a*S),tuple(b*S)],fill=255,width=max(1,int(width*S)),joint="curve")
    return ndi.gaussian_filter(np.asarray(im,np.float32)/255,0.7)
def bez(a,c,b,n=14):
    t=np.linspace(0,1,n)[:,None]
    return list(map(tuple,(1-t)**2*np.array(a)+2*(1-t)*t*np.array(c)+t*t*np.array(b)))
def noise(rng,sx,sy):
    a=rng.standard_normal((int(HH/sy)+4,int(WW/sx)+4)).astype(np.float32)
    z=ndi.zoom(a,(sy,sx),order=3)[:HH,:WW]
    return z
YY,XX=np.mgrid[0:HH,0:WW].astype(np.float32)/S

class Garment:
    def __init__(s,seed):
        s.rng=np.random.default_rng(seed); s.parts=[]; s.stitches=[]; s.buttons=[]
    def part(s,poly,round_=34,lift=1.0,folds=(),rib=None,tone=1.0,wr=1.0,kind="body",crease=None):
        s.parts.append(dict(poly=poly,round=round_,lift=lift,folds=list(folds),rib=rib,tone=tone,wr=wr,kind=kind,crease=crease))
    def stitch(s,pts,off=0,double=False):
        s.stitches.append(pts)
        if double: s.stitches.append([(x,y+5) for x,y in pts])
    def render(s):
        hgt=np.zeros((HH,WW),np.float32); alpha=np.zeros((HH,WW),bool)
        tone=np.ones((HH,WW),np.float32); occ=np.ones((HH,WW),np.float32); zbase=0
        wr_big=noise(s.rng,90,200); wr_mid=noise(s.rng,34,80); wr_sm=noise(s.rng,22,22)
        for p in s.parts:
            m=mask(p["poly"])
            if not m.any(): continue
            d=ndi.distance_transform_edt(m).astype(np.float32)/S
            R=p["round"]; t=np.clip(d/R,0,1)
            h=np.sqrt(1-(1-t)**2)*R*0.55*p["lift"]
            edgefade=np.clip(d/18,0,1)
            h+=edgefade*p["wr"]*(wr_big*2.9+wr_mid*1.15+wr_sm*0.25)
            for pts,w,amp in p["folds"]:
                f=np.zeros((HH,WW),np.float32)
                n=len(pts)-1
                for i,(a,b) in enumerate(zip(pts,pts[1:])):
                    a=np.array(a);b=np.array(b);v=b-a;L2=v@v+1e-6
                    ys=np.clip(((XX-a[0])*v[0]+(YY-a[1])*v[1])/L2,0,1)
                    dd=(XX-a[0]-ys*v[0])**2+(YY-a[1]-ys*v[1])**2
                    taper=np.sin(np.pi*np.clip((i+ys)/n,0.03,0.97))
                    g=np.exp(-dd/(w*w))*taper
                    f=np.maximum(f,g)
                h+=f*amp*edgefade
            if p["rib"]:
                axis,period=p["rib"]
                coord={"x":XX,"y":YY,"d":d}[axis]
                h+=np.sin(coord*2*np.pi/period)*0.55*edgefade
            if p["crease"]:
                for cx0,cx1,y0,y1 in p["crease"]:
                    cx=cx0+(cx1-cx0)*np.clip((YY-y0)/(y1-y0),0,1)
                    h+=np.maximum(0,1-np.abs(XX-cx)/6)*3.4*((YY>y0)&(YY<y1))*edgefade
            # soft shadow that this layer casts on what is below
            sh=ndi.gaussian_filter(np.roll(np.roll(m.astype(np.float32),6*S,0),2*S,1),5*S)
            occ=np.where(alpha&~m, occ*(1-0.34*sh), occ)
            zbase+=2.0
            hgt=np.where(m,h+zbase,hgt); tone=np.where(m,p["tone"],tone); occ=np.where(m,1.0,occ)
            occ=np.where(m,occ*(0.80+0.20*np.clip(d/14,0,1)),occ)
            alpha|=m
        hs=ndi.gaussian_filter(hgt,1.1*S)
        gy,gx=np.gradient(hs); gx*=S*1.25; gy*=S*1.25
        n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
        def light(v):
            v=np.array(v,np.float32); v/=np.linalg.norm(v); return np.clip(n@v,0,1)
        key=light((-0.55,-0.6,0.62)); fill=light((0.8,0.1,0.55))
        hv=np.array((-0.55,-0.6,1.62),np.float32); hv/=np.linalg.norm(hv)
        spec=np.clip(n@hv,0,1)**14
        shade=0.30+0.74*key+0.20*fill
        # ambient occlusion in fold valleys
        ao=np.clip((hs-ndi.gaussian_filter(hs,9*S))*0.045,-0.22,0.12)
        shade=(shade+ao)*occ*(1.04-0.14*YY/H)
        dist=ndi.distance_transform_edt(alpha)/S
        shade*=0.86+0.14*np.clip(dist/10,0,1)
        dark=np.zeros((HH,WW),np.float32); thread=np.zeros((HH,WW),np.float32)
        for pts in s.stitches:
            dark=np.maximum(dark,line_img(pts,2.4))
            thread=np.maximum(thread,line_img([(x+0.4,y+1.8) for x,y in pts],1.0,dash=5))
        a=ndi.gaussian_filter(alpha.astype(np.float32),0.8)
        return dict(shade=shade,spec=spec,tone=tone,dark=dark*alpha,thread=thread*alpha,a=a)

def texture(kind,rng):
    fine=ndi.gaussian_filter(rng.standard_normal((HH,WW)).astype(np.float32),0.8)
    if kind=="jersey": return 1+fine*0.055+np.sin(XX*2*np.pi/2.6)*0.012
    if kind=="slub": return 1+fine*0.05+noise(rng,50,3)*0.035
    if kind=="poplin": return 1+fine*0.03+np.sin(YY*2*np.pi/2.2)*0.01
    if kind=="oxford": return 1+fine*0.04+np.sin(XX*2*np.pi/3.2)*np.sin(YY*2*np.pi/3.2)*0.06
    if kind=="twill": return 1+fine*0.04+np.sin((XX+YY)*2*np.pi/3.4)*0.035
    if kind=="denim": return 1+fine*0.11+np.sin((XX+YY*1.3)*2*np.pi/4)*0.06+noise(rng,4,46)*0.06
    return 1+fine*0.04

def colorize(g,geo,key,fabric,pattern,wash,path,rng):
    base=np.array(COLORS[key],np.float32)/255
    col=np.broadcast_to(base,(HH,WW,3)).copy()
    lum=base@np.array([.3,.59,.11])
    contrast=np.array([1,1,1],np.float32) if lum<0.55 else np.array([0.15,0.17,0.22],np.float32)
    def mix(m,c,k): 
        nonlocal col
        col=col+(c-col)*(m*k)[...,None]
    if pattern=="stripe":
        u=(XX%15); mix((u<2.2).astype(np.float32),contrast,0.42); mix(((u>5)&(u<6)).astype(np.float32),contrast,0.22)
    if pattern=="check":
        a=((XX%34)<12).astype(np.float32); b=((YY%34)<12).astype(np.float32)
        mix(a,contrast,0.14); mix(b,contrast,0.14)
        mix((((XX%34)>22)&((XX%34)<23.2)).astype(np.float32),contrast,0.3)
        mix((((YY%34)>22)&((YY%34)<23.2)).astype(np.float32),contrast,0.3)
    if wash:
        f=np.zeros((HH,WW),np.float32)
        for cx,cy,rx,ry,k in wash: f=np.maximum(f,k*np.exp(-(((XX-cx)/rx)**2+((YY-cy)/ry)**2)))
        f*=1+noise(rng,7,3)*0.35
        mix(np.clip(f,0,1),np.minimum(base*1.55+0.20,0.92),0.75)
    col*=(texture(fabric,rng)*geo["tone"])[...,None]
    sh=geo["shade"]
    gain=1.0 if lum<0.6 else 0.93
    out=col*(sh*gain)[...,None]
    sheen=(0.10 if lum<0.3 else 0.045)
    out+= (geo["spec"]*sheen + np.clip(sh-0.55,0,1)*(0.09 if lum<0.25 else 0.0))[...,None]
    out*=(1-0.30*geo["dark"]*(0.6 if lum<0.25 else 1))[...,None]
    tc=np.array([.80,.58,.28]) if fabric=="denim" else np.clip(base*(1.55 if lum<0.5 else 0.72)+(0.10 if lum<0.5 else 0),0,1)
    out+=(tc-out)*(geo["thread"]*(0.8 if fabric=="denim" else 0.55))[...,None]
    img=Image.fromarray((np.dstack([np.clip(out,0,1),geo["a"]])*255).astype(np.uint8),"RGBA")
    d=ImageDraw.Draw(img)
    for x,y,r,metal in g.buttons:
        x*=S;y*=S;r*=S
        c=(184,160,110) if metal else tuple(int(v*255) for v in np.clip(base*0.55 if lum>0.5 else base*1.2+0.14,0,1))
        d.ellipse([x-r+2,y-r+4,x+r+2,y+r+4],fill=(0,0,0,90))
        d.ellipse([x-r,y-r,x+r,y+r],fill=c+(255,),outline=tuple(int(v*.6) for v in c)+(255,),width=2)
        d.arc([x-r*.65,y-r*.65,x+r*.65,y+r*.65],170,300,fill=tuple(min(255,int(v*1.4+40)) for v in c)+(255,),width=3)
        if not metal:
            for dx in (-.28,.28): d.ellipse([x+dx*r-2,y-2,x+dx*r+2,y+2],fill=(25,22,20,255))
    img.resize((W,H),Image.LANCZOS).save(path,"WEBP",quality=80,method=5,alpha_quality=90)
