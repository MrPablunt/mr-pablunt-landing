from playwright.sync_api import sync_playwright

URL = "https://mr-pablunt.vercel.app/"

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h in (("live_desk", 1440, 900), ("live_mob", 390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        errs = []
        pg.on("pageerror", lambda e, a=errs: a.append(str(e)))
        pg.goto(URL, wait_until="networkidle")
        pg.evaluate("() => document.querySelectorAll('[data-reveal]').forEach(n=>n.classList.add('in'))")
        pg.wait_for_timeout(1200)
        pg.screenshot(path="shot_%s.png" % name, full_page=True)
        audit = pg.evaluate("""() => ({
            overflow: document.documentElement.scrollWidth === innerWidth,
            tapeRuns: document.querySelectorAll('.tape-run').length,
            tapeItems: document.querySelectorAll('.tape-ic').length,
            icons: document.querySelectorAll('.plat-ic svg').length,
            mono: document.querySelectorAll('.cl-m').length,
            dlEmpty: !!document.querySelector('.dl-empty'),
            grain: !!document.querySelector('.grain'),
            footWord: getComputedStyle(document.querySelector('.foot-word')).webkitTextStrokeWidth,
            broken: [...document.images].filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.src.split('/').pop()),
            flujo: document.body.innerHTML.includes('flujo-local')
        })""")
        print(name, audit, "errors:", errs)
        pg.close()
    b.close()
print("ok")
