"""La graine lumineuse de l'accueil : une aigrette de pissenlit, dessinée en vecteurs puis enregistrée en WebP. python3 scripts/graine.py"""
import cairocffi as C, math, random, io
from PIL import Image
S=512; R=random.Random(4); s=C.ImageSurface(C.FORMAT_ARGB32,S,S); g=C.Context(s); cx,cy=S*.5,S*.36; g.set_line_cap(C.LINE_CAP_ROUND)
def glow(x,y,r,c,a):
    p=C.RadialGradient(x,y,0,x,y,r); p.add_color_stop_rgba(0,*c,a); p.add_color_stop_rgba(.4,*c,a*.45); p.add_color_stop_rgba(1,*c,0); g.set_source(p); g.arc(x,y,r,0,7); g.fill()
glow(cx,cy,S*.36,(1,.93,.72),.9)
# la tige et la graine
g.set_source_rgba(.78,.66,.44,1); g.set_line_width(6); g.move_to(cx,cy); g.curve_to(cx+5,cy+90,cx-4,cy+150,cx+2,cy+196); g.stroke()
p=C.LinearGradient(cx-16,0,cx+18,0); p.add_color_stop_rgb(0,.72,.5,.3); p.add_color_stop_rgb(.5,.55,.36,.2); p.add_color_stop_rgb(1,.36,.22,.13); g.set_source(p)
g.move_to(cx+2,cy+176); g.curve_to(cx+20,cy+206,cx+20,cy+246,cx+3,cy+288); g.curve_to(cx-15,cy+246,cx-16,cy+206,cx+2,cy+176); g.fill()
g.set_source_rgba(1,.86,.62,.5); g.set_line_width(3); g.move_to(cx-4,cy+204); g.curve_to(cx-7,cy+226,cx-5,cy+246,cx,cy+262); g.stroke()
# les filaments, en ombrelle : ceux de derrière d'abord
def fil(a,l,z,al):
    ex,ey=cx+math.cos(a)*l,cy+math.sin(a)*l*z; mx,my=cx+math.cos(a+.1)*l*.55,cy+math.sin(a+.1)*l*z*.55-8
    q=C.LinearGradient(cx,cy,ex,ey); q.add_color_stop_rgba(0,1,.98,.9,al); q.add_color_stop_rgba(1,1,1,1,al*.55); g.set_source(q); g.set_line_width(2.3); g.move_to(cx,cy); g.curve_to(mx,my,mx,my,ex,ey); g.stroke()
    for k in range(5):
        u=.5+.1*k; x=cx+(ex-cx)*u; y=cy+(ey-cy)*u; d=(9+6*u); 
        for sg in (-1,1): g.set_source_rgba(1,1,1,al*.55); g.set_line_width(1.3); g.move_to(x,y); g.line_to(x+math.cos(a+sg*.7)*d,y+math.sin(a+sg*.7)*d); g.stroke()
for i in range(58): fil(i/58*2*math.pi+R.random()*.08,S*(.27+R.random()*.055),1,.62)
for i in range(30): fil(i/30*2*math.pi+R.random()*.1,S*(.17+R.random()*.06),.9,.9)
glow(cx,cy,34,(1,.97,.86),1); g.set_source_rgba(1,.99,.95,1); g.arc(cx,cy,9,0,7); g.fill()
b=io.BytesIO(); s.write_to_png(b); im=Image.open(b).convert('RGBA').resize((224,224),Image.LANCZOS); im.save('public/art/graine.webp',quality=88,method=6); bg=Image.new('RGBA',(224*2,224),(150,170,235,255)); bg.paste((40,44,100,255),(224,0,448,224)); bg.alpha_composite(im,(0,0)); bg.alpha_composite(im,(224,0)); bg.convert('RGB').save('/tmp/graine.jpg')
