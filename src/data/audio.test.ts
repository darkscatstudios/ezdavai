import { describe, expect, it } from "vitest";
import { normalizeSpeechText } from "../lib/speech";
import manifest from "./audio-manifest.json";
import { WEEKS } from "./course";
import { VOCAB } from "./vocab";

function getSpokenTexts(): string[] {
  const texts = new Set(VOCAB.map((entry) => entry.ru));
  for (const week of WEEKS) {
    for (const exercise of week.exercises) {
      if ("speak" in exercise && exercise.speak) texts.add(exercise.speak);
    }
  }
  return [...texts].map(normalizeSpeechText).sort();
}

describe("audio ruso incluido", () => {
  it("tiene un MP3 para todos los textos pronunciables del vocabulario y las lecciones", () => {
    expect(Object.keys(manifest).sort()).toEqual(getSpokenTexts());
    const files = Object.values(manifest);
    expect(new Set(files).size).toBe(files.length);
    for (const file of files) expect(file).toMatch(/^audio\/ru\/[0-9a-f]{16}\.mp3$/);
  });

  it("normaliza los pares aspectuales y las tildes de acento", () => {
    expect(normalizeSpeechText("де́лать / сде́лать")).toBe("делать, сделать");
    expect(manifest["делать, сделать"]).toMatch(/^audio\/ru\//);
  });
});
