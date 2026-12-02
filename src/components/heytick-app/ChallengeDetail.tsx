"use client";

import { useState } from "react";
import { addDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type Challenge, type DashData, isChecked, toggleCheck } from "./store";

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

function endStamp(start: string, days: number) {
  const iso = addDays(start, Math.max(days, 1) - 1);
  const [year, month, day] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return `${SHORT_DAYS[utc.getUTCDay()]}, ${SHORT_MONTHS[month - 1]} ${day}, ${year}`;
}

function daysFor(challenge: Challenge, name: string) {
  if (name.toLowerCase() === "you") return challenge.doneDays;
  const score = challenge.scores[name];
  return typeof score === "number" ? score : null;
}

export default function ChallengeDetail({
  data,
  challenge,
  today,
  copied,
  onBack,
  onChange,
  onCopy,
}: {
  data: DashData;
  challenge: Challenge;
  today: string;
  copied: boolean;
  onBack: () => void;
  onChange: (next: DashData) => void;
  onCopy: () => void;
}) {
  const [handle, setHandle] = useState("");
  const habit = data.habits.find((item) => item.id === challenge.habitId);
  const habitName = habit ? habitLabel(habit.name) : "Any habit";
  const checked = challenge.lastCheck === today || (challenge.habitId != null && isChecked(data, today, challenge.habitId));
  const board = challenge.people
    .map((name) => ({ name, days: daysFor(challenge, name) }))
    .sort((a, b) => (b.days ?? -1) - (a.days ?? -1) || a.name.localeCompare(b.name));
  const best = board.reduce((max, row) => Math.max(max, row.days ?? 0), 0);
  const pct = challenge.days ? Math.round((Math.min(challenge.doneDays, challenge.days) / challenge.days) * 100) : 0;

  function checkIn() {
    if (checked || challenge.doneDays >= challenge.days) return;
    let next = data;
    if (challenge.habitId && !isChecked(data, today, challenge.habitId)) next = toggleCheck(data, today, challenge.habitId);
    onChange({
      ...next,
      challenges: next.challenges.map((item) =>
        item.id === challenge.id ? { ...item, doneDays: Math.min(item.days, item.doneDays + 1), lastCheck: today } : item,
      ),
    });
  }

  function invite(event: React.FormEvent) {
    event.preventDefault();
    const name = handle.trim().replace(/^@/, "");
    if (!name || challenge.invited.some((item) => item.toLowerCase() === name.toLowerCase())) {
      setHandle("");
      return;
    }
    onChange({
      ...data,
      challenges: data.challenges.map((item) => (item.id === challenge.id ? { ...item, invited: [...item.invited, name] } : item)),
    });
    setHandle("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
      <div>
        <button type="button" className="font-mono-retro text-[12px] text-[#1c1917] underline" onClick={onBack}>
          Challenges
        </button>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <span className={`inline-flex rounded-full border-2 border-[#1c1917] px-2 py-0.5 font-mono-retro text-[10px] uppercase ${challenge.visibility === "public" ? "bg-[#fde047]" : "bg-[#faf9f6]"}`}>
              {challenge.visibility}
            </span>
            <h1 className="mt-2 font-semibold tracking-tight text-4xl leading-[1.15]">{challenge.name}</h1>
            <p className="mt-2 max-w-xl text-[15px] text-[#444]">{challenge.goal || "Show up for the habit you picked."}</p>
          </div>
          {challenge.joined ? (
            <button
              type="button"
              disabled={checked || challenge.doneDays >= challenge.days}
              className={`btn-retro rounded-full px-3 py-1.5 text-[13px] ${checked || challenge.doneDays >= challenge.days ? "cursor-default bg-white" : "bg-[#fde047]"}`}
              style={{ fontWeight: 700 }}
              onClick={checkIn}
            >
              {checked ? "Checked in today" : "Check in today"}
            </button>
          ) : null}
        </div>
      </div>

      <section className="rounded-xl border-2 border-[#1c1917] bg-white p-4 shadow-[2px_2px_0_#1c1917]">
        <h2 className="text-[16px] font-semibold tracking-tight">Details</h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="font-mono-retro text-[11px] text-[#6b6862]">Habit</dt>
            <dd className="mt-1 text-[15px]" style={{ fontWeight: 700 }}>{habitName}</dd>
          </div>
          <div>
            <dt className="font-mono-retro text-[11px] text-[#6b6862]">Length</dt>
            <dd className="mt-1 text-[15px]" style={{ fontWeight: 700 }}>{challenge.days} days</dd>
          </div>
          <div>
            <dt className="font-mono-retro text-[11px] text-[#6b6862]">Ends</dt>
            <dd className="mt-1 text-[15px]" style={{ fontWeight: 700 }}>{endStamp(today, Math.max(challenge.days - challenge.doneDays, 1))}</dd>
          </div>
          <div>
            <dt className="font-mono-retro text-[11px] text-[#6b6862]">Your progress</dt>
            <dd className="mt-1 text-[15px]" style={{ fontWeight: 700 }}>{challenge.doneDays} of {challenge.days}</dd>
          </div>
        </dl>
        <span className="mt-4 block h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-[#faf9f6]">
          <span className="block h-full bg-[#fde047]" style={{ width: `${pct}%` }} />
        </span>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border-2 border-[#1c1917] bg-white p-4 shadow-[2px_2px_0_#1c1917]">
          <h2 className="text-[16px] font-semibold tracking-tight">Members</h2>
          <p className="mt-1 font-mono-retro text-[11px] text-[#6b6862]">{challenge.people.length} {challenge.people.length === 1 ? "person" : "people"}</p>
          <ul className="mt-3 grid gap-2">
            {challenge.people.map((name) => (
              <li key={name} className="flex items-center gap-2">
                <span className={`grid h-8 w-8 place-items-center rounded-full border-2 border-[#1c1917] text-[11px] ${name.toLowerCase() === "you" ? "bg-[#fde047]" : "bg-white"}`} style={{ fontWeight: 700 }}>
                  {initials(name)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px]" style={{ fontWeight: 700 }}>{name}</span>
                {name.toLowerCase() === "you" && challenge.host ? <span className="font-mono-retro text-[11px] text-[#6b6862]">Host</span> : null}
              </li>
            ))}
            {challenge.invited.map((name) => (
              <li key={`invited-${name}`} className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-dashed border-[#1c1917] text-[11px]" style={{ fontWeight: 700 }}>
                  {initials(name)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px]">@{name}</span>
                <span className="font-mono-retro text-[11px] text-[#6b6862]">Invited</span>
              </li>
            ))}
          </ul>
          {challenge.host ? (
            <form className="mt-4 grid gap-2" onSubmit={invite}>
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
                  <button type="submit" className="btn-retro rounded-full bg-white px-3 text-[13px]" style={{ fontWeight: 700 }}>
                    Add
                  </button>
                </span>
              </label>
              <div className="flex items-center justify-between gap-2 rounded-[10px] border-2 border-dashed border-[#1c1917] bg-[#faf9f6] px-3 py-2">
                <span className="min-w-0 truncate font-mono-retro text-[11px] text-[#6b6862]">{typeof window === "undefined" ? "" : `${window.location.origin}/today#challenges/${challenge.id}`}</span>
                <button type="button" className="btn-retro shrink-0 rounded-full bg-white px-2.5 py-1 text-[12px]" style={{ fontWeight: 700 }} onClick={onCopy}>
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>
              <p className="text-[12px] text-[#666]">Invites stay on this device until accounts can send them.</p>
            </form>
          ) : null}
        </section>

        <section className="rounded-xl border-2 border-[#1c1917] bg-white p-4 shadow-[2px_2px_0_#1c1917]">
          <h2 className="text-[16px] font-semibold tracking-tight">Leaderboard</h2>
          <p className="mt-1 font-mono-retro text-[11px] text-[#6b6862]">Days checked in</p>
          <ol className="mt-3 grid gap-2">
            {board.map((row, index) => (
              <li key={row.name} className={`grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-2 rounded-[10px] border-2 border-[#1c1917] px-2 py-2 ${index === 0 ? "bg-[#fde047]" : "bg-white"}`}>
                <span className="text-center font-mono-retro text-[12px]" style={{ fontWeight: 700 }}>{index + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[14px]" style={{ fontWeight: 700 }}>{row.name}</span>
                  <span className="mt-1 block h-2 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
                    <span className={`block h-full ${index === 0 ? "bg-[#1c1917]" : "bg-[#fde047]"}`} style={{ width: `${best ? Math.round(((row.days ?? 0) / best) * 100) : 0}%` }} />
                  </span>
                </span>
                <span className="font-mono-retro text-[11px]">{row.days == null ? "—" : `${row.days}d`}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
