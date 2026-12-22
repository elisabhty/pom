"""Les quatre petits Pom des humeurs (public/pom/m-*.webp), photographiés dans l'appli elle-même.
   Lancer « npm run dev » d'abord. Demande playwright et pillow."""
import asyncio, io, pathlib, sys
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5173/'
R = pathlib.Path(__file__).resolve().parent.parent
M = {'flat': ('flat', .18, 0), 'tense': ('tense', .62, .45), 'calm': ('calm', .72, 0), 'lively': ('joy', 1, 0)}
PAGE = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent!important}#r{width:720px;height:720px}</style><div id="r"></div><script type="module" src="/atelier.tsx"></script>'
CODE = """import { createRoot } from 'react-dom/client'
import './src/index.css'
import { Pom } from './src/ui/Pom'
const q = new URLSearchParams(location.search)
createRoot(document.getElementById('r')!).render(<Pom mood={q.get('m') as 'calm'} puff={Number(q.get('p'))} wind={Number(q.get('w'))} zoom={2} />)
"""
async def main():
    (R / 'atelier.html').write_text(PAGE); (R / 'atelier.tsx').write_text(CODE)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
            c = await b.new_context(viewport={'width': 720, 'height': 720}, device_scale_factor=2, reduced_motion='reduce'); g = await c.new_page()
            for k, (m, q, w) in M.items():
                await g.goto(f'{URL}atelier.html?m={m}&p={q}&w={w}'); await g.wait_for_selector('canvas[data-ready]'); await g.wait_for_timeout(1500)
                im = Image.open(io.BytesIO(await g.locator('#r').screenshot(omit_background=True))).convert('RGBA')
                a = np.asarray(im)[..., 3]; ys = np.where((a > 8).any(1))[0]; xs = np.where((a > 8).any(0))[0]; bas = ys[-1] + 1; print(k, xs[0], xs[-1], ys[0], bas)
                im.crop((215, bas - 1233, 1232, bas)).resize((330, 400), Image.LANCZOS).save(R / f'public/pom/m-{k}.webp', 'WEBP', quality=88, method=6)
            await b.close()
    finally:
        (R / 'atelier.html').unlink(); (R / 'atelier.tsx').unlink()
asyncio.run(main())
