export type WeekCell = "done" | "missed" | "upcoming" | "open" | "off";

const FILL: Record<WeekCell, string> = {
  done: "border-accent bg-accent",
  missed: "border-black/35 bg-transparent",
  upcoming: "border-black/15 bg-black/5",
  open: "border-black/55 bg-transparent",
  off: "border-black/15 bg-black/5",
};

export default function WeekGrid({
  days,
  rows,
}: {
  days: { label: string }[];
  rows: { id: number; name: string; cells: WeekCell[] }[];
}) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-border">
      <div className="grid grid-cols-[minmax(88px,1.2fr)_repeat(7,minmax(0,1fr))]">
        <div className="border-b border-r border-border bg-surface px-3 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
          Habit
        </div>
        {days.map((day) => (
          <div
            key={day.label}
            className="border-b border-r border-border bg-surface px-2 py-2.5 text-center font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted last:border-r-0"
          >
            {day.label}
          </div>
        ))}
        {rows.map((row, index) => (
          <div key={row.id} className="contents">
            <div
              className="row-in truncate border-b border-r border-border bg-surface px-3 py-3 text-[14px] text-text"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              {row.name}
            </div>
            {row.cells.map((cell, cellIndex) => (
              <div
                key={`${row.id}-${cellIndex}`}
                className="row-in flex items-center justify-center border-b border-r border-border bg-surface"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <span className={`block h-3.5 w-3.5 rounded-[3px] border ${FILL[cell]}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
