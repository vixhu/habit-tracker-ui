"use client";

import { useState } from "react";
import type { ViewId } from "./store";

const NAV: [ViewId, string][] = [
  ["overview", "Overview"],
  ["habits", "Habits"],
  ["tasks", "Tasks"],
  ["calendar", "Calendar"],
  ["routines", "Routines"],
  ["focus", "Focus"],
  ["challenges", "Challenges"],
  ["journal", "Journal"],
  ["mood", "Mood"],
  ["stats", "Progress"],
  ["review", "Review"],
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
  if (id === "journal") {
    return <svg {...common}><path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 0-2 2V4z" /><path d="M6 4a2 2 0 0 0-2 2v14" /></svg>;
  }
  if (id === "mood") {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M8.5 14c.8 1.4 2.1 2 3.5 2s2.7-.6 3.5-2" /><path d="M9 10h.01M15 10h.01" /></svg>;
  }
  if (id === "review") {
    return <svg {...common}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16M8 15l2 2 4-4" /></svg>;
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
  if (id === "pro") {
    return <svg {...common}><path d="m12 3 1.8 5.2H19l-4.2 3.2 1.6 5.1L12 13.8 7.6 16.5l1.6-5.1L5 8.2h5.2L12 3z" /></svg>;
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
        {view === "pro" ? null : (
          <div className="sidebar-plus">
            <p className="sidebar-plus-name">Heytick Pro</p>
            <p className="sidebar-plus-line">Make more of every day.</p>
            <button type="button" className="sidebar-plus-cta" onClick={() => onView("pro")}>
              Upgrade plan
            </button>
          </div>
        )}
        <Logo onView={onView} />
      </div>
    </aside>
  );
}

export function ProfileChip({
  name,
  onProfile,
}: {
  name: string;
  streak?: number;
  onProfile: () => void;
}) {
  const initial = (name.trim()[0] || "v").toUpperCase();

  return (
    <button
      type="button"
      aria-label={`${name}, open account`}
      onClick={onProfile}
      className="sidebar-item profile"
    >
      <span className="sidebar-slot sidebar-avatar">{initial}</span>
      <span className="sidebar-label">{name}</span>
    </button>
  );
}

const MENU: [ViewId, string][] = [...NAV, ["pro", "Heytick Pro"]];

export function MobileChrome({
  view,
  name,
  onView,
}: {
  view: ViewId;
  name: string;
  streak?: number;
  onView: (view: ViewId) => void;
}) {
  const [menu, setMenu] = useState(false);
  const initial = (name.trim()[0] || "v").toUpperCase();

  function open(next: ViewId) {
    setMenu(false);
    onView(next);
  }

  return (
    <div className="md:hidden">
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center border-b-2 border-[#1c1917] bg-[#fffdf8] px-3">
        <button
          type="button"
          aria-label={menu ? "Close menu" : `${name}, open menu`}
          aria-expanded={menu}
          onClick={() => setMenu((openMenu) => !openMenu)}
          className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] text-[13px] font-bold text-[#1c1917] shadow-[2px_2px_0_#1c1917]"
        >
          {initial}
        </button>
        <button
          type="button"
          aria-label="heytick"
          onClick={() => open("habits")}
          className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2"
        >
          <span className="grid h-8 w-8 place-items-center rounded-[10px] border-2 border-[#1c1917] bg-[#fde047]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          <span className="text-[20px] font-extrabold leading-none tracking-tight text-[#1c1917]">heytick</span>
        </button>
      </header>

      {menu ? (
        <nav
          className="fixed inset-x-0 bottom-0 top-[3.375rem] z-30 flex flex-col overflow-y-auto bg-[#fffdf8] px-3 pt-2.5 pb-2"
          aria-label="Dashboard"
        >
          {MENU.map(([id, label]) => {
            const active = view === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => open(id)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 w-full flex-1 items-center gap-3 rounded-xl border-2 px-3 text-left text-[16px] font-bold ${
                  active ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-transparent text-[#1c1917]"
                }`}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center">
                  <NavIcon id={id} />
                </span>
                {label}
              </button>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
