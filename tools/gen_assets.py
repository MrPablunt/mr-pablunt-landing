from PIL import Image

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
AVATAR = ROOT / "tools/_src/yt_avatar.jpg"
POSTER = ROOT / "tools/_src/yt_maxres.jpg"
OUT = ROOT / "assets"


def square(im):
    w, h = im.size
    s = min(w, h)
    return im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))


av = square(Image.open(AVATAR).convert("RGB"))
for name, size in (("apple-touch-icon.png", 180), ("favicon-32.png", 32)):
    im = av.resize((size, size), Image.LANCZOS).quantize(256, method=Image.FASTOCTREE)
    im.save(f"{OUT}/{name}", optimize=True)

po = Image.open(POSTER).convert("RGB")
po = po.resize((960, 540), Image.LANCZOS)
po.save(f"{OUT}/yt-poster.jpg", quality=78, optimize=True, progressive=True)
po.save(f"{OUT}/yt-poster.webp", quality=72, method=6)
print("ok")
