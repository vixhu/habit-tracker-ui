import type { Habit } from "./types";

export const ICONS = ["water", "book", "walk", "sun", "moon", "dumbbell", "pen", "hash", "leaf", "coffee", "heart", "bed"] as const;

export const COLORS = ["#ff5e1f", "#262626", "#8FBF9F", "#5EC8C5", "#E8C07A", "#8FA3E8"] as const;

export const SLOTS = ["morning", "afternoon", "evening", "anytime"] as const;

export const FREQUENCY_TYPES = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "custom_days", label: "Custom days" },
  { id: "times_per_week", label: "Times per week" },
] as const;

export const UNITS = ["glasses", "pages", "minutes", "km", "reps"] as const;

export const TEMPLATES: Record<string, Record<string, unknown>> = {
  water: {
    name: "Drink water",
    frequency_type: "daily",
    frequency_value: 1,
    time_slot: "anytime",
    target_count: 1,
    quantity_target: 8,
    quantity_unit: "glasses",
    icon: "water",
    color: "#5EC8C5",
  },
  read: {
    name: "Read",
    frequency_type: "daily",
    frequency_value: 1,
    time_slot: "evening",
    target_count: 1,
    quantity_target: 20,
    quantity_unit: "pages",
    icon: "book",
    color: "#E8C07A",
  },
  walk: {
    name: "Walk",
    frequency_type: "daily",
    frequency_value: 1,
    time_slot: "morning",
    target_count: 1,
    icon: "walk",
    color: "#8FBF9F",
  },
};

export function parseHabitIds(value: unknown): number[] {
  if (Array.isArray(value)) {
    return value.map(Number).filter((item) => Number.isFinite(item));
  }
  if (typeof value === "string") {
    const text = value.trim();
    if (!text) return [];
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) return parseHabitIds(parsed);
    } catch {
      /* comma-separated legacy value */
    }
    return text
      .split(",")
      .map((part) => Number(part.trim()))
      .filter((item) => Number.isFinite(item));
  }
  return [];
}

export function isQuantityHabit(habit: Pick<Habit, "quantity_target">): boolean {
  return habit.quantity_target != null && Number(habit.quantity_target) > 0;
}

export function formatRate(rate: number | null | undefined): string {
  if (rate == null || Number.isNaN(Number(rate))) return "0%";
  const numeric = Number(rate);
  const percent = numeric <= 1 ? numeric * 100 : numeric;
  if (percent > 0 && percent < 10) {
    return `${Math.round(percent * 10) / 10}%`;
  }
  return `${Math.round(percent)}%`;
}

export function frequencyLabel(habit: Pick<Habit, "frequency_type" | "frequency_value" | "frequency_days">): string {
  if (habit.frequency_type === "custom_days") return habit.frequency_days || "custom";
  if (habit.frequency_type === "times_per_week") return `${habit.frequency_value}× / week`;
  if (habit.frequency_type === "weekly") return `${habit.frequency_value}× weekly`;
  return "daily";
}

export function slotLabel(slot?: string | null): string {
  if (!slot) return "anytime";
  return slot;
}
