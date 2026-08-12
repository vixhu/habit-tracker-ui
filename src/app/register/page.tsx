'use client';

import React, { useState } from 'react';
import styles from './page.module.css';

export default function RegisterPage() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
  };

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.brandPanel} aria-hidden={false}>
          <div className={styles.brandTop}>
            <div className={styles.logoMark} aria-hidden="true">
              <svg
                className={styles.logoIcon}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 3.5h8a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M9.5 10.5 11.2 12.2 14.5 8.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 15.5h5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className={styles.brandName}>Purple</span>
          </div>

          <div className={styles.brandCopy}>
            <h2 className={styles.brandHeadline}>
              Build better days, one quiet check-in at a time.
            </h2>
            <p className={styles.brandSubtext}>
              A minimal habit tracker that stays out of your way so consistency
              feels natural, not forced.
            </p>
          </div>

          <div className={styles.previewCard}>
            <div className={styles.previewHeader}>
              <span className={styles.previewLabel}>This week</span>
              <span className={styles.previewStreak}>12-day streak</span>
            </div>
            <div className={styles.habitList}>
              <div className={styles.habitRow}>
                <span className={styles.habitName}>Morning walk</span>
                <div className={styles.dots}>
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                </div>
              </div>
              <div className={styles.habitRow}>
                <span className={styles.habitName}>Read 20 min</span>
                <div className={styles.dots}>
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={styles.dot} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                </div>
              </div>
              <div className={styles.habitRow}>
                <span className={styles.habitName}>No screens after 10</span>
                <div className={styles.dots}>
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={styles.dot} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={`${styles.dot} ${styles.dotDone}`} />
                  <span className={styles.dot} />
                  <span className={styles.dot} />
                </div>
              </div>
            </div>
          </div>

          <ul className={styles.perks}>
            <li>Private by default</li>
            <li>No noisy streaks pressure</li>
            <li>Designed for daily calm</li>
          </ul>
        </aside>

        <main className={styles.formPanel}>
          <div className={styles.formInner}>
            {isSuccess ? (
              <div className={styles.successCard} role="status">
                <div className={styles.successIcon} aria-hidden="true">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h1 className={styles.successTitle}>You&apos;re on the list</h1>
                <p className={styles.successMessage}>
                  Thanks, <strong>{formData.username}</strong>. We&apos;ve reserved
                  your spot and will email you at{' '}
                  <strong>{formData.email}</strong> when early access opens.
                </p>
                <p className={styles.successHint}>No spam just the invite.</p>
              </div>
            ) : (
              <>
                <div className={styles.mobileBrand}>
                  <div className={styles.logoMark} aria-hidden="true">
                    <svg
                      className={styles.logoIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M8 3.5h8a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                      <path
                        d="M9.5 10.5 11.2 12.2 14.5 8.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M9.5 15.5h5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <span className={styles.brandName}>Purple</span>
                </div>

                <header className={styles.formHeader}>
                  <p className={styles.eyebrow}>Waitlist</p>
                  <h1 className={styles.pageTitle}>Join the waitlist</h1>
                  <p className={styles.pageDescription}>
                    A minimal habit tracker that stays out of your way so
                    consistency feels natural, not forced.
                  </p>
                </header>

                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  <div className={styles.formGroup}>
                    <label htmlFor="username" className={styles.label}>
                      Username
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      className={styles.input}
                      value={formData.username}
                      onChange={handleChange}
                      required
                      placeholder="johndoe"
                      autoComplete="username"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.label}>
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className={styles.input}
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <button type="submit" className={styles.button}>
                    Join the waitlist
                    <span className={styles.buttonArrow} aria-hidden="true">
                      →
                    </span>
                  </button>

                  <p className={styles.finePrint}>
                    We&apos;ll only use your email for early access updates.
                  </p>
                </form>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
