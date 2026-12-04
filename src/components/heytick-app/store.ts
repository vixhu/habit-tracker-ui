import { addDays, diffDays, formatShortDate, todayISO, weekdayIndex } from "@/lib/dates";

export type ViewId =
  | "overview"
  | "habits"
  | "tasks"
  | "calendar"
  | "routines"
  | "focus"
  | "challenges"
  | "journal"
  | "mood"
  | "stats"
  | "review"
  | "integrations"
  | "settings"
  | "pro"
  | "account";
export type BuddyTheme = "yellow" | "pink" | "sky" | "mint";

export type RoutineItem =
  | { id: string; kind: "habit"; habitId: string; time?: string }
  | { id: string; kind: "task"; taskId: string; time?: string };
export type Stack = { id: string; name: string; emoji: string; days: number[]; time: string; items: RoutineItem[] };
export type HabitTrack = "check" | "quantity" | "duration";
export type HabitFrequency = "daily" | "days" | "weekly";
export type DayPart = "anytime" | "morning" | "afternoon" | "evening";
export type Habit = {
  id: string;
  stackId: string;
  name: string;
  tag: string;
  track?: HabitTrack;
  target?: number | null;
  unit?: string;
  frequency?: HabitFrequency;
  /** Weekdays this habit is due. 0 is Sunday, matching weekdayIndex. */
  days?: number[];
  weeklyCount?: number;
  category?: string;
  slot?: DayPart;
  start?: string;
  reminders?: string[];
  notes?: string;
  icon?: string;
  color?: string;
};
export type TaskPriority = 0 | 1 | 2;
export type RepeatKind = "daily" | "weekdays" | "weekly" | "monthly" | "custom";
export type TaskRepeat = { type: RepeatKind; days: number[] };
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
  repeat: TaskRepeat | null;
  paused: boolean;
  lastDone: string | null;
  /** Due date to restore if this occurrence is unticked the same day. */
  undoDue?: string | null;
  canUndo?: boolean;
};

export type ThemeChoice = "light" | "dark" | "system";
export type LandingPage = "habits" | "tasks" | "calendar" | "stats";
export type ClockFormat = "12h" | "24h";
export type DateFormat = "dmy" | "mdy" | "ymd";
export type FocusLength = 10 | 15 | 25 | 45 | 50 | 90;
export type BreakLength = 5 | 10 | 15;
export type FocusMode = "focus" | "break";

export type FocusLog = {
  date: string;
  minutes: number;
  at: number;
  label: string;
  targetKind: "habit" | "task" | null;
  targetId: string | null;
};

export type FocusTimer = {
  mode: FocusMode;
  running: boolean;
  /** Epoch milliseconds when the current phase ends. Null while paused. */
  endsAt: number | null;
  /** Seconds left while paused. */
  remaining: number;
  label: string;
  targetKind: "habit" | "task" | null;
  targetId: string | null;
  /** Finished focus blocks since the last longer break. */
  cycle: number;
  offerDone: boolean;
  longBreak: boolean;
  log: FocusLog[];
};

export function breakFor(minutes: FocusLength): BreakLength {
  if (minutes <= 15) return 5;
  if (minutes >= 50) return 15;
  return 10;
}

export function emptyFocusTimer(remaining = 25 * 60): FocusTimer {
  return {
    mode: "focus",
    running: false,
    endsAt: null,
    remaining,
    label: "",
    targetKind: null,
    targetId: null,
    cycle: 0,
    offerDone: false,
    longBreak: false,
    log: [],
  };
}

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
  language: "en";
  dateFormat: DateFormat;
  emailNotes: boolean;
  pushNotes: boolean;
  defaultFrequency: HabitFrequency;
  focusMinutes: FocusLength;
  breakMinutes: BreakLength;
  calendarLink: boolean;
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

export type WeekReview = {
  well: string;
  block: string;
  focus: string;
};

export type MoodScore = 0 | 25 | 50 | 75 | 100;

