"use client";

import { TasksView } from "./TasksView";
import { type DashData } from "./store";
import MonthCalendar from "./MonthCalendar";
import ProgressView from "./ProgressView";

export { TasksView };

export function CalendarView(props: {
  data: DashData;
  today: string;
  onCheck: (habitId: string, date: string) => void;
  onToggleTask: (id: string) => void;
}) {
  return <MonthCalendar data={props.data} today={props.today} onCheck={props.onCheck} onToggleTask={props.onToggleTask} />;
}

export { RoutinesView } from "./RoutinesView";

export { default as ChallengesView } from "./ChallengesView";

export function StatsView({ data, today }: { data: DashData; today: string }) {
  return <ProgressView data={data} today={today} />;
}

export { AccountView } from "./AccountView";
