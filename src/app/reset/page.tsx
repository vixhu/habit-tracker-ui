"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TickAuth, { TickAlert, TickPasswordField, TickSubmit, tick } from "@/components/TickAuth";
import { resetPassword } from "@/lib/api-client/auth";

export default function ResetPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    if (!token) {
      setError("Open the reset link from your email.");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setError("Password must be 8 to 128 characters");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await resetPassword(token, password);
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password");
    } finally {
      setPending(false);
    }
  }

  return (
    <TickAuth
      windowTitle="new-password.txt"
      title="pick a new one"
      description="use the reset link from your email, then choose a password."
      mood="(^ ω ^) fresh start"
    >
      <form onSubmit={onSubmit} className={tick.form} noValidate>
        {error ? <TickAlert>{error}</TickAlert> : null}
        <TickPasswordField
          id="password"
          name="password"
          label="new password"
          placeholder="8 to 128 characters"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError(null);
          }}
          shown={showPassword}
          onToggle={() => setShowPassword((open) => !open)}
          required
          autoComplete="new-password"
        />
        <TickSubmit busy={pending} busyLabel="saving...">
          save password →
        </TickSubmit>
        <div className={tick.links}>
          <Link href="/login">back to sign in</Link>
        </div>
      </form>
    </TickAuth>
  );
}