export type MoodLog = {
  id: string;
  /** Day the score belongs to. Several logs can share a day. */
  date: string;
  score: MoodScore;
  note: string;
  at: string;
};

export type JournalMood = "great" | "good" | "okay" | "low" | "rough";

export type JournalEntry = {
  id: string;
  /** Day the entry belongs to. Several entries can share a day. */
  date: string;
  mood: JournalMood | null;
  note: string;
  gratitude: string;
  tags: string[];
  createdAt?: string;
  updatedAt: string;
};

export type DashData = {
  stacks: Stack[];
  habits: Habit[];
  tasks: Task[];
  checks: Record<string, string[]>;
  /** Logged quantity or minutes, keyed by date then habit id. */
  amounts: Record<string, Record<string, number>>;
  skips: Record<string, string[]>;
  freezes: string[];
  shields: number;
  pixels: Record<string, number>;
  challenges: Challenge[];
  endedChallenges: string[];
  invites: ChallengeInvite[];
  settings: DashSettings;
  taskSamples?: boolean;
  /** Weekly review notes, keyed by the week-start date. */
  reviews: Record<string, WeekReview>;
  /** Daily review notes, keyed by the ISO date. */
  dailyReviews?: Record<string, WeekReview>;
  /** Journal entries, keyed by id. `date` is the day they belong to. */
  journal?: Record<string, JournalEntry>;
  /** Mood logs, keyed by id. */
  moods?: Record<string, MoodLog>;
  /** Focus timer. `endsAt` is the clock time the phase finishes, so it survives leaving the page. */
  focusTimer?: FocusTimer;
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
          { id: "rt-t-plan", kind: "task", taskId: "t-plan", time: "21:30" },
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
        repeat: null,
        paused: false,
        lastDone: null,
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
        repeat: null,
        paused: false,
        lastDone: null,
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
        repeat: null,
        paused: false,
        lastDone: null,
      },
      ...sampleRecurringTasks(today),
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
    amounts: {},
    skips,
    reviews: {},
    journal: {},
    moods: {},
    focusTimer: emptyFocusTimer(),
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
      language: "en",
      dateFormat: "dmy",
      emailNotes: false,
      pushNotes: false,
      defaultFrequency: "daily",
      focusMinutes: 25,
      breakMinutes: 5,
      calendarLink: false,
    },
    taskSamples: true,
  };
}

function monthStart(iso: string, offset: number) {
  const [year, month] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return date.toISOString().slice(0, 10);
}

function sampleRecurringTasks(today: string): Task[] {
  const budgetDue = today.endsWith("-01") ? today : monthStart(today, 1);
  return [
    {
      id: "t-plan",
      name: "Plan tomorrow",
      done: false,
      due: today,
      time: "21:30",
      priority: null,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: 4,
      order: 3,
      repeat: { type: "weekdays", days: [1, 2, 3, 4, 5] },
      paused: false,
      lastDone: null,
    },
    {
      id: "t-plants",
      name: "Water the plants",
      done: false,
      due: addDays(today, 1),
      time: null,
      priority: null,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: 5,
      order: 4,
      repeat: { type: "daily", days: [0, 1, 2, 3, 4, 5, 6] },
      paused: false,
      lastDone: null,
    },
    {
      id: "t-budget",
      name: "Review budget",
      done: false,
      due: budgetDue,
      time: null,
      priority: 1,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: 6,
      order: 5,
      repeat: { type: "monthly", days: [Number(budgetDue.slice(8))] },
      paused: false,
      lastDone: null,
    },
    {
      id: "t-phone-bill",
      name: "pay phone bill",
      done: true,
      due: addDays(today, -2),
      time: null,
      priority: null,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: 7,
      order: 6,
      repeat: null,
      paused: false,
      lastDone: null,
    },
    {
      id: "t-ravi",
      name: "email Ravi",
      done: true,
      due: addDays(today, -1),
      time: null,
      priority: null,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: 8,
      order: 7,
      repeat: null,
      paused: false,
      lastDone: null,
    },
  ];
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const CLOCK = /^\d{2}:\d{2}(?::\d{2})?$/;

export function normalizeTask(raw: Partial<Task> | null | undefined, index: number): Task | null {
  if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || !raw.name.trim()) return null;
  const priority: TaskPriority | null = raw.priority === 0 || raw.priority === 1 || raw.priority === 2 ? raw.priority : null;
  const repeat = normalizeRepeat(raw.repeat);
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
    repeat,
    paused: Boolean(raw.paused),
    lastDone: typeof raw.lastDone === "string" && ISO_DAY.test(raw.lastDone) ? raw.lastDone : null,
    undoDue: typeof raw.undoDue === "string" && ISO_DAY.test(raw.undoDue) ? raw.undoDue : null,
    canUndo: Boolean(raw.canUndo),
  };
}

