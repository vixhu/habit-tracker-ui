"use client";

import { useEffect, useMemo, useState } from "react";
import HabitMark from "@/components/HabitMark";
import Modal from "@/components/Modal";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import { Input } from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import * as habitsApi from "@/lib/api-client/habits";
import { frequencyLabel, slotLabel } from "@/lib/habits";
import { habitFromApi } from "@/lib/view-models/habit";
import type { Habit } from "@/lib/types";

type Filter = "all" | "active" | "archived";

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuId, setMenuId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Habit | null>(null);

  async function load() {
    setError(null);
    try {
      const rows = await habitsApi.listAllHabits();
      setHabits(rows.map(habitFromApi));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load habits");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setError(null);
      try {
        const rows = await habitsApi.listAllHabits();
        if (!cancelled) setHabits(rows.map(habitFromApi));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load habits");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => {
    return habits.filter((habit) => {
      const archived = Boolean(habit.is_archived);
      if (filter === "active" && (archived || habit.is_active === false)) return false;
      if (filter === "archived" && !archived) return false;
      if (filter === "all" && archived) return false;
      if (!habit.name.toLowerCase().includes(query.trim().toLowerCase())) return false;
      return true;
    });
  }, [habits, filter, query]);

  async function archive(habit: Habit) {
    setMenuId(null);
    try {
      await habitsApi.archiveHabit(habit.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not archive");
    }
  }

  async function restore(habit: Habit) {
    setMenuId(null);
    try {
      await habitsApi.restoreHabit(habit.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not restore");
    }
  }

  async function remove(habit: Habit) {
    setPendingDelete(null);
    try {
      await habitsApi.deleteHabit(habit.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    }
  }

  return (
    <div>
      <PageHeader badge="Collection" title="Habits." description="Everything you are keeping." />
      <GlassPanel
        title="Your collection"
        rows={[
          { label: "Showing", value: String(visible.length) },
          { label: "Active", value: String(habits.filter((habit) => !habit.is_archived && habit.is_active !== false).length) },
          { label: "Archived", value: String(habits.filter((habit) => habit.is_archived).length) },
        ]}
      />
      <SectionLabel>All habits</SectionLabel>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["all", "active", "archived"] as Filter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-10 rounded-full border px-4 font-mono text-[12px] uppercase tracking-[0.08em] transition-colors ${
              filter === item ? "border-[#1a1412] bg-[#1a1412] text-white" : "border-black/25 text-text hover:bg-black/5"
            }`}
          >
            {item}
          </button>
        ))}
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search"
          aria-label="Search habits"
          className="max-w-[220px]"
        />
      </div>
      <ErrorNote>{error}</ErrorNote>
      {loading ? <div className="mt-4 h-11 bg-surface-2" /> : null}
      {!loading && visible.length === 0 ? (
        <EmptyState heading="No habits yet" body="A short list is enough to begin." action={<Button href="/today#new">Add your first habit</Button>} />
      ) : null}
      <ul className="mt-2 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((habit) => (
          <li key={habit.id} className="relative flex min-h-[148px] flex-col gap-3 border-b border-r border-border bg-surface p-4 transition-colors hover:border-text">
            <div className="flex items-start justify-between gap-2">
              <HabitMark name={habit.icon} color={habit.color} />
              <button type="button" className="text-[12px] text-text-muted" onClick={() => setMenuId(menuId === habit.id ? null : habit.id)}>
                More
              </button>
            </div>
            <a href={`/today#edit-${habit.id}`} className="min-w-0">
              <span className="block truncate text-[14px] text-text">{habit.name}</span>
              <span className="mt-1 block text-[12px] text-text-muted">
                {frequencyLabel(habit)} · {slotLabel(habit.time_slot)}
              </span>
            </a>
            <span className="mt-auto text-[12px] text-text-muted">{habit.is_archived ? "archived" : habit.frequency_type}</span>
            {menuId === habit.id ? (
              <div className="absolute right-3 top-10 z-10 w-36 overflow-hidden rounded-[10px] border border-white/20 bg-[#141414] text-white">
                <a href={`/today#edit-${habit.id}`} className="block px-3 py-2 text-[14px] hover:bg-white/10">
                  Edit
                </a>
                {habit.is_archived ? (
                  <button type="button" className="block w-full px-3 py-2 text-left text-[14px] hover:bg-white/10" onClick={() => void restore(habit)}>
                    Restore
                  </button>
                ) : (
                  <button type="button" className="block w-full px-3 py-2 text-left text-[14px] hover:bg-white/10" onClick={() => void archive(habit)}>
                    Archive
                  </button>
                )}
                <button type="button" className="block w-full px-3 py-2 text-left text-[14px] text-[#df9e8d] hover:bg-white/10" onClick={() => { setMenuId(null); setPendingDelete(habit); }}>
                  Delete
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {pendingDelete ? (
        <Modal title="Delete habit" onClose={() => setPendingDelete(null)}>
          <p className="text-[14px]">Delete {pendingDelete.name}? This cannot be undone.</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => void remove(pendingDelete)}>Delete</Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
