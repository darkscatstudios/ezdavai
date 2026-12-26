import rawWeeks from "./weeks-25-48.json";
import { defineA2Week } from "./a2";
import type { Week, WeekInput } from "./types";

export const WEEKS_25_48: Week[] = (rawWeeks as unknown as WeekInput[]).map((week) => defineA2Week(week));
