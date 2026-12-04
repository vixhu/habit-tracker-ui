"use client";

import { useEffect, useRef, useState } from "react";
import { addDays, diffDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import ChallengeDetail from "./ChallengeDetail";
import { type Challenge, type ChallengeInvite, type ChallengeVisibility, type DashData, type Habit, isChecked, toggleCheck } from "./store";
import { Sheet, Window } from "./ui";

const DAY_PRESETS = [7, 14, 30, 75];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type Tab = "mine" | "discover" | "invites" | "completed";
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

function blankDraft(): Draft {
  return {
    id: `c-${Date.now()}`,
    name: "",
    goal: "",
    habitId: "",
    days: "7",
    visibility: "public",
    handle: "",
    invited: [],
  };
}

function challengeFinished(challenge: Challenge, today: string) {
  const end = addDays(challenge.startedOn, Math.max(challenge.days, 1) - 1);
  return today > end || challenge.doneDays >= challenge.days;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

export default function ChallengesView({
  data,
  today,
  challengeId,
  onChange,
  onOpenChallenge,
}: {
  data: DashData;
  today: string;
  challengeId: string | null;
  onChange: (next: DashData) => void;
  onOpenChallenge: (id: string | null) => void;
}) {
  const [tab, setTab] = useState<Tab>("mine");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftMode, setDraftMode] = useState<"create" | "edit">("create");
  const [copied, setCopied] = useState(false);
  const joined = data.challenges.filter((challenge) => challenge.joined || challenge.host);
  const mine = joined.filter((challenge) => !challengeFinished(challenge, today));
  const completed = joined
    .filter((challenge) => challengeFinished(challenge, today))
    .sort((a, b) => addDays(b.startedOn, Math.max(b.days, 1) - 1).localeCompare(addDays(a.startedOn, Math.max(a.days, 1) - 1)) || a.name.localeCompare(b.name));
  const discover = data.challenges.filter((challenge) => challenge.visibility === "public" && !challenge.joined);
  const opened = challengeId ? data.challenges.find((challenge) => challenge.id === challengeId) || null : null;

  useEffect(() => {
    if (!draft) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented) setDraft(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft]);

  function save(next: Partial<DashData>) {
    onChange({ ...data, ...next });
  }

  function checkIn(challenge: Challenge) {
    const end = addDays(challenge.startedOn, Math.max(challenge.days, 1) - 1);
    if (challenge.log.includes(today) || challenge.doneDays >= challenge.days || today > end) return;
    let next = data;
    if (challenge.habitId && !isChecked(data, today, challenge.habitId)) next = toggleCheck(data, today, challenge.habitId);
    const log = [...challenge.log, today].sort();
    onChange({
      ...next,
      challenges: next.challenges.map((item) => (item.id === challenge.id ? { ...item, log, doneDays: log.length, lastCheck: today } : item)),
    });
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
      scores: {},
      lastCheck: null,
      startedOn: today,
      log: [],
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
      scores: {},
      lastCheck: null,
      startedOn: today,
      log: [],
    };
    save({ challenges: [challenge, ...data.challenges] });
    setDraft(null);
    setTab("mine");
    onOpenChallenge(challenge.id);
  }

  function openEdit(challenge: Challenge) {
    setCopied(false);
    setDraftMode("edit");
    setDraft({
      id: challenge.id,
      name: challenge.name,
      goal: challenge.goal,
      habitId: challenge.habitId || "",
      days: String(challenge.days),
      visibility: challenge.visibility,
      handle: "",
      invited: [...challenge.invited],
    });
  }

  function saveEdit() {
    if (!draft || !draft.name.trim()) return;
    const existing = data.challenges.find((challenge) => challenge.id === draft.id);
    if (!existing) {
      setDraft(null);
      return;
    }
    const days = Math.min(365, Math.max(1, Math.round(Number(draft.days) || 1)));
    const end = addDays(existing.startedOn, days - 1);
    const log = existing.log.filter((day) => day >= existing.startedOn && day <= end && day <= today);
    save({
      challenges: data.challenges.map((challenge) =>
        challenge.id === existing.id
          ? {
              ...existing,
              name: draft.name.trim(),
              goal: draft.goal.trim(),
              habitId: draft.habitId || null,
              days,
              visibility: draft.visibility,
              invited: draft.invited,
              log,
              doneDays: log.length,
              lastCheck: log.includes(today) ? today : null,
            }
          : challenge,
      ),
    });
    setDraft(null);
  }

  function endChallenge(id: string) {
    save({
      challenges: data.challenges.filter((challenge) => challenge.id !== id),
      endedChallenges: (data.endedChallenges || []).includes(id) ? data.endedChallenges : [...(data.endedChallenges || []), id],
    });
    setDraft(null);
    onOpenChallenge(null);
  }

  function copyLink(id = "") {
    const link = `${window.location.origin}/today#challenges${id ? `/${id}` : ""}`;
    const write = navigator.clipboard?.writeText(link);
    if (write) void write.catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  const editing = draftMode === "edit" ? data.challenges.find((challenge) => challenge.id === draft?.id) : null;
  const editor = draft ? (
    <Sheet
      title={draftMode === "edit" ? "Edit challenge" : "New challenge"}
      barTitle={draftMode === "edit" ? "Edit challenge" : "New challenge"}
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
        startsOn={editing?.startedOn || today}
        submitLabel={draftMode === "edit" ? "Save changes" : "Start challenge"}
        onDraft={setDraft}
        onAddHandle={addHandle}
        onCopy={copyLink}
        onClose={() => setDraft(null)}
        onCreate={draftMode === "edit" ? saveEdit : create}
      />
    </Sheet>
  ) : null;

  if (challengeId) {
    return (
      <>
        {opened ? (
          <ChallengeDetail
            key={opened.id}
            data={data}
            challenge={opened}
            today={today}
            copied={copied}
            onBack={() => onOpenChallenge(null)}
            onChange={onChange}
            onCopy={() => copyLink(opened.id)}
            onEdit={() => openEdit(opened)}
            onEnd={() => endChallenge(opened.id)}
          />
        ) : (
          <Window className="w-full">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Back to challenges"
                onClick={() => onOpenChallenge(null)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#1c1917] bg-white shadow-[2px_2px_0_#1c1917]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <path d="M15 5 8 12l7 7" fill="none" stroke="#1c1917" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Challenge not found</h1>
            </div>
          </Window>
        )}
        {editor}
      </>
    );
  }

  return (
    <Window className="flex min-h-0 flex-col md:min-h-[calc(100dvh-1.5rem)]" bodyClassName="flex min-h-0 flex-1 flex-col">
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
            setDraftMode("create");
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
            ["completed", "Completed"],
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

      <div className="mt-4 flex min-h-0 flex-1 flex-col" role="tabpanel">
        {tab === "mine" ? (
          mine.length ? (
            <ul className="grid content-start gap-3 lg:grid-cols-4">
              {mine.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  habitName={habitName(data, challenge.habitId)}
                  today={today}
                  onOpen={() => onOpenChallenge(challenge.id)}
                  onCheckIn={() => checkIn(challenge)}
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
            <ul className="grid content-start gap-3 lg:grid-cols-4">
              {discover.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  habitName={habitName(data, challenge.habitId)}
                  today={today}
                  onOpen={() => onOpenChallenge(challenge.id)}
                  onJoin={() => join(challenge)}
                />
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-6 text-[14px] text-[#6b6862]">No public challenges to join right now.</p>
          )
        ) : null}

        {tab === "invites" ? (
          data.invites.length ? (
            <ul className="grid content-start gap-3 lg:grid-cols-4">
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

        {tab === "completed" ? (
          completed.length ? (
            <ul className="grid content-start gap-3 lg:grid-cols-4">
              {completed.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  habitName={habitName(data, challenge.habitId)}
                  today={today}
                  onOpen={() => onOpenChallenge(challenge.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-6 text-[14px] text-[#6b6862]">No completed challenges yet.</p>
          )
        ) : null}
      </div>

      {editor}

    </Window>
  );
}

const FIELD = "rounded-[10px] border-2 border-[#1c1917] bg-white px-3 text-[#1c1917] outline-none transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none";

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
  const rootRef = useRef<HTMLDivElement>(null);
  const current = habits.find((habit) => habit.id === value);
  const label = current ? habitLabel(current.name) : "Any habit";

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  const choices = [{ id: "", name: "Any habit" }, ...habits.map((habit) => ({ id: habit.id, name: habitLabel(habit.name) }))];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        name="habit"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Habit"
        className={`flex h-10 w-full items-center justify-between gap-2 text-left ${FIELD}`}
        style={{ outline: "none", fontSize: 15 }}
        onClick={() => setOpen((currentOpen) => !currentOpen)}
      >
        <span className="truncate">{label}</span>
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Habit"
          className="no-scrollbar absolute left-0 right-0 top-full z-[60] mt-1.5 max-h-56 overflow-y-auto rounded-[12px] border-2 border-[#1c1917] bg-white p-1 shadow-[3px_3px_0_#1c1917]"
        >
          {choices.map((choice) => {
            const selected = choice.id === value;
            return (
              <li key={choice.id || "any"}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[14px] transition-colors ${
                    selected ? "bg-[#fde047] font-bold text-[#1c1917]" : "bg-white font-medium text-[#1c1917] hover:bg-[#fffbe6]"
                  }`}
                  onClick={() => {
                    onChange(choice.id);
                    setOpen(false);
                  }}
                >
                  <span className="truncate">{choice.name}</span>
                  {selected ? (
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function endStamp(start: string, days: number) {
  const iso = addDays(start, Math.max(days, 1) - 1);
  const [year, month, day] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return `${SHORT_DAYS[utc.getUTCDay()]}, ${SHORT_MONTHS[month - 1]} ${day}, ${year}`;
}

function NewChallengeForm({
  draft,
  habits,
  copied,
  startsOn,
  submitLabel,
  onDraft,
  onAddHandle,
  onCopy,
  onClose,
  onCreate,
}: {
  draft: Draft;
  habits: Habit[];
  copied: boolean;
  startsOn: string;
  submitLabel: string;
  onDraft: (next: Draft) => void;
  onAddHandle: () => void;
  onCopy: () => void;
  onClose: () => void;
  onCreate: () => void;
}) {
  const days = Math.min(365, Math.max(0, Math.round(Number(draft.days) || 0)));
  const summary = days > 0 ? `${days} days · ends ${endStamp(startsOn, days)} · ${draft.visibility === "public" ? "Public" : "Private"}` : "Pick a length";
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
            {submitLabel}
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

const AVATAR_FILLS = ["#bbf7d0", "#fecaca", "#bfdbfe", "#fed7aa", "#fde68a", "#e7e5e4"];

function avatarFill(name: string) {
  if (name.toLowerCase() === "you") return "#fde047";
  let hash = 0;
  for (const char of name) hash = (hash + char.charCodeAt(0)) % AVATAR_FILLS.length;
  return AVATAR_FILLS[hash];
}

function challengeEnd(challenge: Challenge) {
  return addDays(challenge.startedOn, Math.max(challenge.days, 1) - 1);
}

function daysLeft(today: string, end: string) {
  return Math.max(0, diffDays(today, end));
}

function endsPhrase(left: number, over: boolean) {
  if (over) return "Ended";
  if (left === 0) return "Ends today";
  if (left === 1) return "Ends tomorrow";
  return `Ends in ${left} days`;
}

function placeFor(challenge: Challenge) {
  const rows = challenge.people
    .map((name) => ({
      name,
      days: name.toLowerCase() === "you" ? challenge.doneDays : challenge.scores[name] ?? 0,
    }))
    .sort((a, b) => b.days - a.days || a.name.localeCompare(b.name));
  let place = 1;
  for (let index = 0; index < rows.length; index += 1) {
    if (index > 0 && rows[index].days < rows[index - 1].days) place = index + 1;
    if (rows[index].name.toLowerCase() === "you") return place;
  }
  return null;
}

function ChallengeCard({
  challenge,
  habitName: habit,
  today,
  onOpen,
  onCheckIn,
  onJoin,
}: {
  challenge: Challenge;
  habitName: string;
  today: string;
  onOpen: () => void;
  onCheckIn?: () => void;
  onJoin?: () => void;
}) {
  const end = challengeEnd(challenge);
  const over = today > end || challenge.doneDays >= challenge.days;
  const logged = challenge.log.includes(today);
  const pending = Boolean(onCheckIn) && !over && !logged;
  const left = daysLeft(today, end);
  const done = Math.min(challenge.doneDays, challenge.days);
  const width = challenge.days ? Math.round((done / challenge.days) * 100) : 0;
  const host = challenge.people.find((name) => name.toLowerCase() !== "you");
  const description =
    onCheckIn && !challenge.host
      ? `Hosted by @${(host || "someone").replace(/^@/, "").toLowerCase()} · ${endsPhrase(left, over)}`
      : challenge.goal.trim() || habit;
  const people = challenge.people;
  const extra = Math.max(0, people.length - 3);
  const place = placeFor(challenge);
  const tone = over ? "bg-[#e7e5e4]" : pending ? "bg-[#fde047]" : "bg-white";
  const actionClass = "btn-retro relative z-10 rounded-full px-3 py-1 text-[12px]";

  return (
    <li className={`relative flex min-w-0 flex-col gap-3 rounded-xl border-2 border-[#1c1917] p-3 shadow-[2px_2px_0_#1c1917] ${tone}`}>
      <button type="button" className="absolute inset-0 z-0 rounded-[10px]" aria-label={`Open ${challenge.name}`} onClick={onOpen} />
      <div className="pointer-events-none relative z-10 flex min-w-0 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="cd-h min-w-0">
            <span className="line-clamp-2">{challenge.name}</span>
          </h2>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border-2 border-[#1c1917] bg-white px-2 py-0.5 text-[12px] text-[#1c1917]">
            {over ? (
              "🏁 Finished"
            ) : challenge.visibility === "public" ? (
              <>
                <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">
                  <GlobeIcon />
                </span>
                Public
              </>
            ) : (
              <>
                <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">
                  <LockIcon />
                </span>
                Private
              </>
            )}
          </span>
        </div>
        <p className="truncate text-[13px] leading-5 text-[#444]">{description}</p>
        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-2">
            <span className="text-[14px]" style={{ fontWeight: 700 }}>
              Day {done} of {challenge.days}
            </span>
            <span className="text-[13px] text-[#444]">{over ? "Ended" : left === 0 ? "Last day" : `${left} ${left === 1 ? "day" : "days"} left`}</span>
          </div>
          <span className="block h-2 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
            <span className={`block h-full ${pending ? "bg-[#1c1917]" : "bg-[#fde047]"}`} style={{ width: `${width}%` }} />
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex shrink-0">
            {people.slice(0, 3).map((name, index) => (
              <span
                key={`${name}-${index}`}
                title={name}
                className={`grid h-8 w-8 place-items-center rounded-full border-2 border-[#1c1917] text-[11px] ${index ? "-ml-2" : ""}`}
                style={{ fontWeight: 600, background: name.toLowerCase() === "you" && pending ? "#ffffff" : avatarFill(name) }}
              >
                {initials(name)}
              </span>
            ))}
            {extra > 0 ? (
              <span className="grid h-8 w-8 -ml-2 place-items-center rounded-full border-2 border-[#1c1917] bg-[#faf9f6] text-[11px]" style={{ fontWeight: 600 }}>
                +{extra}
              </span>
            ) : null}
          </span>
          <span className="min-w-0 text-[13px] leading-4 text-[#444]">
            {people.length} {people.length === 1 ? "person" : "people"}
            {challenge.host ? " · you host" : ""}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          {over && place ? (
            <span className="text-[13px] text-[#1c1917]">You placed #{place}</span>
          ) : onCheckIn ? (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#1c1917]">
              <span className={`h-2 w-2 rounded-full ${logged ? "bg-[#16a34a]" : "bg-[#1c1917]"}`} />
              {logged ? "Checked in today" : habit !== "Any habit" ? `Not yet today · also marks ${habit}` : "Not yet today"}
            </span>
          ) : (
            <span />
          )}
          <div className="pointer-events-auto">
            {onJoin && !over ? (
              <button type="button" className={`${actionClass} bg-[#fde047]`} style={{ fontWeight: 700 }} onClick={onJoin}>
                Join
              </button>
            ) : over ? (
              <button type="button" className={`${actionClass} border-2 border-[#1c1917] bg-white`} style={{ fontWeight: 700 }} onClick={onOpen}>
                Results
              </button>
            ) : pending ? (
              <button type="button" className={`${actionClass} bg-[#1c1917] text-white`} style={{ fontWeight: 700 }} onClick={onCheckIn}>
                Check in
              </button>
            ) : (
              <button type="button" className={`${actionClass} border-2 border-[#1c1917] bg-white`} style={{ fontWeight: 700 }} onClick={onOpen}>
                Open
              </button>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
