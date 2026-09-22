"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import ErrorNote from "@/components/ui/ErrorNote";
import Label from "@/components/ui/Label";
import PageHeader from "@/components/ui/PageHeader";
import { api } from "@/lib/api";
import { clearSession, getStoredEmail } from "@/lib/auth";
import { getPreferences, savePreferences, timezoneOptions, type Preferences } from "@/lib/preferences";
import type { Me } from "@/lib/types";

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState("Unknown");
  const [prefs, setPrefs] = useState<Preferences>({ timezone: "Asia/Kolkata", weekStart: 1 });
  const [error, setError] = useState<string | null>(null);
  const zones = timezoneOptions();

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (cancelled) return;
      setPrefs(getPreferences());
      setEmail(getStoredEmail() || "Unknown");
      try {
        const me = await api<Me>("/auth/me");
        if (!cancelled) setEmail(me.email || "Unknown");
      } catch {
        /* email from login is enough until /auth/me is deployed */
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  function update(next: Preferences) {
    setPrefs(next);
    savePreferences(next);
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST", auth: false });
    } catch {
      /* local logout still clears the session */
    }
    clearSession();
    router.replace("/login");
  }

  return (
    <div className="max-w-[560px]">
      <PageHeader title="Settings" />
      <ErrorNote>{error}</ErrorNote>
      <section>
        <h2 className="text-[19px] tracking-[-0.48px]">Account</h2>
        <Divider className="my-3" />
        <p className="text-[14px] text-text-muted">Email</p>
        <p className="mt-1 text-[14px]">{email}</p>
        <div className="mt-4">
          <Button variant="ghost" onClick={() => void logout()}>Log out</Button>
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-[19px] tracking-[-0.48px]">Preferences</h2>
        <Divider className="my-3" />
        <Label htmlFor="timezone">Timezone</Label>
        <select
          id="timezone"
          value={prefs.timezone}
          onChange={(event) => update({ ...prefs, timezone: event.target.value })}
          className="h-10 w-full rounded-[2px] border border-border bg-white px-3"
        >
          {zones.map((zone) => (
            <option key={zone} value={zone}>{zone}</option>
          ))}
        </select>
        <Label htmlFor="week" className="mt-4">Start of week</Label>
        <select
          id="week"
          value={prefs.weekStart}
          onChange={(event) => update({ ...prefs, weekStart: Number(event.target.value) === 0 ? 0 : 1 })}
          className="h-10 w-full rounded-[2px] border border-border bg-white px-3"
        >
          <option value={1}>Monday</option>
          <option value={0}>Sunday</option>
        </select>
      </section>
      <section className="mt-8">
        <h2 className="text-[19px] tracking-[-0.48px]">Appearance</h2>
        <Divider className="my-3" />
        <p className="text-[14px]">Light only. Dark mode not offered.</p>
      </section>
      <section className="mt-8">
        <h2 className="text-[19px] tracking-[-0.48px]">Danger</h2>
        <Divider className="my-3" />
        <Button variant="ghost" disabled onClick={() => setError("Coming later")}>
          Delete account
        </Button>
        <p className="mt-2 text-[14px] text-text-muted">Coming later</p>
      </section>
    </div>
  );
}
