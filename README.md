# Landing de Mr. Pablunt

Página oficial de **Mr. Pablunt · Skip a Skill · The Blunt Tapes** (Cuernavaca, Morelos).
Sitio estático de una sola página: HTML + CSS + JavaScript plano, sin framework ni bundler.

**Producción:** https://mr-pablunt.vercel.app
**Identidad canónica:** el alias manda — crimson `#c2272d` = Mr. Pablunt (letra y voz), ámbar `#ffb621` = Skip a Skill (beats), off-white `#e7e9ec` = The Blunt Tapes (sello/archivo).

## Estructura

```
index.html  styles.css  app.js  favicon.svg  robots.txt  sitemap.xml
assets/     portadas, hero, og, casetes, iconos (webp + jpg)
fonts/      Space Grotesk, Manrope, IBM Plex Mono (self-host, subset latin)
tools/      build, QA, screenshots, generación de activos
dist/       salida del build, es lo que se sube (generado, no versionado)
```

`app.js` lleva los datos editables arriba: `TRACKS` (catálogo), `DOWNLOADS` (vacío hasta que haya material en Drive), `WA_NUMBER`, `YT_LIST`.

## Comandos

```bash
node tools/build.mjs                        # arma dist/ desde la raíz + .vercel/project.json
python tools/gen_assets.py                  # regenera favicon/apple-touch/yt-poster (Pillow + tools/_src/)
python -m http.server 4173 --bind 127.0.0.1 --directory dist
node tools/qa.mjs --url=http://127.0.0.1:4173/ --links    # gate de QA (Playwright)
vercel deploy dist --prod --yes             # publicar
```

Playwright se resuelve con `NODE_PATH="C:/Users/pablu/AppData/Roaming/npm/node_modules"`.

### Qué revisa el QA (`tools/qa.mjs`)

Imprime JSON y sale con código ≠ 0 si algo falla: errores de consola; desborde horizontal en 320/390/768/1024/1440; peso y peticiones de la carga inicial; LCP/CLS/TTFB; catálogo (25 → filtro collab → 25); validación y deep link del formulario; apertura de FAQ; que el facade de YouTube no monte iframe hasta el clic y que los embeds de Spotify aparezcan al hacer scroll; imágenes sin `alt` o sin decodificar; controles sin label; iframes sin title; fuentes cargadas; JSON-LD presente y parseable; ausencia de la sección FlujoLocal; estado HTTP de todos los enlaces salientes.

## Reglas del proyecto

- **Contraste AA:** `--brand-red` (`#c2272d`, 3.3:1 sobre el fondo) solo para rellenos con texto off-white encima. Para texto pequeño existe `--site-accent` (`#ef4a52`, 5.29:1). Confundirlos rompe accesibilidad.
- **Reproductores diferidos:** ningún iframe de terceros en la carga inicial. YouTube vive detrás de `#ytFacade` y Spotify dentro de `.embed-slot` con `IntersectionObserver`; el iframe se posiciona en `absolute` para que montar no mueva la página (CLS ≈ 0).
- **Fechas del catálogo:** manda el dossier del artista, no lo que dice Apple Music. Hay discrepancias (Esférico, Asensor, Reflexiones de humo) y por eso esos títulos no entran al JSON-LD.
- **Pixel de medición:** `<script data-flujo-medicion>` solo dispara si `location.hostname` está en su allow-list. Si se cambia de dominio hay que añadirlo ahí o se deja de medir.
- **No se sube la raíz a Vercel directamente:** `build.mjs` arma `dist/`, que excluye `.env*`, `.vercel/` y `tools/`.

## Pendientes conocidos

- `DOWNLOADS` está vacío: hace falta material público en `08_DESCARGAS_PUBLICAS` de Drive, compartido como "Cualquiera con el enlace".
- Ningún `.com` es gratis. `pp.ua` es la ruta gratuita real pero exige verificación por SMS y publica el WHOIS.
- Sigue sin dominio propio: el `canonical` y el `sitemap.xml` apuntan a `mr-pablunt.vercel.app`.
