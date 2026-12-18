from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4173/"
OUT = "C:/Users/pablu/Documents/Qoder/2026-12-16/26b28dc6/"

shots = [
    ("desk_hero", 1440, 900, False, None),
    ("desk_full", 1440, 900, True, None),
    ("desk_tape", 1440, 900, False, ".tape-strip"),
    ("desk_dl", 1440, 900, False, "#descargas .wrap"),
    ("desk_redes", 1440, 900, False, "#redes .wrap"),
    ("desk_foot", 1440, 900, False, "footer"),
    ("mob_hero", 390, 844, False, None),
    ("mob_full", 390, 844, True, None),
]

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, full, sel in shots:
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        errs = []
        pg.on("pageerror", lambda e, a=errs: a.append(str(e)))
        pg.goto(URL, wait_until="networkidle")
        pg.evaluate("() => document.querySelectorAll('[data-reveal]').forEach(n=>n.classList.add('in'))")
        pg.wait_for_timeout(900)
        if sel:
            pg.locator(sel).first.screenshot(path=OUT + "shot_%s.png" % name)
        else:
            pg.screenshot(path=OUT + "shot_%s.png" % name, full_page=full)
        if errs:
            print(name, "PAGE ERRORS:", errs)
        pg.close()

    # overflow + asset audit at five widths
    for w in (320, 390, 768, 1024, 1440):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=1)
        pg.goto(URL, wait_until="networkidle")
        pg.wait_for_timeout(500)
        res = pg.evaluate(
            """(vw) => ({
              scrollW: document.documentElement.scrollWidth,
              vw: vw,
              wide: [...document.querySelectorAll('body *')].filter(n => n.getBoundingClientRect().right > vw + 1)
                    .slice(0, 6).map(n => n.tagName + '.' + (n.className && n.className.toString().slice(0,28)))
            })""", w)
        bad = [x for x in res["wide"] if "tape" not in x and "band-bg" not in x and "grain" not in x]
        print("w=%s scrollW=%s overflow=%s" % (w, res["scrollW"], bad if bad else "none"))
        pg.close()

    # broken images
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto(URL, wait_until="networkidle")
    pg.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
    pg.wait_for_timeout(1500)
    imgs = pg.evaluate("""() => [...document.images].map(i => ({
        src: i.currentSrc.split('/').pop(), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth }))""")
    broken = [i for i in imgs if not i["ok"]]
    print("imgs=%s broken=%s" % (len(imgs), broken if broken else "none"))
    runs = pg.evaluate("""() => ({
        feat: document.querySelectorAll('#tapeFeat .tape-run').length,
        featItems: document.querySelectorAll('#tapeFeat .tape-ic').length,
        catsItems: document.querySelectorAll('#tapeCats .tape-ic').length,
        meta: document.getElementById('tapeMeta').textContent,
        dl: document.querySelectorAll('#dlList .dl-empty').length,
        icons: document.querySelectorAll('.plat-ic svg').length,
        monos: document.querySelectorAll('.cl-m').length })""")
    print({k: (v.encode("unicode_escape").decode() if isinstance(v, str) else v) for k, v in runs.items()})
    pg.close()
    b.close()
print("done")
