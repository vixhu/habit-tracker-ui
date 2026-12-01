"use client";

import { addDays } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type DashData, mondayOf, pixelValue } from "./store";
import { Window } from "./ui";

const LEVELS = ["bg-stone-100", "bg-emerald-200", "bg-emerald-400", "bg-emerald-600"];
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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
    <Window>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-normal tracking-tight text-[#1c1917] sm:text-3xl">Last 12 weeks</h2>
          <p className="font-mono-retro mt-1 text-[12px] text-[#6b6862]">
            84 days · {stats.active} active · longest run {stats.longest}d
          </p>
        </div>
        <select
          aria-label="Filter habits"
          value={habitId}
          onChange={(event) => onHabit(event.target.value)}
          className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold"
        >
          <option value="all">All habits</option>
          {data.habits.map((habit) => (
            <option key={habit.id} value={habit.id}>
              {habitLabel(habit.name)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 overflow-x-auto pb-1">
        <div className="flex items-start gap-2.5">
          <div className="grid grid-rows-7 gap-1.5 pt-0.5 font-mono-retro text-[10px] text-[#6b6862]">
            {DAY_LABELS.map((label, index) => (
              <span key={label} className="flex h-5 items-center">
                {index % 2 === 0 ? label : ""}
              </span>
            ))}
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-1.5">
            {Array.from({ length: 84 }, (_, index) => {
              const day = addDays(start, index);
              const level = pixelValue(data, day, habitId);
              const isToday = day === today;
              return (
                <button
                  key={day}
                  type="button"
                  title={`${day} · level ${level}`}
                  aria-label={`${day} intensity ${level}`}
                  onClick={() => onCycle(day)}
                  className={`h-5 w-5 rounded-[5px] border transition-transform hover:scale-110 ${
                    isToday ? "ring-2 ring-[#1c1917] ring-offset-1" : ""
                  } ${
                    level === 0
                      ? "border-stone-300"
                      : level === 3
                        ? "border-stone-900"
                        : level === 1
                          ? "border-emerald-400"
                          : "border-emerald-600"
                  } ${LEVELS[level]}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3 font-mono-retro text-[11px] text-[#6b6862]">
        <span>Click any square to cycle activity</span>
        <div className="flex items-center gap-2">
          <span>Less</span>
          <span className="h-3.5 w-3.5 rounded-[3px] border border-stone-300 bg-stone-100" />
          <span className="h-3.5 w-3.5 rounded-[3px] border border-emerald-400 bg-emerald-200" />
          <span className="h-3.5 w-3.5 rounded-[3px] border border-emerald-600 bg-emerald-400" />
          <span className="h-3.5 w-3.5 rounded-[3px] border border-stone-900 bg-emerald-600" />
          <span>More</span>
        </div>
      </div>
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
