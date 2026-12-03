"use client";

import { useState } from "react";
import { formatShortDate, weekdayIndex } from "@/lib/dates";
import { type DashData, type MoodLog, type MoodScore } from "./store";
import { Window } from "./ui";

const shell = "rail flex w-full min-w-0 max-w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1";
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const SCORES: { score: MoodScore; label: string; fill: string }[] = [
  { score: 0, label: "Rough", fill: "bg-[#fecaca]" },
  { score: 25, label: "Low", fill: "bg-[#fed7aa]" },
  { score: 50, label: "Okay", fill: "bg-[#fde047]" },
  { score: 75, label: "Good", fill: "bg-[#bbf7d0]" },
  { score: 100, label: "Great", fill: "bg-[#86efac]" },
];

function newId() {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function clock(stamp: string) {
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
}

function dayChip(iso: string) {
  return `${SHORT_DAYS[weekdayIndex(iso)]} ${formatShortDate(iso)}`;
}

function monthTitle(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, (month || 1) - 1, 1));
}

function scoreMeta(score: MoodScore) {
  return SCORES.find((item) => item.score === score) || SCORES[2];
}

function logsOf(data: DashData) {
  return Object.values(data.moods || {}).sort((a, b) => (b.at || b.date).localeCompare(a.at || a.date) || b.id.localeCompare(a.id));
}

