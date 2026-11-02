const ACCESS_KEY = "habits_access_token";
const REFRESH_KEY = "habits_refresh_token";
const EMAIL_KEY = "habits_user_email";
const NAME_KEY = "habits_display_name";

let memoryAccess: string | null = null;
let memoryRefresh: string | null = null;

function read(key: string): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

export function getAccessToken(): string | null {
  if (memoryAccess) return memoryAccess;
  memoryAccess = read(ACCESS_KEY);
  return memoryAccess;
}

export function getRefreshToken(): string | null {
  if (memoryRefresh) return memoryRefresh;
  memoryRefresh = read(REFRESH_KEY);
  return memoryRefresh;
}

export function getStoredEmail(): string | null {
  return read(EMAIL_KEY);
}

export function getDisplayName(): string | null {
  return read(NAME_KEY);
}

export function setDisplayName(name: string) {
  if (typeof window === "undefined") return;
  const trimmed = name.trim();
  if (trimmed) localStorage.setItem(NAME_KEY, trimmed);
}

export function setStoredUsername(username: string) {
  if (typeof window === "undefined") return;
  const trimmed = username.trim();
  if (trimmed) localStorage.setItem(EMAIL_KEY, trimmed);
}

export function setSession(access: string, refresh?: string | null, email?: string | null, username?: string | null) {
  memoryAccess = access;
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) {
    memoryRefresh = refresh;
    localStorage.setItem(REFRESH_KEY, refresh);
  }
  if (email) localStorage.setItem(EMAIL_KEY, email);
  else if (username) localStorage.setItem(EMAIL_KEY, username);
}

export function clearSession() {
  memoryAccess = null;
  memoryRefresh = null;
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(EMAIL_KEY);
  localStorage.removeItem(NAME_KEY);
}
