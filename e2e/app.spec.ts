import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

type ExerciseFixture =
  | { id: string; type: "choice" | "listen"; correctText: string; options: string[] }
  | { id: string; type: "order"; answer: string[]; bank: string[] }
  | { id: string; type: "match"; pairs: { left: string; right: string }[] };

interface WeekFixture {
  id: number;
  title: string;
  vocab: string[];
  exercises: ExerciseFixture[];
}

// Generado con `node scripts/export-e2e-data.mjs` desde la misma fuente que usa la app.
const FIXTURE = JSON.parse(readFileSync(new URL("./course-fixture.json", import.meta.url), "utf8")) as {
  weeks: WeekFixture[];
  vocab: { id: string; ru: string }[];
};
const WEEKS = FIXTURE.weeks;
const VOCAB = FIXTURE.vocab;
const getWeek = (id: number): WeekFixture => {
  const week = WEEKS.find((item) => item.id === id);
  if (!week) throw new Error(`Semana ausente en el fixture: ${id}`);
  return week;
};

const STORAGE_KEY = "davai:ruso-desde-cero:v1";

type SavedState = {
  profile: { name: string; dailyGoal: number; onboarded: boolean };
  progress: {
    completed: Record<string, { attempts: number; bestAccuracy: number; lastAccuracy: number }>;
    cards: Record<string, { reps: number; lapses: number; intervalDays: number; due: number }>;
    activity: Record<string, { xp: number; lessons: number; exercises: number; correct: number; reviews: number }>;
    mistakes: Array<{ prompt: string; given: string; correct: string; weekId: number }>;
    evidence: Record<string, boolean>;
  };
};

async function readState(page: Page): Promise<SavedState> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) as string) as SavedState, STORAGE_KEY);
}

async function settle(page: Page) {
  await page.waitForTimeout(520);
}