function normalizeRepeat(raw: Task["repeat"] | undefined): TaskRepeat | null {
  if (!raw || typeof raw !== "object") return null;
  const type = raw.type;
  if (type !== "daily" && type !== "weekdays" && type !== "weekly" && type !== "monthly" && type !== "custom") return null;
  const days = Array.isArray(raw.days) ? raw.days.filter((day): day is number => typeof day === "number" && day >= 0 && day <= 31) : [];
  return { type, days: [...new Set(days)] };
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function repeatDays(repeat: TaskRepeat, due: string | null) {
  if (repeat.type === "daily") return [0, 1, 2, 3, 4, 5, 6];
  if (repeat.type === "weekdays") return [1, 2, 3, 4, 5];
  if (repeat.type === "weekly") return repeat.days.length ? repeat.days : [weekdayIndex(due || todayISO())];
  if (repeat.type === "custom") return repeat.days.length ? repeat.days : [weekdayIndex(due || todayISO())];
  return [];
}

export function repeatPhrase(repeat: TaskRepeat, due: string | null) {
  if (repeat.type === "daily") return "every day";
  if (repeat.type === "weekdays") return "every weekday";
  if (repeat.type === "weekly") {
    const day = WEEKDAY_SHORT[repeatDays(repeat, due)[0] ?? 0];
    return `every ${day}`;
  }
  if (repeat.type === "monthly") {
    const day = repeat.days[0] || Number((due || todayISO()).slice(8));
    return `monthly on the ${day}`;
  }
  const days = repeatDays(repeat, due);
  if (days.length === 7) return "every day";
  if (days.length === 5 && days.every((day, index) => day === index + 1)) return "every weekday";
  if (days.length === 2 && days[0] === 0 && days[1] === 6) return "weekends";
  const names = days.map((day) => WEEKDAY_SHORT[day]);
  return names.length ? names.join(", ") : "on custom days";
}

function nextMonthly(from: string, dayOfMonth: number) {
  let cursor = addDays(from, 1);
  for (let step = 0; step < 62; step += 1) {
    const [year, month] = cursor.split("-").map(Number);
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (Number(cursor.slice(8)) === Math.min(dayOfMonth, last)) return cursor;
    cursor = addDays(cursor, 1);
  }
  return addDays(from, 28);
}

export function nextOccurrence(repeat: TaskRepeat, from: string, due: string | null) {
  if (repeat.type === "monthly") {
    const day = repeat.days[0] || Number((due || from).slice(8));
    return nextMonthly(from, day);
  }
  const days = repeatDays(repeat, due);
  let cursor = from;
  for (let step = 0; step < 14; step += 1) {
    cursor = addDays(cursor, 1);
    if (days.includes(weekdayIndex(cursor))) return cursor;
  }
  return addDays(from, 1);
}

export function taskSettled(task: Task, date: string) {
  if (task.repeat && !task.paused) return task.lastDone === date;
  return task.done;
}

export function advanceTask(task: Task, today: string) {
  if (!task.repeat || task.paused) return { task: { ...task, done: !task.done }, notice: null as string | null };
  if (task.lastDone === today) {
    return {
      task: {
        ...task,
        done: false,
        lastDone: null,
        due: task.canUndo ? task.undoDue ?? null : task.due,
        undoDue: null,
        canUndo: false,
      },
      notice: null,
    };
  }
  const anchor = task.due && task.due > today ? task.due : today;
  const due = nextOccurrence(task.repeat, anchor, task.due);
  return {
    task: { ...task, done: false, due, lastDone: today, undoDue: task.due, canUndo: true },
    notice: `Done. Next: ${WEEKDAY_SHORT[weekdayIndex(due)]}, ${formatShortDate(due)}`,
  };
}

export function toggleTask(tasks: Task[], id: string, today: string) {
  let notice: string | null = null;
  const next = tasks.map((task) => {
    if (task.id !== id) return task;
    const result = advanceTask(task, today);
    notice = result.notice;
    return result.task;
  });
  return { tasks: next, notice };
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

function normalizeAmounts(raw: DashData["amounts"] | undefined) {
  if (!raw || typeof raw !== "object") return {};
  const amounts: Record<string, Record<string, number>> = {};
  for (const [date, row] of Object.entries(raw)) {
    if (!row || typeof row !== "object") continue;
    const next: Record<string, number> = {};
    for (const [id, value] of Object.entries(row)) {
      if (typeof value === "number" && Number.isFinite(value)) next[id] = Math.max(0, value);
    }
    amounts[date] = next;
  }
  return amounts;
}

function normalizeSettings(base: DashSettings, raw: Partial<DashSettings> | undefined): DashSettings {
  const next = { ...base, ...(raw || {}) };
  const focus = next.focusMinutes;
  const rest = next.breakMinutes;
  const frequency = next.defaultFrequency;
  const dates = next.dateFormat;
  return {
    ...next,
    language: "en",
    dateFormat: dates === "mdy" || dates === "ymd" || dates === "dmy" ? dates : "dmy",
    defaultFrequency: frequency === "days" || frequency === "weekly" || frequency === "daily" ? frequency : "daily",
    focusMinutes: focus === 10 || focus === 15 || focus === 25 || focus === 45 || focus === 50 || focus === 90 ? focus : 25,
    breakMinutes: rest === 5 || rest === 10 || rest === 15 ? rest : 5,
    emailNotes: next.emailNotes === true,
    pushNotes: next.pushNotes === true,
    calendarLink: next.calendarLink === true,
  };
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
  const today = todayISO();
  const withSamples = raw.taskSamples ? capped : [...capped, ...sampleRecurringTasks(today).filter((sample) => !capped.some((task) => task.id === sample.id))];
  let stacks = raw.stacks.length
    ? raw.stacks
        .map((stack) => normalizeStack(stack, raw.habits || [], withSamples, base.settings.morningTime))
        .filter((stack): stack is Stack => stack !== null)
    : base.stacks;
  if (!raw.taskSamples && withSamples.some((task) => task.id === "t-plan")) {
    stacks = stacks.map((stack) => {
      if (stack.id !== "focus" || stack.items.some((item) => item.kind === "task" && item.taskId === "t-plan")) return stack;
      return { ...stack, items: [...stack.items, { id: "rt-t-plan", kind: "task" as const, taskId: "t-plan", time: "21:30" }] };
    });
  }
  return {
    stacks,
    habits: raw.habits,
    tasks: withSamples,
    taskSamples: true,
    checks: raw.checks && typeof raw.checks === "object" ? raw.checks : {},
    amounts: normalizeAmounts(raw.amounts),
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
    settings: normalizeSettings(base.settings, raw.settings),
    reviews: normalizeReviews(raw.reviews),
    dailyReviews: normalizeReviews(raw.dailyReviews),
    journal: normalizeJournal(raw.journal),
    moods: normalizeMoods(raw.moods),
    focusTimer: normalizeFocusTimer(raw.focusTimer, (normalizeSettings(base.settings, raw.settings).focusMinutes || 25) * 60),
  };
}

function normalizeFocusTimer(raw: unknown, focusSeconds: number): FocusTimer {
  const empty = emptyFocusTimer(focusSeconds);
  if (!raw || typeof raw !== "object") return empty;
  const row = raw as Record<string, unknown>;
  const mode = row.mode === "break" ? "break" : "focus";
  const remaining = typeof row.remaining === "number" && Number.isFinite(row.remaining) ? Math.max(0, Math.round(row.remaining)) : focusSeconds;
  const endsAt = typeof row.endsAt === "number" && Number.isFinite(row.endsAt) ? row.endsAt : null;
  const kind = row.targetKind === "habit" || row.targetKind === "task" ? row.targetKind : null;
  const targetId = kind && typeof row.targetId === "string" ? row.targetId.slice(0, 40) : null;
  const log = Array.isArray(row.log)
    ? row.log.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const entry = item as Record<string, unknown>;
        const date = typeof entry.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : "";
        const minutes = typeof entry.minutes === "number" && Number.isFinite(entry.minutes) ? Math.max(1, Math.round(entry.minutes)) : 0;
        const at = typeof entry.at === "number" && Number.isFinite(entry.at) ? entry.at : 0;
        if (!date || !minutes) return [];
        const targetKind: FocusLog["targetKind"] = entry.targetKind === "habit" ? "habit" : entry.targetKind === "task" ? "task" : null;
        return [{
          date,
          minutes,
          at,
          label: typeof entry.label === "string" ? entry.label.slice(0, 80) : "",
          targetKind,
          targetId: targetKind && typeof entry.targetId === "string" ? entry.targetId.slice(0, 40) : null,
        }];
      }).slice(-400)
    : [];
  return {
    mode,
    running: row.running === true && endsAt !== null,
    endsAt: row.running === true ? endsAt : null,
    remaining,
    label: typeof row.label === "string" ? row.label.slice(0, 80) : "",
    targetKind: kind,
    targetId,
    cycle: typeof row.cycle === "number" && Number.isFinite(row.cycle) ? Math.max(0, Math.round(row.cycle)) : 0,
    offerDone: row.offerDone === true,
    longBreak: row.longBreak === true,
    log,
  };
}

