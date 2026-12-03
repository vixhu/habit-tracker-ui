"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { bindPricingToggle, pricingCardsHtml, pricingToggleHtml } from "../heytick/pricing-cards";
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

export function PlusView({ onNote }: { onNote: (message: string) => void }) {
  const plansRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = plansRef.current;
    if (!root) return;
    return bindPricingToggle(root);
  }, []);

  function onPlanClick(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest("a");
    if (!link || link.getAttribute("href") !== "/register") return;
    event.preventDefault();
    const plan = link.dataset.plan;
    onNote(
      plan === "free"
        ? "You're already on the Free plan."
        : "Billing isn't open yet. You're on the Free plan.",
    );
  }

  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar sm:p-6">
      <style>{`
        .heytick-app .rail.os-window { overflow: visible; }
        .heytick-app .pricing-cards .reveal-item { opacity: 1; transform: none; }
      `}</style>
      <div>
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
        <div
          ref={plansRef}
          className="pricing-cards mt-6"
          onClick={onPlanClick}
          dangerouslySetInnerHTML={{ __html: `<div class="text-center">${pricingToggleHtml}</div>${pricingCardsHtml}` }}
        />
      </div>
    </Window>
  );
}
