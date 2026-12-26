export interface Phase {
  id: number;
  level: "A1" | "A2";
  name: string;
  weeks: [number, number];
  blurb: string;
  color: "gold" | "teal" | "coral" | "blue" | "plum" | "green";
}

export const PHASES: Phase[] = [
  {
    id: 1,
    level: "A1",
    name: "Cimientos",
    weeks: [1, 2],
    blurb: "Alfabeto, sonidos y primeras frases.",
    color: "gold",
  },
  {
    id: 2,
    level: "A1",
    name: "Primeras estructuras",
    weeks: [3, 6],
    blurb: "Presente, plural, prepositivo, pasado.",
    color: "teal",
  },
  {
    id: 3,
    level: "A1",
    name: "Ampliación",
    weeks: [7, 10],
    blurb: "Acusativo, futuro, números, movimiento.",
    color: "coral",
  },
  {
    id: 4,
    level: "A1",
    name: "Casos y adjetivos",
    weeks: [11, 17],
    blurb: "Dativo, instrumental, genitivo y cantidades.",
    color: "blue",
  },
  {
    id: 5,
    level: "A1",
    name: "Aspecto verbal",
    weeks: [18, 22],
    blurb: "Proceso frente a resultado; infinitivo.",
    color: "plum",
  },
  {
    id: 6,
    level: "A1",
    name: "Evaluación",
    weeks: [23, 24],
    blurb: "Repaso intercalado y tarea integradora.",
    color: "green",
  },
  {
    id: 7,
    level: "A2",
    name: "Puente a A2",
    weeks: [25, 28],
    blurb: "Plurales en todos los casos, adjetivos, pronombres e imperativo.",
    color: "gold",
  },
  {
    id: 8,
    level: "A2",
    name: "Movimiento y relato",
    weeks: [29, 32],
    blurb: "Prefijos de movimiento, aspecto en pasado, planes y futuro.",
    color: "teal",
  },
  {
    id: 9,
    level: "A2",
    name: "Vida diaria y servicios",
    weeks: [33, 36],
    blurb: "Viajes, oficina, restaurante, compras y salud.",
    color: "coral",
  },
  {
    id: 10,
    level: "A2",
    name: "Personas y opiniones",
    weeks: [37, 40],
    blurb: "Relativos, emociones, comparaciones y anécdotas.",
    color: "blue",
  },
  {
    id: 11,
    level: "A2",
    name: "Trabajo, estudio y futuro",
    weeks: [41, 44],
    blurb: "Carrera, idiomas, metas y tecnología.",
    color: "plum",
  },
  {
    id: 12,
    level: "A2",
    name: "Evaluación A2",
    weeks: [45, 48],
    blurb: "Cultura, viajes, simulacro y tarea integradora.",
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
