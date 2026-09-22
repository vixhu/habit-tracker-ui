'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AppShell from '@/components/AppShell';
import styles from './habit.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type HabitDetail = {
  name: string;
  description?: string;
  icon?: string;
  frequency_type?: string;
  time_slot?: string;
  quantity_target?: number;
  quantity_unit?: string;
  journal_prompt?: string;
};

function HabitDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [habit, setHabit] = useState<HabitDetail | null>(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(id));

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    fetch(`${API_URL}/habits/${id}?user_id=1`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setHabit(data);
          setIsLoading(false);
        }
      })
      .catch((e) => {
        console.error(e);
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) return <div className={styles.loading}>Loading...</div>;
  if (!habit) return <div className={styles.missing}>Habit not found</div>;

  return (
    <AppShell
      title="Habit"
      subtitle="Settings, targets, and journal."
      action={
        <Link href="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      }
    >
      <section className={styles.hero}>
        <div className={styles.icon}>{habit.icon || '✨'}</div>
        <div>
          <h2 className={styles.name}>{habit.name}</h2>
          <p className={styles.description}>{habit.description || 'No description provided.'}</p>
          <div className={styles.tags}>
            {habit.frequency_type && (
              <span className="tag tag-purple">{habit.frequency_type}</span>
            )}
            {habit.time_slot && <span className="tag tag-green">{habit.time_slot}</span>}
          </div>
        </div>
      </section>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Quantity Target</h2>
          {habit.quantity_target ? (
            <div className={styles.quantity}>
              {habit.quantity_target}
              <span className={styles.unit}>{habit.quantity_unit}</span>
            </div>
          ) : (
            <p className={styles.muted}>Not a quantity habit.</p>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Journal Prompt</h2>
          <p className={styles.prompt}>
            “{habit.journal_prompt || 'How did this habit go today?'}”
          </p>
        </section>
      </div>

      <section className={styles.card}>
        <div className={styles.journalHead}>
          <h2 className={styles.cardTitle}>Recent Journal Logs</h2>
          <button type="button" className="btn-link">
            View All
          </button>
        </div>
        <div className={styles.logs}>
          <div className={styles.log}>
            <div className={styles.logDate}>Today</div>
            <p className={styles.logBody}>
              Felt really good about completing this. Was hard to get started but pushed through.
            </p>
          </div>
          <div className={styles.log}>
            <div className={styles.logDate}>Yesterday</div>
            <p className={styles.logBody}>Skipped today because I was traveling.</p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

export default function HabitDetailPage() {
  return (
    <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
      <HabitDetailContent />
    </Suspense>
  );
}
