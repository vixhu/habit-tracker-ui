"use client";

import { getStoredEmail } from "@/lib/auth";
import { addDays } from "@/lib/dates";
import { habitLabel, stackLabel } from "./labels";
import { TasksView } from "./TasksView";
import { type DashData, isChecked, mondayOf } from "./store";
import { Window } from "./ui";
import MonthCalendar from "./MonthCalendar";
import WeekView from "./WeekView";
import YearView from "./YearView";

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

export function StatsView({
  data,
  today,
  streak,
  best,
  week,
  habitId,
  onHabit,
  onCheck,
  onCycle,
}: {
  data: DashData;
  today: string;
  streak: number;
  best: number;
  week: number;
  habitId: string;
  onHabit: (id: string) => void;
  onCheck: (habitId: string, date: string) => void;
  onCycle: (date: string) => void;
}) {
  const start = mondayOf(today);
  const totalHabits = data.habits.length;
  const doneToday = data.habits.filter((habit) => isChecked(data, today, habit.id)).length;
  const dayLetters = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dailyBars = Array.from({ length: 7 }, (_, index) => {
    const iso = addDays(start, index);
    const done = data.habits.filter((habit) => isChecked(data, iso, habit.id)).length;
    const ratio = totalHabits > 0 ? Math.round((done / totalHabits) * 100) : 0;
    return { iso, label: dayLetters[index], done, ratio, isToday: iso === today };
  });
  const rows = data.habits
    .map((habit) => {
      let count = 0;
      for (let index = 0; index < 7; index += 1) {
        if (isChecked(data, addDays(start, index), habit.id)) count += 1;
      }
      return { id: habit.id, name: habitLabel(habit.name), count };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const figures = [
    { label: "Current streak", value: `${streak}d`, highlight: streak > 0 },
    { label: "Best streak", value: `${best}d`, highlight: false },
    { label: "Weekly rate", value: `${week}%`, highlight: false },
    { label: "Done today", value: `${doneToday}/${totalHabits}`, highlight: false },
  ];

  return (
    <div className="grid gap-4">
      <Window>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-normal tracking-tight text-[#1c1917] sm:text-5xl">Progress</h1>
            <p className="font-mono-retro mt-1.5 text-[12px] text-[#6b6862]">
              {doneToday} of {totalHabits} done today · {streak} day streak active
            </p>
          </div>
          <span className="rounded-xl border-2 border-[#1c1917] bg-[#fde047] px-3 py-1 font-mono text-[12px] font-bold shadow-[2px_2px_0_#1c1917]">
            {week}% this week
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {figures.map((figure) => (
            <div
              key={figure.label}
              className={`rounded-xl border-2 border-[#1c1917] p-3.5 shadow-[2px_2px_0_#1c1917] ${
                figure.highlight ? "bg-[#fde047]" : "bg-white"
              }`}
            >
              <p className="font-mono-retro text-[10px] uppercase tracking-[0.1em] text-[#6b6862]">{figure.label}</p>
              <p className="mt-1.5 text-3xl font-normal leading-none tracking-tight text-[#1c1917]">{figure.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-stone-200 pt-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-normal tracking-tight text-[#1c1917]">Daily completion</h2>
            <span className="font-mono-retro text-[11px] text-[#6b6862]">Mon – Sun</span>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2 sm:gap-3">
            {dailyBars.map((bar) => (
              <div key={bar.iso} className="flex flex-col items-center gap-1.5">
                <div className="flex h-28 w-full items-end overflow-hidden rounded-xl border-2 border-[#1c1917] bg-stone-100 p-0.5">
                  <div
                    className={`w-full rounded-[8px] transition-all duration-300 ${
                      bar.isToday ? "bg-[#fde047]" : "bg-emerald-400"
                    }`}
                    style={{ height: `${bar.ratio}%` }}
                    title={`${bar.label}: ${bar.done}/${totalHabits} (${bar.ratio}%)`}
                  />
                </div>
                <span className={`font-mono-retro text-[11px] ${bar.isToday ? "font-bold text-[#1c1917]" : "text-[#6b6862]"}`}>
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Window>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <WeekView data={data} today={today} week={week} onCheck={onCheck} />

        <Window>
          <h2 className="text-2xl font-normal tracking-tight text-[#1c1917] sm:text-3xl">By habit</h2>
          <p className="font-mono-retro mt-1 text-[11px] text-[#6b6862]">7-day completion leaderboard</p>
          <ul className="mt-4 grid gap-3.5">
            {rows.map((row) => {
              const pct = Math.round((row.count / 7) * 100);
              return (
                <li key={row.id}>
                  <div className="flex items-baseline justify-between gap-3 text-[14px] font-bold">
                    <span className="truncate">{row.name}</span>
                    <span className="font-mono-retro text-[11px] text-[#6b6862]">
                      {row.count}/7 · {pct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-[#1c1917] bg-white">
                    <div
                      className={`h-full transition-all duration-300 ${row.count >= 5 ? "bg-emerald-400" : "bg-[#fde047]"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Window>
      </div>

      <YearView data={data} today={today} habitId={habitId} onHabit={onHabit} onCycle={onCycle} />
    </div>
  );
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
