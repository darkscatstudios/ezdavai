# Pronunciación: diagnóstico e investigación

Fecha de la pasada: 26 de diciembre de 2026.

> **Actualización (26 de diciembre de 2026, tarde).** Implementado el audio ruso incluido: **1323 clips MP3** (7,6 MB) para las 1300 palabras y los textos de escucha, generados con **Piper 1.9.2** y la voz **`ru_RU-dmitri-medium` (CC0)**. La app reproduce primero el clip incluido; `speechSynthesis` queda solo como respaldo si un texto futuro no tuviera clip. Ya no hace falta instalar voces rusas ni en Windows ni en el navegador. Los audios se precachean para funcionar sin red.
>
> **Actualización anterior (03:13).** Se instaló el paquete de voces rusas del sistema: Windows añadió **Microsoft Irina** y **Microsoft Pavel**; en Edge visible la app pronunció la palabra del día y una escucha real (eventos `start`/`end`). Se comprobó como alternativa; la app publicada ahora usa el audio propio.

## Conclusión corta

Sí se puede mejorar bastante, y por etapas. Primero hay que resolver que **la app puede quedarse muda**: depende de las voces rusas instaladas en el navegador/sistema. Al inicio de la pasada, esta máquina Windows solo tenía voces registradas de español e inglés y Edge en modo headless devolvió **0 voces** de `SpeechSynthesis`. El fallback escrito funciona, pero no es una clase de pronunciación. Después se instaló el paquete ruso del sistema (Irina y Pavel), que ya se usó desde Edge visible; ver la actualización de arriba.

La mejora con mejor relación esfuerzo/resultado sería:

1. **Audio pregrabado de calidad** para vocabulario y frases (TTS neuronal generado una vez y servido como archivos estáticos).
2. **Modo espejo**: escuchar el modelo, grabar la propia voz, comparar y repetir; sin nube y sin puntuación automática.
3. Solo si se quiere corrección automática: **Azure Pronunciation Assessment**, que ya admite ruso, con un pequeño backend que guarde la clave. Es opcional y tiene límites importantes en ruso (no evalúa prosodia ni devuelve nombres de fonemas).

No se ha implementado ninguna de estas tres cosas en esta pasada: el trabajo fue verificar la app e investigar la viabilidad. La propuesta de interacción está al final.

## Lo que hay hoy y lo que se comprobó

- La app usa Web Speech API (`speechSynthesis`) con una voz `ru-*`, quitando la tilde de acento (U+0301) antes de hablar. Si no hay voz rusa, muestra la frase escrita en el ejercicio de escucha y un aviso al pulsar un altavoz.
- Antes de instalar las voces rusas, se comprobó el flujo real de escucha en Edge headless: la frase se mostró como fallback y la interfaz siguió funcionando. Sin voz rusa no se reproduce nada.
- Al inicio de la pasada, el registro de Windows solo contenía voces `es-ES` y `en-US`; no había paquetes `ru-RU`. Tras instalar el paquete ruso desde Configuración → Hora e idioma → Voz → Añadir voces, aparecen `MSTTS_V110_ruRU_IrinaM` y `MSTTS_V110_ruRU_PavelM`. En Edge visible, `speechSynthesis.getVoices()` devuelve «Microsoft Irina - Russian (Russia)» y «Microsoft Pavel - Russian (Russia)»; la app usó Irina con eventos `start`/`end`. En Edge headless de Playwright la lista sigue vacía.
- `getUserMedia`, `MediaRecorder`, `SpeechRecognition` y `AudioContext` existen en el Edge probado. Con un micrófono falso de Playwright se grabó un clip `audio/webm;codecs=opus` de 2.992 bytes: la base técnica del «modo espejo» funciona en este navegador.
- La app no tiene todavía permiso de micrófono, grabación, reproducción de la propia voz ni ningún tipo de puntuación de pronunciación.

## Opciones

