import { addDays, diffDays, todayISO, weekdayIndex } from "@/lib/dates";

export type ViewId = "habits" | "tasks" | "calendar" | "routines" | "challenges" | "stats" | "account" | "settings";
export type BuddyTheme = "yellow" | "pink" | "sky" | "mint";

export type RoutineItem =
  | { id: string; kind: "habit"; habitId: string; time?: string }
  | { id: string; kind: "task"; taskId: string; time?: string };
export type Stack = { id: string; name: string; emoji: string; days: number[]; time: string; items: RoutineItem[] };
export type Habit = { id: string; stackId: string; name: string; tag: string };
export type TaskPriority = 0 | 1 | 2;
export type Task = {
  id: string;
  name: string;
  done: boolean;
  due: string | null;
  time: string | null;
  priority: TaskPriority | null;
  tag: string | null;
  habitId: string | null;
  focus: boolean;
  createdAt: number;
  order: number;
};

export type ThemeChoice = "light" | "dark" | "system";
export type LandingPage = "habits" | "tasks" | "calendar" | "stats";
export type ClockFormat = "12h" | "24h";

export type DashSettings = {
  morningPing: boolean;
  morningTime: string;
  autoFreeze: boolean;
  sundayRecap: boolean;
  buddyTheme: BuddyTheme;
  theme: ThemeChoice;
  dots: boolean;
  weekStart: 0 | 1;
  dayReset: string;
  landing: LandingPage;
  clock: ClockFormat;
  sound: boolean;
  celebrate: boolean;
  milestones: boolean;
  reduceMotion: boolean;
  timeZone: string;
};

export type ChallengeVisibility = "public" | "private";

export type Challenge = {
  id: string;
  name: string;
  goal: string;
  habitId: string | null;
  days: number;
  doneDays: number;
  visibility: ChallengeVisibility;
  host: boolean;
  joined: boolean;
  people: string[];
  invited: string[];
  scores: Record<string, number>;
  lastCheck: string | null;
  startedOn: string;
  log: string[];
};

export type ChallengeInvite = {
  id: string;
  name: string;
  goal: string;
  habitId: string | null;
  days: number;
  visibility: ChallengeVisibility;
  from: string;
  people: string[];
};

