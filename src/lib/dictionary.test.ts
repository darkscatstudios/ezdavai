import { describe, expect, it } from "vitest";
import { VOCAB } from "../data/vocab";
import {
  dictionaryHeadword,
  dictionaryInitial,
  dictionaryLetters,
  dictionaryNormalize,
  dictionaryTranslation,
  filterDictionary,
  sortDictionary,
} from "./dictionary";

describe("diccionario bidireccional", () => {
  it("ordena las 1300 entradas en las dos direcciones sin perder ninguna", () => {
    for (const direction of ["es-ru", "ru-es"] as const) {
      const sorted = sortDictionary(VOCAB, direction);
      expect(sorted).toHaveLength(VOCAB.length);
      expect(new Set(sorted.map((entry) => entry.id))).toEqual(new Set(VOCAB.map((entry) => entry.id)));
      expect(dictionaryNormalize(dictionaryHeadword(sorted[0], direction))[0]).not.toBe(
        dictionaryNormalize(dictionaryHeadword(sorted.at(-1)!, direction))[0],
      );
    }
    expect(sortDictionary(VOCAB, "es-ru")[0].es.startsWith("a")).toBe(true);
    expect(sortDictionary(VOCAB, "es-ru").at(-1)?.es.startsWith("z")).toBe(true);
    expect(sortDictionary(VOCAB, "ru-es")[0].ru.startsWith("а")).toBe(true);
    expect(sortDictionary(VOCAB, "ru-es").at(-1)?.ru.startsWith("я")).toBe(true);
  });

  it("invierte la entrada y conserva el ruso como texto pronunciable", () => {
    const entry = VOCAB.find((item) => item.id === "w0001")!;
    expect(dictionaryHeadword(entry, "es-ru")).toBe("hola (informal)");
    expect(dictionaryTranslation(entry, "es-ru")).toBe("приве́т");
    expect(dictionaryHeadword(entry, "ru-es")).toBe("приве́т");
    expect(dictionaryTranslation(entry, "ru-es")).toBe("hola (informal)");
    expect(dictionaryInitial(entry, "es-ru")).toBe("h");
    expect(dictionaryInitial(entry, "ru-es")).toBe("п");
  });

  it("encuentra por ruso y por español aunque se escriba sin tildes", () => {
    expect(filterDictionary(VOCAB, "es-ru", "agua", "all").some((entry) => entry.id === "w0088")).toBe(true);
    expect(filterDictionary(VOCAB, "es-ru", "вода", "all").some((entry) => entry.id === "w0088")).toBe(true);
    expect(filterDictionary(VOCAB, "es-ru", "привет", "all").some((entry) => entry.id === "w0001")).toBe(true);
    expect(filterDictionary(VOCAB, "es-ru", "manana", "all").length).toBeGreaterThan(0);
    expect(filterDictionary(VOCAB, "es-ru", "zzzz-no-existe", "all")).toEqual([]);
  });

  it("ofrece todas las letras iniciales de cada alfabeto y filtra por letra", () => {
    const spanishLetters = dictionaryLetters(VOCAB, "es-ru");
    const russianLetters = dictionaryLetters(VOCAB, "ru-es");
    expect(spanishLetters).toContain("a");
    expect(spanishLetters).toContain("z");
    expect(russianLetters).toContain("а");
    expect(russianLetters).toContain("я");
    expect(spanishLetters).not.toContain("#");
    const onlyA = filterDictionary(VOCAB, "ru-es", "", "а");
    expect(onlyA.length).toBeGreaterThan(0);
    expect(onlyA.every((entry) => dictionaryInitial(entry, "ru-es") === "а")).toBe(true);
  });
});
