import { addDays, diffDays, weekdayIndex } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type DashData, type Habit, type Task, type WeekReview, bestStreak, currentStreak, isChecked, isScheduled, isSkipped } from "./store";

const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const EMPTY_REVIEW: WeekReview = { well: "", block: "", focus: "" };

export function weekStartOf(iso: string, weekStart: 0 | 1) {
  const index = weekdayIndex(iso);
  return addDays(iso, -((index - weekStart + 7) % 7));
}

export function weekDays(start: string) {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

function stamp(iso: string) {
  return `${SHORT[weekdayIndex(iso)]} ${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
}

export function weekRangeLabel(start: string) {
  return `${stamp(start)} – ${stamp(addDays(start, 6))}`;
}

function habitChecks(data: DashData, habitId: string, days: string[]) {
  return days.filter((day) => isChecked(data, day, habitId)).length;
}

function weekTarget(habit: Habit, days: string[]) {
  if (habit.frequency === "weekly") return Math.max(1, habit.weeklyCount || 1);
  return days.filter((day) => isScheduled(habit, day)).length;
}

export type HabitWeek = {
  id: string;
  name: string;
  done: number;
  target: number;
  best: boolean;
  slipping: boolean;
};

export type DayBar = {
  date: string;
  label: string;
  rate: number;
  future: boolean;
  today: boolean;
};

export type WeekNote = {
  id: "day" | "steady" | "slip";
  kicker: string;
  text: string;
  detail?: string;
};

export type WeekPicture = {
  start: string;
  end: string;
  range: string;
  dayOfWeek: number | null;
  checks: number;
  delta: number;
  completion: number | null;
  soFar: boolean;
  perfect: number;
  elapsed: number;
  streak: number;
  bestStreak: number;
  days: DayBar[];
  habits: HabitWeek[];
  notes: WeekNote[];
  summary: string;
  skips: { habit: string; count: number }[];
  misses: { habit: string; count: number }[];
  skipCount: number;
  missCount: number;
  tasks: { completed: Task[]; overdue: Task[] };
};

function checkTotal(data: DashData, days: string[]) {
  const ids = new Set(data.habits.map((habit) => habit.id));
  return days.reduce((total, day) => total + (data.checks[day] || []).filter((id) => ids.has(id)).length, 0);
}

function dayScore(data: DashData, day: string) {
  const due = data.habits.filter((habit) => habit.frequency !== "weekly" && isScheduled(habit, day));
  const done = due.filter((habit) => isChecked(data, day, habit.id)).length;
  return { due: due.length, done };
}

export function describeWeek(data: DashData, start: string, today: string): WeekPicture {
  const days = weekDays(start);
  const end = days[6];
  const inWeek = today >= start && today <= end;
  const elapsedDays = days.filter((day) => day <= today);
  const soFar = inWeek && today < end;
  const checks = checkTotal(data, days);
  const previous = checkTotal(data, weekDays(addDays(start, -7)));
  let dueSlots = 0;
  let doneSlots = 0;
  let perfect = 0;
  for (const day of elapsedDays) {
    const score = dayScore(data, day);
    if (!score.due) continue;
    dueSlots += score.due;
    doneSlots += score.done;
    if (score.done === score.due) perfect += 1;
  }
  for (const habit of data.habits) {
    if (habit.frequency !== "weekly") continue;
    const target = weekTarget(habit, days);
    dueSlots += target;
    doneSlots += Math.min(habitChecks(data, habit.id, days), target);
  }

  const habits: HabitWeek[] = data.habits
    .map((habit) => {
      const target = weekTarget(habit, days);
      const done = Math.min(habitChecks(data, habit.id, days), target || habitChecks(data, habit.id, days));
      return { id: habit.id, name: habitLabel(habit.name), done, target, best: false, slipping: false };
    })
    .filter((habit) => habit.target > 0);

  const ranked = habits.filter((habit) => habit.done > 0).sort((a, b) => b.done / b.target - a.done / a.target || b.done - a.done);
  const behind = habits.filter((habit) => habit.done < habit.target).sort((a, b) => a.done / a.target - b.done / b.target || a.done - b.done);
  if (ranked[0]) ranked[0].best = true;
  if (behind[0] && behind[0].id !== ranked[0]?.id) behind[0].slipping = true;

  const scored = elapsedDays
    .map((day) => ({ day, ...dayScore(data, day) }))
    .filter((day) => day.due > 0)
    .sort((a, b) => b.done / b.due - a.done / a.due || b.day.localeCompare(a.day));
  const bestDay = scored[0];

  const skips: { habit: string; count: number }[] = [];
  const misses: { habit: string; count: number }[] = [];
  for (const habit of data.habits) {
    if (habit.frequency === "weekly") continue;
    let skipped = 0;
    let missed = 0;
    for (const day of elapsedDays) {
      if (!isScheduled(habit, day)) continue;
      if (isChecked(data, day, habit.id)) continue;
      if (isSkipped(data, day, habit.id)) skipped += 1;
      else missed += 1;
    }
    if (skipped) skips.push({ habit: habitLabel(habit.name), count: skipped });
    if (missed) misses.push({ habit: habitLabel(habit.name), count: missed });
  }

  const tasks = {
    completed: data.tasks.filter((task) => taskDoneInWeek(task, start, end)),
    overdue: data.tasks.filter((task) => !task.done && task.due && task.due < today && task.due <= end),
  };

  const bestHabit = habits.find((habit) => habit.best);
  const slipping = habits.find((habit) => habit.slipping);
  const notes: WeekNote[] = [];
  if (bestDay && bestDay.done > 0) notes.push({ id: "day", kicker: "Best day", text: FULL[weekdayIndex(bestDay.day)] });
  if (bestHabit) notes.push({ id: "steady", kicker: "Steadiest", text: bestHabit.name });
  if (slipping) {
    const score = soFar ? (slipping.done === 0 ? "none yet" : `${slipping.done} so far`) : `${slipping.done} of ${slipping.target}`;
    notes.push({ id: "slip", kicker: "Needs a push", text: slipping.name, detail: score });
  }

  return {
    start,
    end,
    range: weekRangeLabel(start),
    dayOfWeek: inWeek ? diffDays(start, today) + 1 : null,
    checks,
    delta: checks - previous,
    completion: dueSlots ? Math.round((doneSlots / dueSlots) * 100) : null,
    soFar,
    perfect,
    elapsed: elapsedDays.length,
    streak: currentStreak(data, today),
    bestStreak: bestStreak(data, today),
    days: days.map((date) => {
      const score = dayScore(data, date);
      return {
        date,
        label: SHORT[weekdayIndex(date)],
        rate: score.due ? score.done / score.due : 0,
        future: date > today,
        today: date === today,
      };
    }),
    habits,
    notes,
    summary: notes.length
      ? notes.map((note) => `${note.kicker}: ${note.detail ? `${note.text}, ${note.detail}` : note.text}`).join(". ") + "."
      : "Nothing checked yet this week.",
    skips,
    misses,
    skipCount: skips.reduce((total, row) => total + row.count, 0),
    missCount: misses.reduce((total, row) => total + row.count, 0),
    tasks,
  };
}

function taskDoneInWeek(task: Task, start: string, end: string) {
  if (!task.done) return false;
  if (task.lastDone && task.lastDone >= start && task.lastDone <= end) return true;
  return Boolean(task.due && task.due >= start && task.due <= end);
}

export function savedReviewCount(data: DashData, currentStart: string) {
  return Object.keys(data.reviews || {}).filter((key) => key !== currentStart && (data.reviews[key]?.well || data.reviews[key]?.block || data.reviews[key]?.focus)).length;
}

export function pinForNextWeek(data: DashData, weekEnd: string): { data: DashData; pinned: number; full: boolean } {
  const slots = 3 - data.tasks.filter((task) => task.focus).length;
  if (slots <= 0) return { data, pinned: 0, full: true };
  const candidates = data.tasks
    .filter((task) => !task.done && !task.focus && !task.paused && task.due && task.due <= weekEnd)
    .sort((a, b) => (a.due || "").localeCompare(b.due || "") || a.order - b.order);
  const pick = candidates.slice(0, slots);
  if (!pick.length) return { data, pinned: 0, full: false };
  let order = Math.min(...data.tasks.map((task) => task.order), 0) - pick.length;
  const chosen = new Set(pick.map((task) => task.id));
  const tasks = data.tasks.map((task) => {
    if (!chosen.has(task.id)) return task;
    order += 1;
    return { ...task, focus: true, order };
  });
  return { data: { ...data, tasks }, pinned: pick.length, full: false };
}