export type DashData = {
  stacks: Stack[];
  habits: Habit[];
  tasks: Task[];
  checks: Record<string, string[]>;
  skips: Record<string, string[]>;
  freezes: string[];
  shields: number;
  pixels: Record<string, number>;
  challenges: Challenge[];
  endedChallenges: string[];
  invites: ChallengeInvite[];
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
  const skips: Record<string, string[]> = { [addDays(today, -1)]: ["read"] };
  return {
    stacks: [
      {
        id: "morning",
        name: "Morning",
        emoji: "sun",
        days: [0, 1, 2, 3, 4, 5, 6],
        time: "08:00",
        items: [
          { id: "rh-water", kind: "habit", habitId: "water" },
          { id: "rh-bed", kind: "habit", habitId: "bed" },
          { id: "rh-read", kind: "habit", habitId: "read" },
        ],
      },
      {
        id: "gym",
        name: "Gym",
        emoji: "bolt",
        days: [1, 3, 5],
        time: "17:00",
        items: [{ id: "rh-walk", kind: "habit", habitId: "walk" }],
      },
      {
        id: "focus",
        name: "Deep work",
        emoji: "target",
        days: [1, 2, 3, 4, 5],
        time: "10:00",
        items: [
          { id: "rh-block", kind: "habit", habitId: "block" },
          { id: "rt-t3", kind: "task", taskId: "t3" },
        ],
      },
      {
        id: "sleep",
        name: "Sleep",
        emoji: "moon",
        days: [0, 1, 2, 3, 4, 5, 6],
        time: "22:00",
        items: [{ id: "rh-phone", kind: "habit", habitId: "phone" }],
      },
    ],
    tasks: [
      {
        id: "t3",
        name: "Plan the deep-work block",
        done: false,
        due: today,
        time: "10:00",
        priority: 2,
        tag: "focus",
        habitId: "block",
        focus: true,
        createdAt: 3,
        order: 0,
      },
      {
        id: "t1",
        name: "Reply to two messages",
        done: false,
        due: today,
        time: null,
        priority: 1,
        tag: null,
        habitId: null,
        focus: false,
        createdAt: 1,
        order: 1,
      },
      {
        id: "t2",
        name: "Set tomorrow's clothes out",
        done: true,
        due: addDays(today, -1),
        time: null,
        priority: 0,
        tag: null,
        habitId: null,
        focus: false,
        createdAt: 2,
        order: 2,
      },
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
    skips,
    freezes: [],
    shields: 2,
    pixels: {},
    challenges: [
      sampleChallenge(today, {
        id: "c-morning",
        name: "Morning crew",
        goal: "Show up for the morning stack",
        habitId: "water",
        days: 30,
        doneDays: 18,
        visibility: "private",
        host: true,
        joined: true,
        people: ["You", "Ava", "Noah"],
        invited: [],
        scores: { Ava: 19, Noah: 14 },
        ago: 18,
      }),
      sampleChallenge(today, {
        id: "c-pages",
        name: "Pages in public",
        goal: "Read two pages a day",
        habitId: "read",
        days: 14,
        doneDays: 4,
        visibility: "public",
        host: false,
        joined: true,
        people: ["You", "Mia", "Leo"],
        invited: [],
        scores: { Mia: 11, Leo: 7 },
        ago: 10,
      }),
      sampleChallenge(today, {
        id: "c-walk",
        name: "Block walk",
        goal: "Walk the block after lunch",
        habitId: "walk",
        days: 21,
        doneDays: 9,
        visibility: "public",
        host: false,
        joined: false,
        people: ["Priya", "Omar", "Jules"],
        invited: [],
        scores: { Priya: 16, Omar: 12, Jules: 9 },
        ago: 15,
      }),
      sampleChallenge(today, {
        id: "c-focus",
        name: "Deep work hour",
        goal: "One uninterrupted block",
        habitId: "block",
        days: 10,
        doneDays: 6,
        visibility: "public",
        host: false,
        joined: false,
        people: ["Sam", "Rae"],
        invited: [],
        scores: { Sam: 8, Rae: 5 },
        ago: 7,
      }),
      sampleChallenge(today, {
        id: "c-gym",
        name: "Gym 4x a week",
        goal: "Four sessions a week",
        habitId: "walk",
        days: 28,
        doneDays: 20,
        visibility: "public",
        host: true,
        joined: true,
        people: ["You", "Ava", "Noah"],
        invited: [],
        scores: { Ava: 24, Noah: 18 },
        ago: 28,
      }),
    ],
    endedChallenges: [],
    invites: [
      {
        id: "inv-phone",
        name: "Phone parking",
        goal: "Leave the phone in another room",
        habitId: "phone",
        days: 7,
        visibility: "private",
        from: "ravi",
        people: ["Ravi", "Noor"],
      },
    ],
    settings: {
      morningPing: true,
      morningTime: "08:00",
      autoFreeze: true,
      sundayRecap: false,
      buddyTheme: "yellow",
      theme: "light",
      dots: true,
      weekStart: 1,
      dayReset: "00:00",
      landing: "habits",
      clock: "12h",
      sound: true,
      celebrate: true,
      milestones: true,
      reduceMotion: false,
      timeZone: "Asia/Kolkata",
    },
  };
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{2}:\d{2}(?::\d{2})?$/;

export function normalizeTask(raw: Partial<Task> | null | undefined, index: number): Task | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const priority: TaskPriority | null = raw.priority === 0 || raw.priority === 1 || raw.priority === 2 ? raw.priority : null;
  return {
    id: raw.id,
    name: raw.name.trim(),
    done: Boolean(raw.done),
    due: typeof raw.due === "string" && ISO_DAY.test(raw.due) ? raw.due : null,
    time: typeof raw.time === "string" && CLOCK.test(raw.time) ? raw.time.slice(0, 5) : null,
    priority,
    tag: typeof raw.tag === "string" && raw.tag.trim() ? raw.tag.trim() : null,
    habitId: typeof raw.habitId === "string" && raw.habitId ? raw.habitId : null,
    focus: Boolean(raw.focus),
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : index,
    order: typeof raw.order === "number" ? raw.order : index,
  };
}

function challengeEnd(start: string, days: number) {
  return addDays(start, Math.max(days, 1) - 1);
}

function elapsedDays(start: string, today: string, days: number) {
  if (today < start) return 0;
  const end = challengeEnd(start, days);
  return diffDays(start, today < end ? today : end) + 1;
}

function checkInLog(start: string, count: number) {
  return Array.from({ length: Math.max(0, count) }, (_, index) => addDays(start, index));
}

function sampleChallenge(
  today: string,
  challenge: Omit<Challenge, "startedOn" | "log" | "lastCheck"> & { ago: number },
): Challenge {
  const { ago, ...rest } = challenge;
  const startedOn = addDays(today, -ago);
  return { ...rest, startedOn, log: checkInLog(startedOn, rest.doneDays), lastCheck: null };
}

function normalizeChallenge(raw: Partial<Challenge> | null | undefined): Challenge | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const today = todayISO();
  const days = typeof raw.days === "number" && raw.days > 0 ? Math.round(raw.days) : 7;
  const reported = typeof raw.doneDays === "number" && raw.doneDays > 0 ? Math.min(Math.round(raw.doneDays), days) : 0;
  const startedOn = typeof raw.startedOn === "string" && ISO_DAY.test(raw.startedOn) ? raw.startedOn : addDays(today, -Math.min(reported, Math.max(days - 1, 0)));
  const elapsed = elapsedDays(startedOn, today, days);
  const end = challengeEnd(startedOn, days);
  let log: string[] | null = null;
  if (Array.isArray(raw.log)) {
    const dates = raw.log.filter((day): day is string => typeof day === "string" && ISO_DAY.test(day) && day >= startedOn && day <= end && day <= today);
    log = [...new Set(dates)].sort();
  }
  if (!log) {
    const checkedToday = raw.lastCheck === today && today >= startedOn && today <= end;
    const past = today >= startedOn && today <= end ? Math.max(0, elapsed - 1) : elapsed;
    const pastCount = Math.min(past, Math.max(0, Math.min(reported, elapsed) - (checkedToday ? 1 : 0)));
    log = checkInLog(startedOn, pastCount);
    if (checkedToday) log = [...log, today];
  }
  return {
    id: raw.id,
    name: raw.name.trim(),
    goal: typeof raw.goal === "string" ? raw.goal.trim() : "",
    habitId: typeof raw.habitId === "string" && raw.habitId ? raw.habitId : null,
    days,
    doneDays: log.length,
    visibility: raw.visibility === "private" ? "private" : "public",
    host: Boolean(raw.host),
    joined: Boolean(raw.joined),
    people: Array.isArray(raw.people) ? raw.people.filter((name): name is string => typeof name === "string" && Boolean(name.trim())) : [],
    invited: Array.isArray(raw.invited) ? raw.invited.filter((name): name is string => typeof name === "string" && Boolean(name.trim())) : [],
    scores: scoresFor(raw.id, raw.scores, Math.min(days, elapsed)),
    lastCheck: log.includes(today) ? today : null,
    startedOn,
    log,
  };
}

