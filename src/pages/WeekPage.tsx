import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Headphones,
  Lightbulb,
  ListChecks,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { WEEKS, getWeek } from "../data/course";
import { getVocab } from "../data/vocab";
import { phaseOfWeek } from "../data/phases";
import { lessonXp } from "../state/reducer";
import { useApp } from "../state/AppStateProvider";

const ANNA_URL = "https://www.youtube.com/playlist?list=PLvH29JFqNW_wTslJZO8n1HXwnzXLSroBt";

function estimateMinutes(count: number): number {
  return Math.max(6, Math.round(count * 1.25));
}

export function WeekPage({ weekId }: { weekId: number }) {
  const { state, dispatch } = useApp();
  const week = getWeek(weekId);
  const phase = phaseOfWeek(weekId);
  const done = state.progress.completed[String(weekId)];
  const evidenceDone = Boolean(state.progress.evidence[String(weekId)]);
  const nextWeek = weekId < WEEKS.length ? getWeek(weekId + 1) : null;
  const perfectXp = lessonXp(week.exercises.length, week.exercises.length);
  const accuracy = done ? Math.round(done.bestAccuracy * 100) : null;
  const words = week.vocab.length;

  return (
    <div className={`page week-page phase-${phase.color}`}>
      <a href="#/ruta" className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> Volver a la ruta
      </a>

      <header className="week-hero">
        <div className="week-hero-copy">
          <div className="eyebrow">Semana {week.id} · {phase.name}</div>
          <h1>{week.title}</h1>
          <p className="week-goal">{week.goal}</p>
          <div className="week-meta">
            <span><Clock size={16} aria-hidden="true" /> ≈ {estimateMinutes(week.exercises.length)} min</span>
            <span><ListChecks size={16} aria-hidden="true" /> {week.exercises.length} retos</span>
            <span><Zap size={16} aria-hidden="true" /> hasta {perfectXp} XP</span>
          </div>
          <div className="week-hero-actions">
            <a className="btn btn-primary btn-lg" href={`#/leccion/${week.id}`} data-testid="week-start">
              {done ? "Repetir lección" : "Empezar lección"} <ArrowRight size={19} aria-hidden="true" />
            </a>
            {done && nextWeek && (
              <a className="btn btn-light" href={`#/semana/${nextWeek.id}`}>
                Semana {nextWeek.id} <ChevronRight size={17} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="week-hero-side" aria-hidden="true">
          <span className="week-big-number">{String(week.id).padStart(2, "0")}</span>
          <span className="week-big-label">шаг</span>
          {done && (
            <span className="week-done-stamp">
              <Check size={18} strokeWidth={3} /> hecha
            </span>
          )}
        </div>
      </header>

      <div className="week-layout">
        <div className="week-main">
          <div className="section-title-row">
            <h2 className="section-title">Antes de practicar</h2>
            <span className="section-hint"><Lightbulb size={15} aria-hidden="true" /> léelo con calma, son 2 minutos</span>
          </div>

          <div className="notes-list">
            {week.notes.map((note, index) => (
              <article key={note.title} className="note-card">
                <div className="note-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
                <div className="note-content">
                  <h3>{note.title}</h3>
                  <p className="note-body">{note.body}</p>
                  {note.examples && note.examples.length > 0 && (
                    <ul className="example-list">
                      {note.examples.map((example, exampleIndex) => (
                        <li key={`${note.title}-${exampleIndex}`} className="example-row">
                          <span className="example-ru" lang="ru">{example.ru}</span>
                          <span className="example-es">{example.es}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="week-aside">
          {done ? (
            <section className="aside-card aside-done">
              <div className="aside-heading">
                <span className="aside-icon aside-icon-teal"><CheckCircle2 size={20} aria-hidden="true" /></span>
                <div>
                  <span className="mini-label">Lección</span>
                  <h3>¡Completada!</h3>
                </div>
              </div>
              <div className="done-metrics">
                <div><strong>{accuracy}%</strong><span>mejor precisión</span></div>
                <div><strong>{done.attempts}</strong><span>{done.attempts === 1 ? "intento" : "intentos"}</span></div>
              </div>
              <a className="btn btn-light btn-block" href={`#/leccion/${week.id}`}>
                <RotateCcw size={16} aria-hidden="true" /> Practicar otra vez
              </a>
            </section>
          ) : (
            <section className="aside-card aside-start">
              <span className="aside-icon aside-icon-red"><Play size={19} aria-hidden="true" /></span>
              <span className="mini-label">Tu lección</span>
              <h3>¿Empezamos?</h3>
              <p>Teoría breve, práctica inmediata y feedback en cada respuesta. Puedes repetirla las veces que quieras.</p>
              <a className="btn btn-primary btn-block" href={`#/leccion/${week.id}`}>
                Empezar lección <ArrowRight size={17} aria-hidden="true" />
              </a>
            </section>
          )}

          <section className="aside-card aside-evidence">
            <div className="aside-heading">
              <span className="aside-icon aside-icon-gold"><Target size={19} aria-hidden="true" /></span>
              <div>
                <span className="mini-label">Fuera de la pantalla</span>
                <h3>Evidencia de la semana</h3>
              </div>
            </div>
            <label className={`evidence-check${evidenceDone ? " is-checked" : ""}`}>
              <input
                type="checkbox"
                checked={evidenceDone}
                onChange={() => dispatch({ type: "evidence/toggle", weekId: week.id })}
              />
              <span className="evidence-box" aria-hidden="true">{evidenceDone && <Check size={15} strokeWidth={3} />}</span>
              <span className="evidence-text">{week.evidence}</span>
            </label>
            <p className="tiny-muted note-tiny">Márcala cuando lo hayas hecho de verdad: es tu prueba de que sabes hacerlo sin apuntes.</p>
          </section>

          <section className="aside-card aside-words">
            <div className="aside-heading">
              <span className="aside-icon aside-icon-blue"><Sparkles size={19} aria-hidden="true" /></span>
              <div>
                <span className="mini-label">{words} palabras</span>
                <h3>Para tu mazo</h3>
              </div>
            </div>
            <ul className="week-word-list" tabIndex={0} aria-label="Palabras de la semana">
              {week.vocab.map((word) => (
                <li key={word}>
                  <span className="week-word-ru" lang="ru">{word}</span>
                  <span className="week-word-es">{getVocab(word).es}</span>
                </li>
              ))}
            </ul>
            <p className="tiny-muted note-tiny">Se añaden a tu mazo de repaso al terminar la lección.</p>
          </section>

          <details className="aside-card aside-resources">
            <summary>
              <span className="aside-icon aside-icon-ink"><Headphones size={19} aria-hidden="true" /></span>
              <span>
                <span className="mini-label">Si quieres más</span>
                <strong>Para profundizar</strong>
              </span>
              <ChevronRight size={18} aria-hidden="true" className="details-chevron" />
            </summary>
            <div className="resource-body">
              {week.resources.anna && week.resources.anna !== "—" && (
                <a className="resource-row" href={ANNA_URL} target="_blank" rel="noreferrer">
                  <span className="resource-icon"><Play size={15} aria-hidden="true" /></span>
                  <span><strong>Clases con Anna</strong><small>{week.resources.anna}</small></span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
              {week.resources.pdf && (
                <div className="resource-row">
                  <span className="resource-icon"><FileText size={15} aria-hidden="true" /></span>
                  <span><strong>Manual «Ruso desde cero»</strong><small>{week.resources.pdf}</small></span>
                </div>
              )}
              {week.resources.extra && (
                <div className="resource-row">
                  <span className="resource-icon"><Headphones size={15} aria-hidden="true" /></span>
                  <span><strong>Refuerzo</strong><small>{week.resources.extra}</small></span>
                </div>
              )}
            </div>
          </details>
        </aside>
      </div>
    </div>
  );
}
