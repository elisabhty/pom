"""Enregistre une fois pour toutes les phrases fixes de Pom, avec la même voix que celle du téléphone (Pocket TTS, Kyutai, CC BY 4.0).
   Coût : 0 €. Chaque phrase est relue par une reconnaissance vocale ; si un mot est mal dit, on recommence avec un autre tirage.
   python3 scripts/voix/enregistre.py fr <dossier du modèle> <lignes.json> <dossier de travail> <dossier de sortie>
"""
import json,sys,os,re,subprocess,difflib,unicodedata,numpy as np,wave,time
from scipy.signal import resample_poly,butter,sosfiltfilt
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ptts import TTS
L,MOD,SRC,TMP,OUT=sys.argv[1:6]; VOICE={'fr':'estelle','en':'jane'}[L]; SR=24000
os.makedirs(f'{TMP}/{L}',exist_ok=True); os.makedirs(f'{OUT}/{L}',exist_ok=True)
J=f'{TMP}/{L}.json'; S=json.load(open(J)) if os.path.exists(J) else {}
lines=json.load(open(SRC))[L]; hp=butter(2,75,'high',fs=SR,output='sos')
def tidy(a):
    a=sosfiltfilt(hp,a).astype(np.float32); w=480; e=np.sqrt(np.convolve(a**2,np.ones(w)/w,'same')); on=np.where(e>max(.006,e.max()*.035))[0]
    if len(on)==0: return a
    i,j=max(0,on[0]-1100),min(len(a),on[-1]+2400); a=a[i:j].copy(); e=e[i:j]; v=e>max(.01,e.max()*.12); r=np.sqrt((a[v]**2).mean()); a*=min(8,.105/r); p=np.abs(a).max(); a*= .93/p if p>.93 else 1
    n=240; a[:n]*=np.linspace(0,1,n); m=720; a[-m:]*=np.linspace(1,0,m); return a
def raw(i,s): return f'{TMP}/{L}/{i}.{s}.npy'
t=None
def make(x,s):
    global t
    f=raw(x['id'],s)
    if os.path.exists(f): return np.load(f)
    if t is None: t=TTS(MOD,VOICE,2)
    a,m=t.say(x['text'],seed=s,temp=.3); a=tidy(a); np.save(f,a.astype(np.float16)); return a
NUM={'11h11':'onze heures onze','11 h 11':'onze heures onze','11:11':'eleven eleven','1':'un' if L=='fr' else 'one','2':'deux' if L=='fr' else 'two','3':'trois' if L=='fr' else 'three','4':'quatre' if L=='fr' else 'four','30':'trente' if L=='fr' else 'thirty','100':'cent','20':'vingt' if L=='fr' else 'twenty','50':'cinquante' if L=='fr' else 'fifty','10':'dix' if L=='fr' else 'ten','5':'cinq' if L=='fr' else 'five'}
def words(x):
    x=x.lower().replace('’',"'").replace('œ','oe').replace('ok','okay' if L=='en' else 'ok').replace('okayay','okay'); 
    for k in ('11h11','11 h 11','11:11'): x=x.replace(k,NUM[k])
    x=re.sub(r"[^\w\s']",' ',x); return [NUM.get(w,w) for w in x.split()]
from faster_whisper import WhisperModel
W=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=2)
def hear(a):
    s,_=W.transcribe(resample_poly(np.asarray(a,np.float32),2,3).astype(np.float32),language=L,beam_size=2,condition_on_previous_text=False); return ' '.join(x.text.strip() for x in s)
def score(x,h): return difflib.SequenceMatcher(None,''.join(words(x)),''.join(words(h))).ratio()
def save(): json.dump(S,open(J,'w'),ensure_ascii=False)
t0=time.time(); todo=[x for x in lines if x['id'] not in S or S[x['id']]['text']!=x['text']]; print(L,len(lines),'phrases,',len(todo),'à faire',flush=True)
# 1. une prise pour tout le monde
for n,x in enumerate(todo):
    make(x,1)
    if n%100==99: print(' prise',n+1,round(time.time()-t0),'s',flush=True)
