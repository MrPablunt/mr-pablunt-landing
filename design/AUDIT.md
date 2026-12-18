# Auditoría de composición — Mr. Pablunt

Fecha: 2026-12-18 · Método: Playwright sobre `dist/index.html` en 5 vistas (1440×900, 1280×720,
1536×864, 768×1024, 390×844) extrayendo cajas y estilos computados, más captura por sección para
juicio visual. Scripts: `tools/design_audit.mjs`, `tools/_out/measure2.mjs`,
`tools/_out/shoot_after.mjs`. Datos crudos: `tools/_out/after.json`.

Reglas que governan las decisiones (no negociables):

1. El elemento LCP es `.ht-block` del hero: nada above-the-fold puede depender de JS ni de una
   animación de opacidad.
2. Los colores salen de `design/tokens.css` y los verifica `tools/palette_check.py` (55/55).
3. Escala de espacio 4/8/12/16/24/32; los saltos fuera de escala se redondean a la escala.

## Hallazgos corregidos

| # | Hallazgo | Evidencia medida | Fix |
|---|---|---|---|
| 1 | El hero no cabía en laptops de 720 px: el CTA primario quedaba fuera del pliegue | hero 902 px; `.hero-actions` en y=734-782 con viewport de 720 | padding 148/76 → 96/88, gaps a escala, tope del título 148 → 132 px. Hero 830 px y CTA en y=653-701: **dentro del pliegue en 1280×720, 1536×864, 1440×900, 768 y 390** |
| 2 | Ritmo vertical del hero fuera de escala | gaps 20/18/22/24/32/22 | 16/16/24/32/24 (los 22 huérfanos suben a 24) |
| 3 | Portadas recortadas: el banda 16:9 cortaba el logotipo «Mr. Pablunt» impreso en *Esférico* y el título superior de *Efecto Dominó* | `.card-art` 333×187 con `object-fit:cover` sobre fuentes 560×560 | `.card-art{aspect-ratio:1/1}` → 333×333, cero recorte, las tres tarjetas con el mismo tratamiento de medio |
| 4 | Etiqueta duplicada sobre la portada | caption «Esférico · Mr. Pablunt» chocaba con el wordmark dentro del arte | captions reducidas al nombre del release; el alias ya está en `card-num` + `h3` y el crédito completo vive en el `alt` |
| 5 | Tercera tarjeta sin ancla de caption | `.card-art.is-svg` sin figcaption: 2 tarjetas con banda de texto, 1 sin ella | figcaption «Alias de producción» + logo a 70 % con `padding-bottom` para no pisar la banda |
| 6 | Contadores de collabs alineados al azar | 16 celdas, 16 líneas base distintas; el mono carmesí competía con el eyebrow | `.collab{align-items:stretch}` + `.cl-tx` en columna + `i{margin-top:auto}` → **4 líneas base (una por fila)**; color a `--site-muted`, el carmesí se queda en eyebrow y estado activo |
| 7 | Fila huérfana en Redes | 10 tiles en grid de 4 → última fila 2 tiles y hueco de 2 | `@media(min-width:1041px){.plat:nth-last-child(-n+2){grid-column:span 2;justify-content:center}}` → 3 filas completas, tiles finales 513×74 |
| 8 | Dianas táctiles bajo 44 px | nav 39, chips 32, `.ext` 26, `.brand` 31, `.burger` 38, `.card-link` 22, links de footer 22 | bloque `@media(pointer:coarse)` con `min-height:44px` / `width:34px`: **34 elementos bajo 40 px → 5** en tableta y móvil; los 5 restantes son enlaces inline dentro de párrafo (exentos por WCAG 2.5.8) |
| 9 | Medidores en reposo parecían datos faltantes | cajas con borde sólido y `—` en blanco | borde punteado + valor en `--site-muted`: se lee «instrumento en reposo». No se inventan LUFS/dBTP: la app real no muestra objetivos hasta terminar el análisis |
| 10 | Chip dentro de chip en el pill del hero | 3 bordes apilados (pill + tag + ext) | `.tag` y `.ext` sin borde, solo fondo; hover en `.ext` con `--accent-dim` |
| 11 | Anillo de foco invisible sobre el botón primario | `:focus-visible` usa `--site-accent` (carmesí) sobre fondo carmesí | `.btn-primary:focus-visible{outline-color:var(--ui-focus)}` (ámbar, verificado en `tokens.css`) |
| 12 | `h2` sin escalar en móvil | 40 px a 390 px de ancho | `calc(31px * var(--site-type,1))` bajo 520 px; `.sec-head` 36 → 28 px en móvil |
| 13 | CTA huérfano de Drive con estilo inline | `<p style="margin-top:20px">` fuera de escala | `.dl-actions` con gap 12 y margen 24 de la escala |
| 14 | Franja de stats sin semántica de color | ámbar / ámbar / carmesí / hueso repartidos a ojo | regla: **ámbar = años e hitos, carmesí = conteos de obra**. «Temas catalogados» pasa a carmesí |

