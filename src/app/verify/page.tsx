"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/AuthCard";
import Button from "@/components/ui/Button";
import ErrorNote from "@/components/ui/ErrorNote";
import { api } from "@/lib/api";

export default function VerifyPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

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

  function applyDigits(next: string[]) {
    setDigits(next.slice(0, 6));
  }

  function onPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    event.preventDefault();
    const next = text.split("");
    while (next.length < 6) next.push("");
    applyDigits(next);
    inputs.current[Math.min(text.length, 5)]?.focus();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const code = digits.join("");
    if (!token) {
      setError("Open the verification link from your email so we have a token.");
      return;
    }
    if (code.length !== 6) {
      setError("Enter the 6-digit code");
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api("/auth/verify-email", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ token, otp_code: code }),
      });
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify");
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    setError(null);
    setInfo(null);
    try {
      const body = token ? { token } : { email: "" };
      if (!token) {
        setError("Open the verification link from your email before resending.");
        return;
      }
      await api("/auth/resend-otp", { method: "POST", auth: false, body: JSON.stringify(body) });
      setInfo("A new code is on its way.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend");
    }
  }

  return (
    <AuthCard title="Verify email" alternate={{ href: "/login", text: "Already verified?", label: "Sign in" }}>
      <form onSubmit={onSubmit} className="grid gap-4">
        <ErrorNote>{error}</ErrorNote>
        {info ? <p className="text-[14px] text-text">{info}</p> : null}
        <p className="text-[14px] text-text">Enter the 6-digit code from your email.</p>
        <input type="hidden" value={token} readOnly />
        <div className="flex gap-2">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Digit ${index + 1}`}
              value={digit}
              maxLength={1}
              onPaste={onPaste}
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, "").slice(-1);
                const next = [...digits];
                next[index] = value;
                applyDigits(next);
                if (value) inputs.current[index + 1]?.focus();
              }}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !digits[index]) inputs.current[index - 1]?.focus();
              }}
              className="h-11 w-11 border border-border text-center font-mono text-[14px]"
            />
          ))}
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Checking" : "Verify"}
        </Button>
        <Button type="button" variant="ghost" onClick={resend} className="w-full">
          Resend code
        </Button>
      </form>
    </AuthCard>
  );
}
