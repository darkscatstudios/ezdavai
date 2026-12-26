import { expect, test } from "@playwright/test";

test("SEO: robots, sitemap y diccionarios estáticos rastreables", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap: https://darkscatstudios.github.io/ezdavai/sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain("<loc>https://darkscatstudios.github.io/ezdavai/</loc>");
  expect(sitemapText).toContain("<loc>https://darkscatstudios.github.io/ezdavai/diccionario/</loc>");
  expect(sitemapText).toContain("<loc>https://darkscatstudios.github.io/ezdavai/diccionario/ruso-espanol/</loc>");

  const pages: Array<{ path: string; heading: string; query: string; found: string; translation: string }> = [
    {
      path: "/diccionario/",
      heading: "Diccionario español–ruso",
      query: "agua",
      found: "agua",
      translation: "вода́",
    },
    {
      path: "/diccionario/ruso-espanol/",
      heading: "Diccionario ruso–español",
      query: "вода",
      found: "вода́",
      translation: "agua",
    },
  ];

  for (const item of pages) {
    const response = await page.goto(item.path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText(item.heading);
    await expect(page.locator(".entry")).toHaveCount(1300);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Diccionario/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://darkscatstudios.github.io/ezdavai${item.path}`,
    );
    await expect(page.locator(".entry").filter({ hasText: item.found }).first()).toBeVisible();
    await page.locator("#q").fill(item.query);
    await expect(page.locator(".count")).toContainText("1");
    await expect(page.locator(".entry:not([hidden])")).toHaveCount(1);
    await expect(page.locator(".entry:not([hidden]) .headword")).toHaveText(item.found);
    await expect(page.locator(".entry:not([hidden]) .translation")).toHaveText(item.translation);
  }
});
