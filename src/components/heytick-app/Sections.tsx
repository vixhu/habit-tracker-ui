"use client";

import { habitLabel, stackLabel } from "./labels";
import { TasksView } from "./TasksView";
import { type DashData } from "./store";
import { Window } from "./ui";
import MonthCalendar from "./MonthCalendar";
import ProgressView from "./ProgressView";

export { TasksView };

export function CalendarView(props: {
  data: DashData;
  today: string;
  onCheck: (habitId: string, date: string) => void;
  onToggleTask: (id: string) => void;
}) {
  return <MonthCalendar data={props.data} today={props.today} onCheck={props.onCheck} onToggleTask={props.onToggleTask} />;
}

export function RoutinesView({ data }: { data: DashData }) {
  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Routines</h1>
      <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{data.stacks.length} stacks</p>
      <div className="mt-5 grid gap-4">
        {data.stacks.map((stack) => {
          const habits = data.habits.filter((habit) => habit.stackId === stack.id);
          return (
            <section key={stack.id} className="rounded-xl border-2 border-[#1c1917] bg-white p-3 shadow-[2px_2px_0_#1c1917]">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[18px] font-semibold tracking-tight">{stackLabel(stack.name)}</h2>
                <span className="font-mono-retro text-[11px] text-[#6b6862]">{habits.length}</span>
              </div>
              {habits.length ? (
                <ul className="mt-2 grid gap-1">
                  {habits.map((habit) => (
                    <li key={habit.id} className="text-[14px] font-bold">
                      {habitLabel(habit.name)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-[#6b6862]">No habits in this routine yet.</p>
              )}
            </section>
          );
        })}
      </div>
    </Window>
  );
}

export { default as ChallengesView } from "./ChallengesView";

export function StatsView({ data, today }: { data: DashData; today: string }) {
  return <ProgressView data={data} today={today} />;
}

export { AccountView } from "./AccountView";