async function onboard(page: Page, name = "Alex") {
  await page.goto("/");
  await page.getByRole("button", { name: /Empezar/ }).click();
  await page.locator("#onboarding-name").fill(name);
  await page.getByRole("button", { name: /Crear mi ruta/ }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  await settle(page);
}

async function clickExact(page: Page, selector: string, text: string) {
  const locator = page.locator(selector);
  const index = await locator.evaluateAll(
    (nodes, wanted) => nodes.findIndex((node) => (node.textContent ?? "").replace(/\s+/g, " ").trim() === wanted),
    text,
  );
  if (index < 0) throw new Error(`No se encontró «${text}» en ${selector}`);
  await locator.nth(index).click();
}

async function clickEnabledExact(page: Page, selector: string, text: string) {
  const locator = page.locator(selector);
  const index = await locator.evaluateAll(
    (nodes, wanted) =>
      nodes.findIndex(
        (node) =>
          !(node as HTMLButtonElement).disabled &&
          (node.textContent ?? "").replace(/\s+/g, " ").trim() === wanted,
      ),
    text,
  );
  if (index < 0) throw new Error(`No se encontró un botón activo «${text}» en ${selector}`);
  await locator.nth(index).click();
}

async function solveExercise(page: Page, exercise: ExerciseFixture, wrongFirst = false) {
  if (exercise.type === "choice" || exercise.type === "listen") {
    const correct = exercise.correctText;
    const target = wrongFirst ? exercise.options.find((option) => option !== correct) : correct;
    if (!target) throw new Error(`Sin opción incorrecta en ${exercise.id}`);
    await clickExact(page, ".option-text", target);
    await page.getByTestId("lesson-check").click();
  } else if (exercise.type === "order") {
    for (const token of exercise.answer) {
      await clickEnabledExact(page, ".token-bank-item", token);
    }
    await page.getByTestId("lesson-check").click();
  } else {
    for (const pair of exercise.pairs) {
      await clickExact(page, ".match-left", pair.left);
      await clickExact(page, ".match-right", pair.right);
      await page.waitForTimeout(40);
    }
  }
  await expect(page.getByTestId("lesson-continue")).toBeVisible();
}

async function playLesson(page: Page, week: WeekFixture, options: { wrongFirst?: boolean } = {}) {
  await page.goto(`/#/leccion/${week.id}`);
  await expect(page.locator(".lesson-screen")).toBeVisible();
  for (let index = 0; index < week.exercises.length; index += 1) {
    const exercise = week.exercises[index];
    await solveExercise(page, exercise, Boolean(options.wrongFirst && index === 0));
    const isLast = index === week.exercises.length - 1;
    await page.getByTestId("lesson-continue").click();
    if (!isLast) {
      await expect(page.locator(".lesson-stage")).toBeVisible();
    }
  }
  await expect(page.locator(".lesson-summary-screen")).toBeVisible();
}

test("onboarding, inicio, ruta de 48 semanas (A1 y A2) y semana 1", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "El ruso cabe en tu día." })).toBeVisible();
  await page.getByRole("button", { name: /Empezar/ }).click();
  await expect(page.locator("#onboarding-name")).toBeVisible();
  await expect(page.locator("#onboarding-name")).toHaveAttribute("autocomplete", "off");
  await expect(page.locator("#onboarding-name")).toHaveAttribute("name", "nickname");
  await expect(page.getByRole("radio")).toHaveCount(4);
  await page.locator("#onboarding-name").fill("Alex");
  await page.getByRole("button", { name: /Crear mi ruta/ }).click();
  await expect(page.locator(".home-greeting")).toContainText("Alex");
  await expect(page.locator(".hero-card h2")).toHaveText("El alfabeto que no da miedo");

  const initial = await readState(page);
  expect(initial.profile.onboarded).toBe(true);
  expect(initial.profile.name).toBe("Alex");
  expect(Object.keys(initial.progress.cards)).toHaveLength(12);

  await page.locator('.side-link[data-nav="path"]').click();
  await expect(page.locator(".path-page")).toBeVisible();
  await expect(page.locator(".station")).toHaveCount(48);
  await expect(page.locator(".phase-section")).toHaveCount(12);
  await expect(page.locator('[data-testid="week-card-24"]').locator("h3")).toBeVisible();
  await expect(page.locator('[data-testid="week-card-48"]').locator("h3")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: "screenshots/e2e-ruta-desktop.png", fullPage: true });

  await page.locator('[data-testid="week-card-1"]').click();
  await expect(page.locator(".week-page")).toBeVisible();
  await expect(page.locator(".week-page h1")).toHaveText("El alfabeto que no da miedo");
  await expect(page.locator(".note-card")).toHaveCount(4);
  await expect(page.locator(".week-word-list li")).toHaveCount(8);
  await expect(page.locator(".evidence-check")).toBeVisible();
  await page.locator(".evidence-check").click();
  expect((await readState(page)).progress.evidence["1"]).toBe(true);

  await page.goto("/#/semana/2");
  await expect(page.locator(".week-page h1")).toHaveText("Приве́т, ¿quién eres?");

  await page.goto("/#/semana/25");
  await expect(page.locator(".week-page h1")).toHaveText("A2: mapa del terreno");
  await expect(page.locator(".note-card")).toHaveCount(3);
  await expect(page.locator(".week-word-list li")).toHaveCount(10);
  expect(pageErrors).toEqual([]);
});

test("A2: completa la semana 25 con sus ocho retos", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await onboard(page);
  const week = getWeek(25);
  expect(week.exercises).toHaveLength(8);
  await playLesson(page, week);
  await expect(page.locator(".lesson-summary-screen")).toBeVisible();
  const state = await readState(page);
  expect(state.progress.completed["25"]).toBeDefined();
  expect(pageErrors).toEqual([]);
});

