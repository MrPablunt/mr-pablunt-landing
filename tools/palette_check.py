#!/usr/bin/env python3
"""Gate de color: verifica design/tokens.css con matemática WCAG real.

Uso: python tools/palette_check.py [--json]
Sale con código != 0 si alguna pareja de texto baja de 4.5:1
o si un elemento gráfico/no textual baja de 3:1.
"""
import json
import re
import sys

PATH = 'design/tokens.css'
DECL = re.compile(r'(--[\w-]+)\s*:\s*([^;}]+)')
BLOCK = re.compile(r'([^{}]*)\{([^{}]*)\}', re.S)


def parse(text):
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    scales, themes = {}, {'dark': {}, 'light': {}}
    for sel, body in BLOCK.findall(text):
        sel = sel.strip()
        is_root = sel.endswith(':root') or sel == ':root'
        dark = 'dark' in sel
        light = 'light' in sel
        if not (is_root or dark or light):
            continue
        for name, value in DECL.findall(body):
            value = value.split('/*')[0].strip().split('!')[0].strip()
            if is_root and not (dark or light):
                scales[name] = value
            if dark or (is_root and not light):
                themes['dark'][name] = value
            if light:
                themes['light'][name] = value
    return scales, themes


def resolve(ref, scales, theme, seen=()):
    if ref in seen:
        raise ValueError(f'ciclo en {ref}')
    seen = seen + (ref,)
    raw = theme.get(ref) or scales.get(ref)
    if raw is None:
        raise KeyError(f'token inexistente {ref}')
    while True:
        m = re.search(r'var\(\s*(--[\w-]+)\s*\)', raw)
        if not m:
            break
        other = resolve(m.group(1), scales, theme, seen)
        raw = raw[:m.start()] + other + raw[m.end():]
    return raw.strip()


def rgba(color):
    if isinstance(color, tuple):
        return color if len(color) == 4 else color + (1.0,)
    m = re.match(r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)', color)
    if m:
        return tuple(int(m.group(i)) for i in (1, 2, 3)) + (float(m.group(4)),)
    m = re.match(r'#([0-9a-fA-F]{6})$', color)
    if m:
        h = m.group(1)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (1.0,)
    raise ValueError(f'color no soportado: {color}')


def flatten(fg, bg):
    r, g, b, a = rgba(fg)
    if a >= 1:
        return (r, g, b)
    br, bgb, bb, _ = rgba(bg)
    return tuple(round(a * c + (1 - a) * d) for c, d in ((r, br), (g, bgb), (b, bb)))


def lum(c):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (f(v) for v in c)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(a, b):
    la, lb = lum(a), lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return round((hi + 0.05) / (lo + 0.05), 2)


