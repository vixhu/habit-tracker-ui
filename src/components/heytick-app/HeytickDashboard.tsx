"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getDisplayName } from "@/lib/auth";
import "@/components/heytick/landing.css";
import { todayISO } from "@/lib/dates";
import { burstConfetti } from "./confetti";
import Chrome, { Dock } from "./Chrome";
import { habitLabel, stackLabel } from "./labels";
import SettingsView from "./SettingsView";
import { type DashData, type Habit, type ViewId, bestStreak, currentStreak, cyclePixel, isChecked, loadDash, resetDash, saveDash, stackProgress, toCsv, toggleCheck, viewFromHash, weeklyScore } from "./store";
import { AccountView, CalendarView, ChallengesView, RoutinesView, StatsView, TasksView } from "./Sections";
import TodayView, { suggestHabit } from "./TodayView";
import { Check, Sheet } from "./ui";

type Toast = { id: number; text: string; undo?: () => void };

function download(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function firstOpenStack(data: DashData, date: string) {
  return data.stacks.find((stack) => {
    const progress = stackProgress(data, stack.id, date);
    return progress.total > 0 && progress.done < progress.total;
  })?.id;
}

export default function HeytickDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashData | null>(null);
  const [view, setView] = useState<ViewId>("habits");
  const [date, setDate] = useState(todayISO());
  const [stackId, setStackId] = useState("morning");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [naming, setNaming] = useState(false);
  const [stackName, setStackName] = useState("");
  const [quick, setQuick] = useState(false);
  const [postcard, setPostcard] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pixelHabit, setPixelHabit] = useState("all");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const toastId = useRef(1);
  const celebrated = useRef(new Set<string>());

  const pushToast = useCallback((text: string, undo?: () => void) => {
    const id = toastId.current;
    toastId.current += 1;
    setToasts([{ id, text, undo }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const loaded = loadDash();
      const today = todayISO();
      setData(loaded);
      setStackId(firstOpenStack(loaded, today) || loaded.stacks[0]?.id || "morning");
      setView(viewFromHash(window.location.hash));
      setDate(today);
      setName(getDisplayName() || "vichu");
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (data) saveDash(data);
  }, [data]);

  useEffect(() => {
    function onHash() {
      setView(viewFromHash(window.location.hash));
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "t") {
        event.preventDefault();
        setQuick(true);
      }
      if (event.key === "Escape") {
        setQuick(false);
        setPostcard(false);
        setConfirmReset(false);
        setEditing(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          window.setTimeout(() => {
            setRunning(false);
            pushToast("Focus block finished.");
          }, 0);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, pushToast]);

  const today = todayISO();
  const stack = data?.stacks.find((item) => item.id === stackId) || data?.stacks[0];
  const streak = data ? currentStreak(data, today) : 0;
  const best = data ? bestStreak(data, today) : 0;
  const week = data ? weeklyScore(data, today) : 0;
  const focus = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  function openView(next: ViewId) {
    setView(next);
    const slug = next === "stats" ? "progress" : next;
    const hash = next === "habits" ? "/today" : `/today#${slug}`;
    window.history.pushState(null, "", hash);
  }

  function commit(next: DashData) {
    setData(next);
  }

  function check(habitId: string, onDate = date) {
    if (!data) return;
    const habit = data.habits.find((item) => item.id === habitId);
    const active = habit?.stackId || stack?.id;
    if (!active) return;
    const before = stackProgress(data, active, onDate);
    const marking = !isChecked(data, onDate, habitId);
    const next = toggleCheck(data, onDate, habitId);
    const after = stackProgress(next, active, onDate);
    const key = `${active}:${onDate}`;
    if (before.total > 0 && after.done === after.total && before.done < before.total && !celebrated.current.has(key)) {
      celebrated.current.add(key);
      burstConfetti();
      const cleared = data.stacks.find((item) => item.id === active);
      pushToast(`${cleared ? stackLabel(cleared.name) : "Stack"} is complete.`);
    } else if (marking && habit) {
      pushToast(habitLabel(habit.name));
    }
    commit(next);
  }

  function addHabit() {
    if (!data || !stack) return;
    const title = draft.trim();
    if (!title) return;
    const habit: Habit = { id: `h-${Date.now()}`, stackId: stack.id, name: title, tag: "" };
    commit({ ...data, habits: [...data.habits, habit] });
    setDraft("");
    pushToast(`${habitLabel(title)} added to ${stackLabel(stack.name)}.`);
  }

  function saveEdit(habit: Habit) {
    if (!data) return;
    const title = editDraft.trim();
    if (!title) return;
    commit({ ...data, habits: data.habits.map((item) => (item.id === habit.id ? { ...item, name: title } : item)) });
    setEditing(null);
  }

  function removeHabit(habit: Habit) {
    if (!data) return;
    const checks = Object.fromEntries(Object.entries(data.checks).map(([day, ids]) => [day, ids.filter((id) => id !== habit.id)]));
    commit({ ...data, habits: data.habits.filter((item) => item.id !== habit.id), checks });
    pushToast(`${habitLabel(habit.name)} removed.`);
  }

  function addStack() {
    if (!data) return;
    const title = stackName.trim();
    if (!title) return;
    const id = `s-${Date.now()}`;
    commit({ ...data, stacks: [...data.stacks, { id, name: title, emoji: "" }] });
    setStackId(id);
    setStackName("");
    setNaming(false);
    pushToast(`${title} added.`);
  }

  function suggest(targetId: string) {
    if (!data) return;
    const habit = suggestHabit(targetId);
    commit({ ...data, habits: [...data.habits, habit] });
    setStackId(targetId);
    pushToast(`${habitLabel(habit.name)} added.`);
  }

  function freezeToday() {
    if (!data) return;
    if (data.freezes.includes(today)) {
      pushToast("Today is already frozen.");
      return;
    }
    if (data.shields <= 0) {
      pushToast("No shields left.");
      return;
    }
    commit({ ...data, shields: data.shields - 1, freezes: [...data.freezes, today] });
    pushToast("Today is frozen.");
  }

  function exportJson() {
    if (!data) return;
    download("heytick.json", JSON.stringify(data, null, 2), "application/json");
    pushToast("heytick.json is downloading.");
  }

  function exportCsv() {
    if (!data) return;
    download("heytick.csv", toCsv(data), "text/csv");
    pushToast("heytick.csv is downloading.");
  }

  function reset() {
    celebrated.current.clear();
    const next = resetDash();
    commit(next);
    setStackId(firstOpenStack(next, today) || "morning");
    setConfirmReset(false);
    pushToast("Sample data restored.");
  }

  function signOut() {
    clearSession();
    router.replace("/login");
  }

  if (!data || !stack) {
    return <div className="heytick-root heytick-app min-h-screen" />;
  }

  return (
    <div className="heytick-root heytick-app md:flex">
      <Chrome
        view={view}
        name={name}
        streak={streak}
        onView={openView}
        onProfile={() => openView("account")}
        onLogout={signOut}
      />
      <main className="min-w-0 flex-1 px-3 pt-3 pb-28 md:flex md:min-h-screen md:flex-col md:py-3">
        {view === "habits" ? (
          <TodayView
            data={data}
            date={date}
            today={today}
            stackId={stack.id}
            draft={draft}
            editing={editing}
            editDraft={editDraft}
            naming={naming}
            stackName={stackName}
            focus={focus}
            running={running}
            streak={streak}
            best={best}
            week={week}
            onDate={setDate}
            onSelect={setStackId}
            onDraft={setDraft}
            onAdd={addHabit}
            onEditDraft={setEditDraft}
            onStartEdit={(habit) => {
              setEditing(habit.id);
              setEditDraft(habit.name);
            }}
            onSaveEdit={saveEdit}
            onCancelEdit={() => setEditing(null)}
            onRemove={removeHabit}
            onCheck={(habitId) => check(habitId)}
            onSuggest={suggest}
            onNaming={setNaming}
            onStackName={setStackName}
            onAddStack={addStack}
            onFreeze={freezeToday}
            onToggleTimer={() => {
              if (seconds === 0) setSeconds(25 * 60);
              setRunning((value) => !value);
            }}
            onResetTimer={() => {
              setRunning(false);
              setSeconds(25 * 60);
            }}
          />
        ) : null}
        {view === "tasks" ? (
          <TasksView
            tasks={data.tasks}
            today={today}
            onChange={(tasks) => setData((current) => (current ? { ...current, tasks } : current))}
            onUndo={(restore) => pushToast("Task deleted.", restore)}
            onLimit={() => pushToast("Today's focus holds 3.")}
          />
        ) : null}
        {view === "calendar" ? (
          <CalendarView
            data={data}
            today={today}
            onCheck={check}
            onToggleTask={(id) =>
              setData((current) =>
                current ? { ...current, tasks: current.tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)) } : current,
              )
            }
          />
        ) : null}
        {view === "routines" ? <RoutinesView data={data} /> : null}
        {view === "challenges" ? <ChallengesView data={data} today={today} streak={streak} best={best} week={week} /> : null}
        {view === "stats" ? (
          <StatsView
            data={data}
            today={today}
            streak={streak}
            best={best}
            week={week}
            habitId={pixelHabit}
            onHabit={setPixelHabit}
            onCheck={check}
            onCycle={(day) => commit(cyclePixel(data, day, pixelHabit))}
          />
        ) : null}
        {view === "account" ? (
          <AccountView name={name} onExportJson={exportJson} onExportCsv={exportCsv} onReset={() => setConfirmReset(true)} onSignOut={signOut} />
        ) : null}
        {view === "settings" ? (
          <SettingsView
            data={data}
            today={today}
            week={week}
            streak={streak}
            preview={postcard}
            onPreview={setPostcard}
            onToggle={(key) => commit({ ...data, settings: { ...data.settings, [key]: !data.settings[key] } })}
            onTime={(value) => commit({ ...data, settings: { ...data.settings, morningTime: value } })}
            onFreeze={freezeToday}
            onExportJson={exportJson}
            onExportCsv={exportCsv}
            onAskReset={() => setConfirmReset(true)}
          />
        ) : null}
      </main>
      <Dock
        view={view}
        name={name}
        streak={streak}
        onView={openView}
        onProfile={() => openView("account")}
        onLogout={signOut}
      />
      <div className="pointer-events-none fixed right-3 bottom-24 z-40 md:bottom-4">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-enter pointer-events-auto flex items-center gap-3 rounded-2xl border-2 border-[#1c1917] bg-white px-3 py-2 text-[13px] font-bold shadow-[4px_4px_0_#1c1917]">
            <span>{toast.text}</span>
            {toast.undo ? (
              <button
                type="button"
                className="underline"
                onClick={() => {
                  toast.undo?.();
                  setToasts((current) => current.filter((item) => item.id !== toast.id));
                }}
              >
                Undo
              </button>
            ) : null}
          </div>
        ))}
      </div>
      {quick ? (
        <Sheet title="check-in.txt" onClose={() => setQuick(false)}>
          <ul className="grid max-h-[50vh] gap-1 overflow-auto">
            {data.habits.map((habit) => {
              const on = isChecked(data, today, habit.id);
              const label = habitLabel(habit.name);
              return (
                <li key={habit.id} className="flex h-11 items-center gap-3">
                  <Check on={on} label={label} onToggle={() => check(habit.id, today)} />
                  <span className={`text-[15px] ${on ? "text-[#a8a29e] line-through" : ""}`}>{label}</span>
                </li>
              );
            })}
          </ul>
        </Sheet>
      ) : null}
      {confirmReset ? (
        <Sheet title="reset.txt" onClose={() => setConfirmReset(false)}>
          <p className="font-semibold tracking-tight text-4xl leading-[1.15]">Reset sample data?</p>
          <p className="mt-2 text-[14px] text-[#44403c]">This replaces your lists with the starter day.</p>
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" className="text-[13px] text-[#78716c]" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
            <button type="button" className="btn-retro rounded-xl bg-[#fde047] px-3 py-1.5 text-[13px] font-bold" onClick={reset}>
              Reset
            </button>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

