import { describe, expect, it } from "vitest";
import { A1_WEEKS, TOTAL_WEEKS, WEEKS, STARTER_WORDS } from "./course";
import { A2_VOCAB, EXPANSION_VOCAB, MANUAL_VOCAB, VOCAB, VOCAB_BY_RU, getVocab } from "./vocab";

const CYR = /[А-Яа-яЁё]/;
const LATIN = /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/;
const VOWELS = /[аеёиоуыэюяАЕЁИОУЫЭЮЯ]/;
const ACUTE = "\u0301";

function collectStrings(): string[] {
  const out: string[] = [];
  for (const week of WEEKS) {
    out.push(week.title, week.goal, week.evidence);
    for (const note of week.notes) {
      out.push(note.title, note.body);
      for (const ex of note.examples ?? []) out.push(ex.ru, ex.es);
    }
    for (const exercise of week.exercises) {
      out.push(exercise.instruction, exercise.explanation);
      if ("prompt" in exercise) out.push(exercise.prompt);
      if ("speak" in exercise && exercise.speak) out.push(exercise.speak);
      if ("options" in exercise) out.push(...exercise.options);
      if (exercise.type === "order") out.push(...exercise.answer, ...exercise.bank);
      if (exercise.type === "match") {
        for (const pair of exercise.pairs) out.push(pair.left, pair.right);
      }
    }
  }
  return out;
}

/** Campos que el alumno lee como contenido ruso practicado (no prosa explicativa). */
function collectRussianContent(): string[] {
  const out: string[] = [];
  for (const week of WEEKS) {
    for (const note of week.notes) {
      for (const ex of note.examples ?? []) out.push(ex.ru);
    }
    for (const exercise of week.exercises) {
      if (exercise.type === "choice") out.push(exercise.prompt, ...exercise.options);
      if (exercise.type === "listen") out.push(exercise.speak, ...exercise.options);
      if (exercise.type === "order") out.push(...exercise.answer, ...exercise.bank);
      if (exercise.type === "match") {
        for (const pair of exercise.pairs) out.push(pair.left, pair.right);
      }
    }
  }
  return out;
}

describe("vocabulario: manual, ampliación A1 y A2", () => {
  it("contiene 568 entradas con id único y ruso no vacío", () => {
    expect(MANUAL_VOCAB).toHaveLength(568);
    expect(new Set(MANUAL_VOCAB.map((entry) => entry.id)).size).toBe(568);
    expect(new Set(MANUAL_VOCAB.map((entry) => entry.ru)).size).toBe(568);
    for (const entry of MANUAL_VOCAB) {
      expect(entry.ru.trim()).toBe(entry.ru);
      expect(entry.ru.length).toBeGreaterThan(0);
      expect(entry.es.length).toBeGreaterThan(0);
      expect(entry.topic.length).toBeGreaterThan(0);
      expect(CYR.test(entry.ru)).toBe(true);
    }
  });

  it("añade 212 fichas A1 en los 15 temas y deja 780 entradas A1", () => {
    expect(EXPANSION_VOCAB).toHaveLength(212);
    expect(MANUAL_VOCAB.length + EXPANSION_VOCAB.length).toBe(780);
    expect(EXPANSION_VOCAB[0].id).toBe("w0569");
    expect(EXPANSION_VOCAB.at(-1)?.id).toBe("w0780");

    const manualTopics = new Map(MANUAL_VOCAB.map((entry) => [entry.topic, entry.topicSlug]));
    for (const entry of EXPANSION_VOCAB) {
      expect(entry.ru.trim()).toBe(entry.ru);
      expect(entry.es.length).toBeGreaterThan(0);
      expect(CYR.test(entry.ru)).toBe(true);
      expect(manualTopics.get(entry.topic)).toBe(entry.topicSlug);
      expect(VOCAB_BY_RU.get(entry.ru)).toBe(entry);
    }
  });

  it("añade 520 fichas A2, suma 1300 entradas únicas y 20 temas", () => {
    expect(A2_VOCAB).toHaveLength(520);
    expect(VOCAB).toHaveLength(1300);
    expect(new Set(VOCAB.map((entry) => entry.id)).size).toBe(1300);
    expect(new Set(VOCAB.map((entry) => entry.ru)).size).toBe(1300);
    expect(new Set(VOCAB.map((entry) => entry.topic)).size).toBe(20);
    expect(A2_VOCAB[0].id).toBe("w0781");
    expect(A2_VOCAB.at(-1)?.id).toBe("w1300");
    const topics = new Map(VOCAB.map((entry) => [entry.topic, entry.topicSlug]));
    for (const entry of A2_VOCAB) {
      expect(entry.ru.trim()).toBe(entry.ru);
      expect(entry.es.length).toBeGreaterThan(0);
      expect(CYR.test(entry.ru)).toBe(true);
      expect(topics.get(entry.topic)).toBe(entry.topicSlug);
      expect(VOCAB_BY_RU.get(entry.ru)).toBe(entry);
    }
  });

  it("no deja acentos separados ni palabras pegadas por la normalización", () => {
    for (const entry of VOCAB) {
      expect(entry.ru).not.toMatch(/\s\u0301|\s{2,}|^\s|\s$/);
      expect(entry.ru).not.toMatch(/[A-Za-z]/);
    }
    expect(VOCAB_BY_RU.get("потому́ что")?.es).toBe("porque");
    expect(VOCAB_BY_RU.get("идти́ / пойти́")?.es).toContain("ir a pie");
  });

  it("marca el acento en toda palabra rusa con más de una vocal", () => {
    for (const entry of VOCAB) {
      for (const part of entry.ru.split("/")) {
        const word = part.trim();
        const vowels = word.match(new RegExp(VOWELS.source, "g")) ?? [];
        if (vowels.length >= 2) {
          expect(word.includes(ACUTE) || word.includes("ё"), `Sin acento: ${entry.id} ${entry.ru}`).toBe(true);
        }
      }
    }
  });

  it("solo coloca el acento combinado detrás de una vocal", () => {
    for (const entry of VOCAB) {
      for (let i = 0; i < entry.ru.length; i += 1) {
        if (entry.ru[i] === ACUTE) {
          expect(VOWELS.test(entry.ru[i - 1] ?? ""), `Acento raro en ${entry.id} ${entry.ru}`).toBe(true);
        }
      }
    }
  });
});

