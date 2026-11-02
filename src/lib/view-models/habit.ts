import type { HabitResponse } from "@/lib/api/types";
import { addDays, todayISO } from "@/lib/dates";
import { TEMPLATES } from "@/lib/habits";
import type { HabitCreate } from "@/lib/api/types";

export function habitFromApi(row: HabitResponse): import("@/lib/types").Habit {
  const quantityUnit = row.target_unit;
  const isQuantity = quantityUnit && quantityUnit !== "items" && row.target_value > 1;
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.title,
    description: row.description,
    frequency_type: row.frequency_type,
    frequency_value: row.frequency_value,
    start_date: row.start_date,
    end_date: row.end_date,
    target_count: isQuantity ? 1 : row.target_value,
    quantity_target: isQuantity ? row.target_value : null,
    quantity_unit: isQuantity ? quantityUnit : null,
    is_active: row.is_active !== 0,
    is_archived: row.is_archived !== 0,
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
    frequency_type: form.frequency_type,
    frequency_value: form.frequency_value,
    target_value: quantity ? Number(form.quantity_target) : Math.max(1, form.target_count),
    target_unit: quantity ? String(form.quantity_unit || "items") : "items",
  };
}

export function habitToUpdate(habit: HabitResponse, form: ReturnType<typeof habitToCreate>): import("@/lib/api/types").HabitUpdate {
  return {
    ...form,
    id: habit.id,
    is_active: habit.is_active,
    is_public: habit.is_public,
    is_archived: habit.is_archived,
  };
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
