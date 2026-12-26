import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Clock,
  Compass,
  FileText,
  Headphones,
  Lightbulb,
  Mic,
  RefreshCw,
  Repeat2,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { WEEKS } from "../data/course";
import { A2_VOCAB, EXPANSION_VOCAB, MANUAL_VOCAB, VOCAB } from "../data/vocab";

const LINKS = {
  anna: "https://www.youtube.com/playlist?list=PLvH29JFqNW_wTslJZO8n1HXwnzXLSroBt",
  marina: "https://www.youtube.com/playlist?list=PLSgEOZEav4s02HQF1nY4XO7bMkisc9dwz",
  max: "https://www.youtube.com/playlist?list=PL0nc_EOlHBDx9B76RtNtTIr4AUAuSjTLE",
  simple: "https://www.youtube.com/playlist?list=PLCql1Hfa7khJFh5_TnME0SqBMq3JrBj2y",
  easy: "https://www.youtube.com/@EasyRussianVideos",
  russianMax: "https://www.youtube.com/@RussianWithMax",
  forvo: "https://forvo.com/languages/ru/",
  openRussian: "https://en.openrussian.org/",
  torfl: "https://en.openrussian.org/torfl",
};

const PRINCIPLES = [
  {
    id: "01",
    title: "Recuperar > releer",
    body: "Cerrar el libro e intentar recordar funciona mejor que volver a leer. Por eso la app te pregunta antes de mostrarte la respuesta.",
    source: "Dunlosky et al. (2013); Adesope et al. (2017)",
  },
  {
    id: "02",
    title: "Espaciar > atracar",
    body: "Un poco cada día retiene más que cuatro horas el domingo. Las tarjetas vuelven justo antes de que las olvides.",
    source: "Kim & Webb (2022)",
  },
  {
    id: "03",
    title: "Explicación explícita, sí",
    body: "Entender la regla ayuda, pero solo si enseguida la usas. Cada semana empieza con una idea breve y sigue con práctica.",
    source: "Norris & Ortega (2000)",
  },
  {
    id: "04",
    title: "Input comprensible",
    body: "Escucha y lee material que entiendas casi todo. Esta app no sustituye a las playlists ni al input real: te da los cimientos.",
    source: "Hu & Nation (2000)",
  },
  {
    id: "05",
    title: "Producir y recibir feedback",
    body: "Hablar y escribir te obliga a notar huecos. Graba tu evidencia semanal, corrígete y vuelve a intentarlo.",
    source: "Swain (1995); Lyster & Saito (2010)",
  },
  {
    id: "06",
    title: "Pronunciación desde el inicio",
    body: "El oído y la boca se entrenan desde la primera semana. Escucha, imita y exagera los contrastes difíciles.",
    source: "Lee, Jang & Plonsky (2015)",
  },
  {
    id: "07",
    title: "Vocabulario frecuente en contexto",
    body: `Mejor 600 palabras que uses que 5.000 que reconoces a duras penas. El manual aporta ${MANUAL_VOCAB.length}; las ampliaciones A1 y A2 suman ${EXPANSION_VOCAB.length + A2_VOCAB.length} hasta llegar a ${VOCAB.length}.`,
    source: "Estándar TBU: 780 unidades A1 y 1300 unidades A2",
  },
  {
    id: "08",
    title: "Planifica el cuándo y el dónde",
    body: "En vez de «voy a estudiar más», elige hora y lugar. Con 20–30 minutos diarios ya construyes una racha imparable.",
    source: "Gollwitzer & Sheeran (2006)",
  },
];

const WEEKLY_PLAN = [
  { icon: BookOpen, label: "Clase y notas", minutes: "85 min", copy: "3–4 vídeos de Anna con pausas y resumen." },
  { icon: RefreshCw, label: "Repaso espaciado", minutes: "60–70 min", copy: "10 minutos al día en la app o en Anki." },
  { icon: FileText, label: "PDF y práctica escrita", minutes: "40 min", copy: "Teoría justa y 10 frases propias." },
  { icon: Headphones, label: "Input fácil", minutes: "30 min", copy: "Dos sesiones de ruso que entiendas casi todo." },
  { icon: Mic, label: "Producción", minutes: "45 min", copy: "Dos grabaciones cortas y un texto; reescribe." },
  { icon: Volume2, label: "Pronunciación", minutes: "20 min", copy: "Imitación, pares mínimos, grabación." },
  { icon: Target, label: "Mini-test y plan", minutes: "25 min", copy: "Domingo: 10 ítems, errores y siguiente semana." },
];

