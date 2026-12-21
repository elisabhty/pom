"""Prépare les images de Pom, de la prairie, des plantes et des icônes à partir de art-src/.
   - calm / bald : visage effacé (les yeux et la bouche sont dessinés en direct par l'appli), « bald » recalé sur « calm »
   - autres poses : recadrées, webp
"""
import cv2, numpy as np
from PIL import Image
S='art-src/'; P='public/pom/'; A='public/art/'
def rd(n): return cv2.imread(S+n+'.png',-1)
def save(im,path,w=None,q=88):
    i=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA if im.shape[2]==4 else cv2.COLOR_BGR2RGB))
    if w: i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    i.save(path,'WEBP',quality=q,method=6,alpha_quality=92); print(path,i.size)
def premul(im):
    f=im.astype(np.float32); f[...,:3]*=f[...,3:]/255; return f
def unpremul(f):
    a=np.maximum(f[...,3:],1e-3); g=f.copy(); g[...,:3]=np.clip(g[...,:3]/a*255,0,255); return np.clip(g,0,255).astype(np.uint8)

calm=rd('calm'); bald=rd('bald')
# recalage de la tête nue : les yeux tombent exactement au même endroit
s=(595.7-421.9)/(615.5-410.0)
cx,cy=(421.9+595.7)/2,(560.5+557.4)/2; bx,by=(410+615.5)/2,(495.2+492.6)/2
M=np.float32([[s,0,cx-s*bx],[0,s,cy-s*by]])
bald=unpremul(cv2.warpAffine(premul(bald),M,(1024,1024),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC))

def clean_face(im):
    """efface yeux et bouche : remplissage doux depuis la peau autour"""
    m=np.zeros(im.shape[:2],np.uint8)
    for x,y in((421.9,560.5),(595.7,557.4)): cv2.ellipse(m,(round(x),round(y)),(33,43),0,0,360,255,-1)
    cv2.ellipse(m,(509,588),(34,19),0,0,360,255,-1)
    bgr=im[...,:3].astype(np.float32); keep=(m==0).astype(np.float32)
    # interpolation lisse (gauss normalisé), à plusieurs échelles, puis fondu
    out=bgr.copy(); acc=np.zeros_like(bgr); wacc=np.zeros(m.shape,np.float32)
    for sg,w in((10,1.0),(22,.12),(45,.02)):
        k=cv2.GaussianBlur(keep,(0,0),sg); c=cv2.GaussianBlur(bgr*keep[...,None],(0,0),sg)
        acc+=c*w; wacc+=k*w
    fill=acc/np.maximum(wacc,1e-5)[...,None]
    rng=np.random.default_rng(3); fill+=cv2.GaussianBlur(rng.normal(0,2.2,m.shape).astype(np.float32),(0,0),1.0)[...,None]
    f=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),2.2)[...,None]; f=np.maximum(f,(m>0)[...,None]*0.0)
    big=cv2.dilate(m,np.ones((5,5),np.uint8)); f=cv2.GaussianBlur((big>0).astype(np.float32),(0,0),2)[...,None]
    out=bgr*(1-f)+fill*f
    r=im.copy(); r[...,:3]=np.clip(out,0,255); return r
save(clean_face(calm),P+'full.webp',q=90); save(clean_face(bald),P+'bald.webp',q=90)
save(calm,P+'calm.webp',720)
for n in ('wave','joy','listen','write','sleep'): save(rd(n),P+n+'.webp',720)
# une graine seule, prise à côté de « wave » (la plus grande)
w=rd('wave'); a=w[...,3]
k,l,st,c=cv2.connectedComponentsWithStats((a>12).astype(np.uint8))
o=sorted(range(1,k),key=lambda i:-st[i,4])[1:4]
for j,i in enumerate(o):
    x,y,ww,hh,_=st[i]; g=w[y-3:y+hh+3,x-3:x+ww+3].copy(); g[...,3][l[y-3:y+hh+3,x-3:x+ww+3]!=i]=0
    save(g,P+f'seed{j}.webp')
save(rd('dawn'),A+'dawn.webp',q=90); save(rd('night'),A+'night.webp',q=90)
def comps(n,k0,pad=6,groups=None):
    im=rd(n); a=(im[...,3]>14).astype(np.uint8); a=cv2.dilate(a,np.ones((9,9),np.uint8))
    k,l,st,c=cv2.connectedComponentsWithStats(a); idx=sorted(range(1,k),key=lambda i:-st[i,4])[:k0]
    return im,l,st,idx
im,l,st,idx=comps('plants',5); idx.sort(key=lambda i:st[i,0])
base=max(st[i,1]+st[i,3] for i in idx); H=base-min(st[i,1] for i in idx)
W=max(st[i,2] for i in idx)
for j,i in enumerate(idx):
    x,y,ww,hh,_=st[i]; can=np.zeros((H,W,4),np.uint8); g=im[y:y+hh,x:x+ww].copy(); g[l[y:y+hh,x:x+ww]!=i]=0
    ox=(W-ww)//2; can[H-(base-y):H-(base-y)+hh,ox:ox+ww]=g; save(can,A+f'plant{j}.webp')
    d=max(ww,hh); c2=np.zeros((d,d,4),np.uint8); c2[d-hh:,(d-ww)//2:(d-ww)//2+ww]=g; save(c2,A+f'chip{j}.webp',180)
im,l,st,idx=comps('themes',6); print([tuple(st[i]) for i in idx])
idx.sort(key=lambda i:(st[i,1]+st[i,3]/2>512,st[i,0]))
for t,i in zip(('work','love','money','self','home','travel'),idx):
    x,y,ww,hh,_=st[i]; d=max(ww,hh)+8; can=np.zeros((d,d,4),np.uint8); g=im[y:y+hh,x:x+ww].copy(); g[l[y:y+hh,x:x+ww]!=i]=0
    oy,ox=(d-hh)//2,(d-ww)//2; can[oy:oy+hh,ox:ox+ww]=g; save(can,A+f'th-{t}.webp',256)
# icône de l'appli : Pom en buste sur ciel d'aube
def icon(size,path):
    N=1024; yy,xx=np.mgrid[0:N,0:N]/N; k=np.clip(((xx-.5)**2+(yy-.42)**2)**.5/.75,0,1)[...,None]; bg=(np.array([112,222,255],np.float32)*(1-k)+np.array([28,172,250],np.float32)*k).astype(np.float32)
    s=1.27; M=np.float32([[s,0,512-s*508],[0,s,600-s*455]]); f=cv2.warpAffine(premul(calm),M,(N,N),flags=cv2.INTER_CUBIC)
    glow=cv2.GaussianBlur(f[...,3],(0,0),60)[...,None]/255; bg=bg+(np.array([225,245,255],np.float32)-bg)*glow*.35
    out=f[...,:3]+bg*(1-f[...,3:]/255); out=np.clip(out,0,255).astype(np.uint8)
    Image.fromarray(out[...,::-1]).resize((size,size),Image.LANCZOS).save(path)
icon(1024,'art-src/icon-1024.png'); icon(180,'public/apple-touch-icon.png'); icon(64,'public/favicon.png')
# aperçu de contrôle
def on(c,im,w=512): f=premul(cv2.resize(im,(w,w),interpolation=cv2.INTER_AREA)); return np.clip(f[...,:3]+np.array(c,np.float32)*(1-f[...,3:]/255),0,255).astype(np.uint8)
cv2.imwrite('/tmp/check.png',np.hstack([on((210,190,160),clean_face(calm)),on((210,190,160),clean_face(bald)),on((90,60,50),clean_face(bald))]))
