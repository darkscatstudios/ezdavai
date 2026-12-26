import { STARTER_WORDS, getWeek } from "../data/course";
import { dayKey } from "../lib/date";
import { gradeCard, makeCard, type ReviewGrade } from "../lib/srs";
import type {
  AppState,
  DayActivity,
  LessonMistakeInput,
  MistakeEntry,
  SelfAssessmentValue,
} from "./types";

export function createInitialState(now: number = Date.now()): AppState {
  return {
    version: 1,
    profile: { name: "", dailyGoal: 50, startedAt: now, onboarded: false },
    settings: { sound: true },
    progress: {
      activity: {},
      completed: {},
      cards: {},
      evidence: {},
      mistakes: [],
      selfAssessment: {},
    },
  };
}

export type AppAction =
  | { type: "onboard"; name: string; dailyGoal: number; now: number }
  | { type: "profile/update"; name: string; dailyGoal: number }
  | {
      type: "lesson/completed";
      weekId: number;
      total: number;
      correctFirstTry: number;
      mistakes: Array<LessonMistakeInput & { exerciseId?: string }>;
      now: number;
    }
  | { type: "review/grade"; wordId: string; grade: ReviewGrade; now: number }
  | { type: "cards/add"; wordId: string; now: number }
  | { type: "cards/remove"; wordId: string }
  | { type: "evidence/toggle"; weekId: number }
  | { type: "self-assessment/set"; itemId: string; value: SelfAssessmentValue | null }
  | { type: "settings/sound"; value: boolean }
  | { type: "reset"; now: number };

/** XP de una lección: 10 por acierto a la primera, 15 por terminarla y 5 extra si es perfecta. */
export function lessonXp(correctFirstTry: number, total: number): number {
  return correctFirstTry * 10 + 15 + (total > 0 && correctFirstTry === total ? 5 : 0);
}

const DEFAULT_DAY: DayActivity = { xp: 0, lessons: 0, exercises: 0, correct: 0, reviews: 0 };

function addActivity(
  state: AppState,
  now: number,
  patch: Partial<DayActivity>,
): Record<string, DayActivity> {
  const key = dayKey(now);
  const previous = state.progress.activity[key] ?? DEFAULT_DAY;
  const next: DayActivity = {
    xp: previous.xp + (patch.xp ?? 0),
    lessons: previous.lessons + (patch.lessons ?? 0),
    exercises: previous.exercises + (patch.exercises ?? 0),
    correct: previous.correct + (patch.correct ?? 0),
    reviews: previous.reviews + (patch.reviews ?? 0),
  };
  return { ...state.progress.activity, [key]: next };
}

/**
 * Reduce puro. Todo el estado persistente se modifica aquí y en ningún otro sitio.
 */
