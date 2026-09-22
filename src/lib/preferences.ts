export type Preferences = {
  timezone: string;
  weekStart: 0 | 1;
};

const KEY = "habits_preferences";
const DEFAULTS: Preferences = {
  timezone: "Asia/Kolkata",
  weekStart: 1,
};

export function getPreferences(): Preferences {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Preferences>;
    return {
      timezone: parsed.timezone || DEFAULTS.timezone,
      weekStart: parsed.weekStart === 0 ? 0 : 1,
    };
  } catch {
    return DEFAULTS;
  }
}

export function savePreferences(next: Preferences) {
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function getTimezone(): string {
  return getPreferences().timezone;
}

export function timezoneOptions(): string[] {
  const fallback = [
    "Asia/Kolkata",
    "UTC",
    "America/Los_Angeles",
    "America/New_York",
    "Europe/London",
    "Europe/Berlin",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Australia/Sydney",
  ];
  const supported = Intl.supportedValuesOf?.("timeZone");
  return supported?.length ? supported : fallback;
}
