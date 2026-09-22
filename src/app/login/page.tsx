"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { Input } from "@/components/ui/Input";
import Label from "@/components/ui/Label";
import { api } from "@/lib/api";
import { getAccessToken, setSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (getAccessToken()) router.replace("/");
  }, [router]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const data = await api<{ access_token: string; refresh_token?: string; user?: { email?: string } }>(
        "/auth/login",
        {
          method: "POST",
          auth: false,
          body: JSON.stringify({ email: email.trim(), password }),
        },
      );
      setSession(data.access_token, data.refresh_token, data.user?.email || email.trim());
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthCard
      title="Sign in"
      alternate={{ href: "/register", text: "New here?", label: "Create an account" }}
    >
      <form onSubmit={onSubmit} className="grid gap-4">
        <ErrorNote>{error}</ErrorNote>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in" : "Sign in"}
        </Button>
        <Link href="/forgot" className="text-[14px] text-text underline">
          Forgot password
        </Link>
      </form>
    </AuthCard>
  );
}
