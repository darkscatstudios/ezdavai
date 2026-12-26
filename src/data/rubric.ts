export interface CanDoItem {
  id: string;
  text: string;
  review: string;
}

/** Listas de control final: A1 (guía de 24 semanas) y A2 (descriptores TBU/MCER). */
export const RUBRIC: CanDoItem[] = [
  {
    id: "read-aloud",
    text: "Leo en voz alta palabras y frases nuevas con sonidos reconocibles y un acento aceptable.",
    review: "Semanas 1–2; práctica diaria de 5 min.",
  },
  {
    id: "introduce",
    text: "Me presento, pregunto y respondo por nombre, origen, profesión o estudios y familia.",
    review: "Semanas 2–4 y 9.",
  },
  {
    id: "cafe",
    text: "Pido café o comida, pregunto precios, hago una compra sencilla y uso números.",
    review: "Semanas 8 y 16.",
  },
  {
    id: "describe",
    text: "Describo mi casa, mi ciudad y personas u objetos con adjetivos y posesivos.",
    review: "Semanas 5, 9, 12 y 15.",
  },
  {
    id: "past",
    text: "Cuento qué hice ayer y lo que hago cada día; distingo proceso de resultado.",
    review: "Semanas 6 y 17–22.",
  },
  {
    id: "future",
    text: "Hablo de planes futuros y expreso obligación o posibilidad.",
    review: "Semanas 7 y 20–22.",
  },
  {
    id: "cases",
    text: "Uso correctamente las formas básicas de los seis casos en frases ensayadas.",
    review: "Semanas 5, 7, 11–17.",
  },
  {
    id: "bridge",
    text: "Entiendo un diálogo A1 de 5–6 intercambios y escribo un texto de 7 frases o más.",
    review: "Semanas 23–24.",
  },
];

export const RUBRIC_A2: CanDoItem[] = [
  {
    id: "a2-dialogue",
    text: "Entiendo un diálogo o una conversación sencilla sobre la vida cotidiana y sé identificar la idea principal.",
    review: "Semanas 25–32.",
  },
  {
    id: "a2-story",
    text: "Cuento en pasado una experiencia o una anécdota y distingo el fondo (imperfectivo) de lo que ocurrió (perfectivo).",
    review: "Semanas 29–32 y 46.",
  },
  {
    id: "a2-case-plural",
    text: "Uso los plurales de los casos y hago concordar adjetivos, posesivos y demostrativos.",
    review: "Semanas 26–27.",
  },
  {
    id: "a2-services",
    text: "Resuelvo una situación sencilla en una tienda, un restaurante, un hotel o una oficina.",
    review: "Semanas 33–35.",
  },
  {
    id: "a2-health",
    text: "Describo síntomas, pido consejo y hablo de hábitos saludables.",
    review: "Semana 36.",
  },
  {
    id: "a2-people",
    text: "Describo personas y relaciones con который, comparativos y vocabulario de carácter.",
    review: "Semanas 37–39.",
  },
  {
    id: "a2-opinion",
    text: "Expreso gustos, opiniones, planes y condiciones usando porque, pero, если y чтобы.",
    review: "Semanas 38 y 40–43.",
  },
  {
    id: "a2-text",
    text: "Escribo un texto de 10–12 frases y hablo sobre un tema conocido; reviso mis errores.",
    review: "Semanas 47–48.",
  },
];

export const RUBRIC_VALUES = [
  { value: "easy", label: "Sin ayuda" },
  { value: "doubt", label: "Con dudas" },
  { value: "help", label: "Necesito repasar" },
] as const;
