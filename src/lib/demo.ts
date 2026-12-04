import type {
  DayStatus,
  HabitCompletionResponse,
  HabitCreate,
  HabitResponse,
  HabitUpdate,
  UserSettingsRequest,
  UserSettingsResponse,
} from "@/lib/api/types";
import type { ScheduleEntry } from "@/lib/api-client/schedules";
import { addDays, todayISO, weekdayIndex } from "@/lib/dates";
import { getTimezone } from "@/lib/preferences";

/** Flip to false to send requests to habit-tracker-api again. */
export const DEMO_MODE = true;

export const DEMO_USERNAME = "vichu";
export const DEMO_PASSWORD = "Test@123";

const STORAGE_KEY = "habits_demo_db";

type ScheduleRow = ScheduleEntry & { id: number; habit_id: number };
type SkipRow = { habit_id: number; date: string };

type DemoDb = {
  anchor: string;
  nextHabitId: number;
  nextCompletionId: number;
  nextScheduleId: number;
  habits: HabitResponse[];
  schedules: ScheduleRow[];
  completions: HabitCompletionResponse[];
  skips: SkipRow[];
  settings: UserSettingsResponse;
};

type DemoInit = {
  method?: string;
  body?: BodyInit | null;
};

function fail(status: number, message: string): never {
  const error = new Error(message) as Error & { status: number };
  error.status = status;
  throw error;
}

function mondayOf(iso: string) {
  const index = weekdayIndex(iso);
  const offset = index === 0 ? -6 : 1 - index;
  return addDays(iso, offset);
}

function apiWeekday(iso: string) {
  const index = weekdayIndex(iso);
  return index === 0 ? 6 : index - 1;
}

function daysBetween(from: string, to: string) {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  return Math.round((end - start) / 86400000);
}

function habit(
  id: number,
  title: string,
  description: string,
  targetValue = 1,
): HabitResponse {
  return {
    id,
    user_id: 1,
    title,
    description,
    start_date: "2026-01-01",
    end_date: null,
    frequency_type: "daily",
    frequency_value: 1,
    target_value: targetValue,
    target_unit: "count",
    is_active: true,
    is_public: false,
    is_archived: false,
    is_completed: false,
  };
}

function completion(id: number, habitId: number, date: string, value = 1): HabitCompletionResponse {
  return {
    id,
    user_id: 1,
    habit_id: habitId,
    completion_date: date,
    completed_at: `${date}T08:00:00`,
    value,
    notes: null,
    source: "web",
  };
}

function datesBack(today: string, days: number[]) {
  return days.map((offset) => addDays(today, offset));
}

function seed(today: string): DemoDb {
  const habits = [
    habit(1, "Read", "Twenty pages before bed"),
    habit(2, "Drink water", "Eight glasses"),
    habit(3, "Walk", "A loop around the block"),
    habit(4, "Stretch", "Ten easy minutes"),
    habit(5, "Journal", "A few lines at night"),
  ];
  const schedules: ScheduleRow[] = [];
  let scheduleId = 1;
  for (const row of habits) {
    for (let day = 0; day < 7; day += 1) {
      schedules.push({
        id: scheduleId,
        habit_id: row.id,
        day_of_week: day,
        target_time: row.id === 3 ? "07:30" : null,
        is_active: true,
      });
      scheduleId += 1;
    }
  }

  const completions: HabitCompletionResponse[] = [];
  let completionId = 1;
  const push = (habitId: number, offsets: number[], value = 1) => {
    for (const date of datesBack(today, offsets)) {
      completions.push(completion(completionId, habitId, date, value));
      completionId += 1;
    }
  };
  push(1, [-8, -7, -6, -5, -4, -3, -2]);
  push(2, [-6, -5, -4, -3, -2, -1, 0], 8);
  push(3, [-4, -3, -2, -1]);
  push(4, [-5, -4, -3, -2, -1]);
  push(5, [-7, -3]);

  return {
    anchor: today,
    nextHabitId: 6,
    nextCompletionId: completionId,
    nextScheduleId: scheduleId,
    habits,
    schedules,
    completions,
    skips: [{ habit_id: 4, date: today }],
    settings: {
      id: 1,
      user_id: 1,
      theme: "light",
      language: "en",
      time_format: "24h",
      date_format: "YYYY-MM-DD",
      notifications_enabled: 0,
      push_notifications: 0,
      email_notifications: 0,
      first_day_of_week: 1,
    },
  };
}

let memory: DemoDb | null = null;

