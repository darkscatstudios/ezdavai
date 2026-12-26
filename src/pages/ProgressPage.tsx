import {
  Brain,
  CheckCircle2,
  Flame,
  Library,
  Lightbulb,
  Medal,
  Sprout,
  Star,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { TOTAL_WEEKS } from "../data/course";
import { RUBRIC_A2, RUBRIC, RUBRIC_VALUES } from "../data/rubric";
import { humanDate } from "../lib/date";
import {
  achievements,
  averageAccuracy,
  completedCount,
  currentStreak,
  lastSevenDays,
  levelForXp,
  totalReviews,
  totalXp,
} from "../lib/stats";
import { useApp } from "../state/AppStateProvider";

const ACHIEVEMENT_ICONS: Record<string, typeof Star> = {
  "first-lesson": Sprout,
  alphabet: Star,
  "streak-3": Flame,
  "streak-7": Medal,
  memory: Brain,
  "sharp-eye": Target,
  evidence: CheckCircle2,
  collector: Library,
  "xp-500": Zap,
  a1: Trophy,
  a2: Trophy,
};

export function ProgressPage() {
  const { state, dispatch } = useApp();
  const now = Date.now();
  const xp = totalXp(state);
  const level = levelForXp(xp);
  const streak = currentStreak(state.progress.activity, now);
  const completed = completedCount(state);
  const accuracy = averageAccuracy(state);
  const bars = lastSevenDays(state, now);
  const maxBar = Math.max(state.profile.dailyGoal, ...bars.map((bar) => bar.xp), 10);
  const list = achievements(state, now);
  const unlocked = list.filter((achievement) => achievement.unlocked).length;
  const [showAllMistakes, setShowAllMistakes] = useState(false);
  const mistakes = state.progress.mistakes;
  const visibleMistakes = showAllMistakes ? mistakes : mistakes.slice(0, 5);
  const answeredRubric = RUBRIC.filter((item) => state.progress.selfAssessment[item.id]).length;
  const easyRubric = RUBRIC.filter((item) => state.progress.selfAssessment[item.id] === "easy").length;
  const easyRubricA2 = RUBRIC_A2.filter((item) => state.progress.selfAssessment[item.id] === "easy").length;

  return (
    <div className="page progress-page">
      <header className="page-head">
        <div>
          <div className="eyebrow">Tus números</div>
          <h1>Progreso</h1>
          <p className="page-lead">No son números por llenar pantallas: son la huella de lo que ya puedes hacer. С каждым днём — чуть больше.</p>
        </div>
        <div className="progress-head-chip">
          <span className="mini-label">Nivel {level.index + 1}</span>
          <strong>{level.title}</strong>
          <span className="mini-muted">{xp} XP en total</span>
        </div>
      </header>

      <h2 className="sr-only">Resumen de tu progreso</h2>
      <section className="progress-top-grid" aria-label="Resumen">
        <div className="progress-stat progress-stat-red">
          <span className="progress-stat-icon"><Zap size={20} aria-hidden="true" /></span>
          <span className="progress-stat-label">XP total</span>
          <strong>{xp}</strong>
          <small>{completed} de {TOTAL_WEEKS} lecciones</small>
        </div>
        <div className="progress-stat progress-stat-gold">
          <span className="progress-stat-icon"><Flame size={20} aria-hidden="true" /></span>
          <span className="progress-stat-label">Racha actual</span>
          <strong>{streak}<span className="progress-stat-unit">{streak === 1 ? " día" : " días"}</span></strong>
          <small>Hoy es un buen día para sumar.</small>
        </div>
        <div className="progress-stat progress-stat-teal">
          <span className="progress-stat-icon"><Target size={20} aria-hidden="true" /></span>
          <span className="progress-stat-label">Precisión media</span>
          <strong>{accuracy === null ? "—" : `${Math.round(accuracy * 100)}%`}</strong>
          <small>{accuracy === null ? "Completa una lección para verla." : "Mejor resultado por lección."}</small>
        </div>
        <div className="progress-stat progress-stat-blue">
          <span className="progress-stat-icon"><Brain size={20} aria-hidden="true" /></span>
          <span className="progress-stat-label">Tarjetas repasadas</span>
          <strong>{totalReviews(state)}</strong>
          <small>{Object.keys(state.progress.cards).length} palabras en tu mazo</small>
        </div>
      </section>

      <div className="progress-main-grid">
        <section className="panel-card activity-card">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Últimos 7 días</div>
              <h3>Tu semana en XP</h3>
            </div>
            <span className="pill pill-cream"><Zap size={13} aria-hidden="true" /> meta: {state.profile.dailyGoal} XP</span>
          </div>
          <div className="activity-chart" role="group" aria-label="Actividad de los últimos siete días">
            {bars.map((bar) => {
              const heightPct = bar.xp > 0 ? Math.max(7, Math.round((bar.xp / maxBar) * 100)) : 0;
              return (
                <div key={bar.key} className={`activity-col${bar.isToday ? " is-today" : ""}`}>
                  <span className="activity-value">{bar.xp > 0 ? bar.xp : ""}</span>
                  <div className="activity-track">
                    <span role="img" className="activity-fill" style={{ height: `${heightPct}%` }} title={`${bar.key}: ${bar.xp} XP`} aria-label={`${bar.letter}: ${bar.xp} XP`} />
                  </div>
                  <span className="activity-letter">{bar.letter}</span>
                </div>
              );
            })}
          </div>
          <p className="tiny-muted activity-note">La meta diaria es una guía, no una obligación. La racha se mantiene con al menos una actividad al día.</p>
        </section>

        <section className="panel-card level-card">
          <div className="level-top">
            <div>
              <div className="eyebrow eyebrow-ink">Tu nivel</div>
              <h3>{level.title}</h3>
            </div>
            <span className="level-badge">{level.index + 1}</span>
          </div>
          <div className="level-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level.progress * 100)} aria-label="Progreso al siguiente nivel">
            <span style={{ width: `${Math.round(level.progress * 100)}%` }} />
          </div>
          <p className="level-copy">
            {level.nextMin === null
              ? "Has llegado al nivel más alto. Ahora toca seguir hablando y leyendo."
              : <>Te faltan <strong>{Math.max(0, level.nextMin - xp)} XP</strong> para <strong>{level.nextTitle}</strong>.</>}
          </p>
          <div className="level-foot">
            <span>{xp} XP</span>
            <span>{level.nextMin === null ? "Nivel máximo" : `${level.nextMin} XP`}</span>
          </div>
        </section>
      </div>

      <section className="achievements-section">
        <div className="section-title-row">
          <h2 className="section-title">Logros</h2>
          <span className="section-hint">{unlocked} de {list.length} desbloqueados</span>
        </div>
        <div className="achievement-grid">
          {list.map((achievement) => {
            const Icon = ACHIEVEMENT_ICONS[achievement.id] ?? Star;
            return (
              <article key={achievement.id} className={`achievement-card${achievement.unlocked ? " is-unlocked" : " is-locked"}`}>
                <span className="achievement-icon"><Icon size={20} aria-hidden="true" /></span>
                <div>
                  <h3>{achievement.title}</h3>
                  <p>{achievement.description}</p>
                </div>
                <span className="achievement-progress">{achievement.unlocked ? "Conseguido" : achievement.progress}</span>
              </article>
            );
          })}
        </div>
      </section>

      <div className="progress-bottom-grid">
        <section className="panel-card mistakes-card">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Bitácora de errores</div>
              <h3>Lo que toca repasar</h3>
            </div>
            {mistakes.length > 5 && (
              <button type="button" className="text-link" onClick={() => setShowAllMistakes((value) => !value)}>
                {showAllMistakes ? "Ver los últimos 5" : `Ver todos (${mistakes.length})`}
              </button>
            )}
          </div>
          {mistakes.length === 0 ? (
            <div className="mistake-empty">
              <span className="mistake-empty-icon"><Lightbulb size={22} aria-hidden="true" /></span>
              <div>
                <strong>Aún no hay fallos registrados.</strong>
                <p>Cuando falles una pregunta, aparecerá aquí con su explicación. Equivocarse es parte del método: así sabes dónde mirar.</p>
              </div>
            </div>
          ) : (
            <ul className="mistake-list">
              {visibleMistakes.map((mistake) => (
                <li key={mistake.id} className="mistake-item">
                  <div className="mistake-top">
                    <span className="mini-tag mini-tag-red">Semana {mistake.weekId}</span>
                    <span className="mistake-date">{humanDate(mistake.createdAt)}</span>
                  </div>
                  <p className="mistake-prompt">{mistake.prompt}</p>
                  <p className="mistake-answer">
                    <span className="mistake-label">Tu respuesta</span>
                    <span className="mistake-given">{mistake.given}</span>
                    <span className="mistake-label">Correcta</span>
                    <span className="mistake-correct">{mistake.correct}</span>
                  </p>
                  <p className="mistake-explanation">{mistake.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel-card rubric-card">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Autoevaluación A1</div>
              <h3>¿Puedes hacerlo con el libro cerrado?</h3>
            </div>
            <span className="pill pill-cream">{answeredRubric}/8</span>
          </div>
          <p className="rubric-intro">Marca cómo te sientes con cada tarea. Si algo no sale, la propia lista te dice a qué semanas volver.</p>
          <div className="rubric-list">
            {RUBRIC.map((item, index) => {
              const value = state.progress.selfAssessment[item.id];
              return (
                <div key={item.id} className="rubric-row">
                  <p className="rubric-text"><span className="rubric-index">{index + 1}</span>{item.text}</p>
                  <div className="rubric-values" role="group" aria-label={`Autoevaluación: ${item.text}`}>
                    {RUBRIC_VALUES.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`rubric-value${value === option.value ? " is-selected" : ""}`}
                        aria-pressed={value === option.value}
                        onClick={() =>
                          dispatch({
                            type: "self-assessment/set",
                            itemId: item.id,
                            value: value === option.value ? null : option.value,
                          })
                        }
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  {(value === "help" || value === "doubt") && (
                    <p className="rubric-help">Para reforzar: {item.review}</p>
                  )}
                </div>
              );
            })}
          </div>
          <p className="tiny-muted rubric-footnote">
            {easyRubric >= 6
              ? "Vas muy bien: seis o más tareas sin ayuda. Sigue así."
              : "Marca una opción por fila. Puedes cambiarla cuando quieras."}
          </p>
        </section>
      </div>

      <section className="panel-card rubric-card" style={{ marginTop: 20 }}>
        <div className="panel-head">
          <div>
            <div className="eyebrow eyebrow-ink">Autoevaluación A2</div>
            <h3>¿Qué puedes hacer ya en ruso cotidiano?</h3>
          </div>
          <span className="pill pill-cream">
            {RUBRIC_A2.filter((item) => state.progress.selfAssessment[item.id]).length}/{RUBRIC_A2.length}
          </span>
        </div>
        <p className="rubric-intro">Marca cómo te sientes con cada tarea. Si algo no sale, vuelve a las semanas indicadas antes de pasar al B1.</p>
        <div className="rubric-list">
          {RUBRIC_A2.map((item, index) => {
            const value = state.progress.selfAssessment[item.id];
            return (
              <div key={item.id} className="rubric-row">
                <p className="rubric-text"><span className="rubric-index">{index + 1}</span>{item.text}</p>
                <div className="rubric-values" role="group" aria-label={`Autoevaluación A2: ${item.text}`}>
                  {RUBRIC_VALUES.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`rubric-value${value === option.value ? " is-selected" : ""}`}
                      aria-pressed={value === option.value}
                      onClick={() =>
                        dispatch({
                          type: "self-assessment/set",
                          itemId: item.id,
                          value: value === option.value ? null : option.value,
                        })
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {(value === "help" || value === "doubt") && (
                  <p className="rubric-help">Para reforzar: {item.review}</p>
                )}
              </div>
            );
          })}
        </div>
        <p className="tiny-muted rubric-footnote">
          {easyRubricA2 >= 6
            ? "Vas muy bien: seis o más tareas sin ayuda. Sigue con ruso real y prepara el B1."
            : "Marca una opción por fila. Puedes cambiarla cuando quieras."}
        </p>
      </section>
    </div>
  );
}
