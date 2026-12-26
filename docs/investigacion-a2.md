# ezdavai hasta el A2: investigación, diseño y trazabilidad

Fecha: 26 de diciembre de 2026. Esta nota separa las **fuentes consultadas** de las **decisiones editoriales** propias. Una cosa es que una fuente fije un marco; otra muy distinta es que el contenido de la app sea copia literal de una lista oficial.

## 1. Qué se contrastó

### Marco de niveles

- **Council of Europe (2020), Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume.** Consulta: [documento oficial](https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4) y [capítulo 3 con escalas A2](https://rm.coe.int/chapter-3-communicative-language-activities-and-strategies/1680a084b4). Se usaron los descriptores de A2: comprender frases y expresiones de uso frecuente sobre uno mismo, la familia, compras, el entorno inmediato y el trabajo; comunicarse en tareas sencillas y cotidianas; describir de forma sencilla personas, condiciones de vida, rutinas y gustos; encadenar frases con conectores sencillos. El A2 no implica un vocabulario cerrado: los recuentos concretos son de los exámenes, no del MCER.
- **Estándar ruso de nivel básico (TBU/A2).** Consulta de la reproducción pública del *Государственный образовательный стандарт по русскому языку как иностранному. Базовый уровень*: [TORFL.it · Standard TBU](https://www.torfl.it/Standard_TBU), 26-12-2026. El documento fija 180–200 horas de estudio después del elemental, **1300 unidades léxicas**, los temas comunicativos y el inventario gramatical. Entre sus exigencias están: los seis casos, adjetivos y pronombres declinados, imperativo, tiempos y aspecto, verbos de movimiento sin y con prefijos, numerales ordinales, oraciones de relativo y condicionales sencillas.
- **Referencia de nivel elemental (A1):** nuestro tramo A1 mantiene como referencia las 780 unidades del estándar elemental; el actual A2 se añade encima, no sustituye al A1.
- **Limitación explícita:** el estándar TBU incluye producción oral y escrita evaluables en un examen oficial. La app practica audición, reconocimiento, construcción y evidencia semanal, pero **no administra un examen oficial ni certifica nivel**. Esto se dice también en la propia Guía de la app.

### Pedagogía de la práctica

El 26-12-2026 se cotejaron metadatos bibliográficos con la API de Crossref. Los DOI enlazan a los artículos reales:

| Uso en la app | Trabajo | DOI |
| --- | --- | --- |
| Recuerdo activo antes de releer | Dunlosky et al. (2013), *Improving Students' Learning With Effective Learning Techniques* | [10.1177/1529100612453266](https://doi.org/10.1177/1529100612453266) |
| Práctica de recuperación | Adesope, Trevisan & Sundararajan (2017), *Rethinking the Use of Tests* | [10.3102/0034654316689306](https://doi.org/10.3102/0034654316689306) |
| Práctica espaciada | Kim & Webb (2022), *The Effects of Spaced Practice on Second Language Learning* | [10.1111/lang.12479](https://doi.org/10.1111/lang.12479) |
| Instrucción explícita con práctica | Norris & Ortega (2000), *Effectiveness of L2 Instruction* | [10.1111/0023-8333.00136](https://doi.org/10.1111/0023-8333.00136) |
| Feedback oral | Lyster & Saito (2010), *Oral Feedback in Classroom SLA* | [10.1017/S0272263109990520](https://doi.org/10.1017/S0272263109990520) |
| Pronunciación entrenada | Lee, Jang & Plonsky (2015), *The Effectiveness of Second Language Pronunciation Instruction* | [10.1093/applin/amu040](https://doi.org/10.1093/applin/amu040) |
| Planificación de intenciones | Gollwitzer & Sheeran (2006), *Implementation Intentions and Goal Achievement* | [10.1016/S0065-2601(06)38002-1](https://doi.org/10.1016/S0065-2601(06)38002-1) |

Los trabajos sobre input comprensible (Hu & Nation, 2000) y output (Swain, 1995) se mantienen como orientación pedagógica; no se usaron para fijar cifras de vocabulario. La lista de 520 palabras A2 es una selección editorial propia, inspirada en frecuencia y temas del TBU; no se descargó una lista oficial de 1300 palabras ni se afirma equivalencia literal con ella.

### Audio

Los 1323 MP3 de la app se generan una sola vez con Piper 1.9.2 y la voz `ru_RU-dmitri-medium`, cuyo `MODEL_CARD` declara el dataset CC0. El motor no se distribuye; solo los MP3 resultantes. La pronunciación A2 se renovó con el mismo criterio que la A1. La revisión de calidad es técnica (decodificación, duración, manifest y reproducción); no es una evaluación auditiva humana.

## 2. Decisiones de diseño

- **Continuidad:** 24 semanas A1 + 24 semanas A2 = 48 semanas, seis fases por nivel. No se borran ids, progreso ni lecciones A1.
- **Carga:** cada semana A2 tiene dos notas de gramática/uso, una nota de vocabulario, tres retos léxicos con audio y tres retos propios (elección, orden o lectura/escucha) más el emparejamiento. Total: ocho retos por semana, 192 retos A2; 426 retos en toda la ruta.
- **Vocabulario:** 568 entradas del manual + 212 de ampliación A1 + 520 de ampliación A2 = **1300** entradas, 20 temas. Los ids originales no cambian.
- **Progresión de gramática A2:**

| Semanas | Foco | Fuente del foco |
| --- | --- | --- |
| 25–28 | sistemas de casos en plural, adjetivos y pronombres declinados, imperativo | TBU: морфология, imperativo |
| 29–32 | verbos de movimiento con prefijos, aspecto en pasado, futuro y planes | TBU: глаголы движения с приставками, вид, времена |
| 33–36 | viajes, servicios, restaurantes, salud | TBU: ситуации общения |
| 37–40 | oraciones de relativo, carácter, emociones, comparación, anécdota y estilo indirecto | TBU: сложноподчинённые предложения, косвенная речь |
| 41–44 | trabajo/estudios, idiomas, metas, tecnología | TBU: темы «учёба, работа», цели и условия |
| 45–48 | cultura, viajes, simulacro y tarea integradora | evaluación y transferencia |

- **Temas TBU que la app trabaja de forma explícita:** relato sobre uno mismo, familia y amigos, estudios y trabajo, idioma que se estudia, día laboral, tiempo libre, ciudad natal, salud y clima. Se distribuyen entre las semanas 33–48, sobre la base ya construida en A1.
- **Qué no se promete:** la app no sustituye las 180–200 horas de instrucción del estándar ni el subtest oral; el plan de estudio externo sigue siendo parte del método. La autoevaluación A2 es una lista de control, no una certificación.

## 3. Las tres pasadas

### Pasada 1 — investigar y verificar fuentes

- Se consultó el estándar TBU/A2 y el Companion Volume del MCER; se extrajeron horas, cifra léxica, temas e inventario gramatical.
- Se verificaron las referencias pedagógicas existentes mediante búsqueda bibliográfica y DOI/Crossref; no se añadieron citas inventadas.
- Se hizo un inventario del A1 (24 semanas, 234 retos, 780 entradas) para no duplicar gramática sin consolidarla y para reutilizar el sistema de práctica.
- Resultado: el plan de 24 semanas A2 y las fuentes de esta nota.

### Pasada 2 — analizar y corregir

- Revisión semántica de las 520 entradas A2, las 24 semanas y sus respuestas; revisión de estructura, IDs, referencias de vocabulario y ambigüedad de opciones mediante pruebas automatizadas.
- Revisión independiente del contenido ruso (subagente revisor, solo lectura). Emitió 20 correcciones en un primer adelanto y 24 observaciones finales: 6 de acentuación, 12 de unicidad o redacción corregidas, 5 precisiones menores corregidas y una limitación de calibración documentada abajo.
- Correcciones concretas: `смотри́те`, `кури́те`, `слова́`, `дома́`, `станови́тся`, `противопоставле́ние`; colocación `задать вопрос` en lugar de `спросить вопрос`; `об этом фильме`; contextos que fuerzan presente, futuro o aspecto; eliminación de distractores que también eran válidos; explicaciones de imperativo y estilo indirecto reformuladas; el «simulacro» de la semana 47 pasó a llamarse **repaso final de vocabulario y gramática** porque no incluye lectura ni audición de comprensión; se corrigieron definiciones de `лист`, `мешать/помешать`, `одолжить` y `собираться`; la etiqueta del tema de verbos pasó a «Verbos (aspecto)» para no prometer un orden aspectual uniforme.
- No se cambió ninguna prueba para ocultar un fallo. Las expectativas actualizadas (48 semanas, 12 fases, 1300 palabras, 20 temas, 14 E2E) corresponden a la ampliación pedida y a una nueva prueba funcional de la semana A2 25.

### Pasada 3 — comprobar de nuevo

- `npm test`: unitarias, incluidas cobertura de audio para **todos** los textos pronunciables del curso y del vocabulario.
- `npm run test:all`: build de TypeScript, 13 E2E, auditoría axe, PWA y offline.
- Recorrido manual de la web: onboarding, ruta A1+A2, semana 25, vocabulario 1300 y reproducción de audio.
- Wails: build, instalación del instalador y arranque; audio incluido comprobado desde la interfaz.
- Publicación: nueva versión de la web, rama `gh-pages` actualizada y release con EXE/instalador.

## 4. Estado de verificación al cerrar esta nota

Ver la sección «Verificación» del README para los resultados exactos de la última ejecución. Cualquier cifra de esta investigación que no coincida con los datos presentes en `src/data` debe considerarse obsoleta y prevalece el dato compilado.

### Limitaciones editoriales que conviene no maquillar

- El repaso de la semana 47 es de vocabulario y gramática; **no es un simulacro completo del TBU**. Un examen oficial incluye lectura, audición, escritura y producción oral que la app no administra.
- La selección de 520 palabras A2 es propia. Incluye unas pocas unidades abstractas o institucionales de borde A2/B1 (por ejemplo `государство`, `общество`, `суд`, `налог`, `аренда`, `страховка`) que aparecen en textos informativos y formularios; se tratan como vocabulario de reconocimiento, no como léxico que deba producirse de memoria. El siguiente tramo debería revisar su calibración al B1.
- La pronunciación se validó técnicamente (MP3 decodificables, manifiesto completo, reproducción en web y escritorio), no con una evaluación auditiva humana nativa.

### Cierre comprobado de la pasada 3 (26-12-2026)

- `npm test`: **51/51** pruebas en 5 archivos; incluye 520 entradas A2, 24 semanas A2, acentos, respuestas y cobertura de los 1323 audios.
- `npm run test:all`: build de producción correcto y **14/14** E2E, incluidas una lección A2 completa (semana 25), una comprobación específica de audio A2 con respuesta `206` y estado `is-playing`, auditoría axe sin violaciones y PWA offline.
- Comprobación de estados: con 24 semanas completas, el inicio muestra la semana 25 de 48 (fase 7); con 48, muestra «¡Llegaste a A2!», `48/48` y `100%`; sin errores de página.
- Wails v1.3.0: ejecutable de 21.217.280 bytes e instalador de 14.727.717 bytes; instalación silenciosa con código 0; SHA-256 del ejecutable instalado idéntico al portable; ventana real inspeccionada con UIAutomation (botón de audio invocado y ajustes con «v1.3»).
- Web pública https://darkscatstudios.github.io/ezdavai/: índice actualizado a `assets/index-DR8nh49E.js`, ruta de la semana 25 con 10 palabras y 3 notas, lección con audio A2 (respuesta `206` e `is-playing`), MP3 público de `жизнь` con respuesta 200.
- Release https://github.com/darkscatstudios/ezdavai/releases/tag/v1.3.0: tres assets cargados y con tamaños correctos (`ezdavai.exe` 21.212.280 bytes; instalador 14.727.717 bytes; `SHA256SUMS.txt` 172 bytes).
