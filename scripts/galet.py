# Des galets polis : forme lissée, lumière chaude du soleil rasant, ombre propre, grain de pierre. Le mot est gravé par l'appli.
import numpy as np, cv2
from PIL import Image
W,Hh=1240,520
def nz(seed,oct,base,h=Hh,w=W):
    g=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1;t=0
    for k in range(oct): nx,ny=int(base*2**k*w/h)+3,base*2**k+3; o+=a*cv2.resize(g.normal(0,1,(ny,nx)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); t+=a; a*=.55
    return o/t
PAL=[((240,229,214),(214,200,186)),((214,214,226),(182,184,202)),((238,216,208),(212,186,180)),((214,221,204),(184,194,174)),((246,239,228),(222,211,197)),((202,208,224),(170,178,200)),((230,220,236),(200,188,210)),((228,219,200),(198,188,168))]
yy,xx=np.mgrid[0:Hh,0:W].astype(np.float32)
def stone(i):
    r=np.random.default_rng(40+i); cx,cy=W/2,Hh/2-14; a,b=W*.468,Hh*.405
    th=np.arctan2((yy-cy)/b,(xx-cx)/a); ph=r.uniform(0,6.28,5); wob=1+.022*np.cos(2*th+ph[0])+.026*np.cos(3*th+ph[1])+.013*np.cos(4*th+ph[2])+.007*np.cos(5*th+ph[3])
    p=2.35; rad=(np.abs((xx-cx)/a)**p+np.abs((yy-cy)/b)**p)**(1/p)/wob; h=np.clip(1-rad**2.6,0,1)**.34
    h=(cv2.GaussianBlur(h.astype(np.float32),(0,0),15)+nz(100+i,2,2)*.0035).astype(np.float32)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=5)/16*62; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=5)/16*62; n=np.dstack([-gx,-gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    sun=np.array([.52,-.62,.60]); sun/=np.linalg.norm(sun); lam=np.clip((n*sun).sum(2)*.40+.60,0,1)**1.05; up=np.clip(-n[...,1]*.5+.5,0,1); dn=1-up
    c0,c1=[np.array(c,np.float32)/255 for c in PAL[i%8]]; v=nz(200+i,5,2); v2=nz(300+i,2,60); m=np.clip(.34+v*.34,0,1)[...,None]; alb=c0*(1-m)+c1*m; alb=alb*(1+v2[...,None]*.018)
    sp=nz(400+i,1,150); alb=alb*(1-np.clip((sp-1.75)*.5,0,.20)[...,None])+np.clip((-sp-2.0)*.5,0,.14)[...,None]
    veine=np.exp(-((yy-cy-(np.sin(xx/W*3.1+ph[4])*Hh*.10+nz(500+i,3,2)*26)-Hh*(.10 if i%2 else -.14))/5.5)**2)*np.clip(.55+nz(600+i,2,2)*.7,0,1); alb=alb+(np.array([.99,.97,.95])-alb)*(veine*.42*(1 if i%3 else 0))[...,None]
    light=lam[...,None]*np.array([.98,.92,.84])*.86+up[...,None]*np.array([.20,.21,.27])+dn[...,None]*np.array([.17,.17,.13]); ao=np.clip((1-rad)*7,0,1)**.5; low=np.clip((yy-cy)/b,0,1)**3; light*=(1-.16*low*(1-ao*.35))[...,None]
    hv=sun+np.array([0,0,1]); hv/=np.linalg.norm(hv); spec=np.clip((n*hv).sum(2),0,1)**60*.05+np.clip((n*hv).sum(2),0,1)**9*.05; rim=(np.clip(1-n[...,2],0,1)**2.2)*np.clip(n[...,0]*.8-n[...,1]*.6,0,1)*.9
    c=alb*light+spec[...,None]*np.array([1,.97,.9])+rim[...,None]*np.array([1.0,.80,.58])*.42; c=1-(1-np.clip(c*1.09,0,1.08))*1.0; c=c/(1+c*.10)*1.10
    al=np.clip((1-rad)*a/2.2,0,1); o=np.dstack([np.clip(c[...,::-1],0,1)*255,al*255]); return cv2.resize(o,(620,260),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    for i in range(8): Image.fromarray(cv2.cvtColor(stone(i).clip(0,255).astype(np.uint8),cv2.COLOR_BGRA2RGBA)).resize((560, 235),Image.LANCZOS).save(f'public/art/galet{i}.webp','WEBP',quality=86,method=6)
