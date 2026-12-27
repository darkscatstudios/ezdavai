# Diccionario bilingüe y visibilidad en buscadores

Fecha: 26 de diciembre de 2026 · versión 1.4.0; mantenimiento 1.4.1 (privacidad del autocompletado).

## Diccionario

La página `#/diccionario` es una sección propia de la app. Usa como fuente única `src/data/vocab.json`, `src/data/vocab-a1-expansion.json` y `src/data/vocab-a2-expansion.json`: las mismas 1300 entradas del curso, sin añadir ni copiar contenido de terceros.

- Dos direcciones: **Español → Ruso** y **Русский → Español**.
- Búsqueda sin distinguir mayúsculas, tildes ni `ё`; busca por la palabra de entrada, la traducción o el tema.
- Navegación por letra inicial, grupos alfabéticos y carga progresiva (80 entradas por tanda).
- Cada entrada muestra la palabra de entrada, la traducción, el tema, botón de audio ruso y alta/baja en el mazo SRS.
- La lógica compartida y comprobada está en `src/lib/dictionary.ts`, con pruebas en `src/lib/dictionary.test.ts`.
- Se añadió a la navegación lateral y a la barra inferior móvil (seis secciones; a 320 px se usan etiquetas cortas para evitar solapamientos).

**Alcance:** es el diccionario completo de las 1300 entradas del curso, no un diccionario integral de la lengua rusa. No se descargaron diccionarios externos; los términos y traducciones son los del material didáctico de ezdavai.

## Páginas estáticas para buscadores

El router de la app es de hash (`#/diccionario`). Los rastreadores no necesitan ejecutar la SPA para encontrar el diccionario porque `npm run build` ejecuta `scripts/generate-dictionary-seo.mjs` después de Vite y genera dos páginas HTML autocontenidas con todo el contenido:

- `dist/diccionario/index.html` — Español → Ruso.
- `dist/diccionario/ruso-espanol/index.html` — Русский → Español.

Cada una incluye las 1300 entradas en el HTML inicial, búsqueda y filtro por letra con JavaScript progresivo, enlace directo a los MP3 y CTA a la app. Si no hay JavaScript, las entradas siguen siendo consultables.

## SEO técnico

- `index.html`: título y descripción actualizados (A1–A2 + diccionario), `robots` index/follow, canonical, Open Graph y Twitter Cards con imagen 1200×630 (`public/og-image.png`), JSON-LD de `WebSite`, `SoftwareApplication` y `DefinedTermSet`.
- Tarjeta de enlace rica en las páginas estáticas con canonical propio y JSON-LD de `CollectionPage` + `BreadcrumbList`.
- `public/robots.txt` permite el rastreo y apunta al sitemap.
- `dist/sitemap.xml` se genera en cada build con la portada y las dos páginas de diccionario.
- El `index.html` incluye una portada semántica visible si todavía no ha cargado el JavaScript; `src/main.tsx` la retira al montar la app para que no duplique contenido.
- La PWA precachea la app y la imagen social; las páginas estáticas extra se generan después del build de Vite y no forman parte del precache de la app.
- Se actualizó la descripción del `manifest.webmanifest` y se añadió un atajo de la PWA al diccionario.

## Estado en Google Search Console (27-12-2026)

Google decide qué rastrea, indexa y muestra; ninguna acción técnica garantiza una posición.

- **Propiedad añadida y verificada.** En la pestaña de Search Console abierta en Opera GX, con la cuenta de Google de Darks Cat Studios, se añadió el prefijo de URL `https://darkscatstudios.github.io/ezdavai/`. Se eligió la verificación por etiqueta HTML: `google-site-verification` con el valor proporcionado por Google se publicó en la portada y Search Console respondió **«Propiedad verificada · Etiqueta HTML»**. La etiqueta debe permanecer en `index.html`.
- **Sitemap enviado.** Search Console respondió dos veces **«Sitemap submitted successfully»**, la segunda con la URL absoluta `https://darkscatstudios.github.io/ezdavai/sitemap.xml`. La tabla lo muestra como `/sitemap.xml` y, en la comprobación inmediata, su estado era **«Couldn't fetch»**. El archivo devuelve **200** con `application/xml` —también con user-agent de Googlebot— y el XML es válido con 3 URLs. Queda pendiente de que Google lo procese; no se afirma que lo haya leído todavía.
- **Solicitudes de indexación.** En «URL inspection» se consultaron la portada, `/diccionario/` y `/diccionario/ruso-espanol/`. Las tres decían «URL is not on Google» / «URL is unknown to Google». Después de pulsar **Request indexing** en cada una, Google respondió **«Indexing requested — URL was added to a priority crawl queue»**. Es una petición, no una indexación inmediata.
- Google puede tardar días; el estado debe seguirse en Search Console → Pages / Sitemaps y en una búsqueda `site:darkscatstudios.github.io/ezdavai`.

