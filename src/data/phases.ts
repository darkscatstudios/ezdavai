export interface Phase {
  id: number;
  name: string;
  weeks: [number, number];
  blurb: string;
  color: "gold" | "teal" | "coral" | "blue" | "plum" | "green";
}

export const PHASES: Phase[] = [
  {
    id: 1,
    name: "Cimientos",
    weeks: [1, 2],
    blurb: "Alfabeto, sonidos y primeras frases.",
    color: "gold",
  },
  {
    id: 2,
    name: "Primeras estructuras",
    weeks: [3, 6],
    blurb: "Presente, plural, prepositivo, pasado.",
    color: "teal",
  },
  {
    id: 3,
    name: "Ampliación",
    weeks: [7, 10],
    blurb: "Acusativo, futuro, números, movimiento.",
    color: "coral",
  },
  {
    id: 4,
    name: "Casos y adjetivos",
    weeks: [11, 17],
    blurb: "Dativo, instrumental, genitivo y cantidades.",
    color: "blue",
  },
  {
    id: 5,
    name: "Aspecto verbal",
    weeks: [18, 22],
    blurb: "Proceso frente a resultado; infinitivo.",
    color: "plum",
  },
  {
    id: 6,
    name: "Evaluación",
    weeks: [23, 24],
    blurb: "Repaso intercalado y tarea integradora.",
    color: "green",
  },
];

export function phaseOfWeek(weekId: number): Phase {
  const phase = PHASES.find((item) => weekId >= item.weeks[0] && weekId <= item.weeks[1]);
  if (!phase) throw new Error(`Semana sin fase: ${weekId}`);
  return phase;
}

export function phaseWeekCount(phase: Phase): number {
  return phase.weeks[1] - phase.weeks[0] + 1;
}
