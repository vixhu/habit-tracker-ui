import { api } from "@/lib/api";
import type { HabitCompletionCreate, HabitCompletionResponse } from "@/lib/api/types";

export async function completeHabit(body: HabitCompletionCreate) {
  return api("/habit-completion/complete", { method: "POST", body: JSON.stringify(body) });
}

export async function undoCompletion(habitCompletionId: number) {
  return api(`/habit-completion/undo/${habitCompletionId}`, { method: "POST" });
}

export async function listCompletionsByDateRange(fromDate: string, toDate: string) {
  return api<HabitCompletionResponse[]>(
    `/habit-completion/by-date-range?from_date=${fromDate}&to_date=${toDate}`,
  );
}

export async function listCompletionsByHabit(habitId: number) {
  return api<HabitCompletionResponse[]>(`/habit-completion/by-habit/${habitId}`);
}

export async function listDailyCompletions(completionDate: string) {
  return api<HabitCompletionResponse[]>(`/habit-completion/daily/${completionDate}`);
}
