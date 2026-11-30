"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import styles from "./AppShell.module.css";

const PRIMARY = [
  { href: "/today", label: "Today", index: "01" },
  { href: "/habits", label: "Habits", index: "02" },
  { href: "/insights", label: "Stats", index: "03" },
] as const;

const MORE = [{ href: "/settings", label: "Settings", index: "04" }] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.inner}>
          <Link href="/today" className={styles.brand} onClick={() => setOpen(false)}>
            <span className={styles.mark} aria-hidden="true" />
            <span>habit tracker</span>
          </Link>
          <nav className={styles.links} aria-label="Primary">
            {PRIMARY.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.link} ${active ? styles.linkActive : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={styles.linkIndex}>{item.index}</span>
                  {item.label}
                </Link>
              );
            })}
            {MORE.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.link} ${active ? styles.linkActive : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className={styles.linkIndex}>{item.index}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Link href="/habits/new" className={styles.add}>
            Add habit
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        {open ? (
          <nav className={styles.drawer} aria-label="Mobile">
            {[...PRIMARY, ...MORE].map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                <span className={styles.linkIndex}>{item.index}</span>
                {item.label}
              </Link>
            ))}
            <Link href="/habits/new" onClick={() => setOpen(false)}>
              Add habit
            </Link>
          </nav>
        ) : null}
      </header>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
