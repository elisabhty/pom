"""Pom en haute définition : calm.png agrandi deux fois (scripts/agrandit.py), visage effacé (l'appli dessine les yeux et la bouche)."""
import cv2, numpy as np, sys, os
from PIL import Image
HD=sys.argv[1] if len(sys.argv)>1 else 'hd/'; P='public/pom/'; K=2; OUT=1536
def premul(im): f=im.astype(np.float32); f[...,:3]*=f[...,3:]/255; return f
def unpremul(f): a=np.maximum(f[...,3:],1e-3); g=f.copy(); g[...,:3]=np.clip(g[...,:3]/a*255,0,255); return np.clip(g,0,255).astype(np.uint8)
calm=cv2.imread(HD+'x2-calm.png',-1); b0=cv2.imread('art-src/bald.png',-1)
s=(595.7-421.9)/(615.5-410.0); cx,cy=(421.9+595.7)/2,(560.5+557.4)/2; bx,by=(410+615.5)/2,(495.2+492.6)/2; M=np.float32([[s*K,0,(cx-s*bx)*K],[0,s*K,(cy-s*by)*K]]); bald=unpremul(cv2.warpAffine(premul(b0),M,(1024*K,1024*K),flags=cv2.INTER_CUBIC))
def clean(im):
    m=np.zeros(im.shape[:2],np.uint8)
    for x,y in((421.9,560.5),(595.7,557.4)): cv2.ellipse(m,(round(x*K),round(y*K)),(33*K,43*K),0,0,360,255,-1)
    cv2.ellipse(m,(509*K,588*K),(34*K,19*K),0,0,360,255,-1); bgr=im[...,:3].astype(np.float32); keep=(m==0).astype(np.float32); acc=np.zeros_like(bgr); w=np.zeros(m.shape,np.float32)
    for sg,q in((10*K,1.0),(22*K,.12),(45*K,.02)): k=cv2.GaussianBlur(keep,(0,0),sg); acc+=cv2.GaussianBlur(bgr*keep[...,None],(0,0),sg)*q; w+=k*q
    fill=acc/np.maximum(w,1e-5)[...,None]; rng=np.random.default_rng(3); fill+=cv2.GaussianBlur(rng.normal(0,2.6,m.shape).astype(np.float32),(0,0),1.2)[...,None]
    f=cv2.GaussianBlur((cv2.dilate(m,np.ones((9,9),np.uint8))>0).astype(np.float32),(0,0),2*K)[...,None]; r=im.copy(); r[...,:3]=np.clip(bgr*(1-f)+fill*f,0,255); return r
def save(im,n,w,q=88): i=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)).resize((w,w),Image.LANCZOS); i.save(P+n+'.webp','WEBP',quality=q,method=6,alpha_quality=88); print(n,i.size,os.path.getsize(P+n+'.webp')//1024,'Ko')
save(clean(calm),'full',OUT); save(clean(bald),'bald',OUT,84); save(calm,'calm',1024,86)
