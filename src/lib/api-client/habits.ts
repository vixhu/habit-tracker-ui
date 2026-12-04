import { api } from "@/lib/api";
import type { HabitCreate, HabitResponse, HabitUpdate } from "@/lib/api/types";

export async function listActiveHabits() {
  return api<HabitResponse[]>("/habits");
}

export async function listArchivedHabits() {
  return api<HabitResponse[]>("/habits/archived");
}

export async function listAllHabits() {
  const [active, archived] = await Promise.all([listActiveHabits(), listArchivedHabits()]);
  return [...active, ...archived];
}

export async function getHabit(id: number) {
  return api<HabitResponse>(`/habits/${id}`);
}

export async function createHabit(body: HabitCreate) {
  return api("/habits", { method: "POST", body: JSON.stringify(body) });
}

/** API create response has no id — resolve the row from get-all. */
export async function createHabitAndResolve(body: HabitCreate): Promise<HabitResponse> {
  await createHabit(body);
  const rows = await listActiveHabits();
  const matches = rows
    .filter((row) => row.title === body.title)
    .sort((a, b) => b.id - a.id);
  const created = matches[0];
  if (!created) {
    throw new Error("Habit was created but could not be loaded");
  }
  return created;
}

export async function updateHabit(body: HabitUpdate) {
  return api(`/habits/${body.id}`, { method: "PUT", body: JSON.stringify(body) });
}

export async function archiveHabit(id: number) {
  return api(`/habits/${id}/archive`, { method: "PATCH" });
}

export async function restoreHabit(id: number) {
  return api(`/habits/${id}/restore`, { method: "PATCH" });
}

export async function deleteHabit(id: number) {
  return api(`/habits/${id}`, { method: "DELETE" });
}
