# Une vraie bulle de savon : film mince (interférences), Fresnel, reflet du ciel. Rendue une fois, transparente.
import numpy as np, cv2
from PIL import Image
N=1024; S=N
yy,xx=np.mgrid[0:S,0:S].astype(np.float32); R=S*.487; x=(xx-S/2+.5)/R; y=(yy-S/2+.5)/R; r2=x*x+y*y; ins=r2<1; z=np.sqrt(np.clip(1-r2,0,1))
def fbm(seed,oct=5,base=2):
    g=np.random.default_rng(seed); o=np.zeros((S,S),np.float32); a=1
    for k in range(oct): n=base*2**k; q=g.normal(0,1,(n+3,n+3)).astype(np.float32); o+=a*cv2.resize(q,(S,S),interpolation=cv2.INTER_CUBIC); a*=.5
    return o/1.6
# le film coule vers le bas et tourbillonne
w1,w2=fbm(3,3,1),fbm(8,3,1); mx=np.clip(xx+w1*90,0,S-1).astype(np.float32); my=np.clip(yy+w2*90,0,S-1).astype(np.float32); sw=cv2.remap(fbm(33,3,1),mx,my,cv2.INTER_LINEAR)
sw=cv2.GaussianBlur(sw,(0,0),26); d=300+150*(y*.5+.5)+46*sw                       # épaisseur en nm
n=1.34; sin2=np.clip(1-z*z,0,1)/n**2; ct=np.sqrt(1-sin2); r0=((z-n*ct)/(z+n*ct+1e-6))**2; r1=((n*z-ct)/(n*z+ct+1e-6))**2; F=(r0+r1)/2
lam=np.array([612,549,464],np.float32); ph=2*np.pi*n*d[...,None]*ct[...,None]/lam; film=4*F[...,None]*np.sin(ph)**2/(1+F[...,None])**2*1.0
# environnement : ciel d'aube au-dessus, lumière au ras de l'horizon, herbe en dessous
def env(rx,ry,rz):
    e=-ry; t=np.clip(e*.5+.5,0,1)[...,None]; sky=np.array([1.0,.86,.76])*(1-np.clip((t-.5)*2,0,1))+np.array([.78,.87,1.12])*np.clip((t-.5)*2,0,1); gr=np.array([.50,.62,.36]); c=np.where(t>.5,sky,gr*(t*2)**.6+np.array([1,.86,.74])*(t*2)**6*.6)
    s=np.exp(-((rx-.62)**2+(ry-.02)**2)/.05)[...,None]; return c+s*np.array([.55,.40,.22])
rx,ry,rz=2*z*x,2*z*y,2*z*z-1; front=env(rx,ry,rz); back=env(-rx*.9,-ry*.9,-rz)
rho=np.sqrt(r2)
lumf=film.mean(-1,keepdims=True); film=lumf+(film-lumf)*.62                # irisation douce
edge=np.clip((rho-.52)/.48,0,1)**1.9
col=film*(front*1.0+back*.55)*(.34+1.75*edge[...,None])
col=np.minimum(col,1.1)
# reflets de fenêtre : un grand croissant en haut à gauche, son inverse en bas à droite
def box(cx,cy,rad,wid,a0,a1,soft):
    ang=np.arctan2(y-cy,x-cx); rr=np.hypot(x-cx,y-cy); m=np.exp(-((rr-rad)/wid)**2); da=np.minimum(np.clip((ang-a0)/soft,0,1),np.clip((a1-ang)/soft,0,1)); da=da*da*(3-2*da); return m*da
hi=box(0,0,.775,.046,-2.72,-2.02,.42)*.92+box(0,0,.775,.034,-1.90,-1.80,.06)*.60+np.exp(-((x+.30)**2/.10+(y+.62)**2/.022))*.16
lo=box(0,0,.83,.024,.34,1.10,.36)*.42+np.exp(-((x-.34)**2/.16+(y-.66)**2/.03))*.10
glint=np.exp(-((x+.50)**2+(y+.53)**2)/.0011)*.0
spec=(hi+lo+glint)[...,None]*np.array([1,.995,.98])
rim=np.clip((rho-.78)/.22,0,1)**4.6; rimc=np.array([1.0,.97,1.0])
add=col*.80+spec*1.05+rim[...,None]*rimc*.50
# couverture : là où ça brille, la bulle cache un peu le fond
al=np.clip(add.max(-1)*.86+rim*.06+.02,0,.94); aa=np.clip((1-np.sqrt(r2))*R/1.4+.5,0,1); c=np.clip(add/np.maximum(al[...,None],1e-3),0,1); c=c**.92
out=np.dstack([c[...,::-1]*255,al*aa*255]).clip(0,255).astype(np.uint8); out=cv2.resize(out.astype(np.float32),(512,512),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8); Image.fromarray(cv2.cvtColor(out,cv2.COLOR_BGRA2RGBA)).resize((420,420),Image.LANCZOS).save('public/art/bulle.webp','WEBP',quality=88,method=6)
