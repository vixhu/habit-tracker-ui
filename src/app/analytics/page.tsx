'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import styles from './analytics.module.css';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

type HeatmapDay = {
  date: string;
  status: string;
  quantity: number | null;
};

type AnalyticsStats = {
  current_streak?: number;
  longest_streak?: number;
  completion_rate_30d?: number;
  heatmap?: HeatmapDay[];
};

function getHeatmapColor(status: string) {
  switch (status) {
    case 'done':
      return 'var(--success)';
    case 'skip':
      return 'var(--stone)';
    case 'miss':
      return 'var(--danger)';
    default:
      return 'var(--hairline)';
  }
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/analytics/habits/1?user_id=1`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setIsLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setIsLoading(false);
      });
  }, []);

  return (
    <AppShell
      title="Analytics"
      subtitle="Deep dive into your progress."
      action={
        <Link href="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      }
    >
      {isLoading ? (
        <div className={styles.loading}>Loading your data...</div>
      ) : (
        <>
          <div className={styles.stats}>
            <div className={`${styles.stat} ${styles.statPeach}`}>
              <div className={styles.statLabel}>Current Streak</div>
              <div className={styles.statValue}>🔥 {stats?.current_streak || 0}</div>
            </div>
            <div className={`${styles.stat} ${styles.statSky}`}>
              <div className={styles.statLabel}>Longest Streak</div>
              <div className={styles.statValue}>🏆 {stats?.longest_streak || 0}</div>
            </div>
            <div className={`${styles.stat} ${styles.statMint}`}>
              <div className={styles.statLabel}>30-Day Completion</div>
              <div className={styles.statValue}>{stats?.completion_rate_30d || 0}%</div>
            </div>
          </div>

          <section className={styles.card}>
            <h2 className={styles.cardTitle}>90-Day History</h2>
            <div className={styles.heatmap}>
              {stats?.heatmap?.map((day, i) => (
                <div
                  key={i}
                  title={`${day.date}: ${day.status}`}
                  className={styles.cell}
                  style={{ backgroundColor: getHeatmapColor(day.status) }}
                />
              ))}
            </div>
            <div className={styles.legend}>
              <span>Less</span>
              <div className={styles.cell} style={{ background: 'var(--hairline)' }} />
              <div className={styles.cell} style={{ background: 'var(--success)' }} />
              <span>More</span>
            </div>
          </section>

          <section className={styles.banner}>
            <h2 className={styles.bannerTitle}>Mood & Energy Correlation</h2>
            <p className={styles.bannerCopy}>
              On days you complete all habits, your average mood is 4.2 vs 2.8 on days you miss.
            </p>
          </section>
        </>
      )}
    </AppShell>
  );
}
