"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, formatShortDate } from "@/lib/dates";
import { habitLabel } from "./labels";
import { type Habit, type Task, type TaskPriority } from "./store";
import { Check, Window } from "./ui";

type FilterId = "all" | "today" | "upcoming" | "overdue";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "overdue", label: "Overdue" },
];

const PRIORITY_LABEL = ["Low", "Med", "High"] as const;

function matches(task: Task, filter: FilterId, today: string) {
  if (filter === "today") return task.due === today;
  if (filter === "upcoming") return Boolean(task.due && task.due > today);
  if (filter === "overdue") return Boolean(task.due && task.due < today);
  return true;
}

function dueLabel(due: string | null, today: string) {
  if (!due) return "Due";
  if (due === today) return "Today";
  if (due === addDays(today, 1)) return "Tomorrow";
  return formatShortDate(due);
}

function byOrder(a: Task, b: Task) {
  return a.order - b.order || a.createdAt - b.createdAt;
}

export function TasksView({
  tasks,
  habits,
  today,
  onChange,
  onUndo,
  onLimit,
}: {
  tasks: Task[];
  habits: Habit[];
  today: string;
  onChange: (tasks: Task[]) => void;
  onUndo: (restore: () => void) => void;
  onLimit: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [showDone, setShowDone] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const addRef = useRef<HTMLInputElement>(null);
  const seq = useRef(0);
  const dragRef = useRef<string | null>(null);

  const openAll = useMemo(() => tasks.filter((task) => !task.done).sort(byOrder), [tasks]);
  const open = useMemo(() => openAll.filter((task) => matches(task, filter, today)), [openAll, filter, today]);
  const done = useMemo(() => tasks.filter((task) => task.done).sort(byOrder), [tasks]);

  const patch = (id: string, next: Partial<Task>) => {
    onChange(tasks.map((task) => (task.id === id ? { ...task, ...next } : task)));
  };

  const add = (name: string) => {
    if (!name) return;
    seq.current += 1;
    const order = tasks.reduce((min, task) => Math.min(min, task.order), 0) - 1;
    const task: Task = {
      id: `t-${seq.current}-${order}`,
      name,
      done: false,
      due: null,
      time: null,
      priority: 0,
      tag: null,
      habitId: null,
      focus: false,
      createdAt: seq.current,
      order,
    };
    onChange([task, ...tasks]);
    setDraft("");
    setActiveId(task.id);
    addRef.current?.focus();
  };

  const remove = (id: string) => {
    const removed = tasks.find((task) => task.id === id);
    if (!removed) return;
    onChange(tasks.filter((task) => task.id !== id));
    if (activeId === id) setActiveId(null);
    if (editingId === id) setEditingId(null);
    onUndo(() => onChange(tasks));
  };

  const pin = (task: Task) => {
    if (task.focus) {
      patch(task.id, { focus: false });
      return;
    }
    const count = tasks.filter((item) => item.focus).length;
    if (count >= 3) {
      onLimit();
      return;
    }
    patch(task.id, { focus: true });
  };

  const applyVisibleOrder = (nextVisible: Task[]) => {
    const ranks = nextVisible.map((task) => task.order).sort((a, b) => a - b);
    const unique = ranks.every((value, index) => index === 0 || value > ranks[index - 1]);
    const assigned = unique ? ranks : nextVisible.map((_, index) => index);
    const orderOf = new Map(nextVisible.map((task, index) => [task.id, assigned[index]]));
    onChange(tasks.map((task) => (orderOf.has(task.id) ? { ...task, order: orderOf.get(task.id) ?? task.order } : task)));
  };

  const move = (id: string, direction: -1 | 1) => {
    const index = open.findIndex((task) => task.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= open.length) return;
    const copy = open.slice();
    const [item] = copy.splice(index, 1);
    copy.splice(next, 0, item);
    applyVisibleOrder(copy);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable),
      );
      if ((event.key === "n" || event.key === "N") && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        addRef.current?.focus();
        return;
      }
      if (typing || editingId) return;
      if ((event.key === " " || event.code === "Space") && target?.tagName === "BUTTON") return;
      const ids = open.map((task) => task.id);
      const index = activeId ? ids.indexOf(activeId) : -1;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (!ids.length) return;
        event.preventDefault();
        if (event.altKey && activeId) {
          move(activeId, event.key === "ArrowUp" ? -1 : 1);
          return;
        }
        const step = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = index < 0 ? 0 : (index + step + ids.length) % ids.length;
        setActiveId(ids[nextIndex]);
        return;
      }
      if (!activeId) return;
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        const task = tasks.find((item) => item.id === activeId);
        if (task) patch(task.id, { done: !task.done });
        return;
      }
      if (event.key === "e" || event.key === "E") {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        setEditingId(activeId);
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        remove(activeId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Window>
      <h1 className="font-semibold tracking-tight text-5xl leading-[1.15]">Tasks</h1>
      <p className="font-mono-retro mt-2 text-[12px] text-[#6b6862]">{open.length} open</p>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          add(draft.trim());
        }}
      >
        <input
          ref={addRef}
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a task and press Enter"
          aria-label="Add a task"
          className="w-full rounded-xl border-2 border-[#1c1917] bg-white px-3 py-2 text-[15px] shadow-[3px_3px_0_#1c1917] outline-none placeholder:text-[#6b6862]"
        />
      </form>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter tasks">
        {FILTERS.map((item) => {
          const count = openAll.filter((task) => matches(task, item.id, today)).length;
          const pressed = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => setFilter(item.id)}
              className={`rounded-full border-2 px-3 py-1 text-[13px] font-bold ${
                pressed ? "border-[#1c1917] bg-[#fde047] shadow-[2px_2px_0_#1c1917]" : "border-[#1c1917] bg-white text-[#6b6862]"
              }`}
            >
              {item.label} {count}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 grid gap-2">
        {open.length === 0 ? <li className="px-1 text-[15px] text-[#6b6862]">Nothing open. Nice.</li> : null}
        {open.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            habits={habits}
            today={today}
            active={activeId === task.id}
            editing={editingId === task.id}
            onActivate={() => setActiveId(task.id)}
            onEdit={() => {
              setActiveId(task.id);
              setEditingId(task.id);
            }}
            onEditDone={() => setEditingId(null)}
            onPatch={patch}
            onDelete={() => remove(task.id)}
            onPin={() => pin(task)}
            draggable
            onDragStart={() => {
              dragRef.current = task.id;
            }}
            onDrop={() => {
              const fromId = dragRef.current;
              dragRef.current = null;
              if (!fromId || fromId === task.id) return;
              const from = open.findIndex((item) => item.id === fromId);
              const to = open.findIndex((item) => item.id === task.id);
              if (from < 0 || to < 0) return;
              const copy = open.slice();
              const [item] = copy.splice(from, 1);
              copy.splice(to, 0, item);
              applyVisibleOrder(copy);
            }}
          />
        ))}
      </ul>
      <button
        type="button"
        aria-expanded={showDone}
        onClick={() => setShowDone((value) => !value)}
        className="mt-4 flex items-center gap-2 text-[13px] font-bold"
      >
        <svg viewBox="0 0 24 24" className={`h-4 w-4 ${showDone ? "rotate-90" : ""}`} aria-hidden="true">
          <path d="m9 6 6 6-6 6" fill="none" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Done ({done.length})
      </button>
      {showDone ? (
        <ul className="mt-2 grid gap-2">
          {done.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              habits={habits}
              today={today}
              active={activeId === task.id}
              editing={editingId === task.id}
              onActivate={() => setActiveId(task.id)}
              onEdit={() => {
                setActiveId(task.id);
                setEditingId(task.id);
              }}
              onEditDone={() => setEditingId(null)}
              onPatch={patch}
              onDelete={() => remove(task.id)}
              onPin={() => pin(task)}
            />
          ))}
        </ul>
      ) : null}
      <p className="font-mono-retro mt-4 text-[11px] text-[#6b6862]">N new · Space toggle · E edit · Del delete · Alt + arrows reorder</p>
    </Window>
  );
}

