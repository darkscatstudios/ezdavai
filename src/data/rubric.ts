export interface CanDoItem {
  id: string;
  text: string;
  review: string;
}

/** Lista de control final, adaptada de la autoevaluación de la guía de 24 semanas. */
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

export const RUBRIC_VALUES = [
  { value: "easy", label: "Sin ayuda" },
  { value: "doubt", label: "Con dudas" },
  { value: "help", label: "Necesito repasar" },
] as const;
