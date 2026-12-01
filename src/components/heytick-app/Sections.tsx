"use client";

import { getStoredEmail } from "@/lib/auth";
import { habitLabel, stackLabel } from "./labels";
import { TasksView } from "./TasksView";
import { type DashData, isChecked } from "./store";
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

export function ChallengesView({
  data,
  today,
  streak,
  best,
  week,
}: {
  data: DashData;
  today: string;
  streak: number;
  best: number;
  week: number;
}) {
  const done = data.habits.filter((habit) => isChecked(data, today, habit.id)).length;
  const total = data.habits.length;
  const cards = [
    { title: "Seven-day streak", detail: `${Math.min(streak, 7)} of 7 days`, met: streak >= 7 },
    { title: "Clear today", detail: `${done} of ${total} habits`, met: total > 0 && done === total },
    { title: "Strong week", detail: `${week}% this week`, met: week >= 80 },
    { title: "Personal best", detail: `${streak} now · ${best} best`, met: streak > 0 && streak >= best },
  ];
  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Challenges</h1>
      <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{data.shields} shields left</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <article key={card.title} className={`rounded-xl border-2 border-[#1c1917] p-4 shadow-[2px_2px_0_#1c1917] ${card.met ? "bg-[#fde047]" : "bg-white"}`}>
            <h2 className="text-[16px] font-semibold tracking-tight">{card.title}</h2>
            <p className="mt-1 text-[14px] font-bold">{card.detail}</p>
          </article>
        ))}
      </div>
    </Window>
  );
}

export function StatsView({ data, today }: { data: DashData; today: string }) {
  return <ProgressView data={data} today={today} />;
}

export function AccountView({
  name,
  onExportJson,
  onExportCsv,
  onReset,
  onSignOut,
}: {
  name: string;
  onExportJson: () => void;
  onExportCsv: () => void;
  onReset: () => void;
  onSignOut: () => void;
}) {
  const email = getStoredEmail() || "vichu";
  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Account</h1>
      <p className="mt-3 text-[16px] font-bold">{name}</p>
      <p className="font-mono-retro mt-1 text-[12px] text-[#6b6862]">{email}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={onExportJson}>
          Export JSON
        </button>
        <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={onExportCsv}>
          Export CSV
        </button>
        <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={onReset}>
          Reset sample data
        </button>
        <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold" onClick={onSignOut}>
          Log out
        </button>
      </div>
    </Window>
  );
}
