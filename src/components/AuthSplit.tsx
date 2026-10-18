"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import AnimatedGround from "@/components/ui/AnimatedGround";
import styles from "./AuthSplit.module.css";

const PREVIEW = [
  ["Habits done", "4/6"],
  ["Current streak", "12 days"],
  ["Best week", "94%"],
] as const;

export default function AuthSplit({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.shell}>
      <section className={styles.left}>
        <Link href="/login" className={styles.brand}>
          <span className={styles.mark} aria-hidden="true" />
          habit tracker
        </Link>
        <div className={styles.center}>
          <div className={styles.column}>
            {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.description}>{description}</p>
            {children}
          </div>
        </div>
        <p className={styles.footer}>Precision tracking for daily consistency.</p>
      </section>
      <aside className={styles.right}>
        <AnimatedGround />
        <div className={styles.glassWrap}>
          <div className={styles.glass}>
            <p className={styles.glassTitle}>Your day at a glance</p>
            {PREVIEW.map(([label, value]) => (
              <div key={label} className={styles.row}>
                <span>{label}</span>
                <span>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

export function SocialButtons() {
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className={styles.socials}>
      <button type="button" className={styles.outline} onClick={() => setNote("Use email to continue.")}>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7C21.7 18.7 23 15.8 23 12.3z" />
          <path fill="#34A853" d="M12 23c3 0 5.6-1 7.4-2.7l-3.7-2.9c-1 .7-2.3 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2v2.8A11 11 0 0 0 12 23z" />
          <path fill="#FBBC05" d="M5.8 13.9A6.6 6.6 0 0 1 5.4 12c0-.7.1-1.3.4-1.9V7.3H2a11 11 0 0 0 0 9.4l3.8-2.8z" />
          <path fill="#EA4335" d="M12 5.5c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2 7.3l3.8 2.8C6.7 7.4 9.1 5.5 12 5.5z" />
        </svg>
        Continue with Google
      </button>
      <button type="button" className={styles.outline} onClick={() => setNote("Use email to continue.")}>
        <svg width="15" height="15" viewBox="0 0 23 23" aria-hidden="true">
          <path fill="#f25022" d="M1 1h10v10H1z" />
          <path fill="#7fba00" d="M12 1h10v10H12z" />
          <path fill="#00a4ef" d="M1 12h10v10H1z" />
          <path fill="#ffb900" d="M12 12h10v10H12z" />
        </svg>
        Continue with Microsoft
      </button>
      <p className={styles.or}>or with email</p>
      {note ? <p className={styles.socialNote}>{note}</p> : null}
    </div>
  );
}
