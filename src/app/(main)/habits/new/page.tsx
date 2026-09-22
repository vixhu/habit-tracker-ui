"use client";

import HabitForm from "@/components/HabitForm";
import PageHeader from "@/components/ui/PageHeader";

export default function NewHabitPage() {
  return (
    <div>
      <PageHeader title="Add habit" />
      <HabitForm />
    </div>
  );
}