describe("curso de 48 semanas: A1 y A2", () => {
  it("tiene 48 semanas en orden, 6 fases por nivel y contenido completo", () => {
    expect(TOTAL_WEEKS).toBe(48);
    expect(A1_WEEKS).toBe(24);
    expect(WEEKS.map((week) => week.id)).toEqual(Array.from({ length: 48 }, (_, i) => i + 1));
    expect(WEEKS.slice(0, A1_WEEKS).every((week) => week.phase <= 6)).toBe(true);
    expect(WEEKS.slice(A1_WEEKS).every((week) => week.phase >= 7 && week.phase <= 12)).toBe(true);
    for (const week of WEEKS) {
      expect(week.phase).toBeGreaterThanOrEqual(1);
      expect(week.phase).toBeLessThanOrEqual(12);
      expect(week.title.length).toBeGreaterThan(4);
      expect(week.goal.length).toBeGreaterThan(15);
      expect(week.notes.length).toBeGreaterThanOrEqual(3);
      expect(week.exercises.length).toBeGreaterThanOrEqual(7);
      expect(week.evidence.length).toBeGreaterThan(15);
      for (const note of week.notes) {
        expect(note.title.length).toBeGreaterThan(3);
        expect(note.body.length).toBeGreaterThan(20);
      }
      expect(new Set(week.vocab).size).toBe(week.vocab.length);
    }
  });

  it("todas las palabras del curso y del mazo inicial existen en el manual", () => {
    for (const week of WEEKS) {
      for (const word of week.vocab) expect(() => getVocab(word)).not.toThrow();
    }
    for (const word of STARTER_WORDS) expect(VOCAB_BY_RU.has(word)).toBe(true);
    expect(new Set(STARTER_WORDS).size).toBe(STARTER_WORDS.length);
  });

  it("los ejercicios tienen ids únicos y respuestas válidas", () => {
    const ids = new Set<string>();
    for (const week of WEEKS) {
      for (const exercise of week.exercises) {
        expect(ids.has(exercise.id), `Id repetido: ${exercise.id}`).toBe(false);
        ids.add(exercise.id);
        expect(exercise.instruction.length).toBeGreaterThan(2);
        expect(exercise.explanation.length).toBeGreaterThan(10);
        if (exercise.type === "choice" || exercise.type === "listen") {
          expect(exercise.options.length).toBeGreaterThanOrEqual(3);
          expect(new Set(exercise.options).size).toBe(exercise.options.length);
          expect(exercise.correct).toBeGreaterThanOrEqual(0);
          expect(exercise.correct).toBeLessThan(exercise.options.length);
          for (const option of exercise.options) expect(option.trim().length).toBeGreaterThan(0);
        }
        if (exercise.type === "listen") {
          expect(exercise.speak.length).toBeGreaterThan(0);
        }
        if (exercise.type === "order") {
          expect(exercise.answer.length).toBeGreaterThanOrEqual(2);
          expect([...exercise.bank].sort()).toEqual([...exercise.answer].sort());
          expect(exercise.answer.join(" ")).not.toBe("");
        }
        if (exercise.type === "match") {
          expect(exercise.pairs.length).toBeGreaterThanOrEqual(3);
          expect(new Set(exercise.pairs.map((pair) => pair.left)).size).toBe(exercise.pairs.length);
          expect(new Set(exercise.pairs.map((pair) => pair.right)).size).toBe(exercise.pairs.length);
        }
      }
    }
    expect(ids.size).toBe(WEEKS.reduce((total, week) => total + week.exercises.length, 0));
  });

  it("los ejercicios de emparejar salen del vocabulario de su semana", () => {
    for (const week of WEEKS) {
      const match = week.exercises.find((exercise) => exercise.type === "match");
      expect(match, `Semana ${week.id} sin ejercicio de emparejar`).toBeDefined();
      if (match?.type !== "match") continue;
      for (const pair of match.pairs) {
        expect(week.vocab, `Semana ${week.id}: ${pair.left} no está en vocab`).toContain(pair.left);
        expect(getVocab(pair.left).es).toBe(pair.right);
      }
    }
  });

  it("no hay tokens que mezclen cirílico y latín", () => {
    const mixed = new Set<string>();
    for (const text of collectStrings()) {
      for (const token of text.split(/\s+/)) {
        if (CYR.test(token) && LATIN.test(token)) mixed.add(token);
      }
    }
    expect([...mixed]).toEqual([]);
  });

  it("toda palabra rusa de más de una vocal lleva acento o ё", () => {
    const missing = new Set<string>();
    for (const text of collectRussianContent()) {
      for (const rawToken of text.split(/\s+/)) {
        const token = rawToken.replace(/^[«»"(),.;:!?—–]+|[«»"(),.;:!?—–]+$/g, "");
        const parts = token.split("/");
        for (const part of parts) {
          const words = part.split(/[-–—]/);
          for (const word of words) {
            if (!CYR.test(word)) continue;
            if (!/^[А-Яа-яЁё\u0301-]+$/.test(word)) continue;
            // Fragmentos de terminación («-ая», «-ое»): no son palabras con acento propio.
            if (!/[БВГДЖЗЙКЛМНПРСТФХЦЧШЩбвгджзйклмнпрстфхцчшщ]/.test(word)) continue;
            const vowels = word.match(new RegExp(VOWELS.source, "g")) ?? [];
            if (vowels.length >= 2 && !word.includes(ACUTE) && !word.includes("ё")) {
              missing.add(word);
            }
          }
        }
      }
    }
    expect([...missing].sort()).toEqual([]);
  });

  it("el acento combinado siempre va detrás de una vocal", () => {
    const bad = new Set<string>();
    for (const text of collectRussianContent()) {
      for (let i = 0; i < text.length; i += 1) {
        if (text[i] === ACUTE) {
          const before = text[i - 1] ?? "";
          if (!VOWELS.test(before)) bad.add(text.slice(Math.max(0, i - 12), i + 12));
        }
      }
    }
    expect([...bad]).toEqual([]);
  });

  it("no quedan marcadores ni artefactos de redacción", () => {
    const all = collectStrings().join("\n");
    for (const forbidden of ["TODO", "FIXME", "permet?", "во? no", "estudiá", "undefined", "null"]) {
      expect(all.includes(forbidden), `Encontrado: ${forbidden}`).toBe(false);
    }
  });
});
