import {
  ArrowRight,
  Brain,
  Check,
  ChevronRight,
  Clock,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { Confetti } from "../components/Confetti";
import { ProgressRing } from "../components/ProgressRing";
import { SpeakButton } from "../components/SpeakButton";
import { getVocab } from "../data/vocab";
import { relativeDayLabel } from "../lib/date";
import { dueCards, reviewQueue, upcomingCards, type ReviewGrade } from "../lib/srs";
import { useApp } from "../state/AppStateProvider";
import type { SrsCard } from "../state/types";

const SESSION_LIMIT = 12;

export function ReviewPage() {
  const { state, dispatch } = useApp();
  const now = Date.now();
  const cards = state.progress.cards;
  const due = dueCards(cards, now);
  const upcoming = upcomingCards(cards, now);
  const totalCards = Object.keys(cards).length;

  const [session, setSession] = useState<SrsCard[] | null>(null);
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [againCount, setAgainCount] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);

  function startSession() {
    const queue = reviewQueue(state.progress.cards, Date.now(), SESSION_LIMIT);
    if (queue.length === 0) return;
    setSession(queue);
    setPosition(0);
    setRevealed(false);
    setFinished(false);
    setXpEarned(0);
    setAgainCount(0);
    setReviewedCount(0);
  }

  function exitSession() {
    setSession(null);
    setPosition(0);
    setRevealed(false);
    setFinished(false);
  }

  function grade(gradeValue: ReviewGrade) {
    if (!session) return;
    const card = session[position];
    if (!card) return;
    dispatch({ type: "review/grade", wordId: card.wordId, grade: gradeValue, now: Date.now() });
    setXpEarned((value) => value + (gradeValue > 0 ? 5 : 0));
    setReviewedCount((value) => value + 1);
    if (gradeValue === 0) setAgainCount((value) => value + 1);
    if (position + 1 >= session.length) {
      setFinished(true);
    } else {
      setPosition((value) => value + 1);
      setRevealed(false);
    }
  }

  if (session && !finished) {
    const card = session[position];
    const word = getVocab(card.wordId);
    const progress = ((position + (revealed ? 1 : 0)) / session.length) * 100;
    return (
      <div className="review-session">
        <header className="review-session-top">
          <button type="button" className="lesson-close" onClick={exitSession} aria-label="Salir del repaso">
            <X size={22} aria-hidden="true" />
          </button>
          <div className="lesson-progress-track" role="progressbar" aria-label="Progreso del repaso" aria-valuemin={0} aria-valuemax={session.length} aria-valuenow={position + (revealed ? 1 : 0)}>
            <span className="lesson-progress-fill review-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="lesson-count">{position + 1} / {session.length}</span>
        </header>

        <div className="review-stage">
          <h1 className="sr-only">Repaso de vocabulario</h1>
          <div className="review-card">
            <div className="review-card-top">
              <span className="pill pill-cream"><Brain size={14} aria-hidden="true" /> Recupera de memoria</span>
              <span className="review-topic">{word.topic}</span>
            </div>
            <div className="review-front">
              <span className="review-word" lang="ru">{word.ru}</span>
              <SpeakButton text={word.ru} label="Escuchar palabra" size="md" />
            </div>
            {revealed ? (
              <div className="review-back">
                <span className="review-back-label">Significado</span>
                <p className="review-meaning">{word.es}</p>
                <p className="review-mini-tip">Intenta usarla en una frase corta antes de valorar tu respuesta.</p>
              </div>
            ) : (
              <p className="review-prompt">¿Qué significa? Intenta recordarlo antes de darle la vuelta.</p>
            )}
          </div>

          {!revealed ? (
            <button type="button" className="btn btn-primary btn-lg review-reveal-btn" onClick={() => setRevealed(true)} data-testid="review-reveal">
              Mostrar respuesta <RotateCcw size={18} aria-hidden="true" />
            </button>
          ) : (
            <div className="review-grades" role="group" aria-label="¿Cómo te fue?">
              <button type="button" className="review-grade review-grade-again" onClick={() => grade(0)}>
                <span className="review-grade-title"><RotateCcw size={18} aria-hidden="true" /> Otra vez</span>
                <small>vuelve en 10 min</small>
              </button>
              <button type="button" className="review-grade review-grade-good" onClick={() => grade(1)}>
                <span className="review-grade-title"><Check size={18} aria-hidden="true" /> Bien</span>
                <small>lo normal</small>
              </button>
              <button type="button" className="review-grade review-grade-easy" onClick={() => grade(2)}>
                <span className="review-grade-title"><Sparkles size={18} aria-hidden="true" /> Fácil</span>
                <small>más espacio</small>
              </button>
            </div>
          )}
          <p className="review-session-foot"><Lightbulb size={15} aria-hidden="true" /> Sé sincero: la tarjeta vuelve cuando toca, ni antes ni después.</p>
        </div>
      </div>
    );
  }

  if (session && finished) {
    const remaining = dueCards(state.progress.cards, Date.now()).length;
    return (
      <div className="page review-page review-done-page">
        <Confetti pieces={28} />
        <div className="review-summary-card">
          <div className="summary-stamp" aria-hidden="true"><Sparkles size={16} /> МОЛОДЕ́Ц</div>
          <div className="eyebrow">Memoria entrenada</div>
          <h1>¡Repaso hecho!</h1>
          <p className="summary-sub">Cada recuperación difícil hace que la próxima vez cueste menos.</p>
          <div className="summary-stats">
            <div className="summary-stat summary-stat-xp"><strong>+{xpEarned}</strong><span>XP</span></div>
            <div className="summary-stat"><strong>{reviewedCount}</strong><span>tarjetas vistas</span></div>
            <div className="summary-stat"><strong>{reviewedCount - againCount}</strong><span>recordadas</span></div>
            <div className="summary-stat"><strong>{againCount}</strong><span>para repetir</span></div>
          </div>
          <div className="review-summary-actions">
            {remaining > 0 ? (
              <button type="button" className="btn btn-primary btn-lg" onClick={startSession}>
                Repasar {Math.min(remaining, SESSION_LIMIT)} más <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <a className="btn btn-primary btn-lg" href="#/inicio">Volver a Hoy <ArrowRight size={18} aria-hidden="true" /></a>
            )}
            <a className="btn btn-light" href="#/ruta">Seguir con la ruta</a>
            <button type="button" className="btn btn-ghost" onClick={exitSession}>Ver mi repaso</button>
          </div>
        </div>
      </div>
    );
  }

  const noCards = totalCards === 0;
  const allDone = !noCards && due.length === 0;
  const queueSize = Math.min(due.length, SESSION_LIMIT);
  const ringValue = totalCards === 0 ? 0 : (totalCards - due.length) / totalCards;

  return (
    <div className="page review-page">
      <header className="page-head review-head">
        <div>
          <div className="eyebrow">Memoria</div>
          <h1>Repaso</h1>
          <p className="page-lead">Tu cerebro aprende cuando intenta recordar. Las tarjetas vuelven justo antes de que se te olviden.</p>
        </div>
        <div className="review-ring-card">
          <ProgressRing value={ringValue} size={86} stroke={8} color="var(--teal)" track="rgba(24,35,45,.1)" label={`${due.length} tarjetas pendientes de ${totalCards}`}>
            <span className="route-ring-value">{due.length}<small>/{totalCards}</small></span>
          </ProgressRing>
          <div>
            <span className="mini-label">Para hoy</span>
            <strong>{noCards ? "Mazo vacío" : allDone ? "¡Todo al día!" : `${due.length} tarjeta${due.length === 1 ? "" : "s"}`}</strong>
            <span className="mini-muted">{noCards ? "Añade palabras para empezar." : allDone ? "Puedes seguir con una lección." : "Listas para recuperar."}</span>
          </div>
        </div>
      </header>

      <section className="review-hero panel-card">
        <div className="review-hero-copy">
          <span className="pill pill-teal"><Brain size={14} aria-hidden="true" /> Repaso espaciado</span>
          <h2>{noCards ? "Tu mazo está esperando su primera palabra." : allDone ? "Por hoy, memoria al día." : `Tienes ${due.length} tarjeta${due.length === 1 ? "" : "s"} esperando.`}</h2>
          <p>
            {noCards
              ? "Al completar tu primera lección añadiremos su vocabulario a tu mazo. También puedes añadir cualquier palabra desde el vocabulario."
              : allDone
                ? "No hay nada que recuperar ahora mismo. Puedes seguir con tu siguiente lección o añadir más palabras a tu mazo."
                : `Sesión de ${queueSize} tarjeta${queueSize === 1 ? "" : "s"}. Recuerda, muestra la respuesta y valórate con sinceridad.`}
          </p>
          <div className="review-hero-actions">
            {!noCards && !allDone && (
              <button type="button" className="btn btn-primary btn-lg" onClick={startSession} data-testid="review-start">
                <RefreshCw size={18} aria-hidden="true" /> Empezar repaso
              </button>
            )}
            {noCards && (
              <a className="btn btn-primary btn-lg" href="#/ruta">Ir a la primera lección <ArrowRight size={18} aria-hidden="true" /></a>
            )}
            {allDone && (
              <a className="btn btn-primary btn-lg" href="#/inicio">Seguir con una lección <ArrowRight size={18} aria-hidden="true" /></a>
            )}
            <a className="btn btn-light" href="#/vocabulario">Añadir vocabulario</a>
          </div>
        </div>
        <div className="review-hero-art" aria-hidden="true">
          <div className="memory-card memory-card-back">?</div>
          <div className="memory-card memory-card-mid">да</div>
          <div className="memory-card memory-card-front">
            <span>нет</span>
            <small>no</small>
          </div>
          <span className="review-spark spark-one">✦</span>
          <span className="review-spark spark-two">✦</span>
        </div>
      </section>

      {!noCards && (
        <div className="review-grid">
          <section className="panel-card review-steps-card">
            <div className="panel-head">
              <div>
                <div className="eyebrow eyebrow-ink">Cómo funciona</div>
                <h3>Tres pasos, cero trampas</h3>
              </div>
            </div>
            <ol className="review-steps">
              <li><span className="step-bubble">1</span><div><strong>Recupera</strong><p>Mira la palabra rusa e intenta traer el significado desde tu memoria.</p></div></li>
              <li><span className="step-bubble">2</span><div><strong>Comprueba</strong><p>Toca «Mostrar respuesta» y compara con lo que habías pensado.</p></div></li>
              <li><span className="step-bubble">3</span><div><strong>Valórate</strong><p>«Otra vez», «Bien» o «Fácil». El algoritmo decidirá cuándo vuelve.</p></div></li>
            </ol>
            <p className="tiny-muted review-steps-note">El intervalo crece con cada recuerdo correcto. Si fallas, la tarjeta vuelve en unos minutos y la facilidad se ajusta.</p>
          </section>

          <section className="panel-card review-upcoming-card">
            <div className="panel-head">
              <div>
                <div className="eyebrow eyebrow-ink">Próximamente</div>
                <h3>En tu mazo</h3>
              </div>
              <a className="text-link" href="#/vocabulario">Ver todo <ChevronRight size={15} aria-hidden="true" /></a>
            </div>
            {upcoming.length === 0 ? (
              <p className="empty-copy">No hay tarjetas programadas más allá de hoy. ¡Disfruta la sensación!</p>
            ) : (
              <ul className="upcoming-list">
                {upcoming.slice(0, 5).map((card) => {
                  const word = getVocab(card.wordId);
                  return (
                    <li key={card.wordId}>
                      <span className="upcoming-word" lang="ru">{word.ru}</span>
                      <span className="upcoming-es">{word.es}</span>
                      <span className="upcoming-when"><Clock size={13} aria-hidden="true" /> {relativeDayLabel(card.due, now)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="review-upcoming-foot">
              <span><Clock size={15} aria-hidden="true" /> {upcoming.length} tarjeta{upcoming.length === 1 ? "" : "s"} más adelante</span>
              {upcoming.length > 5 && <span>+{upcoming.length - 5}</span>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
