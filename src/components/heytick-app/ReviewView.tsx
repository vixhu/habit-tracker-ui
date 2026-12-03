"use client";

import { useEffect, useState } from "react";
import { addDays } from "@/lib/dates";
import { EMPTY_REVIEW, describeWeek, pinForNextWeek, savedReviewCount, weekStartOf } from "./review";
import { type DashData, type WeekReview } from "./store";
import { Window } from "./ui";

const shell = "rail -mb-[2.125rem] flex h-[calc(100dvh-6.375rem)] w-full min-h-0 flex-col md:mb-0 md:h-auto md:min-h-0 md:flex-1";

function savedReview(data: DashData, start: string) {
  return data.reviews?.[start] || EMPTY_REVIEW;
}

export default function ReviewView({
  data,
  today,
  onChange,
  onNote,
  onPro,
}: {
  data: DashData;
  today: string;
  onChange: (recipe: (data: DashData) => DashData) => void;
  onNote: (message: string) => void;
  onPro: () => void;
}) {
  const weekStart = data.settings.weekStart === 0 ? 0 : 1;
  const currentStart = weekStartOf(today, weekStart);
  const [offset, setOffset] = useState(0);
  const start = addDays(currentStart, offset * 7);
  const picture = describeWeek(data, start, today);
  const locked = offset < 0;
  const [draft, setDraft] = useState<WeekReview>(savedReview(data, start));
  const archive = savedReviewCount(data, currentStart);

  useEffect(() => {
    if (locked) return;
    const current = data.reviews?.[start] || EMPTY_REVIEW;
    if (current.well === draft.well && current.block === draft.block && current.focus === draft.focus) return;
    const id = window.setTimeout(() => {
      onChange((latest) => {
        const prev = latest.reviews?.[start] || EMPTY_REVIEW;
        if (prev.well === draft.well && prev.block === draft.block && prev.focus === draft.focus) return latest;
        return { ...latest, reviews: { ...(latest.reviews || {}), [start]: draft } };
      });
    }, 400);
    return () => window.clearTimeout(id);
  }, [data.reviews, draft, locked, onChange, start]);

  function shift(by: number) {
    if (!locked) {
      onChange((latest) => ({ ...latest, reviews: { ...(latest.reviews || {}), [start]: draft } }));
    }
    const next = Math.min(0, offset + by);
    setOffset(next);
    setDraft(savedReview(data, addDays(currentStart, next * 7)));
  }

  function startNextWeek() {
    onChange((latest) => {
      const withNotes = { ...latest, reviews: { ...(latest.reviews || {}), [start]: draft } };
      return pinForNextWeek(withNotes, picture.end).data;
    });
    const result = pinForNextWeek(data, picture.end);
    if (result.full) onNote("Today's focus holds 3. Your focus line is saved.");
    else if (result.pinned) onNote(`Pinned ${result.pinned} task${result.pinned === 1 ? "" : "s"} for next week.`);
    else onNote("Focus saved. No open tasks to pin.");
  }

  return (
    <Window className={shell} bodyClassName="min-h-0 flex-1 overflow-y-auto no-scrollbar">
      <style>{`.heytick-app .rail.os-window { overflow: visible; }`}</style>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Weekly review</h1>
          {!locked && picture.dayOfWeek ? (
            <span className="mt-3 inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-1 font-mono-retro text-[11px] font-bold text-[#1c1917]">
              day {picture.dayOfWeek} of 7
            </span>
          ) : null}
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#1c1917] bg-white p-1.5 shadow-[3px_3px_0_#1c1917]">
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-xl border-2 border-transparent text-[18px] font-bold leading-none text-[#1c1917] transition hover:border-[#1c1917] hover:bg-[#fef9c3]"
            aria-label="Previous week"
            onClick={() => shift(-1)}
          >
            ‹
          </button>
          <span className="px-2 text-[14px] font-bold tracking-tight text-[#1c1917] sm:text-[15px]">{picture.range}</span>
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-xl border-2 border-transparent text-[18px] font-bold leading-none text-[#1c1917] transition hover:border-[#1c1917] hover:bg-[#fef9c3] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-transparent disabled:hover:bg-transparent"
            aria-label="Next week"
            disabled={offset === 0}
            onClick={() => shift(1)}
          >
            ›
          </button>
        </div>
      </div>

      {locked ? (
        <div className="mt-7 max-w-lg rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-6 shadow-[4px_4px_0_#1c1917]">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-0.5 font-mono-retro text-[11px] font-bold text-[#1c1917]">
            Pro archive
          </span>
          <p className="mt-3 font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Past reviews are on Pro.</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#57534e]">
            The current week is free. Older weeks, and the notes you saved for them, stay in the reflection archive.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]" onClick={onPro}>
              See Heytick Pro
            </button>
            <button type="button" className="rounded-xl border-2 border-[#1c1917] bg-white px-4 py-2 text-[13px] font-bold text-[#1c1917] transition hover:bg-[#f5f5f4]" onClick={() => shift(-offset)}>
              Back to this week
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid max-w-2xl gap-5">
          <section className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917]">
            <div className="grid gap-3.5">
              <div className="flex items-center justify-between gap-2 border-b-2 border-[#1c1917]/10 pb-3">
                <div>
                  <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Reflection</h2>
                  <p className="mt-0.5 text-[12px] text-[#78716c]">Three quick notes to close the week.</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1c1917]/20 bg-white px-2.5 py-1 font-mono-retro text-[10px] font-bold uppercase text-[#57534e]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" aria-hidden="true" />
                  Auto-saved
                </span>
              </div>
              <Field dot="bg-[#22c55e]" label="What went well" placeholder="Wins, small streaks, good energy..." value={draft.well} onChange={(well) => setDraft({ ...draft, well })} />
              <Field dot="bg-[#f97316]" label="What got in the way" placeholder="Friction, late nights, blockers..." value={draft.block} onChange={(block) => setDraft({ ...draft, block })} />
              <Field dot="bg-[#eab308]" label="One focus for next week" placeholder="One thing to carry into Monday..." value={draft.focus} onChange={(focus) => setDraft({ ...draft, focus })} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#1c1917]/10 pt-3">
              <span className="text-[12px] text-[#78716c]">Pins top tasks and saves your Monday focus.</span>
              <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]" onClick={startNextWeek}>
                Start next week
              </button>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#1c1917] bg-white px-5 py-3.5 shadow-[3px_3px_0_#1c1917]">
            <p className="text-[13px] text-[#57534e]">
              {archive ? `${archive} saved review${archive === 1 ? "" : "s"} in the archive. ` : ""}
              Past reviews and older reflection notes are on Pro.
            </p>
            <button type="button" className="btn-retro rounded-full bg-[#fde047] px-3.5 py-1 text-[12px] font-bold text-[#1c1917]" onClick={onPro}>
              See Heytick Pro
            </button>
          </div>
        </div>
      )}
    </Window>
  );
}

function Field({
  dot,
  label,
  placeholder,
  value,
  onChange,
}: {
  dot: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1c1917]">
        <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </span>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className="resize-none rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
        style={{ outline: "none" }}
      />
    </label>
  );
}
