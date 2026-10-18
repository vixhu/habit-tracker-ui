"use client";

import { FormEvent, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import { Input } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import { api, asList } from "@/lib/api";
import { parseHabitIds } from "@/lib/habits";
import type { Habit, Routine } from "@/lib/types";

export default function RoutinesPage() {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [routinePayload, habitPayload] = await Promise.all([
        api<Routine[] | { data: Routine[] }>("/routines/"),
        api<Habit[] | { data: Habit[] }>("/habits/"),
      ]);
      setRoutines(asList(routinePayload));
      setHabits(asList(habitPayload).filter((habit) => !habit.is_archived));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load routines");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [routinePayload, habitPayload] = await Promise.all([
          api<Routine[] | { data: Routine[] }>("/routines/"),
          api<Habit[] | { data: Habit[] }>("/habits/"),
        ]);
        if (cancelled) return;
        setRoutines(asList(routinePayload));
        setHabits(asList(habitPayload).filter((habit) => !habit.is_archived));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load routines");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  function toggle(id: number) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const body = { name: name.trim(), habit_ids: selected };
    try {
      if (editing) {
        await api(`/routines/${editing}`, { method: "PUT", body: JSON.stringify(body) });
      } else {
        await api("/routines/", { method: "POST", body: JSON.stringify(body) });
      }
      setName("");
      setSelected([]);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the routine");
    }
  }

  async function remove(id: number) {
    try {
      await api(`/routines/${id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the routine");
    }
  }

  return (
    <div>
      <PageHeader title="Routines." description="Groups of habits you do together." />
      <GlassPanel
        title="Your groups"
        rows={[
          { label: "Routines", value: String(routines.length) },
          { label: "Habits available", value: String(habits.length) },
          { label: "Editing", value: editing ? "Yes" : "No" },
        ]}
      />
      <SectionLabel>Routines</SectionLabel>
      <ErrorNote>{error}</ErrorNote>
      {loading ? <div className="h-11 bg-surface-2" /> : null}
      {!loading && routines.length === 0 ? <EmptyState heading="No routines yet" body="Group habits into Morning, Gym, or Shutdown." /> : null}
      <ul className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        {routines.map((routine) => {
          const count = parseHabitIds(routine.habit_ids).length;
          return (
            <li key={routine.id} className="flex min-h-[140px] flex-col justify-between border-b border-r border-border bg-surface p-4">
              <div>
                <p className="text-[14px]">{routine.name}</p>
                <p className="mt-1 text-[12px] text-text-muted">{count} habits</p>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="ghost"
                  onClick={() => {
                    setEditing(routine.id);
                    setName(routine.name);
                    setSelected(parseHabitIds(routine.habit_ids));
                  }}
                >
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => void remove(routine.id)}>Delete</Button>
              </div>
            </li>
          );
        })}
      </ul>
      <form onSubmit={onSubmit} className="mt-8 max-w-[560px] rounded-[2px] border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">{editing ? "Edit routine" : "New routine"}</h2>
        <Label htmlFor="routine-name" className="mt-4">Name</Label>
        <Input id="routine-name" value={name} onChange={(event) => setName(event.target.value)} required />
        <p className="mb-2 mt-4 text-[14px]">Habits</p>
        <div className="grid gap-2">
          {habits.map((habit) => (
            <label key={habit.id} className="flex min-h-11 items-center gap-2 rounded-[2px] border border-border px-3 text-[15px]">
              <input type="checkbox" checked={selected.includes(habit.id)} onChange={() => toggle(habit.id)} />
              {habit.name}
            </label>
          ))}
        </div>
        <div className="mt-4">
          <Button type="submit" disabled={!name.trim()}>{editing ? "Save" : "Create"}</Button>
        </div>
      </form>
    </div>
  );
}