test("completa la semana 1: 8 retos, XP, precisión, racha y repaso disponible", async ({ page }) => {
  await onboard(page);
  await expect(page.locator(".hero-card h2")).toBeVisible();
  await page.getByTestId("hero-start").click();
  await expect(page.locator(".lesson-screen")).toBeVisible();
  await expect(page.locator(".lesson-count")).toContainText("1 / 8");

  const week = getWeek(1);
  expect(week.exercises).toHaveLength(8);

  for (let index = 0; index < week.exercises.length; index += 1) {
    await solveExercise(page, week.exercises[index]);
    const last = index === week.exercises.length - 1;
    if (index === 0) {
      await page.screenshot({ path: "screenshots/e2e-leccion-feedback.png" });
    }
    await page.getByTestId("lesson-continue").click();
    if (last) await expect(page.locator(".lesson-summary-screen")).toBeVisible();
  }

  await expect(page.locator(".lesson-summary-screen h1")).toHaveText("¡Perfecto!");
  await expect(page.locator(".summary-stat-xp strong")).toHaveText("+100");
  await settle(page);
  await page.screenshot({ path: "screenshots/e2e-leccion-completada.png" });

  const state = await readState(page);
  expect(Object.keys(state.progress.completed)).toEqual(["1"]);
  expect(state.progress.completed["1"].bestAccuracy).toBe(1);
  expect(state.progress.completed["1"].attempts).toBe(1);
  const activity = Object.values(state.progress.activity)[0];
  expect(activity.xp).toBe(100);
  expect(activity.lessons).toBe(1);
  expect(activity.exercises).toBe(8);
  expect(activity.correct).toBe(8);
  expect(state.progress.mistakes).toEqual([]);
  for (const word of week.vocab) expect(state.progress.cards[word]).toBeTruthy();

  await page.getByTestId("summary-next").click();
  await expect(page.locator(".week-page h1")).toHaveText("Приве́т, ¿quién eres?");
  await page.locator('.side-link[data-nav="home"]').click();
  await expect(page.locator(".hero-card h2")).toHaveText("Приве́т, ¿quién eres?");
  await expect(page.locator(".hero-card")).toHaveClass(/hero-accent-1/);
  await settle(page);
  await page.screenshot({ path: "screenshots/e2e-home-despues-de-semana1.png", fullPage: true });

  await page.reload();
  await expect(page.locator(".hero-card h2")).toHaveText("Приве́т, ¿quién eres?");
  expect(Object.keys((await readState(page)).progress.completed)).toEqual(["1"]);
});

test("cambiar de lección por la URL reinicia la sesión en vez de arrastrar el feedback anterior", async ({ page }) => {
  await onboard(page);
  const first = getWeek(1).exercises[0];
  if (first.type !== "choice" && first.type !== "listen") throw new Error("La primera pregunta debe ser de opción");
  await page.goto("/#/leccion/1");
  await expect(page.locator(".lesson-screen")).toBeVisible();
  await clickExact(page, ".option-text", first.correctText);
  await page.getByTestId("lesson-check").click();
  await expect(page.getByTestId("lesson-continue")).toBeVisible();

  await page.evaluate(() => {
    window.location.hash = "#/leccion/2";
  });
  await expect(page.locator(".lesson-count")).toHaveText("1 / 10");
  await expect(page.getByTestId("lesson-continue")).toHaveCount(0);
  await expect(page.getByTestId("lesson-check")).toBeDisabled();
  await expect(page.locator(".option-grid")).toBeVisible();
});

test("una respuesta incorrecta enseña la explicación, se registra en la bitácora y resta precisión", async ({ page }) => {
  await onboard(page);
  const week = getWeek(2);
  await playLesson(page, week, { wrongFirst: true });

  await expect(page.locator(".lesson-summary-screen h1")).toHaveText("¡Muy bien!");
  const state = await readState(page);
  expect(state.progress.completed["2"].bestAccuracy).toBeCloseTo((week.exercises.length - 1) / week.exercises.length, 5);
  expect(state.progress.mistakes).toHaveLength(1);
  expect(state.progress.mistakes[0].weekId).toBe(2);
  expect(state.progress.mistakes[0].given).toBeTruthy();

  await page.goto("/#/progreso");
  await expect(page.locator(".mistakes-card .mistake-item")).toHaveCount(1);
  await expect(page.locator(".mistake-item")).toContainText("Tu respuesta");
  await expect(page.locator(".mistake-item .mistake-correct")).not.toBeEmpty();
  await settle(page);
  await page.screenshot({ path: "screenshots/e2e-progreso.png", fullPage: true });
});

test("el repaso muestra la tarjeta, revela y actualiza el SRS", async ({ page }) => {
  await onboard(page);
  await page.locator('.side-link[data-nav="review"]').click();
  await expect(page.locator(".review-page")).toBeVisible();
  await expect(page.locator(".review-hero h2")).toContainText("12 tarjetas");

  const before = await readState(page);
  const firstDue = Object.values(before.progress.cards)[0];
  expect(firstDue.reps).toBe(0);

  await page.getByTestId("review-start").click();
  await expect(page.locator(".review-session")).toBeVisible();
  const word = await page.locator(".review-word").innerText();
  await expect(page.locator(".review-prompt")).toBeVisible();
  await page.getByTestId("review-reveal").click();
  await expect(page.locator(".review-meaning")).toBeVisible();
  await page.screenshot({ path: "screenshots/e2e-repaso.png" });

  await page.getByRole("button", { name: /Bien/ }).click();
  await expect(page.locator(".review-grade")).toHaveCount(0);
  const after = await readState(page);
  const reviewedCards = Object.values(after.progress.cards).filter((card) => card.reps === 1);
  expect(reviewedCards).toHaveLength(1);
  expect(reviewedCards[0].intervalDays).toBe(1);
  const activity = Object.values(after.progress.activity)[0];
  expect(activity.xp).toBe(5);
  expect(activity.reviews).toBe(1);

  await page.locator(".review-session").getByRole("button", { name: "Salir del repaso" }).click();
  await expect(page.locator(".review-hero")).toBeVisible();
  expect(word.length).toBeGreaterThan(0);
});

