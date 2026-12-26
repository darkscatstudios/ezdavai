import { describe, expect, it } from "vitest";
import { WEEKS } from "../data/course";
import type { Exercise, MatchExercise, OrderExercise } from "../data/types";
import {
  answerPrompt,
  correctAnswerText,
  expectedChoiceText,
  hashSeed,
  isOrderCorrect,
  prepareExercises,
  seededShuffle,
  shuffledMatchColumns,
} from "./exercise";

const ALL_EXERCISES: Exercise[] = WEEKS.flatMap((week) => week.exercises);
const choiceExercises = ALL_EXERCISES.filter((exercise) => exercise.type === "choice" || exercise.type === "listen");
const orderExercises = ALL_EXERCISES.filter((exercise): exercise is OrderExercise => exercise.type === "order");
const matchExercises = ALL_EXERCISES.filter((exercise): exercise is MatchExercise => exercise.type === "match");

function sorted(items: readonly string[]): string[] {
  return [...items].sort();
}

describe("hashSeed y seededShuffle", () => {
  it("hashSeed es estable y devuelve enteros sin signo", () => {
    expect(hashSeed("русский")).toBe(hashSeed("русский"));
    expect(hashSeed("русский")).not.toBe(hashSeed("русский!"));
    for (const seed of ["", "a", "давай", "semana-01"]) {
      expect(Number.isInteger(hashSeed(seed))).toBe(true);
      expect(hashSeed(seed)).toBeGreaterThanOrEqual(0);
    }
  });

  it("baraja de forma determinista, sin mutar la entrada y conservando todos los elementos", () => {
    const original = ["а", "б", "в", "г", "д", "е"];
    const snapshot = [...original];
    const first = seededShuffle(original, "semilla");
    const second = seededShuffle(original, "semilla");
    expect(first).toEqual(second);
    expect(original).toEqual(snapshot);
    expect(first).not.toBe(original);
    expect(sorted(first)).toEqual(sorted(original));
  });

  it("semillas distintas producen órdenes distintos", () => {
    const original = ["а", "б", "в", "г", "д", "е", "ж", "з", "и", "к"];
    const a = seededShuffle(original, "una-semilla");
    const b = seededShuffle(original, "otra-semilla");
    expect(a).not.toEqual(b);
  });

  it("funciona con listas vacías, de un elemento o dos", () => {
    expect(seededShuffle([], "x")).toEqual([]);
    expect(seededShuffle(["uno"], "x")).toEqual(["uno"]);
    expect(sorted(seededShuffle(["uno", "dos"], "x"))).toEqual(["dos", "uno"]);
  });
});

describe("prepareExercises", () => {
  it("no muta la lista original ni los ejercicios originales", () => {
    const first = choiceExercises[0];
    const originalOptions = [...first.options];
    const originalCorrect = first.correct;
    const originalExercise = { ...first };
    const prepared = prepareExercises(ALL_EXERCISES, "sesion-1");
    expect(prepared).not.toBe(ALL_EXERCISES);
    expect(first.options).toEqual(originalOptions);
    expect(first.correct).toBe(originalCorrect);
    expect(first).toEqual(originalExercise);
  });

  it("conserva el número y tipo de ejercicios en el mismo orden", () => {
    const prepared = prepareExercises(ALL_EXERCISES, "semana-1");
    expect(prepared).toHaveLength(ALL_EXERCISES.length);
    expect(prepared.map((exercise) => exercise.id)).toEqual(ALL_EXERCISES.map((exercise) => exercise.id));
    expect(prepared.map((exercise) => exercise.type)).toEqual(ALL_EXERCISES.map((exercise) => exercise.type));
  });

  it("choice y listen: la opción marcada como correcta sigue siendo la misma respuesta", () => {
    for (const seed of ["a", "b", "sesión-42", "давай"]) {
      const prepared = prepareExercises(choiceExercises, seed);
      for (let index = 0; index < prepared.length; index += 1) {
        const before = choiceExercises[index];
        const after = prepared[index];
        if (before.type !== "choice" && before.type !== "listen") throw new Error("Tipo inesperado");
        if (after.type !== "choice" && after.type !== "listen") throw new Error("Tipo inesperado");
        expect(sorted(after.options)).toEqual(sorted(before.options));
        expect(after.options[after.correct]).toBe(before.options[before.correct]);
        if (before.type === "choice" && after.type === "choice") expect(after.prompt).toBe(before.prompt);
        if (before.type === "listen" && after.type === "listen") expect(after.speak).toBe(before.speak);
        expect(after.explanation).toBe(before.explanation);
        expect(new Set(after.options).size).toBe(after.options.length);
      }
    }
  });

  it("la respuesta correcta no queda siempre en la primera casilla", () => {
    const positions = new Set<number>();
    for (let n = 0; n < 30; n += 1) {
      const prepared = prepareExercises(choiceExercises.slice(0, 6), `variante-${n}`);
      for (const exercise of prepared) {
        if (exercise.type === "choice" || exercise.type === "listen") positions.add(exercise.correct);
      }
    }
    expect(positions.size).toBeGreaterThan(1);
    expect(positions.has(0)).toBe(true);
  });

  it("order: conserva las fichas y la respuesta, y baraja el banco", () => {
    expect(orderExercises.length).toBeGreaterThan(0);
    for (const seed of ["uno", "dos", "tres"]) {
      const prepared = prepareExercises(orderExercises, seed) as OrderExercise[];
      for (let index = 0; index < prepared.length; index += 1) {
        const before = orderExercises[index];
        const after = prepared[index];
        expect(after.answer).toEqual(before.answer);
        expect(sorted(after.bank)).toEqual(sorted(before.bank));
        expect(after.prompt).toBe(before.prompt);
      }
      const anyChanged = prepared.some(
        (exercise, index) => JSON.stringify(exercise.bank) !== JSON.stringify(orderExercises[index].bank),
      );
      expect(anyChanged).toBe(true);
    }
  });

  it("match: deja los pares intactos para validar después", () => {
    const prepared = prepareExercises(matchExercises, "x") as MatchExercise[];
    expect(prepared).toEqual(matchExercises);
  });

  it("es determinista para la misma semilla y cambia con otra", () => {
    const a = prepareExercises(choiceExercises, "misma");
    const b = prepareExercises(choiceExercises, "misma");
    const c = prepareExercises(choiceExercises, "distinta");
    expect(a).toEqual(b);
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(c));
  });
});

