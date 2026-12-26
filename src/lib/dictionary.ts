import type { VocabEntry } from "../data/vocab";

export type DictionaryDirection = "es-ru" | "ru-es";

export const DICTIONARY_DIRECTIONS: ReadonlyArray<{
  id: DictionaryDirection;
  label: string;
  from: string;
  to: string;
}> = [
  { id: "es-ru", label: "Español → Ruso", from: "español", to: "ruso" },
  { id: "ru-es", label: "Русский → Español", from: "ruso", to: "español" },
];

export function dictionaryHeadword(entry: VocabEntry, direction: DictionaryDirection): string {
  return direction === "es-ru" ? entry.es : entry.ru;
}

export function dictionaryTranslation(entry: VocabEntry, direction: DictionaryDirection): string {
  return direction === "es-ru" ? entry.ru : entry.es;
}

/** Normaliza para buscar sin distinguir mayúsculas, tildes, ё ni espacios repetidos. */
export function dictionaryNormalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ё/g, "е")
    .replace(/\s+/g, " ")
    .trim();
}

function sortKey(text: string): string {
  return dictionaryNormalize(text).replace(/[^a-zа-я0-9]+/g, " ").trim();
}

export function dictionaryInitial(entry: VocabEntry, direction: DictionaryDirection): string {
  const first = sortKey(dictionaryHeadword(entry, direction))[0] ?? "#";
  return first === " " ? "#" : first;
}

export function sortDictionary(entries: VocabEntry[], direction: DictionaryDirection): VocabEntry[] {
  const language = direction === "es-ru" ? "es" : "ru";
  return [...entries].sort((a, b) => {
    const primary = sortKey(dictionaryHeadword(a, direction)).localeCompare(
      sortKey(dictionaryHeadword(b, direction)),
      language,
    );
    if (primary !== 0) return primary;
    const secondary = direction === "es-ru" ? a.ru.localeCompare(b.ru, "ru") : a.es.localeCompare(b.es, "es", { sensitivity: "base" });
    return secondary || a.id.localeCompare(b.id);
  });
}

export function dictionaryLetters(entries: VocabEntry[], direction: DictionaryDirection): string[] {
  const language = direction === "es-ru" ? "es" : "ru";
  return Array.from(new Set(entries.map((entry) => dictionaryInitial(entry, direction)))).sort((a, b) => a.localeCompare(b, language));
}

export function filterDictionary(
  entries: VocabEntry[],
  direction: DictionaryDirection,
  query: string,
  letter: string,
): VocabEntry[] {
  const needle = dictionaryNormalize(query);
  return entries.filter((entry) => {
    if (letter !== "all" && dictionaryInitial(entry, direction) !== letter) return false;
    if (!needle) return true;
    return [entry.ru, entry.es, entry.topic].some((text) => dictionaryNormalize(text).includes(needle));
  });
}
