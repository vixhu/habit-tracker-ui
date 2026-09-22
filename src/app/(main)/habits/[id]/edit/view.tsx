"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HabitForm from "@/components/HabitForm";

export default function EditHabit() {
  const [habitId, setHabitId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function readId() {
      const match = window.location.pathname.match(/^\/habits\/(\d+)\/edit\/?$/);
      if (!cancelled && match) setHabitId(Number(match[1]));
    }
    void readId();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <Link
          href={habitId ? `/habits/${habitId}` : "/habits"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted transition-colors hover:text-primary"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to habit details
        </Link>
        <h1 className="mt-3 text-[28px] font-semibold leading-tight tracking-[-0.5px] text-text md:text-[36px]">
          Edit habit
        </h1>
      </div>
      {habitId ? <HabitForm habitId={habitId} /> : <div className="h-11 bg-surface-2" />}
    </div>
  );
}
