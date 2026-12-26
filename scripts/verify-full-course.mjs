// Verificación larga (≈95 s): juega las 24 semanas y los 234 retos en la interfaz real.
// Requisitos: `npm run preview` activo en 127.0.0.1:4173 y fixture generada por
// `node scripts/export-e2e-data.mjs`. Se lanza con `node scripts/verify-full-course.mjs`.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const FIXTURE = JSON.parse(readFileSync(new URL("../e2e/course-fixture.json", import.meta.url), "utf8"));
const STORAGE_KEY = "davai:ruso-desde-cero:v1";
const BASE = "http://127.0.0.1:4173";

async function clickExact(page, selector, text) {
  const locator = page.locator(selector);
  const index = await locator.evaluateAll(
    (nodes, wanted) => nodes.findIndex((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim() === wanted),
    text,
  );
  assert.ok(index >= 0, `No se encontró «${text}» en ${selector}`);
  await locator.nth(index).click();
}

async function clickEnabledExact(page, selector, text) {
  const locator = page.locator(selector);
  const index = await locator.evaluateAll(
    (nodes, wanted) => nodes.findIndex((node) => !node.disabled && (node.textContent ?? "").replace(/\s+/g, " ").trim() === wanted),
    text,
  );
  assert.ok(index >= 0, `No se encontró un botón activo «${text}» en ${selector}`);
  await locator.nth(index).click();
}

async function solveExercise(page, exercise) {
  if (exercise.type === "choice" || exercise.type === "listen") {
    await clickExact(page, ".option-text", exercise.correctText);
    await page.getByTestId("lesson-check").click();
  } else if (exercise.type === "order") {
    for (const token of exercise.answer) await clickEnabledExact(page, ".token-bank-item", token);
    await page.getByTestId("lesson-check").click();
  } else {
    for (const pair of exercise.pairs) {
      await clickExact(page, ".match-left", pair.left);
      await clickExact(page, ".match-right", pair.right);
      await page.waitForTimeout(25);
    }
  }
  await page.getByTestId("lesson-continue").waitFor();
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});

await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Empezar/ }).click();
await page.locator("#onboarding-name").fill("Lucía");
await page.getByRole("button", { name: /Crear mi ruta/ }).click();
await page.locator(".home-page").waitFor();

let exerciseCount = 0;
const startedAt = Date.now();
for (const week of FIXTURE.weeks) {
  await page.goto(`${BASE}/#/leccion/${week.id}`);
  await page.locator(".lesson-screen").waitFor();
  // Comprobar que el cambio de hash entre lecciones no arrastra estado de la anterior.
  assert.equal(await page.locator(".lesson-count").innerText(), `1 / ${week.exercises.length}`);
  for (let index = 0; index < week.exercises.length; index += 1) {
    await solveExercise(page, week.exercises[index]);
    await page.getByTestId("lesson-continue").click();
    if (index < week.exercises.length - 1) {
      await page.waitForFunction(
        ({ expected }) => document.querySelector(".lesson-count")?.textContent?.trim() === expected,
        { expected: `${index + 2} / ${week.exercises.length}` },
      );
    }
    exerciseCount += 1;
  }
  await page.locator(".lesson-summary-screen").waitFor();
  const accuracy = await page.locator(".summary-stat").nth(1).locator("strong").innerText();
  console.log(`Semana ${week.id}: ${week.exercises.length} retos, ${accuracy}`);
}

const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORAGE_KEY);
assert.equal(Object.keys(state.progress.completed).length, 24);
assert.equal(exerciseCount, 234);
assert.equal(state.progress.mistakes.length, 0);
console.log("Completadas:", Object.keys(state.progress.completed).length, "retos jugados:", exerciseCount);
console.log("XP total:", Object.values(state.progress.activity).reduce((sum, day) => sum + day.xp, 0));
console.log("Tarjetas en el mazo:", Object.keys(state.progress.cards).length);

await page.goto(`${BASE}/#/inicio`);
await page.locator(".home-page").waitFor();
await page.waitForTimeout(650);
const heroDone = await page.locator(".hero-card h2").innerText();
console.log("Hero tras completar:", heroDone);
assert.match(heroDone, /A1/);

await page.goto(`${BASE}/#/progreso`);
await page.locator(".progress-page").waitFor();
await page.waitForTimeout(500);
console.log("Logros desbloqueados:", await page.locator(".achievement-card.is-unlocked").count(), "de", await page.locator(".achievement-card").count());
const a1 = page.locator(".achievement-card").filter({ hasText: "Primer A1" });
console.log("Logro A1:", (await a1.getAttribute("class")));
assert.match((await a1.getAttribute("class")) ?? "", /is-unlocked/);

// Navegación atrás/adelante y deep link con recarga
await page.goto(`${BASE}/#/ruta`);
await page.locator(".path-page").waitFor();
await page.evaluate(() => { location.hash = "#/semana/23"; });
await page.locator(".week-page").waitFor();
assert.match(await page.locator(".week-page h1").innerText(), /Repaso intercalado/);
await page.goBack();
await page.locator(".path-page").waitFor();
await page.goForward();
await page.locator(".week-page").waitFor();
assert.match(await page.locator(".week-page h1").innerText(), /Repaso intercalado/);
await page.reload();
await page.locator(".week-page").waitFor();
assert.match(await page.locator(".week-page h1").innerText(), /Repaso intercalado/);
console.log("Historial, hash profundo y recarga: OK");

console.log("pageerrors:", pageErrors.length, "console errors:", consoleErrors.length);
if (pageErrors.length) console.log(pageErrors);
if (consoleErrors.length) console.log(consoleErrors.slice(0, 5));
assert.equal(pageErrors.length, 0);
console.log(`Tiempo total: ${((Date.now() - startedAt) / 1000).toFixed(1)} s`);
await browser.close();
