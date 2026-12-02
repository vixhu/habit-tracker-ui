"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { addDays, todayISO } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type Challenge, type ChallengeInvite, type ChallengeVisibility, type DashData, type Habit } from "./store";
import { Sheet, Window } from "./ui";

const DAY_PRESETS = [7, 14, 30, 75];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const TEMPLATES: { name: string; days: number; goal: string }[] = [
  { name: "7-day streak", days: 7, goal: "Check in every day for a week" },
  { name: "30-day habit", days: 30, goal: "Keep one habit for a month" },
  { name: "Weekend warrior", days: 8, goal: "Show up on the weekend" },
];

type Tab = "mine" | "discover" | "invites";
type Draft = {
  id: string;
  name: string;
  goal: string;
  habitId: string;
  days: string;
  visibility: ChallengeVisibility;
  handle: string;
  invited: string[];
};

function blankDraft(seed?: { name: string; days: number; goal: string }): Draft {
  return {
    id: `c-${Date.now()}`,
    name: seed?.name ?? "",
    goal: seed?.goal ?? "",
    habitId: "",
    days: String(seed?.days ?? 7),
    visibility: "public",
    handle: "",
    invited: [],
  };
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

function rate(challenge: Challenge) {
  if (!challenge.days) return 0;
  return Math.min(1, challenge.doneDays / challenge.days);
}

export default function ChallengesView({ data, onChange }: { data: DashData; onChange: (next: DashData) => void }) {
  const [tab, setTab] = useState<Tab>("mine");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const mine = data.challenges.filter((challenge) => challenge.joined || challenge.host);
  const discover = data.challenges.filter((challenge) => challenge.visibility === "public" && !challenge.joined);
  const activeId = mine.slice().sort((a, b) => rate(b) - rate(a) || Number(b.host) - Number(a.host))[0]?.id ?? null;
  const opened = data.challenges.find((challenge) => challenge.id === openId) || null;

  useEffect(() => {
    if (!draft && !opened) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setDraft(null);
        setOpenId(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft, opened]);

  function save(next: Partial<DashData>) {
    onChange({ ...data, ...next });
  }

  function join(challenge: Challenge) {
    const people = challenge.people.some((name) => name.toLowerCase() === "you") ? challenge.people : ["You", ...challenge.people];
    save({
      challenges: data.challenges.map((item) => (item.id === challenge.id ? { ...item, joined: true, people } : item)),
    });
    setTab("mine");
  }

  function accept(invite: ChallengeInvite) {
    const challenge: Challenge = {
      id: `c-${invite.id}`,
      name: invite.name,
      goal: invite.goal,
      habitId: invite.habitId,
      days: invite.days,
      doneDays: 0,
      visibility: invite.visibility,
      host: false,
      joined: true,
      people: invite.people.some((name) => name.toLowerCase() === "you") ? invite.people : ["You", ...invite.people],
      invited: [],
    };
    save({
      challenges: [...data.challenges, challenge],
      invites: data.invites.filter((item) => item.id !== invite.id),
    });
    setTab("mine");
  }

  function decline(invite: ChallengeInvite) {
    save({ invites: data.invites.filter((item) => item.id !== invite.id) });
  }

  function addHandle() {
    if (!draft) return;
    const handle = draft.handle.trim().replace(/^@/, "");
    if (!handle || draft.invited.some((name) => name.toLowerCase() === handle.toLowerCase())) {
      setDraft({ ...draft, handle: "" });
      return;
    }
    setDraft({ ...draft, handle: "", invited: [...draft.invited, handle] });
  }

  function create() {
    if (!draft || !draft.name.trim()) return;
    const days = Math.min(365, Math.max(1, Math.round(Number(draft.days) || 1)));
    const challenge: Challenge = {
      id: draft.id,
      name: draft.name.trim(),
      goal: draft.goal.trim(),
      habitId: draft.habitId || null,
      days,
      doneDays: 0,
      visibility: draft.visibility,
      host: true,
      joined: true,
      people: ["You"],
      invited: draft.invited,
    };
    save({ challenges: [challenge, ...data.challenges] });
    setDraft(null);
    setTab("mine");
    setOpenId(challenge.id);
  }

  function copyLink() {
    const link = `${window.location.origin}/today#challenges`;
    const write = navigator.clipboard?.writeText(link);
    if (write) void write.catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <Window>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Challenges</h1>
          <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">Public to rally a crowd, private for your circle</p>
        </div>
        <button
          type="button"
          className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold"
          style={{ fontWeight: 700 }}
          onClick={() => {
            setCopied(false);
            setDraft(blankDraft());
          }}
        >
          + New challenge
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Challenges">
        {(
          [
            ["mine", "My challenges"],
            ["discover", "Discover"],
            ["invites", "Invites"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`relative rounded-full border-2 border-[#1c1917] px-3 py-1 text-[13px] ${tab === id ? "bg-[#fde047]" : "bg-white"}`}
            style={{ fontWeight: 700 }}
            onClick={() => setTab(id)}
          >
            {label}
            {id === "invites" && data.invites.length > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-[#1c1917] bg-[#1c1917] px-1 font-mono-retro text-[10px] text-white">
                {data.invites.length}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="mt-4" role="tabpanel">
        {tab === "mine" ? (
          mine.length ? (
            <ul className="grid gap-3">
              {mine.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  habitName={habitName(data, challenge.habitId)}
                  hot={challenge.id === activeId}
                  actions={
                    <>
                      <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" style={{ fontWeight: 700 }} onClick={() => setOpenId(challenge.id)}>
                        Invite
                      </button>
                      <button type="button" className="btn-retro rounded-xl bg-[#1c1917] px-3 py-1.5 text-[13px] text-white" style={{ fontWeight: 700 }} onClick={() => setOpenId(challenge.id)}>
                        Open
                      </button>
                    </>
                  }
                />
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-[#1c1917] bg-[#faf9f6] px-4 py-8 text-center">
              <h2 className="text-[22px] font-semibold tracking-tight">No challenges yet</h2>
              <p className="mx-auto mt-1 max-w-sm text-[14px] text-[#6b6862]">Start one with your circle, or join a public challenge.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]"
                  style={{ fontWeight: 700 }}
                  onClick={() => setDraft(blankDraft())}
                >
                  Start a challenge
                </button>
                <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={() => setTab("discover")}>
                  Browse public ones
                </button>
              </div>
            </div>
          )
        ) : null}

        {tab === "discover" ? (
          discover.length ? (
            <ul className="grid gap-3">
              {discover.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  habitName={habitName(data, challenge.habitId)}
                  hot={false}
                  showProgress={false}
                  actions={
                    <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={() => join(challenge)}>
                      Join
                    </button>
                  }
                />
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-6 text-[14px] text-[#6b6862]">No public challenges to join right now.</p>
          )
        ) : null}

        {tab === "invites" ? (
          data.invites.length ? (
            <ul className="grid gap-3">
              {data.invites.map((invite) => (
                <li key={invite.id} className="rounded-xl border-2 border-[#1c1917] bg-white p-4 shadow-[2px_2px_0_#1c1917]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-retro text-[11px] text-[#6b6862]">From @{invite.from}</p>
                      <h2 className="mt-1 text-[18px] font-semibold tracking-tight">{invite.name}</h2>
                      <p className="mt-1 text-[14px] text-[#444]">{invite.goal}</p>
                      <p className="mt-1 font-mono-retro text-[11px] text-[#6b6862]">
                        {invite.days} days · {invite.visibility === "public" ? "Public" : "Private"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={() => decline(invite)}>
                        Decline
                      </button>
                      <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={() => accept(invite)}>
                        Accept
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-6 text-[14px] text-[#6b6862]">No invites waiting.</p>
          )
        ) : null}
      </div>

      <section className="mt-6">
        <h2 className="text-[16px] font-semibold tracking-tight">Start from a template</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {TEMPLATES.map((template) => (
            <li key={template.name}>
              <button
                type="button"
                className="h-full w-full rounded-xl border-2 border-[#1c1917] bg-white p-3 text-left shadow-[2px_2px_0_#1c1917] hover:bg-[#fffbe6]"
                onClick={() => {
                  setCopied(false);
                  setDraft(blankDraft(template));
                }}
              >
                <span className="block text-[15px] font-semibold">{template.name}</span>
                <span className="mt-1 block text-[13px] text-[#6b6862]">{template.goal}</span>
                <span className="mt-2 block font-mono-retro text-[11px] text-[#6b6862]">{template.days} days</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {draft ? (
        <Sheet
          title="New challenge"
          barTitle="New challenge"
          onClose={() => setDraft(null)}
          wide
          iconClose
          panelClassName="max-h-[calc(100dvh-2rem)]"
          bodyClassName="flex min-h-0 flex-1 flex-col bg-white p-0"
        >
          <NewChallengeForm
            draft={draft}
            habits={data.habits}
            copied={copied}
            onDraft={setDraft}
            onAddHandle={addHandle}
            onCopy={copyLink}
            onClose={() => setDraft(null)}
            onCreate={create}
          />
        </Sheet>
      ) : null}

      {opened ? (
        <Sheet title={opened.name} onClose={() => setOpenId(null)}>
          <OpenedChallenge
            challenge={opened}
            habitName={habitName(data, opened.habitId)}
            copied={copied}
            onCopy={copyLink}
            onInvite={(handle) => {
              const name = handle.trim().replace(/^@/, "");
              if (!name || opened.invited.some((item) => item.toLowerCase() === name.toLowerCase())) return;
              save({
                challenges: data.challenges.map((item) => (item.id === opened.id ? { ...item, invited: [...item.invited, name] } : item)),
              });
            }}
          />
        </Sheet>
      ) : null}
    </Window>
  );
}

const FIELD = "rounded-[10px] border-2 border-[#1c1917] bg-white px-3 text-[#1c1917] outline-none";

function FieldLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <span className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="text-[13px] text-[#1c1917]" style={{ fontWeight: 700 }}>
        {children}
      </span>
      {hint ? <span className="text-[12px] font-normal text-[#6b6862]">{hint}</span> : null}
    </span>
  );
}

function HabitMenu({ habits, value, onChange }: { habits: Habit[]; value: string; onChange: (habitId: string) => void }) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ top: 0, left: 0, width: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = habits.find((habit) => habit.id === value);
  const label = current ? habitLabel(current.name) : "Any habit";

  function placeMenu() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPlace({ top: rect.bottom + 6, left: rect.left, width: rect.width });
  }

  useEffect(() => {
    if (!open) return;
    placeMenu();
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
    function onMove() {
      placeMenu();
    }
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  const choices = [{ id: "", name: "Any habit" }, ...habits.map((habit) => ({ id: habit.id, name: habitLabel(habit.name) }))];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        name="habit"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Habit"
        className={`flex h-10 w-full items-center justify-between gap-2 text-left ${FIELD}`}
        style={{ outline: "none", fontSize: 15 }}
        onClick={() => {
          placeMenu();
          setOpen((currentOpen) => !currentOpen);
        }}
      >
        <span className="truncate">{label}</span>
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 shrink-0 ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Habit"
          className="fixed z-[60] overflow-visible rounded-[10px] border-2 border-[#1c1917] bg-white py-1 shadow-[3px_3px_0_#1c1917]"
          style={{ top: place.top, left: place.left, width: place.width }}
        >
          {choices.map((choice) => {
            const selected = choice.id === value;
            return (
              <li key={choice.id || "any"}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`block w-full truncate px-3 py-2 text-left text-[15px] ${selected ? "bg-[#fde047]" : "bg-white hover:bg-[#fffbe6]"}`}
                  style={{ fontSize: 15, fontWeight: selected ? 700 : 500 }}
                  onClick={() => {
                    onChange(choice.id);
                    setOpen(false);
                  }}
                >
                  {choice.name}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function endStamp(days: number) {
  const iso = addDays(todayISO(), Math.max(days, 1) - 1);
  const [year, month, day] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return `${SHORT_DAYS[utc.getUTCDay()]}, ${SHORT_MONTHS[month - 1]} ${day}, ${year}`;
}

function NewChallengeForm({
  draft,
  habits,
  copied,
  onDraft,
  onAddHandle,
  onCopy,
  onClose,
  onCreate,
}: {
  draft: Draft;
  habits: Habit[];
  copied: boolean;
  onDraft: (next: Draft) => void;
  onAddHandle: () => void;
  onCopy: () => void;
  onClose: () => void;
  onCreate: () => void;
}) {
  const days = Math.min(365, Math.max(0, Math.round(Number(draft.days) || 0)));
  const summary = days > 0 ? `${days} days · ends ${endStamp(days)} · ${draft.visibility === "public" ? "Public" : "Private"}` : "Pick a length";
  return (
    <form
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        onCreate();
      }}
    >
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4">
        <label className="grid">
          <FieldLabel>Name</FieldLabel>
          <input
            name="name"
            value={draft.name}
            autoFocus
            required
            onChange={(event) => onDraft({ ...draft, name: event.target.value })}
            className={`h-[52px] ${FIELD}`}
            style={{ outline: "none", fontSize: 18, fontWeight: 700 }}
          />
        </label>
        <label className="grid">
          <FieldLabel hint="what counts as showing up?">Goal</FieldLabel>
          <textarea
            name="goal"
            value={draft.goal}
            rows={2}
            onChange={(event) => onDraft({ ...draft, goal: event.target.value })}
            className={`resize-none py-2 ${FIELD}`}
            style={{ outline: "none", fontSize: 15 }}
          />
        </label>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3">
          <label className="grid min-w-0">
            <FieldLabel>Habit</FieldLabel>
            <HabitMenu habits={habits} value={draft.habitId} onChange={(habitId) => onDraft({ ...draft, habitId })} />
          </label>
          <div>
            <FieldLabel>Duration</FieldLabel>
            <div className="flex h-10 items-center gap-1" role="group" aria-label="Duration">
              {DAY_PRESETS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={draft.days === String(value)}
                  className={`grid h-10 min-w-10 place-items-center rounded-full border-2 border-[#1c1917] px-2 ${draft.days === String(value) ? "bg-[#fde047]" : "bg-white"}`}
                  style={{ fontSize: 13, fontWeight: 700 }}
                  onClick={() => onDraft({ ...draft, days: String(value) })}
                >
                  {value}
                </button>
              ))}
              <input
                name="duration"
                inputMode="numeric"
                min={1}
                max={365}
                aria-label="Duration in days"
                value={draft.days}
                placeholder="Days"
                onChange={(event) => {
                  const raw = event.target.value.replace(/[^\d]/g, "");
                  onDraft({ ...draft, days: raw ? String(Math.min(365, Number(raw))) : "" });
                }}
                className={`h-10 w-14 shrink-0 px-2 text-center ${FIELD}`}
                style={{ outline: "none", fontSize: 13, fontWeight: 700 }}
              />
            </div>
          </div>
        </div>
        <div>
          <FieldLabel>Who can join</FieldLabel>
          <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Visibility">
            <button
              type="button"
              name="vis"
              aria-pressed={draft.visibility === "public"}
              className={`rounded-[10px] border-2 border-[#1c1917] p-3 text-left ${draft.visibility === "public" ? "bg-[#fde047]" : "bg-white"}`}
              onClick={() => onDraft({ ...draft, visibility: "public" })}
            >
              <span className="flex items-center gap-2 text-[14px] text-[#1c1917]" style={{ fontWeight: 700 }}>
                <GlobeIcon />
                Public
              </span>
              <span className="mt-1 block text-[12px] font-normal text-[#444]">Shows in Discover. Anyone can join.</span>
            </button>
            <button
              type="button"
              aria-pressed={draft.visibility === "private"}
              className={`rounded-[10px] border-2 border-[#1c1917] p-3 text-left ${draft.visibility === "private" ? "bg-[#fde047]" : "bg-white"}`}
              onClick={() => onDraft({ ...draft, visibility: "private" })}
            >
              <span className="flex items-center gap-2 text-[14px] text-[#1c1917]" style={{ fontWeight: 700 }}>
                <LockIcon />
                Private
              </span>
              <span className="mt-1 block text-[12px] font-normal text-[#444]">Hidden. Only people you invite.</span>
            </button>
          </div>
        </div>
        <div>
          <FieldLabel hint="by @username">Invite people</FieldLabel>
          <div className="flex gap-2">
            <input
              value={draft.handle}
              placeholder="@username"
              aria-label="Username to invite"
              onChange={(event) => onDraft({ ...draft, handle: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  onAddHandle();
                }
              }}
              className={`h-11 min-w-0 flex-1 ${FIELD}`}
              style={{ outline: "none", fontSize: 15 }}
            />
            <button type="button" className="btn-retro rounded-full bg-white px-4 text-[13px]" style={{ fontWeight: 700 }} onClick={onAddHandle}>
              Add
            </button>
          </div>
          {draft.invited.length ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {draft.invited.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    className="rounded-full border-2 border-[#1c1917] bg-white px-2.5 py-0.5 text-[12px]"
                    style={{ fontWeight: 700 }}
                    onClick={() => onDraft({ ...draft, invited: draft.invited.filter((item) => item !== name) })}
                  >
                    @{name} ×
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-[10px] border-2 border-dashed border-[#1c1917] bg-[#faf9f6] px-3 py-2">
            <span className="min-w-0 truncate font-mono-retro text-[11px] text-[#6b6862]">{shareLink()}</span>
            <button type="button" className="btn-retro shrink-0 rounded-full bg-white px-2.5 py-1 text-[12px]" style={{ fontWeight: 700 }} onClick={onCopy}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          <p className="mt-2 text-[12px] text-[#666]">Invites stay on this device until accounts can send them.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#1c1917] bg-white px-4 py-3">
        <p className="font-mono-retro text-[11px] text-[#1c1917]">{summary}</p>
        <div className="flex gap-2">
          <button type="button" className="rounded-full border-2 border-[#d6d3cd] bg-white px-3 py-2 text-[14px]" style={{ fontWeight: 600 }} onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={!draft.name.trim()}
            className={`rounded-full border-2 border-[#1c1917] px-3 py-2 text-[14px] ${draft.name.trim() ? "btn-retro bg-[#fde047]" : "cursor-not-allowed bg-[#fde047]/50"}`}
            style={{ fontWeight: 700 }}
          >
            Start challenge
          </button>
        </div>
      </div>
    </form>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="#1c1917" strokeWidth="2" />
      <path d="M4 12h16M12 4c2.5 2.4 2.5 13.6 0 16M12 4c-2.5 2.4-2.5 13.6 0 16" fill="none" stroke="#1c1917" strokeWidth="2" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="#1c1917" strokeWidth="2" />
      <path d="M8 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="#1c1917" strokeWidth="2" />
    </svg>
  );
}

function shareLink() {
  if (typeof window === "undefined") return "/today#challenges";
  return `${window.location.origin}/today#challenges`;
}

function habitName(data: DashData, habitId: string | null) {
  if (!habitId) return "Any habit";
  const habit = data.habits.find((item) => item.id === habitId);
  return habit ? habitLabel(habit.name) : "Any habit";
}

function ChallengeCard({
  challenge,
  habitName: habit,
  hot,
  showProgress = true,
  actions,
}: {
  challenge: Challenge;
  habitName: string;
  hot: boolean;
  showProgress?: boolean;
  actions: ReactNode;
}) {
  const people = [...challenge.people, ...challenge.invited.map((name) => `@${name}`)];
  return (
    <li className={`rounded-xl border-2 border-[#1c1917] p-4 shadow-[2px_2px_0_#1c1917] ${hot ? "bg-[#fde047]" : "bg-white"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <span className={`inline-flex rounded-full border-2 border-[#1c1917] px-2 py-0.5 font-mono-retro text-[10px] uppercase ${challenge.visibility === "public" ? "bg-white" : "bg-[#faf9f6]"}`}>
            {challenge.visibility}
          </span>
          <h2 className="mt-2 text-[18px] font-semibold tracking-tight">{challenge.name}</h2>
          <p className="mt-1 text-[14px] text-[#444]">{challenge.goal || habit}</p>
        </div>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>
      {showProgress ? (
        <div className="mt-3">
          <div className="mb-1 flex justify-between font-mono-retro text-[11px] text-[#6b6862]">
            <span>
              {challenge.doneDays} of {challenge.days} days
            </span>
            <span>{Math.round(rate(challenge) * 100)}%</span>
          </div>
          <span className="block h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
            <span className={`block h-full ${hot ? "bg-[#1c1917]" : "bg-[#fde047]"}`} style={{ width: `${Math.round(rate(challenge) * 100)}%` }} />
          </span>
        </div>
      ) : (
        <p className="mt-3 font-mono-retro text-[11px] text-[#6b6862]">{challenge.days} days</p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <span className="flex">
          {people.slice(0, 5).map((name, index) => (
            <span
              key={`${name}-${index}`}
              title={name}
              className={`grid h-7 w-7 place-items-center rounded-full border-2 border-[#1c1917] text-[10px] ${index ? "-ml-2" : ""} ${name.toLowerCase() === "you" ? "bg-[#fde047]" : "bg-white"}`}
              style={{ fontWeight: 700 }}
            >
              {initials(name.replace(/^@/, ""))}
            </span>
          ))}
        </span>
        <span className="font-mono-retro text-[11px] text-[#6b6862]">{people.length} people</span>
      </div>
    </li>
  );
}

function OpenedChallenge({
  challenge,
  habitName: habit,
  copied,
  onCopy,
  onInvite,
}: {
  challenge: Challenge;
  habitName: string;
  copied: boolean;
  onCopy: () => void;
  onInvite: (handle: string) => void;
}) {
  const [handle, setHandle] = useState("");
  return (
    <div>
      <h2 className="text-[22px] font-semibold tracking-tight">{challenge.name}</h2>
      <p className="mt-1 text-[14px] text-[#444]">{challenge.goal || habit}</p>
      <p className="mt-2 font-mono-retro text-[11px] text-[#6b6862]">
        {habit} · {challenge.doneDays} of {challenge.days} days · {challenge.visibility}
      </p>
      <p className="mt-4 text-[13px] text-[#6b6862]">The leaderboard and today’s check-in land on the challenge page. This card is the invite and the roster for now.</p>
      {challenge.host ? (
        <form
          className="mt-4 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onInvite(handle);
            setHandle("");
          }}
        >
          <label className="grid gap-1 text-[13px] text-[#6b6862]">
            Invite by @username
            <span className="flex gap-2">
              <input
                value={handle}
                aria-label="Username to invite"
                placeholder="@username"
                onChange={(event) => setHandle(event.target.value)}
                className="h-10 min-w-0 flex-1 rounded-xl border-2 border-[#1c1917] bg-white px-3 text-[15px] text-[#1c1917] outline-none"
                style={{ outline: "none" }}
              />
              <button type="submit" className="btn-retro rounded-xl bg-white px-3 text-[13px]" style={{ fontWeight: 700 }}>
                Add
              </button>
            </span>
          </label>
          <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] px-3 py-2">
            <span className="min-w-0 truncate font-mono-retro text-[11px] text-[#6b6862]">{shareLink()}</span>
            <button type="button" className="font-mono-retro text-[11px] underline" onClick={onCopy}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </form>
      ) : null}
      {challenge.invited.length ? <p className="mt-3 font-mono-retro text-[11px] text-[#6b6862]">Invited @{challenge.invited.join(", @")}</p> : null}
    </div>
  );
}
