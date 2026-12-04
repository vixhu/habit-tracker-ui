"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getDisplayName, setDisplayName } from "@/lib/auth";
import "@/components/heytick/landing.css";
import { todayISO, todayWithReset } from "@/lib/dates";
import { getPreferences, getTimezone, savePreferences } from "@/lib/preferences";
import { playTick } from "./audio";
import { burstConfetti } from "./confetti";
import Chrome, { MobileChrome } from "./Chrome";
import MoodView from "./MoodView";
import { habitLabel, stackLabel } from "./labels";
import SettingsView from "./SettingsView";
import type { HabitFormValue } from "./CreateHabitDialog";
import { ProView } from "./RailViews";
import OverviewView from "./OverviewView";
import FocusView from "./FocusView";
import { chooseLength, clockLabel, finishPhase, pauseTimer, phaseSeconds, resetTimer, shownSeconds, skipBreak, startTimer } from "./focus";
import ReviewView from "./ReviewView";
import JournalView from "./JournalView";
import { type DashData, type DashSettings, type FocusLength, type Habit, type JournalRoute, type ViewId, applyAmount, applyCsv, challengeFromHash, clearProgress, currentStreak, emptyFocusTimer, isChecked, journalFromHash, journalPath, loadDash, readDashRev, reviewFromHash, reviewPath, type ReviewRoute, parseDash, pathForView, resetDash, saveDash, stackProgress, toCsv, toggleCheck, toggleSkip, toggleTask, viewFromHash, weeklyScore } from "./store";
import { CalendarView, ChallengesView, RoutinesView, StatsView, TasksView } from "./Sections";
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

function readAccountZone() {
  try {
    const raw = window.localStorage.getItem("heytick_account_v1");
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { timeZone?: unknown };
    return typeof parsed.timeZone === "string" ? parsed.timeZone : "";
  } catch {
    return "";
  }
}

