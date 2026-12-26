import { useEffect, useState } from "react";
import { WEEKS } from "../data/course";

export type RoutePage = "home" | "path" | "week" | "lesson" | "review" | "vocab" | "dictionary" | "progress" | "guide";

export interface AppRoute {
  page: RoutePage;
  weekId?: number;
  hash: string;
}

export function parseRoute(hash: string): AppRoute {
  const clean = hash.replace(/^#\/?/, "").split("?")[0].trim();
  if (clean === "" || clean === "inicio") return { page: "home", hash };
  if (clean === "ruta") return { page: "path", hash };
  if (clean === "repaso") return { page: "review", hash };
  if (clean === "vocabulario") return { page: "vocab", hash };
  if (clean === "diccionario") return { page: "dictionary", hash };
  if (clean === "progreso") return { page: "progress", hash };
  if (clean === "guia") return { page: "guide", hash };
  const parts = clean.split("/").filter(Boolean);
  if ((parts[0] === "semana" || parts[0] === "leccion") && parts[1]) {
    const weekId = Number(parts[1]);
    if (Number.isInteger(weekId) && weekId >= 1 && weekId <= WEEKS.length) {
      return { page: parts[0] === "semana" ? "week" : "lesson", weekId, hash };
    }
  }
  return { page: "home", hash };
}

export function routeHash(route: AppRoute): string {
  switch (route.page) {
    case "home":
      return "#/inicio";
    case "path":
      return "#/ruta";
    case "week":
      return `#/semana/${route.weekId}`;
    case "lesson":
      return `#/leccion/${route.weekId}`;
    case "review":
      return "#/repaso";
    case "vocab":
      return "#/vocabulario";
    case "dictionary":
      return "#/diccionario";
    case "progress":
      return "#/progreso";
    case "guide":
      return "#/guia";
  }
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(typeof window === "undefined" ? "" : window.location.hash),
  );
  useEffect(() => {
    const handleChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    if (!window.location.hash) window.history.replaceState(null, "", "#/inicio");
    handleChange();
    window.addEventListener("hashchange", handleChange);
    return () => window.removeEventListener("hashchange", handleChange);
  }, []);
  return route;
}

export function navigate(path: string) {
  const target = path.startsWith("#") ? path : `#/${path.replace(/^\/+/, "")}`;
  if (window.location.hash === target) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    window.location.hash = target;
  }
}
