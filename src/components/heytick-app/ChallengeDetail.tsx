"use client";

import { useEffect, useState, type FormEvent } from "react";
import { addDays, diffDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type Challenge, type DashData, isChecked, toggleCheck } from "./store";
import { Sheet, Window } from "./ui";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

function daysFor(challenge: Challenge, name: string) {
  if (name.toLowerCase() === "you") return challenge.doneDays;
  const score = challenge.scores[name];
  return typeof score === "number" ? score : null;
}

function endMeta(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const weekday = weekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${weekday}, ${months[month - 1]} ${day}`;
}

function currentStreak(log: string[], today: string, start: string) {
  const has = new Set(log);
  let cursor = has.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (cursor >= start && has.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function ranked(rows: { name: string; days: number | null }[]) {
  let rank = 1;
  return rows.map((row, index) => {
    if (index > 0 && (row.days ?? -1) < (rows[index - 1].days ?? -1)) rank = index + 1;
    const tied = rows.filter((item) => item.days === row.days).length > 1;
    return { ...row, rank, tied };
  });
}

export default function ChallengeDetail({
  data,
  challenge,
  today,
  copied,
  onBack,
  onChange,
  onCopy,
  onEdit,
  onEnd,
}: {
  data: DashData;
  challenge: Challenge;
  today: string;
  copied: boolean;
  onBack: () => void;
  onChange: (next: DashData) => void;
  onCopy: () => void;
  onEdit: () => void;
  onEnd: () => void;
}) {
  const [handle, setHandle] = useState("");
  const [inviting, setInviting] = useState(false);
  useEffect(() => {
    if (!inviting) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setInviting(false);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [inviting]);
  const [ending, setEnding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [nudged, setNudged] = useState<string[]>([]);
  const [cheers, setCheers] = useState<Record<string, { fire: boolean; clap: boolean }>>({});
  useEffect(() => {
    setMenuOpen(false);
    setEnding(false);
    setInviting(false);
    setShared(false);
  }, [challenge.id]);
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape" || inviting) return;
      event.preventDefault();
      setMenuOpen(false);
      setEnding(false);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [menuOpen, inviting]);
  const habit = data.habits.find((item) => item.id === challenge.habitId);
  const habitName = habit ? habitLabel(habit.name) : "Any habit";
  const end = addDays(challenge.startedOn, Math.max(challenge.days, 1) - 1);
  const elapsed = today < challenge.startedOn ? 0 : diffDays(challenge.startedOn, today > end ? end : today) + 1;
  const dayNumber = today < challenge.startedOn ? 0 : Math.min(challenge.days, diffDays(challenge.startedOn, today) + 1);
  const left = Math.max(0, diffDays(today, end));
  const logged = challenge.log.includes(today);
  const board = ranked(
    challenge.people
      .map((name) => ({ name, days: daysFor(challenge, name) }))
      .sort((a, b) => (b.days ?? -1) - (a.days ?? -1) || a.name.localeCompare(b.name)),
  );
  const you = board.find((row) => row.name.toLowerCase() === "you");
  const checkedDays = new Set(challenge.log);
  const here = (name: string) => (name.toLowerCase() === "you" ? logged : (challenge.scores[name] ?? 0) >= elapsed && elapsed > 0);
  const checkedCount = challenge.people.filter((name) => here(name)).length;
  const allIn = challenge.people.length > 0 && checkedCount === challenge.people.length;
  const streak = currentStreak(challenge.log, today, challenge.startedOn);
  const pct = challenge.days ? Math.round((Math.min(challenge.doneDays, challenge.days) / challenge.days) * 100) : 0;
  const finished = challenge.doneDays >= challenge.days;
  let missed = false;
  for (let index = 0; index < Math.max(0, (today < challenge.startedOn ? 0 : Math.min(dayNumber, challenge.days)) - (logged ? 0 : 1)); index += 1) {
    if (!checkedDays.has(addDays(challenge.startedOn, index)) && addDays(challenge.startedOn, index) < today) missed = true;
  }
  const toGo = Math.max(0, challenge.days - challenge.doneDays);
  const leftLabel = today > end ? "Finished" : left === 0 ? "Last day" : `${left} ${left === 1 ? "day" : "days"} left`;
  const halfway = Math.ceil(challenge.days / 2);

  function patch(next: Challenge) {
    onChange({ ...data, challenges: data.challenges.map((item) => (item.id === next.id ? next : item)) });
  }

  function checkIn() {
    if (logged || challenge.doneDays >= challenge.days || today > end) return;
    let next = data;
    if (challenge.habitId && !isChecked(data, today, challenge.habitId)) next = toggleCheck(data, today, challenge.habitId);
    const log = [...challenge.log, today].sort();
    onChange({
      ...next,
      challenges: next.challenges.map((item) => (item.id === challenge.id ? { ...item, log, doneDays: log.length, lastCheck: today } : item)),
    });
  }

  function invite(event: FormEvent) {
    event.preventDefault();
    const name = handle.trim().replace(/^@/, "");
    if (!name || challenge.invited.some((item) => item.toLowerCase() === name.toLowerCase()) || challenge.people.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setHandle("");
      return;
    }
    patch({ ...challenge, invited: [...challenge.invited, name] });
    setHandle("");
  }

  function shareProgress() {
    const line = `${challenge.name}: ${challenge.doneDays} of ${challenge.days} days (${pct}%).`;
    void navigator.clipboard?.writeText(line).then(() => setShared(true)).catch(() => setShared(false));
  }

  function toggleCheer(id: string, kind: "fire" | "clap") {
    setCheers((current) => {
      const row = current[id] ?? { fire: false, clap: false };
      return { ...current, [id]: { ...row, [kind]: !row[kind] } };
    });
  }

  function removePerson(name: string) {
    const scores = { ...challenge.scores };
    delete scores[name];
    patch({
      ...challenge,
      people: challenge.people.filter((item) => item !== name),
      invited: challenge.invited.filter((item) => item !== name),
      scores,
    });
  }

  const note = finished
    ? "Look what you built together."
    : logged
      ? "You're done for today."
      : left === 0
        ? "One more day. Make it count."
        : missed
          ? "A fresh start is one check-in away."
          : null;

  return (
    <div className="grid gap-5">
      <style>{`
        @keyframes cd-pulse { 0%, 100% { box-shadow: 0 0 0 0 #fde047; } 50% { box-shadow: 0 0 0 3px #fde047; } }
        .cd-today { animation: cd-pulse 1.6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .cd-today { animation: none; } }
        @media (hover: hover) {
          .cd-member .cd-remove { opacity: 0; }
          .cd-member:hover .cd-remove, .cd-member:focus-within .cd-remove { opacity: 1; }
        }
        .heytick-app .os-window.challenge-open { overflow: visible; }
      `}</style>
      <Window className="challenge-open w-full">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">{challenge.name}</h1>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={onBack}>
              ← Challenges
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1c1917] bg-white px-2.5 py-0.5 text-[12px]" style={{ fontWeight: 700 }}>
              {challenge.visibility === "private" ? <LockIcon /> : <GlobeIcon />}
              {challenge.visibility === "private" ? "Private" : "Public"}
            </span>
            {challenge.host ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 text-[12px]" style={{ fontWeight: 700 }}>
                <CrownIcon />
                You&apos;re hosting
              </span>
            ) : null}
            {logged && !finished ? (
              <span className="rounded-md border-2 border-[#1c1917] bg-[#22c55e] px-2 py-1 text-[13px]" style={{ fontWeight: 700 }}>+1 day</span>
            ) : challenge.joined ? (
              <button type="button" disabled={finished || today > end} className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={checkIn}>
                Check in today
              </button>
            ) : null}
            <div className="relative">
              <button type="button" aria-label="Challenge menu" aria-expanded={menuOpen} className="px-1 text-[16px] tracking-widest text-[#a8a29e]" onClick={() => { setEnding(false); setMenuOpen((open) => !open); }}>
                ···
              </button>
              {menuOpen ? (
                <button type="button" aria-label="Close challenge menu" className="fixed inset-0 z-10 cursor-default" onClick={() => { setMenuOpen(false); setEnding(false); }} />
              ) : null}
              {menuOpen ? (
                <div className="absolute right-0 top-8 z-20 w-56 overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white py-1 shadow-[4px_4px_0_#1c1917]">
                  {ending ? (
                    <>
                      <p className="px-3 py-2 text-[13px] text-[#444]">End this challenge? It leaves this device.</p>
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]" onClick={() => setEnding(false)}>Cancel</button>
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] text-[#dc2626] hover:bg-[#faf9f6]" onClick={onEnd}>End challenge</button>
                    </>
                  ) : (
                    <>
                      {challenge.host ? <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]" onClick={() => { setMenuOpen(false); onEdit(); }}>Edit challenge</button> : null}
                      <button type="button" className="block w-full px-3 py-2 text-left text-[13px] hover:bg-[#faf9f6]" onClick={shareProgress}>{shared ? "Copied" : "Share progress"}</button>
                      {challenge.host ? <button type="button" className="block w-full px-3 py-2 text-left text-[13px] text-[#dc2626] hover:bg-[#faf9f6]" onClick={() => setEnding(true)}>End challenge</button> : null}
                    </>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <p className="mt-2 max-w-xl text-[15px] text-[#444]">{challenge.goal || "Show up for the habit you picked."}</p>
        <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">
          {challenge.days}-day challenge · Day {Math.max(dayNumber, 1)} · {habitName} · {leftLabel} · Ends {endMeta(end)}
        </p>
        {allIn ? <p className="mt-4 rounded-xl border-2 border-[#1c1917] bg-[#22c55e] px-3 py-2 text-[14px]" style={{ fontWeight: 700 }}>The whole crew showed up today!</p> : null}
        {note ? <p className="mt-4 rounded-xl border-2 border-[#1c1917] bg-[#fffbe6] px-3 py-2 text-[14px]">{note}</p> : null}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat hot value={`${streak} ${streak === 1 ? "day" : "days"}`} label="Current streak" hint={streak > 0 ? "In a row" : "Check in to start"} />
          <Stat value={you ? `#${you.rank}` : "—"} label="Rank" hint={you?.tied ? "Shared" : you ? `of ${challenge.people.length}` : undefined} />
          <Stat value={`${checkedCount} / ${challenge.people.length}`} label="Checked in today" hint={allIn ? "Whole crew" : "Still open"} />
          <Stat value={toGo === 0 ? `${challenge.days}/${challenge.days}` : `${toGo} more`} label="To finish" hint={toGo === 0 ? "Perfect" : `for a perfect ${challenge.days}/${challenge.days}`} />
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
          <div className="h-full bg-[#fde047]" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 font-mono-retro text-[12px] text-[#6b6862]">{pct}% complete · {challenge.doneDays} of {challenge.days} days</p>
      </Window>

      <Window className="w-full">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="tracking-tight text-[#1c1917]" style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.1 }}>The journey</h2>
          <p className="flex flex-wrap gap-3 font-mono-retro text-[11px] text-[#6b6862]">
            <span>Green completed</span>
            <span>Yellow still open</span>
            <span>Ring halfway</span>
            <span>Bar on the last day</span>
          </p>
        </div>
        <div className="mt-3 grid grid-cols-[repeat(10,minmax(0,1fr))] gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]" aria-label={`Your ${challenge.days} days`}>
              {Array.from({ length: challenge.days }, (_, index) => {
                const iso = addDays(challenge.startedOn, index);
                const isToday = iso === today;
                const future = iso > today;
                const done = checkedDays.has(iso);
                const waiting = isToday && !done;
                const day = index + 1;
                const mark = day === challenge.days ? "finish" : day === halfway ? "halfway" : "";
                const state = future ? "upcoming" : done ? "completed" : waiting ? "today" : "missed";
                return (
                  <span
                    key={iso}
                    title={`Day ${day}, ${state}${mark ? `, ${mark}` : ""}`}
                    aria-label={`Day ${day}, ${state}${mark ? `, ${mark}` : ""}`}
                    className={`grid aspect-square place-items-center rounded-md border-2 text-[12px] sm:text-[13px] ${waiting ? "cd-today border-[#1c1917] bg-[#fde047]" : done ? "border-[#1c1917] bg-[#22c55e]" : future ? "border-dashed border-[#1c1917] bg-[#faf9f6] text-[#6b6862]" : "border-[#1c1917] bg-white"} ${done && isToday ? "shadow-[inset_0_0_0_1px_#1c1917]" : ""} ${mark === "halfway" ? "ring-2 ring-[#1c1917] ring-offset-1" : ""} ${mark === "finish" ? "shadow-[inset_0_-3px_0_#1c1917]" : ""}`}
                    style={{ fontWeight: 700 }}
                  >
                    {day}
                  </span>
                );
              })}
        </div>
      </Window>

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <Window className="flex h-full flex-col" bodyClassName="flex min-h-0 flex-1 flex-col">
            <h2 className="flex items-baseline gap-2 tracking-tight text-[#1c1917]" style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.1 }}>
              The leaderboard
              <span className="font-normal text-[#a8a29e]" style={{ fontSize: 15, fontWeight: 400 }}>{challenge.people.length}</span>
            </h2>
          <ol className="-mx-4 mt-3 sm:-mx-5">
              {board.map((row) => {
                const yours = row.name.toLowerCase() === "you";
                const checked = here(row.name);
                return (
                  <li key={row.name} className={`flex items-center gap-3 border-b-2 border-[#1c1917] px-4 py-2.5 last:border-b-0 sm:px-5 ${row.rank === 1 ? "bg-[#fde047]" : "bg-white"}`}>
                    <span className="w-14 shrink-0 font-mono-retro text-[13px]" style={{ fontWeight: 700 }}>#{row.rank}{row.tied ? " tie" : ""}</span>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#1c1917] text-[12px] ${yours ? "bg-[#fde047]" : "bg-white"}`} style={{ fontWeight: 700 }}>{initials(row.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]" style={{ fontWeight: 700 }}>{row.name}</span>
                      <span className="text-[13px] text-[#444]">{row.days ?? 0}/{challenge.days} days · {checked ? "Checked in today" : "Yet to check in"}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
            {board.some((row) => row.tied) ? <p className="mt-3 font-mono-retro text-[11px] text-[#6b6862]">Same number of days shares a rank. The next place skips ahead.</p> : null}
        </Window>

        <Window className="flex h-full flex-col" bodyClassName="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="tracking-tight text-[#1c1917]" style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.1 }}>Crew</h2>
              {challenge.host ? (
                <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px]" style={{ fontWeight: 700 }} onClick={() => setInviting(true)}>
                  Invite a friend
                </button>
              ) : null}
            </div>
            {allIn ? <p className="mt-3 rounded-xl border-2 border-[#1c1917] bg-[#22c55e] px-3 py-2 text-[14px]" style={{ fontWeight: 700 }}>Everyone&apos;s checked in</p> : null}
            <ul className="-mx-4 mt-3 sm:-mx-5">
              {board.map((row) => {
                const yours = row.name.toLowerCase() === "you";
                const checked = here(row.name);
                const sent = nudged.includes(row.name);
                return (
                  <li key={row.name} className="cd-member flex items-center gap-3 border-b-2 border-[#1c1917] px-4 py-2.5 last:border-b-0 sm:px-5">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#1c1917] text-[12px] ${yours ? "bg-[#fde047]" : "bg-white"}`} style={{ fontWeight: 700 }}>{initials(row.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]" style={{ fontWeight: 700 }}>{row.name}</span>
                      <span className="text-[13px] text-[#444]">{checked ? "Checked in today" : "Yet to check in"}</span>
                    </span>
                    {!allIn && !checked && !yours ? (
                      <button type="button" className="rounded-full border-2 border-[#1c1917] bg-white px-2.5 py-0.5 text-[12px]" style={{ fontWeight: 700 }} onClick={() => setNudged((current) => current.includes(row.name) ? current : [...current, row.name])}>
                        {sent ? "Nudged" : "Nudge"}
                      </button>
                    ) : null}
                    {challenge.host && !yours ? (
                      <button type="button" className="cd-remove rounded-full border-2 border-[#1c1917] bg-white px-2 py-0.5 text-[12px] text-[#dc2626]" style={{ fontWeight: 700 }} onClick={() => removePerson(row.name)}>
                        Remove
                      </button>
                    ) : null}
                  </li>
                );
              })}
              {challenge.invited.map((name) => (
                <li key={`invited-${name}`} className="cd-member flex items-center gap-3 border-b-2 border-dashed border-[#1c1917] px-4 py-2.5 last:border-b-0 sm:px-5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-dashed border-[#1c1917] text-[12px]" style={{ fontWeight: 700 }}>{initials(name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px]" style={{ fontWeight: 700 }}>@{name}</span>
                    <span className="font-mono-retro text-[11px] text-[#6b6862]">Invited</span>
                  </span>
                  {challenge.host ? (
                    <button type="button" className="cd-remove rounded-full border-2 border-[#1c1917] bg-white px-2 py-0.5 text-[12px] text-[#dc2626]" style={{ fontWeight: 700 }} onClick={() => removePerson(name)}>
                      Remove
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
        </Window>
      </div>

      <Window className="w-full">
            <h2 className="tracking-tight text-[#1c1917]" style={{ fontSize: 25, fontWeight: 700, lineHeight: 1.1 }}>Crew activity</h2>
            <ul className="-mx-4 mt-3 sm:-mx-5">
              {board.filter((row) => here(row.name)).map((row) => {
                const id = `act-${row.name}`;
                return (
                  <li key={id} className="flex items-center gap-3 border-b-2 border-[#1c1917] px-4 py-2.5 last:border-b-0 sm:px-5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] text-[11px]" style={{ fontWeight: 700 }}>{initials(row.name)}</span>
                    <span className="min-w-0 flex-1 text-[14px]"><span style={{ fontWeight: 700 }}>{row.name}</span> completed day {Math.max(dayNumber, 1)}.</span>
                    <Cheers id={id} cheers={cheers} onToggle={toggleCheer} />
                    <span className="font-mono-retro text-[11px] text-[#6b6862]">Today</span>
                  </li>
                );
              })}
              {nudged.map((name) => (
                <li key={`nudge-${name}`} className="flex items-center gap-3 border-b-2 border-[#1c1917] px-4 py-2.5 last:border-b-0 sm:px-5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#1c1917] bg-white text-[11px]" style={{ fontWeight: 700 }}>{initials(name)}</span>
                  <span className="min-w-0 flex-1 text-[14px]">You nudged {name}.</span>
                  <Cheers id={`nudge-${name}`} cheers={cheers} onToggle={toggleCheer} />
                  <span className="font-mono-retro text-[11px] text-[#6b6862]">Today</span>
                </li>
              ))}
              {!board.some((row) => here(row.name)) && !nudged.length ? <li className="px-4 py-2.5 text-[14px] text-[#6b6862] sm:px-5">Quiet so far today. A check-in gets the crew moving.</li> : null}
            </ul>
      </Window>

      {challenge.host && inviting ? (
        <Sheet title="Invite" barTitle="Invite" iconClose onClose={() => setInviting(false)}>
          <form className="grid gap-3" onSubmit={invite}>
            <label className="grid gap-1 text-[13px] text-[#1c1917]" style={{ fontWeight: 700 }}>
              Invite people
              <span className="flex gap-2 font-normal">
                <input
                  value={handle}
                  aria-label="Username to invite"
                  placeholder="@username"
                  onChange={(event) => setHandle(event.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-[10px] border-2 border-[#1c1917] bg-white px-3 text-[15px] outline-none"
                  style={{ outline: "none", fontWeight: 500 }}
                />
                <button type="submit" className="btn-retro rounded-full bg-[#fde047] px-3 text-[13px]" style={{ fontWeight: 700 }}>
                  Add
                </button>
              </span>
            </label>
            {challenge.visibility === "public" ? <p className="text-[13px] text-[#1c1917]">Anyone can join.</p> : null}
            <div className="flex items-center justify-between gap-2 rounded-[10px] border-2 border-dashed border-[#1c1917] bg-[#faf9f6] px-3 py-2">
              <span className="min-w-0 truncate font-mono-retro text-[11px] text-[#6b6862]">{`/today#challenges/${challenge.id}`}</span>
              <button type="button" className="btn-retro shrink-0 rounded-full bg-white px-2.5 py-1 text-[12px]" style={{ fontWeight: 700 }} onClick={onCopy}>
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
            <p className="text-[12px] text-[#666]">Invites stay on this device until accounts can send them.</p>
          </form>
        </Sheet>
      ) : null}
    </div>
  );
}

function Stat({ value, label, hint, hot = false }: { value: string; label: string; hint?: string; hot?: boolean }) {
  return (
    <div className={`rounded-xl border-2 border-[#1c1917] p-3.5 shadow-[2px_2px_0_#1c1917] ${hot ? "bg-[#fde047]" : "bg-white"}`}>
      <p className={`font-mono-retro text-[11px] uppercase tracking-[0.08em] ${hot ? "text-[#3d3300]" : "text-[#6b6862]"}`}>{label}</p>
      <p className="mt-1 font-semibold tracking-tight text-[38px] leading-[1.15]">{value}</p>
      {hint ? <p className={`mt-0.5 text-[13px] ${hot ? "text-[#3d3300]" : "text-[#6b6862]"}`}>{hint}</p> : null}
    </div>
  );
}

function Cheers({ id, cheers, onToggle }: { id: string; cheers: Record<string, { fire: boolean; clap: boolean }>; onToggle: (id: string, kind: "fire" | "clap") => void }) {
  const row = cheers[id] ?? { fire: false, clap: false };
  return (
    <span className="flex shrink-0 gap-1">
      <button type="button" aria-label="Cheer with fire" aria-pressed={row.fire} className={`grid h-7 w-7 place-items-center rounded-lg border-2 border-[#1c1917] text-[13px] ${row.fire ? "bg-[#fde047]" : "bg-white"}`} onClick={() => onToggle(id, "fire")}>🔥</button>
      <button type="button" aria-label="Cheer with a clap" aria-pressed={row.clap} className={`grid h-7 w-7 place-items-center rounded-lg border-2 border-[#1c1917] text-[13px] ${row.clap ? "bg-[#fde047]" : "bg-white"}`} onClick={() => onToggle(id, "clap")}>👏</button>
    </span>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="#1c1917" strokeWidth="2" />
      <path d="M8 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="#1c1917" strokeWidth="2" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="#1c1917" strokeWidth="2" />
      <path d="M4 12h16M12 4c2.5 2.4 2.5 13.6 0 16M12 4c-2.5 2.4-2.5 13.6 0 16" fill="none" stroke="#1c1917" strokeWidth="2" />
    </svg>
  );
}

function CrownIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M3 17h18L19 8l-5 4-2-6-2 6-5-4-2 9z" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
