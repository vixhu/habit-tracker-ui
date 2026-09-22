'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './dashboard.module.css';
import HabitCard, { HabitData } from '@/components/HabitCard';
import AppShell from '@/components/AppShell';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'anytime';

function slotForNow(): TimeSlot {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'anytime';
}

export default function DashboardPage() {
  const [habits, setHabits] = useState<HabitData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState<TimeSlot>(slotForNow);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${API_URL}/habits/?user_id=1`);
        if (res.ok) {
          const data = await res.json();
          const formatted: HabitData[] = data.map((h: HabitData) => ({
            ...h,
            time_slot: h.time_slot || 'anytime',
            isCompletedToday: false,
            statusToday: 'none',
            weeklyGrid: Array(7)
              .fill(null)
              .map((_, i) => ({
                date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
                status: 'none' as const,
              }))
              .reverse(),
          }));
          if (!cancelled) setHabits(formatted);
        }
      } catch (err) {
        console.error('Failed to fetch habits', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleStatus = async (
    id: number,
    status: 'done' | 'skip' | 'miss',
    quantity?: number
  ) => {
    setHabits((current) =>
      current.map((h) => {
        if (h.id === id) {
          return {
            ...h,
            statusToday: status,
            streak: status === 'done' ? h.streak + 1 : h.streak,
            isCompletedToday: status === 'done',
          };
        }
        return h;
      })
    );

    try {
      await fetch(`${API_URL}/habits/${id}/completions?user_id=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habit_id: id,
          completion_date: new Date().toISOString().split('T')[0],
          status: status,
          quantity_logged: quantity,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  const getHabitsBySlot = (slot: TimeSlot) => habits.filter((h) => h.time_slot === slot);

  const sections: { id: TimeSlot; title: string; icon: string }[] = [
    { id: 'morning', title: 'Morning', icon: '🌅' },
    { id: 'afternoon', title: 'Afternoon', icon: '☀️' },
    { id: 'evening', title: 'Evening', icon: '🌙' },
    { id: 'anytime', title: 'Anytime', icon: '✨' },
  ];

  return (
    <AppShell
      title="Your Routine"
      subtitle={todayStr}
      action={
        <button type="button" className="btn btn-primary">
          + New Habit
        </button>
      }
    >
      <div className={styles.layout}>
        <div className={styles.stack}>
          <div className={styles.mood}>
            <div>
              <h3 className={styles.moodTitle}>How are you feeling today?</h3>
              <p className={styles.moodCopy}>Log your mood and energy</p>
            </div>
            <div className={styles.moodRow}>
              {['😩', '😕', '😐', '🙂', '😄'].map((emoji) => (
                <button key={emoji} type="button" className={styles.moodBtn}>
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className={styles.loading}>Loading habits...</div>
          ) : (
            sections.map((section) => {
              const sectionHabits = getHabitsBySlot(section.id);
              if (sectionHabits.length === 0 && section.id !== 'anytime') return null;

              const isExpanded = expandedSection === section.id;

              return (
                <div key={section.id} className={styles.section}>
                  <button
                    type="button"
                    onClick={() => setExpandedSection(isExpanded ? 'anytime' : section.id)}
                    className={styles.sectionToggle}
                  >
                    <div className={styles.sectionLeft}>
                      <span className={styles.sectionIcon}>{section.icon}</span>
                      <h2 className={styles.sectionTitle}>{section.title}</h2>
                      <span className="tag tag-purple">{sectionHabits.length}</span>
                    </div>
                    <span
                      className={styles.chevron}
                      style={{ transform: isExpanded ? 'rotate(180deg)' : undefined }}
                    >
                      ▼
                    </span>
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className={styles.collapse}
                      >
                        <div className={styles.habitList}>
                          {sectionHabits.length > 0 ? (
                            sectionHabits.map((habit, idx) => (
                              <HabitCard
                                key={habit.id}
                                habit={habit}
                                onToggleStatus={handleToggleStatus}
                                index={idx}
                              />
                            ))
                          ) : (
                            <p className={styles.empty}>No habits scheduled.</p>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        <aside className={styles.overview}>
          <h2 className={styles.overviewTitle}>Overview</h2>
          <div className={styles.progressLabel}>45%</div>
          <div className={styles.progressSub}>Done today</div>
          <div className={styles.bar} aria-hidden="true">
            <div className={styles.barFill} style={{ width: '45%' }} />
          </div>
          <div className={styles.overviewActions}>
            <button type="button" className="btn btn-primary">
              Start Morning Routine
            </button>
            <Link href="/analytics" className="btn btn-secondary">
              View Analytics
            </Link>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
