"use client";

import { useEffect, useRef, useState } from "react";
import { addDays, formatShortDate } from "@/lib/dates";
import { isChecked, isScheduled, type DashData, type FocusLength, type FocusLog, type FocusTimer } from "./store";
import { Window } from "./ui";

const shell = "rail flex w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1";
const LENGTHS: FocusLength[] = [10, 15, 25, 45, 50, 90];

function LinkMenu({
  value,
  choices,
  onChange,
}: {
  value: string;
  choices: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = choices.find((choice) => choice.value === value);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Link it"
        className="flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border-2 border-[#1c1917] bg-white px-3 text-left text-[15px] text-[#1c1917] outline-none"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
      >
        <span className="truncate">{current?.label || "Not linked"}</span>
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Link it"
          className="no-scrollbar absolute left-0 right-0 top-full z-[60] mt-1.5 max-h-56 overflow-y-auto rounded-[12px] border-2 border-[#1c1917] bg-white p-1 shadow-[3px_3px_0_#1c1917]"
        >
          {choices.map((choice) => {
            const selected = choice.value === value;
            return (
              <li key={choice.value || "none"}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[14px] transition-colors ${
                    selected ? "bg-[#fde047] font-bold text-[#1c1917]" : "bg-white font-medium text-[#1c1917] hover:bg-[#fffbe6]"
                  }`}
                  onClick={() => {
                    onChange(choice.value);
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{choice.label}</span>
                  {selected ? (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function Ring({ progress, breakMode }: { progress: number; breakMode: boolean }) {
  const radius = 104;
  const turn = 2 * Math.PI * radius;
  const filled = Math.min(1, Math.max(0, progress));
  const ticks = Array.from({ length: 12 }, (_, index) => index * 30);

  return (
    <svg viewBox="0 0 240 240" className="aspect-square h-auto w-full" aria-hidden="true">
      <circle cx="120" cy="120" r={radius} fill="#ffffff" stroke="#1c1917" strokeOpacity="0.14" strokeWidth="12" />
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="120"
          y1="24"
          x2="120"
          y2="30"
          stroke="#1c1917"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${deg} 120 120)`}
        />
      ))}
      <circle
        cx="120"
        cy="120"
        r={radius}
        fill="none"
        stroke={breakMode ? "#10b981" : "#1c1917"}
        strokeOpacity={filled > 0 ? 1 : 0.25}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={turn}
        strokeDashoffset={turn * (1 - filled)}
        transform="rotate(-90 120 120)"
        className="transition-[stroke-dashoffset] duration-300"
      />
      <circle cx="120" cy="120" r="88" fill="#ffffff" stroke="#1c1917" strokeWidth="2.5" />
    </svg>
  );
}

function formatDayHeading(iso: string, today: string) {
  if (iso === today) return `Today · ${formatShortDate(iso)}`;
  if (iso === addDays(today, -1)) return `Yesterday · ${formatShortDate(iso)}`;
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);
}

function SessionRow({ entry }: { entry: FocusLog }) {
  const finishedAt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(entry.at));
  return (
    <li className="flex h-[3.25rem] items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] bg-white px-3 shadow-[2px_2px_0_#1c1917]">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-[#1c1917] bg-[#bbf7d0] text-[#15803d]" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-[#1c1917]">
            {entry.label.trim() || "Focus block"}
          </p>
          <p className="font-mono-retro text-[10px] text-[#78716c]">
            {finishedAt}
            {entry.targetKind ? ` · ${entry.targetKind}` : ""}
          </p>
        </div>
      </div>
      <span className="shrink-0 rounded-full border border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
        {entry.minutes}m
      </span>
    </li>
  );
}

