"use client";

import { useEffect, useRef, useState } from "react";
import { formatDisplayDate, monthGrid, weekdayIndex } from "@/lib/dates";
import { getTimezone } from "@/lib/preferences";
import { habitLabel, stackLabel } from "./labels";
import { type DashData, type Task, isChecked, repeatDays, taskSettled } from "./store";
import { Window } from "./ui";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKDAYS_SUN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STACK_TIME: Record<string, string> = {
  gym: "17:00",
  focus: "10:00",
  sleep: "22:00",
};

function shiftMonth(iso: string, delta: number) {
  const [year, month] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return date.toISOString().slice(0, 10);
}

function monthTitle(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function zonedClock(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: getTimezone(),
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
  return { hour, label: `${String(hour).padStart(2, "0")}:${minute}` };
}

function habitTime(data: DashData, stackId: string) {
  if (stackId === "morning") return data.settings.morningTime || "08:00";
  return STACK_TIME[stackId] || "12:00";
}

function taskOnDay(task: Task, iso: string) {
  if (task.paused) return false;
  if (!task.repeat) return task.due === iso;
  if (task.due && iso < task.due) return false;
  if (task.repeat.type === "monthly") {
    const day = task.repeat.days[0] || Number((task.due || iso).slice(8));
    return Number(iso.slice(8)) === day;
  }
  return repeatDays(task.repeat, task.due).includes(weekdayIndex(iso));
}

export default function MonthCalendar({ data, today }: { data: DashData; today: string }) {
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [clock, setClock] = useState(() => zonedClock(new Date()));
  const scheduleRef = useRef<HTMLOListElement>(null);
  const weekStart = data.settings.weekStart === 0 ? 0 : 1;
  const weekdayLabels = weekStart === 0 ? WEEKDAYS_SUN : WEEKDAYS;
  const days = monthGrid(anchor, weekStart);
  const habitEvents = data.habits.map((habit) => {
    const time = habitTime(data, habit.stackId);
    return {
      kind: "habit" as const,
      id: habit.id,
      name: habitLabel(habit.name),
      time,
      hour: Number(time.slice(0, 2)),
      done: isChecked(data, selected, habit.id),
      meta: stackLabel(data.stacks.find((stack) => stack.id === habit.stackId)?.name || ""),
    };
  });
  const taskEvents = data.tasks
    .filter((task) => taskOnDay(task, selected))
    .map((task) => ({
      kind: "task" as const,
      id: task.id,
      name: task.name,
      time: task.time || "",
      hour: task.time ? Number(task.time.slice(0, 2)) : -1,
      done: taskSettled(task, selected),
      meta: "Task",
    }));
  const events = [...habitEvents, ...taskEvents].sort((a, b) => a.time.localeCompare(b.time) || a.name.localeCompare(b.name));
  const anytime = events.filter((event) => !event.time);
  const hours = [...new Set(events.filter((event) => event.time).map((event) => event.hour))].sort((a, b) => a - b);

  useEffect(() => {
    const id = window.setInterval(() => setClock(zonedClock(new Date())), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const container = scheduleRef.current;
    if (!container || hours.length === 0) return;
    const targetHour = hours.find((hour) => hour >= clock.hour) ?? hours[hours.length - 1];
    const row = container.querySelector<HTMLElement>(`[data-hour="${targetHour}"]`);
    if (!row) return;
    const top = Math.max(0, row.offsetTop - container.offsetTop - 8);
    container.scrollTo({ top, behavior: "smooth" });
  }, [selected, clock.hour, hours]);

  return (
    <Window
      className="calendar-window md:flex md:h-[calc(100vh-1.5rem)] md:flex-col"
      bodyClassName="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden"
    >
      <style>{`.heytick-app .calendar-window.os-window { overflow: visible; }`}</style>
      <div className="grid min-w-0 gap-x-6 gap-y-5 lg:h-full lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
        <div className="order-1 min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-semibold tracking-tight text-4xl leading-[1.15] sm:text-5xl">Calendar</h1>
              <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{monthTitle(anchor)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold ${calendarOpen ? "" : "max-lg:hidden"}`} onClick={() => setAnchor(shiftMonth(anchor, -1))}>
                Prev
              </button>
              <button type="button" className="btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold" onClick={() => { setAnchor(today); setSelected(today); setCalendarOpen(false); }}>
                Today
              </button>
              <button type="button" className={`btn-retro rounded-xl bg-white px-3 py-1.5 text-[13px] font-bold ${calendarOpen ? "" : "max-lg:hidden"}`} onClick={() => setAnchor(shiftMonth(anchor, 1))}>
                Next
              </button>
              <button
                type="button"
                className={`btn-retro rounded-xl px-3 py-1.5 text-[13px] font-bold lg:hidden ${calendarOpen ? "bg-[#fde047]" : "bg-white"}`}
                onClick={() => setCalendarOpen((open) => !open)}
              >
                {calendarOpen ? "Timeline" : "Calendar"}
              </button>
            </div>
          </div>
        </div>
        <div className={`${calendarOpen ? "grid" : "hidden lg:grid"} order-2 mt-5 w-full grid-cols-7 grid-rows-[auto_repeat(6,2.75rem)] gap-1 pb-1 pr-1 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:h-full lg:grid-rows-[auto_repeat(6,minmax(2.25rem,1fr))]`}>
            {weekdayLabels.map((label) => (
              <span key={label} className="truncate pb-1 text-center font-mono-retro text-[10px] text-[#6b6862] sm:text-[11px]">
                <span className="sm:hidden">{label.slice(0, 1)}</span>
                <span className="hidden sm:inline">{label}</span>
              </span>
            ))}
            {days.map(({ iso, inMonth }) => {
              const count = (data.checks[iso] || []).length;
              const planned = count + data.tasks.filter((task) => taskOnDay(task, iso)).length;
              const active = iso === selected;
              const isToday = iso === today;
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelected(iso);
                    if (!inMonth) setAnchor(iso);
                    setCalendarOpen(false);
                  }}
                  className={`flex h-full min-h-9 min-w-0 flex-col items-center justify-center rounded-lg border px-0.5 text-[13px] font-semibold ${
                    active
                      ? "border-2 border-stone-900 bg-yellow-300 text-stone-900 shadow-[2px_2px_0_#1c1917]"
                      : isToday
                        ? "border-2 border-stone-900 bg-white text-stone-900"
                        : "border-stone-200 bg-white text-stone-900"
                  } ${inMonth ? "" : "text-stone-400"}`}
                >
                  {Number(iso.slice(8))}
                  {count > 0 ? <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-400" /> : planned > 0 ? <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[#1c1917]" /> : <span className="mt-0.5 h-1.5 w-1.5" />}
                </button>
              );
            })}
          </div>
        <div className={`${calendarOpen ? "hidden lg:block" : ""} order-3 min-w-0 lg:col-start-2 lg:row-start-1 lg:self-end`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-semibold tracking-tight text-2xl leading-[1.15]">{formatDisplayDate(selected)}</h2>
            <span className="rounded-xl border-2 border-stone-900 bg-yellow-300 px-3 py-1 font-mono-retro text-[12px] font-bold shadow-[2px_2px_0_#1c1917]">
              {clock.label}
            </span>
          </div>
        </div>
        {hours.length === 0 && anytime.length === 0 ? (
          <p className={`${calendarOpen ? "hidden lg:block" : ""} order-4 mt-4 text-[14px] text-[#6b6862] lg:col-start-2 lg:row-start-2 lg:mt-0`}>Nothing scheduled.</p>
        ) : (
          <ol ref={scheduleRef} className={`${calendarOpen ? "hidden lg:flex" : "flex"} no-scrollbar order-4 mt-4 flex-col pb-1 pr-1 lg:col-start-2 lg:row-start-2 lg:mt-0 lg:h-full lg:min-h-0 lg:overflow-y-auto`}>
            {anytime.length ? (
              <li className="grid grid-cols-[64px_minmax(0,1fr)] gap-2 border-t border-stone-200 py-2 pr-1">
                <span className="font-mono-retro pt-1 text-[11px] text-[#6b6862]">Any</span>
                <div className="grid gap-2 pb-0.5">
                  {anytime.map((event) => (
                    <div key={`${event.kind}-${event.id}`} className="flex items-center gap-2 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 shadow-[3px_3px_0_#1c1917]">
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[13px] font-bold ${event.done ? "text-stone-400 line-through" : "text-stone-900"}`}>{event.name}</span>
                        <span className="font-mono-retro text-[10px] text-[#6b6862]">{event.meta}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </li>
            ) : null}
            {hours.map((hour) => {
              const label = `${String(hour).padStart(2, "0")}:00`;
              const rows = events.filter((event) => event.hour === hour);
              const current = selected === today && clock.hour === hour;
              return (
                <li key={hour} data-hour={hour} className={`grid grid-cols-[64px_minmax(0,1fr)] gap-2 border-t border-stone-200 py-2 pr-1 ${current ? "bg-[#fffbeb]" : ""}`}>
                  <span className="font-mono-retro pt-1 text-[11px] text-[#6b6862]">{label}</span>
                  <div className="grid gap-2 pb-0.5">
                    {rows.map((event) => (
                      <div
                        key={`${event.kind}-${event.id}`}
                        className="flex items-center gap-2 rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 shadow-[3px_3px_0_#1c1917]"
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block truncate text-[13px] font-bold ${event.done ? "text-stone-400 line-through" : "text-stone-900"}`}>
                            {event.name}
                          </span>
                          <span className="font-mono-retro text-[10px] text-[#6b6862]">
                            {event.time} · {event.meta}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </Window>
  );
}
