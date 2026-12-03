"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addDays, formatShortDate, weekdayIndex } from "@/lib/dates";
import { advanceTask, repeatDays, repeatPhrase, type Stack, type Task, type TaskPriority, type TaskRepeat } from "./store";
import { stackLabel } from "./labels";
import { Check, Sheet, Switch, Window } from "./ui";

const PRIORITY_CHOICES: { label: string; value: TaskPriority }[] = [
  { label: "Low", value: 0 },
  { label: "Med", value: 1 },
  { label: "High", value: 2 },
];

function priorityMeta(priority: TaskPriority | null) {
  if (priority === 2) return "🔴 High";
  if (priority === 1) return "🟡 Medium";
  if (priority === 0) {
    return (
      <span className="inline-flex items-center gap-1 leading-none">
        <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#a8a29e]" aria-hidden="true" />
        <span>Low</span>
      </span>
    );
  }
  return null;
}

const ROUTINE_MARK: Record<string, string> = {
  morning: "🌅",
  sun: "🌅",
  focus: "🧠",
  target: "🧠",
  gym: "🏋",
  bolt: "🏋",
  sleep: "🌙",
  moon: "🌙",
  book: "📖",
};

function routineMark(stacks: Stack[], taskId: string) {
  const stack = stacks.find((item) => item.items.some((row) => row.kind === "task" && row.taskId === taskId));
  if (!stack) return null;
  const mark = ROUTINE_MARK[stack.emoji] || ROUTINE_MARK[stack.id] || "📌";
  return `${mark} ${stackLabel(stack.name)}`;
}

const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function repeatMeta(task: Task) {
  if (!task.repeat) return null;
  const phrase = repeatPhrase(task.repeat, task.due);
  return `🔁 ${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}`;
}

const EXAMPLE_TAGS = ["work", "home", "focus"] as const;

type Bucket = "overdue" | "today" | "upcoming" | "none";

function bucket(task: Task, today: string): Bucket {
  if (!task.due) return "none";
  if (task.due < today) return "overdue";
  if (task.due === today) return "today";
  return "upcoming";
}

function dueLabel(due: string | null, today: string) {
  if (!due) return "Due";
  if (due === today) return "Today";
  if (due === addDays(today, 1)) return "Tomorrow";
  return formatShortDate(due);
}

