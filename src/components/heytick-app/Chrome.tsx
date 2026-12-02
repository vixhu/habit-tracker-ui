"use client";

import Image from "next/image";
import type { ViewId } from "./store";

const NAV: [ViewId, string][] = [
  ["overview", "Overview"],
  ["habits", "Habits"],
  ["tasks", "Tasks"],
  ["calendar", "Calendar"],
  ["routines", "Routines"],
  ["focus", "Focus"],
  ["goals", "Goals"],
  ["challenges", "Challenges"],
  ["journal", "Journal"],
  ["stats", "Progress"],
  ["review", "Weekly review"],
  ["integrations", "Integrations"],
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
  if (id === "overview") {
    return <svg {...common}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>;
  }
  if (id === "habits") {
    return <svg {...common}><path d="M5 12.5 9.2 17 19 7" /></svg>;
  }
  if (id === "focus") {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></svg>;
  }
  if (id === "goals") {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>;
  }
  if (id === "journal") {
    return <svg {...common}><path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4z" /><path d="M6 4a2 2 0 0 0-2 2v14" /></svg>;
  }
  if (id === "review") {
    return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16M8 15l2 2 4-4" /></svg>;
  }
  if (id === "integrations") {
    return <svg {...common}><path d="M9 7v4a3 3 0 0 0 6 0V7" /><path d="M12 14v3M9 20h6" /></svg>;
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
      <span
        className="sidebar-slot sidebar-mark shadow-[2px_2px_0_#1c1917]"
        style={{ width: 36, height: 36, flex: "0 0 36px", borderRadius: 10 }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span className="sidebar-label font-extrabold tracking-tight text-stone-900" style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25 }}>heytick</span>
    </button>
  );
}

export default function Chrome({
  view,
  name,
  streak,
  onView,
  onProfile,
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
}) {
  return (
    <aside className="heytick-sidebar sticky top-3 z-30 ml-3 hidden h-[calc(100vh-1.5rem)] w-56 shrink-0 flex-col rounded-2xl border-2 border-stone-900 bg-white shadow-[4px_4px_0_#1c1917] md:flex">
      <ProfileChip name={name} streak={streak} onProfile={onProfile} />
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
        <div className={view === "plus" ? "sidebar-plus active" : "sidebar-plus"}>
          <p className="sidebar-plus-name">Heytick Plus</p>
          <p className="sidebar-plus-line">Make more of every day.</p>
          <button type="button" className="sidebar-plus-cta" aria-current={view === "plus" ? "page" : undefined} onClick={() => onView("plus")}>
            Upgrade plan
          </button>
        </div>
        <Logo onView={onView} />
      </div>
    </aside>
  );
}

export function ProfileChip({
  name,
  streak,
  onProfile,
}: {
  name: string;
  streak: number;
  onProfile: () => void;
}) {
  const initial = (name.trim()[0] || "v").toUpperCase();

  return (
    <button
      type="button"
      aria-label={`${name}, ${streak} day streak, open account`}
      onClick={onProfile}
      className="sidebar-item profile"
    >
      <span className="sidebar-slot sidebar-avatar">{initial}</span>
      <span className="sidebar-label">{name}</span>
      <span className="streak">
        <span className="font-mono-retro text-[12px] font-semibold tabular-nums text-stone-700">{streak}</span>
        <Image src="/icons8-fire.gif" alt="" width={20} height={20} className="h-5 w-5 mix-blend-multiply" />
      </span>
    </button>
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
}: {
  view: ViewId;
  name: string;
  streak: number;
  onView: (view: ViewId) => void;
  onProfile: () => void;
}) {
  return (
    <div className="fixed inset-x-3 bottom-3 z-30 flex items-end gap-2 md:hidden">
      <div className="w-44 shrink-0">
        <ProfileChip name={name} streak={streak} onProfile={onProfile} />
      </div>
      <nav
        className="min-w-0 flex-1 overflow-x-auto rounded-2xl border-2 border-stone-900 bg-white p-1.5 shadow-[4px_4px_0_#1c1917]"
        aria-label="Mobile dashboard"
      >
        <div className="flex w-max items-center gap-1">
          {[...NAV, ["plus", "Heytick Plus"] as [ViewId, string]].map(([id, label]) => {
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
