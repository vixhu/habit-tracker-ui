import type { Metadata } from "next";
import PublicInfo from "@/components/PublicInfo";

export const metadata: Metadata = {
  title: "What's new",
  description: "The latest little changes in heytick.",
};

export default function WhatsNewPage() {
  return <PublicInfo kind="news" />;
}
