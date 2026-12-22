"""Un seul décor très haut : la prairie en bas, le ciel au-dessus. Quatre heures du jour, calculées à partir de dawn.png et night.png.
   Découpe aussi les planches des signes et des épisodes."""
import numpy as np, cv2, os
from PIL import Image
S='art-src/'; A='public/art/'; W,H,UP=720,1280,760
def load(n): return cv2.cvtColor(cv2.imread(S+n),cv2.COLOR_BGR2RGB).astype(np.float32)/255
lum=lambda c:(c*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True)
def grad(stops,h=H):
    y=np.linspace(0,1,h); p=[s[0] for s in stops]; c=np.array([s[1] for s in stops],np.float32); return np.stack([np.interp(y,p,c[:,k]) for k in range(c.shape[1])],1).astype(np.float32)[:,None,:]
hx=lambda s:[int(s[i:i+2],16)/255 for i in (1,3,5)]
def sat(c,s,b): l=lum(c); return np.clip((l+(c-l)*s)*b,0,1)
def mult(c,g,o): a=g[...,3:]*o if g.shape[-1]==4 else o; return c*(1-a)+c*g[...,:3]*a
def color(c,g,o): a=g[...,3:]*o; t=g[...,:3]; x=t+(lum(c)-lum(t)); return c*(1-a)+np.clip(x,0,1)*a
def over(c,g): return c*(1-g[...,3:])+g[...,:3]*g[...,3:]
d=load('dawn.png'); n=load('night.png')
day=sat(d,1.05,1.04); day=mult(day,grad([(0,hx('#5aa8ff')+[1]),(.34,hx('#9fd0ff')+[1]),(.5,hx('#dff0ff')+[1]),(.62,[.86,.94,1,0]),(1,[.86,.94,1,0])]),.62); day=color(day,grad([(0,[.51,.745,1,.85]),(.34,[.745,.87,1,.7]),(.5,[.94,.97,1,.5]),(.6,[1,1,1,0]),(1,[1,1,1,0])]),.9)
eve=sat(d,1.12,.9); eve=mult(eve,grad([(0,hx('#7a6fd0')),(.4,hx('#e79bb0')),(.54,hx('#ffb27a')),(1,hx('#b98a86'))]),.6); eve=over(eve,grad([(0,[60/255,32/255,92/255,.62]),(.52,[60/255,32/255,92/255,0]),(1,[0,0,0,0])]))
rng=np.random.default_rng(5)
def fbm(h,w,ax,seed):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1; t=0
    for k in range(6):
        gh,gw=max(2,int(3*2**k)),max(2,int(2*2**k/ax)+2); g=r.normal(0,1,(gh,gw)).astype(np.float32); o+=a*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC); t+=a*a; a*=.56
    return o/np.sqrt(t)
def tall(im,top,cl,cla,name,stars=False):
    t=im[:10].mean(0,keepdims=True); t=cv2.GaussianBlur(np.repeat(t,3,0),(0,0),60)[1:2]; m=t.mean(1,keepdims=True); y=np.linspace(0,1,UP,dtype=np.float32)[:,None,None] # 0 en haut
    e=y*y*(3-2*y); g=np.array(top,np.float32)*(1-e)+m*e; k=np.clip((y-.72)/.28,0,1); g=np.repeat(g,W,1)*(1-k)+(np.repeat(t,UP,0))*k*1.0+0*(k)
    f=fbm(UP,W,2.6,9 if stars else 21); a=np.clip((f+.1)/3.2,0,1); a=a*a*(3-2*a); a=cv2.GaussianBlur(a,(0,0),3)[...,None]*cla; band=np.clip(np.sin(np.linspace(0,np.pi,UP,dtype=np.float32)),0,1)[:,None,None]**.7; a*=band; g=g*(1-a)+np.array(cl,np.float32)*a
    if stars:
        s=np.zeros((UP,W),np.float32); 
        for _ in range(620): x,yy=rng.integers(2,W-2),int(rng.beta(1,1.5)*(UP-4))+2; s[yy,x]+=rng.pareto(2.2)*.22+.1
        g=g+np.clip(cv2.GaussianBlur(s,(0,0),.65)*2.6+cv2.GaussianBlur(np.clip(s-.8,0,9),(0,0),3)*4,0,1)[...,None]*np.array([1,.97,.9],np.float32)
    o=np.concatenate([g,im],0); # raccord : on lisse la ligne de jonction
    j=UP; z=60; blend=np.linspace(0,1,z,dtype=np.float32)[:,None,None]; mir=im[1:z+1][::-1]; o[j-z:j]=o[j-z:j]*(1-blend)+mir*blend
    o=np.clip(o+rng.normal(0,.0035,o.shape).astype(np.float32),0,1); Image.fromarray((o*255+.5).astype(np.uint8)).save(f'{A}monde-{name}.webp','WEBP',quality=86,method=6); print(name,o.shape,os.path.getsize(f'{A}monde-{name}.webp')//1024,'Ko'); return o
out=[tall(d,hx('#7f9df0'),[1,.93,.93],.42,'morning'),tall(day,hx('#3f8df2'),[1,1,1],.5,'day'),tall(eve,hx('#2a1c5e'),[.93,.55,.66],.3,'evening'),tall(n,hx('#080a24'),[.34,.36,.72],.34,'night',True)]
Image.fromarray((np.concatenate(out,1)*255).astype(np.uint8)).resize((1440,1020)).save('/tmp/shots/_mondes.jpg',quality=88)
# découpe des planches
def cut(sheet,cols,rows,names,size,pre):
    im=cv2.imread(S+sheet,-1); a=(im[...,3]>20).astype(np.uint8); k,l,st,c=cv2.connectedComponentsWithStats(cv2.dilate(a,np.ones((3,3),np.uint8))); H0,W0=a.shape; cell={}
    for i in range(1,k):
        if st[i,4]<60: continue
        cx=st[i,0]+st[i,2]/2; cy=st[i,1]+st[i,3]/2; cell.setdefault((min(rows-1,int(cy/H0*rows)),min(cols-1,int(cx/W0*cols))),[]).append(i)
    for q,nm in enumerate(names):
        ids=cell[(q//cols,q%cols)]; m=np.isin(l,ids)&(im[...,3]>0); ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; g=im[y0:y1,x0:x1].copy(); g[~m[y0:y1,x0:x1]]=0; s=max(g.shape[:2])+6; can=np.zeros((s,s,4),np.uint8); oy,ox=(s-g.shape[0])//2,(s-g.shape[1])//2; can[oy:oy+g.shape[0],ox:ox+g.shape[1]]=g
        i=Image.fromarray(cv2.cvtColor(can,cv2.COLOR_BGRA2RGBA)); i=i.resize((min(size,s*2),)*2,Image.LANCZOS) if s!=size else i; i.save(f'{A}{pre}-{nm}.webp','WEBP',quality=88,method=6,alpha_quality=92); print(pre,nm,s,'→',i.size)
cut('signes.png',4,4,'door bike feather cat umbrella balloon star butterfly key heart bird flower watch plane moon truck'.split(),240,'s')
cut('episodes.png',4,2,'box tag bench stools envelope gate letter cloud'.split(),420,'e')
