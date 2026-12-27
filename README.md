# ezdavai · Ruso desde cero — A1 y A2

App para aprender ruso desde cero, de español a ruso, con una ruta completa **A1 + A2**. Toma el dinamismo de las apps de idiomas (micro-lecciones, feedback inmediato, racha, XP, confeti) pero con identidad propia de cuaderno de viaje: papel cálido, tinta azul, rojo constructivista, letras cirílicas y tipografía editorial. Está disponible como web/PWA instalable y como app de escritorio Windows con **Wails + WebView2**.

**App web completa:** https://darkscatstudios.github.io/ezdavai/

La web es el proyecto completo, no una demo: incluye onboarding, ruta A1–A2, lecciones, repaso SRS, diccionario, progreso, audio y PWA, con los mismos datos que la versión de escritorio.

**Repositorio:** https://github.com/darkscatstudios/ezdavai

**Novedades de la v1.3.0:** ruta completa **A1 + A2** (semanas 25–48), 520 palabras nuevas, 1323 audios rusos incluidos y autoevaluación A2.

**Novedades de la v1.4.0:** **diccionario bilingüe español ↔ ruso** de las 1300 entradas del curso, con búsqueda, audio y mazo; páginas estáticas del diccionario, `robots.txt`, `sitemap.xml`, Open Graph, JSON-LD y portada rastreable sin JavaScript.

**Novedades de la v1.4.1:** los campos de nombre dejan de pedir autocompletado personal (`autocomplete="off"`, `name="nickname"`) y pasan a presentarse como apodo opcional. El nombre nunca se envía a un servidor.

## Descargar para Windows

