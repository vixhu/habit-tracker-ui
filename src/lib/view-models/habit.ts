import type { ApiFrequencyType, ApiTargetUnit, HabitCreate, HabitResponse, HabitUpdate } from "@/lib/api/types";
import { addDays, todayISO } from "@/lib/dates";
import { TEMPLATES } from "@/lib/habits";
import type { ScheduleEntry } from "@/lib/api-client/schedules";

function asBool(value: boolean | number | undefined): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return Boolean(value);
}

export function mapFrequencyType(value: string): ApiFrequencyType {
  if (value === "weekly" || value === "monthly") return value;
  return "daily";
}

export function mapTargetUnit(unit: string | null | undefined, quantity: boolean): ApiTargetUnit {
  if (!quantity) return "count";
  const u = (unit || "").toLowerCase();
  if (u === "minutes" || u === "min" || u === "pages") return "minutes";
  if (u === "hours" || u === "hr") return "hours";
  return "count";
}

export function habitFromApi(row: HabitResponse): import("@/lib/types").Habit {
  const unit = row.target_unit;
  const quantity = unit !== "count" && row.target_value > 1;
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.title,
    description: row.description,
    frequency_type: row.frequency_type,
    frequency_value: row.frequency_value,
    start_date: row.start_date,
    end_date: row.end_date,
    target_count: quantity ? 1 : row.target_value,
    quantity_target: quantity ? row.target_value : null,
    quantity_unit: quantity ? unit : null,
    is_active: asBool(row.is_active),
    is_archived: asBool(row.is_archived),
    icon: null,
    color: null,
  };
}

export function habitToCreate(form: {
  name: string;
  description?: string;
  frequency_type: string;
  frequency_value: number;
  start_date?: string | null;
  end_date?: string | null;
  target_count: number;
  quantity_target?: number | null;
  quantity_unit?: string | null;
}): HabitCreate {
  const start = form.start_date || todayISO();
  const end = form.end_date || addDays(start, 365);
  const quantity = form.quantity_target != null && form.quantity_target > 0;
  return {
    title: form.name.trim(),
    description: form.description?.trim() || "",
    start_date: start,
    end_date: end,
    frequency_type: mapFrequencyType(form.frequency_type),
    frequency_value: Math.max(1, form.frequency_value || 1),
    target_value: quantity ? Math.floor(Number(form.quantity_target)) : Math.max(1, form.target_count),
    target_unit: mapTargetUnit(form.quantity_unit, quantity),
  };
}

export function habitToUpdate(habit: HabitResponse, form: HabitCreate): HabitUpdate {
  return {
    ...form,
    id: habit.id,
    is_active: asBool(habit.is_active),
    is_public: asBool(habit.is_public),
    is_archived: asBool(habit.is_archived),
  };
}

/** UI day pickers use 1=Mon … 7=Sun; API uses Python weekday 0=Mon … 6=Sun. */
export function uiDaysToApiWeekdays(days: number[]): number[] {
  return days.filter((d) => d >= 1 && d <= 7).map((d) => d - 1);
}

export function defaultScheduleDays(frequencyType: ApiFrequencyType, selectedUiDays: number[]): number[] {
  if (frequencyType === "weekly" && selectedUiDays.length > 0) {
    return uiDaysToApiWeekdays(selectedUiDays).slice(0, 1);
  }
  if (selectedUiDays.length > 0) {
    return uiDaysToApiWeekdays(selectedUiDays);
  }
  return [0, 1, 2, 3, 4, 5, 6];
}

export function buildScheduleEntries(weekdays: number[]): ScheduleEntry[] {
  return weekdays.map((day_of_week) => ({
    day_of_week,
    target_time: null,
    is_active: true,
  }));
}

export function templateToCreate(key: keyof typeof TEMPLATES): HabitCreate {
  const raw = TEMPLATES[key] as Record<string, unknown>;
  return habitToCreate({
    name: String(raw.name || "Habit"),
    description: String(raw.description || ""),
    frequency_type: String(raw.frequency_type || "daily"),
    frequency_value: Number(raw.frequency_value || 1),
    target_count: Number(raw.target_count || 1),
    quantity_target: raw.quantity_target == null ? null : Number(raw.quantity_target),
    quantity_unit: raw.quantity_unit == null ? null : String(raw.quantity_unit),
  });
}
