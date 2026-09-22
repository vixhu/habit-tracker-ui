"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import { api } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [emailNote, setEmailNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const result = await api<{ available: boolean; message?: string }>(
            `/auth/check-email/${encodeURIComponent(trimmed)}`,
            { auth: false },
          );
          if (!cancelled) setEmailNote(result.available ? null : result.message || "Email is already registered");
        } catch {
          if (!cancelled) setEmailNote(null);
        }
      })();
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [email]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8 || password.length > 128) {
      setError("Password must be 8 to 128 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    if (emailNote) {
      setError(emailNote);
      return;
    }
    setPending(true);
    try {
      const data = await api<{ token?: string }>("/auth/register", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (data.token) router.push(`/verify?token=${encodeURIComponent(data.token)}`);
      else router.push("/verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard title="Create account" alternate={{ href: "/login", text: "Already registered?", label: "Sign in" }}>
      <form onSubmit={onSubmit} className="grid gap-4">
        <ErrorNote>{error}</ErrorNote>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          {EMAIL_PATTERN.test(email.trim()) && emailNote ? <p className="mt-2 text-[14px] text-text">{emailNote}</p> : null}
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        <div>
          <Label htmlFor="confirm">Confirm password</Label>
          <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Creating account" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
