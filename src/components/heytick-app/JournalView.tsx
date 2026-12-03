"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { addDays, formatShortDate } from "@/lib/dates";
import { type DashData, type JournalEntry, type JournalMood } from "./store";
import { Window } from "./ui";

const shell = "rail -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1";

const MOODS: { id: JournalMood; label: string; dot: string }[] = [
  { id: "great", label: "Great", dot: "bg-[#22c55e]" },
  { id: "good", label: "Good", dot: "bg-[#34d399]" },
  { id: "okay", label: "Okay", dot: "bg-[#fde047]" },
  { id: "low", label: "Low", dot: "bg-[#fb923c]" },
  { id: "rough", label: "Rough", dot: "bg-[#f87171]" },
];

const JOURNAL_TAGS = ["wins", "ideas", "energy", "focus", "calm", "lessons"];

const EMPTY_ENTRY: JournalEntry = {
  id: "",
  date: "",
  mood: null,
  note: "",
  gratitude: "",
  tags: [],
  updatedAt: "",
};

function newId() {
  return `j-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function clock(stamp: string) {
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date);
}

function hasContent(entry: JournalEntry) {
  return Boolean(entry.mood || entry.note.trim() || entry.gratitude.trim() || entry.tags.length);
}

function sameEntry(a: JournalEntry, b: JournalEntry) {
  return (
    a.mood === b.mood &&
    a.note === b.note &&
    a.gratitude === b.gratitude &&
    a.tags.length === b.tags.length &&
    a.tags.every((tag, index) => tag === b.tags[index])
  );
}

function wordCount(text: string) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatLongDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

function monthTitle(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(year, (month || 1) - 1, 1));
}

function writingStreak(dates: string[], today: string) {
  const saved = new Set(dates);
  let cursor = saved.has(today) ? today : addDays(today, -1);
  if (!saved.has(cursor)) return 0;
  let count = 0;
  while (saved.has(cursor)) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export default function JournalView({
  data,
  today,
  onChange,
  onNote,
  onPro,
}: {
  data: DashData;
  today: string;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string, undo?: () => void) => void;
  onPro: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mode, setMode] = useState<"write" | "view" | "edit">("write");
  const [draft, setDraft] = useState<JournalEntry>(EMPTY_ENTRY);
  const [moodFilter, setMoodFilter] = useState<JournalMood | null>(null);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [thisMonth, setThisMonth] = useState(false);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const editingIdRef = useRef<string | null>(null);

  useEffect(() => {
    const id = editingId;
    if (mode !== "edit" || !id || !hasContent(draft)) return;
    const current = data.journal?.[id];
    if (current && sameEntry(current, draft)) return;
    const timer = window.setTimeout(() => {
      onChange((latest) => {
        const prev = latest.journal?.[id];
        if (prev && sameEntry(prev, draft)) return latest;
        const now = new Date().toISOString();
        return {
          ...latest,
          journal: {
            ...(latest.journal || {}),
            [id]: {
              id,
              date: prev?.date || today,
              mood: draft.mood,
              note: draft.note,
              gratitude: draft.gratitude,
              tags: draft.tags,
              createdAt: prev?.createdAt || now,
              updatedAt: now,
            },
          },
        };
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [data, draft, editingId, mode, onChange, today]);

  useLayoutEffect(() => {
    const field = noteRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = `${Math.max(field.scrollHeight, 168)}px`;
  }, [draft.note]);

  function writeEntry(id: string, entry: JournalEntry) {
    const now = new Date().toISOString();
    onChange((latest) => {
      const prev = latest.journal?.[id];
      return {
        ...latest,
        journal: {
          ...(latest.journal || {}),
          [id]: {
            id,
            date: prev?.date || today,
            mood: entry.mood,
            note: entry.note,
            gratitude: entry.gratitude,
            tags: entry.tags,
            createdAt: prev?.createdAt || now,
            updatedAt: now,
          },
        },
      };
    });
  }

  function editDraft(next: JournalEntry) {
    if (!editingIdRef.current && hasContent(next)) {
      const id = newId();
      editingIdRef.current = id;
      setEditingId(id);
    }
    setDraft(next);
  }

  function closeComposer() {
    editingIdRef.current = null;
    setEditingId(null);
    setMode("write");
    setDraft(EMPTY_ENTRY);
  }

  function saveAndClose() {
    if (!hasContent(draft)) {
      onNote("Nothing to save yet.");
      return;
    }
    const id = editingIdRef.current || newId();
    writeEntry(id, draft);
    closeComposer();
    onNote("Saved.");
  }

  function startNew() {
    if (mode === "write" && !editingId && !hasContent(draft)) return;
    if ((mode === "write" || mode === "edit") && editingId && hasContent(draft)) {
      writeEntry(editingId, draft);
      if (mode === "write") onNote("Saved.");
    }
    closeComposer();
  }

  function openEntry(id: string, next: "view" | "edit") {
    const entry = data.journal?.[id];
    if (!entry) return;
    const dirty = Boolean(editingId && (mode === "write" || mode === "edit") && hasContent(draft) && (!data.journal?.[editingId] || !sameEntry(data.journal[editingId], draft)));
    if (dirty && editingId) writeEntry(editingId, draft);
    const opened = editingId === id && dirty
      ? { ...entry, mood: draft.mood, note: draft.note, gratitude: draft.gratitude, tags: [...draft.tags] }
      : entry;
    editingIdRef.current = id;
    setEditingId(id);
    setDraft(opened);
    setMode(next);
  }

  function toggleTag(tag: string) {
    const exists = draft.tags.includes(tag);
    editDraft({
      ...draft,
      tags: exists ? draft.tags.filter((item) => item !== tag) : [...draft.tags, tag],
    });
  }

  function removeEntry() {
    const removedId = editingId;
    const removed = removedId ? data.journal?.[removedId] : undefined;
    if (!removedId || !removed) return;
    onChange((latest) => {
      if (!latest.journal?.[removedId]) return latest;
      const nextJournal = { ...latest.journal };
      delete nextJournal[removedId];
      return { ...latest, journal: nextJournal };
    });
    closeComposer();
    onNote("Entry deleted.", () => {
      onChange((latest) => ({
        ...latest,
        journal: { ...(latest.journal || {}), [removed.id]: removed },
      }));
    });
  }

  const entries = useMemo(
    () =>
      Object.values(data.journal || {})
        .filter((entry) => hasContent(entry))
        .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || b.updatedAt).localeCompare(a.createdAt || a.updatedAt)),
    [data.journal],
  );

  const filtered = entries.filter((entry) => {
    if (thisMonth && !entry.date.startsWith(today.slice(0, 7))) return false;
    if (moodFilter && entry.mood !== moodFilter) return false;
    if (tagFilter && !entry.tags.includes(tagFilter)) return false;
    return true;
  });

  const groups: { title: string; rows: JournalEntry[] }[] = [];
  for (const entry of filtered) {
    const title = monthTitle(entry.date);
    const last = groups[groups.length - 1];
    if (last && last.title === title) last.rows.push(entry);
    else groups.push({ title, rows: [entry] });
  }

  const dayKey = today.slice(5);
  const onThisDay = entries.filter((entry) => entry.date !== today && entry.date.slice(5) === dayKey).length;
  const streak = writingStreak(entries.map((entry) => entry.date), today);
  const words = entries.reduce((total, entry) => total + wordCount(`${entry.note} ${entry.gratitude}`), 0);
  const stored = editingId ? data.journal?.[editingId] : undefined;
  const clean = stored ? sameEntry(stored, draft) : !hasContent(draft);
  const savedLabel = !hasContent(draft) ? "Saved on this device" : !clean ? "Saving…" : "Saved just now";
  const headingDate = stored?.date || today;
  const modeLabel = mode === "view" ? `Viewing ${formatShortDate(headingDate)}` : mode === "edit" ? `Editing ${formatShortDate(headingDate)}` : "New entry";
  const reading = mode === "view" && stored ? (draft.id === stored.id ? draft : stored) : null;

  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Journal</h1>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.8fr)]">
        <section className="flex flex-col gap-4 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917]">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#1c1917]/10 pb-3">
            <div>
              <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">{formatLongDate(headingDate)}</h2>
              <p className="mt-1 text-[13px] text-[#57534e]">
                {modeLabel}
                {mode === "view" ? null : (
                  <>
                    <span className="text-[#a8a29e]"> · </span>
                    {savedLabel}
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {reading ? (
                <button
                  type="button"
                  onClick={() => openEntry(reading.id, "edit")}
                  className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
                >
                  Edit
                </button>
              ) : null}
              {stored ? (
                <button
                  type="button"
                  onClick={removeEntry}
                  className="btn-retro rounded-xl bg-white px-3.5 py-2 text-[13px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                >
                  Delete
                </button>
              ) : null}
              <button
                type="button"
                className="btn-retro rounded-xl bg-[#fde047] px-3.5 py-2 text-[13px] font-bold text-[#1c1917] disabled:cursor-default disabled:opacity-45"
                disabled={mode === "write" && !editingId && !hasContent(draft)}
                onClick={startNew}
              >
                New entry
              </button>
            </div>
          </div>

          {reading ? (
            <div className="grid gap-4">
              {reading.mood || reading.tags.length ? (
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  {reading.mood ? (
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1c1917]">
                      <span className={`h-2.5 w-2.5 rounded-full border border-[#1c1917] ${MOODS.find((item) => item.id === reading.mood)?.dot || "bg-white"}`} aria-hidden="true" />
                      {MOODS.find((item) => item.id === reading.mood)?.label}
                    </span>
                  ) : null}
                  {reading.tags.map((tag) => (
                    <span key={tag} className="font-mono-retro text-[11px] font-bold text-[#57534e]">#{tag}</span>
                  ))}
                </p>
              ) : null}
              {reading.gratitude.trim() ? (
                <p className="text-[14px] text-[#44403c]">
                  <span className="font-bold text-[#1c1917]">Grateful for </span>
                  {reading.gratitude}
                </p>
              ) : null}
              {reading.note.trim() ? <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[#1c1917]">{reading.note}</p> : null}
            </div>
          ) : (
          <div className="grid gap-4">
          <div className="grid gap-1.5">
            <span className="text-[12px] font-bold text-[#1c1917]">How did today feel?</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Mood">
                {MOODS.map((mood) => {
                  const active = draft.mood === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => editDraft({ ...draft, mood: active ? null : mood.id })}
                      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[12px] font-bold transition ${
                        active
                          ? "border-[#1c1917] bg-[#fde047] text-[#1c1917] shadow-[2px_2px_0_#1c1917]"
                          : "border-[#d6d3cd] bg-white text-[#57534e] hover:border-[#1c1917] hover:text-[#1c1917]"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${mood.dot}`} aria-hidden="true" />
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tags">
                {JOURNAL_TAGS.map((tag) => {
                  const active = draft.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTag(tag)}
                      className={`rounded-full border-2 px-3 py-1 font-mono-retro text-[11px] font-bold transition ${
                        active
                          ? "border-[#1c1917] bg-[#1c1917] text-[#fde047]"
                          : "border-[#d6d3cd] bg-white text-[#57534e] hover:border-[#1c1917] hover:text-[#1c1917]"
                      }`}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <label className="grid gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1c1917]">
              <span className="h-2 w-2 rounded-full bg-[#fde047] ring-1 ring-[#1c1917]" aria-hidden="true" />
              One thing I&apos;m grateful for
            </span>
            <input
              value={draft.gratitude}
              onChange={(event) => editDraft({ ...draft, gratitude: event.target.value })}
              placeholder="A person, quiet moment, or tiny comfort..."
              className="rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2 text-[14px] text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
              style={{ outline: "none" }}
            />
          </label>

          <label className="grid gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1c1917]">
              <span className="h-2 w-2 rounded-full bg-[#34d399]" aria-hidden="true" />
              Note for the day
            </span>
            <textarea
              ref={noteRef}
              value={draft.note}
              onChange={(event) => editDraft({ ...draft, note: event.target.value })}
              rows={6}
              placeholder="What's on your mind today? A small win, a thought, or how the day felt..."
              className="min-h-[168px] resize-none overflow-hidden rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
              style={{ outline: "none" }}
            />
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t-2 border-[#1c1917]/10 pt-3">
            <button
              type="button"
              onClick={saveAndClose}
              className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]"
            >
              Done
            </button>
          </div>
          </div>
          )}
        </section>

        <section className="rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917]">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Entries</h2>
            <p className="text-right font-mono-retro text-[11px] font-bold leading-snug text-[#78716c]">
              {entries.length} {entries.length === 1 ? "entry" : "entries"}
              <span className="text-[#d6d3cd]"> · </span>
              {streak} day streak
              <span className="text-[#d6d3cd]"> · </span>
              {words} {words === 1 ? "word" : "words"}
            </p>
          </div>

          <button
            type="button"
            onClick={onPro}
            className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border-2 border-[#1c1917] bg-[#fafaf9] px-3 py-2 text-left"
          >
            <span className="text-[13px] text-[#a8a29e]">Search notes, gratitude, tags</span>
            <span className="rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#1c1917]">Pro</span>
          </button>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={thisMonth}
              onClick={() => setThisMonth((value) => !value)}
              className={`rounded-full border-2 px-2.5 py-1 font-mono-retro text-[10px] font-bold ${
                thisMonth ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#e7e5e4] bg-white text-[#57534e]"
              }`}
            >
              This month
            </button>
            {MOODS.map((mood) => {
              const active = moodFilter === mood.id;
              return (
                <button
                  key={mood.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMoodFilter(active ? null : mood.id)}
                  className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-1 font-mono-retro text-[10px] font-bold ${
                    active ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#e7e5e4] bg-white text-[#57534e]"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${mood.dot}`} aria-hidden="true" />
                  {mood.label}
                </button>
              );
            })}
            {JOURNAL_TAGS.map((tag) => {
              const active = tagFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTagFilter(active ? null : tag)}
                  className={`rounded-full border-2 px-2.5 py-1 font-mono-retro text-[10px] font-bold ${
                    active ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#e7e5e4] bg-white text-[#57534e]"
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>

          {onThisDay ? (
            <button
              type="button"
              onClick={onPro}
              className="mt-3 w-full rounded-xl border-2 border-[#1c1917] bg-[#fffbeb] px-3 py-2.5 text-left"
            >
              <span className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.08em] text-[#78716c]">On this day</span>
              <span className="mt-1 block text-[13px] font-semibold text-[#1c1917]">
                {onThisDay} earlier {onThisDay === 1 ? "entry" : "entries"} from this date
              </span>
              <span className="mt-0.5 block text-[12px] text-[#78716c]">Reading them back is on Pro.</span>
            </button>
          ) : null}

          {entries.length ? (
            filtered.length ? (
              <div className="mt-4 grid gap-4">
                {groups.map((group) => (
                  <div key={group.title}>
                    <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">{group.title}</p>
                    <ul className="mt-2 grid gap-1.5">
                      {group.rows.map((entry) => {
                        const selected = entry.id === editingId && mode !== "write";
                        const mood = MOODS.find((item) => item.id === entry.mood);
                        const preview = entry.note.trim() || entry.gratitude.trim() || "Tagged entry";
                        const when = clock(entry.createdAt || entry.updatedAt);
                        return (
                          <li key={entry.id} className={`rounded-xl border-2 transition ${selected ? "border-[#1c1917] bg-[#fde047]" : "border-[#e7e5e4] bg-[#fafaf9]"}`}>
                            <button type="button" onClick={() => openEntry(entry.id, "view")} className="w-full px-3 py-2.5 text-left">
                              <span className="flex items-center gap-2">
                                <span className={`h-2.5 w-2.5 shrink-0 rounded-full border border-[#1c1917] ${mood ? mood.dot : "bg-white"}`} aria-hidden="true" />
                                <span className="font-mono-retro text-[11px] font-bold text-[#1c1917]">
                                  {entry.date === today ? `Today · ${formatShortDate(entry.date)}` : formatShortDate(entry.date)}
                                  {when ? ` · ${when}` : ""}
                                </span>
                              </span>
                              <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#44403c]">{preview}</p>
                              {entry.tags.length ? (
                                <p className="mt-1 font-mono-retro text-[10px] font-bold text-[#57534e]">
                                  {entry.tags.map((tag) => `#${tag}`).join(" ")}
                                </p>
                              ) : null}
                            </button>
                            <div className="flex gap-1.5 px-3 pb-2.5">
                              <button
                                type="button"
                                onClick={() => openEntry(entry.id, "view")}
                                className="btn-retro rounded-lg bg-white px-2.5 py-1 text-[12px] font-bold text-[#1c1917] hover:bg-[#f5f5f4]"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => openEntry(entry.id, "edit")}
                                className="btn-retro rounded-lg bg-[#fde047] px-2.5 py-1 text-[12px] font-bold text-[#1c1917]"
                              >
                                Edit
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[13px] text-[#78716c]">No entries match these filters.</p>
            )
          ) : (
            <div className="mt-4 rounded-xl border-2 border-dashed border-[#d6d3cd] bg-[#fafaf9] px-4 py-6 text-center">
              <p className="text-[13px] font-semibold text-[#57534e]">No journal entries yet.</p>
              <p className="mt-1 text-[12px] text-[#78716c]">Write a line on the left and it will show up here.</p>
            </div>
          )}
        </section>
      </div>
    </Window>
  );
}
