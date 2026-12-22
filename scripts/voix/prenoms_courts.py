"""Les prénoms très courts sortent mal quand ils sont dits seuls. On les fait dire dans « Hello, Ava. », on vérifie, puis on ne garde que le prénom.
   python3 scripts/voix/prenoms_courts.py en <modèle> <lignes.json> <travail>"""
import sys,os,json,re,difflib,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from ptts import TTS; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
L,MOD,SRC,TMP=sys.argv[1:5]; SR=24000; J=f'{TMP}/{L}.json'; S=json.load(open(J)); todo=[x for x in json.load(open(SRC))[L] if x['k']=='name' and S.get(x['id'],{}).get('r',0)<.8]; print(len(todo),'prénoms',[x['text'] for x in todo])
t=TTS(MOD,{'fr':'estelle','en':'jane'}[L],2); W=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=2); SAY={'Nia':'Neeya','Jose':'Hozay'}; OK={'Leila':['layla','leila','lila'],'Lin':['lynn','lin'],'Nia':['nia','neeya','nea','neya'],'Jose':['jose','josé']}; HI={'fr':'Bonjour, ','en':'Hello, '}[L]
def env(a): w=360; return np.sqrt(np.convolve(a**2,np.ones(w)/w,'same'))
for x in todo:
    n=x['text'].rstrip('.'); best=None
    for s in range(1,7):
        a,_=t.say(HI+SAY.get(n,n)+'.',seed=s,temp=.3); e=env(a); on=np.where(e>max(.006,e.max()*.04))[0]
        if not len(on): continue
        j=on[-1]; z=np.concatenate([a,np.zeros(int(.4*SR),np.float32)]); w=[q for g in W.transcribe(resample_poly(z,2,3).astype(np.float32),language=L,beam_size=2,condition_on_previous_text=False,word_timestamps=True)[0] for q in g.words]
        if len(w)<2: continue
        h=' '.join(q.word.strip() for q in w); r=difflib.SequenceMatcher(None,n.lower(),re.sub(r'[^\w]','',w[-1].word).lower()).ratio(); r=1. if re.sub(r'[^\w]','',w[-1].word).lower() in OK.get(n,[]) else r
        # on coupe au creux du son, juste avant le prénom
        c=int(w[-1].start*SR); lo,hi=max(0,c-int(.11*SR)),min(len(a)-1,c+int(.05*SR)); b=lo+int(np.argmin(e[lo:hi])); y=a[b:min(len(a),j+2600)].copy()
        if not .2*SR<len(y)<1.3*SR: continue
        if best is None or r>best[0]: best=(r,s,y,h)
        if r>=.8: break
    if best is None: print('  rien pour',n); continue
    r,s,y,h=best; v=np.abs(y).max(); e=env(y); g=.105/np.sqrt((y[e>e.max()*.12]**2).mean()); y*=min(8,g); p=np.abs(y).max(); y*=.93/p if p>.93 else 1; y[:240]*=np.linspace(0,1,240); y[-900:]*=np.linspace(1,0,900)
    if r>=.6: np.save(f"{TMP}/{L}/{x['id']}.{90+s}.npy",y.astype(np.float16)); S[x['id']]={'text':x['text'],'seed':90+s,'r':round(r,2)}
    print(' ',n,round(r,2),round(len(y)/SR,2),'s |',h,flush=True)
json.dump(S,open(J,'w'),ensure_ascii=False)
