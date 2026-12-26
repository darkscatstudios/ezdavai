import { ArrowLeft, ArrowRight, Check, Clock, RefreshCw, Route, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { GOAL_OPTIONS, DEFAULT_GOAL_XP } from "../data/goalOptions";
import { useApp } from "../state/AppStateProvider";
import { Brand } from "../components/Brand";

export function OnboardingPage() {
  const { dispatch } = useApp();
  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(DEFAULT_GOAL_XP);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    dispatch({ type: "onboard", name, dailyGoal: goal, now: Date.now() });
    if (!window.location.hash) window.history.replaceState(null, "", "#/inicio");
  }

  return (
    <div className="onboarding">
      <section className="onboarding-art" aria-label="ezdavai, ruso desde cero">
        <div className="onboarding-orbit orbit-one" aria-hidden="true" />
        <div className="onboarding-orbit orbit-two" aria-hidden="true" />
        <div className="onboarding-art-top">
          <div className="onboarding-brand">
            <span className="brand-mark" aria-hidden="true">
              <Sparkles size={18} strokeWidth={2.4} />
            </span>
            <span>
              <strong>ezdavai</strong>
              <small>ruso desde cero</small>
            </span>
          </div>
          <span className="onboarding-art-tag">de español a ruso</span>
        </div>

        <div className="onboarding-art-copy">
          <p className="onboarding-art-eyebrow">Приве́т. Начнём?</p>
          <h1>
            Un paso
            <br />
            cada día.
          </h1>
          <p>
            Micro-lecciones, memoria a largo plazo y cero agobio. Tu camino hasta el A2 empieza con una palabra.
          </p>
        </div>

        <div className="onboarding-art-mock" aria-hidden="true">
          <div className="mock-bubble mock-bubble-one">
            <span className="mock-kicker">Palabra de hoy</span>
            <strong>дава́й</strong>
            <span>¡vamos!</span>
          </div>
          <div className="mock-bubble mock-bubble-two">
            <span className="mock-kicker">Semana 1</span>
            <span className="mock-progress"><i /></span>
            <small>3 de 8 retos</small>
          </div>
          <span className="mock-letter mock-letter-a">А</span>
          <span className="mock-letter mock-letter-b">Я</span>
          <span className="mock-letter mock-letter-c">Ж</span>
          <span className="mock-letter mock-letter-d">Ё</span>
        </div>

        <p className="onboarding-art-foot">Basado en la guía «Ruso desde cero» y en la investigación sobre aprendizaje de segundas lenguas.</p>
      </section>

      <main className="onboarding-panel">
        <div className="onboarding-panel-inner">
          <div className="onboarding-mobile-brand">
            <Brand variant="dark" />
          </div>
          {step === 0 ? (
            <div className="onboarding-welcome">
              <div className="eyebrow">Empieza hoy</div>
              <h2>El ruso cabe en tu día.</h2>
              <p className="lead-text">
                No necesitas saber cirílico ni tener «oído». Necesitas una rutina pequeña que puedas mantener.
              </p>

              <ul className="onboarding-features">
                <li>
                  <span className="feature-icon feature-red"><Sparkles size={19} aria-hidden="true" /></span>
                  <div>
                    <strong>Lecciones que enganchan</strong>
                    <span>8–11 retos cortos por semana. Feedback al instante.</span>
                  </div>
                </li>
                <li>
                  <span className="feature-icon feature-teal"><RefreshCw size={19} aria-hidden="true" /></span>
                  <div>
                    <strong>Repaso espaciado de verdad</strong>
                    <span>Las tarjetas vuelven justo antes de que las olvides.</span>
                  </div>
                </li>
                <li>
                  <span className="feature-icon feature-gold"><Route size={19} aria-hidden="true" /></span>
                  <div>
                    <strong>48 semanas: A1 y A2</strong>
                    <span>Del alfabeto al aspecto verbal, sin saltos ni relleno.</span>
                  </div>
                </li>
              </ul>

              <button type="button" className="btn btn-primary btn-lg onboarding-cta" onClick={() => setStep(1)}>
                Empezar <ArrowRight size={19} aria-hidden="true" />
              </button>
              <p className="onboarding-note">
                <Check size={15} aria-hidden="true" /> Sin registro. Tu progreso se guarda solo en este navegador.
              </p>
            </div>
          ) : (
            <form className="onboarding-form" onSubmit={handleSubmit} autoComplete="off">
              <div className="eyebrow">Tu ruta</div>
              <h2>Vamos a tu ritmo.</h2>
              <p className="lead-text">Dos detalles y tu primera lección te espera.</p>

              <label className="field-label" htmlFor="onboarding-name">
                ¿Cómo quieres que te llamemos? <span>Opcional · solo en este navegador</span>
              </label>
              <input
                id="onboarding-name"
                name="nickname"
                type="text"
                className="text-input"
                placeholder="Un apodo (opcional)"
                value={name}
                maxLength={40}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setName(event.target.value)}
              />

              <fieldset className="goal-fieldset">
                <legend className="field-label">
                  ¿Cuánto quieres dedicar al día? <span>Podrás cambiarlo después</span>
                </legend>
                <div className="goal-options">
                  {GOAL_OPTIONS.map((option) => {
                    const selected = option.xp === goal;
                    return (
                      <label key={option.xp} className={`goal-option${selected ? " is-selected" : ""}`}>
                        <input
                          type="radio"
                          name="daily-goal"
                          value={option.xp}
                          checked={selected}
                          onChange={() => setGoal(option.xp)}
                        />
                        <span className="goal-option-radio" aria-hidden="true" />
                        <span className="goal-option-main">
                          <strong>{option.label}</strong>
                          <small>{option.description}</small>
                        </span>
                        <span className="goal-option-meta">
                          <span><Clock size={13} aria-hidden="true" /> {option.minutes} min</span>
                          <span>{option.xp} XP</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="onboarding-form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
                  <ArrowLeft size={17} aria-hidden="true" /> Atrás
                </button>
                <button type="submit" className="btn btn-primary btn-lg">
                  Crear mi ruta <ArrowRight size={19} aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
