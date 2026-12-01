"use client";

import { useEffect, useState } from "react";
import Checkbox from "@/components/ui/Checkbox";
import { isQuantityHabit, slotLabel } from "@/lib/habits";
import type { TodayHabit } from "@/lib/types";

export default function HabitRow({
  habit,
  routineName,
  error,
  streak,
  index = 0,
  onToggle,
  onQuantity,
  onSkip,
  onUndo,
  onNote,
  interactive = true,
}: {
  habit: TodayHabit;
  routineName?: string | null;
  error?: string | null;
  streak?: number | null;
  index?: number;
  onToggle?: () => void;
  onQuantity?: (value: number) => void;
  onSkip?: () => void;
  onUndo?: () => void;
  onNote?: () => void;
  interactive?: boolean;
}) {
  const completion = habit.today_completion;
  const status = completion?.status;
  const skipped = status === "skipped";
  const done = status === "done" || (status === "partial" && habit.progress.done_count > 0);
  const quantity = isQuantityHabit(habit);
  const logged = Number(completion?.quantity_logged ?? habit.progress.quantity_logged ?? 0);
  const target = Number(habit.quantity_target || habit.target_count || 1);
  const ratio = done ? 1 : quantity && target > 0 ? Math.min(logged / target, 1) : 0;
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setWidth(ratio * 100));
    return () => cancelAnimationFrame(frame);
  }, [ratio]);

  return (
    <div className="row-in rounded-[14px] border-2 border-[#1c1917] bg-white px-4 py-3.5 shadow-[3px_3px_0_#1c1917]" style={{ animationDelay: `${index * 40}ms` }}>
      <div className="flex items-center gap-3">
        {quantity ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease"
              disabled={!interactive}
              onClick={() => onQuantity?.(Math.max(0, logged - 1))}
              className="h-7 w-7 rounded-lg border-2 border-[#1c1917] bg-white text-[14px] text-[#1c1917]"
            >
              −
            </button>
            <span className="w-6 text-center font-mono text-[12px] text-text">{logged}</span>
            <button
              type="button"
              aria-label="Increase"
              disabled={!interactive}
              onClick={() => onQuantity?.(logged + 1)}
              className="h-7 w-7 rounded-lg border-2 border-[#1c1917] bg-white text-[14px] text-[#1c1917]"
            >
              +
            </button>
          </div>
        ) : (
          <Checkbox
            checked={done}
            disabled={!interactive}
            label={done ? `Mark ${habit.name} not done` : `Mark ${habit.name} done`}
            onChange={onToggle}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[15px] font-bold ${done || skipped ? "text-stone-400" : "text-[#1c1917]"} ${done ? "line-through decoration-[#1c1917]/40" : ""}`}>
            {habit.name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] lowercase text-stone-500">
            {routineName || slotLabel(habit.time_slot)}
          </p>
          {error ? <p className="mt-1 text-[12px] text-[#a94b34]">{error}</p> : null}
        </div>
        {streak != null ? (
          <span className="rounded-lg border-2 border-[#1c1917] bg-[#fde047] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1c1917]">
            {streak}d
          </span>
        ) : null}
        {interactive ? (
          <div className="flex items-center gap-2 font-mono text-[11px] lowercase text-stone-500">
            {habit.journal_prompt ? (
              <button type="button" onClick={onNote} className="text-text hover:underline">
                Note
              </button>
            ) : null}
            {completion ? (
              <button type="button" onClick={onUndo} className="hover:text-text">
                Undo
              </button>
            ) : (
              <button type="button" onClick={onSkip} className="hover:text-text">
                Skip
              </button>
            )}
          </div>
        ) : null}
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full border-2 border-[#1c1917] bg-stone-100">
        <div className="progress-fill" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
