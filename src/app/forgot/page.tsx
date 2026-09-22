"use client";

import { FormEvent, useState } from "react";
import AuthFrame from "@/components/AuthFrame";
import styles from "@/components/AuthFrame.module.css";
import { api } from "@/lib/api";

export default function ForgotPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await api("/auth/forgot-password", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim() }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the reset email");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthFrame
      title="Forgot password"
      description="We will email you a code and a link to choose a new password."
      alternate={{ href: "/login", label: "Sign in", text: "Remembered it?" }}
    >
      {sent ? (
        <p className={styles.sentTo}>Check your email. The reset link opens this site with your code.</p>
      ) : (
        <form onSubmit={onSubmit} className={styles.form}>
          {error && (
            <div className={styles.alert} role="alert">
              <span>{error}</span>
            </div>
          )}
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email address
            </label>
            <input
              id="email"
              type="email"
              className={styles.field}
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <button type="submit" className={styles.submit} disabled={pending}>
            {pending ? "Sending..." : "Send reset email"}
          </button>
        </form>
      )}
    </AuthFrame>
  );
}