- **Instalador recomendado:** [ezdavai-amd64-installer.exe](https://github.com/darkscatstudios/ezdavai/releases/latest/download/ezdavai-amd64-installer.exe) (14,30 MB). Para Windows 10/11 x64. Se instala por usuario en `%LOCALAPPDATA%\Programs\ezdavai`, crea accesos directos en Inicio y Escritorio, añade un desinstalador y muestra la licencia antes de instalar. La app se instala por usuario (sin administrador); si falta WebView2, el instalador lanza su bootstrapper oficial.
- **Versión portable:** [ezdavai.exe](https://github.com/darkscatstudios/ezdavai/releases/latest/download/ezdavai.exe). Es el mismo ejecutable sin instalador. Cópialo a una carpeta local y ábrelo.

Ni el ejecutable ni el instalador están firmados digitalmente: Windows puede mostrar un aviso de SmartScreen. Para ejecutarlo, elige «Más información» → «Ejecutar de todas formas».

> La app es el gimnasio. Las playlists y el manual son tu clase y tu libro.

![Onboarding de ezdavai](screenshots/01-onboarding.png)

![Diccionario español ↔ ruso de ezdavai](screenshots/11-diccionario.png)

## Probarla en local

Requisitos: Node.js 20+ y npm. Está probada con Node 24 y Microsoft Edge.

```powershell
git clone https://github.com/darkscatstudios/ezdavai.git
cd ezdavai
npm install
npm run dev
```

Abrir **http://127.0.0.1:5173**. La primera vez pide nombre y meta diaria; no hay registro ni servidor. Todo el progreso vive en `localStorage` de ese navegador.

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo en `127.0.0.1:5173` |
| `npm run build` | TypeScript estricto + build de producción en `dist/` |
| `npm run preview` | Sirve `dist/` en `127.0.0.1:4173` |
| `npm test` | 55 pruebas unitarias con Vitest |
| `npm run test:e2e` | Build + fixture + 16 pruebas E2E con Playwright (usa el Edge instalado) |
| `npm run test:all` | Unitarias y después E2E |
| `npm run desktop:build` | Compila Wails y reinstala el .exe en `%LOCALAPPDATA%\Programs\ezdavai` |
| `npm run desktop:install` | Copia el .exe ya compilado y actualiza el acceso directo de Inicio |

## Instalarla como app local (PWA, sin Electron)

La app se puede instalar como aplicación de Windows usando el propio Edge, sin empaquetar otro Chromium:

```powershell
npm run build
npm run preview
```

Abre **http://127.0.0.1:4173** en Edge, pulsa el icono de instalar de la barra de direcciones (o menú → Aplicaciones → Instalar este sitio como aplicación). Se crea una entrada en el menú Inicio y una ventana propia sin barra del navegador.

- El service worker precachea todos los recursos de la app, incluidos los **1323 MP3 de voz** (1348 entradas, unos 9,4 MB, con el PDF de la guía y la imagen social). Una vez cargada, funciona **sin red y con el servidor de preview detenido**; el progreso sigue en `localStorage` de ese navegador. Las páginas estáticas del diccionario se generan después y están disponibles en línea; la app incluye su propio diccionario sin conexión en `#/diccionario`.
- Para actualizarla cuando haya cambios: levanta de nuevo `npm run preview`, carga la app y deja que el service worker se actualice.
- **El audio ruso va incluido en la app**: 1323 clips MP3 (7,6 MB) para las 1300 palabras y los textos de escucha. Se generaron con Piper y la voz `ru_RU-dmitri-medium` (CC0), así que no hace falta instalar voces rusas en Windows ni depender de las voces del navegador. Si algún texto futuro no tiene clip, se intenta usar una voz rusa del navegador y, si no hay, aparece la frase escrita.
- **La PWA no es un .exe redistribuible**: depende de Edge (Chromium está presente en Windows 11). Para un ejecutable nativo está la versión Wails de abajo.

## App de escritorio con Wails (Windows)

Implementada con **Wails v2.17.4** (Go + WebView2). No lleva Electron ni Chromium: el ejecutable pesa **21,52 MB** (incluye los 1323 audios y el diccionario) y usa la WebView2 Runtime 159 que ya tiene Windows.

El instalador deja la app en:

- Ejecutable: `%LOCALAPPDATA%\Programs\ezdavai\ezdavai.exe`
- Accesos directos: menú Inicio y Escritorio → **ezdavai · Ruso desde cero**
- Desinstalador: `%LOCALAPPDATA%\Programs\ezdavai\uninstall.exe` y entrada en Aplicaciones instaladas.
- El frontend es el mismo `dist/` de Vite, incrustado en el binario con `go:embed all:dist`.
- `wails.json` apunta `frontend:dir` a esta misma carpeta para no duplicar proyecto; `wails build` ejecuta `npm run build` y compila.
- `main.go`: ventana de 1280×900, tamaño mínimo 360×640, título «ezdavai · Ruso desde cero».
- `app.go`: punto de inicio mínimo; toda la lógica sigue en TypeScript.
- `npm run desktop:build`: `wails build -skipbindings -clean` + `scripts/install-desktop.mjs` (copia el .exe a LocalAppData y crea el acceso directo de Inicio).
- `npm run desktop:installer`: `wails build -nsis -skipbindings -clean -installscope user`; requiere NSIS 3.13 (`makensis`) en el PATH y genera `build/bin/ezdavai-amd64-installer.exe`. El instalador está en español y muestra la licencia CC BY-NC-ND 4.0.

Para compilarla en Windows: Go 1.23+, el CLI de Wails (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`) y WebView2 Runtime. El binario no se versiona en este repositorio (`build/bin/` está ignorado); las compilaciones se publican como assets en GitHub Releases.

**Nota de WebView2:** en el equipo de pruebas, abrir el .exe desde la carpeta del proyecto dentro de Documentos devolvía `8000ffff: Catastrophic failure`; el mismo binario copiado a `%LOCALAPPDATA%\Programs\ezdavai` arranca correctamente. Por eso el flujo instala allí el ejecutable y el de `build/bin` no debe lanzarse directamente. Ni el ejecutable ni el instalador están firmados; en otro equipo Windows puede mostrar un aviso de SmartScreen.

Verificación realizada sobre la app Wails: carga `http://wails.localhost/#/inicio`, reconoce el puente `window.chrome.webview`, usa **Microsoft Irina** en la palabra del día y en el ejercicio de escucha (eventos `start`/`end`, sin fallback), conserva el progreso al recargar y no muestra errores de página/consola. El registro del service worker se omite en `wails.localhost` porque WebView2 no lo admite; los assets ya van incrustados. La prueba detallada por CDP se hizo con un binario temporal de diagnóstico; el binario final no lleva ese gancho.

## Qué tiene

- **Onboarding** en dos pasos: bienvenida, nombre opcional y meta diaria (20/50/80/110 XP).
- **Hoy**: siguiente semana, progreso de la meta, tres tareas diarias, palabra del día, racha, XP, mazo y acceso a la guía.
- **Ruta**: 48 semanas en 12 fases (24 de A1 + 24 de A2). Se puede abrir cualquier semana; la app propone la siguiente sin completar.
- **Semana**: objetivo, notas de gramática con ejemplos, palabras, evidencia semanal (se guarda) y recursos para profundizar.
- **Lección a pantalla completa**: barra de progreso, combo, barajado de opciones/fichas, 4 tipos de reto:
  - opción múltiple,
- escucha con audio ruso incluido (y frase escrita si no se puede reproducir),
  - ordenar palabras para construir la frase,
  - emparejar ruso y español.
  - Feedback inmediato con explicación, sonido opcional, resumen con XP/precisión/mejor combo, repetición y salida con confirmación.
- **Repaso espaciado (SRS)** con tarjetas ruso → español: «Otra vez», «Bien» y «Fácil» ajustan intervalo y facilidad. Cola diaria de hasta 12 tarjetas.
- **Vocabulario**: **1300 entradas** (568 del manual + 212 de ampliación A1 + 520 de ampliación A2), buscables en ruso o español sin escribir las tildes de acento, filtros por los 20 temas, audio y alta/baja en el mazo.
- **Diccionario bilingüe**: página propia `#/diccionario` con las 1300 entradas en **español → ruso** y **ruso → español**, búsqueda sin tildes, filtro por letra inicial, audio y alta/baja en el mazo. Es el diccionario completo del curso, no un diccionario integral de la lengua rusa. También hay páginas estáticas rastreables en `/diccionario/` y `/diccionario/ruso-espanol/`.
- **Progreso**: nivel, gráfico de los últimos 7 días, 11 logros, bitácora de errores con explicaciones y autoevaluaciones A1 y A2 de 8 «puedo hacerlo» cada una.
- **Guía**: método en tarjetas, 8 principios con fuente, semana ideal de 45 min al día, biblioteca de enlaces y PDF de la guía en la propia app.
- **Ajustes**: nombre, meta diaria, sonido y borrado completo con confirmación.
- **Móvil**: navegación inferior de seis secciones (etiquetas cortas a 320 px), cabecera compacta y tarjetas adaptadas. Respeta `prefers-reduced-motion` y usa foco visible, roles ARIA y `aria-live` en el feedback.
- **SEO**: `robots.txt`, `sitemap.xml`, canonical, Open Graph/Twitter con imagen 1200×630, JSON-LD y portada semántica visible antes de montar React. La propiedad está verificada en Google Search Console y las tres URLs se enviaron a indexación; el detalle está en [diccionario y SEO](docs/diccionario-y-seo.md).
- **Accesibilidad**: contraste AA en textos y botones, foco visible en radios personalizados, landmarks únicos, nombres accesibles coherentes y regiones desplazables enfocables.

## Privacidad del nombre y autocompletado

- No hay backend, cuentas ni analítica: el nombre/apodo y el progreso viven solo en `localStorage` de cada navegador. La app no envía el nombre en peticiones, URL ni HTML.
- Desde la v1.4.1 los campos de nombre usan `autocomplete="off"`, `name="nickname"` y se presentan como **apodo opcional**. Antes usaban `autocomplete="given-name"`, que invita al navegador a ofrecer el nombre guardado en su perfil de autocompletado.
- Si el navegador sigue mostrando un nombre en una sugerencia, esa sugerencia procede de sus propios datos guardados (o de un perfil sincronizado de Chrome/Edge); no se ha recibido desde ezdavai. Se puede borrar en la configuración de autocompletado/formularios del navegador. En un equipo compartido conviene usar un perfil de navegador separado o un apodo.
- Las capturas públicas, la imagen social y los datos de prueba usan el nombre genérico «Alex», no un nombre real.

## Contenido y criterio

- **48 semanas / 12 fases**; **426 retos** en total (234 de A1 y 192 de A2; 8–11 por semana), no solo ítems de reconocimiento: también escucha, orden y emparejamiento. El tramo A2 añade tres retos léxicos con audio por semana y tres retos propios de gramática, orden o lectura.
- **568 entradas léxicas del manual** extraídas de `Ruso_desde_cero.pdf` con `scripts/extract_vocab.py` y repartidas entre las semanas. El acento tónico se conserva con U+0301; las búsquedas lo normalizan.
- **212 entradas A1 nuevas** en `src/data/vocab-a1-expansion.json` (ids `w0569`–`w0780`), repartidas en los 15 temas existentes: números, comida, casa, ciudad, países, naturaleza, salud, ropa, estudios, adjetivos, verbos y conectores. No modifican las 234 lecciones ni los ids originales; entran en el buscador y en el mazo SRS.
- **520 entradas A2 nuevas** en `src/data/vocab-a2-expansion.json` (ids `w0781`–`w1300`), repartidas en los 15 temas anteriores y cinco temas nuevos: vida y sociedad, sentimientos y carácter, cultura y ocio, tecnología y comunicación, y dinero y servicios. Entran en el buscador y en el mazo; no cambian los ids ni el progreso existentes.
- **Semanas 25–48 (A2)** en `src/data/weeks-25-48.json` y `src/data/a2.ts`: plurales de los casos, adjetivos y pronombres declinados, imperativo, verbos de movimiento con prefijos, aspecto en pasado/futuro, relativos, estilo indirecto, servicios, trabajo, estudios, salud, cultura y evaluación. La guía PDF de `public/guia_ruso_24_semanas.pdf` cubre el tramo A1; el marco y el mapa del A2 están en [investigación A2](docs/investigacion-a2.md).
- **Lo que la app no arregla sola**: el manual original tiene 568 entradas; las ampliaciones A1 y A2 llevan el vocabulario de la app a 1300, la misma cifra del estándar TBU/A2 (y 780 unidades del TBU/A1). Es una selección propia de vocabulario frecuente, no una copia de las listas oficiales. Sigue necesitando input real, producción y las playlists. El repaso y la pronunciación usan el audio ruso incluido; si un texto no tuviera clip, se recurre a la voz rusa del navegador y, si no hay, se muestra la frase escrita.

## Estructura

```
src/
  data/        curso de 48 semanas (A1+A2), tipos, vocabulario normalizado y ampliaciones, fases, rúbrica
  lib/         SRS, estadísticas, diccionario, barajado determinista, router hash, voz, sonido, fechas
  state/       reducer tipado, persistencia en localStorage (clave histórica davai:ruso-desde-cero:v1)
  pages/       Onboarding, Hoy, Ruta, Semana, Lección, Repaso, Vocabulario, Diccionario, Progreso, Guía
  components/  AppShell, Brand, ProgressRing, SpeakButton, Modal, Confetti, SettingsDialog
  styles.css   sistema visual propio (sin Tailwind en la app real)
docs/         pronunciación, investigación/verificación A2 y diccionario/SEO
e2e/          16 pruebas Playwright (incl. auditoría axe, PWA offline y SEO) + fixture del curso real
public/audio/ 1323 MP3 de voz rusa para vocabulario y ejercicios de escucha
scripts/      extract_vocab.py, export-e2e-data.mjs, generate-dictionary-seo.mjs, verify-full-course.mjs, install-desktop.mjs
main.go        entrada Wails, ventana y assets incrustados
app.go         startup nativo mínimo de Wails
wails.json    configuración del proyecto Wails
build/         recursos de Windows (icono, manifiesto) y salida bin/
.superdesign/ maquetas HTML y enlaces del proyecto en Superdesign
```

Stack: Vite 8, React 19, TypeScript 7 estricto, Vitest 5, Playwright 1.66, axe-core 4.14, vite-plugin-pwa 2.0 (Workbox), `lucide-react`, fuentes variables Manrope y Unbounded con cirílico (`@fontsource-variable`). Escritorio: Wails v2.17.4, Go 1.26.5, WebView2 Runtime 159. Las pruebas E2E usan `channel: "msedge"`; si tu equipo no tiene Edge, cambia `playwright.config.ts` a tu navegador o instala los binarios de Playwright.

## Verificación

- `npm run build`: TypeScript + Vite correctos.
- `npm test`: **55/55** pruebas en 6 archivos (curso/vocabulario, audio, diccionario, SRS, reducer, barajado/respuestas).
- `npm run test:e2e`: **16/16** pruebas en Edge: onboarding, ruta de 48 semanas, semana A2 25 completa con sus 8 retos, semana 1 completa con 8 retos y 100 XP, fallo y bitácora, repaso SRS, búsqueda/alta en vocabulario, diccionario bidireccional con audio y mazo, guía y PDF, ajustes/reinicio, móvil 390 px, nombre largo, recarga, cambio de lección por URL sin arrastrar estado, **auditoría axe-core sin violaciones en 15 estados** (onboarding, 7 páginas, ajustes, lección y repaso), **PWA** (manifest, service worker activo, PDF/MP3/og-image precacheados y recarga sin red) y **SEO** (robots, sitemap y las dos páginas estáticas de 1300 entradas con búsqueda).
- Comprobación visual: capturas en `screenshots/` y revisión de las mismas.
- El barajado de opciones usa semilla de sesión: la respuesta correcta no queda fija en la primera casilla.
- Ampliación de vocabulario: 1300 entradas únicas (568 del manual + 212 A1 + 520 A2) repartidas en 20 temas; validados ids, temas, duplicados y acentos; búsquedas de palabras nuevas comprobadas en la interfaz web y la instalada.
- Diccionario: 1300 entradas en cada una de las dos direcciones; búsqueda sin tildes por ruso y español, iniciales de ambos alfabetos, audio ruso para cada entrada y alta en el mazo comprobados con Vitest y E2E. Páginas estáticas `/diccionario/` y `/diccionario/ruso-espanol/`: 1300 artículos en el HTML inicial, búsqueda local y canonical; `robots.txt` y sitemap de 3 URL comprobados con peticiones HTTP reales.
- Visibilidad: propiedad `https://darkscatstudios.github.io/ezdavai/` verificada en Google Search Console con la cuenta de Darks Cat Studios y etiqueta HTML en la portada; sitemap enviado y Google aceptó «Indexing requested» para la portada y las dos páginas del diccionario (añadidas a la cola prioritaria). La tabla de Sitemaps mostraba «Couldn't fetch» en la comprobación inmediata, aunque el XML es válido y responde 200 a Googlebot. IndexNow aceptó las tres URL (`202 Accepted` en api.indexnow.org y `200 OK` en Bing); el ping de sitemaps de Google devolvió 404 porque está retirado. Detalle en [diccionario y SEO](docs/diccionario-y-seo.md).
- Curso A2: 24 semanas, 192 retos, 1300 palabras, fases 7–12, autoevaluación A2 y pruebas específicas de datos; las fuentes y las tres pasadas de investigación/análisis/verificación están en [docs/investigacion-a2.md](docs/investigacion-a2.md).
- Audio ruso incluido: 1323 MP3 válidos para las 1300 entradas y los textos de escucha; comprobado en Edge headless que los botones de vocabulario y escucha solicitan y reproducen el MP3 incluido y que el service worker los precachea. La app ya no depende de voces rusas del sistema.
- Escritorio Wails v1.4.1: `npm run desktop:installer` correcto; .exe de **21,52 MB** e instalador de **14,30 MB**; instalación silenciosa correcta, hash del .exe instalado igual al portable, arranque y UIAutomation sobre la ventana real (ajustes con v1.4.1). El diccionario ya se había comprobado por UIAutomation en v1.4.0 y sigue cubierto por las pruebas E2E.
- Instalador NSIS 3.13 (ámbito de usuario): instalación silenciosa comprobada, accesos directos en Inicio y Escritorio, entrada de desinstalación en el Registro y arranque correcto del .exe instalado.
- Pasada adicional de diciembre de 2026:
- recorrido automático real del tramo A1 (**24 semanas y 234 retos**) al 100 %, con 2820 XP, 163 tarjetas, logro A1 desbloqueado, 0 errores de página/consola; barrido de **12 anchos entre 320 y 1440 px** sin desbordamiento horizontal y con nombre de 35 caracteres; verificación de foco visible con teclado. El guion de la travesía completa es `scripts/verify-full-course.mjs` (necesita `npm run preview` en 4173).
  - revisión independiente de las 24 semanas de ruso: 5 imprecisiones corregidas (acento de шокола́д, regla de plurales, una explicación de adjetivos en prepositivo, un ejercicio de aspecto ambiguo y una errata de pronunciación).
  - antes de incluir audio propio se probó la voz del sistema: Windows añadió **Microsoft Irina y Microsoft Pavel**; en una ventana visible de Edge la app pronunció una palabra y un ejercicio de escucha con Microsoft Irina (eventos `start`/`end`). La solución publicada ya no depende de esas voces: usa los MP3 incluidos. La investigación de opciones está en [pronunciación](docs/pronunciacion-investigacion.md).

## Diseño en Superdesign

Proyecto de Superdesign creado antes del renombre con el título [давай · Ruso desde cero](https://superdesign.dev/teams/eb175161-a512-4ba6-bb06-d0f199387a98/projects/dbb69713-d8a5-428f-89c4-8f7efa610fdc). En `.superdesign/README.md` están los tres drafts importados y sus previews (onboarding, inicio y lección); conservan la marca anterior. Son maquetas estáticas de revisión: la app implementada es la fuente de verdad.

## Licencia

© 2026 **Darks Cat Studios**. La app, su código fuente y sus recursos están bajo **[Creative Commons Atribución-NoComercial-SinDerivadas 4.0 Internacional (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es)**.

- Se puede usar la app y compartir copias sin cambios con fines no comerciales, siempre que se acredite a **Darks Cat Studios** y se enlace la licencia.
- **No se permite lucrar con la app ni con su código** ni usar material modificado derivado de ellos.
- El texto legal completo está en [`LICENSE`](LICENSE). Para permisos comerciales o de adaptación, hay que pedir autorización expresa a Darks Cat Studios.

Es una licencia de código disponible con uso gratuito no comercial, no una licencia open source: restringe expresamente el uso comercial y las obras derivadas.

## Créditos y antecedentes

Contenido basado en la guía `Ruso_desde_cero_plan_24_semanas.pdf` y el manual `Ruso_desde_cero.pdf` del usuario. La evaluación de las playlists que alimenta la guía fue estructural (metadatos, títulos, orden, duración y descripción pública), no un visionado íntegro. Las fuentes académicas citadas están en la propia página de la Guía y en el PDF de 24 semanas.

© 2026 **Darks Cat Studios**.
