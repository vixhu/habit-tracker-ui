"use client";

import { useEffect, useState } from "react";
import HabitMark from "@/components/HabitMark";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import { api } from "@/lib/api";
import { formatShortDate } from "@/lib/dates";
import { formatRate } from "@/lib/habits";
import type { DashboardSummary } from "@/lib/types";

const RANGES = [7, 14, 30, 90];

export default function InsightsPage() {
  const [days, setDays] = useState(14);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await api<DashboardSummary>(`/dashboard/summary?days=${days}`);
        if (!cancelled) setSummary(data);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load insights");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [days]);

  const daysRows = summary?.by_day ?? [];
  const empty = !loading && daysRows.every((day) => day.done === 0 && day.due === 0);
  const moodPoints = daysRows.filter((day) => day.mood != null);

  return (
    <div>
      <PageHeader
        title="Stats."
        description="How the recent days actually went."
        aside={
          <div className="flex gap-2">
            {RANGES.map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setDays(range)}
                className={`min-h-11 rounded-[2px] border px-4 font-medium text-[14px] ${days === range ? "border-primary bg-primary text-on-primary" : "border-border text-text"}`}
              >
                {range}
              </button>
            ))}
          </div>
        }
      />
      <ErrorNote>{error}</ErrorNote>
      {loading ? <div className="h-24 bg-surface-2" /> : null}
      {!loading && empty ? <EmptyState heading="Log a few days first" /> : null}
      {!loading && summary && !empty ? (
        <>
          <GlassPanel
            title="This stretch"
            rows={[
              { label: "Completion", value: formatRate(summary.completion_rate) },
              { label: "Current streak", value: `${summary.current_streak ?? 0} days` },
              { label: "Best streak", value: `${summary.best_streak ?? 0} days` },
            ]}
          />
          <SectionLabel>Streaks</SectionLabel>
          <div className="grid grid-cols-2 border-l border-t border-border lg:grid-cols-4">
            {[
              ["Completion", formatRate(summary.completion_rate), false],
              ["Current streak", summary.current_streak ?? 0, true],
              ["Best streak", summary.best_streak ?? 0, true],
              ["Mood avg", summary.mood_avg == null ? "—" : summary.mood_avg.toFixed(1), false],
            ].map(([label, value, highlight]) => (
              <div key={String(label)} className="border-b border-r border-border bg-surface p-4">
                <p className={`text-[32px] font-normal leading-none tracking-[-0.02em] ${highlight ? "text-accent" : "text-text"}`}>{value}</p>
                <p className="mt-2 text-[12px] text-text-muted">{label}</p>
              </div>
            ))}
          </div>
          <section className="mt-8">
            <SectionLabel>Daily completion</SectionLabel>
            <div className="flex h-36 items-end gap-1">
              {daysRows.map((day, index) => {
                const height = day.due > 0 ? Math.max((day.done / day.due) * 100, day.done > 0 ? 8 : 0) : 0;
                return (
                  <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                    <div className="bg-surface-2" style={{ height: "100%" }}>
                      <div className="w-full bg-primary" style={{ height: `${height}%`, marginTop: `${100 - height}%` }} />
                    </div>
                    <span className="mt-1 h-4 truncate font-mono text-[12px] text-text-muted">
                      {index % 2 === 0 ? formatShortDate(day.date) : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
          <section className="mt-8">
            <SectionLabel>Habits</SectionLabel>
            <div className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {summary.habits.map((habit) => (
                <a key={habit.id} href={`/habits/${habit.id}`} className="flex min-h-[140px] flex-col gap-3 border-b border-r border-border bg-surface p-4">
                  <HabitMark name={habit.icon} color={habit.color} />
                  <span>
                    <span className="block truncate text-[14px] text-text">{habit.name}</span>
                    <span className="mt-1 block text-[12px] text-text-muted">{formatRate(habit.rate)}</span>
                  </span>
                  <span className="mt-auto text-[12px] text-accent">{habit.streak ?? 0} day streak</span>
                </a>
              ))}
            </div>
          </section>
          {moodPoints.length ? (
            <section className="mt-8">
              <SectionLabel>Mood and energy</SectionLabel>
              <svg viewBox={`0 0 ${Math.max(daysRows.length - 1, 1) * 16} 80`} className="h-24 w-full">
                <polyline
                  fill="none"
                  stroke="#1a1a1a"
                  strokeWidth="1.5"
                  points={daysRows.map((day, index) => `${index * 16},${80 - ((day.mood || 0) / 5) * 70}`).join(" ")}
                />
                <polyline
                  fill="none"
                  stroke="#6b6a65"
                  strokeWidth="1.5"
                  points={daysRows.map((day, index) => `${index * 16},${80 - ((day.energy || 0) / 5) * 70}`).join(" ")}
                />
              </svg>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
