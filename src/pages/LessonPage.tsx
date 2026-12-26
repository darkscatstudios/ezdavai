import {
  ArrowRight,
  Check,
  X,
  Flame,
  BookMarked,
  Clock,
  Target,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Confetti } from "../components/Confetti";
import { Modal } from "../components/Modal";
import { SpeakButton } from "../components/SpeakButton";
import { WEEKS, getWeek } from "../data/course";
import { phaseOfWeek } from "../data/phases";
import type { ChoiceExercise, Exercise, ListenExercise, MatchExercise, OrderExercise, Week } from "../data/types";
import {
  answerPrompt,
  correctAnswerText,
  isOrderCorrect,
  prepareExercises,
  shuffledMatchColumns,
} from "../lib/exercise";
import { navigate } from "../lib/router";
import { playSound } from "../lib/sound";
import { useRussianVoiceAvailable } from "../lib/useRussianVoice";
import { useApp } from "../state/AppStateProvider";
import { lessonXp } from "../state/reducer";

interface SessionMistake {
  exerciseId: string;
  prompt: string;
  given: string;
  correct: string;
  explanation: string;
}

interface SummaryData {
  xp: number;
  accuracy: number;
  correctFirstTry: number;
  total: number;
  bestCombo: number;
  mistakesCount: number;
  durationMs: number;
}

const PRAISE = ["¡Muy bien!", "¡Bien hecho!", "¡Correcto!", "¡Eso es!", "¡Lo tienes!"];
const PRAISE_COMBO = ["¡Imparable!", "¡Qué racha!", "¡Estás que te sales!", "¡Focus total!"];

export function LessonPage({ weekId }: { weekId: number }) {
  const { state, dispatch } = useApp();
  const week = getWeek(weekId);
  const [attempt, setAttempt] = useState(0);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const startRef = useRef(Date.now());
  const [sessionSeed] = useState(() => `${weekId}-${Date.now()}`);
  const exercises = useMemo(
    () => prepareExercises(week.exercises, `${sessionSeed}-${attempt}`),
    [week.exercises, sessionSeed, attempt],
  );

  function handleComplete(data: { correctFirstTry: number; total: number; mistakes: SessionMistake[]; bestCombo: number }) {
    const xp = lessonXp(data.correctFirstTry, data.total);
    const accuracy = data.total > 0 ? data.correctFirstTry / data.total : 0;
    dispatch({
      type: "lesson/completed",
      weekId,
      total: data.total,
      correctFirstTry: data.correctFirstTry,
      mistakes: data.mistakes,
      now: Date.now(),
    });
    setSummary({
      xp,
      accuracy,
      correctFirstTry: data.correctFirstTry,
      total: data.total,
      bestCombo: data.bestCombo,
      mistakesCount: data.mistakes.length,
      durationMs: Date.now() - startRef.current,
    });
  }

  function repeatLesson() {
    startRef.current = Date.now();
    setSummary(null);
    setAttempt((value) => value + 1);
  }

  if (summary) {
    return <LessonSummary week={week} summary={summary} onRepeat={repeatLesson} soundOn={state.settings.sound} />;
  }

  return (
    <LessonSession
      key={`${weekId}-${attempt}`}
      week={week}
      exercises={exercises}
      sessionSeed={`${sessionSeed}-${attempt}`}
      onComplete={handleComplete}
      onExit={() => navigate(`/semana/${weekId}`)}
    />
  );
}

interface LessonSessionProps {
  week: Week;
  exercises: Exercise[];
  sessionSeed: string;
  onComplete: (data: { correctFirstTry: number; total: number; mistakes: SessionMistake[]; bestCombo: number }) => void;
  onExit: () => void;
}

type AnswerResult = "correct" | "wrong" | null;
type MatchSelection = { side: "left" | "right"; value: string } | null;

