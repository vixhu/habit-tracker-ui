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
    <Window title="this-week.txt">
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">This week</h1>
        <span className="rounded-xl border-2 border-[#1c1917] bg-[#fde047] px-3 py-1 font-mono text-[12px] font-bold shadow-[2px_2px_0_#1c1917]">{week}%</span>
      </div>
      <div className="mt-8">
        <div>
          <div className="grid grid-cols-[minmax(120px,1.4fr)_repeat(7,minmax(28px,44px))] items-center gap-x-1">
            <span />
            {days.map((day, index) => (
              <span key={day} className={`text-center text-[12px] ${day === today ? "text-[#1c1917]" : "text-[#a8a29e]"}`}>
                {LETTERS[index]}
              </span>
            ))}
          </div>
          {data.stacks.map((stack) => {
            const habits = data.habits.filter((habit) => habit.stackId === stack.id);
            if (!habits.length) return null;
            return (
              <div key={stack.id} className="mt-4">
                <p className="text-[12px] text-[#a8a29e]">{stackLabel(stack.name)}</p>
                {habits.map((habit) => (
                  <div key={habit.id} className="grid grid-cols-[minmax(120px,1.4fr)_repeat(7,minmax(28px,44px))] items-center gap-x-1 border-b border-[#f0eeea] py-2">
                    <span className="truncate pr-2 text-[14px]">{habitLabel(habit.name)}</span>
                    {days.map((day) => {
                      const on = isChecked(data, day, habit.id);
                      return (
                        <div key={day} className={`grid place-items-center ${day === today ? "rounded-md bg-[#fffbeb]" : ""}`}>
                          <button
                            type="button"
                            aria-label={`${habit.name} ${day}`}
                            onClick={() => onCheck(habit.id, day)}
                            className={`grid h-7 w-7 max-w-full place-items-center rounded-md border-2 border-[#1c1917] ${on ? "bg-[#fde047]" : "bg-white"}`}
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
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </Window>
  );
}
