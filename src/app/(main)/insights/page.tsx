"use client";

import { useEffect, useState } from "react";
import HabitMark from "@/components/HabitMark";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import PageHeader from "@/components/ui/PageHeader";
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
        title="Insights"
        aside={
          <div className="flex gap-2">
            {RANGES.map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setDays(range)}
                className={`min-h-11 rounded-full border px-4 font-medium text-[14px] ${days === range ? "border-primary bg-primary text-white" : "border-[#f0f0f0] text-text"}`}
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
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              ["Completion", formatRate(summary.completion_rate)],
              ["Current streak", summary.current_streak ?? 0],
              ["Best streak", summary.best_streak ?? 0],
              ["Mood avg", summary.mood_avg == null ? "—" : summary.mood_avg.toFixed(1)],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border border-[#e5e3df] bg-white p-4">
                <p className="font-mono text-[32px] leading-none tracking-[-0.8px]">{value}</p>
                <p className="mt-2 text-[14px] text-text-muted">{label}</p>
              </div>
            ))}
          </div>
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">Daily completion</h2>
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
          <section className="mt-8 overflow-x-auto">
            <h2 className="mb-3 text-lg font-semibold">Habits</h2>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border text-[14px] text-text-muted">
                  <th className="py-2 font-normal">Name</th>
                  <th className="py-2 font-normal">Rate</th>
                  <th className="py-2 font-normal">Streak</th>
                </tr>
              </thead>
              <tbody>
                {summary.habits.map((habit) => (
                  <tr key={habit.id} className="border-b border-border">
                    <td className="py-2">
                      <a href={`/habits/${habit.id}`} className="flex min-h-11 items-center gap-2">
                        <HabitMark name={habit.icon} color={habit.color} size={20} />
                        <span className="h-2 w-2" style={{ background: habit.color || "#ff5e1f" }} />
                        {habit.name}
                      </a>
                    </td>
                    <td className="font-mono text-[12px]">{formatRate(habit.rate)}</td>
                    <td className="font-mono text-[12px]">{habit.streak ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          {moodPoints.length ? (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-semibold">Mood and energy</h2>
              <svg viewBox={`0 0 ${Math.max(daysRows.length - 1, 1) * 16} 80`} className="h-24 w-full">
                <polyline
                  fill="none"
                  stroke="#262626"
                  strokeWidth="2"
                  points={daysRows.map((day, index) => `${index * 16},${80 - ((day.mood || 0) / 5) * 70}`).join(" ")}
                />
                <polyline
                  fill="none"
                  stroke="#ff5e1f"
                  strokeOpacity="0.4"
                  strokeWidth="2"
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