function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path d="M12 17.2v3.3" fill="none" stroke="#1c1917" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M8 4h8v1.1c0 .3-.1.5-.3.7L14.2 8v2.6l2.8 1.5V14H7v-1.9l2.8-1.5V8L8.3 5.8c-.2-.2-.3-.4-.3-.7V4Z"
        fill={filled ? "#1c1917" : "none"}
        stroke="#1c1917"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TaskRow({
  task,
  habits,
  today,
  active,
  editing,
  onActivate,
  onEdit,
  onEditDone,
  onPatch,
  onDelete,
  onPin,
  draggable = false,
  onDragStart,
  onDrop,
}: {
  task: Task;
  habits: Habit[];
  today: string;
  active: boolean;
  editing: boolean;
  onActivate: () => void;
  onEdit: () => void;
  onEditDone: () => void;
  onPatch: (id: string, patch: Partial<Task>) => void;
  onDelete: () => void;
  onPin: () => void;
  draggable?: boolean;
  onDragStart?: () => void;
  onDrop?: () => void;
}) {
  const overdue = Boolean(task.due && task.due < today && !task.done);

  return (
    <li
      className={`group rounded-xl border-2 bg-white px-3 py-2 shadow-[2px_2px_0_#1c1917] ${active ? "border-[#1c1917] bg-[#fffbeb]" : "border-[#1c1917]"}`}
      onMouseDown={onActivate}
      onDragOver={(event) => {
        if (!draggable) return;
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop?.();
      }}
    >
      <div className="flex items-center gap-2">
        {draggable ? (
          <button
            type="button"
            draggable
            aria-label={`Reorder ${task.name}`}
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", task.id);
              event.dataTransfer.effectAllowed = "move";
              onDragStart?.();
            }}
            className="grid h-7 w-4 shrink-0 cursor-grab place-items-center text-[#6b6862]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
        <Check on={task.done} label={task.name} onToggle={() => onPatch(task.id, { done: !task.done })} />
        {editing ? (
          <input
            autoFocus
            aria-label={`Edit ${task.name}`}
            defaultValue={task.name}
            onBlur={(event) => {
              const name = event.target.value.trim();
              onPatch(task.id, { name: name || task.name });
              onEditDone();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
              if (event.key === "Escape") {
                event.currentTarget.value = task.name;
                event.currentTarget.blur();
              }
            }}
            style={{ fontSize: 16, fontWeight: 400 }}
            className="min-w-0 flex-1 rounded-lg border-2 border-[#1c1917] bg-white px-2 py-1 outline-none"
          />
        ) : (
          <button type="button" style={{ fontSize: 16, fontWeight: 400 }} className={`min-w-0 flex-1 truncate text-left ${task.done ? "text-[#a8a29e] line-through" : ""}`} onClick={onEdit}>
            {task.name}
          </button>
        )}
        <button
          type="button"
          aria-pressed={task.focus}
          aria-label={task.focus ? `Unpin ${task.name}` : `Pin ${task.name}`}
          onClick={onPin}
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-[#1c1917] ${task.focus ? "bg-[#fde047]" : "bg-white"}`}
        >
          <PinIcon filled={task.focus} />
        </button>
        <button
          type="button"
          aria-label={`Delete ${task.name}`}
          onClick={onDelete}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#6b6862] opacity-100 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-6">
        <button
          type="button"
          onClick={() => onPatch(task.id, { due: today })}
          className={`rounded-lg border-2 border-[#1c1917] px-2 py-0.5 text-[11px] font-bold ${task.due === today ? "bg-[#fde047]" : "bg-white"} ${overdue ? "text-red-700" : ""}`}
        >
          Today
        </button>
        <button
          type="button"
          onClick={() => onPatch(task.id, { due: addDays(today, 1) })}
          className={`rounded-lg border-2 border-[#1c1917] px-2 py-0.5 text-[11px] font-bold ${task.due === addDays(today, 1) ? "bg-[#fde047]" : "bg-white"}`}
        >
          Tomorrow
        </button>
        <label className="sr-only" htmlFor={`due-${task.id}`}>
          Due date for {task.name}
        </label>
        <input
          id={`due-${task.id}`}
          type="date"
          value={task.due ?? ""}
          aria-label={`Due date for ${task.name}, ${dueLabel(task.due, today)}`}
          onChange={(event) => onPatch(task.id, { due: event.target.value || null, time: event.target.value ? task.time : null })}
          className={`rounded-lg border-2 border-[#1c1917] bg-white px-1.5 py-0.5 font-mono-retro text-[11px] ${overdue ? "text-red-700" : ""}`}
        />
        <label className="sr-only" htmlFor={`time-${task.id}`}>
          Time for {task.name}
        </label>
        <input
          id={`time-${task.id}`}
          type="time"
          value={task.time ?? ""}
          aria-label={`Time for ${task.name}`}
          onChange={(event) => {
            const time = event.target.value || null;
            onPatch(task.id, { time, due: time && !task.due ? today : task.due });
          }}
          className="rounded-lg border-2 border-[#1c1917] bg-white px-1.5 py-0.5 font-mono-retro text-[11px]"
        />
        <button
          type="button"
          aria-label={`Priority for ${task.name}, ${PRIORITY_LABEL[task.priority]}`}
          onClick={() => onPatch(task.id, { priority: ((task.priority + 1) % 3) as TaskPriority })}
          className={`rounded-lg border-2 border-[#1c1917] px-2 py-0.5 text-[11px] font-bold ${task.priority === 2 ? "bg-red-300" : task.priority === 1 ? "bg-[#fde047]" : "bg-white text-[#6b6862]"}`}
        >
          {PRIORITY_LABEL[task.priority]}
        </button>
        <input
          aria-label={`Tag for ${task.name}`}
          value={task.tag ?? ""}
          placeholder="Tag"
          onChange={(event) => onPatch(task.id, { tag: event.target.value.trim() ? event.target.value : null })}
          className="w-24 rounded-lg border-2 border-[#1c1917] bg-white px-2 py-0.5 text-[11px] outline-none placeholder:text-[#6b6862]"
        />
        <select
          aria-label={`Habit for ${task.name}`}
          value={task.habitId ?? ""}
          onChange={(event) => onPatch(task.id, { habitId: event.target.value || null })}
          className="max-w-[160px] rounded-lg border-2 border-[#1c1917] bg-white px-1.5 py-0.5 text-[11px] font-bold"
        >
          <option value="">No habit</option>
          {habits.map((habit) => (
            <option key={habit.id} value={habit.id}>
              {habitLabel(habit.name)}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
}
