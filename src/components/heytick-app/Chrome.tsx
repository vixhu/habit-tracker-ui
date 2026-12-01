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
  ["stats", "Progress"],
  ["settings", "Settings"],
];

function NavIcon({ id }: { id: ViewId }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (id === "habits") {
    return <svg {...common}><path d="M5 12.5 9.2 17 19 7" /></svg>;
  }
  if (id === "tasks") {
    return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></svg>;
  }
  if (id === "calendar") {
    return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>;
  }
  if (id === "routines") {
    return <svg {...common}><path d="M4 12a8 8 0 0 1 14-5" /><path d="M18 4v4h-4" /><path d="M20 12a8 8 0 0 1-14 5" /><path d="M6 20v-4h4" /></svg>;
  }
  if (id === "challenges") {
    return <svg {...common}><path d="M6 21V4h9l-1.5 4L15 12H6" /></svg>;
  }
  if (id === "stats") {
    return <svg {...common}><path d="M5 19V10M12 19V5M19 19v-7" /></svg>;
  }
  return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></svg>;
}

function Logo({ onView }: { onView: (view: ViewId) => void }) {
  return (
    <button type="button" className="sidebar-item" onClick={() => onView("habits")}>
      <span className="sidebar-slot sidebar-mark">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span className="sidebar-label font-extrabold tracking-tight text-stone-900" style={{ fontSize: 20, fontWeight: 800 }}>heytick</span>
    </button>
  );
}

export default function Chrome({
  view,
  name,
  streak,
  onView,
  onProfile,
  onLogout,
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <aside className="heytick-sidebar sticky top-3 z-30 ml-3 hidden h-[calc(100vh-1.5rem)] w-56 shrink-0 flex-col rounded-2xl border-2 border-stone-900 bg-white shadow-[4px_4px_0_#1c1917] md:flex">
      <ProfileMenu name={name} streak={streak} onProfile={onProfile} onLogout={onLogout} />
      <nav className="sidebar-nav" aria-label="Dashboard">
        {NAV.map(([id, label]) => {
          const active = view === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onView(id)}
              aria-current={active ? "page" : undefined}
              className={active ? "sidebar-item active" : "sidebar-item"}
            >
              <span className="sidebar-slot">
                <NavIcon id={id} />
              </span>
              <span className="sidebar-label">{label}</span>
            </button>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <Logo onView={onView} />
      </div>
    </aside>
  );
}

export function ProfileMenu({
  name,
  streak,
  onProfile,
  onLogout,
  drop = "down",
}: {
  name: string;
  streak: number;
  onProfile: () => void;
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
    <div ref={root} className="relative min-w-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${name}, ${streak} day streak, account menu`}
        onClick={() => setOpen((value) => !value)}
        className="sidebar-item profile"
      >
        <span className="sidebar-slot sidebar-avatar">{initial}</span>
        <span className="sidebar-label">{name}</span>
        <span className="streak">
          <span className="font-mono-retro text-[12px] font-semibold tabular-nums text-stone-700">{streak}</span>
          <Image src="/icons8-fire.gif" alt="" width={20} height={20} className="h-5 w-5" />
        </span>
      </button>
      {open ? (
        <div role="menu" className={drop === "up" ? "sidebar-menu up" : "sidebar-menu"}>
          <button type="button" role="menuitem" className="block w-full px-3 py-2 text-left text-sm font-medium text-stone-900 hover:bg-[#fff4b8]" onClick={() => choose(onProfile)}>
            Account
          </button>
          <button type="button" role="menuitem" className="block w-full px-3 py-2 text-left text-sm font-medium text-stone-900 hover:bg-yellow-300" onClick={() => choose(onLogout)}>
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function dockItem(active: boolean) {
  return active
    ? "border-2 border-stone-900 bg-yellow-300 text-stone-900"
    : "border-2 border-transparent text-stone-600 hover:bg-[#fff4b8] hover:text-stone-900";
}

export function Dock({
  view,
  name,
  streak,
  onView,
  onProfile,
  onLogout,
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-30 flex items-end gap-2 md:hidden">
      <div className="w-44 shrink-0">
        <ProfileMenu name={name} streak={streak} drop="up" onProfile={onProfile} onLogout={onLogout} />
      </div>
      <nav
        className="min-w-0 flex-1 overflow-x-auto rounded-2xl border-2 border-stone-900 bg-white p-1.5 shadow-[4px_4px_0_#1c1917]"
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
                className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${dockItem(active)}`}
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
