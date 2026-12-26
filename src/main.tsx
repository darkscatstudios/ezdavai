import "@fontsource-variable/manrope";
import "@fontsource-variable/unbounded";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { AppStateProvider } from "./state/AppStateProvider";
import "./styles.css";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const { protocol, hostname } = window.location;
  // wails.localhost no admite service workers; dentro de Wails los assets ya van embebidos.
  const supportsServiceWorker = protocol === "https:" || hostname === "127.0.0.1" || hostname === "localhost";
  if (supportsServiceWorker) {
    window.addEventListener("load", () => {
      void navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {});
    });
  }
}

document.getElementById("seo-landing")?.remove();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppStateProvider>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
