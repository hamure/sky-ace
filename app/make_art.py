"""앱 아이콘·스플래시·스토어 그래픽 만들기 (직접 그린 원본 도형)"""
import pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
here=pathlib.Path(__file__).parent; res=here/'android/app/src/main/res'; store=here/'store'
PLANE='''<g stroke="#14202e" stroke-width="7" stroke-linejoin="round">
<path d="M70 250 L120 190 L160 190 L190 255 Z" fill="#c42b3a"/>
<path d="M78 252 Q250 215 400 238 Q450 248 452 270 Q445 296 390 300 Q230 312 80 278 Z" fill="#2f7de0"/>
<path d="M255 236 Q300 196 345 236 Z" fill="#bfe9ff"/>
<path d="M205 275 L300 275 L215 380 L165 380 Z" fill="#f2c230"/>
<ellipse cx="455" cy="267" rx="10" ry="68" fill="#e8edf5"/></g>'''
def svg(w,h,body): return f'<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{body}</svg></body></html>'
SKY='<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c5fc0"/><stop offset="1" stop-color="#9fd4f7"/></linearGradient></defs>'
def plane(cx,cy,k): return f'<g transform="translate({cx} {cy}) scale({k}) rotate(-14) translate(-262 -278)">{PLANE}</g>'
def cloud(x,y,r): return f'<g fill="#fff" opacity=".92"><circle cx="{x}" cy="{y}" r="{r}"/><circle cx="{x+r}" cy="{y-r*.4}" r="{r*1.2}"/><circle cx="{x+r*2.1}" cy="{y}" r="{r*.9}"/></g>'
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=br.new_page()
    def shot(path,w,h,body,alpha=True):
        pg.set_viewport_size({'width':w,'height':h}); pg.set_content(svg(w,h,body)); pg.screenshot(path=str(path),omit_background=alpha)
    bg=lambda w,h: SKY+f'<rect width="{w}" height="{h}" fill="url(#s)"/>'
    icon=bg(512,512)+cloud(40,430,48)+cloud(330,130,30)+plane(256,262,1.0)
    shot(store/'icon-512.png',512,512,icon,False)
    for d,k in {'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}.items():
        dd=res/f'mipmap-{d}'; s=int(48*k); f=int(108*k)
        Image.open(store/'icon-512.png').resize((s,s),Image.LANCZOS).save(dd/'ic_launcher.png')
        Image.open(store/'icon-512.png').resize((s,s),Image.LANCZOS).save(dd/'ic_launcher_round.png')
        shot(dd/'ic_launcher_foreground.png',f,f,plane(f/2,f/2,f/108*.155))
    feat=bg(1024,500)+cloud(65,455,65)+cloud(788,86,43)+plane(750,275,1.04)+'<g font-family="Noto Sans CJK KR,Malgun Gothic,sans-serif" font-weight="900" fill="#fff" stroke="#122d4d" stroke-width="10" paint-order="stroke"><text x="58" y="183" font-size="62">스카이 에이스:</text><text x="55" y="300" font-size="106" fill="#ffda58">비상탈출</text><text x="65" y="370" font-family="Arial,sans-serif" font-weight="bold" font-style="italic" font-size="44" stroke-width="7">Sky Ace: Bailout</text></g>'
    shot(store/'feature-1024x500.png',1024,500,feat,False)
    for f in res.glob('drawable*/splash.png'):
        w,h=Image.open(f).size; shot(f,w,h,bg(w,h)+plane(w/2,h/2,min(w,h)/900),False)
    br.close()
for f in [store/'icon-512.png',store/'feature-1024x500.png']:
    Image.open(f).convert('RGB' if 'feature' in f.name else 'RGBA').save(f)
