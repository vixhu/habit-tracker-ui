'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthFrame from '@/components/AuthFrame';
import styles from '@/components/AuthFrame.module.css';
import { api } from '@/lib/api';

export default function VerifyPage() {
  const router = useRouter();
  const [token, setToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function readToken() {
      const value = new URLSearchParams(window.location.search).get('token') ?? '';
      if (!cancelled) setToken(value);
    }
    void readToken();
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) {
      setError('Open the verification link from your email so we have a token.');
      return;
    }
    if (otpCode.trim().length !== 6) {
      setError('Enter the 6-digit code');
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api('/auth/verify-email', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ token, otp_code: otpCode.trim() }),
      });
      setVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify');
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    setError(null);
    setInfo(null);
    if (!token) {
      setError('Open the verification link from your email before resending.');
      return;
    }
    try {
      await api('/auth/resend-otp', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ token }),
      });
      setInfo('A new code is on its way.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend');
    }
  }

  if (verified) {
    return (
      <AuthFrame title="Account ready" description="Your email has been verified. Welcome to habit tracker.">
        <div className={styles.statusBlock} role="status">
          <div className={styles.statusMark} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className={styles.statusText}>Your email is verified. You can sign in now.</p>
          <button type="button" className={styles.submit} onClick={() => router.push('/login')}>
            Sign in
          </button>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="Verify your email"
      description="Enter the 6-digit confirmation code we just sent you."
      alternate={{ href: '/login', label: 'Sign in', text: 'Already verified?' }}
    >
      <form onSubmit={onSubmit} className={styles.form}>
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

        {info ? <p className={styles.sentTo}>{info}</p> : null}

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
            onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            onPaste={(event) => {
              const text = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
              if (!text) return;
              event.preventDefault();
              setOtpCode(text);
            }}
            required
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
          />
        </div>

        <button type="submit" className={styles.submit} disabled={pending || otpCode.length < 6}>
          {pending ? (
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

        <p className={styles.finePrint}>
          <button type="button" className={styles.alternateLink} onClick={() => void resend()}>
            Resend code
          </button>
        </p>
      </form>
    </AuthFrame>
  );
}
