"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { formatDisplayDate, todayISO } from "@/lib/dates";

const ITEMS = [
  { href: "/", label: "Today" },
  { href: "/habits", label: "Habits" },
  { href: "/routines", label: "Routines" },
  { href: "/insights", label: "Insights" },
  { href: "/mood", label: "Mood" },
  { href: "/settings", label: "Settings" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const today = formatDisplayDate(todayISO());

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="flex h-14 items-center justify-between border-b border-border px-4 md:px-6">
        <Link href="/" className="text-[19px] tracking-[-0.48px] text-text">
          Habits
        </Link>
        <p className="font-mono text-[12px] leading-[1.5] text-text-muted">{today}</p>
      </header>
      <div className="md:grid md:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Primary" className="hidden border-r border-border px-3 py-4 md:block">
          <ul className="flex flex-col gap-1">
            {ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex min-h-11 items-center border-b-2 px-3 text-[14px] ${
                      active ? "border-primary text-text" : "border-transparent text-text-muted"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <main className="px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-10">{children}</main>
      </div>
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-border bg-white md:hidden"
      >
        {ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 items-center justify-center border-t-2 text-[12px] ${
                active ? "border-primary text-text" : "border-transparent text-text-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
