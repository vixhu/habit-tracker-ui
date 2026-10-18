const LEVELS = [1, 2, 3, 4, 5];

export default function MoodControls({
  mood,
  energy,
  onMood,
  onEnergy,
}: {
  mood: number | null;
  energy: number | null;
  onMood: (value: number) => void;
  onEnergy: (value: number) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="mb-2 text-[14px] text-text">Mood</p>
        <div className="flex gap-2">
          {LEVELS.map((level) => {
            const selected = mood === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={selected}
                onClick={() => onMood(level)}
                className={`h-11 w-11 rounded-[2px] border text-[15px] ${
                  selected ? "border-primary bg-primary text-on-primary" : "border-border bg-surface text-text"
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-2 text-[14px] text-text">Energy</p>
        <div className="flex h-11 items-end gap-2">
          {LEVELS.map((level) => {
            const selected = energy != null && level <= energy;
            return (
              <button
                key={level}
                type="button"
                aria-label={`Energy ${level}`}
                aria-pressed={energy === level}
                onClick={() => onEnergy(level)}
                className="flex h-11 w-11 items-end justify-center rounded-[2px] border border-border bg-surface p-1"
              >
                <span
                  className={`block w-full ${selected ? "bg-primary" : "bg-surface-2"}`}
                  style={{ height: `${level * 20}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
