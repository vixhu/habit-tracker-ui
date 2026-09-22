import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import "./globals.css";
import MilestoneCelebration from "@/components/MilestoneCelebration";

const googleSans = Google_Sans({
  variable: "--font-notion-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Habit Tracker",
  description: "A minimal habit tracker to build and maintain routines that stick.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={googleSans.variable}>
      <body className={googleSans.className}>
        {children}
        <MilestoneCelebration />
      </body>
    </html>
  );
}