test("vocabulario: la búsqueda ignora tildes y se puede añadir una palabra al mazo", async ({ page }) => {
  await onboard(page);
  await page.locator('.side-link[data-nav="vocab"]').click();
  await expect(page.locator(".vocab-page")).toBeVisible();
  await expect(page.locator(".vocab-card")).toHaveCount(48);
  await page.locator("#vocab-search").fill("аэропорт");
  await expect(page.locator(".vocab-result-bar")).toContainText("1 palabra encontrada");
  const card = page.locator(".vocab-card").filter({ hasText: "аэропо́рт" });
  await expect(card).toBeVisible();
  await card.locator(".vocab-add").click();
  await expect(card.locator(".vocab-add")).toContainText("En tu mazo");
  const entry = VOCAB.find((word) => word.ru === "аэропо́рт");
  expect(entry).toBeTruthy();
  const state = await readState(page);
  expect(state.progress.cards[entry!.id]).toBeTruthy();

  await page.locator("#vocab-search").fill("zzzz");
  await expect(page.locator(".vocab-empty")).toBeVisible();
  await page.locator(".vocab-empty").getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(page.locator(".vocab-empty")).toHaveCount(0);
  await expect(page.locator(".vocab-card").first()).toBeVisible();
  await page.locator("#vocab-search").fill("шоколад");
  await expect(page.locator(".vocab-result-bar")).toContainText("1 palabra encontrada");
});

test("diccionario: 1300 entradas, búsqueda bidireccional, audio y mazo", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await onboard(page);
  await page.goto("/#/diccionario");
  await expect(page.locator(".dictionary-page")).toBeVisible();
  await expect(page.locator(".dictionary-page h1")).toHaveText("Diccionario español ↔ ruso");
  await expect(page.locator(".dictionary-result-bar")).toContainText("1300 entradas encontradas");
  await page.locator("#dictionary-search").fill("agua");
  await expect(page.locator(".dictionary-result-bar")).toContainText("1 entrada encontrada para «agua»");
  await expect(page.locator(".dictionary-entry")).toHaveCount(1);
  await expect(page.locator(".dictionary-entry .dictionary-headword")).toHaveText("agua");
  await expect(page.locator(".dictionary-entry .dictionary-translation")).toHaveText("вода́");

  const audioResponse = page.waitForResponse((response) => response.url().includes("/audio/ru/") && response.status() === 206);
  await page.locator(".dictionary-entry .speak-btn").click();
  await audioResponse;
  await expect(page.locator(".dictionary-entry .speak-btn")).toHaveClass(/is-playing/);
  await page.locator(".dictionary-deck-btn").click();
  await expect(page.locator(".dictionary-deck-btn")).toContainText("En tu mazo");
  expect((await readState(page)).progress.cards["w0088"]).toBeDefined();

  await page.getByRole("button", { name: /Русский → Español/ }).click();
  await expect(page.locator(".dictionary-result-bar")).toContainText("1300 entradas encontradas");
  await page.locator("#dictionary-search").fill("вода");
  await expect(page.locator(".dictionary-result-bar")).toContainText("1 entrada encontrada para «вода»");
  await expect(page.locator(".dictionary-entry .dictionary-headword")).toHaveText("вода́");
  await expect(page.locator(".dictionary-entry .dictionary-translation")).toHaveText("agua");
  await page.screenshot({ path: "screenshots/e2e-diccionario.png", fullPage: false });
  expect(pageErrors).toEqual([]);
});