export function GuidePage() {
  const totalExercises = WEEKS.reduce((sum, week) => sum + week.exercises.length, 0);

  return (
    <div className="page guide-page">
      <header className="page-head guide-head">
        <div>
          <div className="eyebrow">El método</div>
          <h1>Cómo estudiar</h1>
          <p className="page-lead">
            La app es el gimnasio. Las playlists y el manual son tu clase y tu libro. Todo junto, con evidencia y sin humo.
          </p>
        </div>
        <div className="guide-head-badge">
          <Sparkles size={20} aria-hidden="true" />
          <span>
            <strong>{WEEKS.length} lecciones</strong>
            <small>{totalExercises} retos · {VOCAB.length} palabras</small>
          </span>
        </div>
      </header>

      <section className="guide-hero">
        <div className="guide-hero-copy">
          <span className="pill pill-light"><Compass size={14} aria-hidden="true" /> La idea en una frase</span>
          <blockquote>
            «No necesitas acabar los vídeos: necesitas poder hacer algo nuevo con el ruso.»
          </blockquote>
          <p>
            Esta app convierte la ruta en un entrenamiento diario: 24 semanas A1 y 24 semanas A2, con lecciones de 8–11 retos, repaso espaciado y una evidencia semanal para demostrar que de verdad lo sabes hacer.
          </p>
        </div>
        <div className="guide-hero-art" aria-hidden="true">
          <span className="guide-letter g1">А</span>
          <span className="guide-letter g2">Б</span>
          <span className="guide-letter g3">В</span>
          <span className="guide-letter g4">Я</span>
          <span className="guide-arrow">→</span>
        </div>
      </section>

      <section className="guide-block">
        <div className="section-title-row">
          <h2 className="section-title">Dos tramos: A1 y A2</h2>
          <span className="section-hint"><Lightbulb size={15} aria-hidden="true" /> misma ruta, más autonomía</span>
        </div>
        <ul className="guide-audit-list">
          <li><strong>A1 · semanas 1–24.</strong> Alfabeto, presente, pasado, casos básicos y aspecto. Al terminarlo puedes presentarte, pedir, describir y contar lo cotidiano.</li>
          <li><strong>A2 · semanas 25–48.</strong> Plurales de los casos, adjetivos y pronombres declinados, imperativo, verbos de movimiento con prefijos, relatos en pasado, planes, servicios, trabajo, estudio y opinión.</li>
          <li><strong>Evaluación.</strong> El tramo A2 termina con un simulacro y una tarea integradora. En <a href="#/progreso">Progreso</a> tienes dos autoevaluaciones: A1 y A2.</li>
        </ul>
      </section>

      <section className="guide-block">
        <div className="section-title-row">
          <h2 className="section-title">Tu semana ideal</h2>
          <span className="section-hint"><Clock size={15} aria-hidden="true" /> ≈ 5 horas por semana · 45 min al día</span>
        </div>
        <div className="weekly-grid">
          {WEEKLY_PLAN.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.label} className="weekly-card">
                <span className="weekly-icon"><Icon size={18} aria-hidden="true" /></span>
                <h3>{item.label}</h3>
                <span className="weekly-minutes">{item.minutes}</span>
                <p>{item.copy}</p>
              </article>
            );
          })}
        </div>
        <p className="guide-note">
          Los porcentajes del manual (40 % input, 30 % estudio explícito, 20 % producción, 10 % pronunciación) son orientativos. Esta app cubre sobre todo el estudio explícito y el repaso; por eso tus «deberes» siguen siendo escuchar, hablar y escribir fuera de ella.
        </p>
      </section>

      <section className="guide-block">
        <div className="section-title-row">
          <h2 className="section-title">Lo que dice la investigación</h2>
          <span className="section-hint"><Lightbulb size={15} aria-hidden="true" /> 8 principios aplicados</span>
        </div>
        <div className="principles-grid">
          {PRINCIPLES.map((principle) => (
            <article key={principle.id} className="principle-card">
              <span className="principle-id">{principle.id}</span>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
              <span className="principle-source">{principle.source}</span>
            </article>
          ))}
        </div>
      </section>

      <div className="guide-two-col">
        <section className="panel-card guide-resources">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Tu biblioteca</div>
              <h3>Recursos de la guía</h3>
            </div>
            <span className="pill pill-cream"><ArrowUpRight size={13} aria-hidden="true" /> externos</span>
          </div>
          <ul className="guide-link-list">
            <li>
              <span className="guide-link-icon"><PlayIcon /></span>
              <a href={LINKS.anna} target="_blank" rel="noreferrer"><strong>Clases con Anna · RUSO desde CERO</strong><small>La columna vertebral: 80 vídeos de gramática en español.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><Volume2 size={17} aria-hidden="true" /></span>
              <a href={LINKS.marina} target="_blank" rel="noreferrer"><strong>Marina Mosunova · fonética</strong><small>El mejor arranque para leer y oír.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><Repeat2 size={17} aria-hidden="true" /></span>
              <a href={LINKS.max} target="_blank" rel="noreferrer"><strong>Ruso con Max · cápsulas A1</strong><small>Refuerzo puntual de 3–8 minutos.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><Headphones size={17} aria-hidden="true" /></span>
              <a href={LINKS.simple} target="_blank" rel="noreferrer"><strong>In Simple Russian · input fácil</strong><small>Empieza por aquí cuando quieras escuchar ruso de verdad.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><Headphones size={17} aria-hidden="true" /></span>
              <a href={LINKS.easy} target="_blank" rel="noreferrer"><strong>Easy Russian · entrevistas</strong><small>Para un poco más adelante, con subtítulos.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><BookOpen size={17} aria-hidden="true" /></span>
              <a href={LINKS.openRussian} target="_blank" rel="noreferrer"><strong>OpenRussian · diccionario</strong><small>Acentos, declinaciones, conjugaciones.</small></a>
            </li>
            <li>
              <span className="guide-link-icon"><Volume2 size={17} aria-hidden="true" /></span>
              <a href={LINKS.forvo} target="_blank" rel="noreferrer"><strong>Forvo · pronunciación nativa</strong><small>Escucha cualquier palabra dicha por hablantes reales.</small></a>
            </li>
          </ul>
          <a className="btn btn-light btn-block" href="./guia_ruso_24_semanas.pdf" target="_blank" rel="noreferrer">
              <FileText size={17} aria-hidden="true" /> Abrir la guía A1 en PDF
          </a>
        </section>

        <div className="guide-side-stack">
          <section className="panel-card guide-audit-card">
            <div className="panel-head">
              <div>
                <div className="eyebrow eyebrow-ink">Lo que también debes saber</div>
                <h3>El manual, en tres ideas</h3>
              </div>
            </div>
            <ul className="guide-audit-list">
              <li><strong>No está mal; está incompleto.</strong> El manual trae {MANUAL_VOCAB.length} entradas; las ampliaciones A1 y A2 suman {EXPANSION_VOCAB.length + A2_VOCAB.length} fichas y la app llega a {VOCAB.length} palabras, además de las de cada lección.</li>
              <li><strong>Pocos ejercicios.</strong> El capítulo 8 tiene 29 ítems. Aquí tienes {totalExercises} retos para practicar de verdad.</li>
              <li><strong>Sin audio.</strong> Las transcripciones del manual son ayudas; la app incluye audio ruso propio para las {VOCAB.length} palabras y los ejercicios de escucha, y te ofrece la frase escrita si no se puede reproducir.</li>
            </ul>
          </section>

          <section className="panel-card guide-milestone-card">
            <span className="guide-milestone-icon"><Brain size={22} aria-hidden="true" /></span>
            <div>
              <h3>¿Y cuándo sé que voy bien?</h3>
              <p>Al terminar las 24 semanas de A1, marca tu autoevaluación A1 en <a href="#/progreso">Progreso</a>. Al terminar las 48, marca la A2. La meta no es la perfección: es poder entender, contar, pedir y opinar en situaciones cotidianas.</p>
            </div>
          </section>
        </div>
      </div>

      <section className="guide-block guide-sources">
        <h3>Fuentes citadas</h3>
        <p>
          Adesope, O. O., Trevisan, D. A. &amp; Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. <em>Review of Educational Research, 87</em>(3), 659–701. · Dunlosky, J. et al. (2013). Improving students’ learning with effective learning techniques. <em>Psychological Science in the Public Interest, 14</em>(1), 4–58. · Gollwitzer, P. M. &amp; Sheeran, P. (2006). Implementation intentions and goal achievement. <em>Advances in Experimental Social Psychology, 38</em>, 69–119. · Hu, H.-C. &amp; Nation, I. S. P. (2000). Unknown vocabulary density and reading comprehension. <em>Reading in a Foreign Language, 13</em>(1), 403–430. · Kim, S. K. &amp; Webb, S. (2022). The effects of spaced practice on second language learning. <em>Language Learning, 72</em>(1), 269–319. · Lee, J., Jang, J. &amp; Plonsky, L. (2015). The effectiveness of second language pronunciation instruction. <em>Applied Linguistics, 36</em>(3), 345–366. · Lyster, R. &amp; Saito, K. (2010). Oral feedback in classroom SLA. <em>Studies in Second Language Acquisition, 32</em>(2), 265–302. · Norris, J. M. &amp; Ortega, L. (2000). Effectiveness of L2 instruction. <em>Language Learning, 50</em>(3), 417–528. · Swain, M. (1995). Three functions of output in second language learning. En Cook &amp; Seidlhofer (Eds.), <em>Principle and practice in applied linguistics</em> (pp. 125–144).
        </p>
        <p>
          Marco de niveles: Council of Europe (2020), <em>Common European Framework of Reference for Languages: Learning, teaching, assessment – Companion volume</em> (<a href="https://rm.coe.int/common-european-framework-of-reference-for-languages-learning-teaching/16809ea0d4" target="_blank" rel="noreferrer">rm.coe.int</a>). Estándar ruso de nivel básico (TBU/A2): 180–200 horas de estudio, 1300 unidades léxicas y el inventario gramatical usado en las semanas 25–48 (<a href="https://www.torfl.it/Standard_TBU" target="_blank" rel="noreferrer">Standard TBU</a>; <a href={LINKS.torfl} target="_blank" rel="noreferrer">OpenRussian · TORFL</a>). La selección de las 520 palabras A2 es propia y está alineada con esos temas, no es una copia de la lista oficial. La evaluación de las playlists es estructural (títulos, orden, duración y descripción pública); el contenido del manual se revisó en la guía PDF (que cubre el tramo A1).
        </p>
      </section>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 3.2v9.6L12.5 8 4.5 3.2Z" fill="currentColor" />
    </svg>
  );
}
