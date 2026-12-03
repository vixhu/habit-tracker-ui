import { type BreakLength, type FocusLength, type FocusTimer, breakFor } from "./store";

export function clockLabel(total: number) {
  const seconds = Math.max(0, total);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function phaseSeconds(timer: FocusTimer, focusSeconds: number, breakSeconds: number) {
  if (timer.mode === "break") return timer.longBreak ? 15 * 60 : breakSeconds;
  return focusSeconds;
}

export function shownSeconds(timer: FocusTimer, now: number) {
  if (timer.running && timer.endsAt && now > 0) return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
  return Math.max(0, timer.remaining);
}

export function startTimer(timer: FocusTimer, now: number, focusSeconds: number, breakSeconds: number): FocusTimer {
  const remaining = timer.remaining > 0 ? timer.remaining : phaseSeconds(timer, focusSeconds, breakSeconds);
  return { ...timer, running: true, remaining, endsAt: now + remaining * 1000 };
}

export function pauseTimer(timer: FocusTimer, now: number): FocusTimer {
  const remaining = shownSeconds(timer, now);
  return { ...timer, running: false, endsAt: null, remaining };
}

export function resetTimer(timer: FocusTimer, focusSeconds: number, breakSeconds: number): FocusTimer {
  return {
    ...timer,
    running: false,
    endsAt: null,
    remaining: phaseSeconds(timer, focusSeconds, breakSeconds),
    offerDone: false,
  };
}

export function chooseLength(timer: FocusTimer, minutes: FocusLength): { timer: FocusTimer; breakMinutes: BreakLength } {
  const rest = breakFor(minutes);
  if (timer.running) return { timer, breakMinutes: rest };
  return {
    breakMinutes: rest,
    timer: {
      ...timer,
      mode: "focus",
      running: false,
      endsAt: null,
      remaining: minutes * 60,
      longBreak: false,
      offerDone: false,
    },
  };
}

export function skipBreak(timer: FocusTimer, focusSeconds: number): FocusTimer {
  return {
    ...timer,
    mode: "focus",
    running: false,
    endsAt: null,
    remaining: focusSeconds,
    longBreak: false,
  };
}

export function finishPhase(timer: FocusTimer, today: string, now: number, focusSeconds: number, breakSeconds: number): FocusTimer {
  if (timer.mode === "focus") {
    const nextCycle = timer.cycle + 1;
    const longBreak = nextCycle > 0 && nextCycle % 4 === 0;
    const rest = longBreak ? 15 * 60 : breakSeconds;
    return {
      ...timer,
      mode: "break",
      running: true,
      endsAt: now + rest * 1000,
      remaining: rest,
      cycle: nextCycle,
      longBreak,
      offerDone: Boolean(timer.targetId),
      log: [
        ...timer.log,
        {
          date: today,
          minutes: Math.max(1, Math.round(focusSeconds / 60)),
          at: now,
          label: timer.label,
          targetKind: timer.targetKind,
          targetId: timer.targetId,
        },
      ].slice(-400),
    };
  }
  return {
    ...timer,
    mode: "focus",
    running: false,
    endsAt: null,
    remaining: focusSeconds,
    longBreak: false,
  };
}
