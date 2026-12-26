import { VOCAB_BY_RU, getVocab } from "./vocab";
import { WEEKS_01_08 } from "./weeks-01-08";
import { WEEKS_09_16 } from "./weeks-09-16";
import { WEEKS_17_24 } from "./weeks-17-24";
import { WEEKS_25_48 } from "./weeks-25-48";
import type { Exercise, Week } from "./types";

export const WEEKS: Week[] = [...WEEKS_01_08, ...WEEKS_09_16, ...WEEKS_17_24, ...WEEKS_25_48].sort(
  (a, b) => a.id - b.id,
);

export const WEEKS_BY_ID: ReadonlyMap<number, Week> = new Map(WEEKS.map((week) => [week.id, week]));
export const A1_WEEKS = 24;
export const TOTAL_WEEKS = WEEKS.length;

export function getWeek(id: number): Week {
  const week = WEEKS_BY_ID.get(id);
  if (!week) throw new Error(`Semana no encontrada: ${id}`);
  return week;
}

/** Palabras que recibe el mazo de repaso al terminar la incorporación. */
export const STARTER_WORDS = [
  "приве́т",
  "здра́вствуйте",
  "спаси́бо",
  "пожа́луйста",
  "да",
  "нет",
  "до свида́ния",
  "ма́ма",
  "па́па",
  "дом",
  "вода́",
  "хлеб",
];

for (const word of STARTER_WORDS) {
  if (!VOCAB_BY_RU.has(word)) throw new Error(`Palabra inicial sin vocabulario: ${word}`);
}

export function exerciseTypeLabel(exercise: Exercise): string {
  switch (exercise.type) {
    case "choice":
      return "Elige la opción correcta";
    case "listen":
      return "Escucha y elige";
    case "order":
      return "Construye la frase";
    case "match":
      return "Empareja";
  }
}

/** Las respuestas correctas de opción múltiple deben existir en las opciones. */
export function getCorrectOption(exercise: Extract<Exercise, { options: string[] }>): string {
  const option = exercise.options[exercise.correct];
  if (option === undefined) throw new Error(`Índice correcto inválido en ${exercise.id}`);
  return option;
}

export function vocabularyForWeek(week: Week) {
  return week.vocab.map((word) => getVocab(word));
}

export const COURSE_TOTALS = {
  weeks: WEEKS.length,
  exercises: WEEKS.reduce((total, week) => total + week.exercises.length, 0),
  vocab: VOCAB_BY_RU.size,
};

export type { Exercise, Week };
