"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthFrame from "@/components/AuthFrame";
import styles from "@/components/AuthFrame.module.css";
import { api } from "@/lib/api";

export default function ResetPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function readToken() {
      const value = new URLSearchParams(window.location.search).get("token") ?? "";
      if (!cancelled) setToken(value);
    }
    void readToken();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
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
      await api("/auth/reset-password", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ token, otp_code: otp, new_password: password }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthFrame
      title="Reset password"
      description="Enter the code from your email and choose a new password."
      alternate={{ href: "/login", label: "Sign in", text: "Back to" }}
    >
      <form onSubmit={onSubmit} className={styles.form}>
        {error && (
          <div className={styles.alert} role="alert">
            <span>{error}</span>
          </div>
        )}
        <div className={styles.formGroup}>
          <label htmlFor="otp" className={styles.label}>
            Reset code
          </label>
          <input
            id="otp"
            inputMode="numeric"
            className={`${styles.field} ${styles.otp}`}
            placeholder="000000"
            value={otp}
            onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
            required
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="password" className={styles.label}>
            New password
          </label>
          <div className={styles.inputWrapper}>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className={`${styles.field} ${styles.fieldWithIcon}`}
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className={styles.toggleBtn}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <button type="submit" className={styles.submit} disabled={pending}>
          {pending ? "Saving..." : "Save password"}
        </button>
      </form>
    </AuthFrame>
  );
}
