"use client";

import { useState, type KeyboardEvent } from "react";
import { addDays } from "@/lib/dates";
import CreateHabitDialog, { HabitGlyph, blankHabitForm, habitToForm, type HabitFormValue } from "./CreateHabitDialog";
import { habitLabel, longDate } from "./labels";
import { type DashData, type Habit, MICRO_HABITS, habitAmount, isChecked, isSkipped, taskSettled } from "./store";
import { Check, useCoyote, Window } from "./ui";

function AmountField({
  label,
  amount,
  target,
  unit,
  step,
  onStep,
}: {
  label: string;
  amount: number;
  target: number;
  unit: string;
  step: number;
  onStep: (value: number) => void;
}) {
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? String(amount);
  const decrease = useCoyote(() => {
    setText(null);
    const parsed = Number(text ?? amount);
    const current = Number.isFinite(parsed) ? parsed : amount;
    onStep(current - step);
  }, true);
  const increase = useCoyote(() => {
    setText(null);
    const parsed = Number(text ?? amount);
    const current = Number.isFinite(parsed) ? parsed : amount;
    onStep(current + step);
  }, true);

  function commit(raw: string) {
    const parsed = Number(raw);
    setText(null);
    if (!Number.isFinite(parsed)) return;
    onStep(Math.max(0, Math.round(parsed)));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") event.currentTarget.blur();
    if (event.key === "Escape") setText(null);
  }

  return (
    <span className="inline-flex items-center gap-1 font-mono-retro text-[12px] font-bold text-[#1c1917]">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#1c1917] bg-white"
        {...decrease}
      >
        −
      </button>
      <input
        inputMode="numeric"
        aria-label={`${label} amount`}
        value={shown}
        onFocus={() => setText(String(amount))}
        onChange={(event) => setText(event.target.value.replace(/[^\d]/g, ""))}
        onBlur={() => commit(shown)}
        onKeyDown={onKeyDown}
        className="h-6 w-12 rounded-md border-2 border-[#1c1917] bg-white text-center text-[12px] font-bold text-[#1c1917] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
        style={{ outline: "none" }}
      />
      <span className="whitespace-nowrap text-[11px] text-[#57534e]">
        / {target}
        {unit ? ` ${unit}` : ""}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        className="grid h-6 w-6 place-items-center rounded-md border-2 border-[#1c1917] bg-white"
        {...increase}
      >
        +
      </button>
    </span>
  );
}

