import { addDays, todayISO, weekdayIndex } from "@/lib/dates";

export type ViewId = "habits" | "tasks" | "calendar" | "routines" | "challenges" | "stats" | "account" | "settings";
export type BuddyTheme = "yellow" | "pink" | "sky" | "mint";

export type Stack = { id: string; name: string; emoji: string };
export type Habit = { id: string; stackId: string; name: string; tag: string };
export type Task = { id: string; name: string; done: boolean };

export type DashSettings = {
  morningPing: boolean;
  morningTime: string;
  autoFreeze: boolean;
  sundayRecap: boolean;
  buddyTheme: BuddyTheme;
};

export type DashData = {
  stacks: Stack[];
  habits: Habit[];
  tasks: Task[];
  checks: Record<string, string[]>;
  freezes: string[];
  shields: number;
  pixels: Record<string, number>;
  settings: DashSettings;
};

const KEY = "heytick_dash_v1";

export const TAGS = ["2 min", "focus", "energy", "calm"];

export const MICRO_HABITS = [
  "drink a glass of water",
  "roll your shoulders back",
  "look out a window for one minute",
  "write one honest sentence",
  "take ten slow breaths",
  "stretch your wrists",
  "step outside the door",
  "put your phone face down",
];

export function seed(): DashData {
  const today = todayISO();
  const checks: Record<string, string[]> = {};
  for (let offset = 1; offset <= 12; offset += 1) {
    checks[addDays(today, -offset)] = ["water", "bed"];
  }
  return {
    stacks: [
      { id: "morning", name: "Morning", emoji: "" },
      { id: "gym", name: "Gym", emoji: "" },
      { id: "focus", name: "Deep work", emoji: "" },
      { id: "sleep", name: "Sleep", emoji: "" },
    ],
    tasks: [
      { id: "t1", name: "Reply to two messages", done: false },
      { id: "t2", name: "Set tomorrow's clothes out", done: true },
      { id: "t3", name: "Plan the deep-work block", done: false },
    ],
    habits: [
      { id: "water", stackId: "morning", name: "drink water", tag: "2 min" },
      { id: "bed", stackId: "morning", name: "make the bed", tag: "energy" },
      { id: "read", stackId: "morning", name: "read two pages", tag: "focus" },
      { id: "walk", stackId: "gym", name: "walk the block", tag: "energy" },
      { id: "block", stackId: "focus", name: "one deep-work block", tag: "focus" },
      { id: "phone", stackId: "sleep", name: "phone in another room", tag: "calm" },
    ],
    checks,
    freezes: [],
    shields: 2,
    pixels: {},
    settings: {
      morningPing: true,
      morningTime: "08:00",
      autoFreeze: true,
      sundayRecap: false,
      buddyTheme: "yellow",
    },
  };
}

function normalize(raw: Partial<DashData> | null): DashData {
  const base = seed();
  if (!raw || !Array.isArray(raw.stacks) || !Array.isArray(raw.habits)) return base;
  return {
    stacks: raw.stacks.length ? raw.stacks : base.stacks,
    habits: raw.habits,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : base.tasks,
    checks: raw.checks && typeof raw.checks === "object" ? raw.checks : {},
    freezes: Array.isArray(raw.freezes) ? raw.freezes : [],
    shields: typeof raw.shields === "number" ? raw.shields : 2,
    pixels: raw.pixels && typeof raw.pixels === "object" ? raw.pixels : {},
    settings: { ...base.settings, ...(raw.settings || {}) },
  };
}

export function loadDash(): DashData {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return seed();
    return normalize(JSON.parse(raw) as Partial<DashData>);
  } catch {
    return seed();
  }
}

export function saveDash(data: DashData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(data));
}

export function resetDash() {
  const next = seed();
  saveDash(next);
  return next;
}

export function mondayOf(iso: string) {
  const index = weekdayIndex(iso);
  const offset = index === 0 ? -6 : 1 - index;
  return addDays(iso, offset);
}

export function dayKept(data: DashData, iso: string) {
  if (data.freezes.includes(iso)) return true;
  return (data.checks[iso] || []).length > 0;
}

export function currentStreak(data: DashData, today = todayISO()) {
  let cursor = dayKept(data, today) ? today : addDays(today, -1);
  let count = 0;
  while (dayKept(data, cursor) && count < 500) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreak(data: DashData, today = todayISO()) {
  let best = 0;
  let run = 0;
  for (let offset = -180; offset <= 0; offset += 1) {
    if (dayKept(data, addDays(today, offset))) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return Math.max(best, currentStreak(data, today));
}

export function isChecked(data: DashData, date: string, habitId: string) {
  return (data.checks[date] || []).includes(habitId);
}

export function stackProgress(data: DashData, stackId: string, date: string) {
  const habits = data.habits.filter((habit) => habit.stackId === stackId);
  const done = habits.filter((habit) => isChecked(data, date, habit.id)).length;
  return { done, total: habits.length };
}

export function weeklyScore(data: DashData, today = todayISO()) {
  const start = mondayOf(today);
  const habits = data.habits.length;
  if (!habits) return 0;
  let done = 0;
  for (let index = 0; index < 7; index += 1) {
    const date = addDays(start, index);
    done += (data.checks[date] || []).filter((id) => data.habits.some((habit) => habit.id === id)).length;
  }
  return Math.round((done / (habits * 7)) * 100);
}

export function toggleCheck(data: DashData, date: string, habitId: string): DashData {
  const current = new Set(data.checks[date] || []);
  if (current.has(habitId)) current.delete(habitId);
  else current.add(habitId);
  return { ...data, checks: { ...data.checks, [date]: [...current] } };
}

export function pixelValue(data: DashData, date: string, habitId: string | "all") {
  const key = `${habitId}:${date}`;
  if (key in data.pixels) return data.pixels[key];
  if (habitId === "all") {
    if (!data.habits.length) return 0;
    const done = (data.checks[date] || []).length;
    if (!done) return 0;
    if (done >= data.habits.length) return 3;
    if (done >= Math.ceil(data.habits.length / 2)) return 2;
    return 1;
  }
  return isChecked(data, date, habitId) ? 3 : 0;
}

export function cyclePixel(data: DashData, date: string, habitId: string | "all"): DashData {
  const key = `${habitId}:${date}`;
  const next = (pixelValue(data, date, habitId) + 1) % 4;
  return { ...data, pixels: { ...data.pixels, [key]: next } };
}

export function toCsv(data: DashData) {
  const lines = ["date,habit,stack,done"];
  const dates = Object.keys(data.checks).sort();
  for (const date of dates) {
    for (const habit of data.habits) {
      const stack = data.stacks.find((item) => item.id === habit.stackId)?.name || "";
      const done = (data.checks[date] || []).includes(habit.id) ? "yes" : "no";
      lines.push(`${date},"${habit.name.replaceAll('"', '""')}",${stack},${done}`);
    }
  }
  return lines.join("\n");
}

export function viewFromHash(hash: string): ViewId {
  const raw = hash.replace("#", "");
  if (raw === "tasks") return "tasks";
  if (raw === "calendar" || raw === "weekly" || raw === "year" || raw === "pixels") return "calendar";
  if (raw === "routines") return "routines";
  if (raw === "challenges") return "challenges";
  if (raw === "stats" || raw === "progress") return "stats";
  if (raw === "account") return "account";
  if (raw === "settings") return "settings";
  return "habits";
}
