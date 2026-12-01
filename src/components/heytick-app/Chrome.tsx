"use client";

import type { ViewId } from "./store";

const NAV: [ViewId, string][] = [
  ["habits", "Habits"],
  ["tasks", "Tasks"],
  ["calendar", "Calendar"],
  ["routines", "Routines"],
  ["challenges", "Challenges"],
  ["stats", "Stats"],
  ["account", "Account"],
  ["settings", "Settings"],
];

export default function Chrome({
  view,
  streak,
  onView,
}: {
  view: ViewId;
  streak: number;
  onView: (view: ViewId) => void;
}) {
  return (
    <aside className="sticky top-3 z-30 ml-3 hidden h-[calc(100vh-1.5rem)] w-56 shrink-0 flex-col rounded-2xl border-2 border-[#1c1917] bg-white/95 p-3 shadow-[4px_4px_0_#1c1917] backdrop-blur-md md:flex">
      <button type="button" className="group flex items-center gap-2" onClick={() => onView("habits")}>
        <span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-[#1c1917] bg-[#fde047] shadow-[2px_2px_0_#1c1917] transition-transform group-hover:rotate-6">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <span className="text-[16px] font-extrabold tracking-tight">heytick</span>
      </button>
      <nav className="mt-6 grid gap-1.5 overflow-y-auto">
        {NAV.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onView(id)}
            className={`rounded-xl px-3 py-2 text-left text-[14px] font-bold ${view === id ? "border-2 border-[#1c1917] bg-[#fde047] shadow-[2px_2px_0_#1c1917]" : "text-[#6b6862]"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="mt-auto pt-3">
        <span className="w-fit rounded-xl border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-1 font-mono text-[11px] font-bold shadow-[2px_2px_0_#1c1917]">
          {streak}d streak
        </span>
      </div>
    </aside>
  );
}

export function Dock({ view, onView }: { view: ViewId; onView: (view: ViewId) => void }) {
  return (
    <nav className="fixed inset-x-3 bottom-3 z-30 overflow-x-auto rounded-2xl border-2 border-[#1c1917] bg-white p-1 shadow-[4px_4px_0_#1c1917] md:hidden">
      <div className="flex w-max gap-1">
        {NAV.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onView(id)}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-[12px] font-bold ${view === id ? "border-2 border-[#1c1917] bg-[#fde047] shadow-[2px_2px_0_#1c1917]" : "text-[#6b6862]"}`}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
