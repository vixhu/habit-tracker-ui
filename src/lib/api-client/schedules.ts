import { api } from "@/lib/api";

export type ScheduleEntry = {
  day_of_week: number;
  target_time: string | null;
  is_active: boolean;
};

export async function replaceHabitSchedules(habitId: number, schedules: ScheduleEntry[]) {
  return api(`/habits/${habitId}/schedules`, {
    method: "PUT",
    body: JSON.stringify({ habit_id: habitId, schedules }),
  });
}

export async function listSchedules() {
  return api<
    { id: number; habit_id: number; day_of_week: number; target_time: string | null }[]
  >("/habit-schedules");
}
