"use client";

import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { rememberPlanInterest } from "@/lib/plan-interest";
import { paintPricing, pricingCardsHtml } from "../heytick/pricing-cards";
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

const NOTES: Record<string, { title: string; line: string }> = {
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

const yearlyToggleClass =
  "flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors sm:text-sm";
const idleToggleClass =
  "rounded-xl px-4 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:text-stone-900 sm:text-sm";

export function ProView({ onNote }: { onNote: (message: string) => void }) {
  const plansRef = useRef<HTMLDivElement>(null);
  const [yearlyPlan, setYearlyPlan] = useState(true);

  useLayoutEffect(() => {
    const root = plansRef.current;
    if (!root) return;
    paintPricing(root, yearlyPlan);
  });

  function onPlanClick(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href") || "";
    if (!link || !(href === "/register" || href.startsWith("/register?"))) return;
    event.preventDefault();
    const plan = link.dataset.plan;
    if (plan === "pro" || plan === "squad") rememberPlanInterest(plan);
    onNote(
      plan === "squad"
        ? "squad is a waitlist. shared boards aren't ready yet, so this isn't a charge."
        : plan === "free"
          ? "you're already on the free plan."
          : yearlyPlan
            ? "pro is $48 a year, or $5 a month. cancel anytime."
            : "pro is $5 a month. cancel anytime.",
    );
  }

  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar sm:px-4 sm:pt-3 sm:pb-4">
      <style>{`
        .heytick-app .rail.os-window { overflow: visible; }
        .heytick-app .pricing-cards .reveal-item { opacity: 1; transform: none; }
        .heytick-app .current-plan { display: inline-flex; }
        .heytick-app .starter-plan { display: none; }
      `}</style>
      <div ref={plansRef} className="pro-pricing">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-[38px] font-semibold leading-[1.1] tracking-tight text-[#1c1917] sm:text-[48px]">
              Stop tracking. Start winning.
            </h1>
            <p className="mt-2 max-w-md text-[15px] text-[#44403c]">free is enough to start. pro is for when it sticks.</p>
          </div>
          <div className="inline-flex items-center rounded-2xl border-2 border-stone-900 bg-white p-1 shadow-[3px_3px_0px_#1c1917]">
            <button type="button" className={yearlyPlan ? yearlyToggleClass : idleToggleClass} onClick={() => setYearlyPlan(true)}>
              <span>yearly</span>
              <span className="rounded bg-emerald-400 px-1.5 py-0.5 font-mono-retro text-[10px] font-bold text-stone-900">-20%</span>
            </button>
            <button type="button" className={yearlyPlan ? idleToggleClass : yearlyToggleClass} onClick={() => setYearlyPlan(false)}>
              monthly
            </button>
          </div>
        </div>
        <div
          id="pricing"
          className="pricing-cards mx-auto w-full max-w-5xl"
          onClick={onPlanClick}
          dangerouslySetInnerHTML={{ __html: pricingCardsHtml }}
        />
      </div>
    </Window>
  );
}
