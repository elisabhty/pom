"""Chaque paysage en quelques centaines d'octets : on le montre flou, dès la première image, en attendant le vrai.
   À relancer après scripts/monde.py. Écrit src/ui/apercus.json et la copie posée dans index.html."""
import base64,io,json,re
from PIL import Image
D={}
for n in ('morning','day','evening','night'):
    b=io.BytesIO(); Image.open(f'public/art/monde-{n}.webp').convert('RGB').resize((30,85),Image.LANCZOS).save(b,'WEBP',quality=62,method=6); D[n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
J=json.dumps(D,separators=(',',':')); open('src/ui/apercus.json','w').write(J)
s=open('index.html').read(); open('index.html','w').write(re.sub(r'/\*apercus\*/.*?/\*fin\*/',lambda m:'/*apercus*/'+J+'/*fin*/',s,flags=re.S))
