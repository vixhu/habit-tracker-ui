"use client";

import { useCallback, useEffect, useState } from "react";
import HabitRow from "@/components/HabitRow";
import Modal from "@/components/Modal";
import MoodControls from "@/components/MoodControls";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import PageHeader from "@/components/ui/PageHeader";
import { api, asList } from "@/lib/api";
import { formatDisplayDate, todayISO } from "@/lib/dates";
import { TEMPLATES } from "@/lib/habits";
import type { Habit, MoodLog, Routine, TodayHabit, TodayResponse } from "@/lib/types";

const pendingIds = new Set<number>();

function patchHabit(data: TodayResponse, habitId: number, completion: TodayHabit["today_completion"], quantity = 0): TodayResponse {
  return {
    ...data,
    slots: data.slots.map((slot) => ({
      ...slot,
      habits: slot.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        const done = completion?.status === "done" || (completion?.status === "partial" && quantity >= Number(habit.quantity_target || habit.target_count || 1));
        return {
          ...habit,
          today_completion: completion,
          progress: {
            ...habit.progress,
            done_count: done ? 1 : 0,
            quantity_logged: quantity,
          },
        };
      }),
    })),
  };
}

export default function TodayPage() {
  const date = todayISO();
  const [data, setData] = useState<TodayResponse | null>(null);
  const [habitCount, setHabitCount] = useState<number | null>(null);
  const [routines, setRoutines] = useState<Record<number, string>>({});
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [noteFor, setNoteFor] = useState<TodayHabit | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setError(null);
    try {
      const [today, habitPayload, routinePayload] = await Promise.all([
        api<TodayResponse>(`/habits/today?date=${date}`),
        api<Habit[] | { data: Habit[] }>("/habits/?include_archived=true"),
        api<Routine[] | { data: Routine[] }>("/routines/").catch(() => []),
      ]);
      setData(today);
      setHabitCount(asList(habitPayload).length);
      const names: Record<number, string> = {};
      for (const routine of asList(routinePayload)) names[routine.id] = routine.name;
      setRoutines(names);
      try {
        const moodLog = await api<MoodLog>(`/mood/${date}`);
        setMood(moodLog.mood);
        setEnergy(moodLog.energy);
      } catch (err) {
        if (!(err instanceof Error) || !("status" in err) || (err as { status?: number }).status !== 404) {
          /* keep the strip empty when today has no mood */
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load today");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void load();
  }, [load]);

  async function saveMood(nextMood: number | null, nextEnergy: number | null) {
    setMood(nextMood);
    setEnergy(nextEnergy);
    if (nextMood == null || nextEnergy == null) return;
    try {
      await api("/mood/", {
        method: "POST",
        body: JSON.stringify({ log_date: date, mood: nextMood, energy: nextEnergy }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save mood");
    }
  }

  async function writeCompletion(habit: TodayHabit, body: Record<string, unknown> | null) {
    if (pendingIds.has(habit.id) || !data) return;
    pendingIds.add(habit.id);
    const previous = data;
    setRowErrors((current) => ({ ...current, [habit.id]: "" }));
    if (body == null) {
      setData(patchHabit(data, habit.id, null, 0));
    } else {
      setData(
        patchHabit(
          data,
          habit.id,
          {
            id: habit.today_completion?.id ?? 0,
            habit_id: habit.id,
            completion_date: date,
            status: String(body.status || "done"),
            quantity_logged: body.quantity_logged == null ? null : Number(body.quantity_logged),
            journal_entry: body.journal_entry == null ? null : String(body.journal_entry),
          },
          Number(body.quantity_logged || 0),
        ),
      );
    }
    try {
      if (body == null) {
        const completionId = habit.today_completion?.id;
        if (!completionId) throw new Error("This check-in has no id to undo");
        await api(`/habits/${habit.id}/completions/${completionId}`, { method: "DELETE" });
      } else {
        await api(`/habits/${habit.id}/completions`, {
          method: "POST",
          body: JSON.stringify({
            habit_id: habit.id,
            completion_date: date,
            ...body,
          }),
        });
      }
      await load();
    } catch (err) {
      setData(previous);
      setRowErrors((current) => ({
        ...current,
        [habit.id]: err instanceof Error ? err.message : "Could not update",
      }));
    } finally {
      pendingIds.delete(habit.id);
    }
  }

  async function createTemplate(key: keyof typeof TEMPLATES) {
    setError(null);
    try {
      await api("/habits/", { method: "POST", body: JSON.stringify(TEMPLATES[key]) });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that habit");
    }
  }

  const totals = data?.totals;
  const ratio = totals && totals.due > 0 ? Math.min(totals.done / totals.due, 1) : 0;

  return (
    <div>
      <PageHeader
        title={formatDisplayDate(date)}
        aside={
          <div className="min-w-[140px]">
            <p className="mb-2 text-right font-mono text-[12px] text-text-muted">
              {totals ? `${totals.done} / ${totals.due} done` : "—"}
            </p>
            <div className="h-1 bg-surface-2">
              <div className="h-1 bg-primary" style={{ width: `${ratio * 100}%` }} />
            </div>
          </div>
        }
      />
      <div className="mb-8">
        <MoodControls
          mood={mood}
          energy={energy}
          onMood={(value) => void saveMood(value, energy)}
          onEnergy={(value) => void saveMood(mood, value)}
        />
      </div>
      <ErrorNote>{error}</ErrorNote>
      {loading ? (
        <div className="mt-6 grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-11 rounded-[2px] bg-surface-2" />
          ))}
        </div>
      ) : null}
      {!loading && habitCount === 0 ? (
        <div className="mt-6">
          <EmptyState heading="Start with one habit" body="Pick a template. You can edit it later." />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["water", "Drink water", "8 glasses, daily"],
              ["read", "Read", "20 pages, evening"],
              ["walk", "Walk", "Once, morning"],
            ].map(([key, title, detail]) => (
              <button
                key={key}
                type="button"
                onClick={() => void createTemplate(key as keyof typeof TEMPLATES)}
                className="min-h-11 border border-border bg-white px-3 py-4 text-left"
              >
                <span className="block text-[14px] text-text">{title}</span>
                <span className="mt-1 block font-mono text-[12px] text-text-muted">{detail}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {!loading && habitCount !== 0 && totals?.due === 0 ? (
        <div className="mt-6">
          <EmptyState heading="Nothing due today" action={<Button href="/habits/new">Add a habit</Button>} />
        </div>
      ) : null}
      {!loading && data
        ? data.slots.map((slot) => (
            <section key={slot.time_slot} className="mt-8">
              <div className="mb-2 flex items-baseline justify-between">
                <h2 className="text-[19px] capitalize leading-[1.2] tracking-[-0.48px]">{slot.time_slot}</h2>
                <span className="font-mono text-[12px] text-text-muted">{slot.habits.length}</span>
              </div>
              <Divider />
              {slot.habits.map((habit) => (
                <div key={habit.id}>
                  <HabitRow
                    habit={habit}
                    routineName={habit.routine_name || (habit.routine_id ? routines[habit.routine_id] : null)}
                    error={rowErrors[habit.id]}
                    onToggle={() => {
                      if (habit.today_completion) {
                        void writeCompletion(habit, null);
                        return;
                      }
                      if (habit.journal_prompt) {
                        setNote("");
                        setNoteFor(habit);
                        return;
                      }
                      void writeCompletion(habit, { status: "done" });
                    }}
                    onQuantity={(value) => {
                      if (value <= 0) {
                        void writeCompletion(habit, null);
                        return;
                      }
                      const target = Number(habit.quantity_target || habit.target_count || 1);
                      void writeCompletion(habit, {
                        status: value >= target ? "done" : "partial",
                        quantity_logged: value,
                        journal_entry: habit.today_completion?.journal_entry,
                      });
                    }}
                    onSkip={() => void writeCompletion(habit, { status: "skipped" })}
                    onUndo={() => void writeCompletion(habit, null)}
                    onNote={() => {
                      setNote(habit.today_completion?.journal_entry || "");
                      setNoteFor(habit);
                    }}
                  />
                  <Divider />
                </div>
              ))}
            </section>
          ))
        : null}
      {noteFor ? (
        <Modal title={noteFor.journal_prompt || "Note"} onClose={() => setNoteFor(null)}>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="min-h-28 w-full rounded-[2px] border border-border p-3 text-[14px]"
          />
          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                const habit = noteFor;
                setNoteFor(null);
                void writeCompletion(habit, { status: "done", journal_entry: null });
              }}
            >
              Skip note
            </Button>
            <Button
              onClick={() => {
                const habit = noteFor;
                const entry = note;
                setNoteFor(null);
                void writeCompletion(habit, { status: "done", journal_entry: entry });
              }}
            >
              Save
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