## Comprobaciones realizadas (26-12-2026)

- `npm test`: **55/55** pruebas en 6 archivos; las 4 pruebas nuevas cubren orden de las 1300 entradas en ambas direcciones, inversión de la entrada, búsqueda sin tildes, letras iniciales y filtro alfabético.
- `npm run test:all`: **16/16** E2E; incluye diccionario en la app (búsqueda «agua» → «вода́», cambio a ruso → español, audio con respuesta `206` y `is-playing`, alta en el mazo) y prueba de `robots.txt`, `sitemap.xml` y las dos páginas estáticas con 1300 artículos y búsqueda local. Auditoría axe sin violaciones en 15 estados.
- Web pública https://darkscatstudios.github.io/ezdavai/: devuelve 200 para portada, `robots.txt`, `sitemap.xml`, `og-image.png`, `/diccionario/` y `/diccionario/ruso-espanol/`. Las páginas estáticas tienen 1300 entradas cada una y el buscador devuelve «libro» → «кни́га»; el enlace de audio responde 200. La ruta `#/diccionario` de la app pública busca, cambia de dirección y reproduce el MP3 (`206`, `is-playing`).
- Wails v1.4.0: instalador silencioso correcto; el ejecutable instalado coincide en SHA-256 con el portable; UIAutomation abrió «Diccionario», buscó «agua» y encontró «вода́», invocó el audio y mostró «ezdavai · v1.4» en Ajustes.
- Release https://github.com/darkscatstudios/ezdavai/releases/tag/v1.4.0: tres assets cargados (22.567.424 bytes el ejecutable; 14.994.727 bytes el instalador; 172 bytes `SHA256SUMS.txt`).
- Estado en Google en el momento de cerrar: la web ya es rastreable y está en el sitemap, pero las consultas de búsqueda realizadas ese día aún no mostraban la propiedad. No se ha podido enviar desde Search Console porque falta verificar la propiedad con una cuenta de Google. Google no ofrece una API pública general para forzar la indexación; el envío del sitemap y la solicitud de inspección son pasos manuales de la cuenta propietaria.

## Acciones de visibilidad del 26-12-2026

- Se retiró la palabra «demo» de la presentación del README y se actualizó el título/descripción de la web a **«Curso completo de ruso desde cero (A1–A2) con diccionario»**. La web sirve la app completa, no una maqueta.
- La búsqueda real en Google desde Edge mostró «no obtuvo ningún resultado» antes de verificar la propiedad; Opera GX con la cuenta de Darks Cat Studios quedó disponible el 27-12 para completar Search Console (ver arriba).
- `https://www.google.com/ping?sitemap=…` respondió **404: Sitemaps ping is deprecated**. No sirve para enviar el sitemap.
- **IndexNow**: clave pública `d787cac9c6314047bcecc6c1dcf9114c`, publicada en `https://darkscatstudios.github.io/ezdavai/d787cac9c6314047bcecc6c1dcf9114c.txt` (200, contenido correcto). Se enviaron la portada y las dos páginas del diccionario: `https://api.indexnow.org/indexnow` → **202 Accepted** y `https://www.bing.com/indexnow` → **200 OK**. Google no participa en IndexNow.
- PageSpeed Insights respondió 429 a las consultas sin clave y Rich Results Test mostró un error que pedía iniciar sesión. No se presentan esas métricas como verificadas.
