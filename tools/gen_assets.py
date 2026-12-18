from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTER = ROOT / "tools/_src/yt_maxres.jpg"
OUT = ROOT / "assets"

po = Image.open(POSTER).convert("RGB")
po = po.resize((960, 540), Image.LANCZOS)
po.save(f"{OUT}/yt-poster.jpg", quality=78, optimize=True, progressive=True)
po.save(f"{OUT}/yt-poster.webp", quality=72, method=6)
print("ok")