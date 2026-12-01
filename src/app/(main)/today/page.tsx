"use client";

import { useCallback, useEffect, useState } from "react";
import HabitForm from "@/components/HabitForm";
import HabitRow from "@/components/HabitRow";
import FormDrawer from "@/components/FormDrawer";
import DashboardShell, { type DashPanel } from "@/components/dashboard/DashboardShell";
import TodayWindow from "@/components/dashboard/TodayWindow";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorNote from "@/components/ui/ErrorNote";
import PageHeader from "@/components/ui/PageHeader";
import SectionLabel from "@/components/ui/SectionLabel";
import type { WeekCell } from "@/components/ui/WeekGrid";
import * as completions from "@/lib/api-client/completions";
import * as dashboard from "@/lib/api-client/dashboard";
import * as habitsApi from "@/lib/api-client/habits";
import * as schedules from "@/lib/api-client/schedules";
import * as tracking from "@/lib/api-client/tracking";
import { getDisplayName, getStoredEmail } from "@/lib/auth";
import { addDays, todayISO, weekdayIndex } from "@/lib/dates";
import { TEMPLATES } from "@/lib/habits";
import {
  buildScheduleEntries,
  defaultScheduleDays,
  templateToCreate,
} from "@/lib/view-models/habit";
import { todayFromDashboard } from "@/lib/view-models/today";
import type { AtRiskItem, TodayHabit, TodayResponse } from "@/lib/types";
import HabitsPage from "../habits/page";
import InsightsPage from "../insights/page";
import SettingsPage from "../settings/page";

const pendingIds = new Set<number>();