function shiftToToday(db: DemoDb, today: string) {
  const delta = daysBetween(db.anchor, today);
  if (!delta) return;
  for (const row of db.completions) {
    row.completion_date = addDays(row.completion_date, delta);
    row.completed_at = `${row.completion_date}T08:00:00`;
  }
  for (const row of db.skips) row.date = addDays(row.date, delta);
  db.anchor = today;
}

function load(): DemoDb {
  const today = todayISO();
  if (typeof window === "undefined") {
    memory ??= seed(today);
    shiftToToday(memory, today);
    return memory;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  let db: DemoDb;
  try {
    db = raw ? (JSON.parse(raw) as DemoDb) : seed(today);
  } catch {
    db = seed(today);
  }
  if (!db.anchor || !Array.isArray(db.habits)) db = seed(today);
  shiftToToday(db, today);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

function save(db: DemoDb) {
  if (typeof window === "undefined") {
    memory = db;
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function readBody(body: BodyInit | null | undefined): Record<string, unknown> {
  if (typeof body !== "string" || !body) return {};
  try {
    const parsed = JSON.parse(body) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function scheduled(db: DemoDb, row: HabitResponse, iso: string) {
  if (row.is_archived || row.is_active === false) return false;
  const rows = db.schedules.filter((item) => item.habit_id === row.id && item.is_active !== false);
  if (rows.length === 0) return true;
  const weekday = apiWeekday(iso);
  return rows.some((item) => item.day_of_week === weekday);
}

function completionOn(db: DemoDb, habitId: number, iso: string) {
  return db.completions.find((row) => row.habit_id === habitId && row.completion_date === iso) ?? null;
}

function skippedOn(db: DemoDb, habitId: number, iso: string) {
  return db.skips.some((row) => row.habit_id === habitId && row.date === iso);
}

function dayStatus(db: DemoDb, row: HabitResponse, iso: string): DayStatus {
  if (!scheduled(db, row, iso)) return "not_scheduled";
  if (completionOn(db, row.id, iso)) return "success";
  if (skippedOn(db, row.id, iso)) return "skipped";
  if (iso < todayISO()) return "failure";
  return "pending";
}

function currentStreak(db: DemoDb, row: HabitResponse, asOf: string) {
  let cursor = asOf;
  if (dayStatus(db, row, cursor) === "pending") cursor = addDays(cursor, -1);
  let streak = 0;
  for (let index = 0; index < 366; index += 1) {
    const status = dayStatus(db, row, cursor);
    if (status === "not_scheduled") {
      cursor = addDays(cursor, -1);
      continue;
    }
    if (status !== "success") break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function longestStreak(db: DemoDb, row: HabitResponse, asOf: string) {
  let best = 0;
  let run = 0;
  for (let offset = -180; offset <= 0; offset += 1) {
    const status = dayStatus(db, row, addDays(asOf, offset));
    if (status === "not_scheduled") continue;
    if (status === "success") {
      run += 1;
      if (run > best) best = run;
    } else if (status !== "pending") {
      run = 0;
    }
  }
  return best;
}

function activeHabits(db: DemoDb) {
  return db.habits.filter((row) => !row.is_archived);
}

function todayPayload(db: DemoDb, date: string) {
  const habits = activeHabits(db).filter((row) => scheduled(db, row, date));
  const items = habits.map((row) => {
    const done = completionOn(db, row.id, date);
    const schedule = db.schedules.find((item) => item.habit_id === row.id && item.target_time);
    return {
      habit_id: row.id,
      title: row.title,
      target_time: schedule?.target_time ?? null,
      day_status: dayStatus(db, row, date),
      current_streak: currentStreak(db, row, date),
      completion_id: done?.id ?? null,
      value: done?.value ?? null,
    };
  });
  const scheduledCount = items.length;
  const completed = items.filter((item) => item.day_status === "success").length;
  const skipped = items.filter((item) => item.day_status === "skipped").length;
  const missed = items.filter((item) => item.day_status === "failure").length;
  const pending = items.filter((item) => item.day_status === "pending").length;
  const best = items.reduce(
    (winner, item) => (item.current_streak > winner.streak ? { streak: item.current_streak, id: item.habit_id } : winner),
    { streak: 0, id: null as number | null },
  );
  let weekScheduled = 0;
  let weekDone = 0;
  for (let offset = -6; offset <= 0; offset += 1) {
    const iso = addDays(date, offset);
    for (const row of activeHabits(db)) {
      if (!scheduled(db, row, iso)) continue;
      weekScheduled += 1;
      if (dayStatus(db, row, iso) === "success") weekDone += 1;
    }
  }
  return {
    date,
    summary: {
      scheduled: scheduledCount,
      completed,
      skipped,
      missed,
      pending,
      completion_rate_today: scheduledCount ? completed / scheduledCount : 0,
    },
    habits: items,
    highlights: {
      best_current_streak: best.streak,
      best_streak_habit_id: best.id,
      weekly_success_rate: weekScheduled ? weekDone / weekScheduled : 0,
      unread_insights_count: 0,
    },
  };
}

function requireHabit(db: DemoDb, id: number) {
  const row = db.habits.find((item) => item.id === id);
  if (!row) fail(404, "Habit not found");
  return row;
}

function localDateFromStamp(stamp: string) {
  const parsed = new Date(stamp);
  if (Number.isNaN(parsed.getTime())) return stamp.slice(0, 10);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: getTimezone(),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsed);
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function demoRequest(path: string, init: DemoInit = {}): unknown {
  const url = new URL(path, "http://demo.local");
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  const method = (init.method || "GET").toUpperCase();
  const body = readBody(init.body);
  const db = load();

  if (pathname === "/auth/login" && method === "POST") {
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const known = username === DEMO_USERNAME || username === "vichu@heytick.app";
    if (!known || password !== DEMO_PASSWORD) {
      fail(401, "Wrong username or password");
    }
    return {
      access_token: "demo-access",
      refresh_token: "demo-refresh",
      token_type: "bearer",
    };
  }

  if (pathname === "/auth/register" && method === "POST") {
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      fail(400, "This preview only signs in as vichu.");
    }
    return { status: "ok", message: "Preview account ready" };
  }

  if (pathname === "/auth/logout") return { status: "ok" };
  if (pathname === "/auth/password-reset/request") return { status: "ok" };
  if (pathname === "/auth/password-reset/confirm") {
    fail(400, "Password reset is off in the preview. Sign in as vichu.");
  }
  if (pathname === "/auth/email-verification/confirm") return { status: "ok" };
  if (
    pathname === "/auth/email-verification/send" ||
    pathname === "/auth/email-verification/resend"
  ) {
    return { status: "ok" };
  }
  if (pathname === "/auth/me") {
    return {
      id: 1,
      username: DEMO_USERNAME,
      email: "vichu@heytick.app",
      first_name: "Vichu",
      last_name: "",
      timezone: "Asia/Kolkata",
      is_email_verified: true,
    };
  }
  if (pathname === "/auth/refresh") {
    return { access_token: "demo-access", refresh_token: "demo-refresh" };
  }

  if (pathname === "/habits" && method === "GET") return activeHabits(db);
  if (pathname === "/habits/archived") return db.habits.filter((row) => row.is_archived);
  if (pathname === "/habits" && method === "POST") {
    const payload = body as unknown as HabitCreate;
    const created: HabitResponse = {
      id: db.nextHabitId,
      user_id: 1,
      title: payload.title,
      description: payload.description ?? "",
      start_date: payload.start_date,
      end_date: payload.end_date,
      frequency_type: payload.frequency_type,
      frequency_value: payload.frequency_value,
      target_value: payload.target_value,
      target_unit: payload.target_unit,
      is_active: true,
      is_public: false,
      is_archived: false,
      is_completed: false,
    };
    db.nextHabitId += 1;
    db.habits.push(created);
    save(db);
    return { status: "ok" };
  }
  const updateHabit = pathname.match(/^\/habits\/(\d+)$/);
  if (updateHabit && method === "PUT") {
    const payload = body as unknown as HabitUpdate;
    const row = requireHabit(db, Number(payload.id));
    Object.assign(row, payload, { id: row.id, user_id: row.user_id });
    save(db);
    return { status: "ok" };
  }

  const archive = pathname.match(/^\/habits\/(\d+)\/archive$/);
  if (archive && method === "PATCH") {
    const row = requireHabit(db, Number(archive[1]));
    row.is_archived = true;
    row.is_active = false;
    save(db);
    return { status: "ok" };
  }
  const restore = pathname.match(/^\/habits\/(\d+)\/restore$/);
  if (restore && method === "PATCH") {
    const row = requireHabit(db, Number(restore[1]));
    row.is_archived = false;
    row.is_active = true;
    save(db);
    return { status: "ok" };
  }
  const remove = pathname.match(/^\/habits\/(\d+)$/);
  if (remove && method === "DELETE") {
    const id = Number(remove[1]);
    requireHabit(db, id);
    db.habits = db.habits.filter((row) => row.id !== id);
    db.schedules = db.schedules.filter((row) => row.habit_id !== id);
    db.completions = db.completions.filter((row) => row.habit_id !== id);
    db.skips = db.skips.filter((row) => row.habit_id !== id);
    save(db);
    return undefined;
  }
  const oneHabit = pathname.match(/^\/habits\/(\d+)$/);
  if (oneHabit) return requireHabit(db, Number(oneHabit[1]));

  if (pathname === "/habit-schedules") return db.schedules;
  if (/^\/habits\/\d+\/schedules$/.test(pathname) && method === "PUT") {
    const habitId = Number(body.habit_id);
    requireHabit(db, habitId);
    const entries = Array.isArray(body.schedules) ? (body.schedules as ScheduleEntry[]) : [];
    db.schedules = db.schedules.filter((row) => row.habit_id !== habitId);
    for (const entry of entries) {
      db.schedules.push({
        id: db.nextScheduleId,
        habit_id: habitId,
        day_of_week: entry.day_of_week,
        target_time: entry.target_time ?? null,
        is_active: entry.is_active !== false,
      });
      db.nextScheduleId += 1;
    }
    save(db);
    return { status: "ok" };
  }

  if (pathname === "/habit-completions" && method === "POST") {
    const habitId = Number(body.habit_id);
    requireHabit(db, habitId);
    const date = localDateFromStamp(String(body.completed_at || todayISO()));
    db.skips = db.skips.filter((row) => !(row.habit_id === habitId && row.date === date));
    const existing = completionOn(db, habitId, date);
    if (existing) {
      existing.value = Number(body.value || 1);
      existing.completed_at = String(body.completed_at || existing.completed_at);
      existing.source = String(body.source || "web");
      save(db);
      return existing;
    }
    const created = completion(db.nextCompletionId, habitId, date, Number(body.value || 1));
    created.completed_at = String(body.completed_at || created.completed_at);
    created.source = String(body.source || "web");
    db.nextCompletionId += 1;
    db.completions.push(created);
    save(db);
    return created;
  }
  const undo = pathname.match(/^\/habit-completions\/(\d+)$/);
  if (undo && method === "DELETE") {
    const id = Number(undo[1]);
    db.completions = db.completions.filter((row) => row.id !== id);
    save(db);
    return { status: "ok" };
  }
  if (pathname === "/habit-completions") {
    const from = url.searchParams.get("from_date") || "0000-01-01";
    const to = url.searchParams.get("to_date") || "9999-12-31";
    return db.completions.filter((row) => row.completion_date >= from && row.completion_date <= to);
  }
  const byHabit = pathname.match(/^\/habits\/(\d+)\/completions$/);
  if (byHabit) return db.completions.filter((row) => row.habit_id === Number(byHabit[1]));
  const daily = pathname.match(/^\/habit-completions\/date\/(\d{4}-\d{2}-\d{2})$/);
  if (daily) return db.completions.filter((row) => row.completion_date === daily[1]);

  const skip = pathname.match(/^\/habits\/(\d+)\/events\/skip$/);
  if (skip && method === "POST") {
    const habitId = Number(skip[1]);
    requireHabit(db, habitId);
    const date = todayISO();
    db.completions = db.completions.filter((row) => !(row.habit_id === habitId && row.completion_date === date));
    if (!skippedOn(db, habitId, date)) db.skips.push({ habit_id: habitId, date });
    save(db);
    return { status: "ok" };
  }
  const undoSkip = pathname.match(/^\/habits\/(\d+)\/events\/skip$/);
  if (undoSkip && method === "DELETE") {
    const habitId = Number(undoSkip[1]);
    const date = todayISO();
    db.skips = db.skips.filter((row) => !(row.habit_id === habitId && row.date === date));
    save(db);
    return { status: "ok" };
  }

  if (pathname === "/dashboard/today") {
    return todayPayload(db, url.searchParams.get("date") || todayISO());
  }
  if (pathname === "/dashboard/at-risk") {
    const date = url.searchParams.get("date") || todayISO();
    const items = activeHabits(db)
      .filter((row) => scheduled(db, row, date))
      .map((row) => {
        const status = dayStatus(db, row, date);
        const yesterday = dayStatus(db, row, addDays(date, -1));
        if (yesterday === "failure") return { habit_id: row.id, title: row.title, reason: "missed_yesterday" as const };
        if (status === "pending") return { habit_id: row.id, title: row.title, reason: "pending_today" as const };
        return null;
      })
      .filter((item) => item !== null);
    return { date, items };
  }
  if (pathname === "/dashboard/daily-streaks") {
    const date = url.searchParams.get("date") || todayISO();
    return {
      as_of_date: date,
      items: activeHabits(db).map((row) => ({
        habit_id: row.id,
        title: row.title,
        current_streak: currentStreak(db, row, date),
        scheduled_today: scheduled(db, row, date),
        day_status: dayStatus(db, row, date),
      })),
    };
  }
  if (pathname === "/dashboard/weekly") {
    const start = url.searchParams.get("week_start") || mondayOf(todayISO());
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = addDays(start, index);
      const due = activeHabits(db).filter((row) => scheduled(db, row, date));
      const successful = due.filter((row) => dayStatus(db, row, date) === "success").length;
      return {
        date,
        scheduled: due.length,
        successful,
        rate: due.length ? successful / due.length : 0,
      };
    });
    const byHabit = activeHabits(db).map((row) => {
      const due = days.filter((day) => scheduled(db, row, day.date));
      const successful = due.filter((day) => dayStatus(db, row, day.date) === "success").length;
      return {
        habit_id: row.id,
        title: row.title,
        scheduled_days: due.length,
        successful_days: successful,
        rate: due.length ? successful / due.length : 0,
      };
    });
    const scheduledCount = days.reduce((sum, day) => sum + day.scheduled, 0);
    const successful = days.reduce((sum, day) => sum + day.successful, 0);
    return {
      week_start: start,
      week_end: addDays(start, 6),
      aggregate: {
        scheduled: scheduledCount,
        successful,
        rate: scheduledCount ? successful / scheduledCount : 0,
      },
      days,
      by_habit: byHabit,
    };
  }
  if (pathname === "/dashboard/recent-activity") {
    const limit = Number(url.searchParams.get("limit") || 12);
    const completed = db.completions.map((row) => ({
      activity_type: "completed" as const,
      habit_id: row.habit_id,
      habit_title: db.habits.find((item) => item.id === row.habit_id)?.title || "Habit",
      occurred_at: row.completed_at,
      activity_date: row.completion_date,
    }));
    const skipped = db.skips.map((row) => ({
      activity_type: "skipped" as const,
      habit_id: row.habit_id,
      habit_title: db.habits.find((item) => item.id === row.habit_id)?.title || "Habit",
      occurred_at: `${row.date}T09:00:00`,
      activity_date: row.date,
    }));
    const items = [...completed, ...skipped]
      .sort((a, b) => (a.activity_date < b.activity_date ? 1 : -1))
      .slice(0, limit);
    return { items };
  }

  const streak = pathname.match(
    /^\/habits\/(\d+)\/streaks\/(current|longest|history|completion-rate)$/,
  );
  if (streak) {
    const row = requireHabit(db, Number(streak[1]));
    const asOf = url.searchParams.get("as_of_date") || url.searchParams.get("to_date") || todayISO();
    const from = url.searchParams.get("from_date") || addDays(asOf, -89);
    if (streak[2] === "current") {
      return { habit_id: row.id, as_of_date: asOf, streak_days: currentStreak(db, row, asOf) };
    }
    if (streak[2] === "longest") {
      return {
        habit_id: row.id,
        longest_streak_days: longestStreak(db, row, asOf),
        started_on: null,
        ended_on: null,
      };
    }
    if (streak[2] === "history") {
      const points = [];
      for (let iso = from; iso <= asOf; iso = addDays(iso, 1)) {
        points.push({ date: iso, streak_length: currentStreak(db, row, iso), day_status: dayStatus(db, row, iso) });
      }
      return { habit_id: row.id, from_date: from, to_date: asOf, points };
    }
    let scheduledDays = 0;
    let successfulDays = 0;
    for (let iso = from; iso <= asOf; iso = addDays(iso, 1)) {
      if (!scheduled(db, row, iso)) continue;
      scheduledDays += 1;
      if (dayStatus(db, row, iso) === "success") successfulDays += 1;
    }
    return {
      habit_id: row.id,
      from_date: from,
      to_date: asOf,
      scheduled_days: scheduledDays,
      successful_days: successfulDays,
      rate: scheduledDays ? successfulDays / scheduledDays : 0,
    };
  }

  if (pathname === "/user-settings/defaults" && method === "POST") {
    db.settings = seed(todayISO()).settings;
    save(db);
    return db.settings;
  }
  if (pathname === "/user-settings" && method === "PUT") {
    const payload = body as unknown as UserSettingsRequest;
    db.settings = { ...db.settings, ...payload, id: db.settings.id, user_id: db.settings.user_id };
    save(db);
    return db.settings;
  }
  if (pathname === "/user-settings") return db.settings;

  fail(404, `Preview has no data for ${pathname}`);
}
