"use client";

import type { ReactNode } from "react";
import type { DashData } from "./store";
import { isChecked, isScheduled } from "./store";
import { Window } from "./ui";

const shell = "rail -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1";

function RailWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">{title}</h1>
      {children}
    </Window>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] px-3 py-2.5">
      <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">{label}</p>
      <p className="mt-1 text-[24px] font-bold leading-none tracking-tight text-[#1c1917]">{value}</p>
    </div>
  );
}

export function OverviewView({ data, today, streak }: { data: DashData; today: string; streak: number }) {
  const due = data.habits.filter((habit) => isScheduled(habit, today));
  const done = due.filter((habit) => isChecked(data, today, habit.id)).length;
  const open = data.tasks.filter((task) => !task.done).length;
  return (
    <RailWindow title="Overview">
      <p className="mt-3 max-w-md text-[15px] text-[#57534e]">Today, in one glance.</p>
      <div className="mt-6 grid max-w-xl grid-cols-3 gap-2.5">
        <Stat label="Streak" value={`${streak}d`} />
        <Stat label="Habits" value={due.length ? `${done}/${due.length}` : "0"} />
        <Stat label="Open tasks" value={String(open)} />
      </div>
    </RailWindow>
  );
}

export function FocusView({
  focus,
  minutes,
  breakMinutes,
  running,
  onToggle,
  onReset,
}: {
  focus: string;
  minutes: number;
  breakMinutes: number;
  running: boolean;
  onToggle: () => void;
  onReset: () => void;
}) {
  return (
    <RailWindow title="Focus">
      <p className="mt-3 max-w-md text-[15px] text-[#57534e]">{`A ${minutes} minute block, then a ${breakMinutes} minute break. The same timer as Today.`}</p>
      <div className="mt-6 flex max-w-md items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] bg-[#fffbeb] px-4 py-4 shadow-[4px_4px_0_#1c1917]">
        <p className="font-mono text-[40px] font-bold leading-none tabular-nums text-[#1c1917]">{focus}</p>
        <div className="flex gap-1.5">
          <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[12px] font-bold" onClick={onToggle}>
            {running ? "Pause" : "Start"}
          </button>
          <button type="button" className="btn-retro rounded-xl bg-white px-2.5 py-1.5 text-[12px] font-bold" onClick={onReset}>
            Reset
          </button>
        </div>
      </div>
    </RailWindow>
  );
}

export function ReviewView({ week }: { week: number }) {
  return (
    <RailWindow title="Weekly review">
      <p className="mt-3 max-w-md text-[15px] text-[#57534e]">Checks logged since Monday.</p>
      <div className="mt-6 max-w-xs">
        <Stat label="This week" value={String(week)} />
      </div>
    </RailWindow>
  );
}

const NOTES: Record<string, { title: string; line: string }> = {
  goals: { title: "Goals", line: "The outcomes your habits are building will live here." },
  journal: { title: "Journal", line: "A note for the day will live here." },
  integrations: { title: "Integrations", line: "Connections to other apps will live here." },
};

export function NoteView({ id }: { id: keyof typeof NOTES }) {
  const page = NOTES[id];
  return (
    <RailWindow title={page.title}>
      <p className="mt-3 max-w-md text-[15px] text-[#57534e]">{page.line}</p>
    </RailWindow>
  );
}

const FREE_FEATURES = [
  "Up to 3 habits & daily check-ins",
  "Tasks, due dates & recurring schedules",
  "Focus timer & streak shields",
  "Local backup & CSV / JSON export",
];

const FREE_MISSING = [
  "Unlimited habits & check-ins",
  "Cloud sync across all your devices",
  "Unlimited routines & group challenges",
  "Weekly reports & year-in-review heatmaps",
  "Custom accent themes & priority support",
];

const PLUS_FEATURES = [
  "Everything in Free, minus the 3-habit cap",
  "Unlimited habits & check-ins",
  "Cloud sync across all your devices",
  "Unlimited routines & group challenges",
  "Weekly reports & year-in-review heatmaps",
  "Custom accent themes & priority support",
];

