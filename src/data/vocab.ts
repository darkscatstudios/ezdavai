import raw from "./vocab.json";
import rawExpansion from "./vocab-a1-expansion.json";
import rawA2 from "./vocab-a2-expansion.json";

export interface VocabEntry {
  id: string;
  ru: string;
  es: string;
  topic: string;
  topicSlug: string;
}

export const MANUAL_VOCAB = raw as VocabEntry[];
export const EXPANSION_VOCAB = rawExpansion as VocabEntry[];
export const A2_VOCAB = rawA2 as VocabEntry[];
export const VOCAB: VocabEntry[] = [...MANUAL_VOCAB, ...EXPANSION_VOCAB, ...A2_VOCAB];

export const VOCAB_BY_RU: ReadonlyMap<string, VocabEntry> = new Map(
  VOCAB.map((entry) => [entry.ru, entry]),
);

export const TOPICS = Array.from(new Set(VOCAB.map((entry) => entry.topic)));

export function getVocab(ru: string): VocabEntry {
  const entry = VOCAB_BY_RU.get(ru);
  if (!entry) throw new Error(`Vocabulario no encontrado: «${ru}»`);
  return entry;
}

/** «делать / сделать» → dos palabras; los sustantivos compuestos cuentan como una ficha. */
export function vocabDisplay(entry: VocabEntry): { front: string; back: string } {
  return { front: entry.ru, back: entry.es };
}