function LessonSession({ week, exercises, sessionSeed, onComplete, onExit }: LessonSessionProps) {
  const { state } = useApp();
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<AnswerResult>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [mistakes, setMistakes] = useState<SessionMistake[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [showExit, setShowExit] = useState(false);

  const [selected, setSelected] = useState<number | null>(null);
  const [orderPicked, setOrderPicked] = useState<number[]>([]);
  const [matchSelection, setMatchSelection] = useState<MatchSelection>(null);
  const [matchedLeft, setMatchedLeft] = useState<string[]>([]);
  const [matchedRight, setMatchedRight] = useState<string[]>([]);
  const [matchHadError, setMatchHadError] = useState(false);
  const [wrongPair, setWrongPair] = useState<string | null>(null);

  const current = exercises[index];
  const total = exercises.length;
  const voiceAvailable = useRussianVoiceAvailable(current.type === "listen" ? current.speak : undefined);
  const [fallbackOpen, setFallbackOpen] = useState(false);
  const isLast = index === total - 1;
  const isChoice = current.type === "choice" || current.type === "listen";
  const isOrder = current.type === "order";
  const isMatch = current.type === "match";
  const matchColumns = useMemo(
    () => (current.type === "match" ? shuffledMatchColumns(current, sessionSeed) : null),
    [current, sessionSeed],
  );

  useEffect(() => {
    setFallbackOpen(!voiceAvailable && current.type === "listen");
  }, [current.id, voiceAvailable, current.type]);

  const canCheck = isChoice
    ? selected !== null
    : isOrder
      ? orderPicked.length === current.bank.length
      : false;

  function recordMistake(exercise: Exercise, given: string) {
    setMistakes((previous) => [
      ...previous,
      {
        exerciseId: exercise.id,
        prompt: answerPrompt(exercise),
        given,
        correct: correctAnswerText(exercise),
        explanation: exercise.explanation,
      },
    ]);
  }

  function gradeAnswer(isCorrect: boolean, given: string) {
    setResult(isCorrect ? "correct" : "wrong");
    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((previous) => Math.max(previous, nextCombo));
      setFirstTryCorrect((value) => value + 1);
      playSound("correct", state.settings.sound);
    } else {
      setCombo(0);
      recordMistake(current, given);
      playSound("wrong", state.settings.sound);
    }
  }

  function resetTransientState() {
    setResult(null);
    setSelected(null);
    setOrderPicked([]);
    setMatchSelection(null);
    setMatchedLeft([]);
    setMatchedRight([]);
    setMatchHadError(false);
    setWrongPair(null);
    setFallbackOpen(false);
  }

  function handleCheckChoice() {
    if (!isChoice || selected === null || result !== null) return;
    gradeAnswer(selected === current.correct, current.options[selected]);
  }

  function handleCheckOrder() {
    if (!isOrder || result !== null) return;
    const pickedTokens = orderPicked.map((bankIndex) => current.bank[bankIndex]);
    gradeAnswer(isOrderCorrect(current, pickedTokens), pickedTokens.join(" "));
  }

  function handleContinue() {
    if (result === null) return;
    if (isLast) {
      onComplete({ correctFirstTry: firstTryCorrect, total, mistakes, bestCombo: Math.max(bestCombo, combo) });
      return;
    }
    setIndex((value) => value + 1);
    resetTransientState();
  }

  function clickOrderBank(bankIndex: number) {
    if (result !== null) return;
    if (orderPicked.includes(bankIndex)) return;
    setOrderPicked((previous) => [...previous, bankIndex]);
  }

  function removeOrderPicked(position: number) {
    if (result !== null) return;
    setOrderPicked((previous) => previous.filter((_, indexInPicked) => indexInPicked !== position));
  }

  function clickMatchItem(side: "left" | "right", value: string) {
    if (result !== null) return;
    if (side === "left" && matchedLeft.includes(value)) return;
    if (side === "right" && matchedRight.includes(value)) return;

    if (!matchSelection) {
      setMatchSelection({ side, value });
      return;
    }
    if (matchSelection.side === side) {
      setMatchSelection({ side, value });
      return;
    }

    const leftValue = side === "left" ? value : matchSelection.value;
    const rightValue = side === "right" ? value : matchSelection.value;
    setMatchSelection(null);

    if (current.type !== "match") return;
    const expectedRight = current.pairs.find((pair) => pair.left === leftValue)?.right;
    if (expectedRight === rightValue) {
      const nextLeft = [...matchedLeft, leftValue];
      const nextRight = [...matchedRight, rightValue];
      setMatchedLeft(nextLeft);
      setMatchedRight(nextRight);
      playSound("pop", state.settings.sound);
      if (nextLeft.length === current.pairs.length) {
        gradeAnswer(!matchHadError, "Emparejaste con algún error");
      }
    } else {
      setMatchHadError(true);
      setWrongPair(`${leftValue}|${rightValue}`);
      playSound("wrong", state.settings.sound);
      window.setTimeout(() => setWrongPair(null), 550);
    }
  }

  const progress = ((index + (result !== null ? 1 : 0)) / total) * 100;
  const praiseIndex = Math.abs(index * 7 + total * 3) % PRAISE.length;
  const comboPraiseIndex = Math.abs(index * 5 + total) % PRAISE_COMBO.length;

  return (
    <div className="lesson-screen">
      <header className="lesson-top">
        <button type="button" className="lesson-close" onClick={() => setShowExit(true)} aria-label="Salir de la lección" data-testid="lesson-exit">
          <X size={22} aria-hidden="true" />
        </button>
        <div
          className="lesson-progress-track"
          role="progressbar"
          aria-label="Progreso de la lección"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + (result !== null ? 1 : 0)}
        >
          <span className="lesson-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="lesson-count" aria-label={`Reto ${index + 1} de ${total}`}>{index + 1} / {total}</span>
        <span className={`lesson-combo${combo > 1 ? " is-hot" : ""}`} aria-label={`Combo actual: ${combo}`}>
          <Flame size={16} aria-hidden="true" /> {combo > 1 ? `x${combo}` : "—"}
        </span>
      </header>

      <main className="lesson-main">
        <div className="lesson-stage">
          <div className="lesson-exercise-kicker">
            <span className="step-badge">{String(index + 1).padStart(2, "0")}</span>
            <span>{current.instruction}</span>
          </div>

          {current.type === "choice" && (
            <ChoiceStage
              exercise={current}
              selected={selected}
              disabled={result !== null}
              onSelect={setSelected}
            />
          )}

          {current.type === "listen" && (
            <ListenStage
              exercise={current}
              selected={selected}
              disabled={result !== null}
              onSelect={setSelected}
              fallbackOpen={fallbackOpen || !voiceAvailable}
              voiceAvailable={voiceAvailable}
              onToggleFallback={() => setFallbackOpen((value) => !value)}
            />
          )}

          {current.type === "order" && (
            <OrderStage
              exercise={current}
              picked={orderPicked}
              disabled={result !== null}
              onClickBank={clickOrderBank}
              onRemovePicked={removeOrderPicked}
            />
          )}

          {current.type === "match" && matchColumns && (
            <MatchStage
              exercise={current}
              columns={matchColumns}
              matchedLeft={matchedLeft}
              matchedRight={matchedRight}
              selection={matchSelection}
              wrongPair={wrongPair}
              disabled={result !== null}
              onClickItem={clickMatchItem}
            />
          )}
        </div>
      </main>

      {result === null ? (
        <footer className="lesson-footer">
          <div className="lesson-footer-inner">
            {isMatch ? (
              <p className="match-help">Toca una palabra de la izquierda y su pareja de la derecha.</p>
            ) : (
              <>
                <span className="lesson-key-hint">
                  {isChoice ? "Elige una opción y comprueba." : "Toca las palabras en orden."}
                </span>
                <button
                  type="button"
                  className="btn btn-primary btn-lg lesson-check-btn"
                  disabled={!canCheck}
                  onClick={isChoice ? handleCheckChoice : handleCheckOrder}
                  data-testid="lesson-check"
                >
                  Comprobar
                </button>
              </>
            )}
          </div>
        </footer>
      ) : (
        <footer className={`lesson-footer lesson-footer-feedback is-${result}`}>
          <div className="lesson-footer-inner">
            <div className="feedback-copy" role="status" aria-live="polite">
              <div className="feedback-title">
                <span className="feedback-icon" aria-hidden="true">
                  {result === "correct" ? <Check size={20} strokeWidth={3} /> : <X size={20} strokeWidth={3} />}
                </span>
                <strong>
                  {result === "correct"
                    ? combo >= 3
                      ? PRAISE_COMBO[comboPraiseIndex]
                      : PRAISE[praiseIndex]
                    : "Casi…"}
                </strong>
              </div>
              {result === "wrong" && (
                <p className="feedback-answer">
                  Respuesta correcta: <span lang={current.type === "listen" ? "ru" : undefined}>{correctAnswerText(current)}</span>
                </p>
              )}
              <p className="feedback-explain">{current.explanation}</p>
            </div>
            <button type="button" className={`btn btn-lg lesson-continue-btn btn-${result === "correct" ? "teal" : "red"}`} onClick={handleContinue} data-testid="lesson-continue" autoFocus>
              {isLast ? "Ver resultados" : "Continuar"} <ArrowRight size={19} aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}

      <Modal open={showExit} onClose={() => setShowExit(false)} title="¿Salir de la lección?" size="sm">
        <p>Tu progreso dentro de esta lección no se guardará. Puedes volver a intentarlo cuando quieras.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-light" onClick={() => setShowExit(false)} autoFocus>
            Seguir aquí
          </button>
          <button type="button" className="btn btn-red" onClick={() => { setShowExit(false); onExit(); }}>
            Salir
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ChoicePrompt({ exercise }: { exercise: ChoiceExercise | ListenExercise }) {
  if (exercise.type === "listen") return null;
  return (
    <div className="exercise-prompt-row">
      <h1 className={`exercise-prompt${hasCyrillic(exercise.prompt) ? " is-ru" : ""}`} lang={hasCyrillic(exercise.prompt) ? "ru" : undefined}>
        {exercise.prompt}
      </h1>
      {exercise.speak && (
        <SpeakButton text={exercise.speak} label="Escuchar" size="md" />
      )}
    </div>
  );
}

function ChoiceStage({
  exercise,
  selected,
  disabled,
  onSelect,
}: {
  exercise: ChoiceExercise;
  selected: number | null;
  disabled: boolean;
  onSelect: (index: number) => void;
}) {
  const correctOption = exercise.options[exercise.correct];
  return (
    <>
      <ChoicePrompt exercise={exercise} />
      <div className="option-grid" role="group" aria-label="Opciones">
        {exercise.options.map((option, index) => {
          const isSelected = selected === index;
          const isCorrect = disabled && option === correctOption;
          const isWrong = disabled && isSelected && option !== correctOption;
          return (
            <button
              key={`${option}-${index}`}
              type="button"
              className={`option-button${isSelected ? " is-selected" : ""}${isCorrect ? " is-correct" : ""}${isWrong ? " is-wrong" : ""}`}
              onClick={() => onSelect(index)}
              disabled={disabled}
              data-testid={`option-${index}`}
              lang={hasCyrillic(option) ? "ru" : undefined}
            >
              <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
              <span className="option-text">{option}</span>
              {isCorrect && <Check size={19} strokeWidth={2.8} className="option-mark" aria-hidden="true" />}
              {isWrong && <X size={19} strokeWidth={2.8} className="option-mark" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function ListenStage({
  exercise,
  selected,
  disabled,
  onSelect,
  fallbackOpen,
  voiceAvailable,
  onToggleFallback,
}: {
  exercise: ListenExercise;
  selected: number | null;
  disabled: boolean;
  onSelect: (index: number) => void;
  fallbackOpen: boolean;
  voiceAvailable: boolean;
  onToggleFallback: () => void;
}) {
  const correctOption = exercise.options[exercise.correct];
  return (
    <>
      <div className="listen-stage">
        <div className="listen-disc-wrap">
          <span className="listen-wave wave-one" aria-hidden="true" />
          <span className="listen-wave wave-two" aria-hidden="true" />
          <SpeakButton text={exercise.speak} label="Escuchar frase" size="lg" />
        </div>
        <p className="listen-caption">
          {voiceAvailable ? "Toca el altavoz para oír la frase en ruso." : "No hay audio en ruso disponible. Puedes leer la frase y seguir practicando."}
        </p>
        {!voiceAvailable && (
          <div className="listen-fallback is-open" lang="ru">
            <span className="listen-fallback-label">Frase</span>
            <strong>{exercise.speak}</strong>
          </div>
        )}
        {voiceAvailable && (
          <button type="button" className="listen-fallback-toggle" onClick={onToggleFallback}>
            {fallbackOpen ? "Ocultar texto" : "¿No se oye? Ver texto"}
          </button>
        )}
        {voiceAvailable && fallbackOpen && (
          <div className="listen-fallback is-open" lang="ru">
            <span className="listen-fallback-label">Frase</span>
            <strong>{exercise.speak}</strong>
          </div>
        )}
      </div>
      <div className="option-grid option-grid-listen" role="group" aria-label="Traducciones">
        {exercise.options.map((option, index) => {
          const isSelected = selected === index;
          const isCorrect = disabled && option === correctOption;
          const isWrong = disabled && isSelected && option !== correctOption;
          return (
            <button
              key={`${option}-${index}`}
              type="button"
              className={`option-button${isSelected ? " is-selected" : ""}${isCorrect ? " is-correct" : ""}${isWrong ? " is-wrong" : ""}`}
              onClick={() => onSelect(index)}
              disabled={disabled}
              data-testid={`option-${index}`}
            >
              <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
              <span className="option-text">{option}</span>
              {isCorrect && <Check size={19} strokeWidth={2.8} className="option-mark" aria-hidden="true" />}
              {isWrong && <X size={19} strokeWidth={2.8} className="option-mark" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function OrderStage({
  exercise,
  picked,
  disabled,
  onClickBank,
  onRemovePicked,
}: {
  exercise: OrderExercise;
  picked: number[];
  disabled: boolean;
  onClickBank: (bankIndex: number) => void;
  onRemovePicked: (position: number) => void;
}) {
  return (
    <>
      <div className="order-source">
        <span className="order-source-label">Traduce al ruso</span>
        <h1 className="exercise-prompt">{exercise.prompt}</h1>
      </div>
      <div className={`order-answer${picked.length === 0 ? " is-empty" : ""}`} aria-label="Tu frase">
        {picked.length === 0 ? (
          <span className="order-placeholder">Toca las palabras de abajo en el orden correcto.</span>
        ) : (
          picked.map((bankIndex, position) => (
            <button
              key={`${bankIndex}-${position}`}
              type="button"
              className="token token-picked"
              onClick={() => onRemovePicked(position)}
              disabled={disabled}
              lang="ru"
            >
              {exercise.bank[bankIndex]}
            </button>
          ))
        )}
      </div>
      <div className="token-bank" aria-label="Banco de palabras">
        {exercise.bank.map((token, bankIndex) => (
          <button
            key={`${token}-${bankIndex}`}
            type="button"
            className="token token-bank-item"
            onClick={() => onClickBank(bankIndex)}
            disabled={disabled || picked.includes(bankIndex)}
            lang="ru"
          >
            {token}
          </button>
        ))}
      </div>
    </>
  );
}

function MatchStage({
  exercise,
  columns,
  matchedLeft,
  matchedRight,
  selection,
  wrongPair,
  disabled,
  onClickItem,
}: {
  exercise: MatchExercise;
  columns: { left: string[]; right: string[] };
  matchedLeft: string[];
  matchedRight: string[];
  selection: MatchSelection;
  wrongPair: string | null;
  disabled: boolean;
  onClickItem: (side: "left" | "right", value: string) => void;
}) {
  const [wrongLeft, wrongRight] = wrongPair ? wrongPair.split("|") : [null, null];
  return (
    <>
      <h1 className="exercise-prompt exercise-prompt-match">Une cada palabra con su traducción</h1>
      <div className="match-board">
        <div className="match-column" aria-label="Palabras en ruso">
          {columns.left.map((value) => {
            const matched = matchedLeft.includes(value);
            const selected = selection?.side === "left" && selection.value === value;
            return (
              <button
                key={value}
                type="button"
                className={`match-item match-left${matched ? " is-matched" : ""}${selected ? " is-selected" : ""}${wrongLeft === value ? " is-wrong" : ""}`}
                onClick={() => onClickItem("left", value)}
                disabled={disabled || matched}
                lang="ru"
              >
                {value}
                {matched && <Check size={17} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
        <div className="match-column" aria-label="Traducciones">
          {columns.right.map((value) => {
            const matched = matchedRight.includes(value);
            const selected = selection?.side === "right" && selection.value === value;
            return (
              <button
                key={value}
                type="button"
                className={`match-item match-right${matched ? " is-matched" : ""}${selected ? " is-selected" : ""}${wrongRight === value ? " is-wrong" : ""}`}
                onClick={() => onClickItem("right", value)}
                disabled={disabled || matched}
              >
                {value}
                {matched && <Check size={17} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

function hasCyrillic(text: string): boolean {
  return /[А-Яа-яЁё]/.test(text);
}

function LessonSummary({
  week,
  summary,
  onRepeat,
  soundOn,
}: {
  week: Week;
  summary: SummaryData;
  onRepeat: () => void;
  soundOn: boolean;
}) {
  const phase = phaseOfWeek(week.id);
  const nextWeek = week.id < WEEKS.length ? getWeek(week.id + 1) : null;
  const minutes = Math.max(1, Math.round(summary.durationMs / 60000));
  const perfect = summary.accuracy === 1;
  const heading = perfect ? "¡Perfecto!" : summary.accuracy >= 0.7 ? "¡Muy bien!" : "¡Lección completada!";
  const wordsAdded = week.vocab.length;

  useEffect(() => {
    playSound("complete", soundOn);
  }, [soundOn]);

  return (
    <div className={`lesson-summary-screen phase-${phase.color}`}>
      <Confetti pieces={perfect ? 44 : 28} />
      <div className="summary-card" role="dialog" aria-labelledby="summary-title" aria-describedby="summary-sub">
        <div className="summary-stamp" aria-hidden="true">
          <Sparkles size={16} /> СДЕ́ЛАНО
        </div>
        <div className="eyebrow">Semana {week.id} superada</div>
        <h1 id="summary-title">{heading}</h1>
        <p id="summary-sub" className="summary-sub">
          {perfect
            ? `${summary.total} de ${summary.total}. Todos los retos, a la primera. ${week.id === 1 ? "El alfabeto ya no tiene secretos para ti." : "Sigue así."}`
            : summary.accuracy >= 0.7
              ? "Buen trabajo. Los fallos ya están en tu bitácora para repasarlos."
              : "Terminaste. Eso es lo importante: los fallos se repasan y se superan."}
        </p>

        <div className="summary-stats">
          <div className="summary-stat summary-stat-xp">
            <span className="summary-stat-icon"><Sparkles size={19} aria-hidden="true" /></span>
            <strong>+{summary.xp}</strong>
            <span>XP ganados</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-icon"><Target size={19} aria-hidden="true" /></span>
            <strong>{Math.round(summary.accuracy * 100)}%</strong>
            <span>precisión</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-icon"><Flame size={19} aria-hidden="true" /></span>
            <strong>x{Math.max(1, summary.bestCombo)}</strong>
            <span>mejor combo</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-icon"><Clock size={19} aria-hidden="true" /></span>
            <strong>{minutes}′</strong>
            <span>de práctica</span>
          </div>
        </div>

        <div className="summary-info-row">
          <span><BookMarked size={16} aria-hidden="true" /> {wordsAdded} palabras añadidas a tu mazo</span>
          {summary.mistakesCount > 0 && (
            <a href="#/progreso">Ver mi bitácora de errores <ArrowRight size={15} aria-hidden="true" /></a>
          )}
        </div>

        <div className="summary-actions">
          {nextWeek ? (
            <a className="btn btn-primary btn-lg" href={`#/semana/${nextWeek.id}`} data-testid="summary-next">
              Ver la semana {nextWeek.id} <ArrowRight size={19} aria-hidden="true" />
            </a>
          ) : (
            <a className="btn btn-primary btn-lg" href="#/repaso">
              Repasar vocabulario <ArrowRight size={19} aria-hidden="true" />
            </a>
          )}
          <button type="button" className="btn btn-light" onClick={onRepeat}>
            <RotateCcw size={17} aria-hidden="true" /> Repetir lección
          </button>
          <a className="btn btn-ghost" href="#/inicio">Volver al inicio</a>
        </div>
        <p className="summary-footnote">
          <Volume2 size={14} aria-hidden="true" /> ¿Quieres alargar la sesión? Escucha la lección de nuevo en voz alta o cuéntale a alguien lo que has aprendido.
        </p>
      </div>
    </div>
  );
}