export function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "onboard": {
      if (state.profile.onboarded) return state;
      const cards = { ...state.progress.cards };
      for (const wordId of STARTER_WORDS) {
        if (!cards[wordId]) cards[wordId] = makeCard(wordId, action.now);
      }
      return {
        ...state,
        profile: {
          name: action.name.trim().slice(0, 40),
          dailyGoal: action.dailyGoal,
          startedAt: action.now,
          onboarded: true,
        },
        progress: { ...state.progress, cards },
      };
    }

    case "profile/update": {
      return {
        ...state,
        profile: {
          ...state.profile,
          name: action.name.trim().slice(0, 40),
          dailyGoal: action.dailyGoal,
        },
      };
    }

    case "lesson/completed": {
      if (!state.progress.completed[String(action.weekId)]) {
        // getWeek lanza un error si la semana no existe; no se guarda basura.
        getWeek(action.weekId);
      }
      const total = Math.max(0, action.total);
      const correct = Math.max(0, Math.min(total, action.correctFirstTry));
      const accuracy = total > 0 ? correct / total : 0;
      const xp = lessonXp(correct, total);
      const key = String(action.weekId);
      const previous = state.progress.completed[key];
      const week = getWeek(action.weekId);
      const cards = { ...state.progress.cards };
      for (const wordId of week.vocab) {
        if (!cards[wordId]) cards[wordId] = makeCard(wordId, action.now);
      }
      const newMistakes: MistakeEntry[] = action.mistakes.map((mistake, index) => ({
        id: `${action.weekId}-${action.now}-${index}-${mistake.exerciseId ?? "x"}`,
        createdAt: action.now,
        weekId: action.weekId,
        exerciseId: mistake.exerciseId,
        prompt: mistake.prompt,
        given: mistake.given,
        correct: mistake.correct,
        explanation: mistake.explanation,
      }));
      return {
        ...state,
        progress: {
          ...state.progress,
          activity: addActivity(state, action.now, {
            xp,
            lessons: 1,
            exercises: total,
            correct,
          }),
          cards,
          completed: {
            ...state.progress.completed,
            [key]: {
              completedAt: action.now,
              attempts: (previous?.attempts ?? 0) + 1,
              bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
              lastAccuracy: accuracy,
              lastXp: xp,
            },
          },
          mistakes: [...newMistakes, ...state.progress.mistakes].slice(0, 40),
        },
      };
    }

    case "review/grade": {
      const card = state.progress.cards[action.wordId];
      if (!card) return state;
      const graded = gradeCard(card, action.grade, action.now);
      return {
        ...state,
        progress: {
          ...state.progress,
          cards: { ...state.progress.cards, [action.wordId]: graded },
          activity: addActivity(state, action.now, {
            xp: action.grade > 0 ? 5 : 0,
            reviews: 1,
          }),
        },
      };
    }

    case "cards/add": {
      if (state.progress.cards[action.wordId]) return state;
      return {
        ...state,
        progress: {
          ...state.progress,
          cards: {
            ...state.progress.cards,
            [action.wordId]: makeCard(action.wordId, action.now),
          },
        },
      };
    }

    case "cards/remove": {
      if (!state.progress.cards[action.wordId]) return state;
      const cards = { ...state.progress.cards };
      delete cards[action.wordId];
      return { ...state, progress: { ...state.progress, cards } };
    }

    case "evidence/toggle": {
      const key = String(action.weekId);
      return {
        ...state,
        progress: {
          ...state.progress,
          evidence: { ...state.progress.evidence, [key]: !state.progress.evidence[key] },
        },
      };
    }

    case "self-assessment/set": {
      const next = { ...state.progress.selfAssessment };
      if (action.value === null) delete next[action.itemId];
      else next[action.itemId] = action.value;
      return { ...state, progress: { ...state.progress, selfAssessment: next } };
    }

    case "settings/sound": {
      return { ...state, settings: { ...state.settings, sound: action.value } };
    }

    case "reset": {
      return createInitialState(action.now);
    }

    default: {
      return state;
    }
  }
}

/** Hidrata sin confiar en el localStorage: ante cualquier forma rara, devuelve un estado válido. */
export function hydrateState(raw: unknown, now: number = Date.now()): AppState {
  const base = createInitialState(now);
  if (!raw || typeof raw !== "object") return base;
  const source = raw as Partial<AppState>;
  if (source.version !== 1) return base;

  const profile = source.profile ?? base.profile;
  const settings = source.settings ?? base.settings;
  const progress = source.progress ?? base.progress;

  const dailyGoal = Number.isFinite(profile.dailyGoal) && profile.dailyGoal > 0 ? profile.dailyGoal : base.profile.dailyGoal;

  return {
    version: 1,
    profile: {
      name: typeof profile.name === "string" ? profile.name.slice(0, 40) : "",
      dailyGoal,
      startedAt: Number.isFinite(profile.startedAt) ? profile.startedAt : now,
      onboarded: profile.onboarded === true,
    },
    settings: { sound: settings.sound !== false },
    progress: {
      activity: progress.activity && typeof progress.activity === "object" ? progress.activity : {},
      completed: progress.completed && typeof progress.completed === "object" ? progress.completed : {},
      cards: progress.cards && typeof progress.cards === "object" ? progress.cards : {},
      evidence: progress.evidence && typeof progress.evidence === "object" ? progress.evidence : {},
      mistakes: Array.isArray(progress.mistakes) ? progress.mistakes.slice(0, 40) : [],
      selfAssessment:
        progress.selfAssessment && typeof progress.selfAssessment === "object" ? progress.selfAssessment : {},
    },
  };
}
