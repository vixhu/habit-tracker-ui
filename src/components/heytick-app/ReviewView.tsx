"use client";

import { useEffect, useState } from "react";
import { weekdayIndex } from "@/lib/dates";
import { EMPTY_REVIEW, describeWeek, pinForNextWeek, weekRangeLabel, weekStartOf } from "./review";
import { type DashData, type ReviewKind, type ReviewRoute, type WeekReview, isChecked, isScheduled } from "./store";
import { Window } from "./ui";

const shell = "rail flex w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1";
const entryCard = "mt-6 flex min-h-[calc(100dvh-14rem)] flex-1 flex-col gap-4 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917]";
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDayChip(iso: string) {
  return `${SHORT_DAYS[weekdayIndex(iso)]} ${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
}

function savedWeeklyReview(data: DashData, start: string) {
  return data.reviews?.[start] || EMPTY_REVIEW;
}

function savedDailyReview(data: DashData, day: string) {
  return data.dailyReviews?.[day] || EMPTY_REVIEW;
}

function hasNotes(review: WeekReview | undefined) {
  return Boolean(review && (review.well.trim() || review.block.trim() || review.focus.trim()));
}

function monthTitle(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, (month || 1) - 1, 1));
}

function formatLongDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return new Intl.DateTimeFormat("en-US", { weekday: "long", day: "numeric", month: "long" }).format(date);
}

function reviewPreview(review: WeekReview) {
  return review.well.trim() || review.block.trim() || review.focus.trim() || "Saved review";
}

function sameReview(a: WeekReview, b: WeekReview) {
  return a.well === b.well && a.block === b.block && a.focus === b.focus;
}

function wordCount(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

type SavedReview = { kind: ReviewKind; id: string; review: WeekReview };

function savedReviews(data: DashData): SavedReview[] {
  const rows: SavedReview[] = [];
  for (const [id, review] of Object.entries(data.dailyReviews || {})) {
    if (hasNotes(review)) rows.push({ kind: "daily", id, review });
  }
  for (const [id, review] of Object.entries(data.reviews || {})) {
    if (hasNotes(review)) rows.push({ kind: "weekly", id, review });
  }
  rows.sort((a, b) => b.id.localeCompare(a.id) || (a.kind === "daily" ? -1 : 1));
  return rows;
}

function readReview(data: DashData, kind: ReviewKind, id: string) {
  return kind === "daily" ? data.dailyReviews?.[id] : data.reviews?.[id];
}

function withReview(data: DashData, kind: ReviewKind, id: string, review: WeekReview): DashData {
  if (kind === "daily") return { ...data, dailyReviews: { ...(data.dailyReviews || {}), [id]: review } };
  return { ...data, reviews: { ...(data.reviews || {}), [id]: review } };
}

function withoutReview(data: DashData, kind: ReviewKind, id: string): DashData {
  if (kind === "daily") {
    if (!data.dailyReviews?.[id]) return data;
    const next = { ...data.dailyReviews };
    delete next[id];
    return { ...data, dailyReviews: next };
  }
  if (!data.reviews?.[id]) return data;
  const next = { ...data.reviews };
  delete next[id];
  return { ...data, reviews: next };
}

const DAILY_FIELDS = [
  { key: "well" as const, dot: "bg-[#22c55e]", label: "What went well today", placeholder: "Wins, habits completed, good energy..." },
  { key: "block" as const, dot: "bg-[#f97316]", label: "What got in the way", placeholder: "Distractions, low energy, blockers..." },
  { key: "focus" as const, dot: "bg-[#eab308]", label: "One focus for tomorrow", placeholder: "One thing to prioritize tomorrow..." },
];

const WEEKLY_FIELDS = [
  { key: "well" as const, dot: "bg-[#22c55e]", label: "What went well", placeholder: "Wins, small streaks, good energy..." },
  { key: "block" as const, dot: "bg-[#f97316]", label: "What got in the way", placeholder: "Friction, late nights, blockers..." },
  { key: "focus" as const, dot: "bg-[#eab308]", label: "One focus for next week", placeholder: "One thing to carry into Monday..." },
];

export default function ReviewView({
  data,
  today,
  route,
  onRoute,
  onChange,
  onNote,
}: {
  data: DashData;
  today: string;
  route: ReviewRoute;
  onRoute: (route: ReviewRoute) => void;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string, undo?: () => void) => void;
}) {
  if (route.screen === "entries") return <ReviewEntries data={data} today={today} onRoute={onRoute} />;
  if (route.screen === "entry") {
    return (
      <ReviewEntry
        key={`${route.kind}:${route.id}:${route.mode}`}
        data={data}
        today={today}
        route={route}
        onRoute={onRoute}
        onChange={onChange}
        onNote={onNote}
      />
    );
  }
  return <ReviewWrite data={data} today={today} onRoute={onRoute} onChange={onChange} onNote={onNote} />;
}

function ReviewWrite({
  data,
  today,
  onRoute,
  onChange,
  onNote,
}: {
  data: DashData;
  today: string;
  onRoute: (route: ReviewRoute) => void;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string, undo?: () => void) => void;
}) {
  const [mode, setMode] = useState<"daily" | "weekly">("daily");

  const weekStart = data.settings.weekStart === 0 ? 0 : 1;
  const start = weekStartOf(today, weekStart);
  const picture = describeWeek(data, start, today);
  const [weekDraft, setWeekDraft] = useState<WeekReview>(savedWeeklyReview(data, start));
  const [dayDraft, setDayDraft] = useState<WeekReview>(savedDailyReview(data, today));
  const savedCount =
    Object.values(data.dailyReviews || {}).filter((review) => hasNotes(review)).length +
    Object.values(data.reviews || {}).filter((review) => hasNotes(review)).length;

  useEffect(() => {
    const current = data.reviews?.[start] || EMPTY_REVIEW;
    if (current.well === weekDraft.well && current.block === weekDraft.block && current.focus === weekDraft.focus) return;
    const id = window.setTimeout(() => {
      onChange((latest) => {
        const prev = latest.reviews?.[start] || EMPTY_REVIEW;
        if (prev.well === weekDraft.well && prev.block === weekDraft.block && prev.focus === weekDraft.focus) return latest;
        return { ...latest, reviews: { ...(latest.reviews || {}), [start]: weekDraft } };
      });
    }, 400);
    return () => window.clearTimeout(id);
  }, [data.reviews, weekDraft, onChange, start]);

  useEffect(() => {
    const current = data.dailyReviews?.[today] || EMPTY_REVIEW;
    if (current.well === dayDraft.well && current.block === dayDraft.block && current.focus === dayDraft.focus) return;
    const id = window.setTimeout(() => {
      onChange((latest) => {
        const prev = latest.dailyReviews?.[today] || EMPTY_REVIEW;
        if (prev.well === dayDraft.well && prev.block === dayDraft.block && prev.focus === dayDraft.focus) return latest;
        return { ...latest, dailyReviews: { ...(latest.dailyReviews || {}), [today]: dayDraft } };
      });
    }, 400);
    return () => window.clearTimeout(id);
  }, [data.dailyReviews, dayDraft, onChange, today]);

  function startNextWeek() {
    onChange((latest) => {
      const withNotes = { ...latest, reviews: { ...(latest.reviews || {}), [start]: weekDraft } };
      return pinForNextWeek(withNotes, picture.end).data;
    });
    const result = pinForNextWeek(data, picture.end);
    if (result.full) onNote("Today's focus holds 3. Your focus line is saved.");
    else if (result.pinned) onNote(`Pinned ${result.pinned} task${result.pinned === 1 ? "" : "s"} for next week.`);
    else onNote("Focus saved. No open tasks to pin.");
  }

  function saveDailyClose() {
    onChange((latest) => ({
      ...latest,
      dailyReviews: { ...(latest.dailyReviews || {}), [today]: dayDraft },
    }));
    onNote("Daily review saved for tomorrow.");
  }

  const dueHabits = data.habits.filter((habit) => habit.frequency !== "weekly" && isScheduled(habit, today));
  const doneHabits = dueHabits.filter((habit) => isChecked(data, today, habit.id)).length;
  const habitRate = dueHabits.length ? Math.round((doneHabits / dueHabits.length) * 100) : 0;
  const openTasks = data.tasks.filter((task) => !task.done && !(task.repeat && task.paused)).length;
  const overdueTasks = data.tasks.filter((task) => !task.done && !(task.repeat && task.paused) && Boolean(task.due && task.due < today)).length;
  const completedTasksToday = data.tasks.filter((task) => task.done && task.due === today).length;
  const focusMinutesToday = (data.focusTimer?.log || []).filter((entry) => entry.date === today).reduce((sum, entry) => sum + entry.minutes, 0);

  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">
              {mode === "daily" ? "Daily review" : "Weekly review"}
            </h1>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#1c1917] bg-white p-1" role="tablist" aria-label="Review period">
              {(
                [
                  ["daily", "Daily"],
                  ["weekly", "Weekly"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => setMode(id)}
                  className={`rounded-full px-3 py-1 text-[13px] font-bold transition ${
                    mode === id ? "bg-[#fde047] text-[#1c1917]" : "text-[#57534e] hover:text-[#1c1917]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {mode === "daily" ? (
              <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-1 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                today
              </span>
            ) : null}
            {mode === "weekly" && picture.dayOfWeek ? (
              <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-1 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                day {picture.dayOfWeek} of 7
              </span>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRoute({ screen: "entries" })}
          className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
        >
          Previous reviews{savedCount ? ` · ${savedCount}` : ""}
        </button>
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="order-2 grid gap-5 lg:order-1">
            <section className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917]">
              <div className="grid gap-3.5">
                <div className="flex items-center justify-between gap-2 border-b-2 border-[#1c1917]/10 pb-3">
                  <div>
                    <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Reflection</h2>
                    <p className="mt-0.5 text-[12px] text-[#78716c]">
                      {mode === "daily" ? "Three quick notes to close the day." : "Three quick notes to close the week."}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1c1917]/20 bg-white px-2.5 py-1 font-mono-retro text-[10px] font-bold uppercase text-[#57534e]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" aria-hidden="true" />
                    Auto-saved
                  </span>
                </div>
                {mode === "daily" ? (
                  <>
                    <Field
                      dot="bg-[#22c55e]"
                      label="What went well today"
                      placeholder="Wins, habits completed, good energy..."
                      value={dayDraft.well}
                      onChange={(well) => setDayDraft({ ...dayDraft, well })}
                    />
                    <Field
                      dot="bg-[#f97316]"
                      label="What got in the way"
                      placeholder="Distractions, low energy, blockers..."
                      value={dayDraft.block}
                      onChange={(block) => setDayDraft({ ...dayDraft, block })}
                    />
                    <Field
                      dot="bg-[#eab308]"
                      label="One focus for tomorrow"
                      placeholder="One thing to prioritize tomorrow..."
                      value={dayDraft.focus}
                      onChange={(focus) => setDayDraft({ ...dayDraft, focus })}
                    />
                  </>
                ) : (
                  <>
                    <Field
                      dot="bg-[#22c55e]"
                      label="What went well"
                      placeholder="Wins, small streaks, good energy..."
                      value={weekDraft.well}
                      onChange={(well) => setWeekDraft({ ...weekDraft, well })}
                    />
                    <Field
                      dot="bg-[#f97316]"
                      label="What got in the way"
                      placeholder="Friction, late nights, blockers..."
                      value={weekDraft.block}
                      onChange={(block) => setWeekDraft({ ...weekDraft, block })}
                    />
                    <Field
                      dot="bg-[#eab308]"
                      label="One focus for next week"
                      placeholder="One thing to carry into Monday..."
                      value={weekDraft.focus}
                      onChange={(focus) => setWeekDraft({ ...weekDraft, focus })}
                    />
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#1c1917]/10 pt-3">
                <span className="text-[12px] text-[#78716c]">
                  {mode === "daily" ? "Saves your focus for tomorrow." : "Pins top tasks and saves your Monday focus."}
                </span>
                <button
                  type="button"
                  className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]"
                  onClick={mode === "daily" ? saveDailyClose : startNextWeek}
                >
                  {mode === "daily" ? "Save daily review" : "Start next week"}
                </button>
              </div>
            </section>
          </div>

          {mode === "daily" ? (
          <section className="order-1 grid gap-4 rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917] lg:order-2">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#1c1917]/10 pb-3">
              <div>
                <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Today&apos;s snapshot</h2>
                <p className="mt-0.5 text-[12px] text-[#78716c]">How today is shaping up so far.</p>
              </div>
              <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#bbf7d0] px-2.5 py-0.5 font-mono-retro text-[12px] font-bold text-[#1c1917]">
                {habitRate}%
              </span>
            </div>
            <div className="grid gap-3">
              <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                <div className="flex items-center justify-between text-[13px] font-bold text-[#1c1917]">
                  <span>Habits</span>
                  <span className="font-mono-retro">
                    {doneHabits}/{dueHabits.length}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
                  <div className="h-full bg-[#22c55e] transition-all" style={{ width: `${habitRate}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                  <p className="font-mono-retro text-[11px] uppercase text-[#78716c]">Tasks</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-[#1c1917]">{completedTasksToday} done</p>
                  <p className="mt-0.5 text-[12px] text-[#57534e]">
                    {openTasks} open · {overdueTasks} overdue
                  </p>
                </div>
                <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                  <p className="font-mono-retro text-[11px] uppercase text-[#78716c]">Focus</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-[#1c1917]">{focusMinutesToday} min</p>
                  <p className="mt-0.5 text-[12px] text-[#57534e]">logged today</p>
                </div>
              </div>
            </div>
          </section>
          ) : null}

          {mode === "weekly" ? (
          <section className="order-1 grid gap-4 rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917] lg:order-2">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#1c1917]/10 pb-3">
              <div>
                <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">This week&apos;s snapshot</h2>
                <p className="mt-0.5 text-[12px] text-[#78716c]">{picture.summary}</p>
              </div>
              <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#bbf7d0] px-2.5 py-0.5 font-mono-retro text-[12px] font-bold text-[#1c1917]">
                {picture.completion ?? 0}%
              </span>
            </div>

            <div className="grid gap-3">
                <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                  <div className="flex items-center justify-between text-[13px] font-bold text-[#1c1917]">
                    <span>Check-ins</span>
                    <span className="font-mono-retro">
                      {picture.checks} ({picture.delta >= 0 ? `+${picture.delta}` : picture.delta} vs last wk)
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
                    <div className="h-full bg-[#22c55e] transition-all" style={{ width: `${picture.completion ?? 0}%` }} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                    <p className="font-mono-retro text-[11px] uppercase text-[#78716c]">Consistency</p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-[#1c1917]">{picture.perfect} perfect</p>
                    <p className="mt-0.5 text-[12px] text-[#57534e]">
                      {picture.streak}d streak · best {picture.bestStreak}d
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3.5">
                    <p className="font-mono-retro text-[11px] uppercase text-[#78716c]">Tasks</p>
                    <p className="mt-1 text-2xl font-bold tracking-tight text-[#1c1917]">{picture.tasks.completed.length} done</p>
                    <p className="mt-0.5 text-[12px] text-[#57534e]">{picture.tasks.overdue.length} overdue</p>
                  </div>
                </div>
              </div>
          </section>
          ) : null}
        </div>
    </Window>
  );
}

function ReviewEntries({
  data,
  today,
  onRoute,
}: {
  data: DashData;
  today: string;
  onRoute: (route: ReviewRoute) => void;
}) {
  const [kindFilter, setKindFilter] = useState<ReviewKind | null>(null);
  const [thisMonth, setThisMonth] = useState(false);
  const weekStart = weekStartOf(today, data.settings.weekStart === 0 ? 0 : 1);
  const reviews = savedReviews(data);
  const filtered = reviews.filter((row) => {
    if (kindFilter && row.kind !== kindFilter) return false;
    if (thisMonth && !row.id.startsWith(today.slice(0, 7))) return false;
    return true;
  });
  const groups: { title: string; rows: SavedReview[] }[] = [];
  for (const row of filtered) {
    const title = monthTitle(row.id);
    const last = groups[groups.length - 1];
    if (last && last.title === title) last.rows.push(row);
    else groups.push({ title, rows: [row] });
  }
  const words = reviews.reduce((total, row) => total + wordCount(`${row.review.well} ${row.review.block} ${row.review.focus}`), 0);
  const dailyCount = reviews.filter((row) => row.kind === "daily").length;

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Previous reviews</h1>
      <section className="mt-6 flex min-h-0 flex-1 flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p className="font-mono-retro text-[11px] font-bold leading-snug text-[#78716c]">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            <span className="text-[#d6d3cd]"> · </span>
            {dailyCount} daily
            <span className="text-[#d6d3cd]"> · </span>
            {reviews.length - dailyCount} weekly
            <span className="text-[#d6d3cd]"> · </span>
            {words} {words === 1 ? "word" : "words"}
          </p>
          <button
            type="button"
            onClick={() => onRoute({ screen: "write" })}
            className="btn-retro rounded-xl bg-[#fde047] px-3.5 py-2 text-[13px] font-bold text-[#1c1917]"
          >
            Today&apos;s review
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={thisMonth}
            onClick={() => setThisMonth((value) => !value)}
            className={`rounded-full border-2 px-3 py-1 text-[11px] font-bold ${
              thisMonth ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#e7e5e4] bg-white text-[#57534e]"
            }`}
          >
            This month
          </button>
          {(
            [
              ["daily", "Daily"],
              ["weekly", "Weekly"],
            ] as const
          ).map(([id, label]) => {
            const active = kindFilter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setKindFilter(active ? null : id)}
                className={`rounded-full border-2 px-3 py-1 text-[11px] font-bold ${
                  active ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#e7e5e4] bg-white text-[#57534e]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {reviews.length ? (
          filtered.length ? (
            <div className="mt-4 grid gap-4">
              {groups.map((group) => (
                <div key={group.title}>
                  <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">{group.title}</p>
                  <ul className="mt-2 grid gap-1.5">
                    {group.rows.map((row) => {
                      const when =
                        row.kind === "daily"
                          ? row.id === today
                            ? `Today · ${formatDayChip(row.id)}`
                            : formatDayChip(row.id)
                          : row.id === weekStart
                            ? `This week · ${weekRangeLabel(row.id)}`
                            : weekRangeLabel(row.id);
                      return (
                        <li key={`${row.kind}:${row.id}`} className="rounded-xl border-2 border-[#1c1917] bg-white shadow-[2px_2px_0_#1c1917]">
                          <button
                            type="button"
                            onClick={() => onRoute({ screen: "entry", kind: row.kind, id: row.id, mode: "view" })}
                            className="w-full px-3 py-2.5 text-left"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={`rounded-full border-2 border-[#1c1917] px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#1c1917] ${
                                  row.kind === "daily" ? "bg-[#fde047]" : "bg-white"
                                }`}
                              >
                                {row.kind === "daily" ? "Daily" : "Weekly"}
                              </span>
                              <span className="font-mono-retro text-[11px] font-bold text-[#1c1917]">{when}</span>
                            </span>
                            <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#44403c]">{reviewPreview(row.review)}</p>
                          </button>
                          <div className="flex gap-1.5 px-3 pb-2.5">
                            <button
                              type="button"
                              onClick={() => onRoute({ screen: "entry", kind: row.kind, id: row.id, mode: "view" })}
                              className="btn-retro rounded-lg bg-white px-2.5 py-1 text-[12px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => onRoute({ screen: "entry", kind: row.kind, id: row.id, mode: "edit" })}
                              className="btn-retro rounded-lg bg-[#fde047] px-2.5 py-1 text-[12px] font-bold text-[#1c1917]"
                            >
                              Edit
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-[13px] text-[#78716c]">No reviews match these filters.</p>
          )
        ) : (
          <div className="mt-4 rounded-xl border-2 border-[#1c1917] bg-[#fafaf9] px-4 py-6 text-center shadow-[2px_2px_0_#1c1917]">
            <p className="text-[13px] font-semibold text-[#57534e]">No reviews yet.</p>
            <p className="mt-1 text-[12px] text-[#78716c]">Save a daily or weekly review and it will show up here.</p>
          </div>
        )}
      </section>
    </Window>
  );
}

function ReviewEntry({
  data,
  today,
  route,
  onRoute,
  onChange,
  onNote,
}: {
  data: DashData;
  today: string;
  route: Extract<ReviewRoute, { screen: "entry" }>;
  onRoute: (route: ReviewRoute) => void;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string, undo?: () => void) => void;
}) {
  const stored = readReview(data, route.kind, route.id);
  const [draft, setDraft] = useState<WeekReview>(stored || EMPTY_REVIEW);
  const fields = route.kind === "daily" ? DAILY_FIELDS : WEEKLY_FIELDS;
  const weekStart = weekStartOf(today, data.settings.weekStart === 0 ? 0 : 1);

  useEffect(() => {
    if (route.mode !== "edit") return;
    const current = readReview(data, route.kind, route.id) || EMPTY_REVIEW;
    if (sameReview(current, draft)) return;
    const timer = window.setTimeout(() => {
      onChange((latest) => {
        const prev = readReview(latest, route.kind, route.id) || EMPTY_REVIEW;
        if (sameReview(prev, draft)) return latest;
        return withReview(latest, route.kind, route.id, draft);
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [data, draft, onChange, route.id, route.kind, route.mode]);

  function leave(next: ReviewRoute) {
    if (route.mode === "edit") {
      const current = readReview(data, route.kind, route.id) || EMPTY_REVIEW;
      if (!sameReview(current, draft)) onChange((latest) => withReview(latest, route.kind, route.id, draft));
    }
    onRoute(next);
  }

  function removeReview() {
    const removed = readReview(data, route.kind, route.id);
    if (!removed) return;
    const kind = route.kind;
    const id = route.id;
    onChange((latest) => withoutReview(latest, kind, id));
    onRoute({ screen: "entries" });
    onNote("Review deleted.", () => {
      onChange((latest) => withReview(latest, kind, id, removed));
    });
  }

  if (!stored) {
    return (
      <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar">
        <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Review</h1>
        <section className="mt-6 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917]">
          <p className="text-[14px] text-[#57534e]">This review is gone.</p>
          <button
            type="button"
            onClick={() => onRoute({ screen: "entries" })}
            className="btn-retro mt-4 rounded-xl bg-[#fde047] px-3.5 py-2 text-[13px] font-bold text-[#1c1917]"
          >
            Previous reviews
          </button>
        </section>
      </Window>
    );
  }

  const heading = route.kind === "daily" ? formatLongDate(route.id) : weekRangeLabel(route.id);
  const when =
    route.kind === "daily"
      ? route.id === today
        ? `Today · ${formatDayChip(route.id)}`
        : formatDayChip(route.id)
      : route.id === weekStart
        ? `This week · ${weekRangeLabel(route.id)}`
        : weekRangeLabel(route.id);
  const clean = sameReview(stored, draft);
  const savedLabel = !clean ? "Saving…" : "Saved just now";

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">
        {route.kind === "daily" ? "Daily review" : "Weekly review"}
      </h1>
      <section className={entryCard}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#1c1917]/10 pb-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => leave({ screen: "entries" })}
              aria-label="Back to previous reviews"
              title="Previous reviews"
              className="btn-retro mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white text-[#1c1917] hover:bg-[#f5f5f4]"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <div>
              <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">{heading}</h2>
              <p className="mt-1 text-[13px] text-[#57534e]">
                {route.mode === "view" ? `Viewing ${when}` : `Editing ${when}`}
                {route.mode === "view" ? null : (
                  <>
                    <span className="text-[#a8a29e]"> · </span>
                    {savedLabel}
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {route.mode === "view" ? (
              <button
                type="button"
                onClick={() => onRoute({ screen: "entry", kind: route.kind, id: route.id, mode: "edit" })}
                className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
              >
                Edit
              </button>
            ) : null}
            <button
              type="button"
              onClick={removeReview}
              className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
            >
              Delete
            </button>
            <button
              type="button"
              disabled={route.mode === "edit"}
              onClick={() => leave({ screen: "write" })}
              className="btn-retro rounded-xl bg-[#fde047] px-3.5 py-2 text-[13px] font-bold text-[#1c1917] disabled:cursor-default disabled:opacity-45"
            >
              Today&apos;s review
            </button>
          </div>
        </div>
        {route.mode === "view" ? (
          <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto no-scrollbar">
            {fields.map((field) => {
              const text = stored[field.key].trim();
              return (
                <div key={field.key}>
                  <p className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1c1917]">
                    <span className={`h-2 w-2 rounded-full ${field.dot}`} aria-hidden="true" />
                    {field.label}
                  </p>
                  <p className={`mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed ${text ? "text-[#1c1917]" : "text-[#a8a29e]"}`}>
                    {text || "Nothing written."}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-3.5">
            {fields.map((field) => (
              <Field
                key={field.key}
                dot={field.dot}
                label={field.label}
                placeholder={field.placeholder}
                value={draft[field.key]}
                onChange={(value) => setDraft({ ...draft, [field.key]: value })}
              />
            ))}
          </div>
        )}
      </section>
    </Window>
  );
}

function Field({
  dot,
  label,
  placeholder,
  value,
  onChange,
}: {
  dot: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1c1917]">
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </span>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="resize-none rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
        style={{ outline: "none" }}
      />
    </label>
  );
}
