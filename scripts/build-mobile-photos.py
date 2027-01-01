"""Genera docs/assets/m/<foto>.webp (900 px de ancho) para la galería móvil de las fichas.
Ejecutar al añadir o cambiar fotos: python3 scripts/build-mobile-photos.py"""
import re
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent / 'docs'
OUT = ROOT / 'assets' / 'm'
OUT.mkdir(exist_ok=True)
jsx = (ROOT / 'components' / 'apartment-page.jsx').read_text('utf8')
total = 0
for name in sorted(set(re.findall(r"'assets/([\w-]+)\.(?:jpg|jpeg|png)'", jsx))):
    src = next((ROOT / 'assets' / f'{name}.{e}' for e in ('jpg', 'jpeg', 'png') if (ROOT / 'assets' / f'{name}.{e}').exists()), None)
    if not src:
        print('falta', name)
        continue
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im.thumbnail((900, 4000), Image.LANCZOS)
    im.save(OUT / f'{name}.webp', quality=72, method=6)
    total += 1
print(total, 'fotos')
