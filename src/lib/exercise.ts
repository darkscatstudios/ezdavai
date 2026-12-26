import type { Exercise, MatchExercise, OrderExercise } from "../data/types";

/** Hash FNV-1a de 32 bits para semillas estables y reproducibles. */
export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Barajado Fisher–Yates con generador congruencial lineal sembrado. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  let state = hashSeed(seed) || 1;
  for (let i = result.length - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Prepara una sesión: baraja opciones y banco de palabras para que la respuesta
 * correcta no sea siempre la primera. Conserva el texto de la respuesta correcta.
 */
export function prepareExercises(exercises: readonly Exercise[], sessionSeed: string): Exercise[] {
  return exercises.map((exercise) => {
    if (exercise.type === "choice" || exercise.type === "listen") {
      const correctText = exercise.options[exercise.correct];
      const options = seededShuffle(exercise.options, `${sessionSeed}:${exercise.id}:options`);
      return { ...exercise, options, correct: options.indexOf(correctText) };
    }
    if (exercise.type === "order") {
      return { ...exercise, bank: seededShuffle(exercise.bank, `${sessionSeed}:${exercise.id}:bank`) };
    }
    return exercise;
  });
}

export function shuffledMatchColumns(exercise: MatchExercise, seed: string) {
  return {
    left: seededShuffle(
      exercise.pairs.map((pair) => pair.left),
      `${seed}:${exercise.id}:left`,
    ),
    right: seededShuffle(
      exercise.pairs.map((pair) => pair.right),
      `${seed}:${exercise.id}:right`,
    ),
  };
}

export function correctAnswerText(exercise: Exercise): string {
  switch (exercise.type) {
    case "choice":
    case "listen":
      return exercise.options[exercise.correct];
    case "order":
      return exercise.answer.join(" ");
    case "match":
      return exercise.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(" · ");
  }
}

export function answerPrompt(exercise: Exercise): string {
  switch (exercise.type) {
    case "choice":
      return exercise.prompt;
    case "listen":
      return `Escucha y elige la traducción (${exercise.speak})`;
    case "order":
      return `Construye: «${exercise.prompt}»`;
    case "match":
      return "Empareja cada palabra con su traducción";
  }
}

/** Comprueba una respuesta de «ordenar». */
export function isOrderCorrect(exercise: OrderExercise, chosen: readonly string[]): boolean {
  return chosen.length === exercise.answer.length && chosen.every((token, index) => token === exercise.answer[index]);
}

/** Para depurar y para las pruebas: opciones ordenadas con la correcta localizable. */
export function expectedChoiceText(exercise: Extract<Exercise, { options: string[] }>): string {
  return exercise.options[exercise.correct];
}
