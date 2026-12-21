"""Musique d'ambiance originale (nappe douce, notes de kalimba, vent), calculée ici : aucun droit à payer."""
import numpy as np, subprocess, wave
from scipy.signal import fftconvolve, butter, sosfilt
sr=44100; D=176; N=sr*D; rng=np.random.default_rng(11); t=np.arange(N)/sr
f=lambda m:440*2**((m-69)/12)
# accords (notes midi), 11 s chacun, en ré majeur, sans tension
P=[[38,50,57,61,66,69],[35,47,54,57,62,69],[43,50,55,59,66,69],[33,45,52,59,61,66]]
L=np.zeros(N);R=np.zeros(N); seg=11.0
for i in range(int(D/seg)+1):
    ch=P[i%4]; a=int(i*seg*sr); n=int((seg+5)*sr); e=min(N,a+n); 
    if a>=N: break
    tt=np.arange(e-a)/sr; env=np.minimum(1,tt/4.5)*np.clip((seg+5-tt)/5,0,1); env=env*env*(3-2*env)
    for j,m in enumerate(ch):
        for det,pan in((-.06,.3),(.05,.7),(0,.5)):
            fr=f(m+det); ph=rng.uniform(0,6.28); s=0
            for h,amp in((1,1),(2,.32),(3,.12),(4,.05)): s=s+amp*np.sin(2*np.pi*fr*h*tt+ph*h)
            s=s*env*(.05 if j else .085)*(1+.15*np.sin(2*np.pi*(.07+.01*j)*tt+ph))
            L[a:e]+=s*(1-pan);R[a:e]+=s*pan
# kalimba : pentatonique, clairsemée
S=[74,76,78,81,83,86,88]; x=5.0
while x<D-9:
    m=S[rng.integers(len(S))]; k=int(rng.choice([1,1,2,3]))
    for q in range(k):
        a=int((x+q*rng.uniform(.38,.62))*sr); n=int(3.2*sr); e=min(N,a+n); tt=np.arange(e-a)/sr; fr=f(m+rng.choice([0,-3,-5,2,4]) if q else m)
        s=(np.sin(2*np.pi*fr*tt)*np.exp(-tt*2.1)+.25*np.sin(2*np.pi*fr*2.98*tt)*np.exp(-tt*7)+.08*np.sin(2*np.pi*fr*5.4*tt)*np.exp(-tt*16))*np.minimum(1,tt/.004)*.10*rng.uniform(.5,1)
        p=rng.uniform(.25,.75); L[a:e]+=s*(1-p);R[a:e]+=s*p
    x+=rng.uniform(3.2,7.5)
# vent très léger
w=rng.normal(0,1,(2,N)); sos=butter(2,[180,900],'band',fs=sr,output='sos'); lfo=.5+.5*np.sin(2*np.pi*t/17+1)*np.sin(2*np.pi*t/29)
W=sosfilt(sos,w,axis=1)*lfo*.018
# réverbération
n=int(4.2*sr); tt=np.arange(n)/sr; lp=butter(1,3800,fs=sr,output='sos')
ir=[sosfilt(lp,rng.normal(0,1,n)*np.exp(-tt*1.35)) for _ in range(2)]; ir=[i/np.sqrt((i**2).sum()) for i in ir]
L2=L*.55+fftconvolve(L,ir[0])[:N]*.75+W[0]; R2=R*.55+fftconvolve(R,ir[1])[:N]*.75+W[1]
X=np.stack([L2,R2],1); X=sosfilt(butter(2,55,'high',fs=sr,output='sos'),X,axis=0)
X*=np.minimum(1,t/3)[:,None]*np.clip((D-t)/8,0,1)[:,None]; X/=np.abs(X).max()/.6
wf=wave.open('/tmp/music.wav','wb'); wf.setnchannels(2);wf.setsampwidth(2);wf.setframerate(sr); wf.writeframes((X*32767).astype('<i2').tobytes()); wf.close()
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/music.wav','-af','loudnorm=I=-31:TP=-6:LRA=7','-ar','44100','-c:a','libmp3lame','-b:a','96k','public/audio/ambiance.mp3'],check=True)
