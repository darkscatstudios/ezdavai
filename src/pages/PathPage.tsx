import { ArrowRight, Check, ChevronRight, Compass, Sparkles } from "lucide-react";
import { PHASES } from "../data/phases";
import { WEEKS, getWeek } from "../data/course";
import { completedCount, nextWeekId } from "../lib/stats";
import { useApp } from "../state/AppStateProvider";
import { ProgressRing } from "../components/ProgressRing";

export function PathPage() {
  const { state } = useApp();
  const completed = completedCount(state);
  const nextId = nextWeekId(state);
  const total = WEEKS.length;

  function jumpToPhase(phaseId: number) {
    document.getElementById(`fase-${phaseId}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="page path-page">
      <header className="page-head path-head">
        <div>
          <div className="eyebrow">Tu recorrido</div>
          <h1>La ruta completa: A1 y A2</h1>
          <p className="page-lead">
            Del alfabeto al A2. Veinticuatro semanas para construir el A1 y veinticuatro más para consolidar el A2. Cada semana es una estación con su lección, su reto y sus palabras.
          </p>
        </div>
        <div className="route-progress-card">
          <ProgressRing
            value={completed / total}
            size={86}
            stroke={8}
            color="var(--red)"
            track="rgba(24,35,45,.1)"
            label={`${completed} de ${total} semanas completadas`}
          >
            <span className="route-ring-value">
              {completed}
              <small>/{total}</small>
            </span>
          </ProgressRing>
          <div>
            <span className="mini-label">Tu avance</span>
            <strong>{completed === 0 ? "Todo listo para empezar" : completed === total ? "¡Ruta completada!" : `Semana ${nextId} en el horizonte`}</strong>
            <span className="mini-muted">
              {completed === total ? "Ahora toca consolidar." : "Sigue el orden o elige tu propia aventura."}
            </span>
          </div>
        </div>
      </header>

      <div className="phase-jump" role="group" aria-label="Ir a una fase">
        {PHASES.map((phase) => (
          <button key={phase.id} type="button" className={`phase-chip phase-chip-${phase.color}`} onClick={() => jumpToPhase(phase.id)}>
            <span>{String(phase.id).padStart(2, "0")}</span>
            {phase.name}
          </button>
        ))}
      </div>

      <div className="phase-stack">
        {PHASES.map((phase) => {
          const weeks = [];
          for (let id = phase.weeks[0]; id <= phase.weeks[1]; id += 1) weeks.push(getWeek(id));
          const phaseDone = weeks.filter((week) => state.progress.completed[String(week.id)]).length;
          return (
            <section key={phase.id} id={`fase-${phase.id}`} className={`phase-section phase-${phase.color}`} aria-labelledby={`fase-title-${phase.id}`}>
              <header className="phase-header">
                <div className="phase-number" aria-hidden="true">{String(phase.id).padStart(2, "0")}</div>
                <div className="phase-heading">
                  <span className="eyebrow">{phase.level} · Fase {phase.id} · Semanas {phase.weeks[0]}–{phase.weeks[1]}</span>
                  <h2 id={`fase-title-${phase.id}`}>{phase.name}</h2>
                  <p>{phase.blurb}</p>
                </div>
                <span className="phase-progress-label">{phaseDone}/{weeks.length} semanas</span>
              </header>

              <ol className="week-list">
                {weeks.map((week) => {
                  const done = Boolean(state.progress.completed[String(week.id)]);
                  const isNext = nextId === week.id;
                  const evidenceDone = Boolean(state.progress.evidence[String(week.id)]);
                  return (
                    <li key={week.id} className={`station${done ? " is-done" : ""}${isNext ? " is-next" : ""}`}>
                      <div className="station-rail" aria-hidden="true">
                        <span className="station-dot">{done ? <Check size={19} strokeWidth={2.8} /> : String(week.id).padStart(2, "0")}</span>
                      </div>
                      <a
                        href={`#/semana/${week.id}`}
                        className="station-card"
                        data-testid={`week-card-${week.id}`}
                      >
                        <div className="station-main">
                          <div className="station-kicker">
                            <span>Semana {week.id}</span>
                            {evidenceDone && <span className="mini-tag mini-tag-teal">Reto hecho</span>}
                            {isNext && <span className="mini-tag mini-tag-red">Siguiente</span>}
                          </div>
                          <h3>{week.title}</h3>
                          <p>{week.goal}</p>
                        </div>
                        <div className="station-side">
                          <span className={`status-pill${done ? " is-done" : isNext ? " is-next" : ""}`}>
                            {done ? "Hecha" : isNext ? "Vamos" : "Ver"}
                          </span>
                          <ChevronRight size={20} aria-hidden="true" className="station-chevron" />
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <section className="route-end-card">
        <span className="route-end-icon"><Sparkles size={22} aria-hidden="true" /></span>
        <div>
          <strong>La ruta es flexible.</strong>
          <span>Puedes hacer las semanas en orden o abrirlas cuando quieras. Si dudas, la app siempre te propone la siguiente.</span>
        </div>
        <a className="btn btn-light btn-sm" href="#/guia">Ver el método <Compass size={15} aria-hidden="true" /></a>
        <a className="btn btn-primary btn-sm" href={nextId ? `#/leccion/${nextId}` : "#/repaso"}>
          {nextId ? `Ir a la semana ${nextId}` : "Repasar vocabulario"} <ArrowRight size={15} aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
