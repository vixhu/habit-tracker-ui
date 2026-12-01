import type { Metadata } from "next";
import HeytickLanding from "@/components/heytick/HeytickLanding";

export const metadata: Metadata = {
  title: "heytick · a tiny habit buddy that lives on your day",
  description: "a tiny habit buddy that lives on your day",
};

export default function HomePage() {
  return <HeytickLanding />;
}
