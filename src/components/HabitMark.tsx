const PATHS: Record<string, string> = {
  water: "M12 3s5 6 5 9a5 5 0 0 1-10 0c0-3 5-9 5-9z",
  book: "M5 5h6v14H5zM13 5h6v14h-6z",
  walk: "M14 4a2 2 0 1 1-2 2M8 21l2-6 2 2 3 4M10 15l-2-3 4-2 2 3",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19",
  moon: "M16 4a8 8 0 1 0 4 12 6 6 0 0 1-4-12z",
  dumbbell: "M4 9v6M8 7v10M16 7v10M20 9v6M8 12h8",
  pen: "M14 4l6 6-9 9H5v-6z",
  hash: "M9 4L7 20M17 4l-2 16M4 9h16M3 15h16",
  leaf: "M5 19C14 19 19 10 19 5 14 5 5 10 5 19zM8 16c2-2 4-5 6-7",
  coffee: "M6 8h10v6a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 4h-2M8 4v2M12 4v2",
  heart: "M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z",
  bed: "M3 18V8M21 18V12H3M7 12V9h4v3M3 18h18",
  flame: "M12 2c-.5 2.5-2 4.5-4 6-2 1.5-3 3.5-3 6 0 4 3 7 7 7s7-3 7-7c0-3.5-2.5-6-4.5-8-.5 2-1.5 3-2.5 3 0-2 .5-4.5 0-7z",
  target: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 6a4 4 0 1 0 4 4 4 4 0 0 0-4-4z",
  zap: "M13 2L3 14h8l-1 8 11-12h-8l1-8z",
  sparkles: "M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z",
  clock: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 5v5l3.5 2",
};

export default function HabitMark({
  name,
  color,
  size = 28,
}: {
  name?: string | null;
  color?: string | null;
  size?: number;
}) {
  const key = name && PATHS[name] ? name : "hash";
  const background = color ? `${color}1f` : "#f0f0f0";
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center border border-border"
      style={{ width: size, height: size, background, borderRadius: 8, color: color || "#262626" }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d={PATHS[key]} />
      </svg>
    </span>
  );
}
