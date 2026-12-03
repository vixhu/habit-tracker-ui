"use client";

import { addDays, diffDays, formatDisplayDate, weekdayIndex } from "@/lib/dates";
import { playTick } from "./audio";
import { clockLabel } from "./focus";
import { habitLabel, stackLabel } from "./labels";
import {
  type Challenge,
  type DashData,
  type FocusTimer,
  type Habit,
  type Stack,
  type ViewId,
  applyAmount,
  habitAmount,
  isChecked,
  isScheduled,
  isSkipped,
  taskSettled,
  toggleCheck,
} from "./store";
import { Check, Window } from "./ui";

const shell = "rail -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1";
const SHOWN = 5;

function routineMinutes(stack: Stack, data: DashData) {
  const time = stack.id === "morning" ? data.settings.morningTime || stack.time || "08:00" : stack.time || "08:00";
  const [hour, minute] = time.slice(0, 5).split(":").map(Number);
  return hour * 60 + (minute || 0);
}

function routineOpen(data: DashData, today: string, stack: Stack) {
  if (!stack.days.includes(weekdayIndex(today))) return false;
  if ((data.skips[today] || []).includes(`routine:${stack.id}`)) return false;
  if (!stack.items.length) return true;
  return stack.items.some((item) => {
    if (item.kind === "habit") return !isChecked(data, today, item.habitId);
    const task = data.tasks.find((entry) => entry.id === item.taskId);
    return task ? !taskSettled(task, today) : false;
  });
}

function challengeEnd(challenge: Challenge) {
  return addDays(challenge.startedOn, Math.max(challenge.days, 1) - 1);
}

function activeChallenge(data: DashData, today: string) {
  return data.challenges.find((challenge) => {
    if (!challenge.joined || data.endedChallenges.includes(challenge.id)) return false;
    if (today < challenge.startedOn || today > challengeEnd(challenge)) return false;
    return !challenge.log.includes(today);
  });
}

function snippet(text: string) {
  const line = text.replace(/\s+/g, " ").trim();
  if (!line) return "";
  return line.length > 90 ? `${line.slice(0, 89)}…` : line;
}

