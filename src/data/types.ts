import { getVocab } from "./vocab";

export interface Example {
  ru: string;
  es: string;
}

export interface Note {
  title: string;
  body: string;
  examples?: Example[];
}

export interface ChoiceExercise {
  type: "choice";
  id: string;
  instruction: string;
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  speak?: string;
}

export interface ListenExercise {
  type: "listen";
  id: string;
  instruction: string;
  speak: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface OrderExercise {
  type: "order";
  id: string;
  instruction: string;
  prompt: string;
  answer: string[];
  bank: string[];
  explanation: string;
}

export interface MatchExercise {
  type: "match";
  id: string;
  instruction: string;
  pairs: { left: string; right: string }[];
  explanation: string;
}

export type Exercise = ChoiceExercise | ListenExercise | OrderExercise | MatchExercise;

export type RawExercise =
  | Omit<ChoiceExercise, "id">
  | Omit<ListenExercise, "id">
  | Omit<OrderExercise, "id">
  | Omit<MatchExercise, "id">;

export interface Week {
  id: number;
  phase: number;
  title: string;
  goal: string;
  notes: Note[];
  exercises: Exercise[];
  vocab: string[];
  evidence: string;
  resources: {
    anna?: string;
    pdf?: string;
    extra?: string;
  };
}

export interface WeekInput extends Omit<Week, "exercises"> {
  exercises: RawExercise[];
  matchWords: string[];
}

/**
 * Añade un ejercicio de emparejar generado a partir de palabras del manual
 * que ya pertenecen al vocabulario de la semana. Los pares salen del PDF:
 * no se inventan traducciones.
 */
export function defineWeek(input: WeekInput): Week {
  const prefix = `w${String(input.id).padStart(2, "0")}`;
  const exercises: Exercise[] = input.exercises.map((exercise, index) => ({
    ...exercise,
    id: `${prefix}-e${index + 1}`,
  }));

  for (const word of input.vocab) getVocab(word);

  const matchPairs = input.matchWords.map((word) => {
    const entry = getVocab(word);
    return { left: entry.ru, right: entry.es };
  });
  if (matchPairs.length < 3) {
    throw new Error(`La semana ${input.id} necesita al menos 3 palabras para emparejar.`);
  }
  exercises.push({
    type: "match",
    id: `${prefix}-match`,
    instruction: "Une cada palabra con su traducción",
    pairs: matchPairs,
    explanation: "Si falla alguna pareja, vuelve a leerlas en voz alta y prueba otra vez.",
  });

  return {
    id: input.id,
    phase: input.phase,
    title: input.title,
    goal: input.goal,
    notes: input.notes,
    exercises,
    vocab: input.vocab,
    evidence: input.evidence,
    resources: input.resources,
  };
}
