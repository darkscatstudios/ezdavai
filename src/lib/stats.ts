import { A1_WEEKS, WEEKS } from "../data/course";
import type { AppState, DayActivity } from "../state/types";
import { addDays, dayKey, previousDayKey, weekdayLetter } from "./date";

export const EMPTY_DAY: DayActivity = { xp: 0, lessons: 0, exercises: 0, correct: 0, reviews: 0 };

export const LEVELS = [
  { min: 0, title: "Primer paso" },
  { min: 120, title: "Aprendiz" },
  { min: 350, title: "Viajero de palabras" },
  { min: 700, title: "Constructor de frases" },
  { min: 1200, title: "Explorador de casos" },
  { min: 2000, title: "Voz rusa" },
  { min: 3200, title: "Cuentista" },
] as const;

export function activityForDay(state: AppState, key: string): DayActivity {
  return state.progress.activity[key] ?? EMPTY_DAY;
}

export function todayActivity(state: AppState, now: number): DayActivity {
  return activityForDay(state, dayKey(now));
}

export function totalXp(state: AppState): number {
  return Object.values(state.progress.activity).reduce((sum, day) => sum + day.xp, 0);
}

export function totalReviews(state: AppState): number {
  return Object.values(state.progress.activity).reduce((sum, day) => sum + day.reviews, 0);
}

/** Racha vigente: si hoy aún no hubo actividad, se conserva la de ayer. */
export function currentStreak(activity: Record<string, DayActivity>, now: number): number {
  let cursor = dayKey(now);
  if ((activity[cursor]?.xp ?? 0) <= 0) cursor = previousDayKey(cursor);
  let count = 0;
  while ((activity[cursor]?.xp ?? 0) > 0) {
    count += 1;
    cursor = previousDayKey(cursor);
  }
  return count;
}

export function bestStreak(activity: Record<string, DayActivity>): number {
  const days = Object.keys(activity)
    .filter((key) => (activity[key]?.xp ?? 0) > 0)
    .sort();
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of days) {
    if (previous !== null && addDays(previous, 1) === day) run += 1;
    else run = 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

export function completedCount(state: AppState): number {
  return Object.keys(state.progress.completed).length;
}

export function averageAccuracy(state: AppState): number | null {
  const results = Object.values(state.progress.completed);
  if (results.length === 0) return null;
  return results.reduce((sum, result) => sum + result.bestAccuracy, 0) / results.length;
}

export function nextWeekId(state: AppState): number | null {
  for (const week of WEEKS) {
    if (!state.progress.completed[String(week.id)]) return week.id;
  }
  return null;
}

export interface LevelInfo {
  index: number;
  title: string;
  min: number;
  nextMin: number | null;
  nextTitle: string | null;
  /** 0–1 dentro del nivel actual. */
  progress: number;
}

export function levelForXp(xp: number): LevelInfo {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].min) index = i;
  }
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? Math.min(1, (xp - current.min) / (next.min - current.min)) : 1;
  return {
    index,
    title: current.title,
    min: current.min,
    nextMin: next?.min ?? null,
    nextTitle: next?.title ?? null,
    progress,
  };
}

export interface DayBar {
  key: string;
  letter: string;
  xp: number;
  isToday: boolean;
}

export function lastSevenDays(state: AppState, now: number): DayBar[] {
  const today = dayKey(now);
  const days: DayBar[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const key = addDays(today, -offset);
    days.push({
      key,
      letter: weekdayLetter(key),
      xp: activityForDay(state, key).xp,
      isToday: offset === 0,
    });
  }
  return days;
}

export interface TodayTask {
  id: "lesson" | "review" | "goal";
  title: string;
  done: boolean;
  doneText: string;
  detail: string;
}

export function todayTasks(state: AppState, now: number): TodayTask[] {
  const today = todayActivity(state, now);
  const goal = state.profile.dailyGoal;
  return [
    {
      id: "lesson",
      title: "Lección de la semana",
      done: today.lessons > 0,
      doneText: "1 lección",
      detail: today.lessons > 0 ? "Hecha" : "Empieza por donde lo dejaste",
    },
    {
      id: "review",
      title: "Repaso de tarjetas",
      done: today.reviews >= 5,
      doneText: "5 tarjetas",
      detail: today.reviews >= 5 ? "Hechas" : "Activa tu memoria",
    },
    {
      id: "goal",
      title: `Meta diaria: ${goal} XP`,
      done: today.xp >= goal,
      doneText: `${goal} XP`,
      detail: `${today.xp} XP hoy`,
    },
  ];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: string;
}

export function achievements(state: AppState, now: number): Achievement[] {
  const completed = completedCount(state);
  const xp = totalXp(state);
  const reviews = totalReviews(state);
  const streak = Math.max(currentStreak(state.progress.activity, now), bestStreak(state.progress.activity));
  const cards = Object.keys(state.progress.cards).length;
  const evidence = Object.values(state.progress.evidence).filter(Boolean).length;
  const bestAccuracy = Math.max(
    0,
    ...Object.values(state.progress.completed).map((result) => result.bestAccuracy),
  );
  return [
    {
      id: "first-lesson",
      title: "Primer paso",
      description: "Completa tu primera lección semanal.",
      unlocked: completed >= 1,
      progress: `${Math.min(completed, 1)}/1`,
    },
    {
      id: "alphabet",
      title: "Cyrillic unlocked",
      description: "Termina la semana 1: el alfabeto.",
      unlocked: Boolean(state.progress.completed["1"]),
      progress: state.progress.completed["1"] ? "1/1" : "0/1",
    },
    {
      id: "streak-3",
      title: "Racha de 3",
      description: "Estudia tres días seguidos.",
      unlocked: streak >= 3,
      progress: `${Math.min(streak, 3)}/3`,
    },
    {
      id: "streak-7",
      title: "Racha de 7",
      description: "Una semana entera sin fallar.",
      unlocked: streak >= 7,
      progress: `${Math.min(streak, 7)}/7`,
    },
    {
      id: "memory",
      title: "Memoria en marcha",
      description: "Repasa 10 tarjetas en total.",
      unlocked: reviews >= 10,
      progress: `${Math.min(reviews, 10)}/10`,
    },
    {
      id: "sharp-eye",
      title: "Buen ojo",
      description: "Termina una lección con 90% de acierto o más.",
      unlocked: bestAccuracy >= 0.9,
      progress: completed > 0 ? `${Math.round(bestAccuracy * 100)}%` : "—",
    },
    {
      id: "evidence",
      title: "Hecho real",
      description: "Marca tu primera evidencia semanal.",
      unlocked: evidence >= 1,
      progress: `${Math.min(evidence, 1)}/1`,
    },
    {
      id: "collector",
      title: "Colección",
      description: "Ten 25 palabras en tu mazo de repaso.",
      unlocked: cards >= 25,
      progress: `${Math.min(cards, 25)}/25`,
    },
    {
      id: "xp-500",
      title: "500 XP",
      description: "Acumula quinientos puntos de experiencia.",
      unlocked: xp >= 500,
      progress: `${Math.min(xp, 500)}/500`,
    },
    {
      id: "a1",
      title: "Primer A1",
      description: "Completa las 24 semanas del tramo A1.",
      unlocked: completed >= A1_WEEKS,
      progress: `${Math.min(completed, A1_WEEKS)}/${A1_WEEKS}`,
    },
    {
      id: "a2",
      title: "A2 en marcha",
      description: "Completa las 24 semanas del tramo A2.",
      unlocked: completed >= WEEKS.length,
      progress: `${completed}/${WEEKS.length}`,
    },
  ];
}
