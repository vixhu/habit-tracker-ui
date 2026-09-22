'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AppShell.module.css';

type AppShellProps = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

export default function AppShell({ title, subtitle, action, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <Link href="/dashboard" className={styles.brand}>
          habit tracker
        </Link>
        <nav className={styles.tabs} aria-label="Primary">
          <Link
            href="/dashboard"
            className={`${styles.tab} ${pathname === '/dashboard' ? styles.tabActive : ''}`}
          >
            Dashboard
          </Link>
          <Link
            href="/analytics"
            className={`${styles.tab} ${pathname === '/analytics' ? styles.tabActive : ''}`}
          >
            Analytics
          </Link>
        </nav>
        <div className={styles.navRight}>
          {action}
          <div className={styles.avatar} aria-hidden="true">V</div>
        </div>
      </header>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