test("la guía incluye el PDF de 24 semanas y enlaces a los recursos", async ({ page, request }) => {
  await onboard(page);
  await page.locator('.side-link[data-nav="guide"]').click();
  await expect(page.locator(".guide-page")).toBeVisible();
  await expect(page.locator(".principles-grid .principle-card")).toHaveCount(8);
  await expect(page.locator(".weekly-grid .weekly-card")).toHaveCount(7);
  await expect(page.locator('a[href*="youtube.com/playlist"]')).toHaveCount(4);
  const pdfLink = page.locator('a[href="./guia_ruso_24_semanas.pdf"]');
  await expect(pdfLink).toBeVisible();
  const response = await request.get("/guia_ruso_24_semanas.pdf");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("pdf");
  await settle(page);
  await page.screenshot({ path: "screenshots/e2e-guia.png", fullPage: true });
});

test("ajustes: cambia nombre y meta, y el reinicio pide confirmación", async ({ page }) => {
  await onboard(page);
  await page.locator(".side-profile").click();
  const dialog = page.locator("dialog.modal");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("#settings-name")).toHaveAttribute("autocomplete", "off");
  await expect(dialog.locator("#settings-name")).toHaveAttribute("name", "nickname");
  await dialog.locator("#settings-name").fill("Fran");
  await dialog.locator(".settings-goal").first().click();
  await expect(dialog.locator('.settings-goal input[value="20"]')).toBeChecked();
  await dialog.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".home-greeting")).toContainText("Fran");
  let state = await readState(page);
  expect(state.profile.dailyGoal).toBe(20);

  await page.locator(".side-profile").click();
  await dialog.getByRole("button", { name: /Borrar progreso/ }).click();
  await expect(dialog).toContainText("¿Seguro? No se puede deshacer.");
  await dialog.getByRole("button", { name: "No, conservar" }).click();
  await expect(dialog).not.toContainText("¿Seguro?");
  await dialog.getByRole("button", { name: /Borrar progreso/ }).click();
  await dialog.getByRole("button", { name: /Sí, borrar todo/ }).click();
  await expect(page.locator(".onboarding")).toBeVisible();
  state = await readState(page);
  expect(state.profile.onboarded).toBe(false);
});

test.describe("móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("onboarding, navegación inferior y páginas sin desbordamiento horizontal", async ({ page }) => {
    await onboard(page, "Alex");
    await expect(page.locator(".mobile-header")).toBeVisible();
    await expect(page.locator(".mobile-nav")).toBeVisible();
    await expect(page.locator(".sidebar")).toBeHidden();
    await page.screenshot({ path: "screenshots/e2e-mobile-home.png", fullPage: true });

    const routes = ["/", "/#/ruta", "/#/semana/1", "/#/repaso", "/#/vocabulario", "/#/diccionario", "/#/progreso", "/#/guia"];
    for (const route of routes) {
      await page.goto(route);
      await page.waitForTimeout(600);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(metrics.scrollWidth, `Desborda en ${route}`).toBeLessThanOrEqual(metrics.innerWidth + 1);
    }

    await page.goto("/#/ruta");
    await expect(page.locator(".path-page")).toBeVisible();
    await page.screenshot({ path: "screenshots/e2e-mobile-ruta.png", fullPage: false });

    await page.goto("/#/leccion/1");
    await expect(page.locator(".lesson-screen")).toBeVisible();
    await expect(page.locator(".lesson-check-btn")).toBeDisabled();
    const option = page.locator(".option-text").first();
    await option.click();
    await expect(page.getByTestId("lesson-check")).toBeEnabled();
    await page.screenshot({ path: "screenshots/e2e-mobile-leccion.png", fullPage: false });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("un nombre largo no desborda el inicio", async ({ page }) => {
    await onboard(page, "Wolfeschlegelsteinhausenbergerdorff");
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1);
    await expect(page.locator(".home-greeting")).toContainText("Wolfeschlegelsteinhausenbergerdorff");
  });
});

test("recorrido de datos: las 48 semanas tienen ids únicos y total de retos esperado", async () => {
  const ids = new Set<string>();
  for (const week of WEEKS) {
    for (const exercise of week.exercises) {
      expect(ids.has(exercise.id)).toBe(false);
      ids.add(exercise.id);
    }
  }
  expect(WEEKS).toHaveLength(48);
  expect(WEEKS[24].id).toBe(25);
  expect(WEEKS[47].id).toBe(48);
  expect(ids.size).toBe(WEEKS.reduce((total, week) => total + week.exercises.length, 0));
});
