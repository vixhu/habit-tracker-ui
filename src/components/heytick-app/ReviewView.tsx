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

function deltaLabel(delta: number) {
  if (delta > 0) return `+${delta} vs last week`;
  if (delta < 0) return `−${Math.abs(delta)} vs last week`;
  return "same as last week";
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
      <style>{`
        .heytick-app .rail.os-window { overflow: visible; }
        .rv-bars { display: flex; align-items: stretch; gap: 10px; min-height: 172px; padding-top: 22px; border-bottom: 2px solid #1c1917; background: repeating-linear-gradient(to top, transparent 0 calc(25% - 1px), rgba(28, 25, 23, 0.08) calc(25% - 1px) 25%); }
        .rv-axis { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
        .rv-axis span { flex: 1; min-width: 0; text-align: center; }
        .rv-col { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; flex: 1; min-width: 0; padding: 0; border: 0; background: transparent; cursor: default; }
        .rv-col i { display: block; width: 100%; min-height: 6px; background: #34d399; border: 2px solid #1c1917; border-bottom: 0; border-radius: 8px 8px 0 0; transition: height 0.2s ease, transform 0.15s ease; }
        .rv-col:hover i { transform: translateY(-2px); }
        .rv-col.today i { background: #fde047; }
        .rv-col.future i { background: #fafaf9; border: 2px dashed #d6d3cd; border-bottom: 0; }
      `}</style>

      <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-semibold tracking-tight text-5xl leading-[1.15] text-[#1c1917]">Weekly review</h1>
            {!locked && picture.dayOfWeek ? (
              <span className="mt-3 inline-flex items-center rounded-full border-2 border-[#1c1917] bg-[#fde047] px-2.5 py-1 font-mono-retro text-[11px] font-bold text-[#1c1917]">
                day {picture.dayOfWeek} of 7
              </span>
            ) : null}
            {!locked && !picture.notes.length ? <p className="mt-2 text-[15px] text-[#57534e]">{picture.summary}</p> : null}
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
            <span className="px-2 text-[14px] font-bold tracking-tight text-[#1c1917] sm:text-[15px]">
              {picture.range}
            </span>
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

        {!locked && picture.notes.length ? (
          <div
            className={`mt-4 grid overflow-hidden rounded-2xl border-2 border-[#1c1917] bg-white shadow-[3px_3px_0_#1c1917] ${
              picture.notes.length === 1 ? "sm:grid-cols-1" : picture.notes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}
          >
            {picture.notes.map((note, index) => (
              <div key={note.id} className={`min-w-0 px-4 py-3 ${index ? "border-t-2 border-[#1c1917] sm:border-t-0 sm:border-l-2" : ""}`}>
                <p className="flex items-center gap-1.5 font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#78716c]">
                  <span
                    className={`h-2 w-2 rounded-sm border border-[#1c1917] ${
                      note.id === "slip" ? "bg-[#fdba74]" : note.id === "steady" ? "bg-[#34d399]" : "bg-[#fde047]"
                    }`}
                    aria-hidden="true"
                  />
                  {note.kicker}
                </p>
                <p className="mt-1 text-[16px] font-semibold leading-tight tracking-tight text-[#1c1917]">{note.text}</p>
                {note.detail ? <p className="mt-0.5 text-[12px] text-[#78716c]">{note.detail}</p> : null}
              </div>
            ))}
          </div>
        ) : null}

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
          <div className="mt-6 grid gap-5">
            <div className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4">
              <Stat label="Checks" value={String(picture.checks)} note={deltaLabel(picture.delta)} tone={picture.delta > 0 ? "up" : picture.delta < 0 ? "down" : undefined} />
              <Stat label="Completion" value={picture.completion == null ? "—" : `${picture.completion}%`} note={picture.soFar ? "so far this week" : "this week"} />
              <Stat label="Perfect days" value={String(picture.perfect)} note={`of ${picture.elapsed} day${picture.elapsed === 1 ? "" : "s"} so far`} />
              <Stat label="Streak" value={`${picture.streak}d`} note={`best ${picture.bestStreak}d`} />
            </div>

            <div className="grid items-stretch gap-5 lg:grid-cols-2">
                <section className="flex h-full flex-col justify-between rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917] lg:col-start-1 lg:row-start-1">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">This week</h2>
                        <p className="mt-0.5 text-[12px] text-[#78716c]">Daily habit completion rate</p>
                      </div>
                      <div className="flex items-center gap-3 rounded-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-1 font-mono-retro text-[10px] font-bold text-[#57534e]">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm border border-[#1c1917] bg-[#34d399]" />
                          done
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm border border-[#1c1917] bg-[#fde047]" />
                          today
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#a8a29e] bg-[#fafaf9]" />
                          next
                        </span>
                      </div>
                    </div>

                    <div className="rv-bars mt-4" role="img" aria-label="Daily completion">
                      {picture.days.map((day) => {
                        const pct = Math.round(day.rate * 100);
                        return (
                          <button
                            key={day.date}
                            type="button"
                            title={`${day.label}: ${day.future ? "upcoming" : `${pct}%`}`}
                            className={`rv-col${day.today ? " today" : ""}${day.future ? " future" : ""}`}
                            aria-label={`${day.label}${day.future ? ", not yet" : `, ${pct} percent`}`}
                          >
                            <span className={`font-mono-retro text-[10px] font-bold leading-none ${day.future ? "text-[#a8a29e]" : day.today ? "text-[#1c1917]" : "text-[#57534e]"}`}>
                              {day.future ? "—" : `${pct}%`}
                            </span>
                            <i style={{ height: day.future ? "12%" : `${Math.max(pct, day.rate > 0 ? 10 : 4)}%` }} />
                          </button>
                        );
                      })}
                    </div>

                    <div className="rv-axis font-mono-retro text-[10px] font-bold text-[#44403c]">
                      {picture.days.map((day) => (
                        <span key={day.date} className="flex justify-center">
                          <span className={day.today ? "rounded-md border border-[#1c1917] bg-[#fde047] px-1.5 py-0.5 text-[#1c1917]" : day.future ? "text-[#a8a29e]" : ""}>
                            {day.label}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#efece6] pt-3 text-[12px] text-[#57534e]">
                    <span>
                      {(() => {
                        const elapsedDays = picture.days.filter((day) => !day.future);
                        const bestDay = elapsedDays.reduce<(typeof elapsedDays)[number] | null>(
                          (best, day) => (!best || day.rate > best.rate ? day : best),
                          null,
                        );
                        return bestDay && bestDay.rate > 0
                          ? `Best day: ${bestDay.label} (${Math.round(bestDay.rate * 100)}%)`
                          : "No completed checks yet this week";
                      })()}
                    </span>
                    <span className="font-mono-retro text-[11px] font-bold text-[#1c1917]">
                      {picture.days.filter((day) => !day.future && day.rate > 0).length}/{picture.elapsed} active days
                    </span>
                  </div>
                </section>

                <section className="flex h-full flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917] lg:col-start-1 lg:row-start-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Habits</h2>
                    <span className="font-mono-retro text-[11px] font-bold text-[#78716c]">
                      {picture.habits.length} tracked
                    </span>
                  </div>
                  {picture.habits.length ? (
                    <ul className="mt-3 grid gap-2">
                      {picture.habits.map((habit) => (
                        <li
                          key={habit.id}
                          className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 ${
                            habit.best
                              ? "border-[#1c1917] bg-[#fef9c3]"
                              : habit.slipping
                                ? "border-[#1c1917] bg-[#fff7ed]"
                                : "border-[#e7e5e4] bg-[#fafaf9]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate text-[14px] font-semibold text-[#1c1917]">{habit.name}</span>
                            {habit.best ? (
                              <span className="shrink-0 rounded-full border border-[#1c1917] bg-[#fde047] px-2 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-[#1c1917]">
                                best
                              </span>
                            ) : null}
                            {habit.slipping ? (
                              <span className="shrink-0 rounded-full border border-[#fdba74] bg-white px-2 py-0.5 font-mono-retro text-[10px] font-bold uppercase text-[#9a3412]">
                                slipping
                              </span>
                            ) : null}
                          </div>
                          <span className="shrink-0 font-mono-retro text-[13px] font-bold text-[#1c1917]">
                            {habit.done}/{habit.target}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[14px] text-[#57534e]">Add a habit to see this week.</p>
                  )}
                </section>

                <section className="flex h-full flex-col rounded-2xl border-2 border-[#1c1917] bg-white p-5 shadow-[3px_3px_0_#1c1917] lg:col-start-2 lg:row-start-1">
                  <h2 className="font-semibold tracking-tight text-2xl leading-[1.15] text-[#1c1917]">Tasks &amp; signals</h2>
                  <dl className="mt-3 grid flex-1 items-stretch gap-2.5 sm:grid-cols-2 sm:grid-rows-2">
                    <Count
                      label="Completed"
                      value={picture.tasks.completed.length}
                      tone={picture.tasks.completed.length ? "good" : "neutral"}
                      items={picture.tasks.completed.map((task) => ({ label: task.name }))}
                      emptyText="None completed yet."
                    />
                    <Count
                      label="Overdue"
                      value={picture.tasks.overdue.length}
                      tone={picture.tasks.overdue.length ? "warn" : "neutral"}
                      items={picture.tasks.overdue.map((task) => ({ label: task.name }))}
                      emptyText="All caught up."
                    />
                    <Count
                      label="Skips"
                      value={picture.skipCount}
                      tone="neutral"
                      items={picture.skips.map((row) => ({ label: row.habit, count: row.count }))}
                      emptyText="A skip is a choice, not a miss."
                    />
                    <Count
                      label="Misses"
                      value={picture.missCount}
                      tone={picture.missCount ? "bad" : "neutral"}
                      items={picture.misses.map((row) => ({ label: row.habit, count: row.count }))}
                      emptyText="Nothing missed on the days so far."
                    />
                  </dl>
                </section>

                <section className="flex h-full flex-col justify-between gap-4 rounded-2xl border-2 border-[#1c1917] bg-[#fffbeb] p-5 shadow-[3px_3px_0_#1c1917] lg:col-start-2 lg:row-start-2">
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
                    <Field
                      dot="bg-[#22c55e]"
                      label="What went well"
                      placeholder="Wins, small streaks, good energy..."
                      value={draft.well}
                      onChange={(well) => setDraft({ ...draft, well })}
                    />
                    <Field
                      dot="bg-[#f97316]"
                      label="What got in the way"
                      placeholder="Friction, late nights, blockers..."
                      value={draft.block}
                      onChange={(block) => setDraft({ ...draft, block })}
                    />
                    <Field
                      dot="bg-[#eab308]"
                      label="One focus for next week"
                      placeholder="One thing to carry into Monday..."
                      value={draft.focus}
                      onChange={(focus) => setDraft({ ...draft, focus })}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#1c1917]/10 pt-3">
                    <span className="text-[12px] text-[#78716c]">Pins top tasks &amp; saves your Monday focus.</span>
                    <button
                      type="button"
                      className="btn-retro rounded-xl bg-[#fde047] px-4 py-2 text-[13px] font-bold text-[#1c1917]"
                      onClick={startNextWeek}
                    >
                      Start next week →
                    </button>
                  </div>
                </section>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#1c1917] bg-white px-5 py-3.5 shadow-[3px_3px_0_#1c1917]">
              <p className="text-[13px] text-[#57534e]">
                {archive ? `${archive} saved review${archive === 1 ? "" : "s"} in the archive · ` : ""}
                Past reviews and older reflection notes are on Pro.
              </p>
              <button
                type="button"
                className="btn-retro rounded-full bg-[#fde047] px-3.5 py-1 text-[12px] font-bold text-[#1c1917]"
                onClick={onPro}
              >
                See Heytick Pro
              </button>
            </div>
          </div>
        )}
    </Window>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone?: "up" | "down" }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border-2 border-[#1c1917] bg-white px-4 py-3 shadow-[3px_3px_0_#1c1917]">
      <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">{label}</p>
      <p className="mt-1 font-semibold text-[36px] leading-[1.15] tracking-tight text-[#1c1917]">{value}</p>
      <p className={`mt-auto pt-1.5 text-[13px] font-medium ${tone === "up" ? "text-[#15803d]" : tone === "down" ? "text-[#dc2626]" : "text-[#78716c]"}`}>{note}</p>
    </div>
  );
}

const COUNT_TONE = {
  good: {
    box: "border-[#86efac] bg-[#f0fdf4]",
    badge: "bg-[#bbf7d0] text-[#15803d]",
    chip: "border-[#bbf7d0] bg-white text-[#1c1917]",
    count: "bg-[#dcfce7] text-[#15803d]",
    dot: "bg-[#22c55e]",
  },
  warn: {
    box: "border-[#fdba74] bg-[#fff7ed]",
    badge: "bg-[#fed7aa] text-[#c2410c]",
    chip: "border-[#fed7aa] bg-white text-[#1c1917]",
    count: "bg-[#ffedd5] text-[#c2410c]",
    dot: "bg-[#f97316]",
  },
  bad: {
    box: "border-[#fca5a5] bg-[#fef2f2]",
    badge: "bg-[#fecaca] text-[#b91c1c]",
    chip: "border-[#fecaca] bg-white text-[#1c1917]",
    count: "bg-[#fee2e2] text-[#b91c1c]",
    dot: "bg-[#ef4444]",
  },
  neutral: {
    box: "border-[#e7e5e4] bg-[#fafaf9]",
    badge: "bg-[#e7e5e4] text-[#57534e]",
    chip: "border-[#e7e5e4] bg-white text-[#1c1917]",
    count: "bg-[#f5f5f4] text-[#57534e]",
    dot: "bg-[#a8a29e]",
  },
} as const;

function Count({
  label,
  value,
  tone,
  items,
  emptyText,
}: {
  label: string;
  value: number;
  tone: keyof typeof COUNT_TONE;
  items: { label: string; count?: number }[];
  emptyText: string;
}) {
  const style = COUNT_TONE[tone];
  const shown = items.slice(0, 4);
  const extra = items.length - shown.length;

  return (
    <div className={`flex h-full flex-col rounded-xl border-2 px-3.5 py-3 ${style.box}`}>
      <dt className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534e]">
          <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
          {label}
        </span>
        <span className={`rounded-full px-2 py-0.5 font-mono-retro text-[12px] font-bold leading-none ${style.badge}`}>
          {value}
        </span>
      </dt>
      <dd className="mt-2.5 flex flex-wrap gap-1.5">
        {shown.length ? (
          <>
            {shown.map((item) => (
              <span
                key={item.label}
                className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${style.chip}`}
              >
                <span className="truncate">{item.label}</span>
                {item.count != null ? (
                  <span className={`rounded px-1 font-mono-retro text-[10px] font-bold ${style.count}`}>
                    {item.count}
                  </span>
                ) : null}
              </span>
            ))}
            {extra > 0 ? (
              <span className="inline-flex items-center rounded-full border border-[#d6d3cd] bg-white px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#57534e]">
                +{extra} more
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-[12px] leading-snug text-[#78716c]">{emptyText}</span>
        )}
      </dd>
    </div>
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
        rows={2}
        className="resize-none rounded-xl border-2 border-[#1c1917] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1c1917] placeholder:text-[#a8a29e] transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none"
        style={{ outline: "none" }}
      />
    </label>
  );
}
