# Paleta TBT

Una sola escala de color para los dos productos: la landing de Mr. Pablunt (tema oscuro)
y TBT Mastering Bot (tema claro). Los dos ya consumían los mismos nombres de token
(`--site-bg`, `--site-fg`, `--site-accent`, `--site-surface`, `--site-muted`,
`--site-border`, `--site-on-accent`, `--site-radius`, `--site-font`) y las mismas tres
tipografías, así que la paleta se define por **rol**, no por producto: el tema solo cambia
la fuerza del color, nunca su significado.

| archivo | qué es |
| --- | --- |
| `design/tokens.css` | fuente de verdad: escala cruda `--tbt-*` + alias por tema |
| `design/palette.html` / `palette.png` | tablero visual (swatches, badges, botones, rampa espectral) |
| `tools/palette_check.py` | gate: 55 parejas medidas con la fórmula de luminancia relativa de WCAG 2.1 |

Revalidar tras tocar color:

```bash
python tools/palette_check.py            # 55 parejas | 55 pasan
python tools/palette_check.py --json     # misma salida en datos
```

---

## 1. Neutros

Escala compartida. En oscuro los pasos bajos son superficies; en claro los altos.

| token | hex | rol en oscuro | rol en claro |
| --- | --- | --- | --- |
| `--tbt-n950` | `#0c0d0f` | **base del sitio** | — |
| `--tbt-n900` | `#131518` | tarjeta | — |
| `--tbt-n850` | `#1a1d21` | tarjeta elevada | — |
| `--tbt-n700` | `#26292e` | borde, grid de gráfica | — |
| `--tbt-n600` | `#3a3f45` | pista del meter | — |
| `--tbt-n500` | `#5a6067` | icono tenue | **dato 2** de la rampa |
| `--tbt-n400` | `#656b73` | — | **texto de apoyo** (4.80:1) |
| `--tbt-n300` | `#8d9298` | **texto de apoyo** (6.20:1) | eje de gráfica |
| `--tbt-n200` | `#b9bec4` | **dato 2** de la rampa | texto sobre marca |
| `--tbt-n150` | `#ced0d4` | — | borde |
| `--tbt-n100` | `#e4e6eb` | — | grid de gráfica, línea suave |
| `--tbt-n090` | `#e7e9ec` | **texto principal** | bone (alias The Blunt Tapes) |
| `--tbt-n060` | `#f0f2f5` | — | **base del sitio** |
| `--tbt-n050` | `#f7f8fa` | — | tarjeta elevada |
| `--tbt-n000` | `#ffffff` | — | tarjeta |

## 2. Marca

| color | relleno | texto en oscuro | texto en claro | tinta sobre el relleno |
| --- | --- | --- | --- | --- |
| crimson (Mr. Pablunt) | `#c2272d` | `#ef4a52` (5.34) | `#b81f27` (6.44) | `#f4f5f6` (5.31) · `#ffffff` (5.80) |
| ámbar (Skip a Skill) | `#ffb621` | `#ffb621` (11.08) | `#a34c07` (5.84) | `#12161b` (10.35) |
| bone (The Blunt Tapes) | `#e7e9ec` | `#e7e9ec` (15.98) | `#1c2b33` (14.56) | `#12161b` |
| azul (medición / bot) | `#0064e0` | `#7cc4ff` (10.37) | `#0064e0` (5.39) · `#0b5cad` (6.67) | `#ffffff` (5.39) |

Hover del relleno crimson: `#a71f26` (7.32:1 con blanco). El ámbar **no** se aclara ni se
oscurece en hover: se sube la sombra, no el color (es el marcador de "Skip a Skill").

## 3. Semánticos

Cada rol tiene versión texto, tinte (`-soft`) y borde (`-line`). Mismo significado en los
dos temas; en claro el color es más denso porque compite con blanco.

| rol | oscuro | claro | para qué |
| --- | --- | --- | --- |
| ok | `#46c98b` | `#0f6b3c` | master dentro de rango, exportación lista |
| warn | `#ffb621` | `#a34c07` | pico alto, "Próximamente", pendientes |
| bad | `#ff6b73` | `#c4314b` | recorte, error, LUFS fuera de objetivo |
| info | `#7cc4ff` | `#0b5cad` | enlace, referencia medida, dato neutro |

## 4. Rampa espectral (gráficas, medidores, plano del bot)

Cuatro pasos ordenados por energía, del grave al pico. Es la misma rampa en catálogo,
en el campo espectral de la landing y en las curvas del bot.

| paso | rol | oscuro | claro |
| --- | --- | --- | --- |
| 1 | Grave (control, LF) | `#3f9c8f` | `#1f6f66` |
| 2 | Clara (plano, medios) | `#b9bec4` | `#5a6067` |
| 3 | Brillo (HF, aire) | `#ffb621` | `#a34c07` |
| 4 | Pico / marca | `#ef4a52` | `#b81f27` |

