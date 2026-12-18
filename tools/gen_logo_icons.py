"""Genera favicon-32 y apple-touch-icon desde el logo oficial (gorro MP) sobre charcoal."""
from PIL import Image

SRC = 'assets/mr-pablunt-logo.png'
BG = (12, 13, 15, 255)  # --site-base #0c0d0f


def render(size, pad):
    src = Image.open(SRC).convert('RGBA')
    canvas = Image.new('RGBA', (size, size), BG)
    src.thumbnail((size - 2 * pad, size - 2 * pad), Image.LANCZOS)
    canvas.alpha_composite(src, ((size - src.width) // 2, (size - src.height) // 2))
    return canvas


render(32, 2).save('assets/favicon-32.png')
render(180, 14).save('assets/apple-touch-icon.png')
print('ok favicon-32.png, apple-touch-icon.png')