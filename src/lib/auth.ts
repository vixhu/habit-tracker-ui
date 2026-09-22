const ACCESS_KEY = "habits_access_token";
const REFRESH_KEY = "habits_refresh_token";
const EMAIL_KEY = "habits_user_email";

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

export function setSession(access: string, refresh?: string | null, email?: string | null) {
  memoryAccess = access;
  if (typeof window === "undefined") return;
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) {
    memoryRefresh = refresh;
    localStorage.setItem(REFRESH_KEY, refresh);
  }
  if (email) localStorage.setItem(EMAIL_KEY, email);
}

export function clearSession() {
  memoryAccess = null;
  memoryRefresh = null;
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(EMAIL_KEY);
}
