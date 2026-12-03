"use client";

import { useEffect, useState } from "react";
import { weekdayIndex } from "@/lib/dates";
import { getTimezone } from "@/lib/preferences";
import { habitLabel, stackLabel } from "./labels";
import { type DashData, type Habit, type RoutineItem, type Stack, type Task, isChecked, taskSettled, toggleCheck, toggleTask } from "./store";
import { Check, Sheet, Window } from "./ui";

const PRESETS = [
  { id: "every", label: "Every day", days: [0, 1, 2, 3, 4, 5, 6] },
  { id: "weekdays", label: "Weekdays", days: [1, 2, 3, 4, 5] },
  { id: "mwf", label: "Mon Wed Fri", days: [1, 3, 5] },
  { id: "weekends", label: "Weekends", days: [0, 6] },
] as const;

const ICONS = ["sun", "bolt", "target", "moon", "book", "stack"] as const;

function nowStamp() {
  return Date.now();
}

function nextId(prefix: string) {
  return `${prefix}-${nowStamp()}`;
}

type Draft = { id: string; name: string; icon: string; days: number[]; time: string; mode: "create" | "edit" };

function sameDays(left: number[], right: readonly number[]) {
  return left.length === right.length && [...left].sort().every((day, index) => day === [...right].sort()[index]);
}

function scheduleLabel(days: number[]) {
  const preset = PRESETS.find((item) => sameDays(days, item.days));
  if (preset) return preset.label;
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return [...days].sort((a, b) => a - b).map((day) => names[day]).join(" ");
}

function routineDay(iso: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const [, month, day] = iso.split("-").map(Number);
  return `${weekdays[weekdayIndex(iso)]}, ${months[month - 1]} ${day}`;
}

