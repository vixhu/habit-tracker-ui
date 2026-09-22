"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import HabitMark from "@/components/HabitMark";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input, Textarea } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import { api, asList } from "@/lib/api";
import { todayISO } from "@/lib/dates";
import {
  COLORS,
  FREQUENCY_TYPES,
  ICONS,
  SLOTS,
  STARTER_PRESETS,
  UNITS,
  type StarterTemplate,
} from "@/lib/habits";
import type { Habit, Routine } from "@/lib/types";

const DAY_LABELS = [
  { num: 1, label: "Mon", short: "M" },
  { num: 2, label: "Tue", short: "T" },
  { num: 3, label: "Wed", short: "W" },
  { num: 4, label: "Thu", short: "T" },
  { num: 5, label: "Fri", short: "F" },
  { num: 6, label: "Sat", short: "S" },
  { num: 7, label: "Sun", short: "S" },
];

const SLOT_META: Record<string, { label: string }> = {
  morning: { label: "Morning" },
  afternoon: { label: "Afternoon" },
  evening: { label: "Evening" },
  anytime: { label: "Anytime" },
};

const schema = z.object({
  name: z.string().trim().min(1, "Habit name is required").max(200, "Maximum 200 characters"),
  description: z.string().optional(),
  frequency_type: z.enum(["daily", "weekly", "custom_days", "times_per_week"]),
  frequency_value: z.number().int().min(1),
  frequency_days: z.string().nullable().optional(),
  time_slot: z.enum(["morning", "afternoon", "evening", "anytime"]),
  target_count: z.number().int().min(1),
  quantity_target: z.number().positive().nullable().optional(),
  quantity_unit: z.string().nullable().optional(),
  journal_prompt: z.string().nullable().optional(),
  routine_id: z.number().nullable().optional(),
  start_date: z.string().nullable().optional(),
  end_date: z.string().nullable().optional(),
  reminder_enabled: z.boolean(),
  reminder_time: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
});

type FormState = z.infer<typeof schema>;

const EMPTY: FormState = {
  name: "",
  description: "",
  frequency_type: "daily",
  frequency_value: 1,
  frequency_days: "1,2,3,4,5",
  time_slot: "anytime",
  target_count: 1,
  quantity_target: null,
  quantity_unit: null,
  journal_prompt: null,
  routine_id: null,
  start_date: null,
  end_date: null,
  reminder_enabled: false,
  reminder_time: null,
  icon: "hash",
  color: COLORS[0],
};

function fromHabit(habit: Habit): FormState {
  return {
    ...EMPTY,
    name: habit.name,
    description: habit.description || "",
    frequency_type: (habit.frequency_type as FormState["frequency_type"]) || "daily",
    frequency_value: habit.frequency_value || 1,
    frequency_days: habit.frequency_days || "",
    time_slot: (habit.time_slot as FormState["time_slot"]) || "anytime",
    target_count: habit.target_count || 1,
    quantity_target: habit.quantity_target ?? null,
    quantity_unit: habit.quantity_unit ?? null,
    journal_prompt: habit.journal_prompt ?? null,
    routine_id: habit.routine_id ?? null,
    start_date: habit.start_date || null,
    end_date: habit.end_date || null,
    reminder_enabled: Boolean(habit.reminder_enabled),
    reminder_time: habit.reminder_time || null,
    icon: habit.icon || "hash",
    color: habit.color || COLORS[0],
  };
}

function payload(state: FormState): FormState {
  const quantity = state.quantity_target != null && state.quantity_target > 0;
  return {
    ...state,
    description: state.description || undefined,
    frequency_days: state.frequency_type === "custom_days" ? state.frequency_days : null,
    quantity_target: quantity ? state.quantity_target : null,
    quantity_unit: quantity ? state.quantity_unit : null,
    target_count: quantity ? 1 : Math.max(1, state.target_count || 1),
    journal_prompt: state.journal_prompt || null,
    start_date: state.start_date || todayISO(),
    end_date: state.end_date || null,
    reminder_time: state.reminder_enabled ? state.reminder_time : null,
  };
}

