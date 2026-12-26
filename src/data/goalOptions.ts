export interface GoalOption {
  xp: number;
  minutes: number;
  label: string;
  description: string;
}

export const GOAL_OPTIONS: GoalOption[] = [
  { xp: 20, minutes: 15, label: "Suave", description: "Una lección corta o un repaso." },
  { xp: 50, minutes: 30, label: "Constante", description: "El ritmo recomendado de la guía." },
  { xp: 80, minutes: 45, label: "Ambicioso", description: "Lección + repaso + práctica." },
  { xp: 110, minutes: 60, label: "A tope", description: "Para días con más tiempo." },
];

export const DEFAULT_GOAL_XP = 50;

export function goalOptionFor(xp: number): GoalOption {
  return GOAL_OPTIONS.find((option) => option.xp === xp) ?? GOAL_OPTIONS[1];
}
