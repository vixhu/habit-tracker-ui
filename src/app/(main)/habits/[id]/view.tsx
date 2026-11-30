"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import HabitMark from "@/components/HabitMark";
import Modal from "@/components/Modal";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import * as completionApi from "@/lib/api-client/completions";
import * as habitsApi from "@/lib/api-client/habits";
import * as streaks from "@/lib/api-client/streaks";
import { addDays, todayISO } from "@/lib/dates";
import { formatRate } from "@/lib/habits";
import { getPreferences } from "@/lib/preferences";
import { habitFromApi } from "@/lib/view-models/habit";
import type { Completion, HabitAnalytics } from "@/lib/types";

const COLORS: Record<string, string> = {
  none: "rgba(26, 20, 18, 0.08)",
  skipped: "rgba(26, 20, 18, 0.28)",
  partial: "rgba(216, 96, 67, 0.45)",
  done: "#d86043",
  success: "#d86043",
  failure: "rgba(26, 20, 18, 0.28)",
  pending: "rgba(26, 20, 18, 0.08)",
};

export default function HabitDetail() {
  const router = useRouter();
  const [habitId, setHabitId] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<HabitAnalytics | null>(null);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState<"archive" | "delete" | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function readId() {
      const match = window.location.pathname.match(/^\/habits\/(\d+)\/?$/);
      if (cancelled) return;
      if (match) setHabitId(Number(match[1]));
      else setLoading(false);
    }
    void readId();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (habitId == null) return;
    const id = habitId;
    const end = todayISO();
    const start = addDays(end, -89);
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [habitRow, current, longest, rate, history, rows] = await Promise.all([
          habitsApi.getHabit(id),
          streaks.getCurrentStreak(id),
          streaks.getLongestStreak(id),
          streaks.getCompletionRate(id, start, end),
          streaks.getStreakHistory(id, start, end),
          completionApi.listCompletionsByHabit(id),
        ]);
        const habit = habitFromApi(habitRow);
        const mappedCompletions: Completion[] = rows.map((row) => ({
          id: row.id,
          habit_id: row.habit_id,
          completion_date: row.completion_date,
          status: "done",
          quantity_logged: row.value,
          journal_entry: row.notes,
          completed_at: row.completed_at,
        }));
        if (!cancelled) {
          setAnalytics({
            habit,
            current_streak: current.streak_days,
            best_streak: longest.longest_streak_days,
            rate_7: null,
            rate_30: rate.rate,
            rate_90: rate.rate,
            heatmap: history.points.map((point) => ({
              date: point.date,
              status: point.day_status,
              quantity_logged: null,
            })),
            quantity: mappedCompletions.map((row) => ({
              date: row.completion_date,
              value: Number(row.quantity_logged ?? 0),
            })),
          });
          setCompletions(mappedCompletions);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load this habit");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [habitId]);

  const habit = analytics?.habit;
  const weeks = useMemo(() => {
    const cells = analytics?.heatmap ?? [];
    const weekStart = getPreferences().weekStart;
    const rows: typeof cells[] = [];
    let bucket: typeof cells = [];
    for (const cell of cells) {
      const weekday = new Date(`${cell.date}T00:00:00Z`).getUTCDay();
      const offset = (weekday - weekStart + 7) % 7;
      if (offset === 0 && bucket.length) {
        rows.push(bucket);
        bucket = [];
      }
      bucket.push(cell);
    }
    if (bucket.length) rows.push(bucket);
    return rows.slice(-16);
  }, [analytics]);

  const quantity = (analytics?.quantity ?? []).slice(-30);
  const maxQuantity = Math.max(...quantity.map((point) => point.value), 1);

  async function archive() {
    if (!habitId) return;
    await habitsApi.archiveHabit(habitId);
    router.push("/habits");
  }

  async function remove() {
    if (!habitId) return;
    await habitsApi.deleteHabit(habitId);
    router.push("/habits");
  }

  if (loading) return <div className="h-11 bg-surface-2" />;

  return (
    <div>
      <PageHeader
        title={habit?.name || "Habit"}
        description="A single habit, across the recent weeks."
        aside={
          <div className="flex items-center gap-3">
            <HabitMark name={habit?.icon} color={habit?.color} />
            {habitId ? <Button variant="ghost" href={`/habits/${habitId}/edit`}>Edit</Button> : null}
          </div>
        }
      />
      <ErrorNote>{error}</ErrorNote>
      <GlassPanel
        title="This habit"
        rows={[
          { label: "Current streak", value: `${analytics?.current_streak ?? 0} days` },
          { label: "Best streak", value: `${analytics?.best_streak ?? 0} days` },
          { label: "90-day rate", value: formatRate(analytics?.rate_90) },
        ]}
      />
      <SectionLabel>Streaks</SectionLabel>
      <div className="grid grid-cols-2 border-l border-t border-border lg:grid-cols-4">
        {[
          ["Current streak", analytics?.current_streak ?? 0, true],
          ["Best streak", analytics?.best_streak ?? 0, true],
          ["90-day rate", formatRate(analytics?.rate_90), false],
          ["Completions", completions.length, false],
        ].map(([label, value, highlight]) => (
          <div key={String(label)} className="border-b border-r border-border bg-surface p-4">
            <p className={`font-cal text-[32px] font-normal leading-none tracking-[-0.02em] ${highlight ? "text-accent" : "text-text"}`}>{value ?? 0}</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">{label}</p>
          </div>
        ))}
      </div>
      <section className="mt-8 overflow-x-auto">
        <SectionLabel>Heatmap</SectionLabel>
        <div className="flex gap-1">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1">
              {week.map((cell) => (
                <div
                  key={cell.date}
                  title={`${cell.date}: ${cell.status}`}
                  onMouseEnter={() => setHover(cell.date)}
                  onMouseLeave={() => setHover(null)}
                  className="h-3 w-3"
                  style={{ background: COLORS[cell.status] || COLORS.none, opacity: hover === cell.date ? 1 : 0.85 }}
                />
              ))}
            </div>
          ))}
        </div>
      </section>
      {quantity.length > 0 ? (
        <section className="mt-8">
          <SectionLabel>Logged values</SectionLabel>
          <div className="flex h-24 items-end gap-1">
            {quantity.map((point) => (
              <div key={point.date} className="flex min-w-0 flex-1 flex-col justify-end">
                <div className="bg-accent" style={{ height: `${(point.value / maxQuantity) * 100}%`, minHeight: point.value > 0 ? 4 : 0 }} />
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <div className="mt-10 flex flex-wrap gap-2">
        <Button variant="ghost" onClick={() => setConfirming("archive")}>Archive</Button>
        <Button variant="danger" onClick={() => setConfirming("delete")}>Delete</Button>
      </div>
      {confirming ? (
        <Modal title={confirming === "archive" ? "Archive habit" : "Delete habit"} onClose={() => setConfirming(null)}>
          <p className="text-[14px]">
            {confirming === "archive" ? "Archive this habit? You can restore it later from the API." : "Delete this habit permanently?"}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirming(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => void (confirming === "archive" ? archive() : remove())}>
              Confirm
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
