"""Cale les phrases des moments sur les enregistrements et encode les voix (public/audio/voice, src/data/moments.json)."""
import json,re,subprocess,difflib,unicodedata,os
S='art-src/voice/'; O='public/audio/voice/'; os.makedirs(O,exist_ok=True)
W=json.load(open(S+'words.json'))
T={'fr':{
'intro':["Installe-toi. Pose ton téléphone, ou garde-le contre toi.","On inspire ensemble…","et on souffle, tout doucement.","Encore une fois, on inspire…","et on souffle.","Voilà. Maintenant, je te raconte une journée.","C’est la tienne."],
'work':["C’est un mardi.","Tu pousses la porte, et quelqu’un te dit bonjour par ton prénom.","Sur ton bureau, il y a le projet que tu voulais tant.","Tu l’ouvres, et tu sais quoi faire.","À onze heures, tu parles en réunion. Ta voix est posée.","On t’écoute, on note ce que tu dis.","Le soir, tu fermes ton ordinateur à l’heure.","Dans la rue, tu souris sans raison précise.","Tu fais un travail qui te ressemble.","Et ça se voit."],
'love':["C’est un dimanche matin.","Il y a deux tasses sur la table, et de la lumière sur les draps.","Quelqu’un rit dans la cuisine.","Tu n’as rien à prouver, rien à deviner.","On te demande comment tu as dormi, et on écoute ta réponse.","Plus tard, vous marchez sans parler, et le silence est doux.","Une main trouve la tienne, sans y penser.","Tu te sens à ta place.","Tu aimes, et on t’aime. Simplement."],
'money':["C’est la fin du mois.","Tu ouvres ton compte, et ton ventre reste calme.","Tout est payé. Il reste de quoi, et tu sais pour quoi.","Tu mets un peu de côté, comme chaque mois, sans y penser.","À midi, tu invites une amie à déjeuner, et tu regardes à peine l’addition.","Ce n’est pas le chiffre qui te fait sourire. C’est l’espace.","Tu choisis. Tu respires.","L’argent est devenu un outil, posé dans ta main."],
'self':["Tu passes devant un miroir, et tu t’arrêtes.","Pas pour corriger. Pour te dire bonjour.","Tes épaules descendent toutes seules.","Aujourd’hui, tu dis non une fois, sans t’excuser.","Tu dis oui une fois, avec le cœur qui bat.","Quelqu’un te fait un compliment, et tu réponds juste : merci.","Le soir, tu repenses à ta journée. Tu ne cherches pas l’erreur.","Tu te tiens compagnie.","Et c’est une belle compagnie."],
'home':["La clé tourne, et tu connais déjà ce bruit.","L’entrée sent le bois, et un peu le café.","Tu poses ton sac au même endroit que d’habitude.","La lumière du soir traverse la grande pièce jusqu’à tes pieds.","Il y a ton fauteuil, tes livres, la plante que tu as sauvée.","Par la fenêtre, un arbre bouge lentement.","Tu fais le tour, une pièce après l’autre, la main sur les murs.","Ici, tout peut attendre.","Tu es chez toi."],
'travel':["L’air est différent, tu le sens dès la première seconde.","Plus chaud, un peu salé.","Tes chaussures sont pleines de sable, et tu n’as pas regardé l’heure depuis ce matin.","Au marché, tu goûtes un fruit dont tu ne connais pas le nom.","Quelqu’un t’indique le chemin avec les mains, et vous riez.","Le soir, la mer devient rose.","Tu avais imaginé cet endroit cent fois.","Maintenant, il y a ton ombre dessus."],
'turn':["Et maintenant, c’est toi qui le dis."],
'outro':["Garde cette image un instant.","Où est-ce que tu la sens, dans ton corps ?","Respire une dernière fois avec elle.","Et aujourd’hui, fais un petit pas vers elle. Un seul.","À demain."]},
'en':{
'intro':["Get comfortable. Set your phone down, or hold it close.","Let’s breathe in together…","and out, nice and slow.","One more time, in…","and out.","Good. Now let me tell you about a day.","It’s yours."],
'work':["It’s a Tuesday.","You push the door open, and someone says good morning, by name.","On your desk is the project you wanted so badly.","You open it, and you know exactly where to start.","At eleven, you speak up in the meeting. Your voice is steady.","People listen. Someone writes down what you said.","That evening, you close your laptop on time.","Out on the street, you catch yourself smiling.","You do work that feels like you.","And it shows."],
'love':["It’s Sunday morning.","There are two cups on the table, and light across the sheets.","Someone is laughing in the kitchen.","You have nothing to prove, and nothing to decode.","They ask how you slept, and they wait for the answer.","Later, you walk without talking, and the quiet is easy.","A hand finds yours, without thinking about it.","You feel right where you belong.","You love, and you are loved. Simple as that."],
'money':["It’s the end of the month.","You open your account, and your stomach stays calm.","Everything is paid. There’s some left, and you know what it’s for.","You set a little aside, like every month, without thinking twice.","At noon you take a friend to lunch, and you barely look at the check.","It isn’t the number that makes you smile. It’s the room.","You get to choose. You get to breathe.","Money is a tool now, resting in your hand."],
'self':["You walk past a mirror, and you stop.","Not to fix anything. Just to say hi.","Your shoulders drop on their own.","Today you say no once, without apologizing.","You say yes once, with your heart pounding.","Someone gives you a compliment, and all you say is: thank you.","That night, you think back on your day. You don’t go looking for the mistake.","You keep yourself company.","And it’s good company."],
'home':["The key turns, and you already know that sound.","The hallway smells like wood, and a little like coffee.","You drop your bag in its usual spot.","Evening light crosses the big room, all the way to your feet.","There’s your chair, your books, the plant you brought back to life.","Outside the window, a tree moves slowly.","You walk through, one room at a time, your hand along the walls.","In here, everything else can wait.","You’re home."],
'travel':["The air is different. You notice it right away.","Warmer, a little salty.","Your shoes are full of sand, and you haven’t checked the time since this morning.","At the market, you taste a fruit you can’t name.","Someone gives you directions with their hands, and you both laugh.","In the evening, the sea turns pink.","You pictured this place a hundred times.","Now your shadow is standing in it."],
'turn':["And now, you say it."],
'outro':["Hold on to that picture for a moment.","Where do you feel it in your body?","Breathe with it one last time.","And today, take one small step toward it. Just one.","See you tomorrow."]}}
def norm(s): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
out={}
for lg,d in T.items():
    out[lg]={}
    for k,lines in d.items():
        ws=W[f'{lg}-{k}']; cs=[];ct=[]
        for w,a,b in ws:
            n=norm(w)
            for i,c in enumerate(n): cs.append(c); ct.append(a+(b-a)*i/max(1,len(n)))
        txt='';pos=[]
        for l in lines: pos.append(len(txt)); txt+=norm(l)
        sm=difflib.SequenceMatcher(None,txt,''.join(cs),autojunk=False); mp={}
        for a,b,n in sm.get_matching_blocks():
            for i in range(n): mp[a+i]=b+i
        st=[]
        for p in pos:
            q=p
            while q not in mp and q<len(txt)-1: q+=1
            st.append(round(max(0,ct[mp[q]]-.06),2))
        st[0]=min(st[0],.05)
        src=f'{S}{lg}-{k}.src'; dst=f'{O}{lg}-{k}.mp3'
        subprocess.run(['ffmpeg','-y','-v','error','-i',src,'-af','loudnorm=I=-18:TP=-2:LRA=9','-ar','44100','-ac','1','-c:a','libmp3lame','-b:a','80k',dst],check=True)
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',dst],capture_output=True,text=True).stdout)
        assert all(x<y for x,y in zip(st,st[1:])),(lg,k,st)
        out[lg][k]={'dur':round(dur,2),'lines':[[a,l] for a,l in zip(st,lines)]}
        print(lg,k,round(dur,1),st)
json.dump(out,open('src/data/moments.json','w'),ensure_ascii=False,indent=1)
