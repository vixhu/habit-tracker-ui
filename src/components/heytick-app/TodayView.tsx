"use client";

import { useState } from "react";
import TodayWindow from "@/components/dashboard/TodayWindow";
import type { WeekCell } from "@/components/ui/WeekGrid";
import { addDays, weekdayIndex } from "@/lib/dates";
import { habitLabel, longDate, progressLine, stackLabel } from "./labels";
import { type DashData, type Habit, MICRO_HABITS, isChecked, isSkipped, stackProgress, taskSettled } from "./store";
import { Check, Window } from "./ui";

export default function TodayView({
  data,
  date,
  today,
  stackId,
  draft,
  editing,
  editDraft,
  naming,
  stackName,
  focus,
  running,
  streak,
  best,
  week,
  onDate,
  onSelect,
  onDraft,
  onAdd,
  onEditDraft,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onRemove,
  onCheck,
  onSkip,
  onSuggest,
  onNaming,
  onStackName,
  onAddStack,
  onFreeze,
  onToggleTimer,
  onResetTimer,
}: {
  data: DashData;
  date: string;
  today: string;
  stackId: string;
  draft: string;
  editing: string | null;
  editDraft: string;
  naming: boolean;
  stackName: string;
  focus: string;
  running: boolean;
  streak: number;
  best: number;
  week: number;
  onDate: (iso: string) => void;
  onSelect: (id: string) => void;
  onDraft: (value: string) => void;
  onAdd: () => void;
  onEditDraft: (value: string) => void;
  onStartEdit: (habit: Habit) => void;
  onSaveEdit: (habit: Habit) => void;
  onCancelEdit: () => void;
  onRemove: (habit: Habit) => void;
  onCheck: (habitId: string) => void;
  onSkip: (habitId: string) => void;
  onSuggest: (stackId: string) => void;
  onNaming: (open: boolean) => void;
  onStackName: (value: string) => void;
  onAddStack: () => void;
  onFreeze: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}) {
  const [menuHabit, setMenuHabit] = useState<string | null>(null);
  const habitDone = data.habits.filter((habit) => isChecked(data, date, habit.id)).length;
  const dueTasks = data.tasks.filter((task) => task.due === date && !(task.repeat && task.paused));
  const dayDone = habitDone + dueTasks.filter((task) => taskSettled(task, date)).length;
  const dayTotal = data.habits.length + dueTasks.length;
  const focusCount = data.tasks.filter((task) => task.focus && !task.done).length;
  const selected = data.stacks.find((stack) => stack.id === stackId) || data.stacks[0];
  const selectedProgress = selected ? stackProgress(data, selected.id, date) : { done: 0, total: 0 };
  const line = progressLine(selected ? stackLabel(selected.name) : "Today", selectedProgress.done, selectedProgress.total, dayTotal);
  const ratio = dayTotal ? dayDone / dayTotal : 0;
  const percent = Math.round(ratio * 100);
  const nextHabit = data.habits.find((habit) => !isChecked(data, date, habit.id));
  const nextName = nextHabit ? habitLabel(nextHabit.name) : null;
  const monday = addDays(date, weekdayIndex(date) === 0 ? -6 : 1 - weekdayIndex(date));
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const weekRows = data.habits.map((habit, index) => ({
    id: index + 1,
    name: habitLabel(habit.name),
    cells: weekDays.map((iso): WeekCell => {
      if (iso > date) return "upcoming";
      if (isChecked(data, iso, habit.id)) return "done";
      if (isSkipped(data, iso, habit.id)) return "off";
      return iso === date ? "open" : "missed";
    }),
  }));
  const yesterday = addDays(date, -1);
  const atRisk = data.habits
    .filter((habit) => !isChecked(data, yesterday, habit.id) && !isSkipped(data, yesterday, habit.id) && !isChecked(data, date, habit.id))
    .map((habit, index) => ({
      habit_id: index + 1,
      title: habitLabel(habit.name),
      reason: "missed_yesterday",
    }));
  const asideLabel = date === today ? "Today" : longDate(date);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
      <Window>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">{longDate(date)}</h1>
            <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">
              {dayDone} of {dayTotal} done
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={() => onDate(addDays(date, -1))}>
              Yesterday
            </button>
            {date !== today ? (
              <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold" onClick={() => onDate(today)}>
                Today
              </button>
            ) : null}
            <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={() => onDate(addDays(date, 1))}>
              Tomorrow
            </button>
          </div>
        </div>

        <div className="mt-5">
          {data.stacks.map((stack) => {
            const habits = data.habits.filter((habit) => habit.stackId === stack.id);
            const progress = stackProgress(data, stack.id, date);
            const selectedStack = stack.id === selected?.id;
            return (
              <section key={stack.id} className="mt-4">
                <button type="button" className="flex w-full items-center justify-between" onClick={() => onSelect(stack.id)}>
                  <span className={`font-semibold tracking-tight text-3xl leading-[1.15] ${selectedStack ? "text-[#1c1917]" : "text-[#6b6862]"}`}>{stackLabel(stack.name)}</span>
                  <span className="font-mono-retro text-[11px] text-[#6b6862]">
                    {progress.done}/{progress.total}
                  </span>
                </button>
                <ul>
                  {habits.map((habit) => {
                    const on = isChecked(data, date, habit.id);
                    const skipped = isSkipped(data, date, habit.id);
                    const label = habitLabel(habit.name);
                    return (
                      <li key={habit.id} className="relative mt-2 flex h-[52px] items-center gap-3 rounded-xl border-2 border-[#1c1917] bg-white px-3 shadow-[2px_2px_0_#1c1917]">
                        <Check on={on} label={label} onToggle={() => onCheck(habit.id)} />
                        {editing === habit.id ? (
                          <form
                            className="min-w-0 flex-1"
                            onSubmit={(event) => {
                              event.preventDefault();
                              onSaveEdit(habit);
                            }}
                          >
                            <input
                              value={editDraft}
                              onChange={(event) => onEditDraft(event.target.value)}
                              aria-label={`Rename ${label}`}
                              className="w-full bg-transparent text-[15px] outline-none"
                              autoFocus
                              onKeyDown={(event) => {
                                if (event.key === "Escape") onCancelEdit();
                              }}
                            />
                          </form>
                        ) : (
                          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onCheck(habit.id)}>
                            <span className={`block truncate text-[15px] font-bold ${on || skipped ? "text-[#a8a29e]" : ""} ${on ? "line-through" : ""}`}>{label}</span>
                          </button>
                        )}
                        {skipped ? <span className="rounded-md border border-[#1c1917] bg-[#fde047] px-1.5 py-0.5 font-mono text-[10px]">skipped</span> : null}
                        {habit.tag ? <span className="rounded-md border border-[#1c1917] bg-[#faf9f6] px-1.5 py-0.5 font-mono text-[10px]">{habit.tag}</span> : null}
                        <button
                          type="button"
                          aria-label={`Actions for ${label}`}
                          className="px-1 text-[16px] tracking-widest text-[#a8a29e]"
                          onClick={() => setMenuHabit(menuHabit === habit.id ? null : habit.id)}
                        >
                          ···
                        </button>
                        {menuHabit === habit.id ? (
                          <button type="button" aria-label="Close habit menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setMenuHabit(null)} />
                        ) : null}
                        {menuHabit === habit.id ? (
                          <div className="absolute right-0 top-11 z-20 w-36 overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white py-1 shadow-[4px_4px_0_#1c1917]">
                            <button
                              type="button"
                              className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]"
                              onClick={() => {
                                setMenuHabit(null);
                                onStartEdit(habit);
                              }}
                            >
                              Rename
                            </button>
                            <button
                              type="button"
                              className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]"
                              onClick={() => {
                                setMenuHabit(null);
                                onRemove(habit);
                              }}
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]"
                              onClick={() => {
                                setMenuHabit(null);
                                onSkip(habit.id);
                              }}
                            >
                              {skipped ? "Undo skip" : "Skip"}
                            </button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {habits.length === 0 ? (
                  <button type="button" className="btn-retro mt-2 rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={() => onSuggest(stack.id)}>
                    Suggest one
                  </button>
                ) : null}
                {selectedStack ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      onAdd();
                    }}
                  >
                    <input
                      value={editing ? "" : draft}
                      onChange={(event) => onDraft(event.target.value)}
                      placeholder="Add a habit"
                      aria-label={`Add a habit to ${stackLabel(stack.name)}`}
                      disabled={editing !== null}
                      className="mt-2 w-full rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 text-[15px] shadow-[3px_3px_0_#1c1917] outline-none placeholder:text-[#6b6862]"
                    />
                  </form>
                ) : null}
              </section>
            );
          })}
        </div>

        {naming ? (
          <form
            className="mt-4"
            onSubmit={(event) => {
              event.preventDefault();
              onAddStack();
            }}
          >
            <input
              value={stackName}
              onChange={(event) => onStackName(event.target.value)}
              placeholder="Stack name"
              aria-label="Stack name"
              autoFocus
              className="w-full max-w-xs rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 text-[15px] shadow-[3px_3px_0_#1c1917] outline-none"
            />
          </form>
        ) : (
          <button type="button" className="btn-retro mt-4 rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={() => onNaming(true)}>
            New stack
          </button>
        )}
      </Window>

      <aside className="grid gap-4 lg:sticky lg:top-4">
        <TodayWindow
          percent={percent}
          nextName={nextName}
          rows={weekRows}
          best={best}
          weeklyRate={week / 100}
          atRisk={atRisk}
          focusCount={focusCount}
        />
        <Window>
        <p className="font-mono-retro text-[11px] text-[#6b6862]">{asideLabel}</p>
        <p className="font-semibold tracking-tight mt-1 text-6xl leading-[1.15]">
          {dayDone} / {dayTotal}
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
          <div className="h-full bg-emerald-400 transition-[width] duration-150" style={{ width: `${ratio * 100}%` }} />
        </div>
        <p className="font-semibold tracking-tight mt-3 text-3xl leading-[1.15]">{line}</p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Figure label="Streak" value={`${streak} days`} />
          <Figure label="Best" value={`${best}`} />
          <div className="rounded-xl border-2 border-[#1c1917] bg-white p-3 shadow-[2px_2px_0_#1c1917]">
            <p className="font-mono-retro text-[10px] text-[#6b6862]">Shields</p>
            <p className="font-semibold tracking-tight text-4xl leading-[1.15]">{data.shields}</p>
            <button type="button" className="btn-retro mt-2 rounded-lg bg-white px-2 py-1 text-[12px] font-bold" onClick={onFreeze}>
              Freeze today
            </button>
          </div>
          <Figure label="This week" value={`${week}%`} />
        </div>
        </Window>

        <Window>
          <p className="font-mono text-4xl font-bold tabular-nums">{focus}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold" onClick={onToggleTimer}>
              {running ? "Pause" : "Start"}
            </button>
            <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={onResetTimer}>
              Reset
            </button>
          </div>
        </Window>
      </aside>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border-2 border-[#1c1917] bg-white p-3 shadow-[2px_2px_0_#1c1917]">
      <p className="font-mono-retro text-[10px] text-[#6b6862]">{label}</p>
      <p className="font-semibold tracking-tight text-4xl leading-[1.15]">{value}</p>
    </div>
  );
}

export function suggestHabit(stackId: string) {
  const idea = MICRO_HABITS[Math.floor(Math.random() * MICRO_HABITS.length)];
  const habit: Habit = { id: `h-${Date.now()}`, stackId, name: idea, tag: "" };
  return habit;
}
