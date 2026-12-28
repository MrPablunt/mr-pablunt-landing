(function () {
  'use strict';

  var WA_NUMBER = '527771796162';
  var PAGE = 10;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* Año = fecha de publicación en Apple Music (API oficial, país MX) cuando el
     tema está distribuido; los de 2026 son de YouTube y aún no suben a DSP. */
  var TRACKS = [
    { t: 'Nicotina y letras', c: 'Jake Uno × Mr pablunt × Yammi Cartman × Diurno', type: 'collab', y: 2026 },
    { t: 'Malilla', c: 'Jake Uno × Mr pablunt', type: 'collab', y: 2026 },
    { t: 'Una sola línea', c: 'Jake Uno × Mr pablunt', type: 'collab', y: 2026 },
    { t: 'Perdidos en el under', c: 'Jake Uno × Mr pablunt', type: 'collab', y: 2026 },
    { t: 'Sin cabos sueltos', c: 'Jake Uno × Mr pablunt', type: 'collab', y: 2026 },
    { t: 'Atraco', c: 'Jake Uno × Mr pablunt', type: 'collab', y: 2026 },
    { t: 'Terco', c: 'Beat: Skip a Skill · Prod. Mr. Pablunt', type: 'single', y: 2026 },
    { t: 'Mixtape Volumen 1 The Blunt Tapes', c: '5 cyphers', type: 'album', y: 2026 },
    { t: 'Nitche', c: 'Mr. Pablunt', type: 'single', y: 2025 },
    { t: 'Hip Hop vida', c: 'Mr. Pablunt × Jake Uno × Brillante Febo', type: 'collab', y: 2025 },
    { t: 'Mooving on', c: 'Mr. Pablunt feat. Jake Uno', type: 'collab', y: 2025 },
    { t: 'Autenticos', c: 'Mr. Pablunt × Beth Beth × El Yang × M6', type: 'collab', y: 2025 },
    { t: 'Un par clonado', c: 'Mr. Pablunt', type: 'single', y: 2025 },
    { t: 'Vintage', c: 'Mr. Pablunt', type: 'single', y: 2025 },
    { t: 'Fuck Hatters', c: 'ft. Azerdho', type: 'collab', y: 2025 },
    { t: 'Cops & Drugs', c: 'Jake Uno × Mr Pablunt', type: 'collab', y: 2025 },
    { t: 'Adicto a ti', c: 'Fragancia Cruda × Mr. Pablunt', type: 'collab', y: 2025 },
    { t: 'Fui peor', c: 'ft. Answer', type: 'collab', y: 2025 },
    { t: 'Rap sin etiquetas', c: 'Kietho × Mr Pablunt × Yammi Cartman', type: 'cypher', y: 2025 },
    { t: 'Un cypher llamado vida', c: 'Akalion, Sofer SCA, Jake Uno', type: 'cypher', y: 2025 },
    { t: 'Efecto Dominó', c: 'Dalí Alí feat. Mr. Pablunt', type: 'collab', y: 2024 },
    { t: 'Esférico (one shot)', c: 'Prod. The Blunt Tapes', type: 'session', y: 2024 },
    { t: 'Desordenes mentales', c: 'Mr. Pablunt × Solik × Ciclon', type: 'collab', y: 2024 },
    { t: 'Hasta la luna', c: 'Mr. Pablunt × Abarca', type: 'collab', y: 2024 },
    { t: 'Tres Vías', c: 'Prod. Skip a Skill', type: 'single', y: 2024 },
    { t: 'Bendita la banda', c: 'Mr. Pablunt × Gallo24 × avicci barone × z kilo', type: 'collab', y: 2024 },
    { t: 'Perdidos', c: 'Mr. Pablunt', type: 'single', y: 2024 },
    { t: 'Crudo & Gourmet', c: 'Mr. Pablunt × Brillante Febo × Jhonny Solo', type: 'collab', y: 2024 },
    { t: 'Corte Samurai', c: 'Mr. Pablunt', type: 'single', y: 2024 },
    { t: 'Asensor', c: 'Mr. Pablunt × Jake Uno', type: 'collab', y: 2024 },
    { t: 'Flotando', c: 'Mr. Pablunt × Lekso One', type: 'collab', y: 2024 },
    { t: 'Vómito verbal', c: 'Prod. The Blunt Tapes', type: 'single', y: 2024 },
    { t: 'Desafecto', c: 'Prod. The Blunt Tapes', type: 'single', y: 2024 },
    { t: 'Sin City', c: 'Prod. Mr. Pablunt', type: 'single', y: 2024 },
    { t: 'BAD TO BE [ÁLBUM]', c: 'Mr. Pablunt', type: 'album', y: 2024 },
    { t: 'Cypher desde el tercer piso', c: 'Kontre × Beto Mayo × Drama × Solik', type: 'cypher', y: 2024 },
    { t: 'Muévelo', c: 'Angelo TM feat. Mr. Pablunt & Kontre', type: 'collab', y: 2023 },
    { t: 'La Santa Madrina Pt. 1', c: 'Mr. Pablunt', type: 'single', y: 2023 },
    { t: 'From the Hutch #1', c: 'Mr. Pablunt × Foncé Tenebro × TOREK KARMA', type: 'collab', y: 2022 },
    { t: 'El regaño', c: 'Sin Rumbo Fijo', type: 'single', y: 2021 },
    { t: 'By the Pool', c: 'Burning House feat. Mr. Pablunt', type: 'collab', y: 2021 },
    { t: 'Reflexiones de humo', c: 'Prod. Mr. Pablunt', type: 'single', y: 2021 },
    { t: 'Ultimadamente', c: 'Primer single', type: 'single', y: 2020 }
  ];

  var TYPE_LABEL = { album: 'Álbum', single: 'Single', collab: 'Collab', cypher: 'Cypher', session: 'Sesión' };

  function el(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  /* ---------- catálogo ---------- */
  var list = el('trackList');
  var countEl = el('trackCount');
  var moreBtn = el('moreTracks');
  var statusEl = el('trackStatus');
  var filter = 'all';
  var expanded = false;

  function filtered(filterBy) {
    return TRACKS.filter(function (x) { return filterBy === 'all' || x.type === filterBy; });
  }

  function renderTracks() {
    var items = filtered(filter);
    var visible = expanded ? items.length : Math.min(PAGE, items.length);
    list.innerHTML = items.map(function (x, i) {
      var href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x.t + ' Mr Pablunt');
      return '<li' + (i < visible ? '' : ' hidden') + '>' +
        '<a class="track" href="' + href + '" target="_blank" rel="noopener" data-evento="track" data-origen="' + x.type + '">' +
        '<span class="track-play" aria-hidden="true"></span>' +
        '<span class="track-main"><span class="track-t">' + esc(x.t) + '</span>' +
        '<span class="track-c">' + esc(x.c) + ' · ' + x.y + '</span></span>' +
        '<span class="kind" data-kind="' + x.type + '">' + TYPE_LABEL[x.type] + '</span>' +
        '<span class="sr-only"> Buscar en YouTube</span>' +
        '</a></li>';
    }).join('');
    countEl.textContent = filter === 'all' ? items.length + ' temas' : items.length + ' de ' + TRACKS.length;
    var rest = items.length - visible;
    if (rest > 0) {
      moreBtn.hidden = false;
      moreBtn.textContent = 'Ver ' + rest + (rest === 1 ? ' tema más' : ' temas más');
    } else {
      moreBtn.hidden = true;
    }
    statusEl.textContent = 'Mostrando ' + visible + ' de ' + items.length + ' temas' +
      (filter === 'all' ? '' : ' (' + TYPE_LABEL[filter] + ')');
  }

  el('filters').addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    this.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    btn.setAttribute('aria-pressed', 'true');
    filter = btn.dataset.filter;
    expanded = false;
    renderTracks();
  });

  moreBtn.addEventListener('click', function () {
    expanded = true;
    renderTracks();
  });

  renderTracks();

  /* ---------- reparto del catálogo ---------- */
  var byType = {};
  TRACKS.forEach(function (x) { byType[x.type] = (byType[x.type] || 0) + 1; });
  var withGuest = (byType.collab || 0) + (byType.cypher || 0);
  var share = Math.round((withGuest / TRACKS.length) * 100);
  el('catalogTotal').textContent = withGuest + ' de ' + TRACKS.length;
  el('catalogLegend').innerHTML = Object.keys(TYPE_LABEL)
    .filter(function (k) { return byType[k]; })
    .sort(function (a, b) { return byType[b] - byType[a]; })
    .map(function (k) {
      var cls = (k === 'collab' || k === 'cypher') ? '' : (k === 'session' ? ' class="dim"' : ' class="alt"');
      return '<span><i' + cls + '></i>' + TYPE_LABEL[k] + ' · ' + byType[k] + '</span>';
    }).join('');
  var statTracks = el('statTracks');
  if (statTracks) statTracks.textContent = TRACKS.length;
  requestAnimationFrame(function () { el('barTop').style.width = share + '%'; });

  /* ---------- banda en rotación ---------- */
  var COVERS = [
    { t: 'Esférico', y: 2024, img: 'esferico' },
    { t: 'Asensor', y: 2024, img: 'asensor' },
    { t: 'Efecto Dominó', y: 2024, img: 'efecto_domino' }
  ];
  var feat = COVERS.map(function (c) {
    return '<span class="tape-ic"><img class="tape-art" src="assets/' + c.img + '.jpg" alt="" width="60" height="60"/>' +
      esc(c.t) + '<b>' + c.y + '</b></span>';
  }).join('') + TRACKS.filter(function (x) { return x.type === 'album' || x.type === 'single'; }).slice(0, 5).map(function (x) {
    return '<span class="tape-ic"><i class="tape-reel" aria-hidden="true"></i>' + esc(x.t) + '<b>' + x.y + '</b></span>';
  }).join('');
  var cats = TRACKS.slice(0, 14).map(function (x) {
    return '<span class="tape-ic plain">' + esc(x.t) + '<b>' + x.y + '</b></span>';
  }).join('');

  function fillTape(id, html) {
    var row = el(id);
    if (!row) return;
    row.innerHTML = '<div class="tape-run">' + html + '</div><div class="tape-run">' + html + '</div>';
  }
  fillTape('tapeFeat', feat);
  fillTape('tapeCats', cats);

  var years = TRACKS.map(function (x) { return x.y; });
  var meta = el('tapeMeta');
  if (meta) meta.textContent = TRACKS.length + ' temas catalogados · ' + Math.min.apply(null, years) + ' → ' + Math.max.apply(null, years);

  /* ---------- nav ---------- */
  var nav = el('nav');
  var burger = el('burger');
  var links = el('navLinks');

  addEventListener('scroll', function () {
    nav.classList.toggle('is-stuck', scrollY > 24);
  }, { passive: true });

  burger.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  links.addEventListener('click', function (e) {
    if (!e.target.closest('a')) return;
    links.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      links.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Abrir menú');
      burger.focus();
    }
  });

  var navMap = {};
  links.querySelectorAll('a[href^="#"]').forEach(function (a) { navMap[a.getAttribute('href').slice(1)] = a; });
  var watched = Object.keys(navMap).map(function (id) { return document.getElementById(id); }).filter(Boolean);
  if ('IntersectionObserver' in window && watched.length) {
    var ratio = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { ratio[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
      var best = '', bestRatio = 0;
      Object.keys(ratio).forEach(function (id) {
        if (ratio[id] > bestRatio) { bestRatio = ratio[id]; best = id; }
      });
      Object.keys(navMap).forEach(function (id) {
        var on = id === best;
        navMap[id].classList.toggle('is-active', on);
        if (on) navMap[id].setAttribute('aria-current', 'location');
        else navMap[id].removeAttribute('aria-current');
      });
    }, { rootMargin: '-96px 0px -45% 0px', threshold: [0, 0.2, 0.5, 0.8, 1] });
    watched.forEach(function (sec) { spy.observe(sec); });
  }

  /* ---------- faq ---------- */
  document.querySelectorAll('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- reproductores diferidos ---------- */
  var YT_LIST = 'PLKo3KKWFi6C5QtCEWzJcklJWSxyr9BDcz';

  var facade = el('ytFacade');
  if (facade) {
    facade.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + YT_LIST + '&autoplay=1';
      f.title = 'Playlist oficial de Mr. Pablunt en YouTube';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.setAttribute('allowfullscreen', '');
      facade.replaceWith(f);
    });
  }


  var faqItems = [].slice.call(document.querySelectorAll('#faqList .faq-item'));
  if (faqItems.length) {
    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faqItems.map(function (it) {
        return {
          '@type': 'Question',
          name: it.querySelector('.faq-q').textContent.trim(),
          acceptedAnswer: { '@type': 'Answer', text: it.querySelector('.faq-a').textContent.trim() }
        };
      })
    });
    document.head.appendChild(ld);
  }

  /* ---------- reveal ---------- */
  var reveal = document.querySelectorAll('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    reveal.forEach(function (n) { n.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    reveal.forEach(function (n) { io.observe(n); });
  }

  /* ---------- formulario ---------- */
  var needSel = el('fNeed');
  function preselect(need) {
    for (var i = 0; i < needSel.options.length; i++) {
      if (needSel.options[i].text === need || needSel.options[i].value === need) {
        needSel.selectedIndex = i;
        break;
      }
    }
    var field = needSel.closest('.field');
    if (field) field.removeAttribute('data-error');
    needSel.removeAttribute('aria-invalid');
    el('contacto').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  document.querySelectorAll('[data-need]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      if (btn.tagName === 'A') e.preventDefault();
      preselect(btn.getAttribute('data-need'));
    });
  });

  var form = el('bookForm');
  var result = el('result');
  var toast = el('toast');
  var toastTimer;

  function notify(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2600);
  }

  function fieldOf(input) { return input.closest('.field'); }

  function mark(input, bad) {
    var f = fieldOf(input);
    if (bad) { f.setAttribute('data-error', '1'); input.setAttribute('aria-invalid', 'true'); }
    else { f.removeAttribute('data-error'); input.removeAttribute('aria-invalid'); }
    return !bad;
  }

  var RX_MAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function isPhone(v) {
    var digits = v.replace(/[^\d]/g, '');
    return /^[+\d\s().-]{8,20}$/.test(v) && digits.length >= 8 && digits.length <= 15;
  }
  function isUrl(v) {
    try { var u = new URL(v); return u.protocol === 'http:' || u.protocol === 'https:'; } catch (e) { return false; }
  }

  var fName = el('fName'), fContact = el('fContact'), fNeed = el('fNeed'), fLink = el('fLink'), fMsg = el('fMsg');

  [[fName, function (v) { return v.trim().length >= 2; }],
   [fContact, function (v) { v = v.trim(); return isPhone(v) || RX_MAIL.test(v); }],
   [fNeed, function (v) { return v !== ''; }],
   [fLink, function (v) { return v.trim() === '' || isUrl(v.trim()); }],
   [fMsg, function (v) { return v.trim().length >= 12; }]
  ].forEach(function (pair) {
    var input = pair[0], test = pair[1];
    input.addEventListener('blur', function () { if (input.value.trim() !== '' || fieldOf(input).hasAttribute('data-error')) mark(input, !test(input.value)); });
    input.addEventListener('input', function () { if (fieldOf(input).hasAttribute('data-error')) mark(input, !test(input.value)); });
    input.addEventListener('change', function () { if (fieldOf(input).hasAttribute('data-error')) mark(input, !test(input.value)); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var checks = [
      mark(fName, fName.value.trim().length < 2),
      mark(fContact, !(isPhone(fContact.value.trim()) || RX_MAIL.test(fContact.value.trim()))),
      mark(fNeed, fNeed.value === ''),
      mark(fLink, fLink.value.trim() !== '' && !isUrl(fLink.value.trim())),
      mark(fMsg, fMsg.value.trim().length < 12)
    ];
    var firstBad = checks.indexOf(false);
    if (firstBad >= 0) {
      result.hidden = true;
      [fName, fContact, fNeed, fLink, fMsg][firstBad].focus();
      notify('Faltan datos en el formulario');
      return;
    }

    var lines = [
      'Hola, soy ' + fName.value.trim() + '.',
      'Necesito: ' + fNeed.value,
      'Contacto: ' + fContact.value.trim()
    ];
    if (fLink.value.trim()) lines.push('Tema de referencia: ' + fLink.value.trim());
    lines.push('', fMsg.value.trim());
    var text = lines.join('\n');

    el('resultName').textContent = fName.value.trim();
    el('resultMsg').textContent = text;
    el('resultWa').href = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    result.hidden = false;
    result.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    document.dispatchEvent(new CustomEvent('flujo:form'));
    notify('Mensaje armado · revisa abajo');
  });

  el('resultCopy').addEventListener('click', function () {
    var text = el('resultMsg').textContent;
    var done = function () { notify('Copiado al portapapeles'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
    } else { legacyCopy(text); done(); }
  });

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  el('resultEdit').addEventListener('click', function () {
    result.hidden = true;
    fName.focus();
  });

  /* ---------- año ---------- */
  el('year').textContent = new Date().getFullYear();
})();
document.querySelectorAll('.merch-card').forEach(card=>{
 const chips=card.querySelectorAll('.merch-chip');
 chips.forEach(chip=>chip.addEventListener('click',()=>{
  chips.forEach(c=>{c.classList.remove('is-selected');c.setAttribute('aria-pressed','false')});
  chip.classList.add('is-selected');chip.setAttribute('aria-pressed','true');
  const size=chip.dataset.size;
  card.querySelectorAll('.merch-alt-wa,.merch-alt-card').forEach(a=>{
   const span=a.querySelector('span'); if(span) span.textContent=size;
   try{const u=new URL(a.href);let t=u.searchParams.get('text')||'';t=t.replace(/talla (S|M|L|XL|2XL)/,'talla '+size);u.searchParams.set('text',t);a.href=u.toString()}catch(e){}
  });
 }));
});
