"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import TickAuth, { TickAlert, TickField, TickPasswordField, TickSubmit, tick } from "@/components/TickAuth";
import { login, register, verifyEmailConfirm, verifyEmailSend } from "@/lib/api-client/auth";
import { setDisplayName, setSession } from "@/lib/auth";
import { rememberPlanInterest } from "@/lib/plan-interest";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

export default function RegisterPage() {
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", username: "", password: "" });
  useEffect(() => {
    const email = new URLSearchParams(window.location.search).get("email");
    if (!email) return;
    window.setTimeout(() => {
      setFormData((current) => (current.email === email ? current : { ...current, email }));
    }, 0);
  }, []);
  const [otpCode, setOtpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isFullyVerified, setIsFullyVerified] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const trimmedEmail = formData.email.trim();
  const emailStatus = emailTaken
    ? "taken"
    : (submitted || trimmedEmail.length > 0) && !isValidEmail(trimmedEmail)
      ? "invalid"
      : "idle";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    if (e.target.name === "email") setEmailTaken(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(true);

    const email = formData.email.trim();
    const password = formData.password;
    const username = (formData.username || email.split("@")[0] || "user")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!isValidEmail(email)) return;
    if (!username) {
      setError("Username needs letters or numbers");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setError("Password must be 8 to 128 characters");
      return;
    }

    setIsLoading(true);
    try {
      await register({
        username,
        email,
        password,
        first_name: formData.name.trim(),
      });
      const tokens = await login(username, password);
      setSession(tokens.access_token, tokens.refresh_token, email, username);
      setDisplayName(formData.name);
      try {
        await verifyEmailSend();
      } catch {
        /* verification email is optional when the mailer is down */
      }
      setIsSuccess(true);
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : "Something went wrong";
      if (/email/i.test(detail) && /already|registered|exist/i.test(detail)) {
        setEmailTaken(true);
      } else if (/username/i.test(detail) && /already|exist/i.test(detail)) {
        setError("That username is taken. Try another.");
      } else {
        setError(detail);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsVerifying(true);
    try {
      await verifyEmailConfirm(otpCode.trim());
      setIsFullyVerified(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsVerifying(false);
    }
  };

  const name = formData.name.trim() || formData.email.split("@")[0];

  if (isFullyVerified) {
    return (
      <TickAuth
        windowTitle="youre-in.txt"
        title="you're in"
        description="your space is ready. go mark the first day."
        mood="(^ ω ^) let's go"
      >
        <div className={tick.status}>
          <p className={tick.statusCard} role="status">
            welcome aboard, {name}.
          </p>
          <button type="button" className={tick.submit} onClick={() => router.push("/today")}>
            open today →
          </button>
          <div className={tick.links}>
            <Link href="/login">already have an account?</Link>
          </div>
        </div>
      </TickAuth>
    );
  }

  if (isSuccess) {
    return (
      <TickAuth
        windowTitle="email-verification.txt"
        title="check your email"
        description="type the 6-digit code we just sent."
        mood="(・_・) waiting"
      >
        <form onSubmit={handleVerifyOtp} className={tick.form}>
          <p className={tick.sentTo}>
            code sent to <strong>{formData.email}</strong>
          </p>
          {error ? <TickAlert>{error}</TickAlert> : null}
          <TickField
            id="otpCode"
            name="otpCode"
            label="verification code"
            placeholder="000000"
            className={tick.otp}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            required
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
          />
          <TickSubmit busy={isVerifying} busyLabel="verifying..." disabled={otpCode.length < 6}>
            confirm code →
          </TickSubmit>
          <button type="button" className={tick.secondary} onClick={() => router.push("/today")}>
            skip for now →
          </button>
        </form>
      </TickAuth>
    );
  }

  const emailHint =
    emailStatus === "invalid"
      ? "Enter a valid email address"
      : emailStatus === "taken"
        ? "This email is already registered. Try signing in."
        : undefined;

  return (
    <TickAuth
      windowTitle="new-account.txt"
      title="start your streak"
      description="a tiny habit buddy that lives on your day."
      mood="(^ ω ^) new here"
    >
      <form onSubmit={handleSubmit} className={tick.form} noValidate>
        {error ? <TickAlert>{error}</TickAlert> : null}
        <TickField
          id="name"
          name="name"
          label="name"
          placeholder="your name"
          value={formData.name}
          onChange={handleChange}
          required
          autoComplete="name"
        />
        <TickField
          id="username"
          name="username"
          label="username"
          placeholder="leave blank to use your email"
          value={formData.username}
          onChange={handleChange}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
        />
        <TickField
          id="email"
          name="email"
          type="email"
          label="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={handleChange}
          required
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          invalid={emailStatus === "invalid" || emailStatus === "taken"}
          hint={emailHint}
        />
        <TickPasswordField
          id="password"
          name="password"
          label="password"
          placeholder="8 to 128 characters"
          value={formData.password}
          onChange={handleChange}
          shown={showPassword}
          onToggle={() => setShowPassword((open) => !open)}
          required
          autoComplete="new-password"
        />
        <TickSubmit busy={isLoading} busyLabel="creating account...">
          create account →
        </TickSubmit>
        <Suspense fallback={<p className={tick.fine}>free forever · no card needed · takes a few seconds</p>}>
          <PlanNote />
        </Suspense>
        <div className={tick.links}>
          <Link href="/login">already have an account?</Link>
        </div>
      </form>
    </TickAuth>
  );
}

function PlanNote() {
  const params = useSearchParams();
  const chosen = params.get("plan");
  const plan = chosen === "free" || chosen === "pro" || chosen === "squad" ? chosen : null;

  useEffect(() => {
    if (plan === "pro" || plan === "squad") rememberPlanInterest(plan);
  }, [plan]);

  return (
    <p className={tick.fine}>
      {plan === "pro"
        ? "pro is $4/mo billed yearly ($48/yr), or $5/mo. cancel anytime."
        : plan === "squad"
          ? "squad is a waitlist for shared boards. your account starts on free."
          : "free forever · no card needed · takes a few seconds"}
    </p>
  );
}
