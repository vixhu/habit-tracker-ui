import HabitMark from "@/components/HabitMark";
import { isQuantityHabit, slotLabel } from "@/lib/habits";
import type { TodayHabit } from "@/lib/types";

export default function HabitRow({
  habit,
  routineName,
  error,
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
  const meta = quantity
    ? `${logged} / ${habit.quantity_target} ${habit.quantity_unit || ""}`.trim()
    : slotLabel(habit.time_slot);

  return (
    <div className="flex items-center gap-3 py-3">
      <HabitMark name={habit.icon} color={habit.color} />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[14px] ${skipped ? "text-text-muted" : "text-text"}`}>{habit.name}</p>
        <p className="mt-1 font-mono text-[12px] leading-[1.5] text-text-muted">{meta}</p>
        {routineName ? <p className="mt-1 text-[12px] text-text-muted">{routineName}</p> : null}
        {error ? <p className="mt-1 text-[12px] text-text">{error}</p> : null}
      </div>
      <div className="flex items-center gap-2">
        {interactive && habit.journal_prompt ? (
          <button type="button" onClick={onNote} className="min-h-11 px-2 text-[14px] text-text">
            note
          </button>
        ) : null}
        {interactive && completion ? (
          <button type="button" onClick={onUndo} className="min-h-11 px-2 text-[14px] text-text">
            Undo
          </button>
        ) : null}
        {interactive && !completion ? (
          <button type="button" onClick={onSkip} className="min-h-11 px-2 text-[14px] text-text-muted">
            Skip
          </button>
        ) : null}
        {quantity ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease"
              disabled={!interactive}
              onClick={() => onQuantity?.(Math.max(0, logged - 1))}
              className="h-11 w-11 rounded-lg border border-border text-[16px]"
            >
              −
            </button>
            <span className="w-8 text-center font-mono text-[12px]">{logged}</span>
            <button
              type="button"
              aria-label="Increase"
              disabled={!interactive}
              onClick={() => onQuantity?.(logged + 1)}
              className="h-11 w-11 rounded-lg border border-border text-[16px]"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            role="checkbox"
            aria-checked={done}
            aria-label={done ? `Mark ${habit.name} not done` : `Mark ${habit.name} done`}
            disabled={!interactive}
            onClick={onToggle}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span
              className={`block h-5 w-5 border ${
                skipped ? "border-dashed border-text-muted bg-white" : done ? "border-primary bg-primary text-on-primary" : "border-border bg-white"
              }`}
              style={{ borderRadius: 6 }}
            >
              {done ? (
                <svg viewBox="0 0 20 20" className="h-full w-full" aria-hidden="true">
                  <path d="M5 10.5 8.2 14 15 6" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              ) : null}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
