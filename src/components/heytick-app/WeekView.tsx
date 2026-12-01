"use client";

import { addDays } from "@/lib/dates";
import { habitLabel, stackLabel } from "./labels";
import { type DashData, isChecked, mondayOf } from "./store";
import { Window } from "./ui";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

export default function WeekView({
  data,
  today,
  week,
  onCheck,
}: {
  data: DashData;
  today: string;
  week: number;
  onCheck: (habitId: string, date: string) => void;
}) {
  const start = mondayOf(today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));

  return (
    <Window>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-normal tracking-tight text-[#1c1917] sm:text-3xl">This week</h2>
          <p className="font-mono-retro mt-1 text-[11px] text-[#6b6862]">Click any box to toggle a day</p>
        </div>
        <span className="rounded-xl border-2 border-[#1c1917] bg-[#fde047] px-3 py-1 font-mono text-[12px] font-bold shadow-[2px_2px_0_#1c1917]">
          {week}%
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="min-w-[360px]">
          <div className="grid grid-cols-[minmax(110px,1.4fr)_repeat(7,minmax(28px,36px))_36px] items-center gap-x-1">
            <span />
            {days.map((day, index) => (
              <span
                key={day}
                className={`text-center font-mono-retro text-[11px] ${
                  day === today ? "font-bold text-[#1c1917]" : "text-[#a8a29e]"
                }`}
              >
                {LETTERS[index]}
              </span>
            ))}
            <span className="text-right font-mono-retro text-[10px] text-[#a8a29e]">7d</span>
          </div>

          {data.stacks.map((stack) => {
            const habits = data.habits.filter((habit) => habit.stackId === stack.id);
            if (!habits.length) return null;
            return (
              <div key={stack.id} className="mt-4">
                <p className="font-mono-retro mb-1 text-[10px] uppercase tracking-[0.1em] text-[#6b6862]">
                  {stackLabel(stack.name)}
                </p>
                {habits.map((habit) => {
                  const rowCount = days.filter((day) => isChecked(data, day, habit.id)).length;
                  return (
                    <div
                      key={habit.id}
                      className="grid grid-cols-[minmax(110px,1.4fr)_repeat(7,minmax(28px,36px))_36px] items-center gap-x-1 border-b border-[#f0eeea] py-2"
                    >
                      <span className="truncate pr-2 text-[14px] font-semibold text-[#1c1917]">
                        {habitLabel(habit.name)}
                      </span>
                      {days.map((day) => {
                        const on = isChecked(data, day, habit.id);
                        return (
                          <div
                            key={day}
                            className={`grid place-items-center py-0.5 ${day === today ? "rounded-md bg-[#fffbeb]" : ""}`}
                          >
                            <button
                              type="button"
                              aria-label={`${habit.name} ${day}`}
                              onClick={() => onCheck(habit.id, day)}
                              className={`grid h-7 w-7 max-w-full place-items-center rounded-md border-2 border-[#1c1917] transition-colors ${
                                on ? "bg-[#fde047]" : "bg-white hover:bg-stone-50"
                              }`}
                            >
                              {on ? (
                                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                                  <path d="M20 6 9 17 4 12" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
                                </svg>
                              ) : null}
                            </button>
                          </div>
                        );
                      })}
                      <span className="text-right font-mono-retro text-[11px] text-[#6b6862]">
                        {rowCount}/7
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </Window>
  );
}
