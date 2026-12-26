import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

// axe-core se inyecta en la página; no se envía ningún dato a ningún servicio.
const AXE_SOURCE = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

interface ViolationSummary {
  id: string;
  impact: string | null;
  help: string;
  nodes: string[];
}

async function audit(page: Page, screen: string) {
  const axeAlreadyLoaded = await page.evaluate(() => "axe" in window);
  if (!axeAlreadyLoaded) await page.addScriptTag({ content: AXE_SOURCE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: { run: (context: Document, options: object) => Promise<{ violations: ViolationSummary[] }> } }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] },
    });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact ?? null,
      help: violation.help,
      nodes: violation.nodes.slice(0, 3),
    }));
  });
  expect(violations, `Axe encontró violaciones en ${screen}: ${JSON.stringify(violations, null, 2)}`).toEqual([]);
}

test("accesibilidad: onboarding, páginas, ajustes, lección y repaso sin violaciones de axe", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.waitForTimeout(500);
  await audit(page, "onboarding, paso 1");
  await page.getByRole("button", { name: /Empezar/ }).click();
  await page.locator("#onboarding-name").waitFor();
  await page.waitForTimeout(350);
  await audit(page, "onboarding, paso 2");
  await page.locator("#onboarding-name").fill("Francisco");
  await page.getByRole("button", { name: /Crear mi ruta/ }).click();
  await expect(page.locator(".home-page")).toBeVisible();
  await page.waitForTimeout(500);
  await audit(page, "Hoy");

  const pages: Array<[string, string, string]> = [
    ["#/ruta", ".path-page", "Ruta"],
    ["#/semana/1", ".week-page", "Semana 1"],
    ["#/repaso", ".review-page", "Repaso"],
    ["#/vocabulario", ".vocab-page", "Vocabulario"],
    ["#/diccionario", ".dictionary-page", "Diccionario"],
    ["#/progreso", ".progress-page", "Progreso"],
    ["#/guia", ".guide-page", "Guía"],
  ];
  for (const [hash, selector, label] of pages) {
    await page.evaluate((target) => {
      window.location.hash = target;
    }, hash);
    await expect(page.locator(selector)).toBeVisible();
    await page.waitForTimeout(450);
    await audit(page, label);
  }

  await page.locator(".side-profile").click();
  await expect(page.locator("dialog.modal")).toBeVisible();
  await page.waitForTimeout(300);
  await audit(page, "Ajustes");
  await page.locator("dialog.modal").getByRole("button", { name: "Cerrar" }).click();

  await page.evaluate(() => {
    window.location.hash = "#/leccion/1";
  });
  await expect(page.locator(".lesson-screen")).toBeVisible();
  await page.waitForTimeout(350);
  await audit(page, "Lección, pregunta");
  await page.locator(".option-text").first().click();
  await page.getByTestId("lesson-check").click();
  await expect(page.getByTestId("lesson-continue")).toBeVisible();
  await page.waitForTimeout(300);
  await audit(page, "Lección, feedback");

  await page.evaluate(() => {
    window.location.hash = "#/repaso";
  });
  await expect(page.locator(".review-page")).toBeVisible();
  await page.getByTestId("review-start").click();
  await expect(page.locator(".review-session")).toBeVisible();
  await page.waitForTimeout(350);
  await audit(page, "Repaso, tarjeta sin revelar");
  await page.getByTestId("review-reveal").click();
  await expect(page.locator(".review-meaning")).toBeVisible();
  await page.waitForTimeout(350);
  await audit(page, "Repaso, tarjeta revelada");
});
