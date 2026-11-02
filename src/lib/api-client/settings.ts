import { api } from "@/lib/api";
import type { UserSettingsRequest, UserSettingsResponse } from "@/lib/api/types";

export async function getUserSettings() {
  return api<UserSettingsResponse>("/user-settings/");
}

export async function updateUserSettings(body: UserSettingsRequest) {
  return api("/user-settings/", { method: "PUT", body: JSON.stringify(body) });
}

export async function setDefaultUserSettings() {
  return api("/user-settings/default-settings", { method: "POST" });
}
