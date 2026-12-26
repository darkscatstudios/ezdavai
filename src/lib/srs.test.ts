import { describe, expect, it } from "vitest";
import { DAY_MS, dueCards, gradeCard, isDue, makeCard, MINUTE_MS, reviewQueue } from "./srs";

const T0 = new Date(2026, 11, 25, 12, 0, 0, 0).getTime();

describe("repetición espaciada", () => {
  it("crea una tarjeta nueva que vence ahora", () => {
    const card = makeCard("w0001", T0);
    expect(card.wordId).toBe("w0001");
    expect(card.due).toBe(T0);
    expect(card.reps).toBe(0);
    expect(card.ease).toBe(2.5);
    expect(isDue(card, T0)).toBe(true);
  });

  it("«bien» progresa 1 día, 3 días y después multiplica por la facilidad", () => {
    const first = gradeCard(makeCard("w0001", T0), 1, T0);
    expect(first.intervalDays).toBe(1);
    expect(first.reps).toBe(1);
    expect(first.due).toBe(T0 + DAY_MS);

    const second = gradeCard(first, 1, first.due);
    expect(second.intervalDays).toBe(3);
    expect(second.reps).toBe(2);
    expect(second.due).toBe(first.due + 3 * DAY_MS);

    const third = gradeCard(second, 1, second.due);
    expect(third.intervalDays).toBe(8); // 3 × 2,5 = 7,5 → 8
    expect(third.reps).toBe(3);
    expect(third.ease).toBe(2.5);
  });

  it("«fácil» espacia más y aumenta la facilidad", () => {
    const first = gradeCard(makeCard("w0002", T0), 2, T0);
    expect(first.intervalDays).toBe(2);
    expect(first.ease).toBe(2.6);
    const second = gradeCard(first, 2, first.due);
    expect(second.intervalDays).toBe(5);
    expect(second.reps).toBe(2);
  });

  it("«otra vez» programa a 10 minutos, reinicia la repetición y baja la facilidad", () => {
    let card = gradeCard(makeCard("w0003", T0), 1, T0);
    card = gradeCard(card, 1, card.due);
    const lapsed = gradeCard(card, 0, T0 + 5 * DAY_MS);
    expect(lapsed.due).toBe(T0 + 5 * DAY_MS + 10 * MINUTE_MS);
    expect(lapsed.intervalDays).toBe(0);
    expect(lapsed.reps).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.ease).toBe(2.3);
    expect(isDue(lapsed, T0 + 5 * DAY_MS + 10 * MINUTE_MS)).toBe(true);
    expect(isDue(lapsed, T0 + 5 * DAY_MS + 9 * MINUTE_MS)).toBe(false);
  });

  it("la facilidad nunca baja de 1,3", () => {
    let card = makeCard("w0004", T0);
    for (let i = 0; i < 10; i += 1) card = gradeCard(card, 0, T0);
    expect(card.ease).toBe(1.3);
  });

  it("ordena las tarjetas vencidas por antigüedad y respeta el límite de sesión", () => {
    const cards = {
      a: { ...makeCard("a", T0), due: T0 + 3000 },
      b: { ...makeCard("b", T0), due: T0 - 5000 },
      c: { ...makeCard("c", T0), due: T0 - 1000 },
      d: { ...makeCard("d", T0), due: T0 + 10 * DAY_MS },
    };
    expect(dueCards(cards, T0).map((card) => card.wordId)).toEqual(["b", "c"]);
    expect(reviewQueue(cards, T0, 2).map((card) => card.wordId)).toEqual(["b", "c"]);
    expect(reviewQueue(cards, T0, 0)).toEqual([]);
  });
});
