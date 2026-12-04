"use client";

import { useEffect, useState } from "react";
import { Sheet } from "./ui";
import type { DayPart, Habit, HabitFrequency, HabitTrack } from "./store";

const CATEGORIES = ["Focus", "Health", "Fitness", "Learning", "Mindfulness", "Personal"];
const UNITS = ["pages", "litres", "glasses", "km", "reps", "times"];
const ICONS = ["check", "book", "heart", "bolt", "sun", "moon"] as const;
const COLORS = ["#fde047", "#06d6a0", "#7dd3fc", "#f9a8d4", "#fb923c", "#1c1917"];
const DAYS = [
  { id: 1, label: "M" },
  { id: 2, label: "T" },
  { id: 3, label: "W" },
  { id: 4, label: "T" },
  { id: 5, label: "F" },
  { id: 6, label: "S" },
  { id: 0, label: "S" },
];

export type HabitFormValue = {
  name: string;
  track: HabitTrack;
  target: string;
  unit: string;
  frequency: HabitFrequency;
  days: number[];
  weeklyCount: string;
  category: string;
  slot: DayPart;
  start: string;
  reminders: string[];
  notes: string;
  icon: string;
  color: string;
};

const fieldClass =
  "w-full rounded-xl border-2 border-[#1c1917] bg-white px-3 py-1.5 text-[14px] font-normal text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none";

const pillClass = (on: boolean) =>
  `rounded-full border-2 px-3 py-1 text-[12px] font-semibold transition ${
    on
      ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]"
      : "border-[#d6d3cd] bg-white text-[#57534e] hover:border-[#1c1917] hover:text-[#1c1917]"
  }`;

const rowLabelClass = "text-[12px] font-semibold text-[#78716c]";

export function blankHabitForm(today: string, frequency: HabitFormValue["frequency"] = "daily"): HabitFormValue {
  return {
    name: "",
    track: "check",
    target: "",
    unit: "",
    frequency,
    days: [1, 2, 3, 4, 5],
    weeklyCount: "3",
    category: "",
    slot: "anytime",
    start: today,
    reminders: [],
    notes: "",
    icon: "check",
    color: COLORS[0],
  };
}

function optionalFilled(value: HabitFormValue) {
  const blank = blankHabitForm(value.start || "");
  return (
    value.category !== "" ||
    value.slot !== "anytime" ||
    value.reminders.length > 0 ||
    value.notes !== "" ||
    value.icon !== blank.icon ||
    value.color !== blank.color
  );
}

export function habitToForm(habit: Habit, today: string): HabitFormValue {
  const blank = blankHabitForm(today);
  return {
    ...blank,
    name: habit.name,
    track: habit.track || "check",
    target: habit.target ? String(habit.target) : "",
    unit: habit.unit || "",
    frequency: habit.frequency || "daily",
    days: habit.days?.length ? habit.days : blank.days,
    weeklyCount: String(habit.weeklyCount || 3),
    category: habit.category || "",
    slot: habit.slot || "anytime",
    start: habit.start || today,
    reminders: habit.reminders?.length ? [...habit.reminders] : [],
    notes: habit.notes || "",
    icon: habit.icon ?? "check",
    color: habit.color || COLORS[0],
  };
}

