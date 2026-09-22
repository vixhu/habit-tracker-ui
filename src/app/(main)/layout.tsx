"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { getAccessToken } from "@/lib/auth";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function check() {
      if (!getAccessToken()) {
        router.replace("/login");
        return;
      }
      if (!cancelled) setReady(true);
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!ready) return <div className="min-h-screen bg-bg" />;
  return <AppShell>{children}</AppShell>;
}