const JOURNAL_MOODS = new Set<JournalMood>(["great", "good", "okay", "low", "rough"]);
const MOOD_SCORES = new Set<MoodScore>([0, 25, 50, 75, 100]);

function normalizeMoods(raw: unknown): Record<string, MoodLog> {
  if (!raw || typeof raw !== "object") return {};
  const moods: Record<string, MoodLog> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const row = value as Record<string, unknown>;
    const score = typeof row.score === "number" && MOOD_SCORES.has(row.score as MoodScore) ? (row.score as MoodScore) : null;
    const date = typeof row.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date : "";
    if (score === null || !date) continue;
    const id = typeof row.id === "string" && row.id.trim() ? row.id.trim().slice(0, 40) : key.slice(0, 40);
    if (!id) continue;
    moods[id] = {
      id,
      date,
      score,
      note: typeof row.note === "string" ? row.note.slice(0, 500) : "",
      at: typeof row.at === "string" ? row.at.slice(0, 40) : "",
    };
  }
  return moods;
}

function normalizeJournal(raw: unknown): Record<string, JournalEntry> {
  if (!raw || typeof raw !== "object") return {};
  const journal: Record<string, JournalEntry> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const row = value as Record<string, unknown>;
    const date = typeof row.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.date)
      ? row.date
      : /^\d{4}-\d{2}-\d{2}$/.test(key)
        ? key
        : "";
    if (!date) continue;
    const id = typeof row.id === "string" && row.id.trim() ? row.id.trim().slice(0, 40) : key.slice(0, 40);
    const mood = typeof row.mood === "string" && JOURNAL_MOODS.has(row.mood as JournalMood) ? (row.mood as JournalMood) : null;
    const tags = Array.isArray(row.tags)
      ? row.tags.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.slice(0, 24)).slice(0, 12)
      : [];
    const entry: JournalEntry = {
      id,
      date,
      mood,
      note: typeof row.note === "string" ? row.note.slice(0, 8000) : "",
      gratitude: typeof row.gratitude === "string" ? row.gratitude.slice(0, 500) : "",
      tags,
      createdAt: typeof row.createdAt === "string" ? row.createdAt.slice(0, 40) : undefined,
      updatedAt: typeof row.updatedAt === "string" ? row.updatedAt.slice(0, 40) : "",
    };
    if (entry.mood || entry.note.trim() || entry.gratitude.trim() || entry.tags.length) journal[id] = entry;
  }
  return journal;
}