export function HabitGlyph({ icon, stroke = "#1c1917" }: { icon: string; stroke?: string }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (icon === "book") {
    return (
      <svg {...common}>
        <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5z" />
        <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3" />
      </svg>
    );
  }
  if (icon === "heart") {
    return (
      <svg {...common}>
        <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
      </svg>
    );
  }
  if (icon === "bolt") {
    return (
      <svg {...common}>
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
      </svg>
    );
  }
  if (icon === "sun") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </svg>
    );
  }
  if (icon === "moon") {
    return (
      <svg {...common}>
        <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function CreateHabitDialog({
  mode,
  initial,
  categories,
  onClose,
  onSubmit,
}: {
  mode: "create" | "edit";
  initial: HabitFormValue;
  categories: string[];
  onClose: () => void;
  onSubmit: (value: HabitFormValue) => void;
}) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [more, setMore] = useState(() => optionalFilled(initial));
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const categoryOptions = [...new Set([...CATEGORIES, ...categories.filter(Boolean)])];

  function patch(next: Partial<HabitFormValue>) {
    setForm((current) => ({ ...current, ...next }));
    setError("");
  }

  function requestClose() {
    if (dirty && !window.confirm("Discard these changes?")) return;
    onClose();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (JSON.stringify(form) !== JSON.stringify(initial) && !window.confirm("Discard these changes?")) {
          return;
        }
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [form, initial, onClose]);

  function submit() {
    const name = form.name.trim();
    if (!name) {
      setError("Habit name is required.");
      return;
    }
    if (form.track !== "check") {
      const target = Number(form.target);
      if (!Number.isFinite(target) || target <= 0) {
        setError(form.track === "duration" ? "Add how many minutes." : "Add a target.");
        return;
      }
      if (form.track === "quantity" && !form.unit.trim()) {
        setError("Add a unit, like pages or litres.");
        return;
      }
    }
    if (form.frequency === "days" && form.days.length === 0) {
      setError("Pick at least one day.");
      return;
    }
    if (form.frequency === "weekly") {
      const count = Number(form.weeklyCount);
      if (!Number.isFinite(count) || count < 1 || count > 7) {
        setError("Weekly target is from 1 to 7.");
        return;
      }
    }
    onSubmit({
      ...form,
      name,
      unit: form.track === "duration" ? "min" : form.unit.trim(),
      category: form.category.trim(),
      reminders: form.reminders.map((time) => time.trim()).filter(Boolean),
      notes: form.notes.trim(),
    });
  }

  return (
    <Sheet
      title={mode === "create" ? "Create a habit" : "Edit habit"}
      wide
      showClose={false}
      onClose={requestClose}
      panelClassName="sm:max-w-2xl max-h-[calc(100dvh-2rem)] overflow-hidden"
      bodyClassName="max-h-[calc(100dvh-2.5rem)] overflow-y-auto no-scrollbar bg-white p-5 sm:p-6"
    >
      <form
        className="grid gap-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-[#1c1917] shadow-[2px_2px_0_#1c1917] transition-colors"
              style={{ background: form.color }}
              aria-hidden="true"
            >
              {form.icon ? <HabitGlyph icon={form.icon} stroke={form.color === "#1c1917" ? "#ffffff" : "#1c1917"} /> : null}
            </span>
            <div>
              <h2 className="font-heading text-[19px] font-bold leading-tight tracking-tight text-[#1c1917]">
                {mode === "create" ? "New habit" : "Edit habit"}
              </h2>
              <p className="text-[12px] text-[#78716c]">Small actions. Better days.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 border-[#1c1917] bg-white transition hover:bg-[#f5f5f4]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <input
          value={form.name}
          onChange={(event) => patch({ name: event.target.value })}
          aria-label="Habit name"
          placeholder="What habit are you building? (e.g. Make the bed)"
          className={`${fieldClass} py-2.5 text-[15px] font-medium`}
          autoFocus
          style={{ outline: "none" }}
        />

        <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-start">
          <span className={`${rowLabelClass} sm:pt-2.5`}>Track</span>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 overflow-hidden rounded-xl border-2 border-[#1c1917] divide-x-2 divide-[#1c1917]" role="group" aria-label="How do you want to track it?">
              <SegmentChoice on={form.track === "check"} title="Checkbox" hint="Just do it" onClick={() => patch({ track: "check" })} />
              <SegmentChoice on={form.track === "quantity"} title="Quantity" hint="Track a goal" onClick={() => patch({ track: "quantity" })} />
              <SegmentChoice on={form.track === "duration"} title="Duration" hint="Track time" onClick={() => patch({ track: "duration" })} />
            </div>

            {form.track === "quantity" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  value={form.target}
                  onChange={(event) => patch({ target: event.target.value.replace(/[^\d.]/g, "") })}
                  inputMode="decimal"
                  aria-label="Target"
                  placeholder="Target (e.g. 20)"
                  className={fieldClass}
                  style={{ outline: "none" }}
                />
                <input
                  value={form.unit}
                  onChange={(event) => patch({ unit: event.target.value })}
                  list="habit-units"
                  aria-label="Unit"
                  placeholder="Unit (e.g. pages)"
                  className={fieldClass}
                  style={{ outline: "none" }}
                />
                <datalist id="habit-units">
                  {UNITS.map((unit) => (
                    <option key={unit} value={unit} />
                  ))}
                </datalist>
              </div>
            ) : null}

            {form.track === "duration" ? (
              <label className="flex items-center gap-2">
                <input
                  value={form.target}
                  onChange={(event) => patch({ target: event.target.value.replace(/[^\d]/g, "") })}
                  inputMode="numeric"
                  placeholder="60"
                  className={`${fieldClass} max-w-[6.5rem] text-center font-semibold`}
                  style={{ outline: "none" }}
                />
                <span className="text-[13px] font-medium text-[#57534e]">minutes</span>
              </label>
            ) : null}
          </div>
        </div>

        <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-start">
          <span className={`${rowLabelClass} sm:pt-2.5`}>Frequency</span>
          <div className="grid gap-2">
            <div className="grid grid-cols-3 overflow-hidden rounded-xl border-2 border-[#1c1917] divide-x-2 divide-[#1c1917]" role="group" aria-label="Frequency">
              <SegmentChoice on={form.frequency === "daily"} title="Daily" hint="Every day" onClick={() => patch({ frequency: "daily" })} />
              <SegmentChoice on={form.frequency === "days"} title="Specific days" hint="You pick" onClick={() => patch({ frequency: "days" })} />
              <SegmentChoice on={form.frequency === "weekly"} title="Weekly" hint="Times a week" onClick={() => patch({ frequency: "weekly" })} />
            </div>

            {form.frequency === "days" ? (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Days">
                {DAYS.map((day) => {
                  const on = form.days.includes(day.id);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      aria-pressed={on}
                      className={`grid h-8 w-8 place-items-center rounded-full border-2 text-[12px] font-bold transition ${
                        on
                          ? "border-[#1c1917] bg-[#1c1917] text-white"
                          : "border-[#d6d3cd] bg-white text-[#57534e] hover:border-[#1c1917] hover:text-[#1c1917]"
                      }`}
                      onClick={() => patch({ days: on ? form.days.filter((id) => id !== day.id) : [...form.days, day.id] })}
                    >
                      {day.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {form.frequency === "weekly" ? (
              <label className="flex items-center gap-2">
                <input
                  value={form.weeklyCount}
                  onChange={(event) => patch({ weeklyCount: event.target.value.replace(/[^\d]/g, "") })}
                  inputMode="numeric"
                  className={`${fieldClass} max-w-[5rem] text-center font-semibold`}
                  style={{ outline: "none" }}
                />
                <span className="text-[13px] font-medium text-[#57534e]">times each week</span>
              </label>
            ) : null}
          </div>
        </div>

        <div className="border-t border-[#e7e5e4] pt-3">
          <button
            type="button"
            className="text-[13px] font-semibold text-[#1c1917] underline decoration-[#1c1917]/40 underline-offset-2"
            aria-expanded={more}
            onClick={() => setMore((open) => !open)}
          >
            Optional settings
          </button>
        </div>
        {more ? (
        <div className="grid gap-3">
          <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-center">
            <span className={rowLabelClass}>Time of day</span>
            <div className="flex flex-wrap gap-1.5">
              {(["anytime", "morning", "afternoon", "evening"] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`${pillClass(form.slot === slot)} capitalize`}
                  onClick={() => patch({ slot })}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-start">
            <span className={`${rowLabelClass} sm:pt-1.5`}>Category</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {categoryOptions.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={pillClass(form.category === category)}
                  onClick={() => patch({ category: form.category === category ? "" : category })}
                >
                  {category}
                </button>
              ))}
              <input
                value={form.category}
                onChange={(event) => patch({ category: event.target.value })}
                list="habit-categories"
                aria-label="Custom category"
                placeholder="+ Custom"
                className="w-28 rounded-full border-2 border-[#d6d3cd] bg-white px-3 py-1 text-[12px] font-medium text-[#1c1917] placeholder:text-[#a8a29e] transition focus:border-[#1c1917] focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                style={{ outline: "none" }}
              />
              <datalist id="habit-categories">
                {categoryOptions.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-center">
            <span className={rowLabelClass}>Start & nudge</span>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Start date"
                value={form.start}
                onChange={(event) => patch({ start: event.target.value })}
                className="rounded-xl border-2 border-[#1c1917] bg-white px-3 py-1 text-[13px] font-medium text-[#1c1917] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                style={{ outline: "none" }}
              />
              {form.reminders.map((time, index) => (
                <div key={index} className="flex items-center gap-1">
                  <input
                    type="time"
                    value={time}
                    aria-label={`Reminder ${index + 1}`}
                    onChange={(event) =>
                      patch({
                        reminders: form.reminders.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)),
                      })
                    }
                    className="rounded-xl border-2 border-[#1c1917] bg-white px-2.5 py-1 text-[13px] font-medium text-[#1c1917] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
                    style={{ outline: "none" }}
                  />
                  <button
                    type="button"
                    aria-label={`Remove reminder ${index + 1}`}
                    className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#d6d3cd] bg-white text-[#78716c] transition hover:border-[#1c1917] hover:text-[#1c1917]"
                    onClick={() => patch({ reminders: form.reminders.filter((_, itemIndex) => itemIndex !== index) })}
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="rounded-full border-2 border-[#d6d3cd] bg-white px-3 py-1 text-[12px] font-semibold text-[#57534e] transition hover:border-[#1c1917] hover:text-[#1c1917]"
                onClick={() => patch({ reminders: [...form.reminders, "08:00"] })}
              >
                + Add reminder
              </button>
            </div>
          </div>

          <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-center">
            <span className={rowLabelClass}>Notes</span>
            <input
              value={form.notes}
              onChange={(event) => patch({ notes: event.target.value })}
              aria-label="Notes"
              placeholder="Optional note or cue"
              className={fieldClass}
              style={{ outline: "none" }}
            />
          </div>

          <div className="grid gap-1.5 sm:grid-cols-[6.75rem_1fr] sm:items-center">
            <span className={rowLabelClass}>Icon & colour</span>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-label="No icon"
                  aria-pressed={form.icon === ""}
                  className={`grid h-8 w-8 place-items-center rounded-xl border-2 text-[11px] font-bold transition ${
                    form.icon === ""
                      ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]"
                      : "border-[#d6d3cd] bg-white text-[#78716c] hover:border-[#1c1917]"
                  }`}
                  onClick={() => patch({ icon: "" })}
                >
                  —
                </button>
                {ICONS.map((icon) => {
                  const on = form.icon === icon;
                  return (
                    <button
                      key={icon}
                      type="button"
                      aria-label={icon}
                      aria-pressed={on}
                      className={`grid h-8 w-8 place-items-center rounded-xl border-2 transition ${
                        on
                          ? "border-[#1c1917] bg-[#fde047]"
                          : "border-[#d6d3cd] bg-white hover:border-[#1c1917]"
                      }`}
                      onClick={() => patch({ icon })}
                    >
                      <HabitGlyph icon={icon} />
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={form.color === color}
                    className={`h-6 w-6 rounded-full border-2 border-[#1c1917] transition ${
                      form.color === color ? "ring-2 ring-[#1c1917] ring-offset-2" : "hover:scale-105"
                    }`}
                    style={{ background: color }}
                    onClick={() => patch({ color })}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        ) : null}

        {error ? <p className="text-[13px] font-semibold text-[#dc2626]">{error}</p> : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e7e5e4] pt-3">
          <div className="flex items-center gap-3">
            {dirty ? (
              <button
                type="button"
                className="rounded-lg px-2 py-1 text-[12px] font-semibold text-[#78716c] transition hover:bg-[#f5f5f4] hover:text-[#1c1917]"
                onClick={() => {
                  setForm(initial);
                  setError("");
                }}
              >
                Reset
              </button>
            ) : null}
            <p className="hidden items-center gap-1.5 text-[11px] text-[#78716c] sm:flex">
              <kbd className="rounded border border-[#d6d3cd] bg-[#fafaf9] px-1.5 py-0.5 font-mono-retro text-[10px] text-[#57534e]">Enter</kbd>
              <span>save</span>
              <span>·</span>
              <kbd className="rounded border border-[#d6d3cd] bg-[#fafaf9] px-1.5 py-0.5 font-mono-retro text-[10px] text-[#57534e]">Esc</kbd>
              <span>close</span>
            </p>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              className="rounded-xl border-2 border-[#d6d3cd] bg-white px-4 py-2 text-[13px] font-bold text-[#1c1917] transition hover:border-[#1c1917]"
              onClick={requestClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]">
              {mode === "create" ? "Create habit" : "Save"}
            </button>
          </div>
        </div>
      </form>
    </Sheet>
  );
}

function SegmentChoice({ on, title, hint, onClick }: { on: boolean; title: string; hint: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`px-3 py-1.5 text-left transition ${
        on ? "bg-[#fde047] text-[#1c1917]" : "bg-white text-[#57534e] hover:bg-[#fafaf9] hover:text-[#1c1917]"
      }`}
    >
      <span className="block text-[13px] font-bold text-[#1c1917]">{title}</span>
      <span className="block text-[11px] font-medium text-[#57534e]">{hint}</span>
    </button>
  );
}
