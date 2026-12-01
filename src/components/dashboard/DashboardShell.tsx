"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { hand } from "@/components/tick-font";
import { clearSession } from "@/lib/auth";
import styles from "./DashboardShell.module.css";

export type DashPanel = "today" | "habits" | "stats" | "settings";

const ITEMS: { id: DashPanel; label: string }[] = [
  { id: "today", label: "today" },
  { id: "habits", label: "habits" },
  { id: "stats", label: "stats" },
  { id: "settings", label: "settings" },
];

function Mark() {
  return (
    <span className={styles.mark} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

export default function DashboardShell({
  panel,
  name,
  aside,
  onNavigate,
  children,
}: {
  panel: DashPanel;
  name: string;
  aside?: ReactNode;
  onNavigate: (next: DashPanel | "new") => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function choose(next: DashPanel | "new") {
    setOpen(false);
    onNavigate(next);
  }

  function signOut() {
    clearSession();
    router.replace("/login");
  }

  const side = (
    <aside className={open ? `${styles.side} ${styles.sideOpen}` : styles.side}>
      <div className={styles.brand}>
        <Mark />
        heytick
      </div>
      <nav className={styles.nav} aria-label="Dashboard">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={panel === item.id ? styles.itemOn : styles.item}
            aria-current={panel === item.id ? "page" : undefined}
            onClick={() => choose(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className={styles.foot}>
        <button type="button" className={styles.add} onClick={() => choose("new")}>
          add habit
        </button>
        <div className={styles.who}>
          <strong>{name}</strong>
          <button type="button" className={styles.logout} onClick={signOut}>
            log out
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className={`${styles.page} ${hand.variable}`}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <Mark />
          heytick
        </div>
        <button type="button" className={styles.menuBtn} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="2.4" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>
      {open ? <button type="button" className={styles.backdrop} aria-label="Close menu" onClick={() => setOpen(false)} /> : null}
      <div className={aside ? `${styles.frame} ${styles.withAside}` : styles.frame}>
        {side}
        <main className={styles.main}>{children}</main>
        {aside ? <div className={styles.aside}>{aside}</div> : null}
      </div>
    </div>
  );
}