describe("shuffledMatchColumns", () => {
  it("devuelve dos permutaciones independientes", () => {
    for (const exercise of matchExercises.slice(0, 8)) {
      const columns = shuffledMatchColumns(exercise, "semilla");
      expect(sorted(columns.left)).toEqual(sorted(exercise.pairs.map((pair) => pair.left)));
      expect(sorted(columns.right)).toEqual(sorted(exercise.pairs.map((pair) => pair.right)));
      expect(columns.left).toEqual(shuffledMatchColumns(exercise, "semilla").left);
      expect(columns.right).toEqual(shuffledMatchColumns(exercise, "semilla").right);
      expect(columns.left.length).toBe(exercise.pairs.length);
      expect(columns.right.length).toBe(exercise.pairs.length);
    }
  });

  it("cambia el orden respecto al original en al menos una columna", () => {
    const anyChanged = matchExercises.some((exercise) => {
      const columns = shuffledMatchColumns(exercise, "otra");
      return (
        JSON.stringify(columns.left) !== JSON.stringify(exercise.pairs.map((pair) => pair.left)) ||
        JSON.stringify(columns.right) !== JSON.stringify(exercise.pairs.map((pair) => pair.right))
      );
    });
    expect(anyChanged).toBe(true);
  });
});

describe("utilidades de respuesta", () => {
  it("correctAnswerText devuelve la opción correcta, la frase ordenada o los pares", () => {
    const choice = choiceExercises[0];
    if (choice.type !== "choice" && choice.type !== "listen") throw new Error("Tipo inesperado");
    expect(correctAnswerText(choice)).toBe(choice.options[choice.correct]);

    const order = orderExercises[0];
    expect(correctAnswerText(order)).toBe(order.answer.join(" "));

    const match = matchExercises[0];
    expect(correctAnswerText(match)).toContain(match.pairs[0].left);
    expect(correctAnswerText(match)).toContain(match.pairs[0].right);
    expect(correctAnswerText(match)).toContain(" = ");
  });

  it("answerPrompt describe la tarea de cada tipo", () => {
    const listen = ALL_EXERCISES.find((exercise) => exercise.type === "listen");
    if (!listen || listen.type !== "listen") throw new Error("Falta listen");
    expect(answerPrompt(listen)).toContain(listen.speak);
    expect(answerPrompt(orderExercises[0])).toContain(orderExercises[0].prompt);
    expect(answerPrompt(matchExercises[0])).toContain("Empareja");
    const choice = choiceExercises.find((exercise) => exercise.type === "choice");
    if (!choice || choice.type !== "choice") throw new Error("Falta choice");
    expect(answerPrompt(choice)).toBe(choice.prompt);
  });

  it("isOrderCorrect exige todos los tokens y en el orden exacto", () => {
    const order = orderExercises[0];
    expect(isOrderCorrect(order, order.answer)).toBe(true);
    expect(isOrderCorrect(order, [...order.answer].reverse())).toBe(false);
    expect(isOrderCorrect(order, order.answer.slice(0, -1))).toBe(false);
    expect(isOrderCorrect(order, [...order.answer, "extra"])).toBe(false);
    expect(isOrderCorrect(order, [])).toBe(false);
  });

  it("expectedChoiceText coincide con la respuesta tras preparar", () => {
    const prepared = prepareExercises(choiceExercises, "esperada");
    for (let index = 0; index < prepared.length; index += 1) {
      const exercise = prepared[index];
      const original = choiceExercises[index];
      if (exercise.type !== "choice" && exercise.type !== "listen") continue;
      if (original.type !== "choice" && original.type !== "listen") continue;
      expect(expectedChoiceText(exercise)).toBe(original.options[original.correct]);
    }
  });
});
