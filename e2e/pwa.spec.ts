import { expect, test } from "@playwright/test";

test("PWA: manifest válido, service worker activo y app disponible sin red", async ({ page, context, request }) => {
  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.short_name).toBe("ezdavai");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(["192x192", "512x512", "512x512"]);

  await page.goto("/");
  await expect(page.locator(".onboarding")).toBeVisible();
  const sw = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true });
        window.setTimeout(resolve, 4000);
      });
    }
    const cacheKeys = await caches.keys();
    const cachedUrls = cacheKeys.length > 0
      ? (await (await caches.open(cacheKeys[0])).keys()).map((entry) => entry.url)
      : [];
    return {
      active: Boolean(registration.active),
      controlling: Boolean(navigator.serviceWorker.controller),
      cacheHasPdf: cachedUrls.some((url) => url.includes(".pdf")),
      cacheHasMp3: cachedUrls.some((url) => url.includes("/audio/ru/") && url.includes(".mp3")),
    };
  });
  expect(sw.active).toBe(true);
  expect(sw.controlling).toBe(true);
  expect(sw.cacheHasPdf).toBe(true);
  expect(sw.cacheHasMp3).toBe(true);

  await page.getByRole("button", { name: /Empezar/ }).click();
  await page.locator("#onboarding-name").fill("Francisco");
  await page.getByRole("button", { name: /Crear mi ruta/ }).click();
  await expect(page.locator(".home-page")).toBeVisible();

  await context.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".home-page")).toBeVisible();
  await expect(page.locator(".home-greeting")).toContainText("Francisco");
  expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  const uncachedFetch = await page.evaluate(() =>
    fetch("/__archivo_que_no_existe__").then(() => "respondió").catch(() => "red-bloqueada"),
  );
  expect(uncachedFetch).toBe("red-bloqueada");

  await page.evaluate(() => {
    window.location.hash = "#/guia";
  });
  await expect(page.locator(".guide-page")).toBeVisible();
  await expect(page.locator('a[href="./guia_ruso_24_semanas.pdf"]')).toHaveCount(1);
  await context.setOffline(false);
});
