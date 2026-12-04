import { api } from "@/lib/api";
import type {
  AtRiskHabitsResponse,
  DailyHabitsStreakResponse,
  RecentActivityResponse,
  TodayDashboardResponse,
  WeeklyDashboardResponse,
} from "@/lib/api/types";

export async function getTodayDashboard(date?: string) {
  const query = date ? `?date=${date}` : "";
  return api<TodayDashboardResponse>(`/dashboard/today${query}`);
}

export async function getDailyHabitStreaks(date?: string) {
  const query = date ? `?date=${date}` : "";
  return api<DailyHabitsStreakResponse>(`/dashboard/daily-streaks${query}`);
}

export async function getWeeklyDashboard(weekStart?: string) {
  const query = weekStart ? `?week_start=${weekStart}` : "";
  return api<WeeklyDashboardResponse>(`/dashboard/weekly${query}`);
}

export async function getAtRisk(date?: string) {
  const query = date ? `?date=${date}` : "";
  return api<AtRiskHabitsResponse>(`/dashboard/at-risk${query}`);
}

export async function getRecentActivity(limit = 12) {
  return api<RecentActivityResponse>(`/dashboard/recent-activity?limit=${limit}`);
}