export default function HabitForm({ habitId }: { habitId?: number }) {
  const router = useRouter();
  const [state, setState] = useState<FormState>(EMPTY);
  const [initial, setInitial] = useState<FormState | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [mode, setMode] = useState<"count" | "quantity">("count");
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(habitId));
  const [pending, setPending] = useState(false);
  const [showDates, setShowDates] = useState(false);
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<string | null>(null);
  const submitRef = useRef<(event?: FormEvent) => void>(() => undefined);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const routinePayload = await api<Routine[] | { data: Routine[] }>("/routines/");
        if (!cancelled) setRoutines(asList(routinePayload));
        if (habitId) {
          const habit = await api<Habit>(`/habits/${habitId}`);
          if (cancelled) return;
          const next = fromHabit(habit);
          setState(next);
          setInitial(next);
          setMode(habit.quantity_target ? "quantity" : "count");
          if (habit.start_date || habit.end_date) {
            setShowDates(true);
          }
          setDays(
            (habit.frequency_days || "")
              .split(",")
              .map((part) => Number(part.trim()))
              .filter((value) => value >= 1 && value <= 7),
          );
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load the habit");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [habitId]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function applyTemplate(tpl: StarterTemplate) {
    setSelectedTemplateKey(tpl.key);
    setState((current) => ({
      ...current,
      name: tpl.data.name,
      description: tpl.data.description,
      frequency_type: tpl.data.frequency_type,
      frequency_value: tpl.data.frequency_value,
      time_slot: tpl.data.time_slot,
      target_count: tpl.data.target_count,
      quantity_target: tpl.data.quantity_target ?? null,
      quantity_unit: tpl.data.quantity_unit ?? null,
      icon: tpl.data.icon,
      color: tpl.data.color,
      reminder_enabled: Boolean(tpl.data.reminder_enabled),
      reminder_time: tpl.data.reminder_time ?? null,
      journal_prompt: tpl.data.journal_prompt ?? null,
    }));
    setMode(tpl.data.quantity_target ? "quantity" : "count");
  }

  // Quick day selectors
  function setAllDays() {
    setDays([1, 2, 3, 4, 5, 6, 7]);
  }
  function setWeekdays() {
    setDays([1, 2, 3, 4, 5]);
  }
  function setWeekends() {
    setDays([6, 7]);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        submitRef.current();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function onSubmit(event?: FormEvent) {
    if (event) event.preventDefault();
    const next = payload({ ...state, frequency_days: days.join(",") });
    const parsed = schema.safeParse(next);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check the form fields");
      return;
    }
    if (parsed.data.frequency_type === "custom_days" && days.length === 0) {
      setError("Please select at least one day for custom frequency");
      return;
    }
    setPending(true);
    setError(null);
    try {
      if (!habitId) {
        await api("/habits/", { method: "POST", body: JSON.stringify(parsed.data) });
      } else if (initial) {
        const changed: Record<string, unknown> = {};
        const baseline = payload({ ...initial, frequency_days: initial.frequency_days });
        for (const key of Object.keys(parsed.data) as (keyof FormState)[]) {
          if (parsed.data[key] !== baseline[key]) changed[key] = parsed.data[key];
        }
        if (Object.keys(changed).length) {
          await api(`/habits/${habitId}`, { method: "PUT", body: JSON.stringify(changed) });
        }
      }
      router.push("/habits");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save habit");
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    submitRef.current = () => {
      void onSubmit();
    };
  });

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-text-muted">
          <svg className="h-5 w-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="text-sm">Loading</span>
        </div>
      </div>
    );
  }

  const canSubmit = Boolean(state.name.trim() && state.frequency_type);

  return (
    <form onSubmit={onSubmit} className="pb-24">
      {/* Starter Templates Banner (Only for new habits) */}
      {!habitId ? (
        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-text">Start from a preset</h2>
            {selectedTemplateKey ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedTemplateKey(null);
                  setState(EMPTY);
                  setMode("count");
                }}
                className="text-sm text-text-muted underline"
              >
                Reset to blank
              </button>
            ) : null}
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {STARTER_PRESETS.map((tpl) => {
              const active = selectedTemplateKey === tpl.key;
              return (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left ${
                    active
                      ? "border-primary bg-white shadow-sm ring-2 ring-primary/20"
                      : "border-border bg-white/80 hover:border-border hover:bg-white"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <HabitMark name={tpl.data.icon} color={tpl.data.color} size={26} />
                    <span className="text-[10px] font-medium text-text-muted">
                      {tpl.badge}
                    </span>
                  </div>
                  <span className="mt-2 truncate text-sm font-medium text-text">
                    {tpl.name}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[10px] text-text-muted">
                    {tpl.data.quantity_target
                      ? `${tpl.data.quantity_target} ${tpl.data.quantity_unit}`
                      : "Daily"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="mx-auto max-w-3xl space-y-6">
          <ErrorNote>{error}</ErrorNote>

          {/* Section 1: Habit Identity */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text">Name</h2>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="name">Habit Name *</Label>
                  <span className="font-mono text-[11px] text-text-muted">
                    {state.name.length} / 200
                  </span>
                </div>
                <Input
                  id="name"
                  placeholder="e.g. Read 20 pages, Morning Run, Hydrate..."
                  value={state.name}
                  maxLength={200}
                  onChange={(event) => update("name", event.target.value)}
                  className="mt-1 text-base font-medium"
                  autoFocus={!habitId}
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Optional"
                  value={state.description || ""}
                  rows={2}
                  onChange={(event) => update("description", event.target.value)}
                  className="mt-1"
                />
              </div>

              {/* Color Picker */}
              <div>
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2.5">
                  {COLORS.map((color) => {
                    const isSelected = state.color === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-label={`Select color ${color}`}
                        onClick={() => update("color", color)}
                        className="relative flex h-10 w-10 items-center justify-center rounded-md"
                        style={{
                          background: color,
                          boxShadow: isSelected ? `0 0 0 3px #ffffff, 0 0 0 5px ${color}` : undefined,
                        }}
                      >
                        {isSelected ? (
                          <svg
                            viewBox="0 0 20 20"
                            className="h-4 w-4 text-white drop-shadow"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="M5 10.5 8.2 14 15 6" />
                          </svg>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Icon Picker */}
              <div>
                <Label>Icon</Label>
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
                  {ICONS.map((icon) => {
                    const isSelected = state.icon === icon;
                    return (
                      <button
                        key={icon}
                        type="button"
                        aria-label={icon}
                        onClick={() => update("icon", icon)}
                        className={`flex h-11 w-11 items-center justify-center rounded-md border ${
                          isSelected
                            ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/30"
                            : "border-border bg-white hover:border-border hover:bg-surface-2"
                        }`}
                      >
                        <HabitMark name={icon} color={state.color} size={28} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Cadence & Schedule */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text">Schedule</h2>

            <div className="mt-5 space-y-5">
              {/* Frequency selection cards */}
              <div>
                <Label>Frequency</Label>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {FREQUENCY_TYPES.map((item) => {
                    const isSelected = state.frequency_type === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => update("frequency_type", item.id)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all hover:border-primary/50 ${
                          isSelected
                            ? "border-primary bg-[#fff5f0] ring-2 ring-primary/20"
                            : "border-border bg-white"
                        }`}
                      >
                        <span className="text-sm font-semibold text-text">{item.label}</span>
                        <span className="mt-0.5 text-[11px] text-text-muted">{item.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sub-options for weekly or times per week */}
              {state.frequency_type === "weekly" || state.frequency_type === "times_per_week" ? (
                <div className="rounded-xl border border-border/70 bg-surface p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="frequency_value">Target repetitions per week</Label>
                      <p className="text-sm text-text-muted">Times each week</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {(state.frequency_type === "weekly" ? [1, 2, 3, 4] : [2, 3, 4, 5]).map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => update("frequency_value", count)}
                          className={`h-8 w-8 rounded-md border text-xs font-bold transition ${
                            state.frequency_value === count
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-white text-text hover:bg-surface-2"
                          }`}
                        >
                          {count}×
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input
                    id="frequency_value"
                    type="number"
                    min={1}
                    max={14}
                    value={state.frequency_value}
                    onChange={(event) => update("frequency_value", Number(event.target.value) || 1)}
                    className="mt-3 max-w-[120px]"
                  />
                </div>
              ) : null}

              {/* Sub-options for custom days */}
              {state.frequency_type === "custom_days" ? (
                <div className="rounded-xl border border-border/70 bg-surface p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <Label>Active Days of the Week</Label>
                      <p className="text-xs text-text-muted">Select specific days for this habit</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={setAllDays}
                        className="rounded-md border border-border bg-white px-2 py-1 text-[11px] font-medium text-text hover:bg-surface-2"
                      >
                        All (7)
                      </button>
                      <button
                        type="button"
                        onClick={setWeekdays}
                        className="rounded-md border border-border bg-white px-2 py-1 text-[11px] font-medium text-text hover:bg-surface-2"
                      >
                        Weekdays
                      </button>
                      <button
                        type="button"
                        onClick={setWeekends}
                        className="rounded-md border border-border bg-white px-2 py-1 text-[11px] font-medium text-text hover:bg-surface-2"
                      >
                        Weekends
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {DAY_LABELS.map((item) => {
                      const selected = days.includes(item.num);
                      return (
                        <button
                          key={item.num}
                          type="button"
                          onClick={() =>
                            setDays((current) =>
                              selected ? current.filter((day) => day !== item.num) : [...current, item.num].sort(),
                            )
                          }
                          className={`flex aspect-square flex-col items-center justify-center rounded-md border ${
                            selected
                              ? "border-primary bg-primary text-white shadow-sm"
                              : "border-border bg-white text-text hover:bg-surface-2"
                          }`}
                        >
                          <span className="text-[11px] font-bold">{item.short}</span>
                          <span className="text-[10px] opacity-80">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Time Slot Picker */}
              <div>
                <Label>Time of day</Label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {SLOTS.map((slot) => {
                    const meta = SLOT_META[slot];
                    const isSelected = state.time_slot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => update("time_slot", slot)}
                        className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all hover:border-primary/50 ${
                          isSelected
                            ? "border-primary bg-[#fff5f0] ring-2 ring-primary/20"
                            : "border-border bg-white"
                        }`}
                      >
                        <span className="text-sm font-medium text-text">{meta.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Date Range Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowDates((v) => !v)}
                  className="flex items-center gap-2 text-xs font-semibold text-text-muted hover:text-text"
                >
                  <span>{showDates ? "Hide dates" : "Add start or end date"}</span>
                </button>

                {showDates ? (
                  <div className="mt-3 grid gap-3 rounded-xl border border-border/70 bg-surface p-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="start">Start Date</Label>
                      <Input
                        id="start"
                        type="date"
                        value={state.start_date || ""}
                        onChange={(event) => update("start_date", event.target.value || null)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="end">Target End Date</Label>
                      <Input
                        id="end"
                        type="date"
                        value={state.end_date || ""}
                        onChange={(event) => update("end_date", event.target.value || null)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Section 3: Target & Measurement */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text">Target</h2>

            <div className="mt-5 space-y-4">
              {/* Mode switch */}
              <div className="flex rounded-xl border border-border bg-surface p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode("count");
                    update("quantity_target", null);
                  }}
                  className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold transition ${
                    mode === "count"
                      ? "bg-white text-text shadow-sm"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  Check off
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("quantity");
                    if (!state.quantity_target) update("quantity_target", 8);
                    if (!state.quantity_unit) update("quantity_unit", "glasses");
                  }}
                  className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold transition ${
                    mode === "quantity"
                      ? "bg-white text-text shadow-sm"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  Amount
                </button>
              </div>

              {mode === "count" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="target_count">Times per day</Label>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => update("target_count", num)}
                          className={`h-9 w-9 rounded-md border text-xs font-bold transition ${
                            state.target_count === num
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-white text-text hover:bg-surface-2"
                          }`}
                        >
                          {num}×
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input
                    id="target_count"
                    type="number"
                    min={1}
                    max={50}
                    value={state.target_count}
                    onChange={(event) => update("target_count", Number(event.target.value) || 1)}
                    className="max-w-[120px]"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="quantity_target">Target Amount</Label>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            update(
                              "quantity_target",
                              Math.max(1, (state.quantity_target || 1) - 1),
                            )
                          }
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-base font-bold hover:bg-surface-2"
                        >
                          −
                        </button>
                        <Input
                          id="quantity_target"
                          type="number"
                          min={1}
                          value={state.quantity_target ?? 8}
                          onChange={(event) => update("quantity_target", Number(event.target.value) || null)}
                          className="text-center font-bold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            update("quantity_target", (state.quantity_target || 1) + 1)
                          }
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface text-base font-bold hover:bg-surface-2"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="unit">Unit of Measure</Label>
                      <select
                        id="unit"
                        value={state.quantity_unit || "glasses"}
                        onChange={(event) => update("quantity_unit", event.target.value)}
                        className="mt-1 h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-medium focus:border-primary focus:outline-none"
                      >
                        {UNITS.map((unit) => (
                          <option key={unit} value={unit}>
                            {unit}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Quick unit chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-text-muted">Quick units:</span>
                    {["glasses", "pages", "minutes", "km", "reps", "steps"].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => update("quantity_unit", chip)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                          state.quantity_unit === chip
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-white text-text-muted hover:text-text"
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Ritual & Reminders */}
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-text">Routine and reminder</h2>

            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="routine">Routine</Label>
                <select
                  id="routine"
                  value={state.routine_id ?? ""}
                  onChange={(event) =>
                    update("routine_id", event.target.value ? Number(event.target.value) : null)
                  }
                  className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm font-medium focus:border-primary focus:outline-none"
                >
                  <option value="">No routine attached</option>
                  {routines.map((routine) => (
                    <option key={routine.id} value={routine.id}>
                      {routine.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="journal">Journal prompt</Label>
                <Input
                  id="journal"
                  placeholder="Optional"
                  value={state.journal_prompt || ""}
                  onChange={(event) => update("journal_prompt", event.target.value || null)}
                  className="mt-1"
                />
              </div>

              {/* Reminder Switch */}
              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div>
                      <p className="text-sm font-semibold text-text">Reminder</p>
                      <p className="text-sm text-text-muted">Optional time of day</p>
                    </div>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      checked={state.reminder_enabled}
                      onChange={(event) => update("reminder_enabled", event.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-border peer-checked:bg-primary peer-focus:outline-none after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full" />
                  </label>
                </div>

                {state.reminder_enabled ? (
                  <div className="mt-3 border-t border-border pt-3">
                    <Label htmlFor="reminder_time">Notification Time</Label>
                    <Input
                      id="reminder_time"
                      type="time"
                      value={state.reminder_time || "08:00"}
                      onChange={(event) => update("reminder_time", event.target.value || null)}
                      className="mt-1 max-w-[160px]"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
      </div>

      <div className="fixed bottom-0 right-0 z-20 border-t border-[#e5e3df] bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(15,15,15,0.04)] backdrop-blur-md left-0 min-[801px]:left-[248px]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Button variant="ghost" href="/habits">
            Cancel
          </Button>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-text-muted sm:inline">
              {state.name.trim() ? `${state.name.length}/200` : "Name required"}
            </span>
            <Button
              type="submit"
              disabled={pending || !canSubmit}
              className="min-w-[140px] shadow-sm"
            >
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Saving...
                </span>
              ) : habitId ? (
                "Save Changes"
              ) : (
                "Create Habit"
              )}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
