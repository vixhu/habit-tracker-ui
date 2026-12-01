"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ViewId } from "./store";

const NAV: [ViewId, string][] = [
  ["habits", "Habits"],
  ["tasks", "Tasks"],
  ["calendar", "Calendar"],
  ["routines", "Routines"],
  ["challenges", "Challenges"],
  ["stats", "Stats"],
];

function itemClass(active: boolean) {
  return active
    ? "border-2 border-stone-900 bg-yellow-300 font-semibold text-stone-900 shadow-[2px_2px_0_#1c1917]"
    : "border-2 border-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900";
}

function Logo({ onView }: { onView: (view: ViewId) => void }) {
  return (
    <button type="button" className="group flex items-center gap-2 px-1 py-1 text-left" onClick={() => onView("habits")}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-stone-900 bg-yellow-300 shadow-[2px_2px_0_#1c1917] transition-transform group-hover:rotate-6">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-tight text-stone-900">heytick</span>
    </button>
  );
}

export default function Chrome({
  view,
  name,
  streak,
  onView,
  onProfile,
  onSettings,
  onLogout,
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
}) {
  return (
    <aside className="sticky top-3 z-30 ml-3 hidden h-[calc(100vh-1.5rem)] w-56 shrink-0 flex-col rounded-2xl border-2 border-stone-900 bg-white/95 p-3 shadow-[4px_4px_0_#1c1917] backdrop-blur-md md:flex">
      <ProfileMenu name={name} streak={streak} onProfile={onProfile} onSettings={onSettings} onLogout={onLogout} />

      <nav className="mt-4 grid gap-1 overflow-y-auto" aria-label="Dashboard">
        {NAV.map(([id, label]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onView(id)}
              aria-current={active ? "page" : undefined}
              className={`rounded-xl px-3 py-1.5 text-left text-sm font-medium transition-colors ${itemClass(active)}`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pt-3">
        <Logo onView={onView} />
      </div>
    </aside>
  );
}

export function ProfileMenu({
  name,
  streak,
  onProfile,
  onSettings,
  onLogout,
  drop = "down",
}: {
  name: string;
  streak: number;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
  drop?: "down" | "up";
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const initial = (name.trim()[0] || "v").toUpperCase();

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function choose(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${name}, ${streak} day streak, account menu`}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-2 rounded-xl border-2 border-stone-900 bg-white py-1 pl-1 pr-2 text-left shadow-[2px_2px_0_#1c1917]"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-stone-900 bg-yellow-300 text-sm font-bold text-stone-900">
          {initial}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-stone-900">{name}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1">
          <span className="font-mono-retro text-[12px] font-semibold tabular-nums text-stone-700">{streak}</span>
          <Image src="/icons8-fire.gif" alt="" width={24} height={24} className="h-6 w-6" />
        </span>
      </button>
      {open ? (
        <div
          role="menu"
          className={`absolute left-0 right-0 z-50 overflow-hidden rounded-xl border-2 border-stone-900 bg-white py-1 shadow-[4px_4px_0_#1c1917] ${drop === "up" ? "bottom-full mb-2" : "mt-2"}`}
        >
          <button type="button" role="menuitem" className="block w-full px-3 py-2 text-left text-sm font-medium text-stone-900 hover:bg-stone-100" onClick={() => choose(onProfile)}>
            Account
          </button>
          <button type="button" role="menuitem" className="block w-full px-3 py-2 text-left text-sm font-medium text-stone-900 hover:bg-stone-100" onClick={() => choose(onSettings)}>
            Settings
          </button>
          <button type="button" role="menuitem" className="block w-full px-3 py-2 text-left text-sm font-medium text-stone-900 hover:bg-yellow-300" onClick={() => choose(onLogout)}>
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function Dock({
  view,
  name,
  streak,
  onView,
  onProfile,
  onSettings,
  onLogout,
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
  onSettings: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-30 flex items-end gap-2 md:hidden">
      <div className="w-44 shrink-0">
        <ProfileMenu name={name} streak={streak} drop="up" onProfile={onProfile} onSettings={onSettings} onLogout={onLogout} />
      </div>
      <nav
        className="min-w-0 flex-1 overflow-x-auto rounded-2xl border-2 border-stone-900 bg-white/95 p-1.5 shadow-[4px_4px_0_#1c1917] backdrop-blur-md"
        aria-label="Mobile dashboard"
      >
      <div className="flex w-max items-center gap-1">
        {NAV.map(([id, label]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onView(id)}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-[12px] font-medium transition-colors ${itemClass(active)}`}
            >
              {label}
            </button>
          );
        })}
      </div>
      </nav>
    </div>
  );
}
