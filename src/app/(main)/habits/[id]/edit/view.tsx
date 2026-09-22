"use client";

import { useEffect, useState } from "react";
import HabitForm from "@/components/HabitForm";
import PageHeader from "@/components/ui/PageHeader";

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
    <div>
      <PageHeader title="Edit habit" />
      {habitId ? <HabitForm habitId={habitId} /> : <div className="h-11 bg-surface-2" />}
    </div>
  );
}
