import { api } from "@/lib/api";
import type { HabitCreate, HabitResponse, HabitUpdate } from "@/lib/api/types";

export async function listActiveHabits() {
  return api<HabitResponse[]>("/habits/get-all");
}

export async function listArchivedHabits() {
  return api<HabitResponse[]>("/habits/get-archive");
}

export async function listAllHabits() {
  const [active, archived] = await Promise.all([listActiveHabits(), listArchivedHabits()]);
  return [...active, ...archived];
}

export async function getHabit(id: number) {
  return api<HabitResponse>(`/habits/${id}`);
}

export async function createHabit(body: HabitCreate) {
  return api("/habits/create", { method: "POST", body: JSON.stringify(body) });
}

export async function updateHabit(body: HabitUpdate) {
  return api("/habits/update", { method: "PUT", body: JSON.stringify(body) });
}

export async function archiveHabit(id: number) {
  return api(`/habits/archive/${id}`, { method: "POST" });
}

export async function restoreHabit(id: number) {
  return api(`/habits/restore/${id}`, { method: "PUT" });
}

export async function deleteHabit(id: number) {
  return api(`/habits/delete/${id}`, { method: "DELETE" });
}