| Camino | Qué aporta | Coste y esfuerzo | Límites y riesgos |
| --- | --- | --- | --- |
| Instalar una voz rusa en Windows | Recupera el altavoz actual sin tocar la app | Gratuito, manual | Depende de cada equipo y navegador; no es portable; no añade práctica de habla |
| Pack de audio con TTS neuronal + archivos estáticos | Voz consistente y de calidad en todas las palabras y frases; funciona sin conexión | Generación única; Azure Neural TTS tiene 0,5 M caracteres gratis al mes en F0; requiere una clave para generar | Unos cientos/miles de clips; hay que definir licencia y política de regeneración; no evalúa al alumno |
| Modo espejo con `getUserMedia` + `MediaRecorder` | Escuchar → grabar → escucharse → repetir; comparación con modelo lento; privacidad máxima | Bajo/medio; sin backend ni costes recurrentes; `MediaRecorder` es estándar amplio (Chrome, Edge, Firefox, Safari) | No puntúa: depende de la autoevaluación; necesita permiso de micrófono y HTTPS/localhost; no guardar audio por defecto |
| Reconocimiento con Web Speech API | Comprobar si el navegador entendió la frase | Bajo; sin backend propio | No da puntuación fonética; MDN lo marca como disponibilidad limitada y por defecto puede enviar audio a un servicio del navegador; no es fiable para medir acento; ruso disponible en Chrome/Edge |
| Azure Pronunciation Assessment | Puntuaciones de precisión por fonema/palabra/frase, fluidez y completitud; «modo espejo» con feedback | Medio/alto: cuenta Azure, backend/token, manejo de micrófono y estados de error; se factura como Speech to Text (F0: 5 horas/mes de transcripción en tiempo real compartidas) | En ruso no hay prosodia (solo en-US), ni nombres de fonemas, ni sílabas; REST de audio corto hasta 30 s; el audio sale a Microsoft; no hay modelo de evaluación local sencillo |
| SpeechSuper | Evaluación con puntuación por fonema y varios idiomas, incluido ruso | Medio; API de pago: mínimo 20 USD/mes y desde 0,004 USD por petición de palabra en prepago/pago por uso | Requiere backend y clave; validar la calidad real en ruso y el detalle de sus resultados antes de contratar |
| Motor abierto de puntuación rusa (Wav2Vec2 XLS-R) | Control total y sin nube; licencia MIT en el repositorio citado | Alto: Python, GPU o servidor, aprendizaje, ajuste y mantenimiento | Experimental; no es un servicio llave en mano; habría que medirlo con hispanohablantes reales |

### Detalles de Azure que importan para este caso

