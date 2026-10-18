"use client";

import { useCallback, useEffect, useState } from "react";
import HabitRow from "@/components/HabitRow";
import Modal from "@/components/Modal";
import MoodControls from "@/components/MoodControls";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassCard from "@/components/ui/GlassCard";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import StatCell from "@/components/ui/StatCell";
import WeekGrid, { type WeekCell } from "@/components/ui/WeekGrid";
import { api, asList } from "@/lib/api";
import { getDisplayName, getStoredEmail } from "@/lib/auth";
import { addDays, todayISO, weekdayIndex } from "@/lib/dates";
import { formatRate, TEMPLATES } from "@/lib/habits";
import type { DashboardSummary, Habit, Me, MoodLog, Routine, TodayHabit, TodayResponse } from "@/lib/types";

const pendingIds = new Set<number>();
const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function mondayOf(iso: string) {
  const index = weekdayIndex(iso);
  const offset = index === 0 ? -6 : 1 - index;
  return addDays(iso, offset);
}

function cellStatus(habit: TodayHabit | undefined, iso: string, today: string): WeekCell {
  if (!habit) return "off";
  const completion = habit.today_completion;
  const done = completion?.status === "done" || (completion?.status === "partial" && habit.progress.done_count > 0);
  if (done) return "done";
  if (iso > today) return "upcoming";
  if (iso < today) return "missed";
  return "open";
}

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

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
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [who, setWho] = useState("there");
  const [weekRows, setWeekRows] = useState<{ id: number; name: string; cells: WeekCell[] }[]>([]);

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
      const savedName = getDisplayName();
      const emailName = getStoredEmail()?.split("@")[0];
      if (savedName) setWho(savedName);
      else if (emailName) setWho(emailName);
      try {
        const me = await api<Me>("/auth/me");
        if (!savedName && me.username) setWho(me.username);
      } catch {
        /* email prefix is enough when the profile call is unavailable */
      }
      try {
        setSummary(await api<DashboardSummary>("/dashboard/summary?days=7"));
      } catch {
        setSummary(null);
      }
      const start = mondayOf(date);
      const isos = Array.from({ length: 7 }, (_, index) => addDays(start, index));
      const days = await Promise.all(
        isos.map(async (iso) => {
          if (iso === date) return today;
          try {
            return await api<TodayResponse>(`/habits/today?date=${iso}`);
          } catch {
            return null;
          }
        }),
      );
      const maps = days.map((payload) => {
        const map = new Map<number, TodayHabit>();
        payload?.slots.forEach((slot) => slot.habits.forEach((habit) => map.set(habit.id, habit)));
        return map;
      });
      const listed = today.slots.flatMap((slot) => slot.habits);
      setWeekRows(
        listed.map((habit) => ({
          id: habit.id,
          name: habit.name,
          cells: maps.map((map, index) => cellStatus(map.get(habit.id), isos[index], date)),
        })),
      );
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
  const due = totals?.due ?? 0;
  const percent = due > 0 ? Math.round(((totals?.done ?? 0) / due) * 100) : 0;
  const listed = data?.slots.flatMap((slot) => slot.habits) ?? [];
  const nextHabit = listed.find((habit) => {
    const status = habit.today_completion?.status;
    return status !== "done" && status !== "skipped";
  });
  const streakById = new Map((summary?.habits ?? []).map((habit) => [habit.id, habit.streak]));
  const hello = greeting(new Date().getHours());
  const [shownPercent, setShownPercent] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShownPercent(percent));
    return () => cancelAnimationFrame(frame);
  }, [percent]);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-10">
      <div>
      <PageHeader
        title={`${hello}, ${who}.`}
        description={`${due} habits today. Keep your streak going.`}
      />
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
          <EmptyState
            heading="No habits yet"
            body="A short list is enough to begin."
            action={<Button href="/habits/new">Add your first habit</Button>}
          />
          <div className="mt-4 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2">
            {[
              ["water", "Drink water", "8 glasses, daily"],
              ["read", "Read", "20 pages, evening"],
              ["walk", "Walk", "Once, morning"],
            ].map(([key, title, detail]) => (
              <button
                key={key}
                type="button"
                onClick={() => void createTemplate(key as keyof typeof TEMPLATES)}
                className="min-h-[120px] border-b border-r border-border bg-surface px-4 py-4 text-left"
              >
                <span className="block text-[14px] text-text">{title}</span>
                <span className="mt-1 block text-[12px] text-text-muted">{detail}</span>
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
      {!loading && listed.length > 0 ? (
        <section className="mt-2">
          <SectionLabel>Today</SectionLabel>
          <div className="border-l border-t border-border">
            {listed.map((habit, index) => (
              <div key={habit.id} className="border-b border-r border-border bg-surface transition-colors hover:border-text">
                <HabitRow
                  habit={habit}
                  index={index}
                  streak={streakById.get(habit.id) ?? null}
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
                </div>
              ))}
          </div>
        </section>
      ) : null}
      {!loading && weekRows.length > 0 ? (
        <section className="mt-10">
          <SectionLabel>This week</SectionLabel>
          <WeekGrid days={WEEK_LABELS.map((label) => ({ label }))} rows={weekRows} />
        </section>
      ) : null}
      {!loading && summary ? (
        <section className="mt-10">
          <SectionLabel>Streaks</SectionLabel>
          <div className="grid grid-cols-2 border-l border-t border-border lg:grid-cols-4">
            <StatCell label="Current streak" value={`${summary.current_streak ?? 0} days`} accent />
            <StatCell label="Longest streak" value={`${summary.best_streak ?? 0} days`} accent />
            <StatCell label="Completion rate" value={formatRate(summary.completion_rate)} />
            <StatCell label="Habits tracked" value={String(summary.habits.length)} />
          </div>
        </section>
      ) : null}
      <div className="mt-10">
        <SectionLabel>Mood</SectionLabel>
        <MoodControls
          mood={mood}
          energy={energy}
          onMood={(value) => void saveMood(value, energy)}
          onEnergy={(value) => void saveMood(mood, value)}
        />
      </div>
      </div>
      <GlassCard title="Today's progress">
        <p className="text-[32px] font-normal leading-none tracking-[-0.02em]">{percent}%</p>
        <div className="mt-3 h-0.5 bg-surface-2">
          <div className="progress-fill" style={{ width: `${shownPercent}%` }} />
        </div>
        <p className="mt-4 text-[13px] text-text-muted">
          {nextHabit ? `Next habit due: ${nextHabit.name}` : "Nothing else due today."}
        </p>
        <div className="mt-4 border-t border-border pt-4">
          <Button href="/insights" className="w-full text-on-primary!">
            Review week
          </Button>
        </div>
      </GlassCard>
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
