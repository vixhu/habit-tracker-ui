import type { WeekCell } from "@/components/ui/WeekGrid";
import type { DashboardHabitItem, DayStatus, TodaysDashboardResponse } from "@/lib/api/types";
import type { TodayHabit, TodayResponse } from "@/lib/types";

function completionStatus(item: DashboardHabitItem): TodayHabit["today_completion"] {
  if (item.day_status === "pending" || item.day_status === "not_scheduled") return null;
  const status =
    item.day_status === "success"
      ? "done"
      : item.day_status === "skipped"
        ? "skipped"
        : item.day_status === "failure"
          ? "partial"
          : "partial";
  if (item.day_status === "skipped" && !item.completion_id) {
    return {
      id: 0,
      habit_id: item.habit_id,
      completion_date: "",
      status: "skipped",
      quantity_logged: null,
      journal_entry: null,
    };
  }
  if (!item.completion_id && item.day_status !== "skipped") return null;
  return {
    id: item.completion_id ?? 0,
    habit_id: item.habit_id,
    completion_date: "",
    status,
    quantity_logged: item.value,
    journal_entry: null,
  };
}

function mapItem(item: DashboardHabitItem): TodayHabit {
  const completion = completionStatus(item);
  const logged = Number(item.value ?? completion?.quantity_logged ?? 0);
  const done = item.day_status === "success";
  return {
    id: item.habit_id,
    name: item.title,
    frequency_type: "daily",
    frequency_value: 1,
    target_count: 1,
    quantity_target: item.value != null && item.value > 1 ? item.value : null,
    quantity_unit: null,
    today_completion: completion,
    due: item.day_status !== "not_scheduled",
    progress: {
      done_count: done ? 1 : 0,
      target_count: 1,
      quantity_logged: logged,
      quantity_target: item.value,
    },
    time_slot: item.target_time ? "morning" : "anytime",
  };
}

export function todayFromDashboard(payload: TodaysDashboardResponse): TodayResponse {
  const habits = payload.habits.map(mapItem);
  return {
    date: payload.date,
    slots: [{ time_slot: "anytime", habits }],
    totals: {
      due: payload.summary.scheduled,
      done: payload.summary.completed,
      skipped: payload.summary.skipped,
      partial: payload.summary.missed,
    },
  };
}

export function dayStatusToWeekCell(status: DayStatus | "done" | "open" | "missed" | "upcoming"): WeekCell {
  if (status === "success" || status === "done") return "done";
  if (status === "skipped") return "done";
  if (status === "upcoming") return "upcoming";
  if (status === "missed" || status === "failure") return "missed";
  if (status === "pending" || status === "open") return "open";
  return "off";
}
