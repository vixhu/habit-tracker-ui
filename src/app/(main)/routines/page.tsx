"use client";

import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";

export default function RoutinesPage() {
  return (
    <div>
      <PageHeader title="Routines." description="Not available yet." />
      <EmptyState heading="Coming later" body="Routines are not part of the current API. Use habits and schedules instead when that ships." />
    </div>
  );
}
