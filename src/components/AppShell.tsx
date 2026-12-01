"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import styles from "./AppShell.module.css";

function legacyTarget(pathname: string): string | null {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/today") return null;
  if (path === "/mood" || path === "/routines") return "/today";
  if (path === "/habits") return "/today#habits";
  if (path === "/habits/new") return "/today#new";
  if (path === "/insights") return "/today#stats";
  if (path === "/settings") return "/today#settings";
  const edit = /^\/habits\/(\d+)\/edit$/.exec(path);
  if (edit) return `/today#edit-${edit[1]}`;
  if (/^\/habits\/\d+$/.test(path)) return "/today#habits";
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