# 2. relecture par paquets d'une demi-minute, puis on recommence les phrases qui accrochent avec d'autres tirages
def groups(xs,s):
    g,d=[],0
    for x in xs:
        a=np.asarray(make(x,s),np.float32); u=len(a)/SR+.7
        if g and d+u>27: yield g; g,d=[],0
        g.append((x,a)); d+=u
    if g: yield g
def check(xs,s,kind):
    out={}
    for g in groups(xs,s):
        h=words(hear(np.concatenate([np.concatenate([a,np.zeros(int(.7*SR),np.float32)]) for _,a in g]))); w=[]; own=[]
        for k,(x,_) in enumerate(g): q=words(x['text']); w+=q; own+=[k]*len(q)
        ok=[0]*len(g); n=[max(1,own.count(k)) for k in range(len(g))]
        for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,w,h,autojunk=False).get_opcodes():
            if tag=='equal':
                for i in range(i1,i2): ok[own[i]]+=1
            elif tag=='replace':
                for i in range(i1,i2):
                    if any(difflib.SequenceMatcher(None,w[i],z).ratio()>(.8 if kind=='line' else .55) for z in h[j1:j2]): ok[own[i]]+=1
        for k,(x,_) in enumerate(g): out[x['id']]=ok[k]/n[k]
    return out
for kind,seeds in (('line',range(1,17)),('name',range(1,6))):
    left=[x for x in todo if x['k']==kind]; best={}
    for s in seeds:
        if not left: break
        r=check(left,s,kind)
        for x in left:
            if r[x['id']]>best.get(x['id'],(-1,1))[0]: best[x['id']]=(r[x['id']],s)
            v,q=best[x['id']]; S[x['id']]={'text':x['text'],'seed':q,'r':round(v,3)}
        left=[x for x in left if best[x['id']][0]<1]; save(); print(kind,'tirage',s,':',len(left),'à revoir',round(time.time()-t0),'s',flush=True)
    for x in left:  # celles qui restent : réécoutées seules, avec le score fin
        v,q=best[x['id']]; h=hear(make(x,q)); r=score(x['text'],h); S[x['id']]['r']=round(max(v,r),3)
        if r<(.985 if kind=='line' else .8): print('  ',round(r,2),x['text'],'|',h,flush=True)
    save()
# 4. la voix est posée (même ralenti que sur le téléphone), puis fichiers légers et table des durées
D=f'{TMP}/{L}.pose'; os.makedirs(D,exist_ok=True); [os.remove(f'{D}/{f}') for f in os.listdir(D)]; made=[x for x in lines if S[x['id']].get('enc')!=S[x['id']]['seed'] or not os.path.exists(f"{OUT}/{L}/{x['id']}.mp3") or S[x['id']].get('pose')!=1]
for x in made: np.load(raw(x['id'],S[x['id']]['seed'])).astype(np.float32).tofile(f"{D}/{x['id']}.f32")
print(L,subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'ralentir.mjs'),D],check=True,capture_output=True,text=True).stdout.strip(),flush=True)
for x in made:
    m=S[x['id']]; f=f"{OUT}/{L}/{x['id']}.mp3"; a=np.fromfile(f"{D}/{x['id']}.slow.f32",np.float32); m['dur']=round(len(a)/SR,2)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','48k',f],input=a.tobytes(),check=True); m['enc']=m['seed']; m['pose']=1
man={x['id']:S[x['id']]['dur'] for x in lines}; keep={x['id'] for x in lines}
for f in os.listdir(f'{OUT}/{L}'):
    if f.endswith('.mp3') and f[:-4] not in keep: os.remove(f'{OUT}/{L}/{f}')
json.dump(man,open(f'{OUT}/{L}.json','w'),separators=(',',':')); save()
print(L,'fini :',len(man),'fichiers,',round(sum(man.values())/60,1),'min,',round(time.time()-t0),'s',flush=True)