function normalizeReviews(raw: unknown): Record<string, WeekReview> {
  if (!raw || typeof raw !== "object") return {};
  const reviews: Record<string, WeekReview> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !value || typeof value !== "object") continue;
    const row = value as Record<string, unknown>;
    reviews[key] = {
      well: typeof row.well === "string" ? row.well.slice(0, 2000) : "",
      block: typeof row.block === "string" ? row.block.slice(0, 2000) : "",
      focus: typeof row.focus === "string" ? row.focus.slice(0, 500) : "",
    };
  }
  return reviews;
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

export type SaveStatus = "ok" | "stale" | "full";

export function readDashRev(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { rev?: unknown };
    if (typeof parsed.rev === "number" && Number.isFinite(parsed.rev)) return parsed.rev;
    return 0;
  } catch {
    return null;
  }
}

export function saveDash(data: DashData, expectedRev: number | null): SaveStatus {
  if (typeof window === "undefined") return "ok";
  try {
    const current = readDashRev();
    if (expectedRev !== null && current !== null && current !== expectedRev) return "stale";
    const rev = (current ?? 0) + 1;
    window.localStorage.setItem(KEY, JSON.stringify({ ...data, rev }));
    return "ok";
  } catch {
    return "full";
  }
}

export function resetDash() {
  return seed();
}

