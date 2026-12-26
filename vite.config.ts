import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: null,
      includeAssets: ["guia_ruso_24_semanas.pdf", "icons/apple-touch-icon.png"],
      manifest: {
        name: "ezdavai · Ruso desde cero",
        short_name: "ezdavai",
        description: "Aprende ruso desde cero: 48 semanas A1 y A2, diccionario bilingüe, micro-lecciones y repaso espaciado.",
        lang: "es",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#f4eee2",
        theme_color: "#102b40",
        categories: ["education", "productivity"],
        shortcuts: [
          { name: "Diccionario español-ruso", short_name: "Diccionario", url: "./#/diccionario" },
        ],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,pdf,webmanifest,mp3}"],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        navigateFallback: "index.html",
      },
    }),
  ],
  base: "./",
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
});
