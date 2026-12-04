import { api } from "@/lib/api";

export async function skipHabit(habitId: number) {
  return api(`/habits/${habitId}/events/skip`, { method: "POST" });
}

export async function undoSkip(habitId: number) {
  return api(`/habits/${habitId}/events/skip`, { method: "DELETE" });
}
