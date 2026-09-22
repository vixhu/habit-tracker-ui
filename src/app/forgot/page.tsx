"use client";

import { FormEvent, useState } from "react";
import AuthCard from "@/components/AuthCard";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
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
    <AuthCard title="Forgot password" alternate={{ href: "/login", text: "Remembered it?", label: "Sign in" }}>
      {sent ? (
        <p className="text-[14px] text-text">
          Check your email. The reset link opens this site with your code.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-4">
          <ErrorNote>{error}</ErrorNote>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Sending" : "Send reset email"}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
