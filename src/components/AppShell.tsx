import {
  BookA,
  BookOpen,
  ChartNoAxesColumn,
  Compass,
  Flame,
  House,
  Map,
  RefreshCw,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";
import { goalOptionFor } from "../data/goalOptions";
import { dueCards } from "../lib/srs";
import { currentStreak, levelForXp, todayActivity, totalXp } from "../lib/stats";
import type { AppRoute } from "../lib/router";
import { useApp } from "../state/AppStateProvider";
import { Brand } from "./Brand";
import { ProgressRing } from "./ProgressRing";

const NAV = [
  { key: "home", label: "Hoy", shortLabel: "Hoy", href: "#/inicio", icon: House },
  { key: "path", label: "Ruta", shortLabel: "Ruta", href: "#/ruta", icon: Map },
  { key: "review", label: "Repaso", shortLabel: "Repaso", href: "#/repaso", icon: RefreshCw },
  { key: "vocab", label: "Vocabulario", shortLabel: "Vocab.", href: "#/vocabulario", icon: BookOpen },
  { key: "dictionary", label: "Diccionario", shortLabel: "Diccion.", href: "#/diccionario", icon: BookA },
  { key: "progress", label: "Progreso", shortLabel: "Progreso", href: "#/progreso", icon: ChartNoAxesColumn },
  { key: "guide", label: "Guía", shortLabel: "Guía", href: "#/guia", icon: Compass },
] as const;

function activeNavKey(route: AppRoute): string {
  if (route.page === "week" || route.page === "lesson") return "path";
  return route.page;
}

function initialOf(name: string): string {
  const trimmed = name.trim();
  return trimmed ? Array.from(trimmed)[0].toUpperCase() : "Р";
}

interface ShellProps {
  route: AppRoute;
  onOpenSettings: () => void;
  children: ReactNode;
}

export function AppShell({ route, onOpenSettings, children }: ShellProps) {
  const { state } = useApp();
  const now = Date.now();
  const active = activeNavKey(route);
  const goal = goalOptionFor(state.profile.dailyGoal);
  const today = todayActivity(state, now);
  const goalProgress = Math.min(1, today.xp / state.profile.dailyGoal);
  const due = dueCards(state.progress.cards, now).length;
  const streak = currentStreak(state.progress.activity, now);
  const xp = totalXp(state);
  const level = levelForXp(xp);
  const displayName = state.profile.name.trim() || "tu ruta";

  return (
    <div className="app-shell">
      <button
        type="button"
        className="skip-link"
        onClick={() => {
          const main = document.getElementById("main");
          main?.focus();
          main?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        Saltar al contenido
      </button>

      <aside className="sidebar" aria-label="Navegación principal">
        <a href="#/inicio" className="sidebar-brand-link">
          <Brand variant="light" />
        </a>

        <nav className="side-nav" aria-label="Secciones">
          {NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <a
                key={item.key}
                href={item.href}
                className={`side-link${isActive ? " is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                data-nav={item.key}
              >
                <Icon size={19} strokeWidth={2.2} aria-hidden="true" />
                <span>{item.label}</span>
                {item.key === "review" && due > 0 && (
                  <span className="nav-badge" aria-label={`${due} tarjetas para repasar`}>
                    {due > 99 ? "99+" : due}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        <div className="sidebar-spacer" />

        <section className="side-goal" aria-label="Meta diaria">
          <ProgressRing
            value={goalProgress}
            size={48}
            stroke={5}
            color="var(--gold)"
            track="rgba(255,255,255,.16)"
            label={`Meta de hoy: ${today.xp} de ${state.profile.dailyGoal} XP`}
          >
            <Flame size={19} color="var(--gold)" aria-hidden="true" />
          </ProgressRing>
          <div className="side-goal-copy">
            <span className="side-goal-label">Meta de hoy</span>
            <strong>
              {today.xp} <span>/ {state.profile.dailyGoal} XP</span>
            </strong>
            <span className="side-goal-small">{goal.minutes} min · {goal.label}</span>
          </div>
        </section>

        <button type="button" className="side-profile" onClick={onOpenSettings}>
          <span className="avatar" aria-hidden="true">
            {initialOf(state.profile.name)}
          </span>
          <span className="side-profile-copy">
            <strong>{state.profile.name.trim() || "Mi perfil"}</strong>
            <span>
              Nivel {level.index + 1} · {level.title}
            </span>
          </span>
          <Settings size={17} aria-hidden="true" />
          <span className="sr-only">Abrir perfil y ajustes</span>
        </button>
      </aside>

      <header className="mobile-header">
        <a href="#/inicio" className="mobile-brand-link">
          <Brand variant="dark" small showSub={false} />
        </a>
        <div className="mobile-header-actions">
          <span className="streak-chip" title="Racha de días seguidos">
            <Flame size={16} aria-hidden="true" />
            {streak}
          </span>
          <button type="button" className="icon-btn mobile-settings" onClick={onOpenSettings} aria-label="Abrir perfil y ajustes">
            <Settings size={18} aria-hidden="true" />
          </button>
        </div>
      </header>

      <main id="main" className="main" tabIndex={-1}>
        <div key={route.hash} className="page-enter">
          {children}
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Navegación principal">
        {NAV.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <a
              key={item.key}
              href={item.href}
              className={`mobile-link${isActive ? " is-active" : ""}`}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              data-nav-mobile={item.key}
            >
              <span className="mobile-icon-wrap">
                <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
                {item.key === "review" && due > 0 && <span className="mobile-dot" aria-hidden="true" />}
              </span>
              <span className="mobile-label-full" aria-hidden="true">{item.label}</span>
              <span className="mobile-label-short" aria-hidden="true">{item.shortLabel}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
