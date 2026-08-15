'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

function HintCheck() {
  return (
    <span className={styles.hintIcon} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.4 6.2 4.7 8.5 9.6 3.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function HintCross() {
  return (
    <span className={styles.hintIcon} aria-hidden="true">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M3.2 3.2 8.8 8.8M8.8 3.2 3.2 8.8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

const HABITS = [
  {
    name: 'Morning walk',
    schedule: 'Daily',
    streak: 12,
    days: [true, true, true, true, true, false, false], // 12-day streak ending Friday
  },
  {
    name: 'Read 20 min',
    schedule: 'Weekdays',
    streak: 2,
    days: [true, true, false, true, true, false, false], // Missed Wed, streak is Thu-Fri (2)
  },
  {
    name: 'No screens after 10',
    schedule: 'Daily',
    streak: 3,
    days: [true, false, true, true, true, false, false], // Missed Tue, streak is Wed-Fri (3)
  },
  {
    name: 'Drink 2L water',
    schedule: 'Daily',
    streak: 21,
    days: [true, true, true, true, true, false, false], // 21-day streak ending Friday
  },
] as const;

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

export default function RegisterPage() {
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '' });
  const [token, setToken] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isFullyVerified, setIsFullyVerified] = useState(false);


  type UsernameStatus = 'idle' | 'tooShort' | 'tooLong' | 'checking' | 'available' | 'taken' | 'error';
  type EmailStatus = 'idle' | 'invalid' | 'taken';
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('idle');
  const [emailStatus, setEmailStatus] = useState<EmailStatus>('idle');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const username = formData.username.trim();
    if (username.length === 0) {
      setUsernameStatus('idle');
      return;
    }
    if (username.length < 3) {
      setUsernameStatus('tooShort');
      return;
    }
    if (username.length > 30) {
      setUsernameStatus('tooLong');
      return;
    }
    setUsernameStatus('checking');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`${API_URL}/auth/check-username/${encodeURIComponent(username)}`);
        if (!res.ok) { setUsernameStatus('error'); return; }
        const data: { available: boolean } = await res.json();
        setUsernameStatus(data.available ? 'available' : 'taken');
      } catch {
        setUsernameStatus('error');
      }
    }, 500);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [formData.username]);

  useEffect(() => {
    const email = formData.email.trim();
    if (email.length === 0) {
      setEmailStatus('idle');
      return;
    }
    if (!isValidEmail(email)) {
      setEmailStatus('invalid');
      return;
    }
    setEmailStatus((current) => (current === 'invalid' ? 'idle' : current));
  }, [formData.email]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setError(null);
    if (e.target.name === 'email') {
      setEmailStatus((current) => (current === 'taken' ? 'idle' : current));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const username = formData.username.trim();
    const email = formData.email.trim();

    if (username.length === 0 || username.length < 3) {
      setUsernameStatus('tooShort');
      return;
    }

    if (username.length > 30) {
      setUsernameStatus('tooLong');
      return;
    }

    if (usernameStatus === 'taken' || usernameStatus === 'checking') {
      return;
    }

    if (!isValidEmail(email)) {
      setEmailStatus('invalid');
      return;
    }

    setIsLoading(true);

    try {
      const checkRes = await fetch(`${API_URL}/auth/check-email/${encodeURIComponent(email)}`);
      if (checkRes.ok) {
        const checkData: { available: boolean } = await checkRes.json();
        if (!checkData.available) {
          setEmailStatus('taken');
          setIsLoading(false);
          return;
        }
      }

      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          fullname: '',
          password: '',
          gender: '',
          dob: '',
          avatar_url: '',
          bio: ''
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const detail = String(errorData.detail ?? '');
        if (/email/i.test(detail) && /already|registered|exist/i.test(detail)) {
          setEmailStatus('taken');
          return;
        }
        throw new Error(detail || 'Failed to sign up');
      }

      const successData = await response.json();
      if (successData.token) {
        setToken(successData.token);
      }
      if (successData.dev_otp_code) {
        setDevOtp(successData.dev_otp_code);
      }
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };



  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsVerifying(true);
    try {
      const res = await fetch(`${API_URL}/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token, otp_code: otpCode })
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || 'Invalid OTP');
      }
      setIsFullyVerified(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsVerifying(false);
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
        <aside className={styles.brandPanel}>
          <div className={`${styles.brandTop} ${styles.reveal} ${styles.delay1}`}>
            <LogoMark />
            <span className={styles.brandName}>Blue</span>
          </div>

          <div className={`${styles.brandCopy} ${styles.reveal} ${styles.delay2}`}>
            <h2 className={styles.brandHeadline}>
              A habit tracker built for people who play to win.
            </h2>
            <p className={styles.brandSubtext}>
              Motivation fades. Systems don't. Build yours with Blue
            </p>
          </div>

          <div className={`${styles.previewCard} ${styles.reveal} ${styles.delay3}`}>
            <div className={styles.previewHeader}>
              <span className={styles.previewLabel}>This week</span>
              <span className={styles.previewStreak}>
                <span className={styles.streakPulse} />
                12-day streak
              </span>
            </div>
            <div className={styles.habitList}>
              {HABITS.map((habit, rowIndex) => (
                <div key={habit.name} className={styles.habitRow}>
                  <div className={styles.habitInfo}>
                    <span className={styles.habitName}>{habit.name}</span>
                    <span className={styles.habitMeta}>
                      {habit.schedule} &middot; 🔥 {habit.streak}
                    </span>
                  </div>
                  <div className={styles.dots}>
                    {habit.days.map((done, dayIndex) => (
                      <span
                        key={dayIndex}
                        className={`${styles.dot} ${done ? styles.dotDone : ''}`}
                        style={
                          done
                            ? {
                              animationDelay: `${0.55 + rowIndex * 0.12 + dayIndex * 0.06}s`,
                            }
                            : undefined
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ul className={`${styles.perks} ${styles.reveal} ${styles.delay4}`}>
            <li>Compete with your circle</li>
            <li>Streaks with stakes</li>
            <li>Built-in accountability</li>
          </ul>
        </aside>

        <main className={styles.formPanel}>
          <div className={styles.formInner}>
            {isSuccess ? (
              isFullyVerified ? (
                <div className={styles.successCard} role="status">
                  <div className={styles.successIcon} aria-hidden="true">
                    <span className={styles.successBurst} />
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path
                        className={styles.successCheck}
                        d="M5 12.5l4.5 4.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h1 className={styles.successTitle}>Email verified</h1>
                  <p className={styles.successMessage}>
                    Awesome, <strong>{formData.username}</strong>! Your account is ready to go.
                  </p>
                  <button className={styles.button} onClick={() => window.location.href = '/dashboard'}>
                    Go to Dashboard
                  </button>
                </div>
              ) : (
                <div className={styles.successCard} role="status">
                  <h1 className={styles.successTitle}>Verify your email</h1>
                  <p className={styles.successMessage}>
                    We&apos;ve sent a verification code to{' '}
                    <strong>{formData.email}</strong>.
                  </p>
                  {error && (
                    <div className={styles.errorBanner}>
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleVerifyOtp} className={styles.form}>
                    <div className={styles.formGroup}>
                      <input
                        type="text"
                        name="otpCode"
                        className={`${styles.input} ${styles.otpInput}`}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit code"
                        required
                        maxLength={6}
                        autoComplete="one-time-code"
                      />
                    </div>
                    <button type="submit" className={styles.button} disabled={isVerifying || otpCode.length < 6}>
                      <span className={styles.buttonSheen} aria-hidden="true" />
                      {isVerifying ? 'Verifying...' : 'Verify Email'}
                      <span className={styles.buttonArrow} aria-hidden="true">
                        →
                      </span>
                    </button>
                  </form>
                </div>
              )
            ) : (
              <>
                <div className={`${styles.mobileBrand} ${styles.reveal} ${styles.delay1}`}>
                  <LogoMark />
                  <span className={styles.brandName}>Blue</span>
                </div>

                <header className={`${styles.formHeader} ${styles.reveal} ${styles.delay2}`}>
                  <h1 className={styles.pageTitle}>Create an account</h1>
                  <p className={styles.pageDescription}>
                    Start tracking your habits today.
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
                      Username
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      className={`${styles.input} ${styles.usernameInput} ${usernameStatus === 'available'
                        ? styles.inputAvailable
                        : usernameStatus === 'taken' || usernameStatus === 'tooShort' || usernameStatus === 'tooLong'
                          ? styles.inputTaken
                          : ''
                        }`}
                      value={formData.username}
                      onChange={handleChange}
                      required
                      minLength={3}
                      maxLength={30}
                      placeholder="vichu"
                      autoComplete="username"
                      aria-invalid={
                        usernameStatus === 'taken' ||
                        usernameStatus === 'tooShort' ||
                        usernameStatus === 'tooLong'
                      }
                      aria-describedby={
                        usernameStatus !== 'idle' ? 'username-status' : undefined
                      }
                    />
                    {usernameStatus === 'checking' && (
                      <p id="username-status" className={styles.usernameHint} role="status">
                        <span className={styles.hintSpinner} aria-hidden="true" />
                        Checking availability…
                      </p>
                    )}
                    {usernameStatus === 'tooShort' && (
                      <p
                        id="username-status"
                        className={`${styles.usernameHint} ${styles.usernameHintTaken}`}
                        role="status"
                      >
                        <HintCross />
                        <span>Usernames need at least <strong>3 characters</strong></span>
                      </p>
                    )}
                    {usernameStatus === 'tooLong' && (
                      <p
                        id="username-status"
                        className={`${styles.usernameHint} ${styles.usernameHintTaken}`}
                        role="status"
                      >
                        <HintCross />
                        <span>Usernames can be at most <strong>30 characters</strong></span>
                      </p>
                    )}
                    {usernameStatus === 'available' && (
                      <p
                        id="username-status"
                        className={`${styles.usernameHint} ${styles.usernameHintAvailable}`}
                        role="status"
                      >
                        <HintCheck />
                        <span>
                          <strong>@{formData.username.trim()}</strong> is available
                        </span>
                      </p>
                    )}
                    {usernameStatus === 'taken' && (
                      <p
                        id="username-status"
                        className={`${styles.usernameHint} ${styles.usernameHintTaken}`}
                        role="status"
                      >
                        <HintCross />
                        <span>
                          <strong>@{formData.username.trim()}</strong> is taken
                        </span>
                      </p>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.label}>
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className={`${styles.input} ${emailStatus === 'invalid' || emailStatus === 'taken'
                          ? styles.inputTaken
                          : ''
                        }`}
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="vichu@gmail.com"
                      autoComplete="email"
                      inputMode="email"
                      aria-invalid={
                        emailStatus === 'invalid' || emailStatus === 'taken'
                      }
                      aria-describedby={
                        emailStatus === 'invalid' || emailStatus === 'taken'
                          ? 'email-status'
                          : undefined
                      }
                    />
                    {emailStatus === 'invalid' && (
                      <p
                        id="email-status"
                        className={`${styles.usernameHint} ${styles.usernameHintTaken}`}
                        role="status"
                      >
                        <HintCross />
                        <span>Enter a valid email, like <strong>you@example.com</strong></span>
                      </p>
                    )}
                    {emailStatus === 'taken' && (
                      <p
                        id="email-status"
                        className={`${styles.usernameHint} ${styles.usernameHintTaken}`}
                        role="status"
                      >
                        <HintCross />
                        <span>Email already registered</span>
                      </p>
                    )}
                  </div>

                  <button type="submit" className={styles.button} disabled={isLoading}>
                    <span className={styles.buttonSheen} aria-hidden="true" />
                    {isLoading ? 'Signing up...' : 'Sign up'}
                    <span className={styles.buttonArrow} aria-hidden="true">
                      →
                    </span>
                  </button>

                  <p className={styles.finePrint}>
                    By signing up, you agree to our Terms of Service and Privacy Policy.
                  </p>
                  
                  <p className={styles.finePrint} style={{ textAlign: 'center', marginTop: '16px' }}>
                    Already have an account? <Link href="/login" style={{ color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Log in</Link>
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
