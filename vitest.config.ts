import { defineConfig } from "vitest/config";

// Las pruebas de navegador viven en e2e/ y las ejecuta Playwright, no Vitest.
export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
  },
});
