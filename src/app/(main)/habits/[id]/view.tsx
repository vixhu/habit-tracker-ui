"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import HabitMark from "@/components/HabitMark";
import Modal from "@/components/Modal";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorNote from "@/components/ui/ErrorNote";
import PageHeader from "@/components/ui/PageHeader";
import { api } from "@/lib/api";
import { addDays, todayISO } from "@/lib/dates";
import { formatRate } from "@/lib/habits";
import { getPreferences } from "@/lib/preferences";
import type { Completion, HabitAnalytics } from "@/lib/types";

const COLORS: Record<string, string> = {
  none: "#f0f0f0",
  skipped: "#d4d4d4",
  partial: "#ffc2a8",
  done: "#ff5e1f",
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
    if (!habitId) return;
    const end = todayISO();
    const start = addDays(end, -89);
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [stats, rows] = await Promise.all([
          api<HabitAnalytics>(`/analytics/habits/${habitId}`),
          api<Completion[]>(`/habits/${habitId}/completions?from=${start}&to=${end}`),
        ]);
        if (!cancelled) {
          setAnalytics(stats);
          setCompletions(rows);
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
  const journals = completions.filter((row) => row.journal_entry);

  async function archive() {
    if (!habitId) return;
    await api(`/habits/${habitId}`, { method: "PUT", body: JSON.stringify({ is_archived: true }) });
    router.push("/habits");
  }

  async function remove() {
    if (!habitId) return;
    await api(`/habits/${habitId}`, { method: "DELETE" });
    router.push("/habits");
  }

  if (loading) return <div className="h-11 bg-surface-2" />;

  return (
    <div>
      <PageHeader
        title={habit?.name || "Habit"}
        aside={
          <div className="flex items-center gap-3">
            <HabitMark name={habit?.icon} color={habit?.color} />
            {habitId ? <Button variant="ghost" href={`/habits/${habitId}/edit`}>Edit</Button> : null}
          </div>
        }
      />
      <ErrorNote>{error}</ErrorNote>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Current streak", analytics?.current_streak ?? 0],
          ["Best streak", analytics?.best_streak ?? 0],
          ["30-day rate", formatRate(analytics?.rate_30)],
          ["Completions", completions.filter((row) => row.status === "done").length],
        ].map(([label, value]) => (
          <Card key={String(label)} className="p-4">
            <p className="font-mono text-[32px] leading-none tracking-[-0.8px]">{value ?? 0}</p>
            <p className="mt-2 text-[14px] text-text-muted">{label}</p>
          </Card>
        ))}
      </div>
      <section className="mt-8 overflow-x-auto">
        <h2 className="mb-3 text-[19px] tracking-[-0.48px]">Last 16 weeks</h2>
        <div className="flex min-w-max gap-[3px]">
          {weeks.map((week, index) => (
            <div key={index} className="grid gap-[3px]">
              {week.map((cell) => (
                <button
                  key={cell.date}
                  type="button"
                  aria-label={`${cell.date} ${cell.status}`}
                  onMouseEnter={() => setHover(`${cell.date} ${cell.status}`)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(`${cell.date} ${cell.status}`)}
                  className="h-[10px] w-[10px]"
                  style={{ background: COLORS[cell.status] || COLORS.none, borderRadius: 1 }}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2 min-h-4 font-mono text-[12px] text-text-muted">{hover}</p>
      </section>
      {habit?.quantity_target ? (
        <section className="mt-8">
          <h2 className="mb-3 text-[19px] tracking-[-0.48px]">30 days</h2>
          <svg viewBox={`0 0 ${Math.max(quantity.length, 1) * 8} 80`} className="h-24 w-full" role="img" aria-label="Quantity">
            {quantity.map((point, index) => {
              const height = (point.value / maxQuantity) * 72;
              return <rect key={point.date} x={index * 8} y={76 - height} width={5} height={height} fill="#ff5e1f" />;
            })}
          </svg>
        </section>
      ) : null}
      <section className="mt-8">
        <h2 className="mb-3 text-[19px] tracking-[-0.48px]">Journal</h2>
        {journals.length === 0 ? <p className="text-[14px] text-text-muted">No notes yet.</p> : null}
        {journals.map((row) => (
          <div key={row.id} className="border-b border-border py-3">
            <p className="font-mono text-[12px] text-text-muted">{row.completion_date}</p>
            <p className="mt-1 text-[14px]">{row.journal_entry}</p>
          </div>
        ))}
      </section>
      <section className="mt-10 border border-border p-4">
        <h2 className="text-[19px] tracking-[-0.48px]">Danger zone</h2>
        <div className="mt-3 flex gap-2">
          <Button variant="ghost" onClick={() => setConfirming("archive")}>Archive</Button>
          <Button variant="danger" onClick={() => setConfirming("delete")}>Delete</Button>
        </div>
      </section>
      {confirming ? (
        <Modal title={confirming === "delete" ? "Delete habit" : "Archive habit"} onClose={() => setConfirming(null)}>
          <p className="text-[14px]">{confirming === "delete" ? "Delete this habit?" : "Archive this habit?"}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirming(null)}>Cancel</Button>
            <Button
              variant={confirming === "delete" ? "danger" : "primary"}
              onClick={() => void (confirming === "delete" ? remove() : archive())}
            >
              {confirming === "delete" ? "Delete" : "Archive"}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