function formatClock(time: string) {
  const [hourText, minute] = time.slice(0, 5).split(":");
  const hour = Number(hourText);
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

function byOrder(a: Task, b: Task) {
  return a.order - b.order || a.createdAt - b.createdAt;
}

export function TasksView({
  tasks,
  stacks,
  today,
  onChange,
  onUndo,
  onLimit,
  onToast,
}: {
  tasks: Task[];
  stacks: Stack[];
  today: string;
  onChange: (tasks: Task[]) => void;
  onUndo: (restore: () => void) => void;
  onLimit: () => void;
  onToast?: (text: string) => void;
}) {
  const [tab, setTab] = useState<"todo" | "recurring">("todo");
  const [showDone, setShowDone] = useState(false);
  const [showUpcoming, setShowUpcoming] = useState(false);
  const [help, setHelp] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const seq = useRef(0);
  const dragRef = useRef<string | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const requestCloseRef = useRef<() => void>(() => {});

  const openAll = useMemo(() => tasks.filter((task) => !task.done && !(task.repeat && task.paused)), [tasks]);
  const pinned = useMemo(() => openAll.filter((task) => task.focus).sort(byOrder), [openAll]);
  const groups = useMemo(() => {
    const next: Record<Bucket, Task[]> = { overdue: [], today: [], upcoming: [], none: [] };
    for (const task of openAll) {
      if (task.focus) continue;
      next[bucket(task, today)].push(task);
    }
    next.overdue.sort((a, b) => (a.due || "").localeCompare(b.due || "") || byOrder(a, b));
    next.today.sort(byOrder);
    next.upcoming.sort((a, b) => (a.due || "").localeCompare(b.due || "") || byOrder(a, b));
    next.none.sort(byOrder);
    return next;
  }, [openAll, today]);
  const visible = useMemo(
    () => [...pinned, ...groups.overdue, ...groups.today, ...(showUpcoming ? groups.upcoming : []), ...groups.none],
    [pinned, groups, showUpcoming],
  );
  const done = useMemo(() => tasks.filter((task) => task.done && !task.repeat).sort(byOrder), [tasks]);
  const repeating = useMemo(() => tasks.filter((task) => task.repeat).sort((a, b) => a.name.localeCompare(b.name)), [tasks]);
  const overdueCount = openAll.filter((task) => bucket(task, today) === "overdue").length;
  const editingTask = tasks.find((task) => task.id === editingId) ?? null;

  const patch = (id: string, next: Partial<Task>) => {
    onChange(tasks.map((task) => (task.id === id ? { ...task, ...next } : task)));
  };

  const add = (
    fields: {
      name: string;
      due: string | null;
      time: string | null;
      priority: TaskPriority | null;
      tag: string | null;
      habitId: string | null;
      repeat: TaskRepeat | null;
    },
    keepOpen = false,
  ) => {
    const name = fields.name.trim();
    if (!name) return;
    seq.current += 1;
    const order = tasks.reduce((min, task) => Math.min(min, task.order), 0) - 1;
    const task: Task = {
      id: `t-${seq.current}-${order}`,
      name,
      done: false,
      due: fields.due,
      time: fields.time,
      priority: fields.priority,
      tag: fields.tag,
      habitId: fields.habitId,
      focus: false,
      createdAt: seq.current,
      order,
      repeat: fields.repeat,
      paused: false,
      lastDone: null,
      undoDue: null,
      canUndo: false,
    };
    onChange([task, ...tasks]);
    if (!keepOpen) setAdding(false);
    if (task.due && task.due > today) setShowUpcoming(true);
    setActiveId(task.id);
  };

  const remove = (id: string) => {
    const removed = tasks.find((task) => task.id === id);
    if (!removed) return;
    onChange(tasks.filter((task) => task.id !== id));
    if (activeId === id) setActiveId(null);
    if (editingId === id) setEditingId(null);
    onUndo(() => onChange(tasks));
  };

  const finish = (task: Task) => {
    const result = advanceTask(task, today);
    onChange(tasks.map((item) => (item.id === task.id ? result.task : item)));
    if (result.notice) onToast?.(result.notice);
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
    const section = task.done ? done : task.focus ? pinned : groups[bucket(task, today)];
    const top = section.reduce((min, item) => Math.min(min, item.order), task.order);
    patch(task.id, { focus: true, order: top - 1 });
  };

  const applyVisibleOrder = (nextVisible: Task[]) => {
    const ranks = nextVisible.map((task) => task.order).sort((a, b) => a - b);
    const unique = ranks.every((value, index) => index === 0 || value > ranks[index - 1]);
    const assigned = unique ? ranks : nextVisible.map((_, index) => index);
    const orderOf = new Map(nextVisible.map((task, index) => [task.id, assigned[index]]));
    onChange(tasks.map((task) => (orderOf.has(task.id) ? { ...task, order: orderOf.get(task.id) ?? task.order } : task)));
  };

  const move = (id: string, direction: -1 | 1) => {
    const task = visible.find((item) => item.id === id);
    if (!task) return;
    const list = groups[bucket(task, today)];
    const index = list.findIndex((item) => item.id === id);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= list.length) return;
    const copy = list.slice();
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
      if (adding) {
        if (event.key === "Escape") {
          event.preventDefault();
          requestCloseRef.current();
        }
        return;
      }
      if (editingId) return;
      if ((event.key === "n" || event.key === "N") && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setAdding(true);
        return;
      }
      if (typing) return;
      if (event.key === "Escape") {
        if (help) {
          event.preventDefault();
          setHelp(false);
        }
        return;
      }
      if ((event.key === " " || event.code === "Space") && target?.tagName === "BUTTON") return;
      const ids = visible.map((task) => task.id);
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
        if (task) finish(task);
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
    <Window
      className="tasks flex w-full min-w-0 max-w-full min-h-0 flex-col md:h-auto md:min-h-0 md:flex-1"
      bodyClassName="flex min-h-0 w-full min-w-0 max-w-full flex-1 flex-col overflow-x-hidden overflow-y-auto [&>*]:min-w-0"
    >
      <style>{`.heytick-app .tasks.os-window { overflow: visible; }`}</style>
      <h1 className="font-semibold tracking-tight text-3xl leading-[1.15] sm:text-5xl">Tasks</h1>
      <div className="mt-3 flex items-center gap-2 sm:mt-4">
        <p className="min-w-0 flex-1 truncate text-[14px] text-[#444]">
          {openAll.length} open
          <span className="px-2 text-[#a8a29e]">·</span>
          {overdueCount} overdue
        </p>
        <button
          type="button"
          aria-label="How tasks are sorted"
          onClick={() => setHelp(true)}
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-[#d6d3cd] text-[12px] text-[#6b6862]"
        >
          ?
        </button>
        <button
          ref={addButtonRef}
          type="button"
          onClick={() => setAdding(true)}
          style={{ fontSize: 14, fontWeight: 700 }}
          className="btn-retro ml-auto inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#fde047] px-3.5"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          Add task
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Tasks">
        {(
          [
            ["todo", "To do"],
            ["recurring", "Recurring"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`rounded-full border-2 border-[#1c1917] px-3 py-1 text-[13px] ${tab === id ? "bg-[#fde047]" : "bg-white"}`}
            style={{ fontWeight: 700 }}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "recurring" ? (
        <RecurringList tasks={repeating} today={today} onPatch={patch} />
      ) : (
        <>
      {openAll.length === 0 ? <p className="mt-4 text-[15px] text-[#6b6862]">Nothing open. Nice.</p> : null}
      {([
        ["Pinned", pinned, false],
        ["Overdue", groups.overdue, true],
        ["Today", groups.today, false],
        ["Upcoming", groups.upcoming, false],
        ["No date", groups.none, false],
      ] as const).map(([label, list, alert]) =>
        list.length ? (
          <section key={label} className="mt-5">
            {label === "Upcoming" ? (
              <button
                type="button"
                aria-expanded={showUpcoming}
                onClick={() => setShowUpcoming((value) => !value)}
                className="flex items-center gap-2 text-[19px] font-semibold tracking-tight leading-[1.15] text-[#1c1917] sm:text-[22px]"
              >
                <svg viewBox="0 0 24 24" className={`h-5 w-5 transition-transform ${showUpcoming ? "rotate-90" : ""}`} aria-hidden="true">
                  <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Upcoming
                <span className="inline-flex min-w-6 items-center justify-center rounded-full border-2 border-[#1c1917] px-2 text-[13px] leading-5" style={{ fontWeight: 700 }}>
                  {list.length}
                </span>
              </button>
            ) : (
              <h2 className={`flex items-center gap-2 text-[19px] font-semibold tracking-tight leading-[1.15] sm:text-[22px] ${alert ? "text-[#dc2626]" : "text-[#1c1917]"}`}>
                {label}
                <span className={`inline-flex min-w-6 items-center justify-center rounded-full border-2 px-2 text-[13px] leading-5 ${alert ? "border-[#dc2626]" : "border-[#1c1917]"}`} style={{ fontWeight: 700 }}>
                  {list.length}
                </span>
              </h2>
            )}
            {label === "Upcoming" && !showUpcoming ? null : (
            <ul className="mt-2 grid w-full min-w-0 grid-cols-1 gap-2.5 pb-1 pr-1">
              {list.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  stacks={stacks}
                  today={today}
                  active={activeId === task.id}
                  onFinish={() => finish(task)}
                  onActivate={() => setActiveId(task.id)}
                  onEdit={() => {
                    setActiveId(task.id);
                    setEditingId(task.id);
                  }}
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
                    const from = list.findIndex((item) => item.id === fromId);
                    const to = list.findIndex((item) => item.id === task.id);
                    if (from < 0 || to < 0) return;
                    const copy = list.slice();
                    const [item] = copy.splice(from, 1);
                    copy.splice(to, 0, item);
                    applyVisibleOrder(copy);
                  }}
                />
              ))}
            </ul>
            )}
          </section>
        ) : null,
      )}
      <button
        type="button"
        aria-expanded={showDone}
        onClick={() => setShowDone((value) => !value)}
        className="mt-5 flex items-center gap-2 text-[19px] font-semibold tracking-tight leading-[1.15] text-[#1c1917] sm:text-[22px]"
      >
        <svg viewBox="0 0 24 24" className={`h-5 w-5 transition-transform ${showDone ? "rotate-90" : ""}`} aria-hidden="true">
          <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Done
        <span className="inline-flex min-w-6 items-center justify-center rounded-full border-2 border-[#1c1917] px-2 text-[13px] leading-5" style={{ fontWeight: 700 }}>
          {done.length}
        </span>
      </button>
      {showDone ? (
        <ul className="mt-2 grid w-full min-w-0 grid-cols-1 gap-2.5 pb-1 pr-1">
          {done.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              stacks={stacks}
              today={today}
              active={activeId === task.id}
              onFinish={() => finish(task)}
              onActivate={() => setActiveId(task.id)}
              onEdit={() => {
                setActiveId(task.id);
                setEditingId(task.id);
              }}
              onDelete={() => remove(task.id)}
              onPin={() => pin(task)}
            />
          ))}
        </ul>
      ) : null}
        </>
      )}
      <div className="h-12" aria-hidden="true" />
      {help ? (
        <Sheet title="shortcuts.txt" onClose={() => setHelp(false)}>
          <ul className="grid gap-2 text-[14px]">
            <li>Pinned tasks sit at the top. Everything else is overdue, then today, then upcoming, then no date.</li>
            <li>N new task</li>
            <li>Shift + Enter add another</li>
            <li>Space toggle</li>
            <li>E edit</li>
            <li>Del delete</li>
            <li>Alt + arrows reorder</li>
          </ul>
        </Sheet>
      ) : null}
      {adding ? (
        <AddTaskDialog
          today={today}
          returnFocusRef={addButtonRef}
          requestCloseRef={requestCloseRef}
          onClose={() => setAdding(false)}
          onAdd={add}
        />
      ) : null}
      {editingTask ? (
        <TaskEditor
          task={editingTask}
          today={today}
          onClose={() => setEditingId(null)}
          onSave={(next) => {
            patch(editingTask.id, next.due === editingTask.due ? next : { ...next, canUndo: false, undoDue: null });
            setEditingId(null);
          }}
        />
      ) : null}
    </Window>
  );
}