Estructura de la gráfica: `--chart-grid` `#26292e` / `#e4e6eb`, `--chart-axis` `#8d9298` /
`#656b73`, `--chart-track` `#3a3f45` / `#ced0d4`. Los cuatro pasos separan ≥5.0:1 contra su
tarjeta (5.54–10.42 en oscuro, 5.84–6.44 en claro), pero **la rampa no sobrevive en
blanco y negro**: 1 y 4 comparten luminancia (0.268 vs 0.239) y 2 y 3 también
(0.511 vs 0.548). Toda serie dibujada con estos pasos lleva etiqueta de texto o patrón de
línea distinto, no solo color.

## 5. Reglas de uso

1. Un color de marca por superficie: crimson manda en la landing; en el bot el azul sigue
   siendo el acento de acción, pero **el botón MASTER** —la acción única del flujo— se pinta
   de identidad: relleno `#c2272d` con `#f4f5f6` encima (5,31:1) y hover `#a71f26`. Es el
   único crimson de la capa de acción del bot, y por eso se ve como «el» control.
2. El crimson de relleno (`#c2272d`) **nunca** es texto en claro; ahí existe `#b81f27`.
3. Ámbar como relleno siempre con tinta `#12161b`, nunca con blanco (1.76:1).
4. Los tintes `-soft` van solo dentro de una tarjeta `--site-surface`: sobre la base clara
   separan 1.03-1.05:1 (invisible). Si un chip vive sobre `--site-bg`, se le añade su `-line`.
5. `--site-accent` crimson no se usa como texto sobre los tintes semánticos oscuros
   (3.81–3.94:1 medidos). Sobre un tinte: `--site-fg` o el color del propio rol.
6. Foco de teclado: `--ui-focus` — ámbar en oscuro (11.08:1), quemado en claro (5.21:1),
   siempre 2 px con 2 px de offset.
7. `--site-on-accent` oscuro es `#f4f5f6`, no blanco puro: el blanco sobre crimson vibra.
8. Radio: 12 px en la app (`--tbt-r-md`), 14 px en la landing (`--tbt-r-lg`). No mezclar.
9. Los estados desactivados se resuelven con opacidad del contenedor (0.45), no con gris.

## 6. Cambios que esto implica en el bot

Hoy el bot declara color propio. Tres parejas no llegaban a AA y se corrigen con la
paleta; el resto se mantiene para no romper nada ya validado visualmente.

| token actual | valor | problema medido | pasa a |
| --- | --- | --- | --- |
| `--amber` | `#b45309` | 4.48:1 sobre `#f0f2f5` | `#a34c07` (5.21) |
| `--ok` | `#14804a` | 4.44:1 sobre `#f0f2f5` | `#0f6b3c` (5.87) |
| `--dim` | `#74767a` | 4.06:1 sobre `#f0f2f5` | desaparece → `--site-muted` `#656b73` (4.80) |
| `--warn-soft` | `#fbf0e3` | 1.00:1 vs la base, ilegible como chip | `#fbead2` (1.05 vs base, 1.18 vs tarjeta) |
| `--ok-soft` | `#e8f5ee` | 1.00:1 vs la base | `#e3f2e9` |
| `--bad-soft` | `#fcecef` | 1.02:1 vs la base | `#fce9ec` |
| `--accent-soft` | `#e7f0fe` | 1.02:1 vs la base | `#e3eefc` |
| `--site-radius` | `12px` | — | se queda 12 px |
| `--site-accent` | `#0064e0` | — | se queda (blanco encima 5.39:1) |

## 7. Parejas medidas

`python tools/palette_check.py` resuelve `design/tokens.css`, aplanan los `rgba()` sobre su
tarjeta y aplica la fórmula `(L1+0.05)/(L2+0.05)`. Umbral 4.5:1 para texto, 3:1 para marcas
gráficas, 1.03:1 para separación de tinte. **37 de las parejas son de texto y 16 llegan a
AAA.**

