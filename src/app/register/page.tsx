'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthSplit, { SocialButtons } from '@/components/AuthSplit';
import styles from '@/components/AuthSplit.module.css';
import { login, register, verifyEmailConfirm, verifyEmailSend } from '@/lib/api-client/auth';
import { setDisplayName, setSession } from '@/lib/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim());
}

export default function RegisterPage() {
  const router = useRouter();
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', username: '', password: '' });
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isFullyVerified, setIsFullyVerified] = useState(false);
  const [emailTaken, setEmailTaken] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const trimmedEmail = formData.email.trim();
  const emailStatus = emailTaken
    ? 'taken'
    : (submitted || trimmedEmail.length > 0) && !isValidEmail(trimmedEmail)
      ? 'invalid'
      : 'idle';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
    setError(null);
    if (e.target.name === 'email') {
      setEmailTaken(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(true);

    const email = formData.email.trim();
    const password = formData.password;
    const username = (formData.username || email.split('@')[0] || 'user').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    if (!isValidEmail(email)) return;

    if (password.length < 8 || password.length > 128) {
      setError('Password must be 8 to 128 characters');
      return;
    }

    setIsLoading(true);

    try {
      await register({
        username,
        email,
        password,
        first_name: formData.name.trim() || 'User',
      });
      const tokens = await login(username, password);
      setSession(tokens.access_token, tokens.refresh_token, email, username);
      setDisplayName(formData.name);
      try {
        await verifyEmailSend();
      } catch {
        /* verification email optional in some environments */
      }
      setIsSuccess(true);
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : 'Something went wrong';
      if (/email/i.test(detail) && /already|registered|exist/i.test(detail)) {
        setEmailTaken(true);
      } else {
        setError(detail);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsVerifying(true);
    try {
      await verifyEmailConfirm(otpCode.trim());
      setIsFullyVerified(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsVerifying(false);
    }
  };

  const name = formData.name.trim() || formData.email.split('@')[0];

  const frameInfo = isFullyVerified
    ? {
        eyebrow: 'Ready',
        title: 'Account ready.',
        description: 'Your email has been verified. Welcome to habit tracker.',
      }
    : isSuccess
      ? {
          eyebrow: 'Verify',
          title: 'Check your email.',
          description: 'Enter the 6-digit confirmation code we just sent you.',
        }
      : {
          eyebrow: '',
          title: 'Better days.',
          description: 'Start building positive daily habits and routines.',
        };

  return (
    <AuthSplit eyebrow={frameInfo.eyebrow} title={frameInfo.title} description={frameInfo.description}>
      {isFullyVerified ? (
        <div className={styles.statusBlock} role="status">
          <div className={styles.statusMark} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className={styles.statusText}>
            Welcome aboard, <strong>{name}</strong>! Your space is ready.
          </p>
          <button type="button" className={styles.submit} onClick={() => router.push('/today')}>
            Go to Today
          </button>
          <div className={styles.links}>
            <Link href="/login">Already have an account?</Link>
          </div>
        </div>
      ) : isSuccess ? (
        <form onSubmit={handleVerifyOtp} className={styles.form}>
          <p className={styles.sentTo}>
            Code sent to <strong>{formData.email}</strong>
          </p>

          {error && (
            <div className={styles.alert} role="alert">
              <svg className={styles.alertIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="otpCode" className={styles.label}>
              Verification code
            </label>
            <input
              type="text"
              id="otpCode"
              name="otpCode"
              className={`${styles.field} ${styles.otp}`}
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              required
              maxLength={6}
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
            />
          </div>

          <button type="submit" className={styles.submit} disabled={isVerifying || otpCode.length < 6}>
            {isVerifying ? (
              <>
                <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                <span>Verifying...</span>
              </>
            ) : (
              'Confirm code'
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <SocialButtons />
          {error && (
            <div className={styles.alert} role="alert">
              <svg className={styles.alertIcon} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="name" className={styles.label}>
              Name
            </label>
            <div className={styles.inputWrapper}>
              <input
                type="text"
                id="name"
                name="name"
                placeholder="Your name"
                className={styles.field}
                value={formData.name}
                onChange={handleChange}
                required
                autoComplete="name"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="username" className={styles.label}>
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              placeholder="yourname"
              className={styles.field}
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Email address
            </label>
            <div className={styles.inputWrapper}>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="name@example.com"
                className={`${styles.field} ${
                  emailStatus === 'invalid' || emailStatus === 'taken' ? styles.fieldError : ''
                }`}
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck="false"
                aria-invalid={emailStatus === 'invalid' || emailStatus === 'taken'}
                aria-describedby={
                  emailStatus === 'invalid' || emailStatus === 'taken' ? 'email-status' : undefined
                }
              />
            </div>
            {emailStatus === 'invalid' && (
              <p id="email-status" className={styles.hint} role="status">
                <svg className={styles.hintIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>Please enter a valid email address</span>
              </p>
            )}
            {emailStatus === 'taken' && (
              <p id="email-status" className={styles.hint} role="status">
                <svg className={styles.hintIcon} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>This email is already registered. Try signing in.</span>
              </p>
            )}
          </div>

          <div className={styles.formGroup}>
            <div className={styles.labelRow}>
              <label htmlFor="password" className={styles.label}>
                Password
              </label>
            </div>
            <div className={styles.inputWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                name="password"
                placeholder="At least 8 characters"
                className={`${styles.field} ${styles.fieldWithIcon}`}
                value={formData.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.toggleBtn}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.submit} disabled={isLoading}>
            {isLoading ? (
              <>
                <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                </svg>
                <span>Creating account...</span>
              </>
            ) : (
              'Create account'
            )}
          </button>

          <p className={styles.finePrint}>
            By signing up, you agree to our Terms of Service &amp; Privacy Policy.
          </p>
          <div className={styles.links}>
            <Link href="/login">Already have an account?</Link>
          </div>
        </form>
      )}
    </AuthSplit>
  );
}
