export interface DayActivity {
  xp: number;
  lessons: number;
  exercises: number;
  correct: number;
  reviews: number;
}

export interface LessonResult {
  completedAt: number;
  attempts: number;
  bestAccuracy: number;
  lastAccuracy: number;
  lastXp: number;
}

export interface SrsCard {
  wordId: string;
  due: number;
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReviewed: number | null;
  addedAt: number;
}

export interface MistakeEntry {
  id: string;
  createdAt: number;
  weekId: number;
  exerciseId?: string;
  prompt: string;
  given: string;
  correct: string;
  explanation: string;
}

export type SelfAssessmentValue = "easy" | "doubt" | "help";

export interface AppState {
  version: 1;
  profile: {
    name: string;
    dailyGoal: number;
    startedAt: number;
    onboarded: boolean;
  };
  settings: {
    sound: boolean;
  };
  progress: {
    activity: Record<string, DayActivity>;
    completed: Record<string, LessonResult>;
    cards: Record<string, SrsCard>;
    evidence: Record<string, boolean>;
    mistakes: MistakeEntry[];
    selfAssessment: Record<string, SelfAssessmentValue>;
  };
}

export type LessonMistakeInput = Omit<MistakeEntry, "id" | "createdAt" | "weekId">;
