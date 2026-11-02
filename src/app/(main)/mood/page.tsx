"use client";

import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";

export default function MoodPage() {
  return (
    <div>
      <PageHeader title="Mood." description="Not available yet." />
      <EmptyState heading="Coming later" body="The API does not expose mood endpoints. This page will return when the backend adds them." />
    </div>
  );
}
