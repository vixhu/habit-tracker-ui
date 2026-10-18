"use client";

import FormDrawer from "@/components/FormDrawer";
import HabitForm from "@/components/HabitForm";

export default function NewHabitPage() {
  return (
    <FormDrawer title="Add habit" backHref="/habits">
      <HabitForm />
    </FormDrawer>
  );
}
