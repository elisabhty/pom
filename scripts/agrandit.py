"""Agrandit quatre fois les images de art-src, sur le processeur, sans service en ligne : Real-ESRGAN x4plus (licence BSD-3).
   Les poids (RealESRGAN_x4plus.pth) se téléchargent sur la page des versions du projet xinntao/Real-ESRGAN.
   1. python3 scripts/agrandit.py convertit RealESRGAN_x4plus.pth hd/x4plus.onnx 23
   2. python3 scripts/agrandit.py tout hd/x4plus.onnx hd/          (une heure environ sur deux coeurs)
   Ensuite : scripts/monde.py, pom_hd.py et objets_hd.py, avec hd/ en argument, puis scripts/apercus.py."""
import sys, time, zipfile, pickle, numpy as np
SRC='art-src/'
def convertit(src,dst,nb):
    "lit les poids sans torch (lecture restreinte) et écrit le même réseau en ONNX"
    import onnx
    from onnx import helper as H,TensorProto as T,numpy_helper as N
    z=zipfile.ZipFile(src); root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
    class St:
        def __init__(s,dt,key): s.a=np.frombuffer(z.read(root+'data/'+key),dt)
    def rebuild(st,off,size,stride,*_): 
        n=int(np.prod(size)) if size else 1; return st.a[off:off+n].reshape(size).astype(np.float32)
    class U(pickle.Unpickler):
        def persistent_load(s,p): return St({'FloatStorage':np.float32,'HalfStorage':np.float16}[p[1]],p[2])
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2': return rebuild
            if n=='OrderedDict': from collections import OrderedDict; return OrderedDict
            if n in('FloatStorage','HalfStorage'): return n
            raise ValueError(m+'.'+n)
    d=U(z.open(root+'data.pkl')).load(); d=d.get('params_ema') or d.get('params'); print(len(d),'tenseurs')
    nodes=[];init=[];k=0
    def new():
        nonlocal k; k+=1; return f't{k}'
    def conv(x,name,act=True):
        for s in('weight','bias'): init.append(N.from_array(d[f'{name}.{s}'],f'{name}.{s}'))
        o=new(); nodes.append(H.make_node('Conv',[x,name+'.weight',name+'.bias'],[o],kernel_shape=[3,3],pads=[1,1,1,1]))
        if act: p=new(); nodes.append(H.make_node('LeakyRelu',[o],[p],alpha=.2)); return p
        return o
    init.append(N.from_array(np.float32(.2),'c02')); init.append(N.from_array(np.float32([1,1,2,2]),'sc'))
    def add(a,b): o=new(); nodes.append(H.make_node('Add',[a,b],[o])); return o
    def mul(a): o=new(); nodes.append(H.make_node('Mul',[a,'c02'],[o])); return o
    def cat(l): o=new(); nodes.append(H.make_node('Concat',l,[o],axis=1)); return o
    def up(x): o=new(); nodes.append(H.make_node('Resize',[x,'','sc'],[o],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric')); return o
    def rdb(x,n):
        l=[x]
        for i in range(1,5): l.append(conv(cat(l) if i>1 else x,f'{n}.conv{i}'))
        return add(mul(conv(cat(l),f'{n}.conv5',False)),x)
    f=conv('x','conv_first',False); b=f
    for i in range(nb):
        y=b
        for j in(1,2,3): y=rdb(y,f'body.{i}.rdb{j}')
        b=add(mul(y),b)
    f=add(f,conv(b,'conv_body',False)); f=conv(up(f),'conv_up1'); f=conv(up(f),'conv_up2'); f=conv(f,'conv_hr'); f=conv(f,'conv_last',False)
    g=H.make_graph(nodes,'esr',[H.make_tensor_value_info('x',T.FLOAT,[1,3,'h','w'])],[H.make_tensor_value_info(f,T.FLOAT,[1,3,'H','W'])],init)
    m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]); m.ir_version=9; onnx.save(m,dst); print(dst,'ok')
