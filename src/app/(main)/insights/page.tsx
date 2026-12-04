"use client";

import { useEffect, useState } from "react";
import HabitMark from "@/components/HabitMark";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import * as dashboard from "@/lib/api-client/dashboard";
import { formatShortDate } from "@/lib/dates";
import { formatRate } from "@/lib/habits";
import type { InsightsSnapshot } from "@/lib/types";

export default function InsightsPage() {
  const [summary, setSummary] = useState<InsightsSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [weekly, streaks, activity] = await Promise.all([
          dashboard.getWeeklyDashboard(),
          dashboard.getDailyHabitStreaks(),
          dashboard.getRecentActivity(10),
        ]);
        if (cancelled) return;
        const bestStreak = Math.max(...streaks.items.map((item) => item.current_streak), 0);
        const currentStreak = streaks.items.reduce((max, item) => Math.max(max, item.current_streak), 0);
        setSummary({
          completion_rate: weekly.aggregate.rate,
          current_streak: currentStreak,
          best_streak: bestStreak,
          by_day: weekly.days.map((day) => ({
            date: day.date,
            due: day.scheduled,
            done: day.successful,
            rate: day.rate,
          })),
          habits: weekly.by_habit.map((habit) => ({
            id: habit.habit_id,
            name: habit.title,
            rate: habit.rate,
            streak: streaks.items.find((s) => s.habit_id === habit.habit_id)?.current_streak ?? 0,
          })),
          recent: activity.items.map((item) => ({
            type: item.activity_type,
            title: item.habit_title,
            date: item.activity_date,
            at: item.occurred_at,
          })),
        });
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
  }, []);

  const daysRows = summary?.by_day ?? [];
  const empty = !loading && daysRows.every((day) => day.done === 0 && day.due === 0);

  return (
    <div>
      <PageHeader badge="Analytics" title="Stats." description="How the recent week actually went." />
      <ErrorNote>{error}</ErrorNote>
      {loading ? <div className="h-24 bg-surface-2" /> : null}
      {!loading && empty ? <EmptyState heading="Log a few days first" /> : null}
      {!loading && summary && !empty ? (
        <>
          <GlassPanel
            title="This week"
            rows={[
              { label: "Completion", value: formatRate(summary.completion_rate) },
              { label: "Current streak", value: `${summary.current_streak} days` },
              { label: "Best streak", value: `${summary.best_streak} days` },
            ]}
          />
          <SectionLabel>Daily completion</SectionLabel>
          <div className="flex h-36 items-end gap-1">
            {daysRows.map((day, index) => {
              const height = day.due > 0 ? Math.max((day.done / day.due) * 100, day.done > 0 ? 8 : 0) : day.rate * 100;
              return (
                <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div className="rounded-t-md border-2 border-b-0 border-[#1c1917] bg-white" style={{ height: "100%" }}>
                    <div className="w-full rounded-t-[4px] bg-[#fde047]" style={{ height: `${height}%`, marginTop: `${100 - height}%` }} />
                  </div>
                  <span className="mt-1 h-4 truncate font-mono text-[12px] text-text-muted">
                    {index % 2 === 0 ? formatShortDate(day.date) : ""}
                  </span>
                </div>
              );
            })}
          </div>
          <section className="mt-8">
            <SectionLabel>Habits</SectionLabel>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.habits.map((habit) => (
                <a key={habit.id} href={`/today#edit-${habit.id}`} className="flex min-h-[140px] flex-col gap-3 rounded-[14px] border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917]">
                  <HabitMark name={null} color={null} />
                  <span>
                    <span className="block truncate text-[14px] text-text">{habit.name}</span>
                    <span className="mt-1 block text-[12px] text-text-muted">{formatRate(habit.rate)}</span>
                  </span>
                  <span className="mt-auto font-mono text-[12px] text-stone-600">{habit.streak} day streak</span>
                </a>
              ))}
            </div>
          </section>
          {summary.recent.length > 0 ? (
            <section className="mt-8">
              <SectionLabel>Recent activity</SectionLabel>
              <ul className="grid gap-2">
                {summary.recent.map((item, index) => (
                  <li key={`${item.at}-${index}`} className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-3 text-[14px] shadow-[2px_2px_0_#1c1917]">
                    <span className="text-text">{item.title}</span>
                    <span className="text-text-muted"> · {item.type} · {formatShortDate(item.date)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
