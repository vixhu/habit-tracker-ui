'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './dashboard.module.css';
import HabitCard, { HabitData } from '@/components/HabitCard';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'anytime';

export default function DashboardPage() {
  const [habits, setHabits] = useState<HabitData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedSection, setExpandedSection] = useState<TimeSlot>('anytime');

  useEffect(() => {
    // Auto expand based on current time
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setExpandedSection('morning');
    else if (hour >= 12 && hour < 17) setExpandedSection('afternoon');
    else if (hour >= 17 && hour < 22) setExpandedSection('evening');
    else setExpandedSection('anytime');
    
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      // Mocked user_id for demo (since auth is assumed)
      const res = await fetch(`${API_URL}/habits/?user_id=1`); 
      if (res.ok) {
        const data = await res.json();
        
        // Transform backend response into HabitData
        const formatted: HabitData[] = data.map((h: any) => ({
          ...h,
          time_slot: h.time_slot || 'anytime',
          isCompletedToday: false, // We would fetch this separately or embed it
          statusToday: 'none',
          weeklyGrid: Array(7).fill(null).map((_, i) => ({ 
            date: new Date(Date.now() - i * 86400000).toISOString().split('T')[0], 
            status: 'none' 
          })).reverse()
        }));
        setHabits(formatted);
      }
    } catch (err) {
      console.error('Failed to fetch habits', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (id: number, status: 'done' | 'skip' | 'miss', quantity?: number) => {
    // Optimistic UI Update
    setHabits(current => 
      current.map(h => {
        if (h.id === id) {
          return {
            ...h,
            statusToday: status,
            streak: status === 'done' ? h.streak + 1 : h.streak,
            isCompletedToday: status === 'done'
          };
        }
        return h;
      })
    );

    // Call API to log
    try {
      await fetch(`${API_URL}/habits/${id}/completions?user_id=1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          habit_id: id,
          completion_date: new Date().toISOString().split('T')[0],
          status: status,
          quantity_logged: quantity
        })
      });
    } catch (e) {
      console.error(e);
      // Rollback would go here
    }
  };

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  }).format(new Date());

  const getHabitsBySlot = (slot: TimeSlot) => habits.filter(h => h.time_slot === slot);

  const sections: { id: TimeSlot, title: string, icon: string }[] = [
    { id: 'morning', title: 'Morning', icon: '🌅' },
    { id: 'afternoon', title: 'Afternoon', icon: '☀️' },
    { id: 'evening', title: 'Evening', icon: '🌙' },
    { id: 'anytime', title: 'Anytime', icon: '✨' }
  ];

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
            <h1 className={styles.title}>Your Routine</h1>
            <span className={styles.date}>{todayStr}</span>
          </div>
          <div className={styles.actions}>
            <button className={styles.newHabitBtn}>
              + New Habit
            </button>
            <div className={styles.avatar}>V</div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Mood Logger Widget (Minimal) */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/60 backdrop-blur border border-white/50 p-4 rounded-2xl shadow-sm flex items-center justify-between"
            >
              <div>
                <h3 className="font-semibold text-gray-800">How are you feeling today?</h3>
                <p className="text-sm text-gray-500">Log your mood and energy</p>
              </div>
              <div className="flex gap-2 text-2xl">
                {['😩', '😕', '😐', '🙂', '😄'].map((emoji, i) => (
                  <button key={i} className="hover:scale-125 transition-transform">{emoji}</button>
                ))}
              </div>
            </motion.div>

            {isLoading ? (
              <div className="text-center py-12 text-gray-500">Loading habits...</div>
            ) : (
              <div className="space-y-4">
                {sections.map(section => {
                  const sectionHabits = getHabitsBySlot(section.id);
                  if (sectionHabits.length === 0 && section.id !== 'anytime') return null;
                  
                  const isExpanded = expandedSection === section.id;
                  
                  return (
                    <div key={section.id} className="bg-white/40 backdrop-blur-sm rounded-3xl p-2 border border-white/30 shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
                      <button 
                        onClick={() => setExpandedSection(isExpanded ? 'anytime' : section.id)}
                        className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none rounded-2xl hover:bg-white/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{section.icon}</span>
                          <h2 className="text-xl font-bold text-gray-800">{section.title}</h2>
                          <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-full">
                            {sectionHabits.length}
                          </span>
                        </div>
                        <motion.span 
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          className="text-gray-400"
                        >
                          ▼
                        </motion.span>
                      </button>
                      
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 flex flex-col gap-4">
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
                                <p className="text-center text-gray-500 py-4">No habits scheduled.</p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className={`${styles.card} sticky top-6`}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Overview</h2>
              </div>
              
              <div className={styles.progressContainer}>
                <div className={styles.progressRing} style={{ '--progress': '45%' } as React.CSSProperties}>
                  <div className={styles.progressInner}>
                    <span className={styles.progressText}>45%</span>
                    <span className={styles.progressSub}>Done today</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4">
                <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                  ▶ Start Morning Routine
                </button>
                <button className="w-full bg-white text-gray-700 font-bold py-3 rounded-2xl shadow border border-gray-100 hover:bg-gray-50 transition-colors">
                  View Analytics
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