export default function TodayView({
  data,
  date,
  today,
  onDate,
  onRemove,
  onCreateHabit,
  onUpdateHabit,
  onAmount,
  onCheck,
  onSkip,
  impactId = null,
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
  onDate: (iso: string) => void;
  onSelect?: (id: string) => void;
  onDraft?: (value: string) => void;
  onAdd?: () => void;
  onEditDraft?: (value: string) => void;
  onStartEdit?: (habit: Habit) => void;
  onSaveEdit?: (habit: Habit) => void;
  onCancelEdit?: () => void;
  onRemove: (habit: Habit) => void;
  onCreateHabit: (value: HabitFormValue) => void;
  onUpdateHabit: (habit: Habit, value: HabitFormValue) => void;
  onAmount: (habitId: string, value: number) => void;
  onCheck: (habitId: string) => void;
  onSkip: (habitId: string) => void;
  impactId?: string | null;
  onSuggest?: (stackId: string) => void;
  onNaming?: (open: boolean) => void;
  onStackName?: (value: string) => void;
  onAddStack?: () => void;
}) {
  const [menuHabit, setMenuHabit] = useState<string | null>(null);
  const [modal, setModal] = useState<{ mode: "create" } | { mode: "edit"; habit: Habit } | null>(null);

  const habitDone = data.habits.filter((habit) => isChecked(data, date, habit.id)).length;
  const dueTasks = data.tasks.filter((task) => task.due === date && !(task.repeat && task.paused));
  const dayDone = habitDone + dueTasks.filter((task) => taskSettled(task, date)).length;
  const dayTotal = data.habits.length + dueTasks.length;

  const openHabits = data.habits.filter((habit) => !isChecked(data, date, habit.id) && !isSkipped(data, date, habit.id));
  const settledHabits = data.habits.filter((habit) => isChecked(data, date, habit.id) || isSkipped(data, date, habit.id));

  function openCreate() {
    setModal({ mode: "create" });
  }

  function openEdit(habit: Habit) {
    setMenuHabit(null);
    setModal({ mode: "edit", habit });
  }

  function renderHabit(habit: Habit) {
    const on = isChecked(data, date, habit.id);
    const skipped = !on && isSkipped(data, date, habit.id);
    const label = habitLabel(habit.name);
    const measured = habit.track === "quantity" || habit.track === "duration";
    const amount = habitAmount(data, date, habit.id);
    const target = habit.target || 0;
    const chip = habit.category || habit.tag;
    const step = habit.track === "duration" ? 5 : 1;

    return (
      <li
        key={habit.id}
        className={`relative flex flex-col gap-2 rounded-xl border-2 border-[#1c1917] px-3 py-2.5 shadow-[2px_2px_0_#1c1917] transition-colors sm:flex-row sm:items-center sm:gap-3 sm:px-3.5 ${
          on ? "bg-[#f0fdf4]" : skipped ? "bg-[#faf9f6]" : "bg-white"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:contents">
          {habit.icon ? (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-[#1c1917]" style={{ background: habit.color || "#fde047" }} aria-hidden="true">
              <HabitGlyph icon={habit.icon} />
            </span>
          ) : null}
          <Check on={on} label={label} impact={impactId === habit.id} onToggle={() => onCheck(habit.id)} />
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onCheck(habit.id)}>
            <span
              className={`block truncate text-[15px] ${
                on ? "text-[#a8a29e] line-through" : skipped ? "text-[#6b6862]" : "font-semibold text-[#1c1917]"
              }`}
            >
              {label}
            </span>
          </button>
          <button
            type="button"
            aria-label={`Actions for ${label}`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[16px] tracking-widest text-[#6b6862] hover:bg-[#faf9f6] hover:text-[#1c1917] sm:order-last"
            onClick={() => setMenuHabit(menuHabit === habit.id ? null : habit.id)}
          >
            ···
          </button>
        </div>
        {measured || skipped || chip ? (
          <div className={`flex flex-wrap items-center gap-2 ${habit.icon ? "pl-[4.5rem]" : "pl-10"} sm:contents`}>
            {measured ? (
              <AmountField
                label={label}
                amount={amount}
                target={target}
                unit={habit.track === "duration" ? "min" : habit.unit || ""}
                step={step}
                onStep={(next) => onAmount(habit.id, next)}
              />
            ) : null}
            {skipped ? (
              <span className="rounded-full border border-[#1c1917]/25 bg-white px-2 py-0.5 font-mono-retro text-[11px] font-bold text-[#6b6862]">
                Skipped
              </span>
            ) : null}
            {chip ? (
              <span className="rounded-full border border-[#1c1917]/25 bg-[#faf9f6] px-2.5 py-0.5 font-mono-retro text-[11px] text-[#6b6862]">
                {chip}
              </span>
            ) : null}
          </div>
        ) : null}
        {menuHabit === habit.id ? (
          <button
            type="button"
            aria-label="Close habit menu"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setMenuHabit(null)}
          />
        ) : null}
        {menuHabit === habit.id ? (
          <div className="absolute right-2 top-12 z-20 w-40 overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white py-1 shadow-[4px_4px_0_#1c1917]">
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
    <div className="md:flex md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto">
      <Window
        className="today flex w-full min-h-0 flex-col lg:h-full"
        bodyClassName="min-h-0 flex-1 overflow-y-auto"
      >
        <style>{`.heytick-app .today.os-window { overflow: visible; }`}</style>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] sm:text-5xl">{longDate(date)}</h1>
            <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">
              {dayDone} of {dayTotal} done
            </p>
          </div>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <div className="inline-flex h-10 min-w-0 flex-1 items-stretch overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white sm:flex-none">
              <button type="button" aria-label="Previous day" className="grid w-10 shrink-0 place-items-center text-[16px] font-bold sm:w-auto sm:px-3" onClick={() => onDate(addDays(date, -1))}>
                ‹
              </button>
              <button
                type="button"
                className={`flex flex-1 items-center justify-center border-x-2 border-[#1c1917] px-3 text-[13px] font-bold sm:flex-none ${date === today ? "bg-[#fde047]" : "bg-white"}`}
                onClick={() => onDate(today)}
                aria-current={date === today ? "date" : undefined}
              >
                Today
              </button>
              <button type="button" aria-label="Next day" className="grid w-10 shrink-0 place-items-center text-[16px] font-bold sm:w-auto sm:px-3" onClick={() => onDate(addDays(date, 1))}>
                ›
              </button>
            </div>
            <button type="button" className="btn-retro h-10 shrink-0 whitespace-nowrap rounded-xl bg-[#fde047] px-3.5 text-[13px] font-bold" onClick={openCreate}>
              + Add habit
            </button>
          </div>
        </div>

        {data.habits.length === 0 ? (
          <div className="mt-6 rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] px-4 py-8 text-center shadow-[3px_3px_0_#1c1917]">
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
              <div className="rounded-xl border-2 border-[#1c1917] bg-[#f0fdf4] px-4 py-3 text-[14px] font-semibold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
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

      {modal ? (
        <CreateHabitDialog
          key={modal.mode === "edit" ? modal.habit.id : "create"}
          mode={modal.mode}
          initial={modal.mode === "edit" ? habitToForm(modal.habit, today) : blankHabitForm(today, data.settings.defaultFrequency)}
          categories={data.habits.map((habit) => habit.category || "").filter(Boolean)}
          onClose={() => setModal(null)}
          onSubmit={(value) => {
            if (modal.mode === "create") onCreateHabit(value);
            else onUpdateHabit(modal.habit, value);
            setModal(null);
          }}
        />
      ) : null}
    </div>
  );
}

export function suggestHabit(stackId: string) {
  const idea = MICRO_HABITS[Math.floor(Math.random() * MICRO_HABITS.length)];
  const habit: Habit = { id: `h-${Date.now()}`, stackId, name: idea, tag: "" };
  return habit;
}
