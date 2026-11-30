"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import GlassPanel from "@/components/ui/GlassPanel";
import PageHeader from "@/components/ui/PageHeader";
import { getMe, logout } from "@/lib/api-client/auth";
import { getUserSettings, updateUserSettings } from "@/lib/api-client/settings";
import { clearSession, getStoredEmail } from "@/lib/auth";
import { getPreferences, savePreferences, timezoneOptions, type Preferences } from "@/lib/preferences";
import styles from "./settings.module.css";

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState("Unknown");
  const [prefs, setPrefs] = useState<Preferences>({ timezone: "Asia/Kolkata", weekStart: 1 });
  const [remoteSettings, setRemoteSettings] = useState({
    theme: "light",
    language: "en",
    time_format: "24h",
    date_format: "YYYY-MM-DD",
    notifications_enabled: 0,
    push_notifications: 0,
    email_notifications: 0,
  });
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const zones = timezoneOptions();

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const stored = getPreferences();
      const knownEmail = getStoredEmail() || "Unknown";
      if (!cancelled) {
        setPrefs(stored);
        setEmail(knownEmail);
      }
      try {
        const [me, settings] = await Promise.all([getMe().catch(() => null), getUserSettings().catch(() => null)]);
        if (!cancelled) {
          if (me?.email) setEmail(me.email);
          else if (me?.username) setEmail(me.username);
          if (settings) {
            setRemoteSettings({
              theme: settings.theme,
              language: settings.language,
              time_format: settings.time_format,
              date_format: settings.date_format,
              notifications_enabled: settings.notifications_enabled,
              push_notifications: settings.push_notifications,
              email_notifications: settings.email_notifications,
            });
            setPrefs((current) => ({
              ...current,
              weekStart: settings.first_day_of_week === 0 ? 0 : 1,
            }));
          }
        }
      } catch {
        /* local prefs are enough when settings API is unavailable */
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  async function update(next: Preferences) {
    setPrefs(next);
    savePreferences(next);
    setSaveState("saving");
    try {
      await updateUserSettings({
        ...remoteSettings,
        first_day_of_week: next.weekStart,
      });
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  async function signOut() {
    try {
      await logout();
    } catch {
      /* clearing the session locally still signs the user out */
    }
    clearSession();
    router.replace("/login");
  }

  const initial = email && email !== "Unknown" ? email.slice(0, 1).toUpperCase() : "H";

  return (
    <div className={styles.page}>
      <PageHeader badge="Preferences" title="Settings." description="Account, calendar, and how the app looks." />
      <GlassPanel
        title="This device"
        rows={[
          { label: "Signed in", value: email === "Unknown" ? "—" : email },
          { label: "Timezone", value: prefs.timezone },
          { label: "Week starts", value: prefs.weekStart === 0 ? "Sunday" : "Monday" },
        ]}
      />

      <div className={styles.grid}>
        <section className={`${styles.card} ${styles.account}`}>
          <div className={styles.identity}>
            <div className={styles.avatar} aria-hidden="true">{initial}</div>
            <div>
              <p className={styles.kicker}>Account</p>
              <p className={styles.email}>{email}</p>
              <p className={styles.hint}>Signed in on this device</p>
            </div>
          </div>
          <Button variant="ghost" onClick={() => void signOut()}>Log out</Button>
        </section>

        <section className={styles.card}>
          <h2 className={styles.heading}>Preferences</h2>
          <p className={styles.copy}>Dates follow this timezone. Today uses it instead of UTC.</p>
          <p className={styles.copy} role="status">
            {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Saved on this device; server sync failed." : ""}
          </p>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="timezone">Timezone</label>
            <select
              id="timezone"
              className={styles.select}
              value={prefs.timezone}
              onChange={(event) => void update({ ...prefs, timezone: event.target.value })}
            >
              {zones.map((zone) => (
                <option key={zone} value={zone}>{zone.replaceAll("_", " ")}</option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <span className={styles.label} id="week-label">Week starts</span>
            <div className={styles.segment} role="group" aria-labelledby="week-label">
              <button type="button" aria-pressed={prefs.weekStart === 1} onClick={() => void update({ ...prefs, weekStart: 1 })}>
                Monday
              </button>
              <button type="button" aria-pressed={prefs.weekStart === 0} onClick={() => void update({ ...prefs, weekStart: 0 })}>
                Sunday
              </button>
            </div>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.heading}>Appearance</h2>
          <p className={styles.copy}>White canvas, ink type, terracotta only on streaks and done days.</p>
          <div className={styles.swatch}>
            <div className={styles.preview} aria-hidden="true">
              <div className={styles.previewBar} />
              <span className={styles.previewDot} />
            </div>
            <div>
              <strong>Cal Sans White</strong>
              <span>#FFFFFF · #1A1412 · #D86043</span>
            </div>
          </div>
        </section>

        <section className={`${styles.card} ${styles.danger}`}>
          <div>
            <h2 className={styles.heading}>Delete account</h2>
            <p className={styles.copy}>Coming later. Your habits stay until this is available.</p>
          </div>
          <Button variant="ghost" disabled>Delete account</Button>
        </section>
      </div>
    </div>
  );
}