const fieldClass = "h-10 w-full rounded-xl border-2 border-[#1c1917] bg-white px-3 outline-none transition focus:shadow-[2px_2px_0_#1c1917] focus:outline-none focus-visible:outline-none";

type QuickField = { due: string | null; time: string | null; priority: TaskPriority | null; tag: string };

const CHIP_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function choiceClass(on: boolean) {
  return `inline-flex h-8 items-center gap-1.5 rounded-full border-2 px-3 ${on ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#d6d3cd] bg-transparent text-[#6b6862]"}`;
}

function formatChipDate(iso: string) {
  const [, month, day] = iso.split("-").map(Number);
  return `${day} ${CHIP_MONTHS[month - 1] ?? ""}`;
}

function openNativePicker(input: HTMLInputElement | null) {
  try {
    input?.showPicker();
  } catch {
    input?.focus();
  }
}

function blurPicker(input: HTMLInputElement) {
  window.setTimeout(() => input.blur(), 0);
}

function clockFromMatch(hourText: string, minuteText: string | undefined, suffix?: string) {
  let hour = Number(hourText);
  const minute = Number(minuteText ?? "0");
  if (!Number.isFinite(hour) || minute > 59) return null;
  if (suffix) {
    const meridiem = suffix.toLowerCase();
    if (hour < 1 || hour > 12) return null;
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
  } else if (hour > 23) {
    return null;
  }
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function cutTokens(source: string, pattern: RegExp) {
  const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
  const global = new RegExp(pattern.source, flags);
  return { text: source.replace(global, " "), matches: [...source.matchAll(global)] };
}

function parseQuickAdd(text: string, today: string) {
  const tags = cutTokens(text, /#([a-z0-9][a-z0-9-]*)/i);
  const priorities = cutTokens(tags.text, /!(high|medium|med|low|none)\b/i);
  const times = cutTokens(priorities.text, /\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i);
  const dates = cutTokens(times.text, /\b(next week|tomorrow|today)\b/i);
  const timeMatch = [...times.matches].reverse().find((match) => clockFromMatch(match[1] || match[4], match[2] || match[5], match[3]));
  const time = timeMatch ? clockFromMatch(timeMatch[1] || timeMatch[4], timeMatch[2] || timeMatch[5], timeMatch[3]) : null;
  const dateWord = dates.matches.at(-1)?.[1].toLowerCase();
  const priorityWord = priorities.matches.at(-1)?.[1].toLowerCase();
  const priority: TaskPriority | null =
    priorityWord === "high" ? 2 : priorityWord === "low" ? 0 : priorityWord === "med" || priorityWord === "medium" ? 1 : null;
  return {
    name: dates.text.replace(/\s+/g, " ").trim(),
    hasDue: Boolean(dateWord),
    due: dateWord === "next week" ? addDays(today, 7) : dateWord === "tomorrow" ? addDays(today, 1) : dateWord === "today" ? today : null,
    hasTime: Boolean(time),
    time,
    hasPriority: Boolean(priorityWord),
    priority: priorityWord ? priority : null,
    hasTag: tags.matches.length > 0,
    tag: tags.matches.at(-1)?.[1] ?? null,
  };
}

function withoutQuickTokens(text: string, kinds: Array<"due" | "time" | "priority" | "tag">) {
  let next = text;
  if (kinds.includes("tag")) next = next.replace(/#[a-z0-9][a-z0-9-]*/gi, " ");
  if (kinds.includes("priority")) next = next.replace(/!(?:high|medium|med|low|none)\b/gi, " ");
  if (kinds.includes("time")) next = next.replace(/\b\d{1,2}(?::[0-5]\d)?\s*(?:am|pm)\b|\b(?:[01]?\d|2[0-3]):[0-5]\d\b/gi, " ");
  if (kinds.includes("due")) next = next.replace(/\b(?:next week|tomorrow|today)\b/gi, " ");
  return next.replace(/\s+/g, " ").trim();
}

function focusable(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("button, input, select, textarea")].filter((element) => {
    if (element.tabIndex < 0 || ("disabled" in element && Boolean((element as HTMLButtonElement).disabled))) return false;
    const style = window.getComputedStyle(element);
    return style.display !== "none" && style.visibility !== "hidden" && element.getClientRects().length > 0;
  });
}

function AddTaskDialog({
  today,
  returnFocusRef,
  requestCloseRef,
  onClose,
  onAdd,
}: {
  today: string;
  returnFocusRef: { current: HTMLButtonElement | null };
  requestCloseRef: { current: () => void };
  onClose: () => void;
  onAdd: (
    fields: {
      name: string;
      due: string | null;
      time: string | null;
      priority: TaskPriority | null;
      tag: string | null;
      habitId: string | null;
      repeat: TaskRepeat | null;
    },
    keepOpen?: boolean,
  ) => void;
}) {
  const [name, setName] = useState("");
  const [due, setDue] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority | null>(null);
  const [tag, setTag] = useState("");
  const [repeatKind, setRepeatKind] = useState<TaskRepeat["type"] | "never">("never");
  const [customDays, setCustomDays] = useState<number[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const auto = useRef<QuickField>({ due: null, time: null, priority: null, tag: "" });
  const tomorrow = addDays(today, 1);
  const preset = due === today ? "today" : due === tomorrow ? "tomorrow" : null;
  const custom = Boolean(due && !preset);
  const cleaned = parseQuickAdd(name, today).name.trim();
  const ready = Boolean(cleaned);
  const repeat = builtRepeat(repeatKind, customDays, due, today);
  const dirty = Boolean(name.trim() || due || time || priority !== null || tag.trim() || repeat);

  const requestClose = () => {
    if (dirty && !window.confirm("Discard this task?")) return;
    onClose();
  };

  const forgetToken = (kind: "due" | "time" | "priority" | "tag") => {
    setName((current) => withoutQuickTokens(current, [kind]));
    auto.current = { ...auto.current, [kind]: kind === "tag" ? "" : null };
  };

  const onName = (text: string) => {
    const previous = auto.current;
    const parsed = parseQuickAdd(text, today);
    let nextDue = parsed.hasDue ? parsed.due : due === previous.due ? null : due;
    const nextTime = parsed.hasTime ? parsed.time : time === previous.time ? null : time;
    const impliedToday = Boolean(parsed.hasTime && !parsed.hasDue && !nextDue && parsed.time);
    if (impliedToday) nextDue = today;
    const nextPriority = parsed.hasPriority ? parsed.priority : priority === previous.priority ? null : priority;
    const nextTag = parsed.hasTag ? (parsed.tag ?? "") : tag === previous.tag ? "" : tag;
    auto.current = {
      due: parsed.hasDue ? parsed.due : impliedToday ? today : null,
      time: parsed.hasTime ? parsed.time : null,
      priority: parsed.hasPriority ? parsed.priority : null,
      tag: parsed.hasTag ? (parsed.tag ?? "") : "",
    };
    setName(text);
    setDue(nextDue);
    setTime(nextDue ? nextTime : null);
    setPriority(nextPriority);
    setTag(nextTag);
  };

  const submit = (keepOpen: boolean) => {
    if (!cleaned) return;
    onAdd(
      {
        name: cleaned,
        due,
        time: due ? time : null,
        priority,
        tag: tag.trim() || null,
        habitId: null,
        repeat,
      },
      keepOpen,
    );
    if (!keepOpen) return;
    auto.current = { due: null, time: null, priority: null, tag: "" };
    setName("");
    setDue(null);
    setTime(null);
    setPriority(null);
    setTag("");
    setRepeatKind("never");
    setCustomDays([]);
    nameRef.current?.focus();
  };

  useEffect(() => {
    requestCloseRef.current = requestClose;
  });

  useEffect(() => {
    const panel = panelRef.current;
    const returnFocus = returnFocusRef.current;
    mountedRef.current = true;
    nameRef.current?.focus();
    const onTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !panel) return;
      const items = focusable(panel);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    panel?.addEventListener("keydown", onTab);
    return () => {
      mountedRef.current = false;
      panel?.removeEventListener("keydown", onTab);
      window.setTimeout(() => {
        if (!mountedRef.current) returnFocus?.focus();
      }, 0);
    };
  }, [returnFocusRef]);

  const chooseDue = (date: string) => {
    forgetToken("due");
    if (due === date) {
      setDue(null);
      setTime(null);
      return;
    }
    setDue(date);
  };

  const openPicker = (input: HTMLInputElement | null) => {
    try {
      input?.showPicker();
    } catch {
      input?.focus();
    }
  };

  const closePicker = (input: HTMLInputElement) => {
    window.setTimeout(() => input.blur(), 0);
  };

  const clearDue = () => {
    forgetToken("due");
    forgetToken("time");
    setDue(null);
    setTime(null);
  };

  return (
    <Sheet
      title="add-task.txt"
      onClose={requestClose}
      panelRef={panelRef}
      wide
      showClose={false}
      panelClassName="max-h-[calc(100dvh-2rem)]"
      bodyClassName="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white px-4 py-7"
    >
      <form
        className="grid grid-cols-1 items-center gap-x-3 gap-y-3.5 sm:grid-cols-[84px_minmax(0,1fr)]"
        onSubmit={(event) => {
          event.preventDefault();
          submit(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.shiftKey) {
            event.preventDefault();
            submit(true);
          }
        }}
      >
        <input
          ref={nameRef}
          value={name}
          onChange={(event) => onName(event.target.value)}
          placeholder="What needs doing?"
          aria-label="Task name"
          style={{ fontSize: 16, fontWeight: 400, fontFamily: "inherit", outline: "none" }}
          className={`${fieldClass} sm:col-span-2 placeholder:text-[#c4c0b8]`}
        />
        <span className="self-start pt-2 text-[13px] leading-5 text-[#666]">Due</span>
        <div className="flex min-w-0 flex-wrap items-center gap-2 self-start">
          <button type="button" aria-pressed={preset === "today"} onClick={() => chooseDue(today)} style={{ fontSize: 13, fontWeight: 500 }} className={choiceClass(preset === "today")}>
            Today
          </button>
          <button type="button" aria-pressed={preset === "tomorrow"} onClick={() => chooseDue(tomorrow)} style={{ fontSize: 13, fontWeight: 500 }} className={choiceClass(preset === "tomorrow")}>
            Tomorrow
          </button>
          <span className="relative">
            <button type="button" aria-pressed={custom} onClick={() => openPicker(dateRef.current)} style={{ fontSize: 13, fontWeight: 500 }} className={choiceClass(custom)}>
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M8 3v4M16 3v4M4 10h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              {custom && due ? formatChipDate(due) : "Pick date"}
            </button>
            <input
              ref={dateRef}
              type="date"
              value={custom ? due ?? "" : ""}
              aria-label="Due date"
              tabIndex={-1}
              onInput={(event) => {
                if (/^\d{4}-\d{2}-\d{2}$/.test(event.currentTarget.value)) closePicker(event.currentTarget);
              }}
              onChange={(event) => {
                const next = event.target.value || null;
                forgetToken("due");
                setDue(next);
                if (!next) setTime(null);
                closePicker(event.currentTarget);
              }}
              className="pointer-events-none absolute inset-0 opacity-0"
            />
          </span>
          {due ? (
            <span className="relative">
              <button type="button" onClick={() => openPicker(timeRef.current)} style={{ fontSize: 13, fontWeight: 500 }} className="inline-flex h-8 items-center rounded-full border-2 border-[#1c1917] bg-white px-3">
                {time ? formatClock(time) : "Add time"}
              </button>
              <input
                ref={timeRef}
                type="time"
                value={time ?? ""}
                aria-label="Time"
                tabIndex={-1}
                onInput={(event) => {
                  if (/^\d{2}:\d{2}$/.test(event.currentTarget.value)) closePicker(event.currentTarget);
                }}
                onChange={(event) => {
                  const next = event.target.value || null;
                  if (!next) return;
                  forgetToken("time");
                  setTime(next);
                  closePicker(event.currentTarget);
                }}
                className="pointer-events-none absolute inset-0 opacity-0"
              />
            </span>
          ) : null}
          {due ? (
            <button type="button" aria-label="Clear due" onClick={clearDue} className="grid h-7 w-7 place-items-center rounded-full text-[#666] hover:bg-[#eee]">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>
        <span className="text-[13px] leading-5 text-[#6b6862]">Priority</span>
        <div className="grid h-10 grid-cols-3 overflow-hidden rounded-[10px] border-2 border-[#1c1917]" role="group" aria-label="Priority">
          {PRIORITY_CHOICES.map((choice, index) => (
            <button
              key={choice.label}
              type="button"
              aria-pressed={priority === choice.value}
              onClick={() => {
                forgetToken("priority");
                setPriority(priority === choice.value ? null : choice.value);
              }}
              style={{ fontSize: 13, fontWeight: 500 }}
              className={`h-full w-full border-0 ${priority === choice.value ? "bg-[#fde047]" : "bg-transparent"} ${index > 0 ? "border-l-2 border-[#1c1917]" : ""}`}
            >
              {choice.label}
            </button>
          ))}
        </div>
        <span className="text-[13px] leading-5 text-[#6b6862]">Tag</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tag">
          {EXAMPLE_TAGS.map((item) => {
            const on = tag === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  forgetToken("tag");
                  setTag(on ? "" : item);
                }}
                style={{ fontSize: 13, fontWeight: 500 }}
                className={choiceClass(on)}
              >
                {item}
              </button>
            );
          })}
        </div>
        <span className="self-start pt-2 text-[13px] leading-5 text-[#666]">Repeat</span>
        <RepeatPicker kind={repeatKind} days={customDays} onKind={setRepeatKind} onDays={setCustomDays} />
        <div className="flex flex-wrap items-center justify-end gap-2 pt-1 sm:col-span-2">
          <p className="mr-auto text-[13px] text-[#444]">{taskSummary(due, time, repeat, today)}</p>
          <p className="hidden items-center gap-2 text-[12px] text-[#666] sm:flex">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#1c1917] bg-white px-1 font-mono-retro text-[11px] text-[#1c1917]">Enter</kbd>
              add
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#1c1917] bg-white px-1 font-mono-retro text-[11px] text-[#1c1917]">Esc</kbd>
              close
            </span>
          </p>
          <button type="button" onClick={requestClose} style={{ fontSize: 14, fontWeight: 600 }} className="inline-flex h-10 items-center rounded-xl border-2 border-[#d6d3cd] bg-white px-3.5">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!ready}
            style={{ fontSize: 14, fontWeight: 600 }}
            className={`inline-flex h-10 items-center rounded-xl border-2 border-[#1c1917] px-3.5 ${ready ? "btn-retro bg-[#fde047]" : "cursor-not-allowed bg-[#fde047]/50"}`}
          >
            Add task
          </button>
        </div>
      </form>
    </Sheet>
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

function TaskEditor({
  task,
  today,
  onClose,
  onSave,
}: {
  task: Task;
  today: string;
  onClose: () => void;
  onSave: (next: Pick<Task, "name" | "due" | "time" | "priority" | "tag" | "repeat">) => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(task.name);
  const [due, setDue] = useState(task.due);
  const [time, setTime] = useState(task.time);
  const [priority, setPriority] = useState(task.priority);
  const [tag, setTag] = useState(task.tag);
  const [repeatKind, setRepeatKind] = useState<TaskRepeat["type"] | "never">(task.repeat?.type ?? "never");
  const [customDays, setCustomDays] = useState<number[]>(task.repeat?.type === "custom" ? task.repeat.days : []);
  const tomorrow = addDays(today, 1);
  const preset = due === today ? "today" : due === tomorrow ? "tomorrow" : null;
  const custom = Boolean(due && !preset);
  const tags = tag && !EXAMPLE_TAGS.includes(tag as (typeof EXAMPLE_TAGS)[number]) ? [...EXAMPLE_TAGS, tag] : EXAMPLE_TAGS;
  const repeat = builtRepeat(repeatKind, customDays, due, today);
  const cleaned = name.trim();
  const dirty = cleaned !== task.name || due !== task.due || time !== task.time || priority !== task.priority || tag !== task.tag || JSON.stringify(repeat) !== JSON.stringify(task.repeat);

  const requestClose = () => {
    if (dirty && !window.confirm("Discard these changes?")) return;
    onClose();
  };

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <Sheet
      title="edit-task.txt"
      onClose={requestClose}
      wide
      showClose={false}
      panelClassName="max-h-[calc(100dvh-2rem)]"
      bodyClassName="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white px-4 py-7"
    >
      <form
        className="grid grid-cols-1 items-center gap-x-3 gap-y-3.5 sm:grid-cols-[84px_minmax(0,1fr)]"
        onSubmit={(event) => {
          event.preventDefault();
          if (!cleaned) return;
          onSave({ name: cleaned, due, time: due ? time : null, priority, tag, repeat });
        }}
      >
      <input
        ref={nameRef}
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-label="Task name"
        style={{ fontSize: 16, fontWeight: 400, fontFamily: "inherit", outline: "none" }}
        className={`${fieldClass} sm:col-span-2`}
      />
      <span className="self-start pt-2 text-[13px] leading-5 text-[#666]">Due</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2 self-start">
        <button
          type="button"
          aria-pressed={preset === "today"}
          onClick={() => {
            if (preset === "today") {
              setDue(null);
              setTime(null);
              return;
            }
            setDue(today);
          }}
          style={{ fontSize: 13, fontWeight: 500 }}
          className={choiceClass(preset === "today")}
        >
          Today
        </button>
        <button
          type="button"
          aria-pressed={preset === "tomorrow"}
          onClick={() => {
            if (preset === "tomorrow") {
              setDue(null);
              setTime(null);
              return;
            }
            setDue(tomorrow);
          }}
          style={{ fontSize: 13, fontWeight: 500 }}
          className={choiceClass(preset === "tomorrow")}
        >
          Tomorrow
        </button>
        <span className="relative">
          <button type="button" aria-pressed={custom} onClick={() => openNativePicker(dateRef.current)} style={{ fontSize: 13, fontWeight: 500 }} className={choiceClass(custom)}>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
              <rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M8 3v4M16 3v4M4 10h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {custom && due ? formatChipDate(due) : "Pick date"}
          </button>
          <input
            ref={dateRef}
            type="date"
            value={custom ? due ?? "" : ""}
            aria-label={`Due date for ${task.name}`}
            tabIndex={-1}
            onInput={(event) => {
              if (/^\d{4}-\d{2}-\d{2}$/.test(event.currentTarget.value)) blurPicker(event.currentTarget);
            }}
            onChange={(event) => {
              const next = event.target.value || null;
              setDue(next);
              if (!next) setTime(null);
              blurPicker(event.currentTarget);
            }}
            className="pointer-events-none absolute inset-0 opacity-0"
          />
        </span>
        {due ? (
          <span className="relative">
            <button type="button" onClick={() => openNativePicker(timeRef.current)} style={{ fontSize: 13, fontWeight: 500 }} className="inline-flex h-8 items-center rounded-full border-2 border-[#1c1917] bg-white px-3">
              {time ? formatClock(time) : "Add time"}
            </button>
            <input
              ref={timeRef}
              type="time"
              value={time ?? ""}
              aria-label={`Time for ${task.name}`}
              tabIndex={-1}
              onInput={(event) => {
                if (/^\d{2}:\d{2}$/.test(event.currentTarget.value)) blurPicker(event.currentTarget);
              }}
              onChange={(event) => {
                if (!event.target.value) return;
                setTime(event.target.value);
                blurPicker(event.currentTarget);
              }}
              className="pointer-events-none absolute inset-0 opacity-0"
            />
          </span>
        ) : null}
        {due ? (
          <button
            type="button"
            aria-label={`Clear due for ${task.name}`}
            onClick={() => {
              setDue(null);
              setTime(null);
            }}
            className="grid h-7 w-7 place-items-center rounded-full text-[#666] hover:bg-[#eee]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>
      <span className="text-[13px] leading-5 text-[#6b6862]">Priority</span>
      <div className="grid h-10 w-full max-w-md grid-cols-3 overflow-hidden rounded-[10px] border-2 border-[#1c1917]" role="group" aria-label={`Priority for ${task.name}`}>
        {PRIORITY_CHOICES.map((choice, index) => (
          <button
            key={choice.label}
            type="button"
            aria-pressed={priority === choice.value}
            onClick={() => setPriority(priority === choice.value ? null : choice.value)}
            style={{ fontSize: 13, fontWeight: 500 }}
            className={`h-full w-full border-0 ${priority === choice.value ? "bg-[#fde047]" : "bg-transparent"} ${index > 0 ? "border-l-2 border-[#1c1917]" : ""}`}
          >
            {choice.label}
          </button>
        ))}
      </div>
      <span className="text-[13px] leading-5 text-[#6b6862]">Tag</span>
      <div className="flex flex-wrap gap-2" role="group" aria-label={`Tag for ${task.name}`}>
        {tags.map((item) => {
          const on = tag === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={on}
              onClick={() => setTag(on ? null : item)}
              style={{ fontSize: 13, fontWeight: 500 }}
              className={choiceClass(on)}
            >
              {item}
            </button>
          );
        })}
      </div>
      <span className="self-start pt-2 text-[13px] leading-5 text-[#666]">Repeat</span>
      <RepeatPicker kind={repeatKind} days={customDays} onKind={setRepeatKind} onDays={setCustomDays} />
      <div className="flex flex-wrap items-center justify-end gap-2 pt-1 sm:col-span-2">
        <p className="mr-auto text-[13px] text-[#444]">{taskSummary(due, time, repeat, today)}</p>
        <button type="button" onClick={requestClose} style={{ fontSize: 14, fontWeight: 600 }} className="inline-flex h-10 items-center rounded-xl border-2 border-[#d6d3cd] bg-white px-3.5">
          Cancel
        </button>
        <button
          type="submit"
          disabled={!cleaned}
          style={{ fontSize: 14, fontWeight: 600 }}
          className={`inline-flex h-10 items-center rounded-xl border-2 border-[#1c1917] px-3.5 ${cleaned ? "btn-retro bg-[#fde047]" : "cursor-not-allowed bg-[#fde047]/50"}`}
        >
          Save
        </button>
      </div>
      </form>
    </Sheet>
  );
}

function TaskRow({
  task,
  stacks,
  today,
  active,
  onFinish,
  onActivate,
  onEdit,
  onDelete,
  onPin,
  draggable = false,
  onDragStart,
  onDrop,
}: {
  task: Task;
  stacks: Stack[];
  today: string;
  active: boolean;
  onFinish: () => void;
  onActivate: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPin: () => void;
  draggable?: boolean;
  onDragStart?: () => void;
  onDrop?: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const [dragging, setDragging] = useState(false);
  const overdue = Boolean(task.due && task.due < today && !task.done);
  const dueText = task.due ? `${dueLabel(task.due, today)}${task.time ? ` · ${formatClock(task.time)}` : ""}` : task.time ? formatClock(task.time) : "";
  const meta = [task.tag ? `#${task.tag}` : null, priorityMeta(task.priority), repeatMeta(task), routineMark(stacks, task.id)].filter((part) => part != null && part !== "");
  function dueChip() {
    const chip = "inline-block max-w-full rounded-full border-2 px-2.5 py-1 text-left text-[12px] font-medium leading-tight break-words";
    if (overdue && task.due) {
      return (
        <span className={`${chip} border-[#dc2626] bg-[#ffe1e1] text-[#dc2626]`}>
          Overdue {formatShortDate(task.due)}
        </span>
      );
    }
    if (!overdue && dueText) {
      return (
        <span className={`${chip} ${task.due === today ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#d6d3cd] bg-transparent text-[#1c1917]"}`}>
          {dueText}
        </span>
      );
    }
    return null;
  }

  useEffect(() => {
    if (!menu) return;
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenu(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);

  const chip = dueChip();
  const checked = task.done || task.lastDone === today;

  return (
    <li
      draggable={draggable}
      className={`group relative box-border w-full min-w-0 max-w-full rounded-xl border-2 border-[#1c1917] px-3 py-2.5 shadow-[3px_3px_0_#1c1917] outline-none transition-colors ${menu ? "z-20" : ""} ${overdue ? "bg-[#fff1f0]" : "bg-white"} ${active && !overdue ? "bg-[#fffbeb]" : ""} ${dragging ? "opacity-60" : ""}`}
      onMouseDown={onActivate}
      onDragStart={(event) => {
        if (!draggable) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
        const rect = event.currentTarget.getBoundingClientRect();
        event.dataTransfer.setDragImage(event.currentTarget, event.clientX - rect.left, event.clientY - rect.top);
        setDragging(true);
        onDragStart?.();
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={(event) => {
        if (!draggable) return;
        event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop?.();
      }}
    >
      <div className="grid w-full min-w-0 grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-2.5 gap-y-1.5 outline-none sm:grid-cols-[28px_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3" onClick={() => setMenu(false)}>
        <span className="col-start-1 row-start-1 pt-0.5 sm:pt-0" onClick={(event) => event.stopPropagation()}>
          <Check on={checked} label={task.name} onToggle={onFinish} />
        </span>
        <span className="col-start-2 row-start-1 min-w-0">
          <span style={{ fontSize: 16, fontWeight: 400 }} className={`block break-words leading-snug outline-none sm:truncate ${checked ? "text-[#a8a29e] line-through" : "text-[#1c1917]"}`}>
            {task.name}
          </span>
          {meta.length ? (
            <span className="mt-1 hidden flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-snug text-[#6b6862] sm:flex">
              {meta.map((part, index) => (
                <span key={index} className="inline-flex items-center gap-1.5">
                  {index > 0 ? <span aria-hidden="true">·</span> : null}
                  {part}
                </span>
              ))}
            </span>
          ) : null}
        </span>
        <span className="col-start-3 row-start-1 flex shrink-0 items-center sm:col-start-4">
          <button
            type="button"
            aria-pressed={task.focus}
            aria-label={task.focus ? `Unpin ${task.name}` : `Pin ${task.name}`}
            onClick={(event) => {
              event.stopPropagation();
              onPin();
            }}
            className={`grid h-7 w-7 place-items-center rounded-lg ${task.focus ? "bg-[#fde047] text-[#1c1917]" : "text-[#c4c0b8]"}`}
          >
            <PinIcon filled={task.focus} />
          </button>
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label={`Settings for ${task.name}`}
              aria-expanded={menu}
              aria-haspopup="menu"
              onClick={(event) => {
                event.stopPropagation();
                setMenu((open) => !open);
              }}
              className={`grid h-7 w-7 place-items-center rounded-lg text-[16px] text-[#6b6862] ${menu ? "opacity-100" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"}`}
            >
              ···
            </button>
            {menu ? (
              <div role="menu" className="absolute top-9 right-0 z-10 grid min-w-32 overflow-hidden rounded-lg border-2 border-[#1c1917] bg-white shadow-[3px_4px_0_#1c1917]">
                <button
                  type="button"
                  role="menuitem"
                  className="px-3 py-1.5 text-left text-[13px] hover:bg-[#fffbeb]"
                  onClick={(event) => {
                    event.stopPropagation();
                    setMenu(false);
                    onEdit();
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="border-t-2 border-[#1c1917] px-3 py-1.5 text-left text-[13px] hover:bg-[#fffbeb]"
                  onClick={(event) => {
                    event.stopPropagation();
                    setMenu(false);
                    onDelete();
                  }}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        </span>
        {chip ? <span className="col-span-2 col-start-2 row-start-2 min-w-0 max-w-full sm:col-span-1 sm:col-start-3 sm:row-start-1">{chip}</span> : null}
        {meta.length ? (
          <span className={`col-span-2 col-start-2 flex min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] leading-snug break-words text-[#6b6862] sm:hidden ${chip ? "row-start-3" : "row-start-2"}`}>
            {meta.map((part, index) => (
              <span key={index} className="inline-flex items-center gap-1.5">
                {index > 0 ? <span aria-hidden="true">·</span> : null}
                {part}
              </span>
            ))}
          </span>
        ) : null}
      </div>
    </li>
  );
}

const REPEAT_CHOICES: { id: TaskRepeat["type"] | "never"; label: string }[] = [
  { id: "never", label: "Never" },
  { id: "daily", label: "Daily" },
  { id: "weekdays", label: "Weekdays" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "custom", label: "Custom" },
];

function builtRepeat(kind: TaskRepeat["type"] | "never", customDays: number[], due: string | null, today: string): TaskRepeat | null {
  if (kind === "never") return null;
  const anchor = due || today;
  if (kind === "daily") return { type: "daily", days: [0, 1, 2, 3, 4, 5, 6] };
  if (kind === "weekdays") return { type: "weekdays", days: [1, 2, 3, 4, 5] };
  if (kind === "weekly") return { type: "weekly", days: [weekdayIndex(anchor)] };
  if (kind === "monthly") return { type: "monthly", days: [Number(anchor.slice(8))] };
  return { type: "custom", days: [...customDays].sort((a, b) => a - b) };
}

function taskSummary(due: string | null, time: string | null, repeat: TaskRepeat | null, today: string) {
  const when = !due ? "No due date" : due === today ? "Due today" : due === addDays(today, 1) ? "Due tomorrow" : `Due ${formatChipDate(due)}`;
  const parts = [when];
  if (time) parts.push(formatClock(time));
  if (repeat) parts.push(`repeats ${repeatPhrase(repeat, due)}`);
  return parts.join(" · ");
}

function RepeatPicker({
  kind,
  days,
  onKind,
  onDays,
}: {
  kind: TaskRepeat["type"] | "never";
  days: number[];
  onKind: (kind: TaskRepeat["type"] | "never") => void;
  onDays: (days: number[]) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Repeat">
      {REPEAT_CHOICES.map((choice) => (
        <button key={choice.id} type="button" aria-pressed={kind === choice.id} onClick={() => onKind(choice.id)} style={{ fontSize: 13, fontWeight: 500 }} className={choiceClass(kind === choice.id)}>
          {choice.label}
        </button>
      ))}
      {kind === "custom" ? (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Repeat days">
          {DAY_LETTERS.map((letter, index) => {
            const on = days.includes(index);
            return (
              <button
                key={DAY_NAMES[index]}
                type="button"
                aria-pressed={on}
                aria-label={DAY_NAMES[index]}
                onClick={() => onDays(on ? days.filter((day) => day !== index) : [...days, index].sort((a, b) => a - b))}
                className={`grid h-8 w-8 place-items-center rounded-full border-2 text-[12px] ${on ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#d6d3cd] bg-white text-[#6b6862]"}`}
                style={{ fontWeight: 700 }}
              >
                {letter}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function RecurringList({ tasks, today, onPatch }: { tasks: Task[]; today: string; onPatch: (id: string, next: Partial<Task>) => void }) {
  if (!tasks.length) return <p className="mt-4 text-[15px] text-[#6b6862]">No repeating tasks yet.</p>;
  return (
    <ul className="mt-5 grid w-full min-w-0 grid-cols-1 gap-2.5 pb-1 pr-1">
      {tasks.map((task) => {
        const days = task.repeat ? repeatDays(task.repeat, task.due) : [];
        const monthly = task.repeat?.type === "monthly";
        return (
          <li key={task.id} className={`w-full min-w-0 max-w-full rounded-xl border-2 border-[#1c1917] bg-white px-3 py-3 shadow-[3px_3px_0_#1c1917] ${task.paused ? "opacity-60" : ""}`}>
            <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate text-[16px] text-[#1c1917]">{task.name}</p>
                <p className="mt-0.5 text-[13px] text-[#444]">{task.repeat ? `Repeats ${repeatPhrase(task.repeat, task.due)}` : ""}</p>
                {monthly ? null : (
                  <div className="mt-2 flex flex-wrap gap-1" aria-hidden="true">
                    {DAY_LETTERS.map((letter, index) => (
                      <span
                        key={`${task.id}-${DAY_NAMES[index]}`}
                        className={`grid h-6 w-6 place-items-center rounded-full border text-[11px] ${days.includes(index) ? "border-[#1c1917] bg-[#1c1917] text-white" : "border-[#e7e5e4] bg-white text-[#a8a29e]"}`}
                        style={{ fontWeight: 700 }}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {task.due ? (
                  <span className={`inline-flex max-w-full items-center rounded-full border-2 px-2.5 py-1 text-[12px] font-medium leading-tight ${task.due < today ? "border-[#dc2626] bg-[#ffe1e1] text-[#dc2626]" : task.due === today ? "border-[#1c1917] bg-[#fde047] text-[#1c1917]" : "border-[#d6d3cd] text-[#1c1917]"}`}>
                    {task.due < today ? `Overdue  ${formatShortDate(task.due)}` : dueLabel(task.due, today)}
                  </span>
                ) : null}
                <span className="flex items-center gap-2 text-[12px] text-[#6b6862]">
                  {task.paused ? "Paused" : "On"}
                  <Switch on={!task.paused} label={task.paused ? `Resume ${task.name}` : `Pause ${task.name}`} onToggle={() => onPatch(task.id, { paused: !task.paused })} />
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
