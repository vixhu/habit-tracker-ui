"use client";

import { addDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type DashData, mondayOf, pixelValue } from "./store";
import { Window } from "./ui";

const LEVELS = ["bg-stone-100", "bg-emerald-200", "bg-emerald-400", "bg-emerald-600"];

export default function YearView({
  data,
  today,
  habitId,
  onHabit,
  onCycle,
}: {
  data: DashData;
  today: string;
  habitId: string;
  onHabit: (id: string) => void;
  onCycle: (date: string) => void;
}) {
  const start = addDays(mondayOf(today), -11 * 7);
  const stats = yearStats(data, start, habitId);

  return (
    <Window title="year.txt" className="max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Year</h1>
          <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">
            84 days · {stats.active} active · longest run {stats.longest}
          </p>
        </div>
        <select
          aria-label="Filter habits"
          value={habitId}
          onChange={(event) => onHabit(event.target.value)}
          className="btn-retro rounded-xl bg-white px-2 py-1.5 text-[13px] font-bold"
        >
          <option value="all">All habits</option>
          {data.habits.map((habit) => (
            <option key={habit.id} value={habit.id}>
              {habitLabel(habit.name)}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-8 grid w-fit grid-cols-7 gap-[3px]">
        {Array.from({ length: 84 }, (_, index) => {
          const day = addDays(start, index);
          const level = pixelValue(data, day, habitId);
          return (
            <button
              key={day}
              type="button"
              title={day}
              aria-label={`${day} intensity ${level}`}
              onClick={() => onCycle(day)}
              className={`h-4 w-4 rounded-[4px] border ${level === 0 ? "border-stone-300" : level === 3 ? "border-stone-900" : level === 1 ? "border-emerald-400" : "border-emerald-600"} ${LEVELS[level]}`}
            />
          );
        })}
      </div>
      <p className="font-mono-retro mt-4 flex items-center gap-3 text-[11px] text-[#6b6862]">
        <span className="h-3 w-3 rounded-[3px] border border-stone-300 bg-stone-100" />
        None
        <span className="h-3 w-3 rounded-[3px] border border-emerald-400 bg-emerald-200" />
        Some
        <span className="h-3 w-3 rounded-[3px] border border-emerald-600 bg-emerald-400" />
        Most
        <span className="h-3 w-3 rounded-[3px] border border-stone-900 bg-emerald-600" />
        All
      </p>
    </Window>
  );
}

function yearStats(data: DashData, start: string, habitId: string) {
  let active = 0;
  let longest = 0;
  let run = 0;
  for (let index = 0; index < 84; index += 1) {
    const level = pixelValue(data, addDays(start, index), habitId);
    if (level > 0) {
      active += 1;
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 0;
    }
  }
  return { active, longest };
}
