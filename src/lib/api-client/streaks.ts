import { api } from "@/lib/api";
import type {
  CompletionRateResponse,
  LongestStreakResponse,
  StreakCountResponse,
  StreakHistoryResponse,
} from "@/lib/api/types";

export async function getCurrentStreak(habitId: number, asOfDate?: string) {
  const query = asOfDate ? `?as_of_date=${asOfDate}` : "";
  return api<StreakCountResponse>(`/streaks/habit/${habitId}/current${query}`);
}

export async function getLongestStreak(habitId: number) {
  return api<LongestStreakResponse>(`/streaks/habit/${habitId}/longest`);
}

export async function getStreakHistory(habitId: number, fromDate?: string, toDate?: string) {
  const params = new URLSearchParams();
  if (fromDate) params.set("from_date", fromDate);
  if (toDate) params.set("to_date", toDate);
  const query = params.toString() ? `?${params}` : "";
  return api<StreakHistoryResponse>(`/streaks/habit/${habitId}/history${query}`);
}

export async function getCompletionRate(habitId: number, fromDate?: string, toDate?: string) {
  const params = new URLSearchParams();
  if (fromDate) params.set("from_date", fromDate);
  if (toDate) params.set("to_date", toDate);
  const query = params.toString() ? `?${params}` : "";
  return api<CompletionRateResponse>(`/streaks/habit/${habitId}/completion-rate${query}`);
}
