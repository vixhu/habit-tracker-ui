import { formatRate } from "@/lib/habits";
import type { AtRiskItem } from "@/lib/types";
import type { WeekCell } from "@/components/ui/WeekGrid";

const DAYS = ["m", "t", "w", "t", "f", "s", "s"];

export default function TodayWindow({
  percent,
  nextName,
  rows,
  best,
  weeklyRate,
  atRisk,
  focusCount = 0,
}: {
  percent: number;
  nextName: string | null;
  rows: { id: number; name: string; cells: WeekCell[] }[];
  best: number;
  weeklyRate: number;
  atRisk: AtRiskItem[];
  focusCount?: number;
}) {
  return (
    <section className="overflow-hidden rounded-[14px] border-2 border-[#1c1917] bg-white shadow-[6px_6px_0_#1c1917]">
      <div className="flex items-center gap-2 border-b-2 border-[#1c1917] bg-[#f5f4f0] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full border border-[#1c1917] bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full border border-[#1c1917] bg-[#fde047]" />
        <span className="h-2.5 w-2.5 rounded-full border border-[#1c1917] bg-emerald-400" />
        <span className="ml-1 font-mono text-[11px] text-stone-600">today.txt</span>
      </div>
      <div className="px-4 py-4">
        <p className="text-[42px] font-extrabold leading-none tracking-[-0.04em]">{percent}%</p>
        <div className="mt-3 h-2 overflow-hidden rounded-full border-2 border-[#1c1917] bg-stone-100">
          <div className="h-full bg-[#fde047]" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 text-[13px] text-stone-600">
          {nextName ? `next up: ${nextName}` : "nothing else due today."}
        </p>
        <p className="mt-4 border-t border-stone-200 pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-stone-500">
          Today&apos;s focus {focusCount}
        </p>
        {rows.length > 0 ? (
          <div className="mt-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone-500">this week</p>
            <div className="mt-2 grid grid-cols-[1fr_repeat(7,14px)] items-center gap-x-1 gap-y-1.5">
              <span />
              {DAYS.map((day, index) => (
                <span key={`${day}-${index}`} className="text-center font-mono text-[10px] text-stone-400">
                  {day}
                </span>
              ))}
              {rows.slice(0, 4).map((row) => (
                <div key={row.id} className="contents">
                  <span className="truncate text-[12px] font-semibold">{row.name}</span>
                  {row.cells.map((cell, index) => (
                    <span
                      key={`${row.id}-${index}`}
                      className={`h-3.5 w-3.5 rounded-[4px] border border-[#1c1917] ${cell === "done" ? "bg-[#fde047]" : "bg-white"}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}
        <p className="mt-4 text-[13px]">
          best streak <strong>{best} days</strong>
          <span className="text-stone-400"> · </span>
          week <strong>{formatRate(weeklyRate)}</strong>
        </p>
        {atRisk.length > 0 ? (
          <p className="mt-2 text-[13px] text-stone-600">
            at risk: {atRisk.slice(0, 3).map((item) => item.title).join(", ")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
