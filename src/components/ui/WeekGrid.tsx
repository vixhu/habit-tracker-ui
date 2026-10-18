export type WeekCell = "done" | "missed" | "upcoming" | "open" | "off";

const FILL: Record<WeekCell, string> = {
  done: "border-primary bg-primary",
  missed: "border-text bg-transparent",
  upcoming: "border-border bg-surface-2",
  open: "border-text bg-transparent",
  off: "border-border bg-surface-2",
};

export default function WeekGrid({
  days,
  rows,
}: {
  days: { label: string }[];
  rows: { id: number; name: string; cells: WeekCell[] }[];
}) {
  return (
    <div className="border-l border-t border-border">
      <div className="grid grid-cols-[minmax(72px,1.2fr)_repeat(7,minmax(0,1fr))]">
        <div className="border-b border-r border-border bg-surface px-3 py-2 text-[12px] text-text-muted">Habit</div>
        {days.map((day) => (
          <div key={day.label} className="border-b border-r border-border bg-surface px-2 py-2 text-center text-[12px] text-text-muted">
            {day.label}
          </div>
        ))}
        {rows.map((row, index) => (
          <div key={row.id} className="contents">
            <div
              className="row-in truncate border-b border-r border-border bg-surface px-3 py-3 text-[14px]"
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
                <span className={`block h-3.5 w-3.5 border ${FILL[cell]}`} style={{ borderRadius: 2 }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
