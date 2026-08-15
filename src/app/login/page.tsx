'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import styles from './login.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function LogoMark() {
  return (
    <div className={styles.logoMark} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icon1.png"
        alt=""
        className={styles.logoIcon}
        width={72}
        height={72}
      />
    </div>
  );
}

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          username: formData.username,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Invalid username or password');
      }

      const data = await response.json();
      // Assume success gives a token, we can redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.motionLayer} aria-hidden="true">
        <span className={`${styles.orb} ${styles.orbA}`} />
        <span className={`${styles.orb} ${styles.orbB}`} />
        <span className={`${styles.orb} ${styles.orbC}`} />
        <span className={styles.mesh} />
      </div>

      <div className={styles.shell}>
        <main className={styles.formPanel}>
          <div className={styles.formInner}>
            <div className={`${styles.centeredBrand} ${styles.reveal} ${styles.delay1}`}>
              <LogoMark />
              <span className={styles.brandName}>Blue</span>
            </div>

            <header className={`${styles.formHeader} ${styles.reveal} ${styles.delay2}`}>
              <h1 className={styles.pageTitle}>Log in</h1>
              <p className={styles.pageDescription}>
                Enter your details to access your account.
              </p>
            </header>

            {error && (
              <div className={`${styles.reveal} ${styles.delay3}`} style={{ color: '#ff6b6b', marginBottom: '16px', fontSize: '14px', background: 'rgba(255, 107, 107, 0.1)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255, 107, 107, 0.2)' }}>
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className={`${styles.form} ${styles.reveal} ${styles.delay3}`}
              noValidate
            >
              <div className={styles.formGroup}>
                <label htmlFor="username" className={styles.label}>
                  Username or Email
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  className={styles.input}
                  value={formData.username}
                  onChange={handleChange}
                  required
                  placeholder="vichu"
                  autoComplete="username"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="password" className={styles.label}>
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className={styles.input}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              <button type="submit" className={styles.button} disabled={isLoading}>
                <span className={styles.buttonSheen} aria-hidden="true" />
                {isLoading ? 'Logging in...' : 'Log in'}
                <span className={styles.buttonArrow} aria-hidden="true">
                  →
                </span>
              </button>

              <p className={styles.finePrint} style={{ textAlign: 'center', marginTop: '16px' }}>
                Don&apos;t have an account? <Link href="/register" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
              </p>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
