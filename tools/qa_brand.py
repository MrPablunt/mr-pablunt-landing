import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:4173/"
res = {}

with sync_playwright() as p:
    b = p.chromium.launch()

    # --- overflow sweep ---
    ov = {}
    for w in (320, 390, 768, 1024, 1440):
        pg = b.new_page(viewport={"width": w, "height": 900})
        pg.goto(URL, wait_until="networkidle")
        pg.wait_for_timeout(300)
        ov[w] = pg.evaluate("()=>({doc:document.documentElement.scrollWidth, win:innerWidth})")
        pg.close()
    res["overflow"] = ov

    pg = b.new_page(viewport={"width": 1440, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    pg.on("console", lambda m: errs.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
    pg.goto(URL, wait_until="networkidle")
    pg.wait_for_timeout(500)

    # --- assets ---
    res["images"] = pg.evaluate("""()=>{
      var out=[];document.querySelectorAll('img').forEach(i=>out.push({src:i.getAttribute('src'),ok:i.complete&&i.naturalWidth>0}));
      return out;}""")
    res["heroBgPainted"] = pg.evaluate("""()=>{var e=document.querySelector('.hero-bg');var r=e.getBoundingClientRect();return {h:r.height,w:r.width};}""")
    res["fonts"] = pg.evaluate("()=>document.fonts.status")

    # --- filters ---
    before = pg.evaluate("()=>document.getElementById('trackCount').textContent")
    pg.click('.chip[data-filter="collab"]')
    pg.wait_for_timeout(200)
    after = pg.evaluate("()=>({count:document.getElementById('trackCount').textContent,visible:[...document.querySelectorAll('.track')].filter(t=>!t.hidden).length})")
    pg.click('.chip[data-filter="all"]')
    pg.wait_for_timeout(150)
    res["filters"] = {"before": before, "collab": after, "back": pg.evaluate("()=>document.getElementById('trackCount').textContent")}

    # --- empty submit ---
    pg.click('#bookForm button[type="submit"]') if pg.query_selector('#bookForm button[type="submit"]') else pg.evaluate("()=>document.getElementById('bookForm').requestSubmit()")
    pg.wait_for_timeout(250)
    res["emptySubmit"] = pg.evaluate("""()=>({
      resultHidden:document.getElementById('result').hidden,
      toast:document.getElementById('toast').textContent,
      toastShown:document.getElementById('toast').classList.contains('show'),
      invalid:document.querySelectorAll('[aria-invalid="true"]').length})""")

    # --- valid submit ---
    pg.fill("#fName", "Dalí Alí")
    pg.fill("#fContact", "527771234567")
    pg.select_option("#fNeed", index=1)
    pg.fill("#fMsg", "Necesito mezclar y masterizar un tema de 3 minutos para el viernes.")
    pg.evaluate("()=>document.getElementById('bookForm').requestSubmit()")
    pg.wait_for_timeout(300)
    res["validSubmit"] = pg.evaluate("""()=>{var r=document.getElementById('result');return {
      visible:!r.hidden,
      wa:document.getElementById('resultWa').getAttribute('href').slice(0,42),
      name:document.getElementById('resultName').textContent};}""")

    # --- faq ---
    pg.click(".faq-item .faq-q")
    pg.wait_for_timeout(150)
    res["faqOpen"] = pg.evaluate("()=>document.querySelector('.faq-item').classList.contains('is-open')")

    # --- computed palette ---
    res["palette"] = pg.evaluate("""()=>{var cs=getComputedStyle(document.documentElement);
      return ['--site-bg','--site-fg','--site-accent','--brand-red','--brand-amber','--site-border'].reduce((a,k)=>(a[k]=cs.getPropertyValue(k).trim(),a),{});}""")
    res["errors"] = errs
    pg.close()

    # --- mobile nav ---
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.goto(URL, wait_until="networkidle")
    pg.click("#burger")
    pg.wait_for_timeout(250)
    res["burger"] = pg.evaluate("""()=>({open:document.getElementById('navLinks').classList.contains('open'),
      aria:document.getElementById('burger').getAttribute('aria-expanded')})""")
    pg.close()
    b.close()

print(json.dumps(res, indent=1, ensure_ascii=False))
