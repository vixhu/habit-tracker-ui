"use client";

import { addDays, formatShortDate } from "@/lib/dates";
import { clockLabel } from "./focus";
import { bestStreak, isChecked, isScheduled, mondayOf, toggleCheck, toggleTask, type DashData, type FocusTimer, type ViewId } from "./store";
import { Window } from "./ui";

const shell = "rail -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1";
const DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"];
const navPillClass =
  "inline-flex items-center gap-1 rounded-full border-2 border-[#1c1917] bg-white px-3 py-1 text-[12px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#fde047] hover:shadow-[3px_3px_0_#1c1917]";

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

      <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Overview</h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <p className="text-[15px] text-[#57534e]">Today, in one glance.</p>
            <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
              {formatTodayHeading(today)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpen("focus")}
              className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
            >
              Focus timer
            </button>
            <button
              type="button"
              onClick={() => onJournal(latestTodayJournal?.id)}
              className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
            >
              Journal
            </button>
            <button
              type="button"
              onClick={() => onOpen("review")}
              className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
            >
              Review
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpen("habits")}
            className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]"
          >
            Open habits →
          </button>
        </div>
      </div>

      <div className="mt-4 grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onOpen("habits")}
          className="flex flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] px-4 py-3.5 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Today</p>
            <span className="font-mono-retro text-[10px] font-bold text-[#57534e]">
              {doneHabits.length}/{due.length}
            </span>
          </div>
          <p className="mt-2 font-heading text-[30px] font-bold leading-none tracking-tight text-[#1c1917]">{todayPct}%</p>
          <div className="mt-2.5 grid gap-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full border border-[#1c1917] bg-white">
              <div className="h-full bg-[#fde047]" style={{ width: `${todayPct}%` }} />
            </div>
            <p className="text-[12px] font-medium text-[#57534e]">
              {doneHabits.length} of {due.length} habits done
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpen("stats")}
          className="flex flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-4 py-3.5 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Streak</p>
            <span className="font-mono-retro text-[10px] font-bold text-[#57534e]">
              {data.shields} {data.shields === 1 ? "shield" : "shields"}
            </span>
          </div>
          <p className="mt-2 font-heading text-[30px] font-bold leading-none tracking-tight text-[#1c1917]">{streak}d</p>
          <p className="mt-2.5 text-[12px] font-medium text-[#57534e]">Best streak {best}d</p>
        </button>

        <button
          type="button"
          onClick={() => onOpen("tasks")}
          className="flex flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-4 py-3.5 text-left shadow-[3px_3px_0_#1c1917] transition hover:-translate-y-0.5"
        >
          <div className="flex w-full items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Open tasks</p>
            {overdueTasks.length ? (
              <span className="rounded-full bg-[#fef2f2] px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#dc2626]">
                {overdueTasks.length} overdue
              </span>
            ) : null}
          </div>
          <p className="mt-2 font-heading text-[30px] font-bold leading-none tracking-tight text-[#1c1917]">{openTasks.length}</p>
          <p className={`mt-2.5 text-[12px] font-medium ${overdueTasks.length ? "text-[#dc2626]" : "text-[#57534e]"}`}>
            {overdueTasks.length ? `${overdueTasks.length} need attention` : "All on track"}
          </p>
        </button>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white px-4 py-3.5 shadow-[3px_3px_0_#1c1917]">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">
              {timer.mode === "break" ? "Break" : "Focus"}
            </p>
            <span className="font-mono-retro text-[10px] font-bold text-[#57534e]">{focusMinutes}m today</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpen("focus")}
              className="font-heading text-[30px] font-bold leading-none tracking-tight tabular-nums text-[#1c1917] hover:underline"
            >
              {clockShown}
            </button>
            <button
              type="button"
              onClick={onToggleTimer}
              className="btn-retro rounded-lg bg-[#fde047] px-2.5 py-1 text-[11px] font-bold text-[#1c1917]"
            >
              {timer.running ? "Pause" : "Start"}
            </button>
          </div>
          <p className="mt-2.5 truncate text-[12px] font-medium text-[#57534e]">
            {timer.label.trim() || `${todayFocus.length} ${todayFocus.length === 1 ? "session" : "sessions"} logged`}
          </p>
        </div>
      </div>

      <div className="mt-4 grid min-h-0 flex-1 items-stretch gap-4 pb-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section className="flex h-full min-h-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Today&apos;s habits</h2>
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
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] px-3.5 py-2.5 text-left shadow-[2px_2px_0_#1c1917] transition ${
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
                          <span className="shrink-0 rounded-full border-2 border-[#1c1917] bg-white px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#57534e]">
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
            <span>
              {due.length > 5
                ? `+${due.length - 5} more scheduled today`
                : doneHabits.length === due.length && due.length > 0
                  ? "All habits completed today"
                  : `${due.length - doneHabits.length} remaining today`}
            </span>
            <span className="font-mono-retro text-[11px] font-bold text-[#1c1917]">{todayPct}% done</span>
          </div>
        </section>

        <div className="flex h-full min-h-0 flex-col gap-4">
          <section className="flex shrink-0 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Up next</h2>
                <span className="rounded-full border-2 border-[#1c1917] bg-[#fafaf9] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#57534e]">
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
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => onChange({ ...data, tasks: toggleTask(data.tasks, task.id, today).tasks })}
                        className="flex w-full items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-left shadow-[2px_2px_0_#1c1917] transition hover:bg-[#fffbeb]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="h-4 w-4 shrink-0 rounded border-2 border-[#1c1917] bg-white" aria-hidden="true" />
                          <span className="truncate text-[14px] font-semibold text-[#1c1917]">{task.name}</span>
                        </div>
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
                            {isOverdue ? "Overdue" : isDueToday ? "Today" : formatShortDate(task.due)}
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
              <span>
                {sortedTasks.length > 3
                  ? `+${sortedTasks.length - 3} more open`
                  : openTasks.length === 0
                    ? "All caught up"
                    : `${openTasks.length} open total`}
              </span>
              <span className={`font-mono-retro text-[11px] font-bold ${overdueTasks.length ? "text-[#dc2626]" : "text-[#1c1917]"}`}>
                {overdueTasks.length ? `${overdueTasks.length} overdue` : "On track"}
              </span>
            </div>
          </section>

          <section className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">This week</h2>
                <span className="rounded-full border-2 border-[#1c1917] bg-[#bbf7d0] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                  {week}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpen("review")}
                className={navPillClass}
              >
                Weekly review →
              </button>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-2">
              {weekDays.map((day) => {
                const pct = Math.round(day.rate * 100);
                return (
                  <div key={day.iso} className="flex flex-col items-center gap-1.5">
                    <span className={`font-mono-retro text-[10px] font-bold leading-none ${day.future ? "text-[#a8a29e]" : day.today ? "text-[#1c1917]" : "text-[#78716c]"}`}>
                      {day.future ? "—" : `${pct}%`}
                    </span>
                    <div
                      className="flex h-14 w-full items-end overflow-hidden rounded-lg border-2 border-[#1c1917] bg-[#fafaf9] p-0.5"
                    >
                      <div
                        className={`w-full rounded-[4px] ${
                          day.future ? "bg-transparent" : day.today ? "bg-[#fde047]" : "bg-[#34d399]"
                        }`}
                        style={{ height: day.future ? "0%" : `${Math.max(pct, day.rate > 0 ? 12 : 4)}%` }}
                      />
                    </div>
                    <span
                      className={`font-mono-retro text-[10px] font-bold ${
                        day.today
                          ? "rounded bg-[#fde047] px-1.5 py-0.5 text-[#1c1917]"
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
