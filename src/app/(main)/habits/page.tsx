"use client";

import { useEffect, useMemo, useState } from "react";
import HabitMark from "@/components/HabitMark";
import Modal from "@/components/Modal";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input } from "@/components/ui/Input";
import PageHeader from "@/components/ui/PageHeader";
import { api, asList } from "@/lib/api";
import { frequencyLabel, slotLabel } from "@/lib/habits";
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
      const payload = await api<Habit[] | { data: Habit[] }>("/habits/?include_archived=true");
      setHabits(asList(payload));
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
        const payload = await api<Habit[] | { data: Habit[] }>("/habits/?include_archived=true");
        if (!cancelled) setHabits(asList(payload));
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
      await api(`/habits/${habit.id}`, {
        method: "PUT",
        body: JSON.stringify({ is_archived: true }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not archive");
    }
  }

  async function remove(habit: Habit) {
    setPendingDelete(null);
    try {
      await api(`/habits/${habit.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete");
    }
  }

  return (
    <div>
      <PageHeader title="Habits" aside={<Button href="/habits/new">Add habit</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(["all", "active", "archived"] as Filter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`min-h-11 rounded-full border px-4 text-[15px] font-medium capitalize ${
              filter === item ? "border-primary bg-primary text-white" : "border-[#f0f0f0] text-text"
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
        <EmptyState heading="No habits yet" action={<Button href="/habits/new">Add habit</Button>} />
      ) : null}
      <ul className="mt-2">
        {visible.map((habit) => (
          <li key={habit.id} className="flex items-center gap-3 border-b border-border py-3">
            <a href={`/habits/${habit.id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <HabitMark name={habit.icon} color={habit.color} />
              <span className="min-w-0">
                <span className="block truncate text-[14px]">{habit.name}</span>
                <span className="mt-1 block font-mono text-[12px] text-text-muted">
                  {frequencyLabel(habit)} · {slotLabel(habit.time_slot)}
                </span>
              </span>
            </a>
            <span className="rounded-full border border-[#f0f0f0] px-3 py-1 text-[13px] text-text-muted">
              {habit.is_archived ? "archived" : habit.frequency_type}
            </span>
            <div className="relative">
              <button type="button" className="min-h-11 px-3 text-[14px]" onClick={() => setMenuId(menuId === habit.id ? null : habit.id)}>
                More
              </button>
              {menuId === habit.id ? (
                <div className="absolute right-0 z-10 w-40 overflow-hidden rounded-xl border border-[#e5e3df] bg-white shadow-sm">
                  <a href={`/habits/${habit.id}/edit`} className="block min-h-11 px-3 py-3 text-[14px]">
                    Edit
                  </a>
                  <button type="button" className="block min-h-11 w-full px-3 text-left text-[14px]" onClick={() => void archive(habit)}>
                    Archive
                  </button>
                  <button type="button" className="block min-h-11 w-full px-3 text-left text-[14px]" onClick={() => { setMenuId(null); setPendingDelete(habit); }}>
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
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
