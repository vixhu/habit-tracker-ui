import { api } from "@/lib/api";

export async function skipHabit(habitId: number) {
  return api(`/habit-tracking/skip-habit/${habitId}`, { method: "POST" });
}

export async function undoSkip(habitId: number) {
  return api(`/habit-tracking/undo-skip/${habitId}`, { method: "POST" });
}
