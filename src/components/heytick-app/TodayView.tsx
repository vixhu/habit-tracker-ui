"use client";

import { useState } from "react";
import TodayWindow from "@/components/dashboard/TodayWindow";
import type { WeekCell } from "@/components/ui/WeekGrid";
import { addDays, weekdayIndex } from "@/lib/dates";
import { habitLabel, longDate } from "./labels";
import { type DashData, type Habit, MICRO_HABITS, isChecked, isSkipped, taskSettled } from "./store";
import { Check, Sheet, Window } from "./ui";

const TAG_PRESETS = ["2 min", "focus", "energy", "calm"] as const;

export default function TodayView({
  data,
  date,
  today,
  focus,
  running,
  streak,
  best,
  week,
  onDate,
  onRemove,
  onCreateHabit,
  onUpdateHabit,
  onCheck,
  onSkip,
  onFreeze,
  onToggleTimer,
  onResetTimer,
}: {
  data: DashData;
  date: string;
  today: string;
  stackId?: string;
  draft?: string;
  editing?: string | null;
  editDraft?: string;
  naming?: boolean;
  stackName?: string;
  focus: string;
  running: boolean;
  streak: number;
  best: number;
  week: number;
  onDate: (iso: string) => void;
  onSelect?: (id: string) => void;
  onDraft?: (value: string) => void;
  onAdd?: () => void;
  onEditDraft?: (value: string) => void;
  onStartEdit?: (habit: Habit) => void;
  onSaveEdit?: (habit: Habit) => void;
  onCancelEdit?: () => void;
  onRemove: (habit: Habit) => void;
  onCreateHabit: (name: string, tag: string) => void;
  onUpdateHabit: (habit: Habit, name: string, tag: string) => void;
  onCheck: (habitId: string) => void;
  onSkip: (habitId: string) => void;
  onSuggest?: (stackId: string) => void;
  onNaming?: (open: boolean) => void;
  onStackName?: (value: string) => void;
  onAddStack?: () => void;
  onFreeze: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}) {
  const [menuHabit, setMenuHabit] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: "create" } | { mode: "edit"; habit: Habit } | null>(null);
  const [formName, setFormName] = useState("");
  const [formTag, setFormTag] = useState("");

  const habitDone = data.habits.filter((habit) => isChecked(data, date, habit.id)).length;
  const dueTasks = data.tasks.filter((task) => task.due === date && !(task.repeat && task.paused));
  const dayDone = habitDone + dueTasks.filter((task) => taskSettled(task, date)).length;
  const dayTotal = data.habits.length + dueTasks.length;
  const ratio = dayTotal ? dayDone / dayTotal : 0;
  const percent = Math.round(ratio * 100);
  const nextHabit = data.habits.find((habit) => !isChecked(data, date, habit.id) && !isSkipped(data, date, habit.id));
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
  const asideLabel = date === today ? "Today" : longDate(date);

  const openHabits = data.habits.filter((habit) => !isChecked(data, date, habit.id) && !isSkipped(data, date, habit.id));
  const settledHabits = data.habits.filter((habit) => isChecked(data, date, habit.id) || isSkipped(data, date, habit.id));

  function openCreate() {
    setFormName("");
    setFormTag("");
    setModal({ mode: "create" });
  }

  function openEdit(habit: Habit) {
    setMenuHabit(null);
    setFormName(habit.name);
    setFormTag(habit.tag || "");
    setModal({ mode: "edit", habit });
  }

  function submitModal() {
    if (!modal || !formName.trim()) return;
    if (modal.mode === "create") {
      onCreateHabit(formName, formTag);
    } else {
      onUpdateHabit(modal.habit, formName, formTag);
    }
    setModal(null);
  }

  function renderHabit(habit: Habit) {
    const on = isChecked(data, date, habit.id);
    const skipped = !on && isSkipped(data, date, habit.id);
    const label = habitLabel(habit.name);

    return (
      <li
        key={habit.id}
        className={`relative flex items-center gap-3 rounded-xl border-2 border-[#1c1917] px-3.5 py-2.5 shadow-[2px_2px_0_#1c1917] transition-colors ${
          on ? "bg-[#f0fdf4]" : skipped ? "bg-[#faf9f6]" : "bg-white"
        }`}
      >
        <Check on={on} label={label} onToggle={() => onCheck(habit.id)} />
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onCheck(habit.id)}>
          <span
            className={`block truncate text-[15px] ${
              on ? "text-[#a8a29e] line-through" : skipped ? "text-[#6b6862]" : "font-semibold text-[#1c1917]"
            }`}
          >
            {label}
          </span>
        </button>
        {skipped ? (
          <span className="rounded-full border border-[#1c1917]/25 bg-white px-2 py-0.5 font-mono-retro text-[11px] font-bold text-[#6b6862]">
            Skipped
          </span>
        ) : null}
        {habit.tag ? (
          <span className="rounded-full border border-[#1c1917]/25 bg-[#faf9f6] px-2.5 py-0.5 font-mono-retro text-[11px] text-[#6b6862]">
            {habit.tag}
          </span>
        ) : null}
        <button
          type="button"
          aria-label={`Actions for ${label}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[16px] tracking-widest text-[#6b6862] hover:bg-[#faf9f6] hover:text-[#1c1917]"
          onClick={() => setMenuHabit(menuHabit === habit.id ? null : habit.id)}
        >
          ···
        </button>
        {menuHabit === habit.id ? (
          <button
            type="button"
            aria-label="Close habit menu"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setMenuHabit(null)}
          />
        ) : null}
        {menuHabit === habit.id ? (
          <div className="absolute right-2 top-11 z-20 w-40 overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white py-1 shadow-[4px_4px_0_#1c1917]">
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-[13px] font-medium hover:bg-[#fffbe6]"
              onClick={() => openEdit(habit)}
            >
              Edit habit
            </button>
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-[13px] font-medium hover:bg-[#fffbe6]"
              onClick={() => {
                setMenuHabit(null);
                onSkip(habit.id);
              }}
            >
              {skipped ? "Undo skip" : "Skip today"}
            </button>
            <button
              type="button"
              className="block w-full px-3 py-2 text-left text-[13px] font-medium text-[#dc2626] hover:bg-[#fef2f2]"
              onClick={() => {
                setMenuHabit(null);
                onRemove(habit);
              }}
            >
              Delete
            </button>
          </div>
        ) : null}
      </li>
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
      <Window bare>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">{longDate(date)}</h1>
            <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">
              {dayDone} of {dayTotal} done
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex h-10 items-stretch overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white">
              <button type="button" aria-label="Previous day" className="px-3 text-[16px] font-bold" onClick={() => onDate(addDays(date, -1))}>
                ‹
              </button>
              <button
                type="button"
                className={`border-x-2 border-[#1c1917] px-3 text-[13px] font-bold ${date === today ? "bg-[#fde047]" : "bg-white"}`}
                onClick={() => onDate(today)}
                aria-current={date === today ? "date" : undefined}
              >
                Today
              </button>
              <button type="button" aria-label="Next day" className="px-3 text-[16px] font-bold" onClick={() => onDate(addDays(date, 1))}>
                ›
              </button>
            </div>
            <button type="button" className="btn-retro h-10 rounded-xl bg-[#fde047] px-3.5 text-[13px] font-bold" onClick={openCreate}>
              + Add habit
            </button>
          </div>
        </div>

        {data.habits.length === 0 ? (
          <div className="mt-6 rounded-xl border-2 border-dashed border-[#1c1917]/30 bg-[#faf9f6] px-4 py-8 text-center">
            <p className="text-[15px] font-semibold text-[#1c1917]">No habits yet.</p>
            <p className="mt-1 text-[13px] text-[#6b6862]">Start with one small habit you can keep today.</p>
            <button type="button" className="btn-retro mt-4 rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold" onClick={openCreate}>
              + Add your first habit
            </button>
          </div>
        ) : (
          <div className="mt-5 grid gap-5">
            {openHabits.length > 0 ? (
              <ul className="grid gap-2.5">{openHabits.map(renderHabit)}</ul>
            ) : (
              <div className="rounded-xl border-2 border-[#1c1917] bg-[#f0fdf4] px-4 py-3 text-[14px] font-semibold text-[#1c1917]">
                All habits settled for {date === today ? "today" : longDate(date)}.
              </div>
            )}

            {settledHabits.length > 0 ? (
              <section>
                <p className="mb-2.5 font-mono-retro text-[11px] font-bold uppercase tracking-[0.1em] text-[#6b6862]">
                  Completed · {settledHabits.length}
                </p>
                <ul className="grid gap-2">{settledHabits.map(renderHabit)}</ul>
              </section>
            ) : null}
          </div>
        )}
      </Window>

      <aside className="lg:sticky lg:top-3">
        <TodayWindow
          label={asideLabel}
          percent={percent}
          nextName={nextName}
          rows={weekRows}
          streak={streak}
          best={best}
          week={week}
          shields={data.shields}
          focus={focus}
          running={running}
          onFreeze={onFreeze}
          onToggleTimer={onToggleTimer}
          onResetTimer={onResetTimer}
        />
      </aside>

      {modal ? (
        <Sheet
          title={modal.mode === "create" ? "New habit" : "Edit habit"}
          barTitle={modal.mode === "create" ? "New habit" : "Edit habit"}
          iconClose
          onClose={() => setModal(null)}
        >
          <form
            className="grid gap-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              submitModal();
            }}
          >
            <label className="grid gap-1 text-[13px] font-bold">
              Name
              <input
                value={formName}
                onChange={(event) => setFormName(event.target.value)}
                placeholder="Drink water"
                className="rounded-[10px] border-2 border-[#1c1917] bg-white px-3 py-2 text-[15px] font-normal focus:outline-none focus-visible:outline-none"
                style={{ outline: "none" }}
                autoFocus
              />
            </label>
            <div className="grid gap-1.5">
              <label className="grid gap-1 text-[13px] font-bold">
                Tag or duration
                <input
                  value={formTag}
                  onChange={(event) => setFormTag(event.target.value)}
                  placeholder="2 min"
                  className="rounded-[10px] border-2 border-[#1c1917] bg-white px-3 py-2 text-[14px] font-normal focus:outline-none focus-visible:outline-none"
                  style={{ outline: "none" }}
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TAG_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setFormTag(formTag === preset ? "" : preset)}
                    className={`rounded-full border-2 border-[#1c1917] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold ${
                      formTag === preset ? "bg-[#fde047]" : "bg-white hover:bg-[#fffbe6]"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold"
                onClick={() => setModal(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!formName.trim()}
                className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold disabled:opacity-50"
              >
                {modal.mode === "create" ? "Add habit" : "Save changes"}
              </button>
            </div>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
}

export function suggestHabit(stackId: string) {
  const idea = MICRO_HABITS[Math.floor(Math.random() * MICRO_HABITS.length)];
  const habit: Habit = { id: `h-${Date.now()}`, stackId, name: idea, tag: "" };
  return habit;
}