function mondayOf(iso: string) {
  const index = weekdayIndex(iso);
  const offset = index === 0 ? -6 : 1 - index;
  return addDays(iso, offset);
}

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function TodayPage() {
  const date = todayISO();
  const [data, setData] = useState<TodayResponse | null>(null);
  const [habitCount, setHabitCount] = useState<number | null>(null);
  const [highlights, setHighlights] = useState<{ best: number; weeklyRate: number } | null>(null);
  const [atRisk, setAtRisk] = useState<AtRiskItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [who, setWho] = useState("there");
  const [weekRows, setWeekRows] = useState<{ id: number; name: string; cells: WeekCell[] }[]>([]);
  const [completionRate, setCompletionRate] = useState(0);
  const [streakById, setStreakById] = useState<Map<number, number>>(new Map());
  const [shownPercent, setShownPercent] = useState(0);
  const [panel, setPanel] = useState<DashPanel>("today");
  const [editId, setEditId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  function applyHash() {
    const raw = window.location.hash.replace("#", "");
    if (raw === "habits" || raw === "stats" || raw === "settings") {
      setPanel(raw);
      setEditId(null);
      setCreating(false);
      return;
    }
    if (raw === "new") {
      setPanel("habits");
      setEditId(null);
      setCreating(true);
      return;
    }
    if (raw.startsWith("edit-")) {
      const id = Number(raw.slice(5));
      setPanel("habits");
      setCreating(false);
      setEditId(Number.isFinite(id) && id > 0 ? id : null);
      return;
    }
    setPanel("today");
    setEditId(null);
    setCreating(false);
  }

  function go(next: DashPanel | "new") {
    const hash = next === "today" ? "/today" : `/today#${next}`;
    window.history.pushState(null, "", hash);
    applyHash();
  }

  const load = useCallback(async () => {
    setError(null);
    try {
      const [rawToday, allHabits, riskPayload] = await Promise.all([
        dashboard.getTodayDashboard(date),
        habitsApi.listAllHabits().catch(() => []),
        dashboard.getAtRisk(date).catch(() => ({ date, items: [] })),
      ]);
      const habitMap = new Map(allHabits.map((h) => [h.id, h]));
      const today = todayFromDashboard(rawToday, habitMap);
      setData(today);
      setCompletionRate(rawToday.summary.completion_rate_today);
      setStreakById(new Map(rawToday.habits.map((h) => [h.habit_id, h.current_streak])));
      setHighlights({
        best: rawToday.highlights.best_current_streak,
        weeklyRate: rawToday.highlights.weekly_success_rate,
      });
      setAtRisk(
        riskPayload.items.map((item) => ({
          habit_id: item.habit_id,
          title: item.title,
          reason: item.reason,
        })),
      );
      setHabitCount(allHabits.filter((h) => !h.is_archived).length);
      const savedName = getDisplayName();
      const emailName = getStoredEmail()?.split("@")[0];
      if (savedName) setWho(savedName);
      else if (emailName) setWho(emailName);

      const start = mondayOf(date);
      const isos = Array.from({ length: 7 }, (_, index) => addDays(start, index));
      const rangeCompletions = await completions.listCompletionsByDateRange(start, isos[6]).catch(() => []);
      const doneKeys = new Set(rangeCompletions.map((row) => `${row.habit_id}:${row.completion_date}`));
      const listed = today.slots.flatMap((slot) => slot.habits);
      setWeekRows(
        listed.map((habit) => ({
          id: habit.id,
          name: habit.name,
          cells: isos.map((iso) => {
            if (iso > date) return "upcoming" as WeekCell;
            if (iso === date) {
              const status = habit.today_completion?.status;
              if (status === "done" || status === "partial") return "done";
              if (status === "skipped") return "missed";
              return "open";
            }
            return doneKeys.has(`${habit.id}:${iso}`) ? "done" : "missed";
          }),
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load today");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    if (panel === "today" || panel === "stats") void load();
  }, [panel, load]);

  useEffect(() => {
    applyHash();
    const onChange = () => applyHash();
    window.addEventListener("hashchange", onChange);
    window.addEventListener("popstate", onChange);
    const pushState = history.pushState.bind(history);
    const replaceState = history.replaceState.bind(history);
    history.pushState = (data, unused, url) => {
      pushState(data, unused, url);
      onChange();
    };
    history.replaceState = (data, unused, url) => {
      replaceState(data, unused, url);
      onChange();
    };
    return () => {
      history.pushState = pushState;
      history.replaceState = replaceState;
      window.removeEventListener("hashchange", onChange);
      window.removeEventListener("popstate", onChange);
    };
  }, []);

  async function complete(habit: TodayHabit, value: number) {
    await completions.completeHabit({
      habit_id: habit.id,
      completed_at: new Date().toISOString(),
      value: Math.max(1, Math.floor(value)),
      source: "web",
    });
  }

  async function writeCompletion(habit: TodayHabit, action: "done" | "skip" | "undo" | "quantity", quantity = 1) {
    if (pendingIds.has(habit.id) || !data) return;
    pendingIds.add(habit.id);
    const previous = data;
    setRowErrors((current) => ({ ...current, [habit.id]: "" }));
    try {
      if (action === "undo") {
        const completion = habit.today_completion;
        if (completion?.status === "skipped") {
          await tracking.undoSkip(habit.id);
        } else if (completion?.id) {
          await completions.undoCompletion(completion.id);
        }
      } else if (action === "skip") {
        await tracking.skipHabit(habit.id);
      } else {
        await complete(habit, action === "quantity" ? quantity : 1);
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
      const payload = templateToCreate(key);
      const created = await habitsApi.createHabitAndResolve(payload);
      const days = defaultScheduleDays(payload.frequency_type, []);
      await schedules.replaceHabitSchedules(created.id, buildScheduleEntries(days));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add that habit");
    }
  }

  const totals = data?.totals;
  const due = totals?.due ?? 0;
  const percent = Math.round(completionRate * 100);
  const listed = data?.slots.flatMap((slot) => slot.habits) ?? [];
  const nextHabit = listed.find((habit) => {
    const status = habit.today_completion?.status;
    return status !== "done" && status !== "skipped";
  });
  const hello = greeting(new Date().getHours());

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShownPercent(percent));
    return () => cancelAnimationFrame(frame);
  }, [percent]);

  const showAside = panel === "today" || panel === "stats";

  return (
    <DashboardShell
      panel={panel}
      name={who}
      onNavigate={go}
      aside={
        showAside ? (
          <TodayWindow
            percent={shownPercent}
            nextName={nextHabit?.name ?? null}
            rows={weekRows}
            best={highlights?.best ?? 0}
            weeklyRate={highlights?.weeklyRate ?? 0}
            atRisk={atRisk}
          />
        ) : null
      }
    >
      {panel === "habits" ? <HabitsPage /> : null}
      {panel === "stats" ? <InsightsPage /> : null}
      {panel === "settings" ? <SettingsPage /> : null}
      {creating ? (
        <FormDrawer title="Add habit" backHref="/today#habits">
          <HabitForm />
        </FormDrawer>
      ) : null}
      {editId ? (
        <FormDrawer title="Edit habit" backHref="/today#habits">
          <HabitForm habitId={editId} />
        </FormDrawer>
      ) : null}
      {panel === "today" ? (
      <div>
        <PageHeader badge="Today" title={`${hello}, ${who}.`} description={`${totals?.done ?? 0} of ${due}`} />
        <ErrorNote>{error}</ErrorNote>
        {!loading && atRisk.length > 0 ? (
          <div className="rounded-[14px] border-2 border-[#1c1917] bg-[#fff7c2] px-4 py-3.5 shadow-[3px_3px_0_#1c1917]">
            <p className="font-mono text-[11px] lowercase text-stone-600">at risk</p>
            <ul className="mt-2 space-y-1">
              {atRisk.slice(0, 4).map((item) => (
                <li key={item.habit_id} className="text-[14px] text-text">
                  {item.title}
                  <span className="text-text-muted"> · {item.reason.replaceAll("_", " ")}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {loading ? (
          <div className="mt-6 grid gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-16 rounded-[14px] border-2 border-[#1c1917] bg-white shadow-[3px_3px_0_#1c1917]" />
            ))}
          </div>
        ) : null}
        {!loading && habitCount === 0 ? (
          <div className="mt-6">
            <EmptyState
              heading="No habits yet"
              body="A short list is enough to begin."
              action={<Button href="/today#new">Add your first habit</Button>}
            />
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                ["water", "Drink water", "8 glasses, daily"],
                ["read", "Read", "20 pages, evening"],
                ["walk", "Walk", "Once, morning"],
              ].map(([key, title, detail]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => void createTemplate(key as keyof typeof TEMPLATES)}
                  className="min-h-[120px] rounded-[14px] border-2 border-[#1c1917] bg-white px-4 py-4 text-left shadow-[3px_3px_0_#1c1917] hover:-translate-x-px hover:-translate-y-px hover:shadow-[4px_4px_0_#1c1917]"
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
            <EmptyState heading="Nothing due today" action={<Button href="/today#new">Add a habit</Button>} />
          </div>
        ) : null}
        {!loading && listed.length > 0 ? (
          <section className="mt-2">
            <SectionLabel>Today</SectionLabel>
            <div className="grid gap-3">
              {listed.map((habit, index) => (
                <div key={habit.id}>
                  <HabitRow
                    habit={habit}
                    index={index}
                    streak={streakById.get(habit.id) ?? null}
                    error={rowErrors[habit.id]}
                    onToggle={() => {
                      if (habit.today_completion) {
                        void writeCompletion(habit, "undo");
                        return;
                      }
                      void writeCompletion(habit, "done");
                    }}
                    onQuantity={(value) => {
                      if (value <= 0) {
                        void writeCompletion(habit, "undo");
                        return;
                      }
                      void writeCompletion(habit, "quantity", value);
                    }}
                    onSkip={() => void writeCompletion(habit, "skip")}
                    onUndo={() => void writeCompletion(habit, "undo")}
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
      ) : null}
    </DashboardShell>
  );
}
