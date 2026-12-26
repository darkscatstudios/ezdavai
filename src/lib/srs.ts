import type { SrsCard } from "../state/types";

export const MINUTE_MS = 60_000;
export const DAY_MS = 86_400_000;
export const AGAIN_DELAY_MS = 10 * MINUTE_MS;

/** 0 = otra vez, 1 = bien, 2 = fácil. */
export type ReviewGrade = 0 | 1 | 2;

export function makeCard(wordId: string, now: number): SrsCard {
  return {
    wordId,
    due: now,
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    lastReviewed: null,
    addedAt: now,
  };
}

/**
 * Programador de repaso espaciado inspirado en SM-2.
 * - Otra vez: la ficha vuelve en 10 minutos y baja la facilidad.
 * - Bien: 1 día, luego 3, luego intervalo × facilidad.
 * - Fácil: 2 días, luego 5, luego intervalo × facilidad × 1,3.
 */
export function gradeCard(card: SrsCard, grade: ReviewGrade, now: number): SrsCard {
  if (grade === 0) {
    return {
      ...card,
      due: now + AGAIN_DELAY_MS,
      intervalDays: 0,
      reps: 0,
      lapses: card.lapses + 1,
      ease: Math.max(1.3, Number((card.ease - 0.2).toFixed(2))),
      lastReviewed: now,
    };
  }

  const isEasy = grade === 2;
  const ease = isEasy ? Math.min(3.2, Number((card.ease + 0.1).toFixed(2))) : card.ease;
  let intervalDays: number;

  if (card.reps === 0) {
    intervalDays = isEasy ? 2 : 1;
  } else if (card.reps === 1) {
    intervalDays = isEasy ? 5 : 3;
  } else {
    const multiplier = ease * (isEasy ? 1.3 : 1);
    intervalDays = Math.max(isEasy ? 5 : 3, Math.round(card.intervalDays * multiplier));
  }

  return {
    ...card,
    due: now + intervalDays * DAY_MS,
    intervalDays,
    reps: card.reps + 1,
    ease,
    lastReviewed: now,
  };
}

export function isDue(card: SrsCard, now: number): boolean {
  return card.due <= now;
}

export function dueCards(cards: Record<string, SrsCard>, now: number): SrsCard[] {
  return Object.values(cards)
    .filter((card) => isDue(card, now))
    .sort((a, b) => a.due - b.due || a.wordId.localeCompare(b.wordId));
}

export function reviewQueue(cards: Record<string, SrsCard>, now: number, limit = 12): SrsCard[] {
  if (limit <= 0) return [];
  return dueCards(cards, now).slice(0, limit);
}

export function upcomingCards(cards: Record<string, SrsCard>, now: number): SrsCard[] {
  return Object.values(cards)
    .filter((card) => !isDue(card, now))
    .sort((a, b) => a.due - b.due || a.wordId.localeCompare(b.wordId));
}
