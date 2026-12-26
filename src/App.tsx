import { useEffect, useState, type ReactNode } from "react";
import { AppShell } from "./components/AppShell";
import { SettingsDialog } from "./components/SettingsDialog";
import { DictionaryPage } from "./pages/DictionaryPage";
import { GuidePage } from "./pages/GuidePage";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { PathPage } from "./pages/PathPage";
import { ProgressPage } from "./pages/ProgressPage";
import { ReviewPage } from "./pages/ReviewPage";
import { VocabularyPage } from "./pages/VocabularyPage";
import { WeekPage } from "./pages/WeekPage";
import { useHashRoute } from "./lib/router";
import { useApp } from "./state/AppStateProvider";
import { getWeek } from "./data/course";

export function App() {
  const { state } = useApp();
  const route = useHashRoute();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const titles: Record<string, string> = {
      home: "Hoy",
      path: "La ruta",
      review: "Repaso",
      vocab: "Vocabulario",
      dictionary: "Diccionario",
      progress: "Progreso",
      guide: "Cómo estudiar",
      week: route.page === "week" && route.weekId ? `Semana ${route.weekId}` : "Ruta",
      lesson: route.page === "lesson" && route.weekId ? `Lección · Semana ${route.weekId}` : "Lección",
    };
    document.title = `${titles[route.page] ?? "Ruso desde cero"} · ezdavai`;
  }, [route.page, route.weekId]);

  if (!state.profile.onboarded) {
    return <OnboardingPage />;
  }

  if (route.page === "lesson" && route.weekId) {
    // La lección es una experiencia a pantalla completa: no lleva barra lateral.
    getWeek(route.weekId);
    return <LessonPage key={route.weekId} weekId={route.weekId} />;
  }

  let content: ReactNode;
  switch (route.page) {
    case "path":
      content = <PathPage />;
      break;
    case "week":
      content = route.weekId ? <WeekPage weekId={route.weekId} /> : <PathPage />;
      break;
    case "review":
      content = <ReviewPage />;
      break;
    case "vocab":
      content = <VocabularyPage />;
      break;
    case "dictionary":
      content = <DictionaryPage />;
      break;
    case "progress":
      content = <ProgressPage />;
      break;
    case "guide":
      content = <GuidePage />;
      break;
    case "home":
    default:
      content = <HomePage />;
      break;
  }

  return (
    <>
      <AppShell route={route} onOpenSettings={() => setSettingsOpen(true)}>
        {content}
      </AppShell>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