function scoresFor(id: string, raw: Challenge["scores"] | undefined, cap: number) {
  const source = raw && typeof raw === "object" ? raw : seed().challenges.find((challenge) => challenge.id === id)?.scores;
  const cleaned: Record<string, number> = {};
  if (!source) return cleaned;
  for (const [name, value] of Object.entries(source)) {
    if (name.trim() && typeof value === "number" && value >= 0) cleaned[name] = Math.min(cap, Math.round(value));
  }
  return cleaned;
}

function normalizeInvite(raw: Partial<ChallengeInvite> | null | undefined): ChallengeInvite | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const days = typeof raw.days === "number" && raw.days > 0 ? Math.round(raw.days) : 7;
  return {
    id: raw.id,
    name: raw.name.trim(),
    goal: typeof raw.goal === "string" ? raw.goal.trim() : "",
    habitId: typeof raw.habitId === "string" && raw.habitId ? raw.habitId : null,
    days,
    visibility: raw.visibility === "public" ? "public" : "private",
    from: typeof raw.from === "string" && raw.from.trim() ? raw.from.trim() : "someone",
    people: Array.isArray(raw.people) ? raw.people.filter((name): name is string => typeof name === "string" && Boolean(name.trim())) : [],
  };
}

const ROUTINE_DAYS: Record<string, number[]> = {
  gym: [1, 3, 5],
  focus: [1, 2, 3, 4, 5],
};
const ROUTINE_TIME: Record<string, string> = {
  gym: "17:00",
  focus: "10:00",
  sleep: "22:00",
};
const ROUTINE_ICON: Record<string, string> = {
  morning: "sun",
  gym: "bolt",
  focus: "target",
  sleep: "moon",
};

