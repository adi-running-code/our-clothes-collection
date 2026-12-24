from render import *

def top(seed,cfg):
    g=Garment(seed); r=g.rng
    j=lambda a=4: float(r.uniform(-a,a))
    sh=cfg["shoulder"]; ch=cfg["chest"]; hem=cfg["hem"]; L=cfg["length"]; sl=cfg["sleeve"]; ty=cfg.get("top",120)
    nw=cfg.get("neck",52); long=cfg.get("long",False)
    ap=ty+cfg.get("armpit",180)          # armpit height
    sy=ty+38                              # shoulder point
    # sleeves (behind body)
    if long:
        cuff_x=sh+sl[0]; cuff_y=sl[1]; cw=cfg.get("cuff",40)
        sleeve=[(300+sh-22,sy-14),(300+sh+8,sy+4),(300+sh+36,sy+110),(300+cuff_x+8,cuff_y-90),(300+cuff_x+6,cuff_y,1),
                (300+cuff_x-cw,cuff_y+12,1),(300+cuff_x-cw-12,cuff_y-100),(300+ch+4,ap+86),(300+ch-26,ap-10)]
    else:
        ex,ey=sh+sl[0],sl[1]; iw=cfg.get("cuff",66)
        sleeve=[(300+sh-26,sy-12),(300+sh+10,sy+6),(300+ex-3,ey-8,1),(300+ex-iw*0.93,ey+iw*0.24,1),(300+ch+2,ap+10),(300+ch-30,ap-30)]
    for side in (1,-1):
        P=sleeve if side==1 else flip(sleeve)
        X=(lambda x:x) if side==1 else (lambda x:600-x)
        folds=[(bez((X(300+ch),ap-8),(X(300+sh+18),sy+70),(X(300+sh+34),sy+44+j(12))),7,7)]
        if long:
            for k in range(5):
                y=cuff_y-150+k*30+j(9); x=300+sh+sl[0]-22-(cuff_y-y)*0.12
                folds.append((bez((X(x-30),y-4+j(8)),(X(x),y+14),(X(x+32),y-8+j(9))),5.5,7.5))
        else:
            folds.append((bez((X(300+ch-2),ap+2),(X(300+ch+30),ap-30),(X(300+sh+sl[0]-24),sl[1]-20)),7,5))
        g.part(P,round_=30,folds=folds,tone=0.985)
        if long:
            x1,y1=300+sh+sl[0]+6,sl[1]; x0=x1-cfg.get("cuff",40)-6; y0=y1+12
            band=[(x0-1,y0-30,1),(x1-1,y1-42,1),(x1,y1,1),(x0,y0,1)]
            g.part(band if side==1 else flip(band),round_=8,lift=1.2,wr=.2,tone=0.97)
            g.stitch([(X(x0+2),y0-26),(X(x1-3),y1-38)])
            if cfg["collar"]!="crew": g.buttons.append((X((x0+x1)/2),(y0+y1)/2-14,4.5,False))
        else:
            ex,ey=300+sh+sl[0],sl[1]; iw=cfg.get("cuff",66)
            a=(ex-8,ey-23); b=(ex-iw*0.93-1,ey+iw*0.24-15)
            g.stitch([(X(a[0]),a[1]),(X(b[0]),b[1])],double=True)
    # body
    waist=cfg.get("waist",ch-4)
    bottom=ty+L
    if cfg.get("curved"):
        tail=[(hem,bottom-52),(hem-30,bottom-22),(hem*0.55,bottom-4),(0,bottom+6)]
    else:
        tail=[(hem,bottom-4,1),(hem*0.5,bottom+3),(0,bottom+5)]
    half=[(0,ty+22),(nw*0.7,ty+14),(nw,ty,1),(sh,sy,1),(ch-6,ap-48),(ch,ap),(waist,ap+110)]+tail
    folds=[]
    for side in (1,-1):
        X=lambda dx:300+side*dx
        folds+=[(bez((X(ch-4),ap),(X(ch*0.55),ap+40+j(14)),(X(12+j(18)),ap+128+j(30))),9,5.5),
                (bez((X(ch-2),ap+18),(X(ch*0.7),ap+90),(X(ch*0.34),ap+180+j(30))),8,4.5),
                (bez((X(waist),ap+150+j(20)),(X(ch*0.6),ap+190),(X(16),ap+200+j(24))),9,4),
                (bez((X(sh-10),sy+8),(X(sh*0.62),sy+70),(X(ch*0.5),ap+6)),13,3)]
    g.part(mirror(half),round_=46,folds=folds)
    for side in (1,-1):
        X=lambda dx:300+side*dx
        g.stitch(bez((X(sh-1),sy+2),(X(sh-24),ap-60),(X(ch-3),ap-2)))
        g.stitch([(X(nw+2),ty+5),(X(sh-2),sy+1)])
    if not cfg.get("curved"):
        g.stitch([(300-hem+4,bottom-24),(300-hem*0.5,bottom-18),(300,bottom-16),(300+hem*0.5,bottom-18),(300+hem-4,bottom-24)],double=True)
    else:
        g.stitch([(300+x*(0.985),y-8) for x,y in [(-hem,bottom-52),(-hem+30,bottom-22),(-hem*0.55,bottom-4),(0,bottom+6),(hem*0.55,bottom-4),(hem-30,bottom-22),(hem,bottom-52)]])
    c=cfg["collar"]
    if c in("crew","henley"):
        inner=[(300-nw+4,ty+1,1),(300,ty-9),(300+nw-4,ty+1,1),(300+nw*0.6,ty+22),(300,ty+32),(300-nw*0.6,ty+22)]
        band=[(300-nw-3,ty,1),(300,ty-14),(300+nw+3,ty,1),(300+nw*0.72,ty+30),(300,ty+45),(300-nw*0.72,ty+30)]
        if c=="henley":
            plk=[(286,ty+34,1),(314,ty+34,1),(314,ty+170,1),(286,ty+170,1)]
            g.part(plk,round_=5,wr=.3,lift=1.1)
            g.stitch([(290,ty+46),(290,ty+164),(310,ty+164),(310,ty+46)])
            for k in range(4): g.buttons.append((300,ty+58+k*31,5.5,False))
        g.part(band,round_=6,rib=("x",4.2),wr=.1,tone=0.97)
        g.part(inner,round_=10,wr=.3,tone=0.55)
        g.part([(300-8,ty+4,1),(308,ty+4,1),(308,ty+16,1),(292,ty+16,1)],round_=2,wr=0,tone=1.5)
    else:
        # placket
        g.part([(288,ty+40,1),(312,ty+40,1),(312,bottom+3,1),(288,bottom+3,1)],round_=4,lift=1.2,wr=.6)
        g.stitch([(292,ty+50),(292,bottom)]); g.stitch([(308,ty+50),(308,bottom)])
        n=cfg.get("buttons",6)
        for k in range(n): g.buttons.append((300,ty+66+k*(L-108)/(n-1),5.2,False))
        g.part([(300-nw+2,ty+2,1),(300,ty-12),(300+nw-2,ty+2,1),(300,ty+58,1)],round_=8,wr=.2,tone=0.55)
        stand=[(300-nw-1,ty-2,1),(300,ty-18),(300+nw+1,ty-2,1),(300+nw-6,ty+10),(300,ty-2),(300-nw+6,ty+10)]
        g.part(stand,round_=7,wr=.1,tone=0.96)
        cp=cfg.get("point",62)
        flap=[(300+nw-6,ty-12,1),(300+nw+12,ty+4),(300+nw+22,ty+cp*0.72,1),(300+22,ty+cp,1),(300+3,ty+24),(300+nw*0.55,ty+9)]
        for P in (flap,flip(flap)):
            g.part(P,round_=7,lift=1.15,wr=.15)
            g.stitch([(x-(2 if x>300 else -2),y-4) for x,y in [P[2][:2],P[3][:2]]])
        if cfg.get("button_down"):
            g.buttons+= [(300+32,ty+cp-13,3.5,False),(300-32,ty+cp-13,3.5,False)]
    if cfg.get("pocket"):
        px,py=300+ch*0.22,ap-4
        pk=[(px,py,1),(px+66,py,1),(px+66,py+68,1),(px+33,py+84,1),(px,py+68,1)]
        g.part(pk,round_=4,wr=.7,lift=.8)
        g.stitch([(px+4,py+10),(px+62,py+10)]); g.stitch([(px+4,py+4),(px+4,py+66),(px+33,py+80),(px+62,py+66),(px+62,py+4)])
    return g