export default function MoodView({
  data,
  today,
  onChange,
  onNote,
}: {
  data: DashData;
  today: string;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string, undo?: () => void) => void;
}) {
  const [score, setScore] = useState<MoodScore | null>(null);
  const [note, setNote] = useState("");
  const logs = logsOf(data);
  const recent = logs.slice(0, 21);
  const groups: { title: string; rows: MoodLog[] }[] = [];
  for (const log of logs) {
    const title = monthTitle(log.date);
    const last = groups[groups.length - 1];
    if (last && last.title === title) last.rows.push(log);
    else groups.push({ title, rows: [log] });
  }

  function logMood() {
    if (score === null) return;
    const entry: MoodLog = {
      id: newId(),
      date: today,
      score,
      note: note.trim().slice(0, 500),
      at: new Date().toISOString(),
    };
    onChange((latest) => ({ ...latest, moods: { ...(latest.moods || {}), [entry.id]: entry } }));
    setScore(null);
    setNote("");
    onNote("Mood logged.");
  }

  function removeLog(id: string) {
    const removed = data.moods?.[id];
    if (!removed) return;
    onChange((latest) => {
      if (!latest.moods?.[id]) return latest;
      const next = { ...latest.moods };
      delete next[id];
      return { ...latest, moods: next };
    });
    onNote("Mood deleted.", () => {
      onChange((latest) => ({ ...latest, moods: { ...(latest.moods || {}), [removed.id]: removed } }));
    });
  }

  return (
    <Window className={shell} bodyClassName="flex min-h-0 w-full min-w-0 max-w-full flex-1 flex-col overflow-x-hidden overflow-y-auto no-scrollbar [&>*]:min-w-0">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>
      <div className="min-w-0">
        <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] text-[#1c1917] sm:text-5xl">Mood</h1>
        <p className="mt-2 text-[13px] text-[#57534e]">0 is the lowest. 100 is the highest. The note is optional.</p>
      </div>

      <section className="mt-5 shrink-0 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-4 shadow-[3px_3px_0_#1c1917] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="min-w-0 font-semibold tracking-tight text-xl leading-[1.15] text-[#1c1917] sm:text-2xl">Log a mood</h2>
          <span className="font-mono-retro text-[11px] font-bold text-[#78716c]">{dayChip(today)}</span>
        </div>
        <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2" role="radiogroup" aria-label="Mood score">
          {SCORES.map((item) => {
            const selected = score === item.score;
            return (
              <button
                key={item.score}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setScore(item.score)}
                className={`min-w-0 rounded-xl border-2 border-[#1c1917] px-0.5 py-2 text-[#1c1917] transition sm:px-1 ${
                  selected ? `${item.fill} shadow-[2px_2px_0_#1c1917]` : "bg-white hover:bg-[#fafaf9]"
                }`}
              >
                <span className="block text-[16px] font-bold leading-none sm:text-[18px]">{item.score}</span>
                <span className="mt-1 block truncate text-[10px] font-bold sm:text-[11px]">{item.label}</span>
              </button>
            );
          })}
        </div>
        <label className="mt-4 grid gap-1.5">
          <span className="text-[12px] font-bold text-[#1c1917]">Note <span className="font-medium text-[#78716c]">optional</span></span>
          <textarea
            value={note}
            placeholder="What is this mood about?"
            onChange={(event) => setNote(event.target.value.slice(0, 500))}
            rows={2}
            className="resize-none rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
            style={{ outline: "none" }}
          />
        </label>
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            disabled={score === null}
            onClick={logMood}
            className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917] disabled:cursor-default disabled:opacity-45"
          >
            Log mood
          </button>
        </div>
      </section>

      <section className="mt-4 min-w-0 rounded-2xl border-2 border-[#1c1917] bg-white p-4 shadow-[3px_3px_0_#1c1917] sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="min-w-0 font-semibold tracking-tight text-xl leading-[1.15] text-[#1c1917] sm:text-2xl">Mood track</h2>
          <p className="font-mono-retro text-[11px] font-bold text-[#78716c]">
            {logs.length} {logs.length === 1 ? "log" : "logs"}
          </p>
        </div>

        {logs.length ? (
          <>
            <div className="mt-4 flex h-14 w-full min-w-0 items-end gap-0.5 sm:gap-1" aria-hidden="true">
              {recent
                .slice()
                .reverse()
                .map((log) => {
                  const meta = scoreMeta(log.score);
                  const height = 8 + (log.score / 100) * 40;
                  return <span key={log.id} title={`${log.score}`} className={`min-w-1 max-w-2.5 flex-1 rounded-sm border-2 border-[#1c1917] ${meta.fill}`} style={{ height }} />;
                })}
            </div>
            <p className="mt-1 font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">Recent</p>
            <div className="mt-4 grid gap-4">
              {groups.map((group) => (
                <div key={group.title}>
                  <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">{group.title}</p>
                  <ul className="mt-2 grid gap-1.5">
                    {group.rows.map((log) => {
                      const meta = scoreMeta(log.score);
                      const when = clock(log.at);
                      const day = log.date === today ? `Today · ${dayChip(log.date)}` : dayChip(log.date);
                      return (
                        <li key={log.id} className="flex w-full min-w-0 flex-col gap-2 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2.5 shadow-[2px_2px_0_#1c1917] sm:flex-row sm:items-start sm:gap-3">
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-[#1c1917] text-[13px] font-bold text-[#1c1917] ${meta.fill}`}>
                              {log.score}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="font-mono-retro text-[11px] font-bold break-words text-[#1c1917]">
                                {meta.label}
                                <span className="text-[#a8a29e]"> · </span>
                                {day}
                                {when ? ` · ${when}` : ""}
                              </p>
                              <p className={`mt-1 text-[13px] leading-snug break-words ${log.note.trim() ? "text-[#44403c]" : "text-[#a8a29e]"}`}>
                                {log.note.trim() || "No note"}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeLog(log.id)}
                            className="btn-retro shrink-0 self-end rounded-lg bg-white px-2.5 py-1 text-[12px] font-bold text-[#dc2626] hover:bg-[#fef2f2] sm:self-start"
                          >
                            Delete
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl border-2 border-[#1c1917] bg-[#fafaf9] px-4 py-6 text-center shadow-[2px_2px_0_#1c1917]">
            <p className="text-[13px] font-semibold text-[#57534e]">No moods logged yet.</p>
            <p className="mt-1 text-[12px] text-[#78716c]">Pick a score and it will show up here.</p>
          </div>
        )}
      </section>
    </Window>
  );
}
