import { api } from "@/lib/api";
import type { HabitCompletionCreate, HabitCompletionResponse } from "@/lib/api/types";

export async function completeHabit(body: HabitCompletionCreate) {
  return api("/habit-completions", { method: "POST", body: JSON.stringify(body) });
}

export async function undoCompletion(habitCompletionId: number) {
  return api(`/habit-completions/${habitCompletionId}`, { method: "DELETE" });
}

export async function listCompletionsByDateRange(fromDate: string, toDate: string) {
  return api<HabitCompletionResponse[]>(
    `/habit-completions?from_date=${fromDate}&to_date=${toDate}`,
  );
}

export async function listCompletionsByHabit(habitId: number) {
  return api<HabitCompletionResponse[]>(`/habits/${habitId}/completions`);
}

export async function listDailyCompletions(completionDate: string) {
  return api<HabitCompletionResponse[]>(`/habit-completions/date/${completionDate}`);
}
