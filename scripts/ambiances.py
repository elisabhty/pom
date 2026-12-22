"""Les décors sonores (mer, pluie, forêt, ville, feu, nuit), calculés ici et posés sous la musique de Pom : rien à payer, rien à créditer."""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
sr=44100; D=88; N=sr*D; t=np.arange(N)/sr
rng=np.random.default_rng(23)
raw=subprocess.run(['ffmpeg','-v','error','-i','public/audio/ambiance.mp3','-t',str(D),'-ar',str(sr),'-ac','2','-f','f32le','-'],capture_output=True).stdout
M=np.frombuffer(raw,np.float32).reshape(-1,2)[:N].astype(np.float64); M=np.pad(M,((0,N-len(M)),(0,0))); mr=np.sqrt((M**2).mean())
bp=lambda x,a,b,o=2: sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x,axis=0)
lp=lambda x,f,o=2: sosfilt(butter(o,f,'low',fs=sr,output='sos'),x,axis=0)
hp=lambda x,f,o=2: sosfilt(butter(o,f,'high',fs=sr,output='sos'),x,axis=0)
noise=lambda: rng.normal(0,1,(N,2))
def put(o,s,at,pan):
    a=int(at*sr); e=min(N,a+len(s)); 
    if e>a>=0: o[a:e,0]+=s[:e-a]*np.cos(pan*np.pi/2); o[a:e,1]+=s[:e-a]*np.sin(pan*np.pi/2)
def mer():
    o=np.zeros((N,2)); lo=lp(noise(),420); mi=bp(noise(),350,1900); hi=hp(noise(),1800); x=0.
    e=np.zeros(N); f=np.zeros(N)
    while x<D:
        P=rng.uniform(8,12.5); n=int(P*sr); k=np.arange(n)/n; w=np.where(k<.38,(k/.38)**2.2,np.exp(-(k-.38)*4.2)); f1=np.where(k<.36,0,np.exp(-(k-.36)*5.5))*np.minimum(1,np.maximum(0,(k-.36)/.03)); a=int(x*sr); m=min(n,N-a)
        if m>0: g=rng.uniform(.7,1); e[a:a+m]+=w[:m]*g; f[a:a+m]+=f1[:m]*g
        x+=P*rng.uniform(.62,.82)
    return lo*(.35+.5*e)[:,None]+mi*(.08+.42*e)[:,None]+hi*(.02+.34*f)[:,None]
def pluie():
    o=bp(noise(),900,7000)*.16*(1+.18*np.sin(2*np.pi*t/13))[:,None]+lp(noise(),300)*.12
    for _ in range(D*34):
        n=int(.05*sr); u=np.arange(n)/sr; fr=rng.uniform(1700,5200); put(o,np.sin(2*np.pi*fr*u)*np.exp(-u*rng.uniform(110,260))*rng.pareto(3)*.12,rng.uniform(0,D-.1),rng.uniform(0,1))
    for _ in range(D*2):
        n=int(.16*sr); u=np.arange(n)/sr; fr=rng.uniform(480,1100); put(o,np.sin(2*np.pi*(fr*u+fr*.9*u*u))*np.exp(-u*38)*rng.uniform(.05,.22),rng.uniform(0,D-.2),rng.uniform(.1,.9))
    return o
