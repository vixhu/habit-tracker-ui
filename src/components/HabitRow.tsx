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
    <div className="row-in px-4 py-3" style={{ animationDelay: `${index * 40}ms` }}>
      <div className="flex items-center gap-3">
        {quantity ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease"
              disabled={!interactive}
              onClick={() => onQuantity?.(Math.max(0, logged - 1))}
              className="h-7 w-7 border border-border text-[14px] hover:border-text"
            >
              −
            </button>
            <span className="w-6 text-center text-[12px]">{logged}</span>
            <button
              type="button"
              aria-label="Increase"
              disabled={!interactive}
              onClick={() => onQuantity?.(logged + 1)}
              className="h-7 w-7 border border-border text-[14px] hover:border-text"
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
          <p className={`truncate text-[14px] ${done || skipped ? "text-text-muted" : "text-text"} ${done ? "line-through decoration-text-muted" : ""}`}>
            {habit.name}
          </p>
          <p className="mt-0.5 text-[12px] text-text-muted">{routineName || slotLabel(habit.time_slot)}</p>
          {error ? <p className="mt-1 text-[12px] text-text">{error}</p> : null}
        </div>
        {streak != null ? <span className="text-[12px] text-accent">{streak} days</span> : null}
        {interactive ? (
          <div className="flex items-center gap-3 text-[12px] text-text-muted">
            {habit.journal_prompt ? (
              <button type="button" onClick={onNote} className="text-text">
                Note
              </button>
            ) : null}
            {completion ? (
              <button type="button" onClick={onUndo}>
                Undo
              </button>
            ) : (
              <button type="button" onClick={onSkip}>
                Skip
              </button>
            )}
          </div>
        ) : null}
      </div>
      <div className="mt-3 h-0.5 bg-surface-2">
        <div className="progress-fill" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