function normalizeStack(raw: Partial<Stack> | null | undefined, habits: Habit[], tasks: Task[], morning: string): Stack | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const days = Array.isArray(raw.days) ? raw.days.filter((day): day is number => typeof day === "number" && day >= 0 && day <= 6) : [];
  const time = typeof raw.time === "string" && CLOCK.test(raw.time) ? raw.time.slice(0, 5) : raw.id === "morning" ? morning || "08:00" : ROUTINE_TIME[raw.id] || "08:00";
  const emoji = typeof raw.emoji === "string" && raw.emoji.trim() ? raw.emoji.trim() : ROUTINE_ICON[raw.id] || "stack";
  const hadItems = Array.isArray(raw.items);
  const saved = hadItems ? raw.items!.filter((item): item is RoutineItem => Boolean(item) && (item.kind === "habit" || item.kind === "task") && typeof item.id === "string") : [];
  const stackHabits = habits.filter((habit) => habit.stackId === raw.id);
  const ordered: string[] = [];
  for (const item of saved) {
    if (item.kind === "habit" && stackHabits.some((habit) => habit.id === item.habitId) && !ordered.includes(item.habitId)) ordered.push(item.habitId);
  }
  for (const habit of stackHabits) if (!ordered.includes(habit.id)) ordered.push(habit.id);
  const items: RoutineItem[] = ordered.map((habitId) => ({ id: `rh-${habitId}`, kind: "habit", habitId }));
  if (hadItems) {
    for (const item of saved) {
      if (item.kind === "task" && tasks.some((task) => task.id === item.taskId) && !items.some((row) => row.kind === "task" && row.taskId === item.taskId)) items.push(item);
    }
  } else {
    for (const task of tasks) {
      if (task.habitId && ordered.includes(task.habitId)) items.push({ id: `rt-${task.id}`, kind: "task", taskId: task.id });
    }
  }
  return { id: raw.id, name: raw.name.trim(), emoji, days: days.length ? [...new Set(days)].sort((a, b) => a - b) : ROUTINE_DAYS[raw.id] || [0, 1, 2, 3, 4, 5, 6], time, items };
}

function withFinishedSample(current: Challenge[], samples: Challenge[], ended: string[]) {
  const finished = samples.find((challenge) => challenge.id === "c-gym");
  if (!finished || ended.includes(finished.id) || current.some((challenge) => challenge.id === finished.id)) return current;
  if (!current.some((challenge) => challenge.id === "c-morning" || challenge.id === "c-pages")) return current;
  return [...current, finished];
}