function YearPeek({ locked = false }: { locked?: boolean }) {
  const cells = Array.from({ length: 168 }, (_, index) => (index * 5 + (index % 7)) % 5);
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Your year in review</p>
        <span className="font-mono-retro text-[10px] text-[#78716c]">24 weeks</span>
      </div>
      <div className="relative mt-2 overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white p-2.5">
        <div className={`grid grid-flow-col grid-rows-7 gap-[3px] ${locked ? "opacity-35" : ""}`} aria-hidden="true">
          {cells.map((level, index) => (
            <span
              key={index}
              className={`aspect-square w-full rounded-[2px] border border-[#1c1917]/80 ${
                locked || level === 0 ? "bg-[#f5f5f4]" : level > 2 ? "bg-[#fde047]" : "bg-[#fef08a]"
              }`}
            />
          ))}
        </div>
        {locked ? (
          <div className="absolute inset-0 grid place-items-center bg-white/25 backdrop-blur-[1px]">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1c1917] bg-white px-3 py-1 text-[12px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Plus only
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function PlanCheck({ accent = false }: { accent?: boolean }) {
  return (
    <span
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 border-[#1c1917] ${
        accent ? "bg-[#fde047]" : "bg-[#f5f5f4]"
      }`}
      aria-hidden="true"
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}

function PlanCross() {
  return (
    <span
      className="grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 border-[#d6d3cd] bg-[#fafaf9] text-[#a8a29e]"
      aria-hidden="true"
    >
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </span>
  );
}

export function PlusView({ onNote }: { onNote: (message: string) => void }) {
  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar sm:p-6">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border-2 border-[#1c1917] bg-[#fde047] px-3 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
            Heytick Plus
          </span>
          <span className="text-[13px] font-medium text-[#78716c]">Simple pricing, no tricks.</span>
        </div>
        <h1 className="mt-3 font-heading text-[38px] font-semibold leading-[1.1] tracking-tight text-[#1c1917] sm:text-[48px]">
          Stop tracking. Start winning.
        </h1>
        <p className="mt-2 max-w-xl text-[15px] text-[#57534e]">
          Make more of every day. Start free, and upgrade whenever you want more room to grow.
        </p>

        <div className="mt-7 grid items-stretch gap-6 md:grid-cols-2">
          <section className="flex flex-col justify-between gap-6 rounded-2xl border-2 border-[#1c1917] bg-white p-6 pt-7 shadow-[4px_4px_0_#1c1917]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-[24px] font-bold tracking-tight text-[#1c1917]">Free</h2>
                <span className="rounded-full border-2 border-[#1c1917] bg-[#f5f5f4] px-3 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                  Current plan
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-heading text-[44px] font-bold leading-none tracking-tight text-[#1c1917]">$0</span>
                <span className="text-[14px] font-medium text-[#78716c]">/ forever</span>
              </div>
              <p className="mt-3 min-h-[2.75rem] text-[14px] leading-snug text-[#57534e]">
                Enough to get started: track up to 3 habits.
              </p>
              <YearPeek locked />
              <ul className="mt-5 grid gap-2.5 border-t-2 border-[#efece6] pt-4 text-[14px] text-[#1c1917]">
                {FREE_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <PlanCheck />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono-retro text-[11px] font-bold uppercase tracking-[0.08em] text-[#78716c]">
                Not included
              </p>
              <ul className="mt-2.5 grid gap-2 text-[13px] text-[#a8a29e]">
                {FREE_MISSING.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <PlanCross />
                    <span className="line-through">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              disabled
              className="w-full rounded-xl border-2 border-[#d6d3cd] bg-[#fafaf9] px-4 py-2.5 text-[14px] font-bold text-[#78716c]"
            >
              Current plan
            </button>
          </section>

          <section className="relative flex flex-col justify-between gap-6 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-6 pt-7 shadow-[4px_4px_0_#1c1917]">
            <span className="absolute -top-3.5 left-5 rounded-full border-2 border-[#1c1917] bg-[#fde047] px-3 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]">
              Recommended
            </span>
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading text-[24px] font-bold tracking-tight text-[#1c1917]">Heytick Plus</h2>
                <span className="rounded-full border-2 border-[#1c1917] bg-white px-3 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                  Monthly
                </span>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-heading text-[44px] font-bold leading-none tracking-tight text-[#1c1917]">$6</span>
                <span className="text-[14px] font-medium text-[#57534e]">/ month</span>
                <span className="ml-auto rounded-full bg-[#fef08a] px-2.5 py-0.5 text-[12px] font-semibold text-[#1c1917]">
                  ~20¢ a day
                </span>
              </div>
              <p className="mt-3 min-h-[2.75rem] text-[14px] font-medium leading-snug text-[#1c1917]">
                Deeper insights, cloud sync, and extra calm.
              </p>
              <YearPeek />
              <ul className="mt-5 grid gap-2.5 border-t-2 border-[#e7dfc2] pt-4 text-[14px] text-[#1c1917]">
                {PLUS_FEATURES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <PlanCheck accent />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <button
                type="button"
                className="btn-retro w-full rounded-xl bg-[#fde047] px-4 py-2.5 text-[14px] font-bold text-[#1c1917]"
                onClick={() => onNote("Heytick Plus billing isn't open yet. You're on the Free plan.")}
              >
                Upgrade to Plus
              </button>
              <p className="mt-2.5 text-center text-[12px] text-[#57534e]">Cancel anytime. No lock-in.</p>
            </div>
          </section>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#1c1917] bg-white px-5 py-3.5 text-[13px] text-[#57534e] shadow-[3px_3px_0_#1c1917]">
          <span>Billed monthly · Cancel anytime · Your local data always stays yours.</span>
          <span className="rounded-full border-2 border-[#1c1917] bg-[#f5f5f4] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
            No lock-in
          </span>
        </div>
      </div>
    </Window>
  );
}
