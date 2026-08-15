import type { Metadata } from "next";
import { Funnel_Sans } from "next/font/google";
import "./globals.css";
import MilestoneCelebration from "@/components/MilestoneCelebration";

const funnelSans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Habit Tracker",
  description: "A minimal habit tracker",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${funnelSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <MilestoneCelebration />
      </body>
    </html>
  );
}