export default function OverviewView({
  data,
  today,
  streak,
  week,
  timer,
  seconds,
  onCheck,
  onSkip,
  onAmount,
  onToggleTask,
  onToggleTimer,
  onOpen,
  onJournal,
  onChallenge,
  onChange,
}: {
  data: DashData;
  today: string;
  streak: number;
  week: number;
  timer: FocusTimer;
  seconds: number;
  onCheck: (habitId: string) => void;
  onSkip: (habitId: string) => void;
  onAmount: (habitId: string, value: number) => void;
  onToggleTask: (taskId: string) => void;
  onToggleTimer: () => void;
  onOpen: (view: ViewId) => void;
  onJournal: (id: string | null) => void;
  onChallenge: (id: string) => void;
  onChange: (next: DashData) => void;
}) {
  const due = data.habits.filter((habit) => isScheduled(habit, today));
  const openHabits = due.filter((habit) => !isChecked(data, today, habit.id) && !isSkipped(data, today, habit.id));
  const shownHabits = openHabits.slice(0, SHOWN);
  const tasks = data.tasks
    .filter((task) => !task.paused && !taskSettled(task, today) && (task.focus || (task.due != null && task.due <= today)))
    .sort((a, b) => Number(Boolean(b.due && b.due < today)) - Number(Boolean(a.due && a.due < today)) || Number(b.focus) - Number(a.focus));
  const shownTasks = tasks.slice(0, SHOWN);
  const entries = Object.values(data.journal || {})
    .filter((entry) => entry.date === today)
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const latest = entries[0];
  const journalLine = latest ? snippet(latest.note) || snippet(latest.gratitude) || "Saved today" : "";
  const challenge = activeChallenge(data, today);
  const todayLog = (timer.log || []).filter((entry) => entry.date === today);
  const focusMinutes = todayLog.reduce((sum, entry) => sum + entry.minutes, 0);
  const nextRoutine = data.stacks
    .filter((stack) => routineOpen(data, today, stack))
    .sort((a, b) => routineMinutes(a, data) - routineMinutes(b, data))[0];
  const nextHabit = openHabits[0];
  const habitsLeft = openHabits.length;
  const tasksDue = tasks.length;

  function checkIn(item: Challenge) {
    if (item.log.includes(today) || today > challengeEnd(item)) return;
    let next = data;
    const habit = item.habitId ? data.habits.find((row) => row.id === item.habitId) : undefined;
    if (habit && !isChecked(data, today, habit.id)) {
      const measured = habit.track === "quantity" || habit.track === "duration";
      next = measured ? applyAmount(data, today, habit.id, habit.target || 1) : toggleCheck(data, today, habit.id);
      if (data.settings.sound && !data.settings.reduceMotion) playTick();
    }
    const log = [...item.log, today].sort();
    onChange({
      ...next,
      challenges: next.challenges.map((row) => (row.id === item.id ? { ...row, log, doneDays: log.length, lastCheck: today } : row)),
    });
  }

  let nextTitle = "Start a focus block";
  let nextLine = "Nothing else is waiting.";
  let nextAction = "Start focus";
  let nextClick = onToggleTimer;
  if (timer.running) {
    nextTitle = timer.mode === "break" ? "Break" : "Focus";
    nextLine = timer.label.trim() || (timer.mode === "break" ? "Short breather" : "Deep focus");
    nextAction = "Pause";
    nextClick = onToggleTimer;
  } else if (nextHabit) {
    nextTitle = habitLabel(nextHabit.name);
    nextLine = "Next habit still open today.";
    nextAction = "Open habits";
    nextClick = () => onOpen("habits");
  } else if (nextRoutine) {
    nextTitle = stackLabel(nextRoutine.name);
    nextLine = "Next routine still open today.";
    nextAction = "Open routines";
    nextClick = () => onOpen("routines");
  }

  return (
    <Window className={shell} bodyClassName="flex min-h-0 flex-1 flex-col overflow-y-auto no-scrollbar sm:p-6">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <div>
        <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Overview</h1>
        <p className="mt-2.5 text-[15px] text-[#57534e]">{formatDisplayDate(today)}</p>
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="order-2 grid gap-5 lg:order-1">
          <section className="rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
            <SectionHead title="Habits" meta={due.length ? `${due.length - habitsLeft}/${due.length}` : "0"} onMore={openHabits.length > SHOWN ? () => onOpen("habits") : undefined} more="All habits" />
            {shownHabits.length ? (
              <ul className="mt-3 grid gap-2">
                {shownHabits.map((habit) => (
                  <HabitRow key={habit.id} habit={habit} data={data} today={today} onCheck={onCheck} onSkip={onSkip} onAmount={onAmount} />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] text-[#78716c]">{due.length ? "All done for today." : "No habits today."}</p>
            )}
          </section>

          <section className="rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
            <SectionHead title="Tasks" meta={String(tasksDue)} onMore={tasks.length > SHOWN ? () => onOpen("tasks") : undefined} more="All tasks" />
            {shownTasks.length ? (
              <ul className="mt-3 grid gap-2">
                {shownTasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-3 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 shadow-[2px_2px_0_#1c1917]">
                    <Check on={false} label={task.name} onToggle={() => onToggleTask(task.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-[#1c1917]">{task.name}</span>
                      <span className="font-mono-retro text-[10px] text-[#78716c]">
                        {task.due && task.due < today ? "Overdue" : task.focus ? "Pinned" : "Today"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[13px] text-[#78716c]">Nothing due.</p>
            )}
          </section>

          <button type="button" onClick={() => onJournal(latest ? latest.id : null)} className="rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 text-left shadow-[3px_3px_0_#1c1917]">
            <span className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">Journal</span>
            <span className="mt-1 block text-[15px] font-semibold text-[#1c1917]">{latest ? journalLine : "Write a line"}</span>
          </button>

          {challenge ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
              <button type="button" className="min-w-0 text-left" onClick={() => onChallenge(challenge.id)}>
                <span className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">Challenge</span>
                <span className="mt-1 block truncate text-[15px] font-semibold text-[#1c1917]">{challenge.name}</span>
                <span className="font-mono-retro text-[11px] text-[#78716c]">
                  Day {Math.min(challenge.days, diffDays(challenge.startedOn, today) + 1)} of {challenge.days}
                </span>
              </button>
              <button type="button" onClick={() => checkIn(challenge)} className="btn-retro rounded-xl bg-[#fde047] px-3 py-2 text-[13px] font-bold text-[#1c1917]">
                Check in
              </button>
            </div>
          ) : null}
        </div>

        <aside className="order-1 flex min-h-[calc(100dvh-14rem)] flex-col rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[4px_4px_0_#1c1917] lg:order-2">
          <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">Today</p>
          <p className="mt-2 text-[15px] font-semibold leading-snug text-[#1c1917]">
            {habitsLeft} {habitsLeft === 1 ? "habit" : "habits"} left · {tasksDue} {tasksDue === 1 ? "task" : "tasks"} due · {focusMinutes} focus {focusMinutes === 1 ? "minute" : "minutes"}
          </p>
          <div className="mt-5 rounded-xl border-2 border-[#1c1917] bg-white px-4 py-4 shadow-[2px_2px_0_#1c1917]">
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">{timer.running ? clockLabel(seconds) : "Next"}</p>
            <p className="mt-1 text-[20px] font-bold leading-tight text-[#1c1917]">{nextTitle}</p>
            <p className="mt-1 text-[13px] text-[#57534e]">{nextLine}</p>
            <button type="button" onClick={nextClick} className="btn-retro mt-4 rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]">
              {nextAction}
            </button>
          </div>
          <div className="mt-auto pt-6">
            <p className="text-[13px] text-[#57534e]">{focusMinutes ? `${todayLog.length} ${todayLog.length === 1 ? "session" : "sessions"} today` : "No blocks yet today."}</p>
            <p className="mt-2 text-[14px] font-semibold text-[#1c1917]">Streak · {streak} {streak === 1 ? "day" : "days"}</p>
            <p className="mt-1 text-[14px] font-semibold text-[#1c1917]">This week · {week}%</p>
          </div>
        </aside>
      </div>
    </Window>
  );
}

function SectionHead({ title, meta, more, onMore }: { title: string; meta: string; more?: string; onMore?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-2xl font-semibold text-[#1c1917]">{title}</h2>
      <div className="flex items-center gap-3">
        <span className="font-mono-retro text-[11px] text-[#78716c]">{meta}</span>
        {onMore && more ? (
          <button type="button" onClick={onMore} className="text-[12px] font-bold text-[#1c1917] underline decoration-[#1c1917] underline-offset-2">
            {more}
          </button>
        ) : null}
      </div>
    </div>
  );
}

function HabitRow({
  habit,
  data,
  today,
  onCheck,
  onSkip,
  onAmount,
}: {
  habit: Habit;
  data: DashData;
  today: string;
  onCheck: (habitId: string) => void;
  onSkip: (habitId: string) => void;
  onAmount: (habitId: string, value: number) => void;
}) {
  const label = habitLabel(habit.name);
  const measured = habit.track === "quantity" || habit.track === "duration";
  const amount = habitAmount(data, today, habit.id);
  const target = habit.target || 0;
  const step = habit.track === "duration" ? 5 : 1;
  const progress = habit.track === "duration" ? `${amount}/${target} min` : `${amount}/${target} ${habit.unit || ""}`.trim();
  return (
    <li className="flex items-center gap-2 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 shadow-[2px_2px_0_#1c1917]">
      <Check on={false} label={label} onToggle={() => onCheck(habit.id)} />
      <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#1c1917]">{label}</span>
      {measured ? (
        <span className="inline-flex items-center gap-1 font-mono-retro text-[11px] font-bold text-[#1c1917]">
          <button type="button" aria-label={`Decrease ${label}`} className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#1c1917] bg-white" onClick={() => onAmount(habit.id, amount - step)}>
            −
          </button>
          <span className="min-w-[4.2rem] text-center">{progress}</span>
          <button type="button" aria-label={`Increase ${label}`} className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#1c1917] bg-white" onClick={() => onAmount(habit.id, amount + step)}>
            +
          </button>
        </span>
      ) : null}
      <button type="button" onClick={() => onSkip(habit.id)} className="shrink-0 text-[12px] font-bold text-[#78716c] hover:text-[#1c1917]">
        Skip
      </button>
    </li>
  );
}
