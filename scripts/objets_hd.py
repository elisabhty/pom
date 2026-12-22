"""Découpe les objets (signes, épisodes, thèmes, plantes) dans les planches agrandies par scripts/agrandit.py."""
import cv2, numpy as np, os, sys
from PIL import Image
HD=sys.argv[1] if len(sys.argv)>1 else 'hd/'; A='public/art/'
def sv(im,n,w,q=86): i=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA)); h=round(i.height*w/i.width); i=i.resize((w,h),Image.LANCZOS); i.save(A+n+'.webp','WEBP',quality=q,method=6,alpha_quality=90); print(n,i.size,os.path.getsize(A+n+'.webp')//1024,'Ko')
def parts(im,small):
    k=im.shape[1]/small; a=cv2.resize(im[...,3],None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); m=cv2.dilate((a>20).astype(np.uint8),np.ones((3,3),np.uint8)); n,l,st,c=cv2.connectedComponentsWithStats(m); return k,n,l,st
def grille(f,cols,rows,names,size,pre):
    if not os.path.exists(HD+f): print('pas encore',f); return
    im=cv2.imread(HD+f,-1); k,n,l,st=parts(im,720); H,W=l.shape; cell={}
    for i in range(1,n):
        if st[i,4]<60: continue
        cx,cy=st[i,0]+st[i,2]/2,st[i,1]+st[i,3]/2; cell.setdefault((min(rows-1,int(cy/H*rows)),min(cols-1,int(cx/W*cols))),[]).append(i)
    for q,nm in enumerate(names):
        m=np.isin(l,cell[(q//cols,q%cols)]); ys,xs=np.where(m); y0,y1,x0,x1=ys.min()-2,ys.max()+3,xs.min()-2,xs.max()+3; y0,x0=max(0,y0),max(0,x0); M=cv2.resize(m[y0:y1,x0:x1].astype(np.uint8),(round((x1-x0)*k),round((y1-y0)*k)),interpolation=cv2.INTER_LINEAR); Y,X=round(y0*k),round(x0*k); g=im[Y:Y+M.shape[0],X:X+M.shape[1]].copy(); M=M[:g.shape[0],:g.shape[1]]; g[M==0]=0; s=max(g.shape[:2])+12; can=np.zeros((s,s,4),np.uint8); oy,ox=(s-g.shape[0])//2,(s-g.shape[1])//2; can[oy:oy+g.shape[0],ox:ox+g.shape[1]]=g; sv(can,f'{pre}-{nm}',size)
grille('x4-signes.png',4,4,'door bike feather cat umbrella balloon star butterfly key heart bird flower watch plane moon truck'.split(),440,'s')
grille('x4-episodes.png',4,2,'box tag bench stools envelope gate letter cloud'.split(),760,'e')
if os.path.exists(HD+'x4-plants.png'):
    im=cv2.imread(HD+'x4-plants.png',-1); k=4; a=cv2.resize(im[...,3],None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); m=cv2.dilate((a>14).astype(np.uint8),np.ones((9,9),np.uint8)); n,l,st,c=cv2.connectedComponentsWithStats(m); idx=sorted(sorted(range(1,n),key=lambda i:-st[i,4])[:5],key=lambda i:st[i,0]); base=max(st[i,1]+st[i,3] for i in idx); H=base-min(st[i,1] for i in idx); W=max(st[i,2] for i in idx)
    for j,i in enumerate(idx):
        x,y,w,h=st[i,:4]; g=im[y*k:(y+h)*k,x*k:(x+w)*k].copy(); mm=cv2.resize((l[y:y+h,x:x+w]==i).astype(np.uint8),(w*k,h*k),interpolation=cv2.INTER_NEAREST); mm=mm[:g.shape[0],:g.shape[1]]; g[mm==0]=0; can=np.zeros((H*k,W*k,4),np.uint8); oy,ox=(H-(base-y))*k,((W-w)//2)*k; can[oy:oy+g.shape[0],ox:ox+g.shape[1]]=g[:can.shape[0]-oy]; sv(can,f'plant{j}',560)
im=cv2.imread('art-src/themes.png',-1); a=cv2.dilate((im[...,3]>14).astype(np.uint8),np.ones((9,9),np.uint8)); n,l,st,c=cv2.connectedComponentsWithStats(a); idx=sorted(range(1,n),key=lambda i:-st[i,4])[:6]; idx.sort(key=lambda i:(st[i,1]+st[i,3]/2>512,st[i,0]))
for t,i in zip(('work','love','money','self','home','travel'),idx):
    x,y,w,h=st[i,:4]; d=max(w,h)+8; can=np.zeros((d,d,4),np.uint8); g=im[y:y+h,x:x+w].copy(); g[l[y:y+h,x:x+w]!=i]=0; oy,ox=(d-h)//2,(d-w)//2; can[oy:oy+h,ox:ox+w]=g; sv(can,'th-'+t,360)