function FocusHistoryPage({ today, log, onBack }: { today: string; log: FocusLog[]; onBack: () => void }) {
  const byDate = new Map<string, FocusLog[]>();
  for (const entry of [...log].sort((a, b) => b.at - a.at)) {
    const list = byDate.get(entry.date);
    if (list) list.push(entry);
    else byDate.set(entry.date, [entry]);
  }
  const days = [...byDate.entries()].sort(([a], [b]) => b.localeCompare(a));
  const totalMinutes = log.reduce((sum, entry) => sum + entry.minutes, 0);

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar sm:p-6">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Focus"
            title="Back to Focus"
            className="btn-retro mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-[#1c1917] hover:bg-[#f5f5f4] sm:mt-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className="min-w-0">
            <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] text-[#1c1917] sm:text-5xl">Focus history</h1>
            <p className="mt-2 text-[14px] text-[#57534e] sm:text-[15px]">Completed blocks, grouped by date.</p>
          </div>
        </div>

        <span className="inline-flex max-w-full items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-3 py-1 font-mono-retro text-[11px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
          {log.length} {log.length === 1 ? "session" : "sessions"} · {totalMinutes}m total
        </span>
      </div>

      {days.length ? (
        <div className="mt-6 grid gap-4">
          {days.map(([date, entries]) => {
            const dayMinutes = entries.reduce((sum, entry) => sum + entry.minutes, 0);
            return (
              <section key={date} className="rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#efece6] pb-3">
                  <h2 className="font-semibold tracking-tight text-xl leading-tight text-[#1c1917]">
                    {formatDayHeading(date, today)}
                  </h2>
                  <span className="rounded-full border border-[#1c1917] bg-[#fffbeb] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                    {entries.length} {entries.length === 1 ? "session" : "sessions"} · {dayMinutes}m
                  </span>
                </div>
                <ul className="mt-3 grid gap-2">
                  {entries.map((entry) => (
                    <SessionRow key={`${entry.at}`} entry={entry} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-[#1c1917] bg-[#fafaf9] px-6 py-12 text-center shadow-[3px_3px_0_#1c1917]">
          <p className="text-[15px] font-semibold text-[#1c1917]">No focus sessions logged yet.</p>
          <p className="mt-1 text-[13px] text-[#78716c]">Finish a focus block and it will appear here by date.</p>
          <button
            type="button"
            onClick={onBack}
            className="btn-retro mt-4 rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]"
          >
            Back to Focus
          </button>
        </div>
      )}
    </Window>
  );
}

export default function FocusView({
  data,
  today,
  timer,
  seconds,
  total,
  onToggle,
  onReset,
  onSkipBreak,
  onLength,
  onLabel,
  onTarget,
  onMarkDone,
  onDismissDone,
  onPro,
}: {
  data: DashData;
  today: string;
  timer: FocusTimer;
  seconds: number;
  total: number;
  onToggle: () => void;
  onReset: () => void;
  onSkipBreak: () => void;
  onLength: (minutes: FocusLength) => void;
  onLabel: (label: string) => void;
  onTarget: (kind: "habit" | "task" | null, id: string | null, label: string) => void;
  onMarkDone: () => void;
  onDismissDone: () => void;
  onPro: () => void;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const breakMode = timer.mode === "break";
  const progress = total > 0 ? 1 - Math.min(total, seconds) / total : 0;
  const shown = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const todayLog = timer.log.filter((entry) => entry.date === today);
  const minutes = todayLog.reduce((sum, entry) => sum + entry.minutes, 0);
  const habits = data.habits.filter((habit) => isScheduled(habit, today) && !isChecked(data, today, habit.id));
  const tasks = data.tasks.filter((task) => !task.done && !task.paused && (!task.due || task.due <= today));
  const targetValue = timer.targetId && timer.targetKind ? `${timer.targetKind}:${timer.targetId}` : "";
  const restLabel = timer.longBreak && breakMode ? 15 : data.settings.breakMinutes;

  if (showHistory) {
    return <FocusHistoryPage today={today} log={timer.log} onBack={() => setShowHistory(false)} />;
  }

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar sm:p-6">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] text-[#1c1917] sm:text-5xl">Focus</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-2.5">
            <p className="text-[14px] text-[#57534e] sm:text-[15px]">One block, then a short break.</p>
            <span className="inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
              {data.settings.focusMinutes}m · {restLabel}m break
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col items-start gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => setShowHistory(true)}
            className="btn-retro shrink-0 rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold whitespace-nowrap text-[#1c1917] hover:bg-[#f5f5f4]"
          >
            <span className="sm:hidden">History{timer.log.length ? ` · ${timer.log.length}` : ""}</span>
            <span className="hidden sm:inline">Previous history{timer.log.length ? ` · ${timer.log.length}` : ""}</span>
          </button>
          <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5 rounded-2xl border-2 border-[#1c1917] bg-white p-1.5 shadow-[3px_3px_0_#1c1917] sm:w-auto" role="radiogroup" aria-label="Block length">
          {LENGTHS.map((minutesOption) => {
            const active = !breakMode && data.settings.focusMinutes === minutesOption;
            return (
              <button
                key={minutesOption}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={timer.running}
                onClick={() => onLength(minutesOption)}
                className={`rounded-xl px-2.5 py-1.5 text-[12px] font-bold transition disabled:cursor-default disabled:opacity-45 sm:px-3.5 sm:text-[13px] ${
                  active ? "border-2 border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-2 border-transparent text-[#57534e] hover:text-[#1c1917]"
                }`}
              >
                {minutesOption}m
              </button>
            );
          })}
          <button
            type="button"
            onClick={onPro}
            className="rounded-xl border-2 border-[#d6d3cd] bg-[#fafaf9] px-2.5 py-1.5 text-[12px] font-bold text-[#1c1917] transition hover:border-[#1c1917] sm:px-3"
          >
            Custom
          </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid min-h-0 flex-1 items-stretch gap-4 sm:mt-6 sm:gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
        <section
          className={`relative order-2 flex h-auto min-h-0 w-full min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-[#1c1917] px-4 py-6 shadow-[4px_4px_0_#1c1917] sm:px-6 sm:py-8 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-full lg:min-h-[calc(100dvh-14rem)] ${
            breakMode ? "bg-[#d1fae5]" : "bg-[#fffbeb]"
          }`}
        >
          <span className="rounded-full border-2 border-[#1c1917] bg-white px-3 py-0.5 font-mono-retro text-[11px] font-bold uppercase tracking-[0.12em] text-[#1c1917]">
            {breakMode ? "Break" : "Focus"}
          </span>

          <div className="relative mt-4 grid w-full max-w-56 place-items-center sm:w-72 sm:max-w-none">
            <Ring progress={progress} breakMode={breakMode} />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <span className="inline-flex items-center gap-1.5 font-mono-retro text-[10px] font-bold uppercase tracking-[0.14em] text-[#78716c]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    timer.running ? (breakMode ? "animate-pulse bg-[#10b981]" : "animate-pulse bg-[#eab308]") : "bg-[#d6d3cd]"
                  }`}
                  aria-hidden="true"
                />
                {timer.running ? (breakMode ? "Resting" : "Running") : progress > 0 ? "Paused" : "Ready"}
              </span>
              <p className="mt-1 font-mono text-[40px] font-extrabold leading-none tracking-tight tabular-nums text-[#1c1917] sm:text-[52px]">
                {shown}
              </p>
              <span className="mt-2 max-w-full truncate rounded-full border border-[#e7e5e4] bg-[#fafaf9] px-2.5 py-0.5 text-[11px] font-medium text-[#57534e]">
                {timer.label.trim() || (breakMode ? "Short breather" : "Deep focus")}
              </span>
            </div>
          </div>

          {timer.longBreak && breakMode ? (
            <p className="mt-4 text-center text-[14px] font-semibold text-[#1c1917]">Four blocks done. Take this longer break.</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={onToggle} className="btn-retro rounded-xl bg-[#fde047] px-5 py-2.5 text-[14px] font-bold text-[#1c1917]">
              {timer.running ? "Pause" : "Start"}
            </button>
            <button type="button" onClick={onReset} className="btn-retro rounded-xl bg-white px-4 py-2.5 text-[14px] font-bold text-[#1c1917]">
              Reset
            </button>
            {breakMode ? (
              <button type="button" onClick={onSkipBreak} className="btn-retro rounded-xl bg-white px-4 py-2.5 text-[14px] font-bold text-[#1c1917]">
                Skip break
              </button>
            ) : null}
          </div>

          {timer.offerDone && timer.targetId ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2">
              <p className="text-[13px] font-medium text-[#1c1917]">Block finished.</p>
              <button type="button" onClick={onMarkDone} className="btn-retro rounded-lg bg-[#1c1917] px-3 py-1 text-[12px] font-bold text-white">
                Mark done
              </button>
              <button type="button" onClick={onDismissDone} className="rounded-lg px-2 py-1 text-[12px] font-bold text-[#57534e] hover:bg-[#f5f5f4] hover:text-[#1c1917]">
                Not now
              </button>
            </div>
          ) : null}
        </section>

          <section className="order-1 grid min-w-0 gap-3.5 rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5 lg:col-start-2 lg:row-start-1">
            <label className="grid gap-1.5">
              <span className="text-[12px] font-bold text-[#1c1917]">What are you focusing on?</span>
              <input
                value={timer.label}
                maxLength={80}
                onChange={(event) => onLabel(event.target.value)}
                placeholder="A task, a habit, or a line of your own"
                className="rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2 text-[14px] text-[#1c1917] placeholder:text-[#a8a29e] focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                style={{ outline: "none" }}
              />
            </label>
            <div className="grid gap-1.5">
              <span className="text-[12px] font-bold text-[#1c1917]">Link it</span>
              <LinkMenu
                value={targetValue}
                choices={[
                  { value: "", label: "Not linked" },
                  ...habits.map((habit) => ({ value: `habit:${habit.id}`, label: `Habit · ${habit.name}` })),
                  ...tasks.map((task) => ({ value: `task:${task.id}`, label: `Task · ${task.name}` })),
                ]}
                onChange={(value) => {
                  if (!value) {
                    onTarget(null, null, timer.label);
                    return;
                  }
                  const [kind, id] = value.split(":");
                  const habit = habits.find((item) => item.id === id);
                  const task = tasks.find((item) => item.id === id);
                  const name = kind === "habit" ? habit?.name : task?.name;
                  if (kind !== "habit" && kind !== "task") return;
                  onTarget(kind, id, name || timer.label);
                }}
              />
            </div>
          </section>

          <section className="order-3 flex min-h-0 min-w-0 flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5 lg:col-start-2 lg:row-start-2 lg:h-full">
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">Today</p>
                <p className="mt-1 font-heading text-[20px] font-bold leading-tight text-[#1c1917] sm:text-[22px]">
                  {todayLog.length} {todayLog.length === 1 ? "session" : "sessions"} · {minutes} {minutes === 1 ? "minute" : "minutes"}
                </p>
              </div>
              {todayLog.length ? (
                <div className="flex max-w-full flex-wrap items-center gap-1.5 sm:justify-end sm:pt-1" aria-hidden="true">
                  {todayLog.map((entry) => (
                    <span key={`${entry.at}`} className="h-3 w-3 rounded-sm border-2 border-[#1c1917] bg-[#fde047]" />
                  ))}
                </div>
              ) : null}
            </div>

            {todayLog.length ? (
              <ul className="mt-3.5 grid max-h-[calc(3*3.25rem+1.25rem)] gap-2 overflow-y-auto no-scrollbar pb-1 pr-1">
                {[...todayLog].reverse().map((entry) => (
                  <SessionRow key={`${entry.at}`} entry={entry} />
                ))}
              </ul>
            ) : (
              <div className="mt-3.5 rounded-xl border-2 border-[#1c1917] bg-[#fafaf9] px-4 py-4 text-center shadow-[2px_2px_0_#1c1917]">
                <p className="text-[13px] font-medium text-[#78716c]">No blocks yet today. Start one to log your first session.</p>
              </div>
            )}
          </section>
      </div>
    </Window>
  );
}
