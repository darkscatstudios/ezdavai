import { seededShuffle } from "../lib/exercise";
import { defineWeek, type RawExercise, type Week, type WeekInput } from "./types";
import { getVocab } from "./vocab";

function withOptions(correct: string, wrong: string[], seed: string): { options: string[]; correct: number } {
  const options = seededShuffle([correct, ...wrong], seed);
  return { options, correct: options.indexOf(correct) };
}

/**
 * Las semanas A2 añaden tres retos léxicos generados con las palabras de la
 * propia semana. Las opciones erróneas salen del mismo bloque, nunca de una
 * traducción inventada.
 */
export function defineA2Week(input: WeekInput): Week {
  const entries = input.vocab.map((word) => getVocab(word));
  if (entries.length < 7) throw new Error(`La semana A2 ${input.id} necesita al menos 7 palabras.`);
  const [listenWord, meaningWord, spanishWord] = entries;
  const translationPool = entries.slice(3).map((entry) => entry.es);
  const russianPool = entries.slice(3).map((entry) => entry.ru);

  const listenOptions = withOptions(
    listenWord.es,
    translationPool.filter((es) => es !== listenWord.es).slice(0, 3),
    `a2-${input.id}:listen`,
  );
  const meaningOptions = withOptions(
    meaningWord.es,
    translationPool.filter((es) => es !== meaningWord.es).slice(0, 3),
    `a2-${input.id}:meaning`,
  );
  const russianOptions = withOptions(
    spanishWord.ru,
    russianPool.filter((ru) => ru !== spanishWord.ru).slice(0, 3),
    `a2-${input.id}:russian`,
  );

  const vocabularyExercises: RawExercise[] = [
    {
      type: "listen",
      instruction: "Escucha y elige la traducción",
      speak: listenWord.ru,
      ...listenOptions,
      explanation: `«${listenWord.ru}» significa «${listenWord.es}». Vuelve a escucharlo y repítelo.`,
    },
    {
      type: "choice",
      instruction: "¿Qué significa?",
      prompt: `¿Qué significa «${meaningWord.ru}»?`,
      speak: meaningWord.ru,
      ...meaningOptions,
      explanation: `«${meaningWord.ru}» significa «${meaningWord.es}».`,
    },
    {
      type: "choice",
      instruction: "¿Cómo se dice?",
      prompt: `¿Cómo se dice «${spanishWord.es}»?`,
      ...russianOptions,
      explanation: `«${spanishWord.es}» se dice «${spanishWord.ru}».`,
    },
  ];

  const vocabularyNote = {
    title: "Palabras de la semana",
    body: "No las memorices aisladas: escucha cada una, repítela y úsala en una frase. Las dos primeras también tienen audio.",
    examples: entries.slice(0, 4).map((entry) => ({ ru: entry.ru, es: entry.es })),
  };

  return defineWeek({
    ...input,
    notes: [...input.notes, vocabularyNote],
    exercises: [...vocabularyExercises, ...input.exercises],
  });
}
