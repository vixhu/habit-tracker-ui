'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AuthFrame.module.css';

type AuthFrameProps = {
  title: string;
  description: string;
  alternate?: { href: string; label: string; text?: string };
  children: ReactNode;
};

export default function AuthFrame({ title, description, alternate, children }: AuthFrameProps) {
  const pathname = usePathname();

  return (
    <div className={styles.shell}>
      <div className={styles.backdrop} aria-hidden="true">
        <span className={styles.orbA} />
        <span className={styles.orbB} />
        <span className={styles.orbC} />
      </div>
      <header className={styles.nav}>
        <Link href="/login" className={styles.brandLink}>
          <span className={styles.brandName}>habit tracker</span>
        </Link>

        <nav className={styles.navLinks} aria-label="Account">
          <Link
            href="/login"
            className={styles.navLink}
            aria-current={pathname === '/login' ? 'page' : undefined}
          >
            Log in
          </Link>
          <Link
            href="/register"
            className={styles.navCta}
            aria-current={pathname === '/register' ? 'page' : undefined}
          >
            Sign up
          </Link>
        </nav>
      </header>

      <main className={styles.container}>
      <div className={styles.inner}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.description}>{description}</p>
          </div>

          <div className={styles.cardBody}>
            {children}
          </div>

          {alternate && (
            <footer className={styles.cardFooter}>
              <span className={styles.alternateText}>
                {alternate.text || (alternate.href.includes('register') ? "Don't have an account?" : "Already have an account?")}{' '}
              </span>
              <Link href={alternate.href} className={styles.alternateLink}>
                {alternate.label}
              </Link>
            </footer>
          )}
        </div>

        <p className={styles.appQuote}>
          Precision tracking for daily consistency.
        </p>
      </div>
      </main>
    </div>
  );
}
