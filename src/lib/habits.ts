import type { Habit } from "./types";

export const ICONS = [
  "water",
  "book",
  "walk",
  "sun",
  "moon",
  "dumbbell",
  "pen",
  "hash",
  "leaf",
  "coffee",
  "heart",
  "bed",
  "flame",
  "target",
  "zap",
  "sparkles",
  "clock",
] as const;

export const COLORS = [
  "#ff5e1f", // Signature Orange
  "#262626", // Deep Charcoal
  "#2563eb", // Royal Blue
  "#059669", // Emerald Green
  "#7c3aed", // Violet / Purple
  "#d97706", // Warm Amber
  "#db2777", // Rose Pink
  "#0891b2", // Cyan / Teal
  "#8FBF9F", // Sage Green
  "#E8C07A", // Sandstone
] as const;

export const SLOTS = ["morning", "afternoon", "evening", "anytime"] as const;

export const FREQUENCY_TYPES = [
  { id: "daily", label: "Daily", desc: "Every day consistency" },
  { id: "custom_days", label: "Custom days", desc: "Selected days of week" },
  { id: "times_per_week", label: "Times / week", desc: "Flexible weekly target" },
  { id: "weekly", label: "Weekly", desc: "Once every week" },
] as const;

export const UNITS = [
  "glasses",
  "pages",
  "minutes",
  "km",
  "reps",
  "steps",
  "hours",
  "items",
] as const;

export interface StarterTemplate {
  key: string;
  name: string;
  badge: string;
  description: string;
  data: {
    name: string;
    description: string;
    frequency_type: "daily" | "weekly" | "custom_days" | "times_per_week";
    frequency_value: number;
    time_slot: "morning" | "afternoon" | "evening" | "anytime";
    target_count: number;
    quantity_target?: number | null;
    quantity_unit?: string | null;
    icon: string;
    color: string;
    reminder_enabled?: boolean;
    reminder_time?: string | null;
    journal_prompt?: string | null;
  };
}

export const STARTER_PRESETS: StarterTemplate[] = [
  {
    key: "water",
    name: "Drink Water",
    badge: "Hydration",
    description: "Stay hydrated throughout your day with 8 glasses",
    data: {
      name: "Drink water",
      description: "Drink 8 glasses of fresh water daily to boost energy and mental clarity.",
      frequency_type: "daily",
      frequency_value: 1,
      time_slot: "anytime",
      target_count: 1,
      quantity_target: 8,
      quantity_unit: "glasses",
      icon: "water",
      color: "#0891b2",
      reminder_enabled: true,
      reminder_time: "09:00",
    },
  },
  {
    key: "read",
    name: "Read 20 Pages",
    badge: "Growth",
    description: "Expand knowledge by reading a book every evening",
    data: {
      name: "Read book",
      description: "Read at least 20 pages before going to sleep.",
      frequency_type: "daily",
      frequency_value: 1,
      time_slot: "evening",
      target_count: 1,
      quantity_target: 20,
      quantity_unit: "pages",
      icon: "book",
      color: "#d97706",
      reminder_enabled: true,
      reminder_time: "21:30",
    },
  },
  {
    key: "walk",
    name: "Morning Walk",
    badge: "Fitness",
    description: "Catch early sunlight and get 30 mins of movement",
    data: {
      name: "Morning walk",
      description: "Take a brisk walk outside in morning sunlight.",
      frequency_type: "daily",
      frequency_value: 1,
      time_slot: "morning",
      target_count: 1,
      quantity_target: 30,
      quantity_unit: "minutes",
      icon: "walk",
      color: "#059669",
      reminder_enabled: true,
      reminder_time: "07:00",
    },
  },
  {
    key: "meditate",
    name: "Mindfulness",
    badge: "Mindset",
    description: "10 minutes of calm breathwork and meditation",
    data: {
      name: "Mindful meditation",
      description: "Practice calm breathing and quiet reflection to ground yourself.",
      frequency_type: "daily",
      frequency_value: 1,
      time_slot: "morning",
      target_count: 1,
      quantity_target: 10,
      quantity_unit: "minutes",
      icon: "sparkles",
      color: "#7c3aed",
      reminder_enabled: true,
      reminder_time: "07:30",
      journal_prompt: "How centered and calm do I feel this morning?",
    },
  },
  {
    key: "focus",
    name: "Deep Focus",
    badge: "Work",
    description: "Uninterrupted deep work sprint with zero distractions",
    data: {
      name: "Deep work session",
      description: "Dedicated block with phone on silent and no multitasking.",
      frequency_type: "daily",
      frequency_value: 1,
      time_slot: "afternoon",
      target_count: 1,
      quantity_target: 60,
      quantity_unit: "minutes",
      icon: "zap",
      color: "#ff5e1f",
    },
  },
  {
    key: "workout",
    name: "Strength Workout",
    badge: "Health",
    description: "Hit the gym or bodyweight training session",
    data: {
      name: "Workout / Gym",
      description: "Resistance training session to build physical resilience.",
      frequency_type: "times_per_week",
      frequency_value: 4,
      time_slot: "morning",
      target_count: 1,
      icon: "dumbbell",
      color: "#2563eb",
    },
  },
];

export const TEMPLATES: Record<string, Record<string, unknown>> = {
  water: STARTER_PRESETS[0].data,
  read: STARTER_PRESETS[1].data,
  walk: STARTER_PRESETS[2].data,
  meditate: STARTER_PRESETS[3].data,
  focus: STARTER_PRESETS[4].data,
  workout: STARTER_PRESETS[5].data,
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
