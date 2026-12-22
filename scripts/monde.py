"""Un seul décor très haut : la prairie en bas, le ciel au-dessus. Quatre heures du jour, calculées à partir de deux images agrandies
   (scripts/agrandit.py). Sort aussi la couleur de chaque hauteur : Safari prolonge le décor sous ses barres avec elle."""
import numpy as np, cv2, os, json, sys
from PIL import Image
HD=sys.argv[1] if len(sys.argv)>1 else 'hd/'; A='public/art/'; W,H,UP=1440,2560,1520
def load(n): return cv2.resize(cv2.cvtColor(cv2.imread(HD+n),cv2.COLOR_BGR2RGB),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
lum=lambda c:(c*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True)
hx=lambda s:[int(s[i:i+2],16)/255 for i in (1,3,5)]
def grad(stops,h=H):
    y=np.linspace(0,1,h); p=[s[0] for s in stops]; c=np.array([s[1] for s in stops],np.float32); return np.stack([np.interp(y,p,c[:,k]) for k in range(c.shape[1])],1).astype(np.float32)[:,None,:]
def sat(c,s,b=1): l=lum(c); return np.clip((l+(c-l)*s)*b,0,1)
def curve(c,k): c=np.clip(c,0,1); return c*(1-k)+(c*c*(3-2*c))*k          # contraste doux
def mult(c,g,o): a=g[...,3:]*o if g.shape[-1]==4 else o; return c*(1-a)+c*g[...,:3]*a
def color(c,g,o): a=g[...,3:]*o; t=g[...,:3]; x=t+(lum(c)-lum(t)); return c*(1-a)+np.clip(x,0,1)*a
def over(c,g): return c*(1-g[...,3:])+g[...,:3]*g[...,3:]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def soleil(c,x,y,r,col,k): d=((xx-x*W)**2+((yy-y*H)*1.15)**2)**.5/(r*W); g=np.exp(-d*d*2.2)[...,None]*k; return 1-(1-c)*(1-g*np.array(col,np.float32))
def herbe(c,k): m=np.clip((yy/H-.655)/.05,0,1)[...,None]; bas=np.clip((yy/H-.70)/.30,0,1)[...,None]; g=curve(sat(c,.90,.95),.42)*np.array([.93,.985,.90],np.float32)*(1-.26*bas); return c*(1-m*k)+g*m*k       # l'herbe gagne en profondeur
d0=load('x4-dawn.png'); n=load('x4-night.png')
d=sat(curve(d0,.34),1.10,1.0); d=soleil(d,.708,.508,.62,[1,.74,.42],.42); d=herbe(d,.8)
day=sat(d0,1.05,1.04); day=mult(day,grad([(0,hx('#5aa8ff')+[1]),(.34,hx('#9fd0ff')+[1]),(.5,hx('#dff0ff')+[1]),(.62,[.86,.94,1,0]),(1,[.86,.94,1,0])]),.62); day=color(day,grad([(0,[.51,.745,1,.85]),(.34,[.745,.87,1,.7]),(.5,[.94,.97,1,.5]),(.6,[1,1,1,0]),(1,[1,1,1,0])]),.9); day=curve(day,.26); day=soleil(day,.708,.505,.55,[1,.95,.80],.30); day=herbe(day,.9)
eve=sat(curve(d0,.42),1.18,.92); eve=mult(eve,grad([(0,hx('#7a6fd0')),(.4,hx('#e79bb0')),(.54,hx('#ffb27a')),(1,hx('#a87f86'))]),.66); eve=over(eve,grad([(0,[52/255,28/255,92/255,.62]),(.52,[60/255,32/255,92/255,0]),(1,[0,0,0,0])])); eve=herbe(eve,.35); eve=soleil(eve,.708,.512,.58,[1,.52,.30],.46)
nu=curve(n,.18)
rng=np.random.default_rng(5)
def fbm(h,w,ax,seed):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1; t=0
    for k in range(6):
        gh,gw=max(2,int(3*2**k)),max(2,int(2*2**k/ax)+2); g=r.normal(0,1,(gh,gw)).astype(np.float32); o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); t+=a*a; a*=.56
    return o/np.sqrt(t)
T={}
def tall(im,top,mid,cl,cla,name,stars=False,q=82):
    t=im[:20].mean(0,keepdims=True); t=cv2.GaussianBlur(np.repeat(t,3,0),(0,0),120)[1:2]; m=t.mean(1,keepdims=True); y=np.linspace(0,1,UP,dtype=np.float32)[:,None,None]
    e=y*y*(3-2*y); c0,c1=np.array(top,np.float32),np.array(mid,np.float32); g=np.where(y<.5,c0+(c1-c0)*(e*2),c1+(m-c1)*(e*2-1)).astype(np.float32); k=np.clip((y-.72)/.28,0,1); g=np.repeat(g,W,1)*(1-k)+np.repeat(t,UP,0)*k
    f=fbm(UP,W,2.6,9 if stars else 21); a=np.clip((f+.1)/3.2,0,1); a=a*a*(3-2*a); a=cv2.GaussianBlur(a,(0,0),6)[...,None]*cla; band=np.clip(np.sin(np.linspace(0,np.pi,UP,dtype=np.float32)),0,1)[:,None,None]**.7; g=g*(1-a*band)+np.array(cl,np.float32)*a*band
    if stars:
        s=np.zeros((UP,W),np.float32)
        for _ in range(760): x,yq=rng.integers(4,W-4),int(rng.beta(1,1.5)*(UP-8))+4; s[yq,x]+=rng.pareto(2.2)*.22+.1
        g=g+np.clip(cv2.GaussianBlur(s,(0,0),1.05)*6.4+cv2.GaussianBlur(np.clip(s-.8,0,9),(0,0),5)*11,0,1)[...,None]*np.array([1,.97,.9],np.float32)
    o=np.concatenate([g,im],0); z=120; bl=np.linspace(0,1,z,dtype=np.float32)[:,None,None]; o[UP-z:UP]=o[UP-z:UP]*(1-bl)+im[1:z+1][::-1]*bl
    T[name]=[('#%02x%02x%02x'%tuple(int(v) for v in np.clip(o[min(o.shape[0]-1,int(i*o.shape[0]/68)):int((i+1)*o.shape[0]/68)].mean((0,1))*255+.5,0,255))) for i in range(68)]
    o=np.clip(o+rng.normal(0,.0042,o.shape).astype(np.float32),0,1); Image.fromarray((o*255+.5).astype(np.uint8)).save(f'{A}monde-{name}.webp','WEBP',quality=q,method=6); print(name,o.shape,os.path.getsize(f'{A}monde-{name}.webp')//1024,'Ko'); return cv2.resize(o,(360,1020),interpolation=cv2.INTER_AREA)
out=[tall(d,hx('#5f7fe6'),hx('#86a2f3'),[1,.93,.93],.13,'morning'),tall(day,hx('#2f7fe8'),hx('#5aa2f6'),[1,1,1],.20,'day'),tall(eve,hx('#231653'),hx('#4a2f7c'),[.93,.55,.66],.12,'evening'),tall(nu,hx('#070920'),hx('#0f1440'),[.34,.36,.72],.2,'night',True)]
json.dump(T,open('src/ui/teintes.json','w'),separators=(',',':')); Image.fromarray((np.concatenate(out,1)*255).astype(np.uint8)).save('/tmp/shots/_mondes.jpg',quality=90)
