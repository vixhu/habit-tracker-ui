export type DayStatus = "success" | "failure" | "skipped" | "not_scheduled" | "pending";

export type TokenPair = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type ApiFrequencyType = "daily" | "weekly" | "monthly";
export type ApiTargetUnit = "count" | "minutes" | "hours";

export type HabitCreate = {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  frequency_type: ApiFrequencyType;
  frequency_value: number;
  target_value: number;
  target_unit: ApiTargetUnit;
};

export type HabitUpdate = HabitCreate & {
  id: number;
  is_active: boolean;
  is_public: boolean;
  is_archived: boolean;
};

export type HabitResponse = {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  frequency_type: ApiFrequencyType | string;
  frequency_value: number;
  target_value: number;
  target_unit: ApiTargetUnit | string;
  is_active: boolean;
  is_public: boolean;
  is_archived: boolean;
  is_completed: boolean;
};

export type HabitCompletionCreate = {
  habit_id: number;
  completed_at: string;
  value: number;
  source: string;
};

export type HabitCompletionResponse = {
  id: number;
  user_id: number;
  habit_id: number;
  completion_date: string;
  completed_at: string;
  value: number;
  notes: string | null;
  source: string;
};

export type TodaysCompletionsSummary = {
  scheduled: number;
  completed: number;
  skipped: number;
  missed: number;
  pending: number;
  completion_rate_today: number;
};

export type DashboardHabitItem = {
  habit_id: number;
  title: string;
  target_time: string | null;
  day_status: DayStatus;
  current_streak: number;
  completion_id: number | null;
  value: number | null;
};

export type DashboardHighlights = {
  best_current_streak: number;
  best_streak_habit_id: number | null;
  weekly_success_rate: number;
  unread_insights_count: number;
};

export type TodaysDashboardResponse = {
  date: string;
  summary: TodaysCompletionsSummary;
  habits: DashboardHabitItem[];
  highlights: DashboardHighlights;
};

export type DailyHabitStreakItem = {
  habit_id: number;
  title: string;
  current_streak: number;
  scheduled_today: boolean;
  day_status: DayStatus | null;
};

export type DailyHabitsStreakResponse = {
  as_of_date: string;
  items: DailyHabitStreakItem[];
};

export type WeeklyDaySummary = {
  date: string;
  scheduled: number;
  successful: number;
  rate: number;
};

export type WeeklyAggregateSummary = {
  scheduled: number;
  successful: number;
  rate: number;
};

export type WeeklyHabitSummary = {
  habit_id: number;
  title: string;
  scheduled_days: number;
  successful_days: number;
  rate: number;
};

export type WeeklyDashboardResponse = {
  week_start: string;
  week_end: string;
  aggregate: WeeklyAggregateSummary;
  days: WeeklyDaySummary[];
  by_habit: WeeklyHabitSummary[];
};

export type AtRiskReason = "pending_today" | "missed_yesterday" | "streak_at_risk";

export type AtRiskHabitItem = {
  habit_id: number;
  title: string;
  reason: AtRiskReason;
};

export type AtRiskHabitsResponse = {
  date: string;
  items: AtRiskHabitItem[];
};

export type ActivityType = "completed" | "skipped" | "missed";

export type RecentActivityItem = {
  activity_type: ActivityType;
  habit_id: number;
  habit_title: string;
  occurred_at: string;
  activity_date: string;
};

export type RecentActivityResponse = {
  items: RecentActivityItem[];
};

export type StreakCountResponse = {
  habit_id: number;
  as_of_date: string;
  streak_days: number;
};

export type LongestStreakResponse = {
  habit_id: number;
  longest_streak_days: number;
  started_on: string | null;
  ended_on: string | null;
};

export type StreakHistoryPoint = {
  date: string;
  streak_length: number;
  day_status: DayStatus;
};

export type StreakHistoryResponse = {
  habit_id: number;
  from_date: string;
  to_date: string;
  points: StreakHistoryPoint[];
};

export type CompletionRateResponse = {
  habit_id: number;
  from_date: string;
  to_date: string;
  scheduled_days: number;
  successful_days: number;
  rate: number;
};

export type UserSettingsResponse = {
  id: number;
  user_id: number;
  theme: string;
  language: string;
  time_format: string;
  date_format: string;
  notifications_enabled: number;
  push_notifications: number;
  email_notifications: number;
  first_day_of_week: number;
};

export type UserSettingsRequest = Omit<UserSettingsResponse, "id" | "user_id">;
