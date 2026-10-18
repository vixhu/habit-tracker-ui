"use client";

import { useEffect, useState } from "react";
import FormDrawer from "@/components/FormDrawer";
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
    <FormDrawer title="Edit habit" backHref={habitId ? `/habits/${habitId}` : "/habits"}>
      {habitId ? <HabitForm habitId={habitId} /> : <div className="h-11 bg-surface-2" />}
    </FormDrawer>
  );
}
