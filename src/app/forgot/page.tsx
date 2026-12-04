"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import TickAuth, { TickAlert, TickField, TickSubmit, tick } from "@/components/TickAuth";
import { requestPasswordReset } from "@/lib/api-client/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const trimmed = email.trim();
  const emailInvalid = (submitted || trimmed.length > 0) && !EMAIL_PATTERN.test(trimmed);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!EMAIL_PATTERN.test(trimmed)) return;

    setPending(true);
    try {
      await requestPasswordReset(trimmed);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <TickAuth
        windowTitle="check-inbox.txt"
        title="check your email"
        description="the reset link opens this site so you can pick a new password."
        mood="(・_・) sent"
      >
        <div className={tick.status}>
          <p className={tick.sentTo}>
            link sent to <strong>{trimmed}</strong>
          </p>
          <p className={tick.statusCard} role="status">
            if that address has an account, the email is on its way.
          </p>
          <div className={tick.links}>
            <Link href="/login">back to sign in</Link>
          </div>
        </div>
      </TickAuth>
    );
  }

  return (
    <TickAuth
      windowTitle="forgot-password.txt"
      title="forgot it?"
      description="we'll email you a link to pick a new password."
      mood="(・_・) on it"
    >
      <form onSubmit={onSubmit} className={tick.form} noValidate>
        {error ? <TickAlert>{error}</TickAlert> : null}
        <TickField
          id="email"
          name="email"
          type="email"
          label="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          required
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          invalid={emailInvalid}
          hint={emailInvalid ? "Enter a valid email address" : undefined}
        />
        <TickSubmit busy={pending} busyLabel="sending...">
          send reset email →
        </TickSubmit>
        <div className={tick.links}>
          <Link href="/login">back to sign in</Link>
        </div>
      </form>
    </TickAuth>
  );
}
