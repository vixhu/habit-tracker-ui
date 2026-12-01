"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TickAuth, { TickAlert, TickField, TickPasswordField, TickSubmit, tick } from "@/components/TickAuth";
import { login } from "@/lib/api-client/auth";
import { getAccessToken, setDisplayName, setSession } from "@/lib/auth";
import { DEMO_MODE, DEMO_PASSWORD, DEMO_USERNAME } from "@/lib/demo";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: DEMO_MODE ? DEMO_USERNAME : "",
    password: DEMO_MODE ? DEMO_PASSWORD : "",
  });

  useEffect(() => {
    if (getAccessToken()) router.replace("/today");
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const username = formData.username.trim();
    if (!username) {
      setError("Username or email is required");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setIsLoading(true);
    try {
      const data = await login(username, formData.password);
      setSession(data.access_token, data.refresh_token, null, username);
      if (DEMO_MODE) setDisplayName(DEMO_USERNAME);
      router.push("/today");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TickAuth
      windowTitle="sign-in.txt"
      title="welcome back"
      description="pick up the day you already started."
      mood="(^ ω ^) ready"
    >
      <form onSubmit={handleSubmit} className={tick.form} noValidate>
        {error ? <TickAlert>{error}</TickAlert> : null}
        <TickField
          id="username"
          name="username"
          label="username or email"
          placeholder="you@example.com"
          value={formData.username}
          onChange={handleChange}
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
        />
        <TickPasswordField
          id="password"
          name="password"
          label="password"
          placeholder="at least 8 characters"
          value={formData.password}
          onChange={handleChange}
          shown={showPassword}
          onToggle={() => setShowPassword((open) => !open)}
          required
          autoComplete="current-password"
        />
        {DEMO_MODE ? (
          <p className={tick.sentTo}>
            preview account <strong>{DEMO_USERNAME}</strong> · <strong>{DEMO_PASSWORD}</strong>
          </p>
        ) : null}
        <TickSubmit busy={isLoading} busyLabel="signing in...">
          sign in →
        </TickSubmit>
        <div className={tick.links}>
          <Link href="/forgot">forgot password?</Link>
          <Link href="/register">create an account</Link>
        </div>
      </form>
    </TickAuth>
  );
}
