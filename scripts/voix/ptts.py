# Prototype de la boucle Pocket TTS (export navigateur justdataplz) : sert à juger la voix avant de l'écrire en JS.
import json,struct,time,sys,re,numpy as np,onnxruntime as o,soundfile as sf
class TTS:
    def __init__(s,d,voice,threads=1):
        s.b=json.load(open(f'{d}/bundle.json')); so=o.SessionOptions(); so.intra_op_num_threads=threads
        S=lambda n:o.InferenceSession(f'{d}/{n}.onnx',so,providers=['CPUExecutionProvider'])
        s.txt,s.main,s.flow,s.dec=S('text_conditioner'),S('flow_lm_main'),S('flow_lm_flow'),S('mimi_decoder')
        t=json.load(open(f'{d}/tokenizer.json')); s.v={p[0]:(i,p[1]) for i,p in enumerate(t['pieces']) if p[2] in (1,4)}; s.bytes={int(p[0][3:5],16):i for i,p in enumerate(t['pieces']) if p[2]==6}; s.mx=max(map(len,s.v)); s.unk=min(p[1] for p in t['pieces'])-10
        b=open(f'{d}/mimi_init.bin','rb').read(); n=struct.unpack_from('<I',b,4)[0]; p=8; s.m0=[]
        T={0:np.float32,1:np.int64,2:np.bool_,3:np.float16}
        for _ in range(n):
            ty,nd=b[p],b[p+1]; p+=2; dims=struct.unpack_from(f'<{nd}I',b,p); p+=4*nd; nb=struct.unpack_from('<I',b,p)[0]; p+=4; s.m0.append(np.frombuffer(b[p:p+nb],T[ty]).reshape(dims)); p+=nb
        assert p==len(b),(p,len(b))
        s.voice(f'{d}/voices/{voice}.bin')
    def voice(s,f):
        b=open(f,'rb').read(); L,R,H,D=struct.unpack_from('<4I',b,4); a=np.frombuffer(b[20:],np.float16).reshape(L,2,H,R,D); s.vc=a; s.rows=R
    def enc(s,x):
        x='▁'+x.replace(' ','▁'); n=len(x); best=[(-1e9,0,None)]*(n+1); best[0]=(0,0,None)
        for i in range(n):
            if best[i][0]<=-1e9: continue
            for l in range(1,min(s.mx,n-i)+1):
                w=x[i:i+l]
                if w in s.v:
                    c=best[i][0]+s.v[w][1]
                    if c>best[i+l][0]: best[i+l]=(c,i,[s.v[w][0]])
            c=best[i][0]+s.unk
            if c>best[i+1][0]: best[i+1]=(c,i,[s.bytes[z] for z in x[i].encode()])
        r=[]; i=n
        while i>0: r=best[i][2]+r; i=best[i][1]
        return r
    def norm(s,x):
        t=s.b['text']; x=x.strip().replace('\n',' '); x=x.replace('’',"'").replace('‘',"'").replace('“','').replace('”','')  # le modèle anglais ne connaît que l'apostrophe droite
        for a,b in t['replace_characters'].items(): x=x.replace(a,b)
        if t['remove_semicolons']: x=x.replace(';',',')
        x=re.sub(r'\s+',' ',x).strip(); x=re.sub(r'\s+([,.!?])',r'\1',x)
        if t['capitalize_first_letter']: x=x[0].upper()+x[1:]
        if t['append_terminal_punctuation'] and x[-1].isalnum(): x+='.'
        return x
    def say(s,x,temp=.3,seed=0,after=None,steps=1,maxf=500):
        rng=np.random.default_rng(seed); x=s.norm(x); ids=np.array([s.enc(x)],np.int64); C=s.b['capacity']; L=s.b['layers']
        emb=s.txt.run(None,{'token_ids':ids})[0]; K=np.zeros((L,2,1,16,C,64),np.float16); K[:,:,0,:,:s.rows]=s.vc; pos=s.rows; E0=np.zeros((1,0,32),np.float32); T0=np.zeros((1,0,1024),np.float32)
        def step(seq,te):
            nonlocal pos
            f={'sequence':seq,'text_embeddings':te}
            for l in range(L): f[f'state_{3*l}']=K[l,0]; f[f'state_{3*l+1}']=K[l,1]; f[f'state_{3*l+2}']=np.array([pos],np.int64)
            r=s.main.run(None,f); nl=r[2].shape[2]
            for l in range(L): K[l,0][0,:,pos:pos+nl]=r[2+3*l][0]; K[l,1][0,:,pos:pos+nl]=r[3+3*l][0]
            pos+=nl; return r[0],float(r[1][0])
        t0=time.time(); step(E0,emb); cur=np.full((1,1,32),np.nan,np.float32); lat=[]; eos=None
        if after is None: after=3 if len(x.split())<=4 else 1; 
        fe=after+2; n=0
        while n<maxf and pos<C-1:
            c,e=step(cur,T0)
            if e>s.b['eos_threshold'] and eos is None: eos=n
            if eos is not None and n>=eos+fe: break
            z=(rng.standard_normal(32)*np.sqrt(temp)).astype(np.float32)[None]
            for i in range(steps): z=z+s.flow.run(None,{'c':c,'s':np.array([[i/steps]],np.float32),'t':np.array([[(i+1)/steps]],np.float32),'x':z})[0]/steps
            lat.append(z[0]); cur=z[None]; n+=1
        t1=time.time(); st=[a for a in s.m0]; out=[]; names=[i.name for i in s.dec.get_inputs()]
        for k in range(0,len(lat),12):
            f={names[0]:np.array(lat[k:k+12],np.float32)[None]}; f.update(dict(zip(names[1:],st))); r=s.dec.run(None,f); out.append(r[0]); st=r[1:]
        a=np.concatenate(out); t2=time.time(); return a,{'tok':ids.shape[1],'frames':n,'sec':round(len(a)/24000,2),'lm':round(t1-t0,2),'dec':round(t2-t1,2),'eos':eos,'pos':pos}