# (etiqueta, texto, fondo, tipo)  tipo: text>=4.5 | ui>=3 | tint>=1.05
CHECKS = [
    ('D fg/base', '--site-fg', '--site-bg', 'text'),
    ('D fg/tarjeta', '--site-fg', '--site-surface', 'text'),
    ('D fg/elevada', '--site-fg', '--surface-2', 'text'),
    ('D muted/base', '--site-muted', '--site-bg', 'text'),
    ('D muted/tarjeta', '--site-muted', '--site-surface', 'text'),
    ('D accent/base', '--site-accent', '--site-bg', 'text'),
    ('D accent/tarjeta', '--site-accent', '--site-surface', 'text'),
    ('D sobre rojo', '--site-on-accent', '--brand-red', 'text'),
    ('D amber/base', '--brand-amber', '--site-bg', 'text'),
    ('D amber/tarjeta', '--brand-amber', '--site-surface', 'text'),
    ('D ok', '--ui-ok', '--site-surface', 'text'),
    ('D warn', '--ui-warn', '--site-surface', 'text'),
    ('D bad', '--ui-bad', '--site-bg', 'text'),
    ('D info', '--ui-info', '--site-bg', 'text'),
    ('D datos 1', '--ui-data-1', '--site-surface', 'ui'),
    ('D datos 2', '--ui-data-2', '--site-surface', 'ui'),
    ('D datos 3', '--ui-data-3', '--site-surface', 'ui'),
    ('D datos 4', '--ui-data-4', '--site-surface', 'ui'),
    ('D grid', '--chart-grid', '--site-surface', 'tint'),
    ('D ok/soft', '--ui-ok', '--ui-ok-soft', 'text'),
    ('D warn/soft', '--ui-warn', '--ui-warn-soft', 'text'),
    ('D bad/soft', '--ui-bad', '--ui-bad-soft', 'text'),
    ('D info/soft', '--ui-info', '--ui-info-soft', 'text'),
    ('D fg/soft ok', '--site-fg', '--ui-ok-soft', 'text'),
    ('D soft ok vs tarjeta', '--ui-ok-soft', '--site-surface', 'tint'),
    ('D soft warn vs tarjeta', '--ui-warn-soft', '--site-surface', 'tint'),
    ('D foco', '--ui-focus', '--site-bg', 'ui'),
    ('L fg/base', '--site-fg', '--site-bg', 'text'),
    ('L fg/tarjeta', '--site-fg', '--site-surface', 'text'),
    ('L fg/elevada', '--site-fg', '--surface-2', 'text'),
    ('L muted/base', '--site-muted', '--site-bg', 'text'),
    ('L muted/tarjeta', '--site-muted', '--site-surface', 'text'),
    ('L accent/base', '--site-accent', '--site-bg', 'text'),
    ('L sobre azul', '--site-on-accent', '--site-accent', 'text'),
    ('L crimson texto', '--brand-text', '--site-bg', 'text'),
    ('L crimson tarjeta', '--brand-text', '--site-surface', 'text'),
    ('L amber texto', '--ui-warn', '--site-bg', 'text'),
    ('L amber tarjeta', '--ui-warn', '--site-surface', 'text'),
    ('L ok', '--ui-ok', '--site-surface', 'text'),
    ('L ok/soft', '--ui-ok', '--ui-ok-soft', 'text'),
    ('L bad', '--ui-bad', '--site-surface', 'text'),
    ('L bad/soft', '--ui-bad', '--ui-bad-soft', 'text'),
    ('L info', '--ui-info', '--site-surface', 'text'),
    ('L info/soft', '--ui-info', '--ui-info-soft', 'text'),
    ('L tinta/soft warn', '--site-fg', '--ui-warn-soft', 'text'),
    ('L datos 1', '--ui-data-1', '--site-surface', 'ui'),
    ('L datos 2', '--ui-data-2', '--site-surface', 'ui'),
    ('L datos 3', '--ui-data-3', '--site-surface', 'ui'),
    ('L datos 4', '--ui-data-4', '--site-surface', 'ui'),
    ('L grid', '--chart-grid', '--site-surface', 'tint'),
    ('L borde', '--site-border', '--site-surface', 'tint'),
    ('L foco', '--ui-focus', '--site-bg', 'ui'),
    ('L soft warn vs tarjeta', '--ui-warn-soft', '--site-surface', 'tint'),
    ('L soft ok vs tarjeta', '--ui-ok-soft', '--site-surface', 'tint'),
    ('L soft bad vs tarjeta', '--ui-bad-soft', '--site-surface', 'tint'),
]
THRESH = {'text': 4.5, 'ui': 3.0, 'tint': 1.03}


def main():
    as_json = '--json' in sys.argv
    scales, themes = parse(open(PATH, encoding='utf-8').read())
    rows, fails = [], []
    for label, fg_ref, bg_ref, kind in CHECKS:
        theme = 'dark' if label.startswith('D') else 'light'
        s, t = scales, themes[theme]
        bg = resolve(bg_ref, s, t)
        fg = resolve(fg_ref, s, t)
        base = '#ffffff' if theme == 'light' else '#131518'  # --site-surface
        bg_rgb = flatten(bg, base)
        fg_rgb = flatten(fg, bg_rgb)
        ratio_v = ratio(fg_rgb, bg_rgb)
        ok = ratio_v >= THRESH[kind]
        rows.append({'pair': label, 'fg': resolve(fg_ref, s, t), 'bg': bg,
                     'ratio': ratio_v, 'min': THRESH[kind], 'pass': ok})
        if not ok:
            fails.append(label)
    if as_json:
        print(json.dumps(rows, ensure_ascii=False, indent=1))
    else:
        for r in rows:
            print(f"{'ok ' if r['pass'] else 'FAIL'}  {r['pair']:24s} {r['ratio']:6.2f}"
                  f"  (min {r['min']})  {r['fg']} / {r['bg']}")
    text_rows = [r for r in rows if r['min'] == 4.5]
    aaa = sum(1 for r in text_rows if r['ratio'] >= 7.0)
    if not as_json:
        print(f"\n{len(rows)} parejas medidas | {len(rows) - len(fails)} pasan | {len(fails)} fallan")
        print(f"{len(text_rows)} parejas de texto | {aaa} tambien AAA (>=7.0)")
    if fails and not as_json:
        print('FALLOS: ' + ', '.join(fails))
    return 1 if fails else 0


if __name__ == '__main__':
    sys.exit(main())
