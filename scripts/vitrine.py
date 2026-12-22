"""L'image d'aperçu du lien, l'icône de l'appli et leurs petites tailles. Demande playwright et pillow."""
import asyncio, pathlib
from playwright.async_api import async_playwright
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--allow-file-access-from-files']); g = await b.new_page(viewport={'width': 1300, 'height': 1800})
        await g.goto((R / 'scripts/images/vitrine.html').as_uri()); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(500)
        await g.locator('#og').screenshot(path='/tmp/og.png'); await g.locator('#ic').screenshot(path='/tmp/icone.png'); await b.close()
    Image.open('/tmp/og.png').convert('RGB').save(R / 'public/og.jpg', quality=90); i = Image.open('/tmp/icone.png').convert('RGB')
    i.resize((180, 180), Image.LANCZOS).save(R / 'public/apple-touch-icon.png'); i.resize((64, 64), Image.LANCZOS).save(R / 'public/favicon.png')
    for f in (R / 'ios/App/App/Assets.xcassets/AppIcon.appiconset').glob('*.png'): i.resize(Image.open(f).size, Image.LANCZOS).save(f)
asyncio.run(main())
