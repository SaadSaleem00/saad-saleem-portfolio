from PIL import Image, ImageDraw
import json
R='/home/user/raw/'; O='/home/user/portfolio/public/work/'
def load(i):
    return Image.open(R+i if i.startswith(('new/','live/')) else R+i+'.png').convert('RGB')
jobs={
 'live-sw-home':('live/sw-home.png',None,[1440,900]),
 'live-sw-home2':('live/sw-home2.png',None,[1440,900]),
 'live-sw-home3':('live/sw-home3.png',None,[1440,900]),
 'live-sw-coll':('live/sw-coll.png',None,[1440,900]),
 'live-sw-prod':('live/sw-prod.png',None,[1440,900]),
 'live-5s-home2':('live/5s-home2.png',None,[1440,900]),
 'live-5s-coll':('live/5s-coll.png',None,[1440,900]),
 'live-5s-prod':('live/5s-prod.png',None,[1440,900]),
 'live-led-home2':('live/led-home2.png',None,[1440,900]),
 'live-led-coll':('live/led-coll.png',None,[1440,900]),
 'live-led-prod':('live/led-prod.png',None,[1440,900]),
 'live-sol-home':('live/sol-home.png',None,[1440,900]),
 'live-sol-home2':('live/sol-home2.png',None,[1440,900]),
 'live-sol-coll':('live/sol-coll.png',None,[1440,900]),
 'live-sol-prod':('live/sol-prod.png',None,[1440,900]),
 'live-5s-home':('live/5s-home.png',None,[1440,900]),
 'live-led-home':('live/led-home.png',None,[1440,900]),
 '5s-home':('new/1.webp',(0,6,1920,1083),[1600,900]),
 '5s-lineup':('new/2.webp',None,[1600,900]),
 '5s-categories':('new/3.webp',None,[1600,900]),
 '5s-collection':('new/4.png',None,[1600,900]),
 '5s-product':('new/5.png',None,[1365,900]),
 '5s-sections':('1IuMvgl2BzmdjZ-jpiP_OUj43YVXUkLhp',(0,58,262,928),[544]),
 '5s-metafields':('13V8nWW0Br68zCFPHIi4QLZeIjlJYv8ty',(770,140,1416,860),[900]),
 'led-home':('1KWAAZCjvShmV5-z0SgejRx1GIwbCvOkM',(245,48,1658,885),[1600,900]),
 'led-partner':('1djU3CHr_VXcbNYeZGH1SW3Ibj9ppAk9a',None,[1200,700]),
 'led-metafields':('121dbUxTYTO8At-dUT9vmz5hVCO0uOGil',(256,0,818,860),[818]),
 'led-tiers':('1q3cE5QlqWw3De06GqbKCkHLK43bRSHo6',None,[752]),
 'led-fields':('1VNEADKMl2HWw0R1FUQXVdNHsnM9iSATB',None,[686]),
 'solar-home':('1IFeSwHBpZYDUNXVNQRN7cN2LQQQwGvPl',None,[1200,700]),
 'rev-led-dash':('1M9WQ8uf2lpjp_Y_MCcgsFLtANRbtB-d6',(240,58,1360,128),[1120]),
 'rev-led-orders':('1VytIX3GwWfE275XKrVpCrViiyfi-H4Ar',None,[1600,640]),
 'rev-5s-orders':('18CUp1Ge0OwWk_y53fn7Cn-rLl_33KAXm',None,[1600,640]),
 'solar-portal':('1ER6ypnf1Y14Fd5yI67ZaUaTIjK4bCPkP',None,[1600,900]),
}
import re
USED=set(re.findall(r'img: "([^"]+)"',open('/home/user/portfolio/lib/content.ts').read()))
jobs={k:v for k,v in jobs.items() if k in USED}
missing=USED-set(jobs); assert not missing, missing
meta={}
for name,(fid,crop,widths) in jobs.items():
    im=load(fid)
    d=ImageDraw.Draw(im)
    if name=='led-partner':   # clear autofilled email/password
        d.rectangle((1005,391,1277,431),fill='white'); d.rectangle((1302,391,1574,431),fill='white')
    if name=='solar-portal':
        d.rectangle((1378,357,1886,393),fill='white'); d.rectangle((1378,449,1886,485),fill='white')
    def pix(box):
        r=im.crop(box); w0,h0=r.size
        r=r.resize((max(1,w0//9),max(1,h0//9)),Image.BILINEAR).resize((w0,h0),Image.NEAREST)
        im.paste(r,box)
    if name=='rev-led-orders': pix((552,145,692,947))
    if name=='rev-5s-orders': pix((552,245,728,953))
    if crop: im=im.crop(crop)
    w,h=im.size; meta[name]={'w':w,'h':h,'widths':[]}
    widths=sorted(set(widths+[640]))
    for W in widths:
        W=min(W,w); r=im.resize((W,round(h*W/w)),Image.LANCZOS)
        r.save(f'{O}{name}-{W}.webp','WEBP',quality=78,method=6)
        meta[name]['widths'].append(W)
json.dump(meta,open('/home/user/portfolio/lib/images.json','w'),indent=1)
print(json.dumps(meta))