function clockLabel(time: string, clock: "12h" | "24h") {
  const [hourText, minute] = time.slice(0, 5).split(":");
  const hour = Number(hourText);
  if (clock === "24h") return `${String(hour).padStart(2, "0")}:${minute}`;
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${minute} ${suffix}`;
}

function habitStreak(data: DashData, habitId: string, today: string) {
  let cursor = isChecked(data, today, habitId) ? today : addDaysSafe(today, -1);
  let count = 0;
  while (isChecked(data, cursor, habitId) && count < 400) {
    count += 1;
    cursor = addDaysSafe(cursor, -1);
  }
  return count;
}

function addDaysSafe(iso: string, amount: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function routineTime(stack: Stack, data: DashData) {
  if (stack.id === "morning") return data.settings.morningTime || stack.time || "08:00";
  return stack.time || "08:00";
}

function minutesOf(time: string) {
  const [hour, minute] = time.slice(0, 5).split(":").map(Number);
  return hour * 60 + minute;
}

function minutesNow(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  return hour * 60 + minute;
}

function awayLabel(delta: number) {
  if (delta < 60) return `in ${Math.max(delta, 1)} min`;
  const hours = Math.floor(delta / 60);
  const minutes = delta % 60;
  if (!minutes) return `in ${hours}h`;
  return `in ${hours}h ${minutes}m`;
}

function agoLabel(delta: number) {
  if (delta < 60) return `${Math.max(delta, 1)}m ago`;
  const hours = Math.floor(delta / 60);
  const minutes = delta % 60;
  if (!minutes) return `${hours}h ago`;
  return `${hours}h ${minutes}m ago`;
}

function minutesToTime(total: number) {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, total));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function isRoutineSkipped(data: DashData, date: string, stackId: string) {
  return ((data.skips || {})[date] || []).includes(`routine:${stackId}`);
}

function toggleRoutineSkip(data: DashData, date: string, stackId: string): DashData {
  const key = `routine:${stackId}`;
  const current = new Set((data.skips || {})[date] || []);
  if (current.has(key)) current.delete(key);
  else current.add(key);
  return {
    ...data,
    skips: { ...(data.skips || {}), [date]: [...current] },
  };
}

const ROUTINE_EMOJI: Record<string, string> = {
  morning: "🌅",
  sun: "🌅",
  focus: "🧠",
  target: "🧠",
  gym: "🏋",
  bolt: "🏋",
  sleep: "🌙",
  moon: "🌙",
  book: "📖",
};

function routineEmoji(stack: Stack) {
  if (stack.emoji && ROUTINE_EMOJI[stack.emoji]) return ROUTINE_EMOJI[stack.emoji];
  if (ROUTINE_EMOJI[stack.id]) return ROUTINE_EMOJI[stack.id];
  if (stack.emoji && stack.emoji !== "stack") return stack.emoji;
  return "📌";
}

function rowsFor(data: DashData, stack: Stack) {
  const baseTime = routineTime(stack, data);
  const stackHabits = data.habits.filter((habit) => habit.stackId === stack.id);
  const saved = stack.items || [];
  const ordered: string[] = [];
  for (const item of saved) {
    if (item.kind === "habit" && data.habits.some((habit) => habit.id === item.habitId) && !ordered.includes(item.habitId)) ordered.push(item.habitId);
  }
  for (const habit of stackHabits) if (!ordered.includes(habit.id)) ordered.push(habit.id);
  const rows: Array<
    | { key: string; kind: "habit"; habit: Habit; time: string }
    | { key: string; kind: "task"; task: Task; time: string }
  > = ordered.map((habitId) => {
    const item = saved.find((entry) => entry.kind === "habit" && entry.habitId === habitId);
    return {
      key: habitId,
      kind: "habit",
      habit: data.habits.find((habit) => habit.id === habitId)!,
      time: item?.time || baseTime,
    };
  });
  for (const item of saved) {
    if (item.kind !== "task") continue;
    const task = data.tasks.find((row) => row.id === item.taskId);
    if (task && !task.paused) rows.push({ key: task.id, kind: "task", task, time: item.time || task.time || baseTime });
  }
  return rows.sort((a, b) => minutesOf(a.time) - minutesOf(b.time));
}

function RoutineIcon({ name }: { name: string }) {
  const common = { viewBox: "0 0 24 24", className: "h-5 w-5", "aria-hidden": true as const };
  if (name === "sun") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" fill="none" stroke="#1c1917" strokeWidth="2" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "bolt") {
    return (
      <svg {...common}>
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "target") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" fill="none" stroke="#1c1917" strokeWidth="2" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="#1c1917" strokeWidth="2" />
      </svg>
    );
  }
  if (name === "moon") {
    return (
      <svg {...common}>
        <path d="M16 3a8 8 0 1 0 5 13 7 7 0 0 1-5-13Z" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "book") {
    return (
      <svg {...common}>
        <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="4" y="4" width="7" height="7" rx="1.5" fill="none" stroke="#1c1917" strokeWidth="2" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" fill="none" stroke="#1c1917" strokeWidth="2" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" fill="none" stroke="#1c1917" strokeWidth="2" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" fill="none" stroke="#1c1917" strokeWidth="2" />
    </svg>
  );
}

export function RoutinesView({ data, today, onChange }: { data: DashData; today: string; onChange: (next: DashData) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [tab, setTab] = useState<"today" | "all">("today");
  const [pulseId, setPulseId] = useState<string | null>(null);
  const [nowMin, setNowMin] = useState(() => minutesNow(data.settings.timeZone || getTimezone()));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [itemKind, setItemKind] = useState<"habit" | "task">("habit");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [itemTime, setItemTime] = useState("08:00");
  const weekday = weekdayIndex(today);
  const cards = data.stacks.map((stack) => {
    const rows = rowsFor(data, stack);
    const done = rows.filter((row) => (row.kind === "habit" ? isChecked(data, today, row.habit.id) : taskSettled(row.task, today))).length;
    const skipped = isRoutineSkipped(data, today, stack.id);
    const startMin = minutesOf(routineTime(stack, data));
    return { stack, rows, done, total: rows.length, today: stack.days.includes(weekday), skipped, startMin };
  });
  const byTime = (left: (typeof cards)[number], right: (typeof cards)[number]) => left.startMin - right.startMin;
  const due = cards.filter((card) => card.today).sort(byTime);
  const activeDue = due.filter((card) => !card.skipped);
  const doneToday = activeDue.reduce((sum, card) => sum + card.done, 0);
  const totalToday = activeDue.reduce((sum, card) => sum + card.total, 0);
  const percent = totalToday ? Math.round((doneToday / totalToday) * 100) : 0;

  const isCardDone = (card: (typeof cards)[number]) => card.skipped || (card.total > 0 && card.done >= card.total);
  const doneCards = due.filter(isCardDone);
  const overdueCards = due.filter((card) => !isCardDone(card) && card.startMin <= nowMin);
  const upcomingCards = due.filter((card) => !isCardDone(card) && card.startMin > nowMin);

  const nowPos = Math.max(2, Math.min(98, ((nowMin - 360) / 1020) * 100));
  const upNext = upcomingCards[0] || overdueCards[0] || null;
  const earlierOpen = overdueCards.reduce((sum, card) => sum + Math.max(card.total - card.done, 0), 0);
  const earlierBeside = upNext && upNext.startMin <= nowMin ? Math.max(earlierOpen - (upNext.total - upNext.done), 0) : earlierOpen;
  const heroDetail = !totalToday
    ? due.length && doneCards.length === due.length
      ? "All skipped or done for today"
      : "Nothing scheduled today"
    : doneToday >= totalToday
      ? "You're done for today"
      : upNext
        ? `Next up: ${stackLabel(upNext.stack.name)} at ${clockLabel(routineTime(upNext.stack, data), data.settings.clock)}${upNext.startMin > nowMin ? ` (${awayLabel(upNext.startMin - nowMin)})` : ""}${earlierBeside ? ` · ${earlierBeside} earlier ${earlierBeside === 1 ? "item" : "items"} still open` : ""}`
        : "You're done for today";

  useEffect(() => {
    const zone = data.settings.timeZone || getTimezone();
    const id = window.setInterval(() => setNowMin(minutesNow(zone)), 30000);
    return () => window.clearInterval(id);
  }, [data.settings.timeZone]);

  useEffect(() => {
    if (!pulseId || openId !== pulseId) return;
    document.querySelector<HTMLElement>(`[data-routine="${pulseId}"] [data-undone="true"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [pulseId, openId]);

  useEffect(() => {
    if (!draft && !adding) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (draft) setDraft(null);
      if (adding) setAdding(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft, adding]);

  function saveDraft() {
    if (!draft || !draft.name.trim()) return;
    const name = draft.name.trim();
    if (draft.mode === "create") {
      const stack: Stack = { id: draft.id, name, emoji: draft.icon, days: draft.days, time: draft.time, items: [] };
      onChange({ ...data, stacks: [...data.stacks, stack] });
    } else {
      onChange({
        ...data,
        stacks: data.stacks.map((stack) => (stack.id === draft.id ? { ...stack, name, emoji: draft.icon, days: draft.days, time: draft.time } : stack)),
      });
    }
    setDraft(null);
  }

  function addItem(stack: Stack) {
    if (!selectedItemId) return;
    const time = itemTime || routineTime(stack, data);
    if (itemKind === "habit") {
      const habit = data.habits.find((entry) => entry.id === selectedItemId);
      if (!habit) return;
      const item: RoutineItem = { id: `rh-${habit.id}`, kind: "habit", habitId: habit.id, time };
      onChange({
        ...data,
        stacks: data.stacks.map((row) => (row.id === stack.id ? { ...row, items: [...row.items, item] } : row)),
      });
    } else {
      const task = data.tasks.find((entry) => entry.id === selectedItemId);
      if (!task) return;
      const item: RoutineItem = { id: `rt-${task.id}`, kind: "task", taskId: task.id, time };
      onChange({
        ...data,
        stacks: data.stacks.map((row) => (row.id === stack.id ? { ...row, items: [...row.items, item] } : row)),
      });
    }
    setSelectedItemId("");
    setAdding(null);
  }

  function start(stackId: string) {
    setTab("today");
    setOpenId(stackId);
    setPulseId(stackId);
    window.setTimeout(() => setPulseId((current) => (current === stackId ? null : current)), 2600);
  }

  function statusFor(card: (typeof cards)[number]) {
    if (!card.today) return { label: "Not today", tone: "later" as const };
    if (card.skipped) return { label: "Skipped", tone: "skipped" as const };
    if (card.total > 0 && card.done >= card.total) return { label: "Done", tone: "done" as const };
    if (card.startMin <= nowMin) return { label: "Past due", tone: "open" as const };
    if (upcomingCards[0]?.stack.id === card.stack.id) return { label: "Up next", tone: "next" as const };
    return { label: "Later today", tone: "later" as const };
  }

  function timeLineFor(card: (typeof cards)[number], tone: ReturnType<typeof statusFor>["tone"]) {
    const time = clockLabel(routineTime(card.stack, data), data.settings.clock);
    if (!card.today) return `${scheduleLabel(card.stack.days)} · ${time}`;
    if (tone === "done") return "Completed";
    if (tone === "skipped") return "Skipped today";
    if (tone === "open") return `Was due ${time} · ${agoLabel(Math.max(1, nowMin - card.startMin))}`;
    return `Starts ${time} · ${awayLabel(Math.max(1, card.startMin - nowMin))}`;
  }

  function overview(card: (typeof cards)[number]) {
    const status = statusFor(card);
    const badge =
      status.tone === "done"
        ? "bg-[#dcfce7] text-[#1c1917]"
        : status.tone === "skipped"
          ? "bg-[#f5f5f4] text-[#6b6862]"
          : status.tone === "open"
            ? "bg-[#fde047] text-[#1c1917]"
            : status.tone === "next"
              ? "bg-[#1c1917] text-white"
              : "bg-white text-[#1c1917]";
    const cardTone =
      status.tone === "done"
        ? "border-2 bg-[#f0fdf4] shadow-[2px_2px_0_#1c1917]"
        : status.tone === "skipped"
          ? "border-2 bg-[#faf9f6] shadow-[2px_2px_0_#1c1917]"
          : status.tone === "open"
            ? "border-2 bg-[#fffbeb] shadow-[2px_2px_0_#1c1917]"
            : status.tone === "next"
              ? "border-[3px] bg-white shadow-[4px_4px_0_#1c1917]"
              : "border-2 bg-white shadow-[2px_2px_0_#1c1917]";
    return (
      <article data-routine={card.stack.id} className={`flex h-full flex-col rounded-xl border-[#1c1917] p-3.5 ${cardTone}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-[#1c1917] bg-[#fffbeb] text-[20px]" aria-hidden="true">
              {routineEmoji(card.stack)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-[22px] leading-tight">{stackLabel(card.stack.name)}</h2>
            </div>
          </div>
          <span className={`shrink-0 rounded-full border-2 border-[#1c1917] px-2.5 py-0.5 text-[12px] ${badge}`} style={{ fontWeight: 700 }}>
            {status.label}
          </span>
        </div>
        <p className="mt-2 text-[13px] leading-5 text-[#444]">{timeLineFor(card, status.tone)}</p>

        {card.total ? (
          <span className="mt-3 block h-2 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
            <span
              className={`block h-full transition-[width] duration-300 ${status.tone === "done" ? "bg-[#16a34a]" : status.tone === "skipped" ? "bg-[#d6d3cd]" : "bg-[#fde047]"}`}
              style={{ width: `${Math.round((card.done / card.total) * 100)}%` }}
            />
          </span>
        ) : (
          <p className="mt-3 text-[13px] text-[#6b6862]">Nothing here yet.</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex items-center gap-3">
            <p className="font-mono-retro text-[12px] text-[#444]">
              {card.done}/{card.total} done
            </p>
            {status.tone === "open" ? (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full border border-[#1c1917]/30 bg-white/85 px-2.5 py-1 font-mono-retro text-[11px] font-bold text-[#6b6862] transition-colors hover:border-[#1c1917] hover:bg-white hover:text-[#1c1917]"
                onClick={() => onChange(toggleRoutineSkip(data, today, card.stack.id))}
              >
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 5 8 7-8 7V5ZM19 5v14" />
                </svg>
                Skip today
              </button>
            ) : null}
          </div>
          <button type="button" className="btn-retro rounded-full bg-white px-3 py-1 text-[13px]" style={{ fontWeight: 700 }} onClick={() => setOpenId(card.stack.id)}>
            Open
          </button>
        </div>
      </article>
    );
  }

  const activeCard = openId ? cards.find((card) => card.stack.id === openId) ?? null : null;

  return (
    <Window className="routines flex h-[calc(100dvh-8.5rem)] w-full min-h-0 flex-col md:h-[calc(100dvh-1.5rem)]" bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <style>{`
        .heytick-app .routines.os-window { overflow: visible; }
        @keyframes rt-pulse { 0%, 100% { box-shadow: 0 0 0 0 #fde047; } 50% { box-shadow: 0 0 0 6px #fde047; } }
        .rt-pulse { animation: rt-pulse 0.8s ease-in-out 3; }
        @media (prefers-reduced-motion: reduce) { .rt-pulse { animation: none; outline: 3px solid #fde047; } }
      `}</style>
      {activeCard ? (
        (() => {
          const { stack, rows, done, total } = activeCard;
          const clear = total > 0 && done === total;
          const time = clockLabel(routineTime(stack, data), data.settings.clock);
          const firstUndone = rows.find((row) => (row.kind === "habit" ? !isChecked(data, today, row.habit.id) : !taskSettled(row.task, today)))?.key;
          return (
            <div data-routine={stack.id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px]"
                  style={{ fontWeight: 700 }}
                  onClick={() => {
                    setAdding(null);
                    setOpenId(null);
                  }}
                >
                  ← Routines
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]"
                    style={{ fontWeight: 700 }}
                    onClick={() => {
                      setAdding(stack.id);
                      setItemKind("habit");
                      setSelectedItemId("");
                      setItemTime(routineTime(stack, data));
                    }}
                  >
                    + Add item
                  </button>
                  <button
                    type="button"
                    className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px]"
                    style={{ fontWeight: 700 }}
                    onClick={() => setDraft({ id: stack.id, name: stack.name, icon: stack.emoji || "stack", days: stack.days, time: routineTime(stack, data), mode: "edit" })}
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-[#1c1917] bg-[#fde047] text-[24px] shadow-[2px_2px_0_#1c1917]" aria-hidden="true">
                    {routineEmoji(stack)}
                  </span>
                  <div className="min-w-0">
                    <h1 className="text-3xl leading-tight tracking-tight sm:text-4xl">{stackLabel(stack.name)}</h1>
                    <p className="mt-1 text-[14px] text-[#444]">
                      {scheduleLabel(stack.days)} · {time} · {total} {total === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full border-2 border-[#1c1917] px-3 py-1 text-[13px] ${clear ? "bg-[#dcfce7]" : "bg-[#fde047]"}`} style={{ fontWeight: 700 }}>
                  {clear ? "All done" : `${done} of ${total} done`}
                </span>
              </div>

              {total ? (
                <span className="mt-4 block h-2.5 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
                  <span className={`block h-full transition-[width] duration-300 ${clear ? "bg-[#16a34a]" : "bg-[#fde047]"}`} style={{ width: `${Math.round((done / total) * 100)}%` }} />
                </span>
              ) : null}

              {rows.length ? (
                <ul className="mt-5 grid gap-2.5">
                  {rows.map((row) => {
                    const on = row.kind === "habit" ? isChecked(data, today, row.habit.id) : taskSettled(row.task, today);
                    const title = habitLabel(row.kind === "habit" ? row.habit.name : row.task.name);
                    const duration = row.kind === "habit" ? row.habit.tag : row.task.tag || "";
                    const streak = row.kind === "habit" ? habitStreak(data, row.habit.id, today) : 0;
                    const itemMin = minutesOf(row.time);
                    const dueNow = !on && itemMin <= nowMin;
                    const timeState = on ? "Done" : dueNow ? agoLabel(Math.max(1, nowMin - itemMin)) : awayLabel(Math.max(1, itemMin - nowMin));
                    return (
                      <li
                        key={row.key}
                        data-undone={on ? undefined : "true"}
                        className={`flex flex-wrap items-center gap-3 rounded-xl border-2 border-[#1c1917] px-3.5 py-2.5 shadow-[2px_2px_0_#1c1917] ${
                          on ? "bg-[#f0fdf4]" : dueNow ? "bg-[#fffbeb]" : "bg-white"
                        } ${pulseId === stack.id && row.key === firstUndone ? "rt-pulse" : ""}`}
                      >
                        <div className="flex w-24 shrink-0 flex-col rounded-lg border-2 border-[#1c1917] bg-white px-2 py-1 shadow-[2px_2px_0_#1c1917]">
                          <span className="font-mono-retro text-[12px] font-bold text-[#1c1917]">
                            {clockLabel(row.time, data.settings.clock)}
                          </span>
                          <span className={`font-mono-retro text-[10px] ${on ? "text-[#16a34a]" : dueNow ? "font-bold text-[#b45309]" : "text-[#6b6862]"}`}>
                            {timeState}
                          </span>
                        </div>
                        <Check
                          on={on}
                          label={title}
                          onToggle={() => {
                            if (row.kind === "habit") {
                              onChange(toggleCheck(data, today, row.habit.id));
                              return;
                            }
                            onChange({ ...data, tasks: toggleTask(data.tasks, row.task.id, today).tasks });
                          }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className={`text-[15px] leading-5 ${on ? "text-[#a8a29e] line-through" : "font-semibold text-[#1c1917]"}`}>{title}</p>
                          {duration ? <p className="font-mono-retro text-[11px] text-[#6b6862]">{duration}</p> : null}
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono-retro text-[11px] font-bold ${
                            row.kind === "habit"
                              ? streak > 0
                                ? "border-[#1c1917] bg-[#bbf7d0] text-[#1c1917]"
                                : "border-[#1c1917]/25 bg-[#faf9f6] text-[#6b6862]"
                              : "border-[#1c1917]/30 bg-[#dbeafe] text-[#1c1917]"
                          }`}
                        >
                          {row.kind === "habit" ? `${streak} ${streak === 1 ? "day" : "days"}` : "Task · Daily"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-5 rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] px-4 py-6 text-center text-[14px] text-[#6b6862] shadow-[2px_2px_0_#1c1917]">
                  Nothing in this routine yet. Add a habit or task to get started.
                </p>
              )}

              {adding === stack.id ? (() => {
                const inRoutineHabits = new Set(rows.filter((r) => r.kind === "habit").map((r) => r.habit.id));
                const inRoutineTasks = new Set(rows.filter((r) => r.kind === "task").map((r) => r.task.id));
                const recurringTaskIds = new Set(
                  data.stacks.flatMap((s) => s.items.filter((i) => i.kind === "task").map((i) => i.taskId)),
                );
                const availableHabits = data.habits.filter((h) => !inRoutineHabits.has(h.id));
                const availableTasks = data.tasks.filter(
                  (t) => !inRoutineTasks.has(t.id) && (t.habitId != null || recurringTaskIds.has(t.id)),
                );
                const choices = itemKind === "habit" ? availableHabits : availableTasks;

                return (
                  <Sheet title="Add item" barTitle="Add item" iconClose onClose={() => setAdding(null)}>
                    <form
                      className="grid gap-3"
                      onSubmit={(event) => {
                        event.preventDefault();
                        addItem(stack);
                      }}
                    >
                      <div className="flex gap-1.5">
                        {(
                          [
                            ["habit", "Existing habits"],
                            ["task", "Recurring tasks"],
                          ] as const
                        ).map(([kind, label]) => (
                          <button
                            key={kind}
                            type="button"
                            className={`rounded-full border-2 border-[#1c1917] px-3 py-1 text-[12px] ${itemKind === kind ? "bg-[#fde047]" : "bg-white"}`}
                            style={{ fontWeight: 700 }}
                            onClick={() => {
                              setItemKind(kind);
                              setSelectedItemId("");
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      {choices.length ? (
                        <div className="grid max-h-56 gap-1.5 overflow-y-auto">
                          {choices.map((choice) => {
                            const selected = selectedItemId === choice.id;
                            const title = habitLabel(choice.name);
                            return (
                              <button
                                key={choice.id}
                                type="button"
                                onClick={() => setSelectedItemId(choice.id)}
                                className={`flex items-center justify-between gap-2 rounded-xl border-2 border-[#1c1917] px-3 py-2 text-left text-[14px] transition-colors ${
                                  selected ? "bg-[#fde047] font-bold" : "bg-white hover:bg-[#fffbe6]"
                                }`}
                              >
                                <span className="truncate">{title}</span>
                                {choice.tag ? (
                                  <span className="shrink-0 font-mono-retro text-[11px] text-[#6b6862]">{choice.tag}</span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] px-3 py-3 text-[13px] text-[#6b6862] shadow-[2px_2px_0_#1c1917]">
                          {itemKind === "habit"
                            ? "All existing habits are already in this routine."
                            : "No recurring tasks available to add."}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="flex items-center gap-2 text-[13px] font-bold">
                          <span>Time</span>
                          <input
                            type="time"
                            aria-label="Time"
                            value={itemTime}
                            onChange={(event) => setItemTime(event.target.value)}
                            className="rounded-[10px] border-2 border-[#1c1917] bg-white px-3 py-1.5 font-mono-retro text-[13px] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                            style={{ outline: "none" }}
                          />
                        </label>
                        <button
                          type="submit"
                          disabled={!selectedItemId}
                          className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] disabled:opacity-50"
                          style={{ fontWeight: 700 }}
                        >
                          Add to routine
                        </button>
                      </div>
                    </form>
                  </Sheet>
                );
              })() : null}
            </div>
          );
        })()
      ) : (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Routines</h1>
              <p className="mt-1.5 text-[14px] text-[#6b6862]">Habits and recurring tasks, run on a schedule</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#1c1917] bg-[#fffbeb] px-3 py-1 font-mono-retro text-[12px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
                <span className="h-2 w-2 rounded-full border border-[#1c1917] bg-[#fde047]" aria-hidden="true" />
                {routineDay(today)}
              </span>
              {tab === "all" ? (
                <button
                  type="button"
                  className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]"
                  style={{ fontWeight: 700 }}
                  onClick={() => setDraft({ id: nextId("s"), name: "", icon: "sun", days: [0, 1, 2, 3, 4, 5, 6], time: "08:00", mode: "create" })}
                >
                  + New routine
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Routines">
            {(
              [
                ["today", "Today"],
                ["all", "All routines"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={`rounded-full border-2 border-[#1c1917] px-3 py-1 text-[13px] ${tab === id ? "bg-[#fde047]" : "bg-white"}`}
                style={{ fontWeight: 700 }}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "today" ? (
            <>
              <section className="mt-4 rounded-xl border-2 border-[#1c1917] bg-white p-4 shadow-[2px_2px_0_#1c1917]">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center rounded-lg border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[13px] font-bold">
                        {percent}%
                      </span>
                      <p className="text-[18px] font-bold tracking-tight text-[#1c1917]">
                        {doneToday} of {totalToday} done today
                      </p>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-5 text-[#444]">{heroDetail}</p>
                  </div>
                  {upNext ? (
                    <button type="button" className="btn-retro rounded-xl bg-[#1c1917] px-4 py-2 text-[14px] text-white" style={{ fontWeight: 700 }} onClick={() => start(upNext.stack.id)}>
                      Start {stackLabel(upNext.stack.name)}
                    </button>
                  ) : null}
                </div>

                <div className="mt-4 border-t border-stone-200 pt-3.5">
                  <div className="relative h-5">
                    <span
                      className="absolute top-0 z-10 whitespace-nowrap rounded bg-[#1c1917] px-1.5 py-0.5 text-[11px] text-white"
                      style={{
                        left: `${nowPos}%`,
                        fontWeight: 700,
                        transform: nowPos > 82 ? "translateX(-100%)" : nowPos < 18 ? "none" : "translateX(-50%)",
                      }}
                    >
                      Now · {clockLabel(minutesToTime(nowMin), data.settings.clock)}
                    </span>
                  </div>
                  <div className="relative mt-1 h-10">
                    <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full border border-[#1c1917] bg-[#faf9f6]" />
                    <div
                      className="absolute top-0 bottom-0 z-10 w-0.5 -translate-x-1/2 bg-[#ef4444]"
                      style={{ left: `${nowPos}%` }}
                    />
                    {due.map((card) => {
                      const tone = statusFor(card).tone;
                      const pos = Math.max(2, Math.min(98, ((card.startMin - 360) / 1020) * 100));
                      const pinClass =
                        tone === "done" || tone === "skipped"
                          ? "bg-[#22c55e] text-[#1c1917]"
                          : tone === "open"
                            ? "bg-[#fde047] text-[#1c1917]"
                            : tone === "next"
                              ? "bg-[#1c1917] text-white"
                              : "bg-white text-[#1c1917]";
                      return (
                        <button
                          key={card.stack.id}
                          type="button"
                          title={`${stackLabel(card.stack.name)} · ${clockLabel(routineTime(card.stack, data), data.settings.clock)}`}
                          onClick={() => setOpenId(card.stack.id)}
                          style={{ left: `${pos}%` }}
                          className={`absolute top-1/2 z-20 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#1c1917] text-[14px] shadow-[1px_1px_0_#1c1917] transition-transform hover:scale-110 ${pinClass}`}
                        >
                          {routineEmoji(card.stack)}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-1 flex justify-between font-mono-retro text-[10px] text-[#6b6862]">
                    <span>6 AM</span>
                    <span>10 AM</span>
                    <span>2 PM</span>
                    <span>6 PM</span>
                    <span>11 PM</span>
                  </div>
                </div>
              </section>

              <ol className="mt-5 grid items-stretch gap-4 lg:grid-cols-3">
                {due.map((card) => (
                  <li key={card.stack.id}>{overview(card)}</li>
                ))}
              </ol>
            </>
          ) : (
            <div className="mt-4 grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[...cards].sort(byTime).map((card) => (
                <div key={card.stack.id}>{overview(card)}</div>
              ))}
            </div>
          )}
        </>
      )}

      {draft ? (
        <Sheet title={draft.mode === "create" ? "New routine" : "Edit routine"} barTitle={draft.mode === "create" ? "New routine" : "Edit routine"} iconClose onClose={() => setDraft(null)}>
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
          >
            <label className="grid gap-1 text-[13px]" style={{ fontWeight: 700 }}>
              Name
              <input
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                className="rounded-[10px] border-2 border-[#1c1917] px-3 py-2 transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                style={{ fontSize: 16, fontWeight: 400, outline: "none" }}
                autoFocus
              />
            </label>
            <div>
              <p className="text-[13px]" style={{ fontWeight: 700 }}>Icon</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {ICONS.map((icon) => (
                  <button key={icon} type="button" aria-label={icon} className={`grid h-10 w-10 place-items-center rounded-xl border-2 border-[#1c1917] ${draft.icon === icon ? "bg-[#fde047]" : "bg-white"}`} onClick={() => setDraft({ ...draft, icon })}>
                    <RoutineIcon name={icon} />
                  </button>
                ))}
              </div>
            </div>
            <label className="grid gap-1 text-[13px]" style={{ fontWeight: 700 }}>
              Starts
              <input
                type="time"
                value={draft.time}
                onChange={(event) => setDraft({ ...draft, time: event.target.value || draft.time })}
                className="w-36 rounded-[10px] border-2 border-[#1c1917] px-3 py-2 transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                style={{ fontSize: 14, outline: "none" }}
              />
            </label>
            <button type="submit" disabled={!draft.name.trim()} className="btn-retro rounded-xl bg-[#fde047] px-3 py-2 text-[13px] disabled:opacity-50" style={{ fontWeight: 700 }}>
              {draft.mode === "create" ? "Create routine" : "Save"}
            </button>
          </form>
        </Sheet>
      ) : null}
    </Window>
  );
}
