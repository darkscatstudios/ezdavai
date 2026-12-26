import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  Check,
  Clock,
  Compass,
  Flame,
  ListChecks,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { STARTER_WORDS, TOTAL_WEEKS, WEEKS, getWeek } from "../data/course";
import { phaseOfWeek } from "../data/phases";
import { getVocab } from "../data/vocab";
import { dayKey, greetingForHour, humanDate } from "../lib/date";
import { dueCards } from "../lib/srs";
import {
  completedCount,
  currentStreak,
  levelForXp,
  nextWeekId,
  todayActivity,
  todayTasks,
  totalXp,
} from "../lib/stats";
import { useApp } from "../state/AppStateProvider";
import { ProgressRing } from "../components/ProgressRing";
import { SpeakButton } from "../components/SpeakButton";
import { lessonXp } from "../state/reducer";

function hashString(input: string): number {
  let value = 0;
  for (let i = 0; i < input.length; i += 1) value = (value * 31 + input.charCodeAt(i)) >>> 0;
  return value;
}

function estimateMinutes(exerciseCount: number): number {
  return Math.max(6, Math.round(exerciseCount * 1.25));
}

export function HomePage() {
  const { state, dispatch } = useApp();
  const now = Date.now();
  const today = todayActivity(state, now);
  const goal = state.profile.dailyGoal;
  const goalProgress = Math.min(1, today.xp / goal);
  const nextId = nextWeekId(state);
  const allDone = nextId === null;
  const week = getWeek(nextId ?? TOTAL_WEEKS);
  const phase = phaseOfWeek(week.id);
  const weekDone = Boolean(nextId && state.progress.completed[String(nextId)]);
  const completed = completedCount(state);
  const xp = totalXp(state);
  const level = levelForXp(xp);
  const streak = currentStreak(state.progress.activity, now);
  const cards = Object.keys(state.progress.cards).length;
  const due = dueCards(state.progress.cards, now).length;
  const tasks = todayTasks(state, now);
  const word = getVocab(STARTER_WORDS[hashString(dayKey(now)) % STARTER_WORDS.length]);
  const name = state.profile.name.trim();
  const dailyDone = tasks.every((task) => task.done);
  const goalReached = today.xp >= goal;
  const perfectXp = lessonXp(week.exercises.length, week.exercises.length);

  return (
    <div className="page home-page">
      <header className="home-head">
        <div>
          <div className="eyebrow">{humanDate(now)}</div>
          <h1 className="home-greeting">
            {greetingForHour(now)}
            {name ? `, ${name}` : ""}.
          </h1>
          <p className="home-lead">
            {dailyDone
              ? "Sesión de hoy completada. Lo pequeño, hecho a diario, se vuelve enorme."
              : "Una lección corta, un repaso a tiempo y sigues avanzando. Дава́й."}
          </p>
        </div>
        <div className="daily-goal-card" aria-label="Progreso de la meta diaria">
          <ProgressRing
            value={goalProgress}
            size={70}
            stroke={7}
            color="var(--red)"
            track="rgba(24,35,45,.12)"
            label={`Meta de hoy: ${today.xp} de ${goal} XP`}
          >
            <span className="daily-goal-value">{today.xp}</span>
          </ProgressRing>
          <div>
            <span className="mini-label">Meta de hoy</span>
            <strong>
              {today.xp} <span>/ {goal} XP</span>
            </strong>
            <span className="mini-muted">{goalReached ? "¡Meta diaria conseguida!" : `${Math.max(0, goal - today.xp)} XP por delante`}</span>
          </div>
        </div>
      </header>

      {allDone ? (
        <section className="hero-card hero-done">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="pill pill-gold">Ruta completada</span><span>{TOTAL_WEEKS} de {TOTAL_WEEKS} semanas</span></div>
            <h2>¡Llegaste a A2!</h2>
            <p>Has terminado las {TOTAL_WEEKS} semanas: el A1 y el A2 de la ruta. Ahora toca consolidar: repasa vocabulario, repite tus lecciones favoritas y sigue con ruso real.</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#/repaso">Repasar vocabulario <ArrowRight size={19} aria-hidden="true" /></a>
              <a className="btn btn-light" href="#/progreso">Ver mi progreso</a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-tower">
              <span className="tower-letter tower-letter-1">A</span>
              <span className="tower-letter tower-letter-2">Я</span>
              <span className="tower-letter tower-letter-3">2</span>
            </div>
            <span className="hero-stamp">ГОТОВО!</span>
          </div>
        </section>
      ) : (
        <section className={`hero-card hero-accent-${week.phase}`}>
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="pill pill-light">Semana {week.id} de {TOTAL_WEEKS}</span>
              <span className="hero-phase">Fase {week.phase} · {phase.name}</span>
            </div>
            <h2>{week.title}</h2>
            <p className="hero-goal">{week.goal}</p>
            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href={`#/leccion/${week.id}`} data-testid="hero-start">
                {weekDone ? "Repetir lección" : "Empezar lección"} <ArrowRight size={19} aria-hidden="true" />
              </a>
              <a className="btn btn-light" href={`#/semana/${week.id}`}>
                Ver tema
              </a>
            </div>
            <div className="hero-meta">
              <span><Clock size={15} aria-hidden="true" /> ≈ {estimateMinutes(week.exercises.length)} min</span>
              <span><Zap size={15} aria-hidden="true" /> hasta {perfectXp} XP</span>
              <span><ListChecks size={15} aria-hidden="true" /> {week.exercises.length} retos</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="letter-tile tile-1"><span>А</span><small>a</small></div>
            <div className="letter-tile tile-2"><span>Б</span><small>b</small></div>
            <div className="letter-tile tile-3"><span>Я</span><small>ya</small></div>
            <div className="letter-tile tile-4"><span>Ё</span><small>yo</small></div>
            <div className="hero-stamp">УРОК {String(week.id).padStart(2, "0")}</div>
          </div>
        </section>
      )}

      <div className="home-grid">
        <section className="panel-card tasks-card" aria-labelledby="today-title">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Rutina de hoy</div>
              <h3 id="today-title">Tu sesión</h3>
            </div>
            <span className={`progress-pill${dailyDone ? " is-done" : ""}`}>
              {tasks.filter((task) => task.done).length} / {tasks.length}
            </span>
          </div>
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className={`task-item${task.done ? " is-done" : ""}`}>
                <span className="task-check" aria-hidden="true">
                  {task.done ? <Check size={15} /> : <span />}
                </span>
                <span className="task-copy">
                  <strong>{task.title}</strong>
                  <small>{task.detail}</small>
                </span>
                {task.id === "review" ? (
                  <a className="task-action" href="#/repaso" aria-label="Ir al repaso">
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                ) : task.id === "lesson" && !allDone ? (
                  <a className="task-action" href={`#/leccion/${week.id}`} aria-label="Ir a la lección">
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="panel-foot">
            <span className="tiny-muted">Mínimo para no perder la racha: una actividad al día.</span>
            <a href="#/repaso" className="text-link">
              {due > 0 ? `Repasar ${due} tarjeta${due === 1 ? "" : "s"}` : "Ver mi repaso"} <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="panel-card word-card" aria-labelledby="word-title">
          <div className="panel-head">
            <div>
              <div className="eyebrow eyebrow-ink">Para llevar</div>
              <h3 id="word-title">Palabra del día</h3>
            </div>
            <span className="pill pill-gold"><Star size={13} aria-hidden="true" /> слово</span>
          </div>
          <div className="word-front">
            <span className="word-ru" lang="ru">{word.ru}</span>
            <SpeakButton text={word.ru} label="Escuchar palabra del día" />
          </div>
          <p className="word-es">{word.es}</p>
          <div className="word-foot">
            <span>{word.topic}</span>
            <button
              type="button"
              className={`chip-btn${state.progress.cards[word.id] ? " is-on" : ""}`}
              onClick={() => dispatch({ type: "cards/add", wordId: word.id, now })}
              disabled={Boolean(state.progress.cards[word.id])}
            >
              {state.progress.cards[word.id] ? "En tu mazo" : "Añadir a repaso"}
            </button>
          </div>
        </section>
      </div>

      <section className="stat-grid" aria-label="Tus números">
        <div className="stat-tile stat-red">
          <span className="stat-icon"><Flame size={20} aria-hidden="true" /></span>
          <div>
            <strong>{streak}</strong>
            <span>{streak === 1 ? "día de racha" : "días de racha"}</span>
          </div>
          <small>{streak > 0 ? "¡No la rompas hoy!" : "Empieza con tu primera lección."}</small>
        </div>
        <div className="stat-tile stat-gold">
          <span className="stat-icon"><Zap size={20} aria-hidden="true" /></span>
          <div>
            <strong>{xp}</strong>
            <span>XP total</span>
          </div>
          <small>Nivel {level.index + 1} · {level.title}</small>
        </div>
        <div className="stat-tile stat-teal">
          <span className="stat-icon"><BookMarked size={20} aria-hidden="true" /></span>
          <div>
            <strong>{cards}</strong>
            <span>palabras en tu mazo</span>
          </div>
          <small>{due > 0 ? `${due} te esperan hoy` : "Todo al día por ahora"}</small>
        </div>
        <div className="stat-tile stat-blue">
          <span className="stat-icon"><Sparkles size={20} aria-hidden="true" /></span>
          <div>
            <strong>{completed}<span className="stat-of">/{TOTAL_WEEKS}</span></strong>
            <span>lecciones hechas</span>
          </div>
          <small>{Math.round((completed / TOTAL_WEEKS) * 100)}% de la ruta</small>
        </div>
      </section>

      <section className="home-guide-strip">
        <span className="home-guide-icon"><Compass size={22} aria-hidden="true" /></span>
        <div>
          <strong>¿Sabes por qué funciona?</strong>
          <span>Repaso espaciado, input comprensible y mini-sesiones. Mira el método en 2 minutos.</span>
        </div>
        <a className="btn btn-dark btn-sm" href="#/guia">Cómo estudiar</a>
      </section>
    </div>
  );
}
