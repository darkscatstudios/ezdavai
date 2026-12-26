/** Utilidades de fecha en hora local del navegador. */

export function dayKey(timestamp: number = Date.now()): string {
  const d = new Date(timestamp);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function previousDayKey(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  date.setDate(date.getDate() - 1);
  return dayKey(date.getTime());
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return dayKey(date.getTime());
}

const WEEKDAYS = ["D", "L", "M", "X", "J", "V", "S"];

export function weekdayLetter(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return WEEKDAYS[new Date(y, m - 1, d, 12).getDay()];
}

export function humanDate(timestamp: number = Date.now()): string {
  return new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" }).format(
    new Date(timestamp),
  );
}

export function humanMonthYear(timestamp: number = Date.now()): string {
  return new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(new Date(timestamp));
}

export function greetingForHour(timestamp: number = Date.now()): string {
  const hour = new Date(timestamp).getHours();
  if (hour < 6) return "Buenas noches";
  if (hour < 13) return "Buenos días";
  if (hour < 20) return "Buenas tardes";
  return "Buenas noches";
}

export function relativeDayLabel(timestamp: number, now: number = Date.now()): string {
  const diff = timestamp - now;
  const days = Math.round(diff / 86_400_000);
  if (days <= 0) return "ahora";
  if (days === 1) return "mañana";
  if (days < 7) return `en ${days} días`;
  if (days < 30) return `en ${Math.round(days / 7)} sem.`;
  return `en ${Math.round(days / 30)} meses`;
}
