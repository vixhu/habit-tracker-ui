"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import SiteNav from "@/components/SiteNav";
import { hand } from "@/components/tick-font";
import styles from "./TickAuth.module.css";

export default function TickAuth({
  windowTitle,
  title,
  description,
  mood = "(^ ω ^)",
  children,
}: {
  windowTitle: string;
  title: string;
  description: string;
  mood?: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <SiteNav />

      <main className={styles.stage}>
        <div className={styles.stickers} aria-hidden="true">
          <div className={styles.hello}>
            <div className={styles.helloTop}>
              <strong>Hello</strong>
              <span>my name is</span>
            </div>
            <p className={`${styles.helloName} ${hand.className}`}>heytick!</p>
          </div>
          <span className={`${styles.pill} ${styles.pillA}`}>^ ω ^</span>
          <span className={`${styles.pill} ${styles.pillB}`}>{`{ ^-^ }`}</span>
          <span className={`${styles.pill} ${styles.pillC}`}>see u tomorrow</span>
        </div>

        <section className={styles.window}>
          <div className={styles.titlebar}>
            <div className={styles.lights}>
              <span className={`${styles.light} ${styles.red}`} />
              <span className={`${styles.light} ${styles.yellow}`} />
              <span className={`${styles.light} ${styles.green}`} />
              <span className={styles.windowName}>{windowTitle}</span>
            </div>
            <span className={styles.mood}>{mood}</span>
          </div>
          <div className={styles.body}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.description}>{description}</p>
            {children}
          </div>
        </section>
      </main>
    </div>
  );
}

export function TickAlert({ children }: { children: ReactNode }) {
  return (
    <div className={styles.alert} role="alert">
      <svg className={styles.alertIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function TickField({
  id,
  label,
  invalid,
  hint,
  className,
  ...props
}: {
  id: string;
  label: string;
  invalid?: boolean;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={styles.group}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        className={`${styles.field} ${invalid ? styles.fieldError : ""} ${className ?? ""}`}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...props}
      />
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint} role="status">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TickPasswordField({
  id,
  label,
  shown,
  onToggle,
  ...props
}: {
  id: string;
  label: string;
  shown: boolean;
  onToggle: () => void;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={styles.group}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.passwordWrap}>
        <input
          id={id}
          type={shown ? "text" : "password"}
          className={`${styles.field} ${styles.fieldWithToggle}`}
          {...props}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={onToggle}
          aria-label={shown ? "Hide password" : "Show password"}
        >
          {shown ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

export function TickSubmit({
  busy,
  busyLabel,
  children,
  disabled,
}: {
  busy?: boolean;
  busyLabel: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button type="submit" className={styles.submit} disabled={disabled || busy}>
      {busy ? (
        <>
          <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
          </svg>
          <span>{busyLabel}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export const tick = styles;
