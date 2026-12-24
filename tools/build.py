import json,sys,os,zlib
from garments import *
ROOT=os.path.join(os.path.dirname(__file__),"..")
P=json.load(open(os.path.join(ROOT,"src/data/catalog.json")))
TOPS={
 "oversized-tee":dict(shoulder=150,chest=142,hem=140,length=490,sleeve=(58,366),cuff=78,collar="crew",neck=50,top=130,armpit=206),
 "regular-tee":dict(shoulder=122,chest=116,hem=112,length=495,sleeve=(54,330),cuff=60,collar="crew",neck=48,top=128,armpit=176,waist=106),
 "boxy-tee":dict(shoulder=148,chest=148,hem=150,length=408,sleeve=(54,362),cuff=76,collar="crew",neck=54,top=168,armpit=194),
 "henley-tee":dict(shoulder=120,chest=114,hem=110,length=500,sleeve=(50,610),long=True,collar="henley",neck=47,top=118,waist=104),
 "premium-shirt":dict(shoulder=122,chest=116,hem=114,length=520,sleeve=(50,618),long=True,collar="shirt",curved=True,waist=104,top=108,buttons=7),
 "formal-shirt":dict(shoulder=118,chest=110,hem=106,length=522,sleeve=(50,620),long=True,collar="shirt",curved=True,waist=96,top=108,buttons=7,point=72),
 "casual-shirt":dict(shoulder=126,chest=120,hem=118,length=500,sleeve=(56,352),cuff=60,collar="shirt",curved=True,pocket=True,button_down=True,top=118,buttons=6),
 "oversized-shirt":dict(shoulder=150,chest=146,hem=148,length=534,sleeve=(32,610),long=True,cuff=46,collar="shirt",curved=True,pocket=True,top=106,armpit=212),
}
BOTTOMS={
 "baggy-jeans":dict(waist=100,hip=146,knee=(158,28),hem=(146,44),denim=True,stack=4,rise=226),
 "wide-jeans":dict(waist=92,hip=128,knee=(154,24),hem=(182,38),denim=True,stack=1),
 "straight-jeans":dict(waist=96,hip=122,knee=(108,28),hem=(102,38),denim=True,stack=2),
 "formal-pants":dict(waist=94,hip=118,knee=(98,28),hem=(86,36),crease=True,stack=0),
 "cargo-pants":dict(waist=100,hip=134,knee=(138,26),hem=(108,48),cargo=True,cuffed=True,stack=3,rise=214),
 "trousers":dict(waist=96,hip=130,knee=(124,24),hem=(116,42),crease=True,stack=1,rise=210),
 "premium-bottomwear":dict(waist=98,hip=124,knee=(108,30),hem=(78,40),cuffed=True,knit=True,stack=3),
}
def one(prod):
    seed=zlib.crc32(prod["id"].encode())
    cat=prod["category"]
    if cat in TOPS: g=top(seed,TOPS[cat]); wash=None
    else: g,wash=bottom(seed,BOTTOMS[cat])
    geo=g.render()
    for c in prod["colors"]:
        colorize(g,geo,c,prod["fabric"],prod.get("pattern"),wash,f"{ROOT}/public/products/{prod['id']}-{c}.webp",np.random.default_rng(seed+1))
    return prod["id"]
if __name__=="__main__":
    sel=[p for p in P if not sys.argv[1:] or p["id"] in sys.argv[1:]]
    with Pool(2) as pool:
        for i in pool.imap_unordered(one,sel): print(i,flush=True)