import cv2
def sess(p):
    import onnxruntime as ort; o=ort.SessionOptions(); o.intra_op_num_threads=2; return ort.InferenceSession(p,o,providers=['CPUExecutionProvider'])
def up(s,im,tile=256,pad=16):
    """im : BGR float 0..1"""
    h,w=im.shape[:2]; out=np.zeros((h*4,w*4,3),np.float32); src=cv2.copyMakeBorder(im,pad,pad,pad,pad,cv2.BORDER_REFLECT_101)[...,::-1]
    for y in range(0,h,tile):
        for x in range(0,w,tile):
            th,tw=min(tile,h-y),min(tile,w-x); t=src[y:y+th+2*pad,x:x+tw+2*pad].transpose(2,0,1)[None].astype(np.float32).copy(); r=s.run(None,{'x':t})[0][0].transpose(1,2,0)[...,::-1]
            out[y*4:(y+th)*4,x*4:(x+tw)*4]=r[pad*4:(pad+th)*4,pad*4:(pad+tw)*4]
    return np.clip(out,0,1)
def decor(s,n,d):
    t=time.time(); im=cv2.imread(SRC+n,-1)[...,:3].astype(np.float32)/255; o=up(s,im); cv2.imwrite(d+'x4-'+n,(o*255+.5).astype(np.uint8)); print(n,o.shape,round(time.time()-t),'s',flush=True)
def fond(im):
    a=im[...,3:]; m=(a>.02).astype(np.float32); c=im[...,:3]*m; fill=c.copy(); w=m[...,0]
    for sg in(2,6,18,60): q=cv2.GaussianBlur(w,(0,0),sg)[...,None]; f=cv2.GaussianBlur(c,(0,0),sg)/np.maximum(q,1e-4); ok=(w>0)[...,None]; fill=np.where(ok|(fill.sum(-1,keepdims=True)>0),fill,np.where(q>1e-3,f,0))
    return np.clip(fill,0,1)
def objets(s,n,d):
    t=time.time(); im=cv2.imread(SRC+n,-1).astype(np.float32)/255; col=up(s,fond(im)); a=cv2.resize(im[...,3],None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); a=cv2.GaussianBlur(a,(0,0),1.2); e=np.clip((a-.5)/.52+.5,0,1); e=e*e*(3-2*e); o=np.dstack([col,e]); cv2.imwrite(d+'x4-'+n,(o*255+.5).clip(0,255).astype(np.uint8)); print(n,o.shape,round(time.time()-t),'s',flush=True)
def pom(s,n,d,box=(150,60,874,980)):
    t=time.time(); im=cv2.imread(SRC+n,-1).astype(np.float32)/255; x0,y0,x1,y1=box; q=im[y0:y1,x0:x1]; col=up(s,fond(q)); a=up(s,np.repeat(q[...,3:],3,2)).mean(-1,keepdims=True); a=np.clip((a-.012)/.975,0,1); full=cv2.resize(im,(4096,4096),interpolation=cv2.INTER_CUBIC).clip(0,1); full[y0*4:y1*4,x0*4:x1*4]=np.concatenate([col,a],-1); full=cv2.resize(full,(2048,2048),interpolation=cv2.INTER_AREA); cv2.imwrite(d+'x2-'+n,(full*255+.5).astype(np.uint8)); print(n,full.shape,round(time.time()-t),'s',flush=True)
if __name__=='__main__':
    if sys.argv[1]=='convertit': convertit(sys.argv[2],sys.argv[3],int(sys.argv[4]))
    else:
        s,d=sess(sys.argv[2]),sys.argv[3].rstrip('/')+'/'
        for n in ('dawn.png','night.png'): decor(s,n,d)
        pom(s,'calm.png',d)
        for n in ('signes.png','episodes.png','plants.png'): objets(s,n,d)
