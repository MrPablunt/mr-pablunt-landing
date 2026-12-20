# Landing de Mr. Pablunt

Página oficial de **Mr. Pablunt · Skip a Skill · The Blunt Tapes** (Cuernavaca, Morelos).
Sitio estático de una sola página: HTML + CSS + JavaScript plano, sin framework ni bundler.

**Producción:** https://mr-pablunt.vercel.app
**Identidad canónica:** el alias manda — crimson `#c2272d` = Mr. Pablunt (letra y voz), ámbar `#ffb621` = Skip a Skill (beats), off-white `#e7e9ec` = The Blunt Tapes (sello/archivo).

## Estructura

```
index.html  styles.css  app.js  robots.txt  sitemap.xml
assets/     portadas, hero, og, casetes, logo oficial, iconos (webp + jpg)
fonts/      Space Grotesk, Manrope, IBM Plex Mono (self-host, subset latin)
tools/      build, QA, screenshots, generación de activos
design/     paleta y auditoría de composición (tokens.css, PALETA.md, AUDIT.md, tablero) — no se publica
dist/       salida del build, es lo que se sube (generado, no versionado)
```

`app.js` lleva los datos editables arriba: `TRACKS` (43 temas, año = fecha oficial de Apple Music cuando existe), `DOWNLOADS` (vacío: la sección muestra «Próximamente»), `WA_NUMBER`, `YT_LIST`. El stat «Temas catalogados» y la banda del catálogo se calculan de `TRACKS`, no se escriben a mano.

## Comandos

```bash
node tools/build.mjs                        # arma dist/ desde la raíz + .vercel/project.json
python tools/gen_logo_icons.py               # regenera favicon-32/apple-touch desde el logo oficial
python tools/gen_assets.py                  # regenera yt-poster (Pillow + tools/_src/)
python -m http.server 4173 --bind 127.0.0.1 --directory dist
node tools/qa.mjs --url=http://127.0.0.1:4173/ --links    # gate de QA (Playwright)
python tools/palette_check.py              # gate de color: 55 parejas WCAG de design/tokens.css
node tools/shoot_palette.mjs               # rediseña design/palette.png desde design/palette.html
node tools/design_audit.mjs                # cajas, tipografía, ritmo y dianas táctiles en 3 vistas
vercel deploy dist --prod --yes             # publicar
```

Playwright se resuelve con `NODE_PATH="C:/Users/pablu/AppData/Roaming/npm/node_modules"`.

## Dónde se publica

Dos hosts, mismo `dist/`:

- **Vercel** (producción, el `canonical` apunta aquí): `vercel deploy dist --prod --yes`.
- **GitHub Pages** (espejo en `mrpablunt.github.io/mr-pablunt-landing/`): `.github/workflows/pages.yml` corre `tools/build.mjs` en CI y sube **solo `dist/`** como artefacto. Pages está en modo `workflow`, no `legacy`: así `tools/` y el resto del repo no quedan publicados.


### Qué revisa el QA (`tools/qa.mjs`)

Imprime JSON y sale con código ≠ 0 si algo falla: errores de consola; desborde horizontal en 320/390/768/1024/1440; peso y peticiones de la carga inicial; LCP/CLS/TTFB; catálogo (43 → filtro collab → 43); sección `#app` completa (enlace del nav, 3 pasos, 3 chips del plano, 3 medidores, 2 CTA y cero enlaces a GitHub en esa fila, su SVG etiquetado) y `SoftwareApplication` dentro del JSON-LD; validación y deep link del formulario; apertura de FAQ; que el facade de YouTube no monte iframe hasta el clic y que los embeds de Spotify aparezcan al hacer scroll; imágenes sin `alt` o sin decodificar; controles sin label; iframes sin title; fuentes cargadas; JSON-LD presente y parseable; ausencia de la sección FlujoLocal; estado HTTP de todos los enlaces salientes.

## Reglas del proyecto

- **Contraste AA:** `--brand-red` (`#c2272d`, 3.3:1 sobre el fondo) solo para rellenos con texto off-white encima. Para texto pequeño existe `--site-accent` (`#ef4a52`, 5.29:1). Confundirlos rompe accesibilidad.
- **Reproductores diferidos:** ningún iframe de terceros en la carga inicial. YouTube vive detrás de `#ytFacade` y Spotify dentro de `.embed-slot` con `IntersectionObserver`; el iframe se posiciona en `absolute` para que montar no mueva la página (CLS ≈ 0).
- **Fechas del catálogo:** manda la API oficial de Apple Music (`https://itunes.apple.com/lookup?id=1539518402&entity=album&country=mx`). El dossier del artista tenía años anteriores para Esférico, Asensor, Efecto Dominó, Reflexiones de humo y Vómito verbal; se corrigieron a la fecha de distribución. Los lanzamientos de 2026 no están en DSP y conservan el año del dossier.
- **Pixel de medición:** `<script data-flujo-medicion>` solo dispara si `location.hostname` está en su allow-list. Si se cambia de dominio hay que añadirlo ahí o se deja de medir.
- **No se sube la raíz a Vercel directamente:** `build.mjs` arma `dist/`, que excluye `.env*`, `.vercel/` y `tools/`.

## Pendientes conocidos

- `DOWNLOADS` está vacío y la sección muestra «Próximamente» con enlace para que le avisen por WhatsApp. Para llenarla: material en `08_DESCARGAS_PUBLICAS` de Drive, compartido como "Cualquiera con el enlace", y se agregan las entradas al array.
- Ningún `.com` es gratis. `pp.ua` es la ruta gratuita real pero exige verificación por SMS y publica el WHOIS.
- Sigue sin dominio propio: el `canonical` y el `sitemap.xml` apuntan a `mr-pablunt.vercel.app`.
