"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import HabitRow from "@/components/HabitRow";
import HabitMark from "@/components/HabitMark";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input, Textarea } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import { api, asList } from "@/lib/api";
import { COLORS, FREQUENCY_TYPES, ICONS, SLOTS, UNITS } from "@/lib/habits";
import type { Habit, Routine, TodayHabit } from "@/lib/types";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// frequency_days uses Monday=1 … Sunday=7, comma-separated. Weekdays are "1,2,3,4,5".
const schema = z.object({
  name: z.string().trim().min(1).max(200),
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
  const quantity = state.quantity_target != null;
  return {
    ...state,
    description: state.description || undefined,
    frequency_days: state.frequency_type === "custom_days" ? state.frequency_days : null,
    quantity_target: quantity ? state.quantity_target : null,
    quantity_unit: quantity ? state.quantity_unit : null,
    target_count: quantity ? 1 : state.target_count,
    journal_prompt: state.journal_prompt || null,
    start_date: state.start_date || null,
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

  const preview = useMemo<TodayHabit>(() => {
    const current = payload({ ...state, frequency_days: days.join(",") });
    return {
      id: habitId || 0,
      name: current.name || "New habit",
      frequency_type: current.frequency_type,
      frequency_value: current.frequency_value,
      time_slot: current.time_slot,
      target_count: current.target_count,
      quantity_target: current.quantity_target,
      quantity_unit: current.quantity_unit,
      icon: current.icon,
      color: current.color,
      journal_prompt: current.journal_prompt,
      today_completion: null,
      due: true,
      progress: {
        done_count: 0,
        target_count: current.target_count,
        quantity_logged: 0,
        quantity_target: current.quantity_target ?? null,
      },
    };
  }, [state, days, habitId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = payload({ ...state, frequency_days: days.join(",") });
    const parsed = schema.safeParse(next);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Check the form");
      return;
    }
    if (parsed.data.frequency_type === "custom_days" && days.length === 0) {
      setError("Pick at least one day");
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
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setPending(false);
    }
  }

  if (loading) return <div className="h-11 bg-surface-2" />;

  return (
    <form onSubmit={onSubmit} className="grid items-start gap-8 lg:grid-cols-[minmax(0,560px)_280px]">
      <div className="max-w-[560px]">
        <ErrorNote>{error}</ErrorNote>
        <section className="mt-4">
          <h2 className="text-[19px] tracking-[-0.48px]">Basics</h2>
          <Divider className="my-3" />
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={state.name} maxLength={200} onChange={(event) => update("name", event.target.value)} />
          <Label htmlFor="description" className="mt-4">Description</Label>
          <Textarea id="description" value={state.description || ""} onChange={(event) => update("description", event.target.value)} />
          <p className="mb-2 mt-4 text-[14px]">Icon</p>
          <div className="flex flex-wrap gap-2">
            {ICONS.map((icon) => (
              <button key={icon} type="button" aria-label={icon} onClick={() => update("icon", icon)} className={`h-11 w-11 border ${state.icon === icon ? "border-primary" : "border-border"}`}>
                <HabitMark name={icon} color={state.color} size={28} />
              </button>
            ))}
          </div>
          <p className="mb-2 mt-4 text-[14px]">Color</p>
          <div className="flex gap-2">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                onClick={() => update("color", color)}
                className="h-11 w-11 border-2"
                style={{ background: color, borderColor: state.color === color ? "#ff5e1f" : color }}
              />
            ))}
          </div>
        </section>
        <section className="mt-8">
          <h2 className="text-[19px] tracking-[-0.48px]">Schedule</h2>
          <Divider className="my-3" />
          <div className="grid grid-cols-2 gap-2">
            {FREQUENCY_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => update("frequency_type", item.id)}
                className={`min-h-11 border px-3 text-left text-[14px] ${state.frequency_type === item.id ? "border-primary" : "border-border"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {state.frequency_type === "weekly" || state.frequency_type === "times_per_week" ? (
            <div className="mt-4">
              <Label htmlFor="frequency_value">Times</Label>
              <Input id="frequency_value" type="number" min={1} value={state.frequency_value} onChange={(event) => update("frequency_value", Number(event.target.value) || 1)} />
            </div>
          ) : null}
          {state.frequency_type === "custom_days" ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {DAY_LABELS.map((label, index) => {
                const number = index + 1;
                const selected = days.includes(number);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setDays((current) => selected ? current.filter((day) => day !== number) : [...current, number].sort())}
                    className={`min-h-11 min-w-11 border px-2 text-[14px] ${selected ? "border-primary" : "border-border"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SLOTS.map((slot) => (
              <button key={slot} type="button" onClick={() => update("time_slot", slot)} className={`min-h-11 border px-2 text-[14px] capitalize ${state.time_slot === slot ? "border-primary" : "border-border"}`}>
                {slot}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="start">Start</Label>
              <Input id="start" type="date" value={state.start_date || ""} onChange={(event) => update("start_date", event.target.value || null)} />
            </div>
            <div>
              <Label htmlFor="end">End</Label>
              <Input id="end" type="date" value={state.end_date || ""} onChange={(event) => update("end_date", event.target.value || null)} />
            </div>
          </div>
        </section>
        <section className="mt-8">
          <h2 className="text-[19px] tracking-[-0.48px]">Target</h2>
          <Divider className="my-3" />
          <div className="mb-4 flex gap-2">
            {(["count", "quantity"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setMode(item);
                  if (item === "count") update("quantity_target", null);
                  if (item === "quantity") {
                    if (!state.quantity_target) update("quantity_target", 8);
                    if (!state.quantity_unit) update("quantity_unit", "glasses");
                  }
                }}
                className={`min-h-11 border px-3 text-[14px] capitalize ${mode === item ? "border-primary" : "border-border"}`}
              >
                {item}
              </button>
            ))}
          </div>
          {mode === "count" ? (
            <div>
              <Label htmlFor="target_count">Count</Label>
              <Input id="target_count" type="number" min={1} value={state.target_count} onChange={(event) => update("target_count", Number(event.target.value) || 1)} />
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="quantity_target">Amount</Label>
                <Input id="quantity_target" type="number" min={1} value={state.quantity_target ?? ""} onChange={(event) => update("quantity_target", Number(event.target.value) || null)} />
              </div>
              <div>
                <Label htmlFor="unit">Unit</Label>
                <select id="unit" value={state.quantity_unit || "glasses"} onChange={(event) => update("quantity_unit", event.target.value)} className="h-10 w-full rounded-[2px] border border-border bg-white px-3">
                  {UNITS.map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                </select>
              </div>
            </div>
          )}
        </section>
        <section className="mt-8">
          <h2 className="text-[19px] tracking-[-0.48px]">More</h2>
          <Divider className="my-3" />
          <Label htmlFor="journal">Journal prompt</Label>
          <Input id="journal" value={state.journal_prompt || ""} onChange={(event) => update("journal_prompt", event.target.value || null)} />
          <Label htmlFor="routine" className="mt-4">Routine</Label>
          <select id="routine" value={state.routine_id ?? ""} onChange={(event) => update("routine_id", event.target.value ? Number(event.target.value) : null)} className="h-10 w-full rounded-[2px] border border-border bg-white px-3">
            <option value="">None</option>
            {routines.map((routine) => <option key={routine.id} value={routine.id}>{routine.name}</option>)}
          </select>
          <label className="mt-4 flex min-h-11 items-center gap-2 text-[14px]">
            <input type="checkbox" checked={state.reminder_enabled} onChange={(event) => update("reminder_enabled", event.target.checked)} />
            Reminder
          </label>
          {state.reminder_enabled ? (
            <Input type="time" value={state.reminder_time || ""} onChange={(event) => update("reminder_time", event.target.value || null)} className="mt-2" />
          ) : null}
        </section>
        <div className="sticky bottom-16 z-10 mt-8 flex justify-end gap-2 border-t border-border bg-white py-3 md:bottom-0">
          <Button variant="ghost" href="/habits">Cancel</Button>
          <Button type="submit" disabled={pending || !state.name.trim() || !state.frequency_type}>
            {pending ? "Saving" : "Save"}
          </Button>
        </div>
      </div>
      <aside className="border border-border p-3">
        <p className="mb-2 font-mono text-[12px] text-text-muted">Preview</p>
        <HabitRow habit={preview} interactive={false} />
      </aside>
    </form>
  );
}
