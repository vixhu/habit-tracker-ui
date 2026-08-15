'use client';

import React, { useState } from 'react';
import styles from './dashboard.module.css';

// Mock Data based on the HabitOut and HabitCompletionOut schemas
const MOCK_HABITS = [
  {
    id: 1,
    name: 'Morning Meditation',
    description: '10 minutes of mindfulness',
    icon: '🧘',
    color: '#8b5cf6',
    streak: 12,
    target_count: 1,
    isCompletedToday: false,
  },
  {
    id: 2,
    name: 'Drink Water',
    description: '2 liters per day',
    icon: '💧',
    color: '#3b82f6',
    streak: 5,
    target_count: 1,
    isCompletedToday: true,
  },
  {
    id: 3,
    name: 'Read a Book',
    description: '20 pages',
    icon: '📚',
    color: '#f59e0b',
    streak: 2,
    target_count: 1,
    isCompletedToday: false,
  }
];

export default function DashboardPage() {
  const [habits, setHabits] = useState(MOCK_HABITS);

  const toggleHabit = (id: number) => {
    setHabits(current => 
      current.map(h => {
        if (h.id === id) {
          const newlyCompleted = !h.isCompletedToday;
          return {
            ...h,
            isCompletedToday: newlyCompleted,
            streak: newlyCompleted ? h.streak + 1 : h.streak - 1
          };
        }
        return h;
      })
    );
  };

  const completedCount = habits.filter(h => h.isCompletedToday).length;
  const totalCount = habits.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100) || 0;

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  }).format(new Date());

  return (
    <div className={styles.page}>
      <div className={styles.motionLayer} aria-hidden="true">
        <span className={`${styles.orb} ${styles.orbA}`} />
        <span className={`${styles.orb} ${styles.orbB}`} />
        <span className={styles.mesh} />
      </div>

      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.greeting}>
            <h1 className={styles.title}>Welcome back!</h1>
            <span className={styles.date}>{todayStr}</span>
          </div>
          <div className={styles.actions}>
            <button className={styles.newHabitBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
              New Habit
            </button>
            <div className={styles.avatar}>V</div>
          </div>
        </header>

        <main className={styles.dashboardGrid}>
          <div className={`${styles.card} ${styles.delay1}`}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Today&apos;s Focus</h2>
            </div>
            
            <div className={styles.habitList}>
              {habits.map((habit) => (
                <div key={habit.id} className={styles.habitItem}>
                  <div className={styles.habitInfo}>
                    <div className={styles.habitIcon} style={{ color: habit.color }}>
                      {habit.icon}
                    </div>
                    <div className={styles.habitDetails}>
                      <span className={styles.habitName}>{habit.name}</span>
                      <div className={styles.habitMeta}>
                        {habit.description && <span>{habit.description}</span>}
                        <span className={styles.streakPill}>
                          🔥 {habit.streak}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    className={`${styles.checkBtn} ${habit.isCompletedToday ? styles.completed : ''}`}
                    onClick={() => toggleHabit(habit.id)}
                    aria-label={`Mark ${habit.name} as complete`}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </button>
                </div>
              ))}
              
              {habits.length === 0 && (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                  No habits scheduled for today. Take a break!
                </p>
              )}
            </div>
          </div>

          <div className={`${styles.card} ${styles.delay2}`}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Overview</h2>
            </div>
            
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Completed</span>
                <span className={styles.statValue}>{completedCount}</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Remaining</span>
                <span className={styles.statValue}>{totalCount - completedCount}</span>
              </div>
            </div>

            <div className={styles.progressContainer}>
              <div className={styles.progressRing} style={{ '--progress': `${progressPercent}%` } as React.CSSProperties}>
                <div className={styles.progressInner}>
                  <span className={styles.progressText}>{progressPercent}%</span>
                  <span className={styles.progressSub}>Done today</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
