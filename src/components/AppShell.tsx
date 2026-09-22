"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getStoredEmail } from "@/lib/auth";
import styles from "./AppShell.module.css";

const ITEMS = [
  { href: "/", label: "Today", icon: "today" },
  { href: "/habits", label: "Habits", icon: "habits" },
  { href: "/routines", label: "Routines", icon: "routines" },
  { href: "/insights", label: "Insights", icon: "insights" },
  { href: "/mood", label: "Mood", icon: "mood" },
] as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Icon({ name }: { name: (typeof ITEMS)[number]["icon"] | "settings" }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "today") {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 3v4M16 3v4M4 10h16" />
      </svg>
    );
  }
  if (name === "habits") {
    return (
      <svg {...common}>
        <path d="M8 6h12M8 12h12M8 18h12" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </svg>
    );
  }
  if (name === "routines") {
    return (
      <svg {...common}>
        <path d="M8 7h11M8 12h11M8 17h11" />
        <path d="M4 7l1 1 2-2M4 12l1 1 2-2M4 17l1 1 2-2" />
      </svg>
    );
  }
  if (name === "insights") {
    return (
      <svg {...common}>
        <path d="M5 19V10M12 19V5M19 19v-7" />
      </svg>
    );
  }
  if (name === "mood") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M8.5 13.5c.8 1.4 2 2.2 3.5 2.2s2.7-.8 3.5-2.2" />
        <path d="M9 10h.01M15 10h.01" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </svg>
  );
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [initial, setInitial] = useState("H");

  useEffect(() => {
    let cancelled = false;
    async function readAccount() {
      const stored = getStoredEmail() || "";
      if (cancelled || !stored) return;
      setEmail(stored);
      setInitial(stored.slice(0, 1).toUpperCase());
    }
    void readAccount();
    return () => {
      cancelled = true;
    };
  }, []);

  const settingsActive = isActive(pathname, "/settings");

  return (
    <div className={styles.page}>
      {open ? (
        <button type="button" className={styles.backdrop} aria-label="Close menu" onClick={() => setOpen(false)} />
      ) : null}
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <Link href="/" className={styles.brand} onClick={() => setOpen(false)}>
          habit tracker
        </Link>
        <nav className={styles.nav} aria-label="Primary">
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.item} ${active ? styles.itemActive : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className={styles.spacer} />
        <Link
          href="/settings"
          className={`${styles.account} ${settingsActive ? styles.accountActive : ""}`}
          onClick={() => setOpen(false)}
        >
          <span className={styles.avatar} aria-hidden="true">{initial}</span>
          <span className={styles.accountText}>
            <span className={styles.accountName}>Account</span>
            <span className={styles.accountEmail}>{email || "Settings"}</span>
          </span>
        </Link>
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <button type="button" className={styles.menuButton} aria-label="Open menu" onClick={() => setOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <Link href="/" className={styles.topBrand}>habit tracker</Link>
        </header>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
