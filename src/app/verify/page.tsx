'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthFrame from '@/components/AuthFrame';
import styles from '@/components/AuthFrame.module.css';
import { verifyEmailConfirm, verifyEmailResend } from '@/lib/api-client/auth';
import { getAccessToken } from '@/lib/auth';

export default function VerifyPage() {
  const router = useRouter();
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!getAccessToken()) router.replace('/login');
  }, [router]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (otpCode.trim().length !== 6) {
      setError('Enter the 6-digit code');
      return;
    }
    setPending(true);
    setError(null);
    try {
      await verifyEmailConfirm(otpCode.trim());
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
    try {
      await verifyEmailResend();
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
          <p className={styles.statusText}>Your email is verified. You can continue using the app.</p>
          <button type="button" className={styles.submit} onClick={() => router.push('/today')}>
            Go to Today
          </button>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      title="Verify your email"
      description="Enter the 6-digit confirmation code we sent you."
      alternate={{ href: '/today', label: 'Skip for now', text: 'Already verified?' }}
    >
      <form onSubmit={onSubmit} className={styles.form}>
        {error && (
          <div className={styles.alert} role="alert">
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
            required
            maxLength={6}
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
          />
        </div>

        <button type="submit" className={styles.submit} disabled={pending || otpCode.length < 6}>
          {pending ? 'Verifying...' : 'Confirm code'}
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