function normalize(raw: Partial<DashData> | null): DashData {
  const base = seed();
  if (!raw || !Array.isArray(raw.stacks) || !Array.isArray(raw.habits)) return base;
  const tasks = Array.isArray(raw.tasks)
    ? raw.tasks
        .map((task, index) => normalizeTask(task, index))
        .filter((task): task is Task => task !== null)
        .sort((a, b) => a.order - b.order || a.createdAt - b.createdAt)
    : base.tasks;
  let focusLeft = 3;
  const capped = tasks.map((task) => {
    if (!task.focus) return task;
    if (focusLeft > 0) {
      focusLeft -= 1;
      return task;
    }
    return { ...task, focus: false };
  });
  return {
    stacks: raw.stacks.length
      ? raw.stacks
          .map((stack) => normalizeStack(stack, raw.habits || [], capped, base.settings.morningTime))
          .filter((stack): stack is Stack => stack !== null)
      : base.stacks,
    habits: raw.habits,
    tasks: capped,
    checks: raw.checks && typeof raw.checks === "object" ? raw.checks : {},
    skips: raw.skips && typeof raw.skips === "object" ? raw.skips : {},
    freezes: Array.isArray(raw.freezes) ? raw.freezes : [],
    shields: typeof raw.shields === "number" ? raw.shields : 2,
    pixels: raw.pixels && typeof raw.pixels === "object" ? raw.pixels : {},
    endedChallenges: Array.isArray(raw.endedChallenges) ? raw.endedChallenges.filter((id): id is string => typeof id === "string") : [],
    challenges: withFinishedSample(
      Array.isArray(raw.challenges) ? raw.challenges.map((row) => normalizeChallenge(row)).filter((row): row is Challenge => row !== null) : base.challenges,
      base.challenges,
      Array.isArray(raw.endedChallenges) ? raw.endedChallenges.filter((id): id is string => typeof id === "string") : [],
    ),
    invites: Array.isArray(raw.invites) ? raw.invites.map((row) => normalizeInvite(row)).filter((row): row is ChallengeInvite => row !== null) : base.invites,
    settings: { ...base.settings, ...(raw.settings || {}) },
  };
}

export function parseDash(raw: unknown): DashData | null {
  if (!raw || typeof raw !== "object") return null;
  const data = raw as Partial<DashData>;
  if (!Array.isArray(data.habits) || !Array.isArray(data.stacks)) return null;
  return normalize(data);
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

export function clearProgress(data: DashData): DashData {
  return {
    ...data,
    checks: {},
    skips: {},
    freezes: [],
    tasks: data.tasks.map((task) => ({ ...task, done: false })),
  };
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

export function isSkipped(data: DashData, date: string, habitId: string) {
  return ((data.skips || {})[date] || []).includes(habitId);
}

function dropId(map: Record<string, string[]> | undefined, date: string, habitId: string) {
  const source = map || {};
  const next = new Set(source[date] || []);
  next.delete(habitId);
  return { ...source, [date]: [...next] };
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
  return { ...data, checks: { ...data.checks, [date]: [...current] }, skips: dropId(data.skips, date, habitId) };
}

export function toggleSkip(data: DashData, date: string, habitId: string): DashData {
  const current = new Set((data.skips || {})[date] || []);
  if (current.has(habitId)) current.delete(habitId);
  else current.add(habitId);
  return { ...data, checks: dropId(data.checks, date, habitId), skips: { ...(data.skips || {}), [date]: [...current] } };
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
      const done = (data.checks[date] || []).includes(habit.id) ? "yes" : (data.skips[date] || []).includes(habit.id) ? "skipped" : "no";
      lines.push(`${date},"${habit.name.replaceAll('"', '""')}",${stack},${done}`);
    }
  }
  return lines.join("\n");
}

export function challengeFromHash(hash: string) {
  const raw = decodeURIComponent(hash.replace(/^#/, ""));
  if (!raw.startsWith("challenges/")) return null;
  const id = raw.slice("challenges/".length).split("/")[0];
  return id || null;
}

export function viewFromHash(hash: string): ViewId {
  const raw = hash.replace("#", "");
  if (raw === "tasks") return "tasks";
  if (raw === "calendar") return "calendar";
  if (raw === "weekly" || raw === "year" || raw === "pixels") return "stats";
  if (raw === "routines") return "routines";
  if (raw === "challenges" || raw.startsWith("challenges/")) return "challenges";
  if (raw === "stats" || raw === "progress") return "stats";
  if (raw === "account") return "account";
  if (raw === "settings") return "settings";
  return "habits";
}