def bottom(seed,cfg):
    g=Garment(seed); r=g.rng
    j=lambda a=4: float(r.uniform(-a,a))
    ww=cfg["waist"]; hip=cfg["hip"]; knee=cfg["knee"]; ho=cfg["hem"]; ty=cfg.get("top",78); hy=cfg.get("hemy",700)
    crotch=ty+cfg.get("rise",196); ky=crotch+(hy-crotch)*0.47
    half=[(0,ty+30),(ww-2,ty+26,1),(ww+8,ty+70),(hip,ty+138),(knee[0],ky),(ho[0],hy,1),(ho[1],hy+6,1),(knee[1],ky),(5,crotch),(0,crotch-3)]
    creases=None
    if cfg.get("crease"):
        a=(ho[0]+ho[1])/2; k=(knee[0]+knee[1])/2
        creases=[(300+a*0+ (ww*0.5),300+a,ty+70,hy+8),(300-ww*0.5,300-a,ty+70,hy+8)]
    folds=[]
    for side in (1,-1):
        X=lambda dx:300+side*dx
        for k,(dy,sp) in enumerate([(-22,0.9),(6,0.7),(30,0.5)]):
            folds.append((bez((X(6),crotch+dy*0.4-6),(X(hip*0.45),crotch+dy-8),(X(hip*sp),crotch+dy-42+j(14))),6,5.5 if not creases else 3))
        mid=(knee[0]+knee[1])/2; w=(knee[0]-knee[1])/2
        for k in range(2):
            y=ky-18+k*44+j(14)
            folds.append((bez((X(mid-w*0.8),y+j(8)),(X(mid),y+16+j(8)),(X(mid+w*0.75),y-6+j(8))),6,4 if creases else 6))
        am=(ho[0]+ho[1])/2; aw=(ho[0]-ho[1])/2
        for k in range(cfg.get("stack",2)):
            y=hy-26-k*25+j(7)
            folds.append((bez((X(am-aw*0.9),y+j(9)),(X(am),y+15),(X(am+aw*0.9),y-7+j(9))),5.5,6.5))
    g.part(mirror(half),round_=40,folds=folds,crease=creases,wr=0.55 if creases else 1.0)
    # waistband, loops, fly
    wb=[(300-ww,ty,1),(300,ty+8),(300+ww,ty,1),(300+ww+4,ty+32,1),(300,ty+40),(300-ww-4,ty+32,1)]
    back=[(300-ww+3,ty+1,1),(300,ty-12),(300+ww-3,ty+1,1),(300,ty+10)]
    g.part(back,round_=5,wr=0,tone=0.6)
    g.part(wb,round_=7,wr=.25,lift=1.1)
    g.stitch([(300-ww+2,ty+5),(300,ty+13),(300+ww-2,ty+5)]); g.stitch([(300-ww,ty+28),(300,ty+36),(300+ww,ty+28)])
    if cfg.get("knit"):
        g.part(wb,round_=9,rib=("x",4.6),wr=0,lift=1.15)
        for side in (1,-1):
            x=300+side*9
            g.part([(x-2.5,ty+22,1),(x+2.5,ty+22,1),(x+side*9+2.5,ty+112,1),(x+side*9-2.5,ty+112,1)],round_=2.5,wr=0,lift=2,tone=1.35)
    else:
        for dx in (-ww+22,-ww*0.45,ww*0.45,ww-22):
            g.part([(295+dx,ty-2,1),(305+dx,ty-2,1),(305+dx,ty+40,1),(295+dx,ty+40,1)],round_=3,wr=0,lift=1.3)
        g.buttons.append((300,ty+23,6.5,cfg.get("denim",False)))
        g.stitch([(302,ty+40),(302,crotch-4)]); g.stitch(bez((324,ty+40),(325,crotch-46),(303,crotch-16)),)
    for side in (1,-1):
        X=lambda dx:300+side*dx
        if cfg.get("denim"):
            g.stitch(bez((X(ww*0.42),ty+40),(X(ww*0.55),ty+100),(X(ww+6),ty+104)),double=True)
            g.buttons+=[(X(ww*0.45),ty+48,2.6,True),(X(ww-2),ty+102,2.6,True)]
        else:
            g.stitch([(X(ww*0.68),ty+40),(X(hip-7),ty+134)])
        g.stitch(bez((X(hip-4),ty+136),(X(knee[0]-1),ky),(X(ho[0]-4),hy-4)))
        g.stitch([(X(ho[0]-2),hy-13),(X(ho[1]+2),hy-7)])
        if cfg.get("cargo"):
            cx=(hip+knee[0])/2; y0=ky-92
            pk=[(X(cx-58),y0,1),(X(cx+8),y0-4,1),(X(cx+12),y0+98,1),(X(cx-55),y0+102,1)]
            g.part(pk,round_=12,lift=1.0,wr=.7)
            fl=[(X(cx-61),y0-8,1),(X(cx+11),y0-12,1),(X(cx+12),y0+22,1),(X(cx-60),y0+26,1)]
            g.part(fl,round_=6,wr=.3,lift=1.2)
            g.stitch([(X(cx-56),y0+19),(X(cx+8),y0+15)]); g.stitch([(X(cx-51),y0+30),(X(cx-51),y0+96),(X(cx+7),y0+92),(X(cx+7),y0+24)])
            g.buttons.append((X(cx-24),y0+9,4.5,False))
        if cfg.get("cuffed"):
            g.part([(X(ho[1]-2),hy-20,1),(X(ho[0]+2),hy-26,1),(X(ho[0]+1),hy,1),(X(ho[1]-1),hy+7,1)],round_=5,rib=("x",5),wr=.2)
    wash=None
    if cfg.get("denim"):
        wash=[]
        for side in (1,-1):
            lx=300+side*((hip+5)/2)
            wash+=[(lx,crotch+60,26,100,.55),(300+side*(knee[0]+knee[1])/2,ky+40,20,56,.34)]
    return g,wash