| pareja | primer plano | fondo | razón | nivel |
| --- | --- | --- | --- | --- |
| D fg/base | `#e7e9ec` | sobre `#0c0d0f` | 15.98:1 | AAA |
| D fg/tarjeta | `#e7e9ec` | sobre `#131518` | 15.04:1 | AAA |
| D fg/elevada | `#e7e9ec` | sobre `#1a1d21` | 13.90:1 | AAA |
| D muted/base | `#8d9298` | sobre `#0c0d0f` | 6.20:1 | AA |
| D muted/tarjeta | `#8d9298` | sobre `#131518` | 5.83:1 | AA |
| D accent/base | `#ef4a52` | sobre `#0c0d0f` | 5.34:1 | AA |
| D accent/tarjeta | `#ef4a52` | sobre `#131518` | 5.03:1 | AA |
| D sobre rojo | `#f4f5f6` | sobre `#c2272d` | 5.31:1 | AA |
| D amber/base | `#ffb621` | sobre `#0c0d0f` | 11.08:1 | AAA |
| D amber/tarjeta | `#ffb621` | sobre `#131518` | 10.42:1 | AAA |
| D ok | `#46c98b` | sobre `#131518` | 8.70:1 | AAA |
| D warn | `#ffb621` | sobre `#131518` | 10.42:1 | AAA |
| D bad | `#ff6b73` | sobre `#0c0d0f` | 7.04:1 | AAA |
| D info | `#7cc4ff` | sobre `#0c0d0f` | 10.37:1 | AAA |
| D datos 1 | `#3f9c8f` | sobre `#131518` | 5.54:1 | UI 3:1 |
| D datos 2 | `#b9bec4` | sobre `#131518` | 9.78:1 | UI 3:1 |
| D datos 3 | `#ffb621` | sobre `#131518` | 10.42:1 | UI 3:1 |
| D datos 4 | `#ef4a52` | sobre `#131518` | 5.03:1 | UI 3:1 |
| D grid | `#26292e` | sobre `#131518` | 1.25:1 | tinte |
| D ok/soft | `#46c98b` | sobre `rgba(70,201,139,.14)` | 6.82:1 | AA |
| D warn/soft | `#ffb621` | sobre `rgba(255,182,33,.14)` | 7.87:1 | AAA |
| D bad/soft | `#ff6b73` | sobre `rgba(255,107,115,.14)` | 5.47:1 | AA |
| D info/soft | `#7cc4ff` | sobre `rgba(124,196,255,.14)` | 7.39:1 | AAA |
| D fg/soft ok | `#e7e9ec` | sobre `rgba(70,201,139,.14)` | 11.78:1 | AAA |
| D soft ok vs tarjeta | `rgba(70,201,139,.14)` | sobre `#131518` | 1.28:1 | tinte |
| D soft warn vs tarjeta | `rgba(255,182,33,.14)` | sobre `#131518` | 1.32:1 | tinte |
| D foco | `#ffb621` | sobre `#0c0d0f` | 11.08:1 | UI 3:1 |
| L fg/base | `#1c2b33` | sobre `#f0f2f5` | 12.98:1 | AAA |
| L fg/tarjeta | `#1c2b33` | sobre `#ffffff` | 14.56:1 | AAA |
| L fg/elevada | `#1c2b33` | sobre `#f7f8fa` | 13.70:1 | AAA |
| L muted/base | `#656b73` | sobre `#f0f2f5` | 4.80:1 | AA |
| L muted/tarjeta | `#656b73` | sobre `#ffffff` | 5.38:1 | AA |
| L accent/base | `#0064e0` | sobre `#f0f2f5` | 4.80:1 | AA |
| L sobre azul | `#ffffff` | sobre `#0064e0` | 5.39:1 | AA |
| L crimson texto | `#b81f27` | sobre `#f0f2f5` | 5.74:1 | AA |
| L crimson tarjeta | `#b81f27` | sobre `#ffffff` | 6.44:1 | AA |
| L amber texto | `#a34c07` | sobre `#f0f2f5` | 5.21:1 | AA |
| L amber tarjeta | `#a34c07` | sobre `#ffffff` | 5.84:1 | AA |
| L ok | `#0f6b3c` | sobre `#ffffff` | 6.59:1 | AA |
| L ok/soft | `#0f6b3c` | sobre `#e3f2e9` | 5.69:1 | AA |
| L bad | `#c4314b` | sobre `#ffffff` | 5.40:1 | AA |
| L bad/soft | `#c4314b` | sobre `#fce9ec` | 4.63:1 | AA |
| L info | `#0b5cad` | sobre `#ffffff` | 6.67:1 | AA |
| L info/soft | `#0b5cad` | sobre `#e3eefc` | 5.69:1 | AA |
| L tinta/soft warn | `#1c2b33` | sobre `#fbead2` | 12.34:1 | AAA |
| L datos 1 | `#1f6f66` | sobre `#ffffff` | 5.96:1 | UI 3:1 |
| L datos 2 | `#5a6067` | sobre `#ffffff` | 6.36:1 | UI 3:1 |
| L datos 3 | `#a34c07` | sobre `#ffffff` | 5.84:1 | UI 3:1 |
| L datos 4 | `#b81f27` | sobre `#ffffff` | 6.44:1 | UI 3:1 |
| L grid | `#e4e6eb` | sobre `#ffffff` | 1.25:1 | tinte |
| L borde | `#ced0d4` | sobre `#ffffff` | 1.54:1 | tinte |
| L foco | `#a34c07` | sobre `#f0f2f5` | 5.21:1 | UI 3:1 |
| L soft warn vs tarjeta | `#fbead2` | sobre `#ffffff` | 1.18:1 | tinte |
| L soft ok vs tarjeta | `#e3f2e9` | sobre `#ffffff` | 1.16:1 | tinte |
| L soft bad vs tarjeta | `#fce9ec` | sobre `#ffffff` | 1.17:1 | tinte |

---

*Nota de marca:* crimson `#c2272d` y ámbar `#ffb621` salen del logotipo oficial (gorro con
boca de sierra) y bone `#e7e9ec` del sello The Blunt Tapes; el base `#0c0d0f` es el fondo
real del logo, no un negro puro.
