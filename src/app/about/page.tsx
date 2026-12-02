import type { Metadata } from "next";
import PublicInfo from "@/components/PublicInfo";

export const metadata: Metadata = {
  title: "About heytick",
  description: "A small place to keep habits, tasks, and the days you showed up.",
};

export default function AboutPage() {
  return <PublicInfo kind="about" />;
}
