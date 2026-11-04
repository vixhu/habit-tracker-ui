import { clearSession, getAccessToken, getRefreshToken, setSession } from "./auth";
import { getTimezone } from "./preferences";

const rawApiUrl =
  process.env.NEXT_PUBLIC_API_URL || "https://habit-tracker-api-beta.vercel.app";
export const API_URL = rawApiUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Options = RequestInit & { auth?: boolean; retry?: boolean };

let refreshPromise: Promise<boolean> | null = null;

function errorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const detail = (payload as { detail?: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const text = detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "msg" in item) return String(item.msg);
        return "";
      })
      .filter(Boolean)
      .join(" ");
    if (text) return text;
  }
  return fallback;
}

async function refreshOnce(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    })
      .then(async (response) => {
        if (!response.ok) return false;
        const data = (await response.json()) as { access_token?: string; refresh_token?: string };
        if (!data.access_token) return false;
        setSession(data.access_token, data.refresh_token ?? refresh);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const { auth = true, retry = true, headers, ...rest } = options;
  const requestHeaders = new Headers(headers);
  if (rest.body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getAccessToken();
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);
    requestHeaders.set("X-Timezone", getTimezone());
  }

  const response = await fetch(`${API_URL}${path}`, { ...rest, headers: requestHeaders });

  if (response.status === 401 && auth && retry && !path.startsWith("/auth/refresh")) {
    const refreshed = await refreshOnce();
    if (refreshed) return api<T>(path, { ...options, retry: false });
    clearSession();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.replace("/login");
    }
    throw new ApiError(401, "Session expired");
  }

  if (!response.ok) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const fallback =
      response.status >= 500
        ? "The API returned a server error. Check Vercel logs and DATABASE_URL on the API project."
        : response.statusText || "Request failed";
    throw new ApiError(response.status, errorMessage(payload, fallback));
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export function asList<T>(payload: T[] | { data?: T[] } | null | undefined): T[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  return [];
}
