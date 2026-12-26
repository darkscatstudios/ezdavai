import { describe, expect, it } from "vitest";
import { getWeek, STARTER_WORDS } from "../data/course";
import { DAY_MS } from "../lib/srs";
import {
  averageAccuracy,
  currentStreak,
  bestStreak,
  completedCount,
  lastSevenDays,
  levelForXp,
  nextWeekId,
  todayActivity,
  todayTasks,
  totalXp,
} from "../lib/stats";
import { createInitialState, hydrateState, lessonXp, reducer } from "./reducer";

const T0 = new Date(2026, 11, 25, 10, 0, 0, 0).getTime();
const T1 = T0 + DAY_MS;

function onboarded() {
  return reducer(createInitialState(T0), { type: "onboard", name: "  Francisco  ", dailyGoal: 50, now: T0 });
}

function completeWeek(state = onboarded(), weekId = 1, correct = 8, now = T0) {
  const week = getWeek(weekId);
  const total = week.exercises.length;
  return reducer(state, {
    type: "lesson/completed",
    weekId,
    total,
    correctFirstTry: Math.min(correct, total),
    mistakes: [],
    now,
  });
}

describe("estado y progreso", () => {
  it("el onboarding guarda nombre, meta y mazo inicial sin duplicar tarjetas", () => {
    const state = onboarded();
    expect(state.profile.onboarded).toBe(true);
    expect(state.profile.name).toBe("Francisco");
    expect(state.profile.dailyGoal).toBe(50);
    expect(Object.keys(state.progress.cards)).toHaveLength(STARTER_WORDS.length);
    const again = reducer(state, { type: "onboard", name: "Otra", dailyGoal: 20, now: T1 });
    expect(again).toBe(state);
  });

  it("completar una lección da XP, registra precisión y añade su vocabulario", () => {
    const state = completeWeek(onboarded(), 1, 6, T0);
    const week = getWeek(1);
    expect(week.exercises).toHaveLength(8);
    expect(totalXp(state)).toBe(lessonXp(6, 8));
    expect(totalXp(state)).toBe(75);
    expect(state.progress.completed["1"].bestAccuracy).toBe(0.75);
    expect(state.progress.completed["1"].attempts).toBe(1);
    expect(completedCount(state)).toBe(1);
    const cardIds = Object.keys(state.progress.cards);
    for (const word of week.vocab) expect(cardIds).toContain(word);
    expect(todayActivity(state, T0).lessons).toBe(1);
    expect(todayActivity(state, T0).exercises).toBe(8);
    expect(todayActivity(state, T0).correct).toBe(6);
  });

  it("una lección perfecta da el bonus y repetirla no duplica el conjunto de completadas", () => {
    const state = completeWeek(onboarded(), 1, 8, T0);
    expect(totalXp(state)).toBe(100); // 8×10 + 15 + 5
    const repeated = completeWeek(state, 1, 4, T1);
    expect(completedCount(repeated)).toBe(1);
    expect(Object.values(repeated.progress.completed["1"] && repeated.progress.completed)[0].attempts).toBe(2);
    expect(repeated.progress.completed["1"].bestAccuracy).toBe(1);
    expect(repeated.progress.completed["1"].lastAccuracy).toBe(0.5);
    expect(totalXp(repeated)).toBe(100 + 55);
  });

  it("guarda los fallos para la bitácora, con un máximo de 40", () => {
    const state = onboarded();
    const mistakes = Array.from({ length: 45 }, (_, index) => ({
      exerciseId: `e-${index}`,
      prompt: "¿Qué significa «хлеб»?",
      given: "Agua",
      correct: "Pan",
      explanation: "хлеб = pan",
    }));
    const next = reducer(state, {
      type: "lesson/completed",
      weekId: 1,
      total: getWeek(1).exercises.length,
      correctFirstTry: 0,
      mistakes,
      now: T0,
    });
    expect(next.progress.mistakes).toHaveLength(40);
    expect(next.progress.mistakes[0].weekId).toBe(1);
    expect(next.progress.mistakes[0].given).toBe("Agua");
    expect(new Set(next.progress.mistakes.map((item) => item.id)).size).toBe(40);
  });

  it("revisar una tarjeta actualiza SRS, XP y actividad diaria", () => {
    const state = onboarded();
    const wordId = STARTER_WORDS[0];
    const reviewed = reducer(state, { type: "review/grade", wordId, grade: 1, now: T0 });
    expect(reviewed.progress.cards[wordId].reps).toBe(1);
    expect(reviewed.progress.cards[wordId].intervalDays).toBe(1);
    expect(totalXp(reviewed)).toBe(5);
    expect(todayActivity(reviewed, T0).reviews).toBe(1);
    const again = reducer(reviewed, { type: "review/grade", wordId, grade: 0, now: T0 + 1000 });
    expect(again.progress.cards[wordId].lapses).toBe(1);
    expect(totalXp(again)).toBe(5);
    expect(todayActivity(again, T0).reviews).toBe(2);
    expect(reducer(state, { type: "review/grade", wordId: "no-existe", grade: 1, now: T0 })).toBe(state);
  });

  it("añade, quita y marca evidencia de forma idempotente", () => {
    const state = onboarded();
    const added = reducer(state, { type: "cards/add", wordId: "аэропо́рт", now: T0 });
    expect(added.progress.cards["аэропо́рт"]).toBeDefined();
    expect(reducer(added, { type: "cards/add", wordId: "аэропо́рт", now: T0 })).toBe(added);
    const removed = reducer(added, { type: "cards/remove", wordId: "аэропо́рт" });
    expect(removed.progress.cards["аэропо́рт"]).toBeUndefined();
    const marked = reducer(state, { type: "evidence/toggle", weekId: 1 });
    expect(marked.progress.evidence["1"]).toBe(true);
    expect(reducer(marked, { type: "evidence/toggle", weekId: 1 }).progress.evidence["1"]).toBe(false);
  });

  it("calcula rachas: conserva la de ayer y se corta con un hueco", () => {
    let state = onboarded();
    state = completeWeek(state, 1, 8, T0);
    state = completeWeek(state, 2, 8, T1);
    expect(currentStreak(state.progress.activity, T1 + 5_000)).toBe(2);
    expect(currentStreak(state.progress.activity, T1 + DAY_MS)).toBe(2); // aún no ha terminado el día siguiente
    expect(currentStreak(state.progress.activity, T1 + 2 * DAY_MS)).toBe(0);
    expect(bestStreak(state.progress.activity)).toBe(2);
    const later = completeWeek(state, 3, 8, T1 + 3 * DAY_MS);
    expect(currentStreak(later.progress.activity, T1 + 3 * DAY_MS)).toBe(1);
    expect(bestStreak(later.progress.activity)).toBe(2);
  });

  it("calcula XP total, nivel, precisión media y siguiente semana", () => {
    let state = onboarded();
    state = completeWeek(state, 1, 8, T0);
    state = completeWeek(state, 2, 4, T1);
    expect(totalXp(state)).toBe(100 + 55);
    expect(averageAccuracy(state)).toBeCloseTo((1 + 4 / getWeek(2).exercises.length) / 2);
    expect(nextWeekId(state)).toBe(3);
    expect(levelForXp(0).title).toBe("Primer paso");
    expect(levelForXp(150).title).toBe("Aprendiz");
    expect(levelForXp(99999).progress).toBe(1);
    expect(levelForXp(99999).nextMin).toBeNull();
    expect(completedCount(state)).toBe(2);
  });

  it("resume las tareas diarias y los últimos siete días", () => {
    const state = completeWeek(onboarded(), 1, 8, T0);
    const tasks = todayTasks(state, T0);
    expect(tasks.find((task) => task.id === "lesson")?.done).toBe(true);
    expect(tasks.find((task) => task.id === "goal")?.done).toBe(true);
    expect(tasks.find((task) => task.id === "review")?.done).toBe(false);
    const days = lastSevenDays(state, T0);
    expect(days).toHaveLength(7);
    expect(days[6].isToday).toBe(true);
    expect(days[6].xp).toBe(100);
    expect(days.slice(0, 6).every((day) => day.xp === 0)).toBe(true);
  });

  it("reset devuelve el estado inicial y conserva la fecha", () => {
    const state = completeWeek(onboarded(), 1, 8, T0);
    const reset = reducer(state, { type: "reset", now: T0 });
    expect(reset.profile.onboarded).toBe(false);
    expect(Object.keys(reset.progress.cards)).toHaveLength(0);
    expect(reset.profile.startedAt).toBe(T0);
  });
});

describe("hidratación defensiva", () => {
  it("acepta un estado válido", () => {
    const state = onboarded();
    expect(hydrateState(JSON.parse(JSON.stringify(state)), T1)).toEqual(state);
  });

  it("devuelve un estado inicial ante basura, versión desconocida o campos inválidos", () => {
    expect(hydrateState(null).version).toBe(1);
    expect(hydrateState("no es un objeto").profile.onboarded).toBe(false);
    expect(hydrateState({ version: 999, profile: { onboarded: true } }).profile.onboarded).toBe(false);
    const partial = hydrateState({ version: 1, profile: { name: 7, dailyGoal: -3 } }, T0);
    expect(partial.profile.name).toBe("");
    expect(partial.profile.dailyGoal).toBe(50);
    expect(partial.progress.activity).toEqual({});
  });
});
