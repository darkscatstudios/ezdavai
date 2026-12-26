import { writeFileSync } from "node:fs";
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
try {
  const { WEEKS } = await server.ssrLoadModule("/src/data/course.ts");
  const { VOCAB } = await server.ssrLoadModule("/src/data/vocab.ts");
  const payload = {
    weeks: WEEKS.map((week) => ({
      id: week.id,
      title: week.title,
      vocab: week.vocab,
      exercises: week.exercises.map((exercise) => {
        if (exercise.type === "choice" || exercise.type === "listen") {
          return { id: exercise.id, type: exercise.type, correctText: exercise.options[exercise.correct], options: exercise.options };
        }
        if (exercise.type === "order") return { id: exercise.id, type: exercise.type, answer: exercise.answer, bank: exercise.bank };
        return { id: exercise.id, type: exercise.type, pairs: exercise.pairs };
      }),
    })),
    vocab: VOCAB.map((entry) => ({ id: entry.id, ru: entry.ru })),
  };
  writeFileSync(new URL("../e2e/course-fixture.json", import.meta.url), JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Fixture E2E: ${payload.weeks.length} semanas, ${payload.vocab.length} palabras.`);
} finally {
  await server.close();
}
