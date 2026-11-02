export type TimeSlot = "morning" | "afternoon" | "evening" | "anytime";

export type Habit = {
  id: number;
  user_id?: number;
  name: string;
  description?: string | null;
  frequency_type: string;
  frequency_value: number;
  frequency_days?: string | null;
  time_slot?: string | null;
  target_count: number;
  quantity_target?: number | null;
  quantity_unit?: string | null;
  journal_prompt?: string | null;
  sort_order?: number;
  routine_id?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  reminder_enabled?: boolean;
  reminder_time?: string | null;
  icon?: string | null;
  color?: string | null;
  is_active?: boolean;
  is_archived?: boolean;
};

export type Completion = {
  id: number;
  habit_id: number;
  user_id?: number;
  completion_date: string;
  status: string;
  quantity_logged?: number | null;
  journal_entry?: string | null;
  completed_at?: string | null;
};

export type TodayHabit = Habit & {
  today_completion: Completion | null;
  due: boolean;
  progress: {
    done_count: number;
    target_count: number;
    quantity_logged: number | null;
    quantity_target: number | null;
  };
  routine_name?: string | null;
};

export type TodayResponse = {
  date: string;
  slots: { time_slot: string; habits: TodayHabit[] }[];
  totals: { due: number; done: number; skipped: number; partial: number };
};

export type HabitAnalytics = {
  habit: Habit;
  current_streak: number | null;
  best_streak: number | null;
  rate_7: number | null;
  rate_30: number | null;
  rate_90: number | null;
  heatmap: { date: string; status: string; quantity_logged: number | null }[];
  quantity: { date: string; value: number }[];
};

export type InsightsSnapshot = {
  completion_rate: number;
  current_streak: number;
  best_streak: number;
  by_day: { date: string; due: number; done: number; rate: number }[];
  habits: { id: number; name: string; rate: number; streak: number }[];
  recent: { type: string; title: string; date: string; at: string }[];
};

export type AtRiskItem = {
  habit_id: number;
  title: string;
  reason: string;
};