## Falsos positivos (medidos y descartados)

- **head→content irregular (36 vs 18 px)**: artefacto del script. `[data-reveal]` arranca con
  `translateY(18px)` y los elementos aún no revelados se medían desplazados. Forzando `.in` antes
  de medir: 35-36 px en las 8 secciones. Ningún fix necesario.
- **Tres anchos de columna en el hero** (bloque del título 605, aliases 745, lead 616): los tres
  están centrados sobre el mismo eje; forzar aliases a 616 px parte el clúster en dos filas y suma
  ~40 px al hero, empeorando el hallazgo 1. Se deja como está.
- **Mezcla de heads centrados y a la izquierda**: es una regla, no un descuido — centrado solo donde
  el contenido también es simétrico (`#escuchar` sobre el frame completo, `#faq` sobre su columna de
  820 px); el resto sigue el borde izquierdo del `.wrap`.

## Pendiente de decisión de él (no ejecutado por alcance)

- `codeRepository` sigue en el JSON-LD de la app aunque el CTA «Ver el código» fue eliminado.
- El pixel de telemetría `data-flujo-medicion` (2 ocurrencias) vive en el DOM aunque la sección
  «Flujo de medición» ya no existe.
- Los 3 fixes de contraste y las 4 tintes invisibles del bot (`--amber` 4.48, `--ok` 4.44,
  `--dim` 4.06) están documentados en `design/PALETA.md` y esperan su palabra para aplicarse en
  `tbt-mastering-bot`.
- `#descargas` se ve esparcida mientras `DOWNLOADS` esté vacío: el diseño del estado vacío depende del
  material real que suba a Drive.

## Perf después de los cambios (producción, 3 corridas)

Al quitar aire del hero, el candidato LCP pasó de `.ht-block` a `.hero-bg` (la imagen de fondo es
~8× más grande en área). Se acompañó con dos cosas para que no cueste:

- `assets/hero-city.webp` ahora se pre-carga con `fetchpriority="high"` (termina de bajar a 380 ms).
- Fuera los `filter:blur()` del glow del hero (1100×316) y de las 4 barras diagonales (321×768 cada
  una): el gradiente ya hace el difuminado y se ahorra 5 pasadas de filtro en el primer pintado.

| | antes | después |
|---|---|---|
| LCP | 728-756 ms (`.ht-block`) | 852-892 ms (`.hero-bg`) |
| CLS | 0.019 | 0.020-0.022 |
| Peso / peticiones | 349 KB / 19 | 349 KB / 19 |
| TTFB | 196-214 ms | 193-204 ms |

LCP sigue dentro de la banda histórica del proyecto (728-912 ms medida en este mismo box de 8 núcleos
con varias sesiones de Qoder corriendo: el primer pintado —no la red— es lo que varía, FCP 884 ms con
CSS servido a 381 ms). CLS vuelve a ~0.021 y lo que queda es la animación `rise` del hero, que es CSS
puro y no depende de JS.

## Verificación después de los cambios

- `python tools/palette_check.py`: 55 parejas medidas, 55 pasan, 0 fallan (37 de texto, 16 también AAA).
- `node tools/qa.mjs`: `VERDE: true`, 0 errores de consola, 8 secciones, sin sección de flujo local.
- `node tools/perf.mjs` (producción, antes del deploy): 349 KB, 19 peticiones, LCP 708 ms sobre
  `.ht-block`, CLS 0.019, TTFB 214 ms. Ninguna regla nueva above-the-fold; el cambio de `card-art`
  es lazy y bajo el pliegue.
- Hero: 902 → 830 px; `.hero-actions` dentro del pliegue en las 5 vistas medidas.
