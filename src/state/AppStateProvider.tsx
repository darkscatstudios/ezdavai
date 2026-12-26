import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { createInitialState, hydrateState, reducer, type AppAction } from "./reducer";
import type { AppState } from "./types";

export const STORAGE_KEY = "davai:ruso-desde-cero:v1";

interface AppStateContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function loadInitialState(): AppState {
  if (typeof window === "undefined") return createInitialState(Date.now());
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState(Date.now());
    return hydrateState(JSON.parse(raw), Date.now());
  } catch {
    return createInitialState(Date.now());
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // El aprendizaje sigue funcionando en memoria aunque el navegador bloquee localStorage.
    }
  }, [state]);

  return <AppStateContext.Provider value={{ state, dispatch }}>{children}</AppStateContext.Provider>;
}

export function useApp(): AppStateContextValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useApp debe usarse dentro de AppStateProvider");
  return value;
}
