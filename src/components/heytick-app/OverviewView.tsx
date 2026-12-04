"use client";

import { addDays, formatShortDate } from "@/lib/dates";
import { clockLabel } from "./focus";
import { bestStreak, isChecked, isScheduled, mondayOf, toggleCheck, toggleTask, type DashData, type FocusTimer, type ViewId } from "./store";
import { Window } from "./ui";

const shell = "rail flex w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1";
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const navPillClass =
  "inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#1c1917] bg-white px-2.5 py-1 text-[12px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#fde047] hover:shadow-[3px_3px_0_#1c1917] sm:px-3";
const sectionTitle = "font-semibold tracking-tight text-xl leading-[1.15] text-[#1c1917] sm:text-2xl";

function formatTodayHeading(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);
}

export default function OverviewView({
  data,
  today,
  streak,
  week,
  timer,
  seconds,
  onToggleTimer,
  onOpen,
  onJournal,
  onChange,
}: {
  data: DashData;
  today: string;
  streak: number;
  week: number;
  timer: FocusTimer;
  seconds: number;
  onToggleTimer: () => void;
  onOpen: (view: ViewId) => void;
  onJournal: (id?: string) => void;
  onChange: (next: DashData) => void;
}) {
  const due = data.habits.filter((habit) => isScheduled(habit, today));
  const doneHabits = due.filter((habit) => isChecked(data, today, habit.id));
  const todayPct = due.length ? Math.round((doneHabits.length / due.length) * 100) : 0;

  const openTasks = data.tasks.filter((task) => !task.done && !task.paused);
  const overdueTasks = openTasks.filter((task) => task.due && task.due < today);
  const sortedTasks = [...openTasks].sort((a, b) => {
    const aDue = a.due || "9999-99-99";
    const bDue = b.due || "9999-99-99";
    return aDue.localeCompare(bDue);
  });

  const best = bestStreak(data, today);
  const weekStart = mondayOf(today);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const iso = addDays(weekStart, index);
    const scheduled = data.habits.filter((habit) => isScheduled(habit, iso));
    const checked = scheduled.filter((habit) => isChecked(data, iso, habit.id)).length;
    const rate = scheduled.length ? checked / scheduled.length : 0;
    return { iso, label: DAY_LABELS[index], rate, today: iso === today, future: iso > today };
  });

  const todayFocus = timer.log.filter((entry) => entry.date === today);
  const focusMinutes = todayFocus.reduce((sum, entry) => sum + entry.minutes, 0);
  const clockShown = clockLabel(seconds);

  const journalEntries = Object.values(data.journal || {}).filter((entry) => entry.date === today);
  const latestTodayJournal = journalEntries.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))[0];

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar sm:p-6">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Overview</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-2.5">
            <p className="text-[14px] text-[#57534e] sm:text-[15px]">Today, in one glance.</p>
            <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
              {formatTodayHeading(today)}
            </span>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5 pb-0.5 pr-0.5 sm:flex sm:w-auto sm:flex-wrap sm:justify-end sm:gap-2">
          <button
            type="button"
            onClick={() => onOpen("focus")}
            className="btn-retro inline-flex items-center justify-center rounded-xl bg-white px-3 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4] sm:px-3.5"
          >
            Focus timer
          </button>
          <button
            type="button"
            onClick={() => onJournal(latestTodayJournal?.id)}
            className="btn-retro inline-flex items-center justify-center rounded-xl bg-white px-3 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4] sm:px-3.5"
          >
            Journal
          </button>
          <button
            type="button"
            onClick={() => onOpen("review")}
            className="btn-retro inline-flex items-center justify-center rounded-xl bg-white px-3 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4] sm:px-3.5"
          >
            Review
          </button>
          <button
            type="button"
            onClick={() => onOpen("habits")}
            className="btn-retro inline-flex items-center justify-center rounded-xl bg-[#fde047] px-3.5 py-2 text-[13px] font-bold text-[#1c1917] sm:px-4"
          >
            Open habits →
          </button>
        </div>
      </div>

      <div className="mt-4 grid shrink-0 grid-cols-2 gap-2.5 pr-1 pb-1 sm:gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onOpen("habits")}
          className="flex min-h-[112px] min-w-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] px-3 py-3 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-3.5"
        >
          <div className="flex w-full min-w-0 items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Today</p>
            <span className="shrink-0 font-mono-retro text-[10px] font-bold text-[#57534e]">
              {doneHabits.length}/{due.length}
            </span>
          </div>
          <p className="mt-2 font-heading text-[26px] font-bold leading-none tracking-tight text-[#1c1917] sm:text-[30px]">{due.length ? `${todayPct}%` : "—"}</p>
          <div className="mt-2.5 grid gap-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full border border-[#1c1917] bg-white">
              <div className="h-full bg-[#fde047]" style={{ width: `${due.length ? todayPct : 0}%` }} />
            </div>
            <p className="truncate text-[11px] font-medium text-[#57534e] sm:text-[12px]">
              {due.length ? `${doneHabits.length} of ${due.length} habits done` : "Nothing scheduled"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpen("stats")}
          className="flex min-h-[112px] min-w-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-3 py-3 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-3.5"
        >
          <div className="flex w-full min-w-0 items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Streak</p>
            <span className="min-w-0 truncate font-mono-retro text-[10px] font-bold text-[#57534e]">
              {data.shields} {data.shields === 1 ? "shield" : "shields"}
            </span>
          </div>
          <p className="mt-2 font-heading text-[26px] font-bold leading-none tracking-tight text-[#1c1917] sm:text-[30px]">{streak}d</p>
          <p className="mt-2.5 truncate text-[11px] font-medium text-[#57534e] sm:text-[12px]">Best streak {best}d</p>
        </button>

        <button
          type="button"
          onClick={() => onOpen("tasks")}
          className="flex min-h-[112px] min-w-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-3 py-3 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5 sm:min-h-0 sm:px-4 sm:py-3.5"
        >
          <div className="flex w-full min-w-0 items-center justify-between gap-1">
            <p className="truncate font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Open tasks</p>
            {overdueTasks.length ? (
              <span className="shrink-0 rounded-full bg-[#fef2f2] px-1.5 py-0.5 font-mono-retro text-[9px] font-bold text-[#dc2626] sm:px-2 sm:text-[10px]">
                {overdueTasks.length} overdue
              </span>
            ) : null}
          </div>
          <p className="mt-2 font-heading text-[26px] font-bold leading-none tracking-tight text-[#1c1917] sm:text-[30px]">{openTasks.length}</p>
          <p className={`mt-2.5 truncate text-[11px] font-medium sm:text-[12px] ${overdueTasks.length ? "text-[#dc2626]" : "text-[#57534e]"}`}>
            {overdueTasks.length ? `${overdueTasks.length} need attention` : "All on track"}
          </p>
        </button>

        <div className="flex min-h-[112px] min-w-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-3 py-3 shadow-[3px_3px_0_#1c1917] sm:min-h-0 sm:px-4 sm:py-3.5">
          <div className="flex items-center justify-between gap-1.5">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">
              {timer.mode === "break" ? "Break" : "Focus"}
            </p>
            <span className="shrink-0 font-mono-retro text-[10px] font-bold text-[#57534e]">{focusMinutes}m today</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => onOpen("focus")}
              className="min-w-0 font-heading text-[20px] font-bold leading-none tracking-tight tabular-nums text-[#1c1917] hover:underline sm:text-[30px]"
            >
              {clockShown}
            </button>
            <button
              type="button"
              onClick={onToggleTimer}
              className="btn-retro shrink-0 rounded-lg bg-[#fde047] px-2 py-1 text-[11px] font-bold text-[#1c1917] sm:px-2.5"
            >
              {timer.running ? "Pause" : "Start"}
            </button>
          </div>
          <p className="mt-2.5 truncate text-[11px] font-medium text-[#57534e] sm:text-[12px]">
            {timer.label.trim() || `${todayFocus.length} ${todayFocus.length === 1 ? "session" : "sessions"} logged`}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 pr-1 pb-1 md:min-h-0 md:flex-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="flex flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5 md:min-h-0">
          <div className="no-scrollbar md:min-h-0 md:flex-1 md:overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className={sectionTitle}>Today&apos;s habits</h2>
                <span className="rounded-full border border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                  {doneHabits.length}/{due.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpen("habits")}
                className={navPillClass}
              >
                View all →
              </button>
            </div>

            {due.length ? (
              <ul className="mt-3 grid gap-2 pb-1 pr-1">
                {due.slice(0, 5).map((habit) => {
                  const checked = isChecked(data, today, habit.id);
                  return (
                    <li key={habit.id}>
                      <button
                        type="button"
                        onClick={() => onChange(toggleCheck(data, today, habit.id))}
                        className={`flex w-full items-center justify-between gap-2.5 rounded-xl border-2 border-[#1c1917] px-3 py-2.5 text-left shadow-[2px_2px_0_#1c1917] transition sm:gap-3 sm:px-3.5 ${
                          checked ? "bg-[#fefce8]" : "bg-white hover:bg-[#fffbeb]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 border-[#1c1917] ${
                              checked ? "bg-[#fde047]" : "bg-white"
                            }`}
                            aria-hidden="true"
                          >
                            {checked ? (
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20 6 9 17l-5-5" />
                              </svg>
                            ) : null}
                          </span>
                          <span className={`truncate text-[14px] font-semibold ${checked ? "text-[#57534e] line-through" : "text-[#1c1917]"}`}>
                            {habit.name}
                          </span>
                        </div>
                        {habit.category || habit.tag ? (
                          <span className="max-w-[92px] shrink-0 truncate rounded-full border-2 border-[#1c1917] bg-white px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#57534e] sm:max-w-none">
                            {habit.category || habit.tag}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3.5 text-[14px] text-[#78716c]">No habits scheduled for today.</p>
            )}
          </div>
          <div className="mt-3 flex shrink-0 items-center justify-between gap-2 border-t-2 border-[#efece6] pt-3 text-[12px] text-[#57534e]">
            <span className="min-w-0">
              {due.length > 5
                ? `+${due.length - 5} more scheduled today`
                : due.length === 0
                  ? "Nothing scheduled"
                  : doneHabits.length === due.length
                    ? "All habits completed today"
                    : `${due.length - doneHabits.length} remaining today`}
            </span>
            <span className="shrink-0 font-mono-retro text-[11px] font-bold text-[#1c1917]">{due.length ? `${todayPct}% done` : "Nothing scheduled"}</span>
          </div>
        </section>

        <div className="no-scrollbar flex flex-col gap-4 pr-1.5 pb-1.5 md:min-h-0 md:overflow-y-auto">
          <section className="flex flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className={sectionTitle}>Up next</h2>
                <span className="shrink-0 rounded-full border-2 border-[#1c1917] bg-[#fafaf9] px-2 py-0.5 font-mono-retro text-[11px] font-bold text-[#57534e] sm:px-2.5">
                  {openTasks.length} open
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpen("tasks")}
                className={navPillClass}
              >
                View all →
              </button>
            </div>

            {sortedTasks.length ? (
              <ul className="mt-3 grid gap-2 pb-1 pr-1">
                {sortedTasks.slice(0, 3).map((task) => {
                  const isOverdue = Boolean(task.due && task.due < today);
                  const isDueToday = task.due === today;
                  const dueLabel = !task.due ? "" : isOverdue ? "Overdue" : isDueToday ? "Today" : formatShortDate(task.due);
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, tasks: toggleTask(data.tasks, task.id, today).tasks })}
                        className="flex w-full items-start gap-2.5 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2.5 text-left shadow-[2px_2px_0_#1c1917] transition hover:bg-[#fffbeb] sm:items-center sm:gap-3 sm:px-3.5"
                      >
                        <span className="mt-0.5 h-4 w-4 shrink-0 rounded border-2 border-[#1c1917] bg-white sm:mt-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 break-words text-[14px] font-semibold leading-snug text-[#1c1917]">{task.name}</span>
                        {task.due ? (
                          <span
                            className={`shrink-0 rounded-full border-2 border-[#1c1917] px-2 py-0.5 font-mono-retro text-[10px] font-bold ${
                              isOverdue
                                ? "bg-[#fef2f2] text-[#b91c1c]"
                                : isDueToday
                                  ? "bg-[#fde047] text-[#1c1917]"
                                  : "bg-white text-[#57534e]"
                            }`}
                          >
                            {dueLabel}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3.5 text-[14px] text-[#78716c]">No open tasks. Enjoy the clear list.</p>
            )}
            <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-[#efece6] pt-3 text-[12px] text-[#57534e]">
              <span className="min-w-0">
                {sortedTasks.length > 3
                  ? `+${sortedTasks.length - 3} more open`
                  : openTasks.length === 0
                    ? "All caught up"
                    : `${openTasks.length} open total`}
              </span>
              <span className={`shrink-0 font-mono-retro text-[11px] font-bold ${overdueTasks.length ? "text-[#dc2626]" : "text-[#1c1917]"}`}>
                {overdueTasks.length ? `${overdueTasks.length} overdue` : "On track"}
              </span>
            </div>
          </section>

          <section className="flex flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5 md:min-h-0 md:flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className={sectionTitle}>This week</h2>
                <span className="shrink-0 rounded-full border-2 border-[#1c1917] bg-[#bbf7d0] px-2 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917] sm:px-2.5">
                  {week}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpen("review")}
                className={navPillClass}
              >
                <span className="sm:hidden">Review</span>
                <span className="hidden sm:inline">Weekly review →</span>
              </button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-2">
              {weekDays.map((day) => {
                const pct = Math.round(day.rate * 100);
                return (
                  <div key={day.iso} className="flex min-w-0 flex-col items-center gap-1.5">
                    <span className={`w-full truncate text-center font-mono-retro text-[8px] font-bold leading-none sm:text-[10px] ${day.future ? "text-[#a8a29e]" : day.today ? "text-[#1c1917]" : "text-[#78716c]"}`}>
                      {day.future ? "—" : `${pct}%`}
                    </span>
                    <div
                      className="flex h-16 w-full items-end overflow-hidden rounded-lg border-2 border-[#1c1917] bg-[#fafaf9] p-0.5 sm:h-14"
                    >
                      <div
                        className={`w-full rounded-[4px] ${
                          day.future ? "bg-transparent" : day.today ? "bg-[#fde047]" : "bg-[#34d399]"
                        }`}
                        style={{ height: day.future ? "0%" : `${Math.max(pct, day.rate > 0 ? 12 : 4)}%` }}
                      />
                    </div>
                    <span
                      className={`w-full text-center font-mono-retro text-[10px] font-bold leading-none ${
                        day.today
                          ? "rounded-md bg-[#fde047] py-0.5 text-[#1c1917]"
                          : day.future
                            ? "text-[#a8a29e]"
                            : "text-[#57534e]"
                      }`}
                    >
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </Window>
  );
}
