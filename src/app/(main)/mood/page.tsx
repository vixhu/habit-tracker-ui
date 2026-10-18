"use client";

import { useEffect, useMemo, useState } from "react";
import MoodControls from "@/components/MoodControls";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import GlassPanel from "@/components/ui/GlassPanel";
import PageHeader from "@/components/ui/PageHeader";
import { api, asList } from "@/lib/api";
import { addDays, monthGrid, todayISO } from "@/lib/dates";
import { getPreferences } from "@/lib/preferences";
import type { MoodLog } from "@/lib/types";

const MOOD_COLORS = ["", "#e6e1d4", "#d3cfc3", "#a39e92", "#6b6a65", "#1a1a1a"];

export default function MoodPage() {
  const today = todayISO();
  const [cursor, setCursor] = useState(today.slice(0, 7) + "-01");
  const [logs, setLogs] = useState<MoodLog[]>([]);
  const [selected, setSelected] = useState(today);
  const [mood, setMood] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const weekStart = getPreferences().weekStart;

  async function load() {
    const from = addDays(today, -120);
    try {
      const payload = await api<MoodLog[] | { data: MoodLog[] }>(`/mood/?from=${from}&to=${today}`);
      const rows = asList(payload);
      setLogs(rows);
      const current = rows.find((row) => row.log_date.slice(0, 10) === today);
      if (current) {
        setMood(current.mood);
        setEnergy(current.energy);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load mood");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const from = addDays(today, -120);
      try {
        const payload = await api<MoodLog[] | { data: MoodLog[] }>(`/mood/?from=${from}&to=${today}`);
        if (cancelled) return;
        const rows = asList(payload);
        setLogs(rows);
        const current = rows.find((row) => row.log_date.slice(0, 10) === today);
        if (current) {
          setMood(current.mood);
          setEnergy(current.energy);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load mood");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [today]);

  const byDate = useMemo(() => {
    const map = new Map<string, MoodLog>();
    for (const log of logs) map.set(log.log_date.slice(0, 10), log);
    return map;
  }, [logs]);

  const cells = monthGrid(cursor, weekStart);
  const recent = logs.filter((log) => log.log_date.slice(0, 10) >= addDays(today, -29));
  const moodAvg = recent.length ? recent.reduce((sum, log) => sum + log.mood, 0) / recent.length : null;
  const energyAvg = recent.length ? recent.reduce((sum, log) => sum + log.energy, 0) / recent.length : null;

  function choose(iso: string) {
    if (iso > today) return;
    setSelected(iso);
    const existing = byDate.get(iso);
    setMood(existing?.mood ?? null);
    setEnergy(existing?.energy ?? null);
  }

  async function save() {
    if (mood == null || energy == null) {
      setError("Choose both mood and energy");
      return;
    }
    setError(null);
    try {
      await api("/mood/", {
        method: "POST",
        body: JSON.stringify({ log_date: selected, mood, energy }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save mood");
    }
  }

  return (
    <div>
      <PageHeader title="Mood." description="A small mark for how the day felt." />
      <GlassPanel
        title="Last 30 days"
        rows={[
          { label: "Mood avg", value: moodAvg == null ? "—" : moodAvg.toFixed(1) },
          { label: "Energy avg", value: energyAvg == null ? "—" : energyAvg.toFixed(1) },
          { label: "Logged", value: String(recent.length) },
        ]}
      />
      <ErrorNote>{error}</ErrorNote>
      {loading ? <div className="h-24 bg-surface-2" /> : null}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <MoodControls mood={mood} energy={energy} onMood={setMood} onEnergy={setEnergy} />
          <div className="mt-4">
            <Button onClick={() => void save()}>Save {selected === today ? "today" : selected}</Button>
          </div>
          <div className="mt-8 flex items-center justify-between">
            <button type="button" className="min-h-11 px-3" onClick={() => setCursor(addDays(cursor, -32).slice(0, 7) + "-01")}>
              Prev
            </button>
            <p className="font-mono text-[12px]">{cursor.slice(0, 7)}</p>
            <button type="button" className="min-h-11 px-3" onClick={() => setCursor(addDays(cursor, 32).slice(0, 7) + "-01")}>
              Next
            </button>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const log = byDate.get(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => choose(cell.iso)}
                  className={`min-h-11 rounded-[2px] border px-1 py-1 text-left ${cell.iso === selected ? "border-primary bg-bg" : "border-border"} ${cell.inMonth ? "" : "opacity-40"}`}
                >
                  <span className="block font-mono text-[12px]">{Number(cell.iso.slice(8))}</span>
                  <span className="mt-2 block h-[2px] w-full" style={{ background: log ? MOOD_COLORS[log.mood] : "#d3cfc3" }} />
                </button>
              );
            })}
          </div>
        </div>
        <aside className="rounded-[2px] border border-border bg-surface p-5">
          <p className="text-[14px] text-text-muted">30-day mood</p>
          <p className="mt-2 font-mono text-[32px] leading-none">{moodAvg == null ? "—" : moodAvg.toFixed(1)}</p>
          <p className="mt-4 text-[14px] text-text-muted">30-day energy</p>
          <p className="mt-2 font-mono text-[32px] leading-none">{energyAvg == null ? "—" : energyAvg.toFixed(1)}</p>
        </aside>
      </div>
    </div>
  );
}