export function clearProgress(data: DashData): DashData {
  return {
    ...data,
    checks: {},
    amounts: {},
    skips: {},
    freezes: [],
    tasks: data.tasks.map((task) => ({ ...task, done: false })),
    focusTimer: emptyFocusTimer(data.settings.focusMinutes * 60),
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

export function isScheduled(habit: Habit, iso: string) {
  if (habit.start && iso < habit.start) return false;
  const frequency = habit.frequency || "daily";
  if (frequency === "weekly") return false;
  if (frequency === "days") {
    const days = habit.days || [];
    return days.length ? days.includes(weekdayIndex(iso)) : true;
  }
  return true;
}

function streakDay(data: DashData, iso: string): "skip" | "kept" | "miss" {
  const due = data.habits.filter((habit) => isScheduled(habit, iso));
  if (!due.length) return "skip";
  if (data.freezes.includes(iso)) return "kept";
  return due.some((habit) => isChecked(data, iso, habit.id)) ? "kept" : "miss";
}

export function currentStreak(data: DashData, today = todayISO()) {
  let cursor = streakDay(data, today) === "miss" ? addDays(today, -1) : today;
  let count = 0;
  for (let guard = 0; guard < 500; guard += 1) {
    const state = streakDay(data, cursor);
    if (state === "miss") break;
    if (state === "kept") count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreak(data: DashData, today = todayISO()) {
  let best = 0;
  let run = 0;
  for (let offset = -370; offset <= 0; offset += 1) {
    const state = streakDay(data, addDays(today, offset));
    if (state === "skip") continue;
    if (state === "kept") {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return Math.max(best, currentStreak(data, today));
}

export function habitAmount(data: DashData, date: string, habitId: string) {
  const value = data.amounts?.[date]?.[habitId];
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function applyAmount(data: DashData, date: string, habitId: string, value: number): DashData {
  const habit = data.habits.find((item) => item.id === habitId);
  const target = habit?.target && habit.target > 0 ? habit.target : 1;
  const amount = Math.max(0, Math.round(value));
  const checked = new Set(data.checks[date] || []);
  if (amount >= target) checked.add(habitId);
  else checked.delete(habitId);
  return {
    ...data,
    amounts: { ...(data.amounts || {}), [date]: { ...(data.amounts?.[date] || {}), [habitId]: amount } },
    checks: { ...data.checks, [date]: [...checked] },
    skips: amount > 0 ? dropId(data.skips, date, habitId) : data.skips,
  };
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

function splitCsv(line: string) {
  const out: string[] = [];
  let current = "";
  let quote = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (quote) {
      if (char === '"' && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') quote = false;
      else current += char;
    } else if (char === '"') quote = true;
    else if (char === ",") {
      out.push(current);
      current = "";
    } else current += char;
  }
  out.push(current);
  return out;
}

export function applyCsv(data: DashData, text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return null;
  const start = lines[0].toLowerCase().startsWith("date,") ? 1 : 0;
  const checks: DashData["checks"] = { ...data.checks };
  const skips: DashData["skips"] = { ...data.skips };
  const journal: Record<string, JournalEntry> = { ...(data.journal || {}) };
  let applied = 0;
  for (const line of lines.slice(start)) {
    const parts = splitCsv(line);
    if (parts.length < 4) continue;
    const [date, name, moodOrStack, done] = parts;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (name.trim().toLowerCase() === "journal") {
      const moodRaw = moodOrStack.trim().toLowerCase();
      const mood = JOURNAL_MOODS.has(moodRaw as JournalMood) ? (moodRaw as JournalMood) : null;
      const bits = done.split(" || ");
      const withId = bits.length >= 4;
      const id = (withId ? bits[0] : `d-${date}`).trim().slice(0, 40) || `d-${date}`;
      const note = withId ? bits[1] || "" : bits[0] || "";
      const gratitude = withId ? bits[2] || "" : bits[1] || "";
      const tagText = withId ? bits[3] || "" : bits[2] || "";
      const tags = tagText.split(/\s+/).map((tag) => tag.replace(/^#/, "")).filter(Boolean).slice(0, 12);
      const stamp = new Date().toISOString();
      const entry: JournalEntry = {
        id: journal[id] ? `${id}-${applied}` : id,
        date,
        mood,
        note: note.replaceAll("\\n", "\n"),
        gratitude: gratitude.replaceAll("\\n", "\n"),
        tags,
        createdAt: stamp,
        updatedAt: stamp,
      };
      if (entry.mood || entry.note.trim() || entry.gratitude.trim() || entry.tags.length) {
        journal[entry.id] = entry;
        applied += 1;
      }
      continue;
    }
    const habit = data.habits.find((item) => item.name === name);
    if (!habit) continue;
    const checkSet = new Set(checks[date] || []);
    const skipSet = new Set(skips[date] || []);
    const flag = done.trim().toLowerCase();
    if (flag === "yes") {
      checkSet.add(habit.id);
      skipSet.delete(habit.id);
    } else if (flag === "skipped") {
      skipSet.add(habit.id);
      checkSet.delete(habit.id);
    } else if (flag === "no") {
      checkSet.delete(habit.id);
      skipSet.delete(habit.id);
    } else continue;
    checks[date] = [...checkSet];
    skips[date] = [...skipSet];
    applied += 1;
  }
  if (!applied) return null;
  return { data: { ...data, checks, skips, journal }, applied };
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function toCsv(data: DashData) {
  const lines = ["date,habit,stack,done"];
  const dates = Object.keys(data.checks).sort();
  for (const date of dates) {
    for (const habit of data.habits) {
      const stack = data.stacks.find((item) => item.id === habit.stackId)?.name || "";
      const done = (data.checks[date] || []).includes(habit.id) ? "yes" : (data.skips[date] || []).includes(habit.id) ? "skipped" : "no";
      lines.push(`${date},${csvCell(habit.name)},${csvCell(stack)},${done}`);
    }
  }
  const journalRows = Object.values(data.journal || {}).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  for (const entry of journalRows) {
    const body = [entry.id, entry.note.replaceAll("\n", "\\n"), entry.gratitude.replaceAll("\n", "\\n"), entry.tags.map((tag) => `#${tag}`).join(" ")].join(" || ");
    lines.push(`${entry.date},"journal",${csvCell(entry.mood || "")},${csvCell(body)}`);
  }
  return lines.join("\n");
}

export function challengeFromHash(hash: string) {
  const raw = decodeURIComponent(hash.replace(/^#/, ""));
  if (!raw.startsWith("challenges/")) return null;
  const id = raw.slice("challenges/".length).split("/")[0];
  return id || null;
}

export type JournalRoute =
  | { screen: "write" }
  | { screen: "entries" }
  | { screen: "entry"; id: string; mode: "view" | "edit" };

export function journalFromHash(hash: string): JournalRoute {
  const raw = decodeURIComponent(hash.replace(/^#/, "").split("?")[0] || "");
  if (raw === "journal/entries") return { screen: "entries" };
  if (raw.startsWith("journal/entries/")) {
    const rest = raw.slice("journal/entries/".length);
    const editing = rest.endsWith("/edit");
    const id = editing ? rest.slice(0, -"/edit".length) : rest;
    if (id && !id.includes("/")) return { screen: "entry", id, mode: editing ? "edit" : "view" };
  }
  return { screen: "write" };
}

export type ReviewKind = "daily" | "weekly";

export type ReviewRoute =
  | { screen: "write" }
  | { screen: "entries" }
  | { screen: "entry"; kind: ReviewKind; id: string; mode: "view" | "edit" };

function reviewDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function reviewFromHash(hash: string): ReviewRoute {
  const raw = decodeURIComponent(hash.replace(/^#/, "").split("?")[0] || "");
  if (raw === "review/entries") return { screen: "entries" };
  if (raw.startsWith("review/entries/")) {
    const [kind, id, edit] = raw.slice("review/entries/".length).split("/");
    if ((kind === "daily" || kind === "weekly") && reviewDate(id) && (!edit || edit === "edit")) {
      return { screen: "entry", kind, id, mode: edit === "edit" ? "edit" : "view" };
    }
  }
  return { screen: "write" };
}

export function reviewPath(route: ReviewRoute) {
  if (route.screen === "entries") return "/today#review/entries";
  if (route.screen === "entry") {
    const id = encodeURIComponent(route.id);
    const base = `/today#review/entries/${route.kind}/${id}`;
    return route.mode === "edit" ? `${base}/edit` : base;
  }
  return "/today#review";
}

export function journalPath(route: JournalRoute) {
  if (route.screen === "entries") return "/today#journal/entries";
  if (route.screen === "entry") {
    const id = encodeURIComponent(route.id);
    return route.mode === "edit" ? `/today#journal/entries/${id}/edit` : `/today#journal/entries/${id}`;
  }
  return "/today#journal";
}

export function viewFromHash(hash: string): ViewId {
  const raw = hash.replace(/^#/, "");
  if (raw === "overview") return "overview";
  if (raw === "tasks") return "tasks";
  if (raw === "calendar") return "calendar";
  if (raw === "weekly" || raw === "year" || raw === "pixels") return "stats";
  if (raw === "routines") return "routines";
  if (raw === "focus") return "focus";
  if (raw === "challenges" || raw.startsWith("challenges/")) return "challenges";
  if (raw === "journal" || raw.startsWith("journal/")) return "journal";
  if (raw === "mood") return "mood";
  if (raw === "review" || raw.startsWith("review/")) return "review";
  if (raw === "stats" || raw === "progress") return "stats";
  if (raw === "integrations") return "settings";
  if (raw === "account") return "settings";
  if (raw === "settings") return "settings";
  if (raw === "pro" || raw === "plus") return "pro";
  return "habits";
}

export function pathForView(view: ViewId) {
  if (view === "habits") return "/today";
  if (view === "stats") return "/today#progress";
  return `/today#${view}`;
}
