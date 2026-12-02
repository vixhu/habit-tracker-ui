"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./SiteNav.module.css";

const MARKETING = [
  { href: "/#features", label: "features" },
  { href: "/#manifesto", label: "the dream" },
  { href: "/#feedback", label: "feedback" },
  { href: "/#pricing", label: "pricing" },
  { href: "/#faq", label: "faq" },
  { href: "/whats-new", label: "what's new", late: true },
  { href: "/about", label: "about", late: true },
] as const;

const APP = [
  { href: "/today", label: "today" },
  { href: "/habits", label: "habits" },
  { href: "/insights", label: "stats" },
  { href: "/settings", label: "settings" },
] as const;

function isCurrent(pathname: string, href: string) {
  const path = href.split("#")[0] || "/";
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default function SiteNav({ variant = "marketing" }: { variant?: "marketing" | "app" }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = variant === "app" ? APP : MARKETING;
  const onLogin = pathname === "/login";
  const onRegister = pathname === "/register";

  return (
    <header className={styles.wrap}>
      <nav className={styles.bar} aria-label="Primary">
        <div className={styles.left}>
          <Link href={variant === "app" ? "/today" : "/"} className={styles.brand} onClick={() => setOpen(false)}>
            <span className={styles.mark} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            heytick
          </Link>
          <div className={styles.sections}>
            {items.map((item) => {
              const active = isCurrent(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${active ? styles.sectionActive : styles.section}${"late" in item && item.late ? ` ${styles.late}` : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className={styles.right}>
          {variant === "marketing" ? (
            <Link
              href="/login"
              className={onLogin ? styles.signInActive : styles.signIn}
              aria-current={onLogin ? "page" : undefined}
            >
              sign in
            </Link>
          ) : null}
          <Link
            href={variant === "app" ? "/habits/new" : "/register"}
            className={`${styles.cta} ${variant === "marketing" && onRegister ? styles.ctaCurrent : ""}`}
            aria-current={variant === "marketing" && onRegister ? "page" : undefined}
          >
            {variant === "app" ? "add habit" : "get heytick"}
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>
      {open ? (
        <div className={styles.menu}>
          {items.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
          {variant === "marketing" ? (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>
                sign in
              </Link>
              <Link href="/register" onClick={() => setOpen(false)}>
                create account
              </Link>
            </>
          ) : (
            <Link href="/habits/new" onClick={() => setOpen(false)}>
              add habit
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}
