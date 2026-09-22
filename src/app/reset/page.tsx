"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import { api } from "@/lib/api";

export default function ResetPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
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
    <AuthCard title="Reset password" alternate={{ href: "/login", text: "Back to", label: "Sign in" }}>
      <form onSubmit={onSubmit} className="grid gap-4">
        <ErrorNote>{error}</ErrorNote>
        <div>
          <Label htmlFor="otp">Code</Label>
          <Input id="otp" inputMode="numeric" value={otp} onChange={(event) => setOtp(event.target.value)} required />
        </div>
        <div>
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Saving" : "Save password"}
        </Button>
      </form>
    </AuthCard>
  );
}
