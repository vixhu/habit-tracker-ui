"use client";

import { TasksView } from "./TasksView";
import { type DashData } from "./store";
import MonthCalendar from "./MonthCalendar";
import ProgressView from "./ProgressView";

export { TasksView };

export function CalendarView(props: { data: DashData; today: string }) {
  return <MonthCalendar data={props.data} today={props.today} />;
}

export { RoutinesView } from "./RoutinesView";

export { default as ChallengesView } from "./ChallengesView";

export function StatsView({ data, today }: { data: DashData; today: string }) {
  return <ProgressView data={data} today={today} />;
}

export { AccountView } from "./AccountView";
