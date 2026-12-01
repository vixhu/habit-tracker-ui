"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import styles from "./AppShell.module.css";

function legacyTarget(pathname: string): string | null {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/today") return null;
  if (path === "/mood") return "/today";
  if (path === "/routines") return "/today#routines";
  if (path === "/habits" || path === "/habits/new") return "/today";
  if (path === "/insights") return "/today#stats";
  if (path === "/settings") return "/today#settings";
  if (/^\/habits\/\d+(\/edit)?$/.test(path)) return "/today";
  return null;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/today";
  const target = legacyTarget(pathname);

  useEffect(() => {
    if (!target) return;
    window.location.replace(target);
  }, [target]);

  if (target) return <div className={styles.page} />;
  return <>{children}</>;
}
