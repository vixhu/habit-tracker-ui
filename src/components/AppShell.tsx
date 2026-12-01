"use client";

import type { ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import styles from "./AppShell.module.css";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <SiteNav variant="app" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
