from PIL import Image, ImageEnhance, ImageOps

SRC = "vibe_images/cassette-tape-texture_1797532770218_23ed3b5b.png"
OUT = "site/assets"

im = Image.open(SRC).convert("RGB")

# Full plate: the cassette, darkened slightly so white text stays AA on top.
plate = ImageOps.fit(im, (1600, 900), Image.LANCZOS)
plate = ImageEnhance.Brightness(plate).enhance(0.92)
plate.save(f"{OUT}/cassette.jpg", "JPEG", quality=76, optimize=True, progressive=True)
plate.save(f"{OUT}/cassette.webp", "WEBP", quality=70, method=6)

# Wide band: the ribbon loop on the right, used behind the marquee strip.
band = ImageOps.fit(im.crop((700, 380, 1792, 1024)), (1600, 320), Image.LANCZOS)
band = ImageEnhance.Brightness(band).enhance(0.78)
band = ImageEnhance.Contrast(band).enhance(1.05)
band.save(f"{OUT}/tape-band.jpg", "JPEG", quality=74, optimize=True, progressive=True)
band.save(f"{OUT}/tape-band.webp", "WEBP", quality=68, method=6)

# Square thumbnail of the tape reels for the downloads empty state.
sq = ImageOps.fit(im, (640, 640), Image.LANCZOS)
sq = ImageEnhance.Brightness(sq).enhance(0.95)
sq.save(f"{OUT}/cassette-sq.jpg", "JPEG", quality=76, optimize=True, progressive=True)
sq.save(f"{OUT}/cassette-sq.webp", "WEBP", quality=70, method=6)

for n in ("cassette", "tape-band", "cassette-sq"):
    for e in ("jpg", "webp"):
        p = f"{OUT}/{n}.{e}"
        print(p, Image.open(p).size)
