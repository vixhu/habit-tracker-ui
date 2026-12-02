import type { WeekCell } from "@/components/ui/WeekGrid";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export default function TodayWindow({
  label,
  percent,
  nextName,
  rows,
  streak,
  best,
  week,
  shields,
  focus,
  running,
  onFreeze,
  onToggleTimer,
  onResetTimer,
}: {
  label: string;
  percent: number;
  nextName: string | null;
  rows: { id: number; name: string; cells: WeekCell[] }[];
  streak: number;
  best: number;
  week: number;
  shields: number;
  focus: string;
  running: boolean;
  onFreeze: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}) {
  return (
    <section className="os-window flex h-auto min-h-0 flex-col overflow-visible lg:h-full">
      <div className="os-titlebar flex shrink-0 items-center gap-2 px-3 py-2">
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-red-400" />
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-yellow-300" />
        <span className="h-3 w-3 rounded-full border border-stone-900 bg-emerald-400" />
      </div>
      <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4 sm:p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="rounded-full border border-[#1c1917]/25 bg-[#faf9f6] px-2.5 py-0.5 font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">
              {label}
            </span>
            <span className="font-mono-retro text-[11px] font-bold text-[#6b6862]">
              {percent === 100 ? "All clear" : "In progress"}
            </span>
          </div>
          <p className="mt-2 text-[44px] font-extrabold leading-none tracking-[-0.04em] text-[#1c1917]">{percent}%</p>
          <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
            <div className="h-full bg-[#fde047] transition-[width] duration-150" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-3 rounded-lg border border-[#1c1917]/15 bg-[#fffbeb] px-2.5 py-1.5 text-[12px] font-medium text-[#1c1917]">
            {nextName ? (
              <>
                <span className="font-mono-retro text-[10px] uppercase tracking-[0.08em] text-[#78716c]">Next up · </span>
                <span className="font-bold">{nextName}</span>
              </>
            ) : (
              "Nothing else due today."
            )}
          </p>
        </div>

        {rows.length > 0 ? (
          <div className="rounded-xl border-2 border-[#1c1917] bg-[#faf9f6] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">This week</p>
              <span className="rounded-full border border-[#1c1917]/25 bg-white px-2 py-0.5 font-mono-retro text-[10px] font-bold text-[#1c1917]">
                {week}%
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-[1fr_repeat(7,16px)] items-center gap-x-1 gap-y-2">
              <span />
              {DAYS.map((day, index) => (
                <span key={`${day}-${index}`} className="text-center font-mono text-[10px] font-bold text-[#78716c]">
                  {day}
                </span>
              ))}
              {rows.map((row) => (
                <div key={row.id} className="contents">
                  <span className="truncate pr-1 text-[12px] font-semibold text-[#1c1917]">{row.name}</span>
                  {row.cells.map((cell, index) => (
                    <span
                      key={`${row.id}-${index}`}
                      className={`grid h-4 w-4 place-items-center rounded-[4px] border ${
                        cell === "done"
                          ? "border-[#1c1917] bg-[#fde047]"
                          : cell === "open"
                            ? "border-dashed border-[#1c1917] bg-white"
                            : cell === "upcoming"
                              ? "border-[#d6d3cd] bg-[#f5f5f4]"
                              : "border-[#1c1917]/40 bg-white"
                      }`}
                    >
                      {cell === "done" ? (
                        <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" aria-hidden="true">
                          <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2.5">
          <Stat label="Streak" value={`${streak}d`} hot={streak > 0} />
          <Stat label="Best" value={`${best}d`} />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2.5">
          <div>
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Shields</p>
            <p className="mt-0.5 text-[22px] font-bold leading-none text-[#1c1917]">{shields}</p>
          </div>
          <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[12px] font-bold" onClick={onFreeze}>
            Freeze today
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#1c1917] bg-[#fffbeb] px-3 py-3">
          <div>
            <p className="font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b6862]">Focus</p>
            <p className="mt-0.5 font-mono text-[28px] font-bold leading-none tabular-nums text-[#1c1917]">{focus}</p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[12px] font-bold" onClick={onToggleTimer}>
              {running ? "Pause" : "Start"}
            </button>
            <button type="button" className="btn-retro rounded-xl bg-white px-2.5 py-1.5 text-[12px] font-bold" onClick={onResetTimer}>
              Reset
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, hot = false }: { label: string; value: string; hot?: boolean }) {
  return (
    <div className={`rounded-xl border-2 border-[#1c1917] px-3 py-2.5 ${hot ? "bg-[#fde047]" : "bg-[#faf9f6]"}`}>
      <p className={`font-mono-retro text-[10px] font-bold uppercase tracking-[0.12em] ${hot ? "text-[#3d3300]" : "text-[#6b6862]"}`}>{label}</p>
      <p className="mt-1 text-[24px] font-bold leading-none tracking-tight text-[#1c1917]">{value}</p>
    </div>
  );
}