function withTimeZone(data: DashData): DashData {
  let stored = "";
  try {
    const raw = window.localStorage.getItem("heytick_dash_v1");
    if (raw) {
      const parsed = JSON.parse(raw) as { settings?: { timeZone?: unknown } };
      if (typeof parsed.settings?.timeZone === "string") stored = parsed.settings.timeZone;
    }
  } catch {
    stored = "";
  }
  const timeZone = stored || readAccountZone() || getTimezone();
  const prefs = getPreferences();
  savePreferences({ ...prefs, timezone: timeZone, weekStart: data.settings.weekStart });
  if (data.settings.timeZone === timeZone) return data;
  return { ...data, settings: { ...data.settings, timeZone } };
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
  const changeDash = useCallback((recipe: (current: DashData) => DashData) => {
    setData((current) => (current ? recipe(current) : current));
  }, []);
  const [view, setView] = useState<ViewId>("habits");
  const [journalRoute, setJournalRoute] = useState<JournalRoute>({ screen: "write" });
  const [reviewRoute, setReviewRoute] = useState<ReviewRoute>({ screen: "write" });
  const [challengeId, setChallengeId] = useState<string | null>(null);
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
  const [now, setNow] = useState(0);
  const baseTitle = useRef<string | null>(null);
  const finishing = useRef(false);
  const writtenRev = useRef<number | null>(null);
  const skipSave = useRef(false);
  const reverting = useRef(false);
  const lastGood = useRef<DashData | null>(null);
  const [impactId, setImpactId] = useState<string | null>(null);
  const [schemeDark, setSchemeDark] = useState(false);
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
      const base = loadDash();
      const loaded = withTimeZone(base);
      const today = todayWithReset(loaded.settings.dayReset || "00:00", loaded.settings.timeZone || getTimezone());
      writtenRev.current = readDashRev();
      skipSave.current = loaded === base;
      lastGood.current = loaded;
      setData(loaded);
      setStackId(firstOpenStack(loaded, today) || loaded.stacks[0]?.id || "morning");
      const hash = window.location.hash.replace(/^#/, "");
      const landing = loaded.settings.landing;
      setView(hash ? viewFromHash(window.location.hash) : landing === "tasks" || landing === "calendar" || landing === "stats" ? landing : "habits");
      setChallengeId(challengeFromHash(window.location.hash));
      setJournalRoute(journalFromHash(window.location.hash));
      setReviewRoute(reviewFromHash(window.location.hash));
      setDate(today);
      setName(getDisplayName() || "vichu");
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!data) return;
    if (skipSave.current) {
      skipSave.current = false;
      lastGood.current = data;
      return;
    }
    if (reverting.current) {
      reverting.current = false;
      return;
    }
    const result = saveDash(data, writtenRev.current);
    if (result === "ok") {
      writtenRev.current = readDashRev();
      lastGood.current = data;
      return;
    }
    if (result === "stale") {
      const fresh = loadDash();
      writtenRev.current = readDashRev();
      skipSave.current = true;
      lastGood.current = fresh;
      setData(fresh);
      pushToast("This dashboard was updated in another tab.");
      return;
    }
    pushToast("This device is out of space. The latest change was not saved.");
    const previous = lastGood.current;
    if (previous && previous !== data) {
      reverting.current = true;
      setData(previous);
    }
  }, [data, pushToast]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setSchemeDark(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    function onHash() {
      setView(viewFromHash(window.location.hash));
      setChallengeId(challengeFromHash(window.location.hash));
      setJournalRoute(journalFromHash(window.location.hash));
      setReviewRoute(reviewFromHash(window.location.hash));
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
        window.queueMicrotask(() => {
          if (event.defaultPrevented) return;
          setQuick(false);
          setPostcard(false);
          setConfirmReset(false);
          setEditing(null);
        });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const timerRunning = data?.focusTimer?.running === true;
  const timerEnds = data?.focusTimer?.endsAt ?? null;

  useEffect(() => {
    if (!data?.focusTimer?.running || !data.focusTimer.endsAt) {
      if (baseTitle.current) document.title = baseTitle.current;
      return;
    }
    const endsAt = data.focusTimer.endsAt;
    const snapshot = data;
    function tick() {
      const stamp = Date.now();
      setNow(stamp);
      const left = Math.max(0, Math.ceil((endsAt - stamp) / 1000));
      if (baseTitle.current === null) baseTitle.current = document.title;
      document.title = `${clockLabel(left)}  ${snapshot.focusTimer?.mode === "break" ? "Break" : "Focus"}`;
      if (left > 0 || finishing.current || !snapshot.focusTimer) return;
      finishing.current = true;
      const zoneName = snapshot.settings.timeZone || getTimezone();
      const day = todayWithReset(snapshot.settings.dayReset || "00:00", zoneName);
      const endedFocus = snapshot.focusTimer.mode === "focus";
      const nextTimer = finishPhase(snapshot.focusTimer, day, Date.now(), snapshot.settings.focusMinutes * 60, snapshot.settings.breakMinutes * 60);
      const message = endedFocus
        ? nextTimer.longBreak
          ? "Four blocks done. Take 15 minutes."
          : "Focus block finished."
        : "Break finished.";
      setData((current) => {
        if (!current?.focusTimer?.endsAt || current.focusTimer.endsAt !== endsAt) return current;
        return { ...current, focusTimer: nextTimer };
      });
      if (snapshot.settings.sound && !snapshot.settings.reduceMotion) {
        playTick();
        window.setTimeout(playTick, 160);
        window.setTimeout(playTick, 320);
      }
      pushToast(message);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        try {
          new Notification(endedFocus ? "Focus block finished" : "Break finished", { body: message });
        } catch {
          /* the toast still lands if notifications are blocked */
        }
      }
    }
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [data, pushToast]);

  useEffect(() => {
    finishing.current = false;
  }, [timerEnds, timerRunning]);

  const zone = data?.settings.timeZone || getTimezone();
  const today = data ? todayWithReset(data.settings.dayReset || "00:00", zone) : todayISO();
  const stack = data?.stacks.find((item) => item.id === stackId) || data?.stacks[0];
  const streak = data ? currentStreak(data, today) : 0;
  const week = data ? weeklyScore(data, today) : 0;
  const focusTimer = data?.focusTimer ?? emptyFocusTimer((data?.settings.focusMinutes || 25) * 60);
  const focusSeconds = shownSeconds(focusTimer, now);

  function openView(next: ViewId) {
    setView(next);
    setChallengeId(null);
    if (next === "journal") setJournalRoute({ screen: "write" });
    if (next === "review") setReviewRoute({ screen: "write" });
    window.history.pushState(null, "", pathForView(next));
  }

  function openJournal(route: JournalRoute) {
    setView("journal");
    setJournalRoute(route);
    const path = journalPath(route);
    if (`${window.location.pathname}${window.location.hash}` !== path) window.history.pushState(null, "", path);
  }

  function openReview(route: ReviewRoute) {
    setView("review");
    setReviewRoute(route);
    const path = reviewPath(route);
    if (`${window.location.pathname}${window.location.hash}` !== path) window.history.pushState(null, "", path);
  }

  function openChallenge(id: string | null) {
    setView("challenges");
    setChallengeId(id);
    window.history.pushState(null, "", id ? `/today#challenges/${encodeURIComponent(id)}` : "/today#challenges");
  }

  function toggleTimer() {
    if (!data) return;
    const timer = data.focusTimer ?? emptyFocusTimer(data.settings.focusMinutes * 60);
    const stamp = Date.now();
    if (timer.running) {
      commit({ ...data, focusTimer: pauseTimer(timer, stamp) });
      return;
    }
    if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission();
    commit({ ...data, focusTimer: startTimer(timer, stamp, data.settings.focusMinutes * 60, data.settings.breakMinutes * 60) });
  }

  function resetFocus() {
    if (!data) return;
    const timer = data.focusTimer ?? emptyFocusTimer(data.settings.focusMinutes * 60);
    commit({ ...data, focusTimer: resetTimer(timer, data.settings.focusMinutes * 60, data.settings.breakMinutes * 60) });
  }

  function pickLength(minutes: FocusLength) {
    if (!data) return;
    const timer = data.focusTimer ?? emptyFocusTimer(data.settings.focusMinutes * 60);
    const next = chooseLength(timer, minutes);
    commit({
      ...data,
      settings: { ...data.settings, focusMinutes: minutes, breakMinutes: next.breakMinutes },
      focusTimer: next.timer,
    });
  }

  function markFocused() {
    if (!data?.focusTimer?.targetId || !data.focusTimer.targetKind) return;
    const timer = { ...data.focusTimer, offerDone: false };
    if (data.focusTimer.targetKind === "habit") {
      const habit = data.habits.find((item) => item.id === data.focusTimer?.targetId);
      if (!habit || isChecked(data, today, habit.id)) {
        commit({ ...data, focusTimer: timer });
        return;
      }
      const measured = habit.track === "quantity" || habit.track === "duration";
      const next = measured ? applyAmount(data, today, habit.id, habit.target || 1) : toggleCheck(data, today, habit.id);
      commit({ ...next, focusTimer: timer });
      return;
    }
    const result = toggleTask(data.tasks, data.focusTimer.targetId, today);
    if (result.notice) pushToast(result.notice);
    commit({ ...data, tasks: result.tasks, focusTimer: timer });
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
    const measured = habit && (habit.track === "quantity" || habit.track === "duration");
    const next = measured ? applyAmount(data, onDate, habitId, marking ? habit.target || 1 : 0) : toggleCheck(data, onDate, habitId);
    const after = stackProgress(next, active, onDate);
    const key = `${active}:${onDate}`;
    const stackDone = before.total > 0 && after.done === after.total && before.done < before.total && !celebrated.current.has(key);
    const nextStreak = currentStreak(next, onDate);
    const milestone = marking && data.settings.milestones && (nextStreak === 7 || nextStreak === 30 || nextStreak === 100);
    const reduce =
      data.settings.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    commit(next);
    if (marking && !reduce) {
      setImpactId(habitId);
      window.setTimeout(() => {
        setImpactId((current) => (current === habitId ? null : current));
      }, 50);
    }
    if (marking && data.settings.sound && !reduce) playTick();
    if (stackDone) {
      celebrated.current.add(key);
      const cleared = data.stacks.find((item) => item.id === active);
      pushToast(`${cleared ? stackLabel(cleared.name) : "Stack"} is complete.`);
    } else if (milestone) {
      pushToast(nextStreak === 100 ? "One hundred days. Unreal." : nextStreak === 30 ? "Thirty days. That's a month of showing up." : "Seven days. Look at you.");
    } else if (marking && habit) {
      pushToast(habitLabel(habit.name));
    }
    if ((stackDone || milestone) && data.settings.celebrate && !reduce) window.setTimeout(() => burstConfetti(), 50);
  }

  function skip(habitId: string, onDate = date) {
    if (!data) return;
    const habit = data.habits.find((item) => item.id === habitId);
    const next = toggleSkip(data, onDate, habitId);
    if (habit && (next.skips[onDate] || []).includes(habitId)) pushToast(`${habitLabel(habit.name)} skipped`);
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

  function habitFromForm(value: HabitFormValue, base?: Habit): Habit {
    const category = value.category.trim();
    const parsed = Number(value.target);
    const target = value.track === "check" || !Number.isFinite(parsed) ? null : parsed;
    return {
      id: base?.id || `h-${Date.now()}`,
      stackId: base?.stackId || stack?.id || data?.stacks[0]?.id || "morning",
      name: value.name.trim(),
      tag: category || (base && !base.category ? base.tag : ""),
      track: value.track,
      target,
      unit: value.track === "duration" ? "min" : value.unit.trim(),
      frequency: value.frequency,
      days: value.days,
      weeklyCount: Number(value.weeklyCount) || 3,
      category,
      slot: value.slot,
      start: value.start,
      reminders: value.reminders,
      notes: value.notes,
      icon: value.icon,
      color: value.color,
    };
  }

  function createHabit(value: HabitFormValue) {
    if (!data) return;
    const habit = habitFromForm(value);
    commit({ ...data, habits: [...data.habits, habit] });
    pushToast(`${habitLabel(habit.name)} added.`);
  }

  function updateHabit(habit: Habit, value: HabitFormValue) {
    if (!data) return;
    const next = habitFromForm(value, habit);
    commit({ ...data, habits: data.habits.map((item) => (item.id === habit.id ? next : item)) });
    pushToast(`${habitLabel(next.name)} updated.`);
  }

  function changeAmount(habitId: string, value: number) {
    if (!data) return;
    commit(applyAmount(data, date, habitId, value));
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
    commit({ ...data, stacks: [...data.stacks, { id, name: title, emoji: "stack", days: [0, 1, 2, 3, 4, 5, 6], time: "08:00", items: [] }] });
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

  function resetProgress() {
    if (!data) return;
    commit(clearProgress(data));
    pushToast("Progress cleared. Your habits stayed.");
  }

  function deleteAccount() {
    window.localStorage.removeItem("heytick_dash_v1");
    window.localStorage.removeItem("heytick_account_v1");
    clearSession();
    router.replace("/login");
  }

  function importCsvText(text: string) {
    if (!data) return;
    const next = applyCsv(data, text);
    if (!next) {
      pushToast("That CSV didn't match any habits.");
      return;
    }
    commit(next.data);
    pushToast(`Imported ${next.applied} rows on this device.`);
  }

  function importBackup(raw: unknown) {
    const next = parseDash(raw);
    if (!next) {
      pushToast("That file is not a heytick backup.");
      return;
    }
    commit(next);
    pushToast("Backup restored on this device.");
  }

  function changeSettings(patch: Partial<DashSettings>) {
    if (!data) return;
    const prefs = getPreferences();
    const nextSettings = { ...data.settings, ...patch };
    if (patch.weekStart === 0 || patch.weekStart === 1 || patch.timeZone) {
      savePreferences({
        ...prefs,
        weekStart: patch.weekStart === 0 || patch.weekStart === 1 ? patch.weekStart : prefs.weekStart,
        timezone: patch.timeZone || nextSettings.timeZone || prefs.timezone,
      });
    }
    const timer = data.focusTimer ?? emptyFocusTimer(data.settings.focusMinutes * 60);
    const nextMinutes = patch.focusMinutes || nextSettings.focusMinutes;
    const nextTimer = !timer.running && timer.mode === "focus" && (patch.focusMinutes || patch.breakMinutes)
      ? { ...timer, remaining: nextMinutes * 60, endsAt: null }
      : timer;
    if (patch.timeZone || patch.dayReset) {
      const prevToday = todayWithReset(data.settings.dayReset || "00:00", data.settings.timeZone || prefs.timezone);
      const nextToday = todayWithReset(nextSettings.dayReset || "00:00", nextSettings.timeZone || prefs.timezone);
      if (date === prevToday && nextToday !== date) setDate(nextToday);
    }
    commit({ ...data, settings: nextSettings, focusTimer: nextTimer });
  }

  if (!data || !stack) {
    return <div className="heytick-root heytick-app min-h-screen" />;
  }

  const dark = data.settings.theme === "dark" || (data.settings.theme === "system" && schemeDark);

  return (
    <div
      className={`heytick-root heytick-app md:flex${view === "habits" || view === "tasks" || view === "stats" || view === "settings" || view === "routines" || view === "overview" || view === "focus" || view === "journal" || view === "mood" || view === "review" || view === "pro" || (view === "challenges" && challengeId) ? " heytick-lock" : ""}`}
      data-theme={dark ? "dark" : "light"}
      data-accent={data.settings.buddyTheme}
      data-dots={data.settings.dots ? "on" : "off"}
      data-motion={data.settings.reduceMotion ? "reduce" : "full"}
    >
      <Chrome
        view={view}
        name={name}
        streak={streak}
        onView={openView}
        onProfile={() => openView("settings")}
      />
      <main className="min-w-0 flex-1 px-3 pt-16 pb-4 md:flex md:min-h-screen md:flex-col md:py-3">
        {view === "overview" ? (
          <OverviewView
            data={data}
            today={today}
            streak={streak}
            week={week}
            timer={focusTimer}
            seconds={focusSeconds}
            onToggleTimer={toggleTimer}
            onOpen={openView}
            onJournal={(id) => openJournal(id ? { screen: "entry", id, mode: "view" } : { screen: "write" })}
            onChange={commit}
          />
        ) : null}
        {view === "focus" ? (
          <FocusView
            data={data}
            today={today}
            timer={focusTimer}
            seconds={focusSeconds}
            total={phaseSeconds(focusTimer, data.settings.focusMinutes * 60, data.settings.breakMinutes * 60)}
            onToggle={toggleTimer}
            onReset={resetFocus}
            onSkipBreak={() => commit({ ...data, focusTimer: skipBreak(focusTimer, data.settings.focusMinutes * 60) })}
            onLength={pickLength}
            onLabel={(label) => commit({ ...data, focusTimer: { ...focusTimer, label: label.slice(0, 80), targetId: null, targetKind: null } })}
            onTarget={(kind, id, label) => commit({ ...data, focusTimer: { ...focusTimer, targetKind: kind, targetId: id, label: label.slice(0, 80) } })}
            onMarkDone={markFocused}
            onDismissDone={() => commit({ ...data, focusTimer: { ...focusTimer, offerDone: false } })}
            onPro={() => openView("pro")}
          />
        ) : null}
        {view === "journal" ? (
          <JournalView
            data={data}
            today={today}
            route={journalRoute}
            onRoute={openJournal}
            onChange={changeDash}
            onNote={pushToast}
            onPro={() => openView("pro")}
          />
        ) : null}
        {view === "review" ? (
          <ReviewView data={data} today={today} route={reviewRoute} onRoute={openReview} onChange={changeDash} onNote={pushToast} />
        ) : null}
        {view === "mood" ? <MoodView data={data} today={today} onChange={changeDash} onNote={pushToast} /> : null}
        {view === "pro" ? <ProView onNote={pushToast} /> : null}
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
            onCreateHabit={createHabit}
            onUpdateHabit={updateHabit}
            onAmount={changeAmount}
            impactId={impactId}
            onCheck={(habitId) => check(habitId)}
            onSkip={(habitId) => skip(habitId)}
            onSuggest={suggest}
            onNaming={setNaming}
            onStackName={setStackName}
            onAddStack={addStack}
          />
        ) : null}
        {view === "tasks" ? (
          <TasksView
            tasks={data.tasks}
            stacks={data.stacks}
            today={today}
            onChange={(tasks) => setData((current) => (current ? { ...current, tasks } : current))}
            onUndo={(restore) => pushToast("Task deleted.", restore)}
            onLimit={() => pushToast("Today's focus holds 3.")}
            onToast={pushToast}
          />
        ) : null}
        {view === "calendar" ? (
          <CalendarView data={data} today={today} />
        ) : null}
        {view === "routines" ? <RoutinesView data={data} today={today} onChange={commit} /> : null}
        {view === "challenges" ? <ChallengesView data={data} today={today} challengeId={challengeId} onChange={commit} onOpenChallenge={openChallenge} /> : null}
        {view === "stats" ? (
          <StatsView data={data} today={today} />
        ) : null}
        {view === "settings" ? (
          <SettingsView
            data={data}
            name={name}
            today={today}
            week={week}
            streak={streak}
            preview={postcard}
            onPreview={setPostcard}
            onChange={changeSettings}
            onTime={(value) => commit({ ...data, settings: { ...data.settings, morningTime: value } })}
            onFreeze={freezeToday}
            onPlus={() => openView("pro")}
            onName={(nextName) => {
              setDisplayName(nextName);
              setName(nextName);
            }}
            onExportCsv={exportCsv}
            onImportCsv={importCsvText}
            onImportJson={importBackup}
            onResetSample={() => setConfirmReset(true)}
            onResetProgress={resetProgress}
            onDeleteAccount={deleteAccount}
            onNote={pushToast}
          />
        ) : null}
      </main>
      <MobileChrome view={view} name={name} streak={streak} onView={openView} />
      <div className="pointer-events-none fixed right-3 bottom-4 z-40">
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
                  <Check on={on} label={label} impact={impactId === habit.id} onToggle={() => check(habit.id, today)} />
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