def foret():
    o=bp(noise(),240,1500)*(.10+.06*np.sin(2*np.pi*t/19)*np.sin(2*np.pi*t/7.3))[:,None]
    x=1.5
    while x<D-3:
        base=rng.choice([2500,3000,3500,4200,4800]); pan=rng.uniform(.08,.92); k=int(rng.integers(2,7)); y=x; far=rng.uniform(.25,1); kind=rng.integers(3)
        for _ in range(k):
            d=rng.uniform(.06,.20); n=int(d*sr); u=np.arange(n)/sr; g=np.sin(np.pi*np.arange(n)/n)**1.4
            fr=base*(1+(.22 if kind==0 else -.25)*u/d+(.05*np.sin(2*np.pi*rng.uniform(24,42)*u) if kind==2 else 0)); s=np.sin(2*np.pi*np.cumsum(fr)/sr)*g+.18*np.sin(4*np.pi*np.cumsum(fr)/sr)*g
            put(o,s*.16*far,y,pan); y+=d+rng.uniform(.03,.13)
        x+=rng.uniform(1.0,4.2)
    n=int(1.6*sr); u=np.arange(n)/sr; ir=rng.normal(0,1,n)*np.exp(-u*4.2); ir/=np.sqrt((ir**2).sum()); return np.stack([o[:,c]*.8+fftconvolve(o[:,c],ir)[:N]*.5 for c in (0,1)],1)
def ville():
    o=lp(noise(),260)*.55*(1+.3*np.sin(2*np.pi*t/23))[:,None]
    for q in range(7):
        c=rng.uniform(260,900); s=bp(rng.normal(0,1,N),c*.8,c*1.5); r=rng.uniform(3,5.5); am=np.clip(lp(rng.normal(0,1,N),r,2)*22,0,1.6); sl=np.clip(lp(rng.normal(0,1,N),.35,2)*60,0,1.3); s=s*am*sl*.22; p=rng.uniform(.1,.9); o[:,0]+=s*np.cos(p*np.pi/2); o[:,1]+=s*np.sin(p*np.pi/2)
    for _ in range(26):
        n=int(.5*sr); u=np.arange(n)/sr; f0=rng.uniform(2100,3600); s=sum(a*np.sin(2*np.pi*f0*h*u)*np.exp(-u*dk) for h,a,dk in ((1,1,16),(1.51,.5,24),(2.32,.35,34))); put(o,s*rng.uniform(.015,.06),rng.uniform(0,D-1),rng.uniform(.1,.9))
    return o
def feu():
    o=lp(noise(),180)*.5*(1+.35*np.sin(2*np.pi*t/5.7)*np.sin(2*np.pi*t/3.1))[:,None]+bp(noise(),500,2600)*.035
    for _ in range(D*16):
        n=int(rng.uniform(.004,.03)*sr); s=rng.normal(0,1,n)*np.exp(-np.arange(n)/n*5); put(o,s*min(1.1,rng.pareto(2.4)*.16),rng.uniform(0,D-.1),rng.uniform(.2,.8))
    return o
def nuit():
    o=bp(noise(),200,900)*.05*(1+.5*np.sin(2*np.pi*t/21))[:,None]
    for f,pan,g in ((4150,.2,.05),(4420,.78,.042),(3900,.5,.03)):
        r=rng.uniform(15,19); on=(np.sin(2*np.pi*rng.uniform(.62,.95)*t+rng.uniform(0,6))>.05).astype(float); on=np.convolve(on,np.ones(2200)/2200,'same'); s=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*t),0,1)**1.5*on*g*(1+.4*np.sin(2*np.pi*t/31+f)); o[:,0]+=s*np.cos(pan*np.pi/2); o[:,1]+=s*np.sin(pan*np.pi/2)
    return o
fade=np.minimum(1,t/2.5)*np.clip((D-t)/5,0,1)
for n,f,g in (('mer',mer,1.25),('pluie',pluie,1.05),('foret',foret,.85),('ville',ville,.75),('feu',feu,.9),('nuit',nuit,.62)):
    x=f(); x=x-x.mean(0); x*=mr*g/np.sqrt((x**2).mean()); y=(M*.82+x)*fade[:,None]; y*=min(1,.7/np.abs(y).max())
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','loudnorm=I=-30:TP=-6:LRA=9','-ar',str(sr),'-c:a','libmp3lame','-b:a','80k',f'public/audio/amb-{n}.mp3'],input=y.astype(np.float32).tobytes(),check=True); print(n,flush=True)