- `ru-RU` está entre los 33 locales admitidos para Pronunciation Assessment. Los demás ajustes de la API están en la [guía oficial](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment).
- En ruso se obtienen **puntuaciones** de fonemas, pero no su nombre (los nombres solo están disponibles para `en-US` y `zh-CN`). La prosodia está limitada a `en-US`. Para ruso no se puede ofrecer el típico desglose «este sonido está mal» sin trabajo adicional.
- Con el SDK se puede evaluar en streaming, sin el límite de 30 s del REST de audio corto.
- La clave de suscripción no debe ir en el HTML: haría falta un backend pequeño que emita tokens de corta duración o haga de proxy. La app actual no tiene backend.
- Los datos de precio y disponibilidad cambian; hay que volver a consultarlos antes de contratar. La información de F0 de esta investigación sale de la [página de precios oficial](https://azure.microsoft.com/en-us/pricing/details/speech/) y de una [respuesta de Microsoft Q&A](https://learn.microsoft.com/en-us/answers/questions/6091551/azure-speech-f0-russian-ru-ru-pronunciation-assess) (diciembre de 2026).

## Recomendación

### Fase 1 — sin nube, privacidad total (la que haría primero)

1. **Audio de calidad (implementado con Piper)**: pre-generar con voces neuronales rusas los audios de vocabulario, opciones, frases y respuestas modelo. Guardar los archivos y un índice en el propio proyecto. La app deja de depender de lo que tenga instalado el visitante. La versión actual usa 1323 clips de `ru_RU-dmitri-medium` (CC0) y un manifiesto de textos; no hay peticiones de voz en tiempo de ejecución.
2. **Modo espejo**: en vocabulario y repaso, botón «Practicar». Flujo: *Escuchar modelo* (normal / lento) → *Grabar* → *Escuchar mi voz* → *Repetir*. Las grabaciones se quedan en memoria/`URL.createObjectURL` y se revocan al salir; no se guardan.
3. **Micro-lab de sonidos rusos**: pares mínimos sacados del propio curso (ы/и, ш/щ, ж/з, sonorización al final, o átona) y palabras con el acento marcado. El acento ya está en los datos.
4. **Degradación cuidada**: si no hay micrófono o se deniega, seguir con «Escuchar modelo» y la explicación; nunca bloquear la lección de texto.

Esto no da nota automática, pero sí una **interacción de pronunciación real**, aplicable a las 1300 palabras, sin cuentas, sin costes recurrentes y sin enviar la voz a terceros.

### Ruta gratuita comprobada: Piper local

El 26 de diciembre de 2026 descargué **Piper 1.9.2** (`pip install piper-tts`) y la voz `ru_RU-irina-medium` en un entorno temporal, sin cuenta ni clave. Generó un WAV de 6,46 s (22.050 Hz, mono) a partir de «Привет! Давай учить русский язык. Москва — столица России.» en 1,6 s de CPU. La salida era un WAV RIFF válido. Se puede usar como herramienta de generación (no hace falta meter el motor en el navegador): se generan los audios una vez y la app sirve los `.wav`/`.mp3`.

- Voces rusas disponibles en el repositorio: `denis`, `dmitri`, `irina`, `natasha` y `ruslan`.
- Para publicar la app, la documentación de Piper marca **`ru_RU-denis-medium` y `ru_RU-dmitri-medium` como CC0** (cadena de entrenamiento permisiva); `ru_RU-natasha-medium` es CC BY 4.0. La voz `irina` no aparece en la lista comercial porque su dataset no tiene una licencia documentada. El motor Piper es GPL-3.0-or-later y la licencia de cada voz vive en su `MODEL_CARD`: hay que conservarlo si se redistribuye. Para uso personal/prototipo no hay coste; para publicar, conviene elegir las voces CC0 y revisar la licencia.
- Es una voz neuronal local (VITS en ONNX) de calidad media; no es tan natural como las voces en la nube de última generación, pero es gratis, sin límite de peticiones, sin red y sin enviar texto a terceros. Para este curso de A1 es suficiente.
- Opción aún más rápida para esta máquina: instalar el paquete de voz rusa del sistema desde Configuración de Windows → Hora e idioma → Voz. Es gratis, pero depende de cada equipo y no da nada nuevo a la app en portabilidad.

### Fase 2 — opcional y con permiso explícito

Añadir «Evaluar mi pronunciación» en palabras o frases cortas con Azure Pronunciation Assessment. Para que sea honesto:

- avisar de que el audio se envía a Azure y pedir consentimiento;
- limitar a clips de pocos segundos (la API de audio corto admite hasta 30 s);
- mostrar precisión por palabra y global, fluidez y completitud; **no inventar prosodia ni nombres de fonemas en ruso**;
- explicar que una nota baja puede deberse a ruido, acento o al reconocedor, y que no es una certificación.

### Alternativa comercial y autoalojada

- **SpeechSuper** es la alternativa comercial más directa por idioma y granularidad. Habría que validar con una prueba en ruso cuánto detalle útil devuelve para hispanohablantes.
- **`btLong402/ru-pronunciation-scoring`** (Wav2Vec2 XLS-R + G2P con BERT, MIT) demuestra que hay una ruta local, pero es un proyecto de investigación: necesita servicio propio, pruebas y mantenimiento. No lo integraría sin una evaluación con muestras reales.

## Interacción concreta que recomiendo diseñar

En la tarjeta de palabra o al terminar un ejercicio de escucha:

- Un botón principal **«Escuchar»** con dos velocidades (1× y 0,75×) y un botón **«Grabar»**.
- Al grabar: permiso claro («solo se usa mientras practicas»), contador, forma de onda sencilla y tope de 5–8 s.
- Al parar: **«Escuchar mi voz»** y **«Comparar con el modelo»** (dos reproductores claros, no superpuestos).
- Autoevaluación: «Me suena igual» / «Repetir». Botón **«Repetir»** con modelo lento.
- En la medida de lo posible, **resaltar la sílaba tónica** (ya tenemos la posición del acento en el vocabulario) y un consejo de una línea por sonido.

## Fuentes consultadas

- [Azure: Use pronunciation assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment) — puntuaciones, configuración, prosodia y funciones por locale.
- [Azure: Language and voice support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=pronunciation-assessment) — locales y voces.
- [Azure Speech pricing](https://azure.microsoft.com/en-us/pricing/details/speech/) — F0 y precios.
- [Microsoft Q&A: pronunciation assessment de ruso en F0](https://learn.microsoft.com/en-us/answers/questions/6091551/azure-speech-f0-russian-ru-ru-pronunciation-assess) — confirma `ru-RU`, límites prácticos y ausencia de prosodia/nombres de fonemas en ruso.
- [SpeechSuper pricing](https://www.speechsuper.com/pricing.html) — tarifas públicas y lista de idiomas.
- [SpeechSuper API documentation](https://docs.speechsuper.com/) — granularidad por idioma.
- [MDN: SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) — disponibilidad limitada y reconocimiento en servidor por defecto.
- [MDN: MediaRecorder](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder) — soporte amplio y API.
- [GitHub: btLong402/ru-pronunciation-scoring](https://github.com/btLong402/ru-pronunciation-scoring) — motor abierto ruso basado en Wav2Vec2 XLS-R, licencia MIT.
- [OHF-Voice/piper1-gpl](https://github.com/OHF-Voice/piper1-gpl) — motor TTS local; voces, licencias y uso comercial en sus documentos.
- [Piper voice licensing](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md) y [commercial use](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/COMMERCIAL_USE.md) — licencia del motor y de cada voz.
- [Voces Piper en Hugging Face](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU) — modelos rusos y MODEL_CARD.
