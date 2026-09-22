'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import styles from './HabitCard.module.css';

export interface HabitData {
  id: number;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  streak: number;
  longest_streak: number;
  time_slot: 'morning' | 'afternoon' | 'evening' | 'anytime';
  quantity_target?: number;
  quantity_unit?: string;
  frequency_type: string;
  isCompletedToday: boolean;
  statusToday: 'none' | 'done' | 'skip' | 'miss';
  weeklyGrid: { date: string; status: 'none' | 'done' | 'skip' | 'miss' }[];
  motivationalContext?: string;
}

interface HabitCardProps {
  habit: HabitData;
  onToggleStatus: (id: number, status: 'done' | 'skip' | 'miss', quantity?: number) => void;
  index: number;
}

function statusFill(status: string) {
  switch (status) {
    case 'done':
      return 'var(--success)';
    case 'skip':
      return 'var(--stone)';
    case 'miss':
      return 'var(--danger)';
    default:
      return 'transparent';
  }
}

export default function HabitCard({ habit, onToggleStatus, index }: HabitCardProps) {
  const [quantity, setQuantity] = useState<number | ''>('');

  const handleQuantitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity !== '') {
      onToggleStatus(habit.id, 'done', Number(quantity));
    }
  };

  const accent = habit.color || 'var(--primary)';

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.18 }}
    >
      <div className={styles.top}>
        <div className={styles.identity}>
          <div
            className={styles.icon}
            style={{ backgroundColor: 'var(--card-tint-lavender)', color: accent }}
          >
            {habit.icon || '✨'}
          </div>
          <div className={styles.copy}>
            <h3 className={styles.name}>{habit.name}</h3>
            {habit.description && <p className={styles.description}>{habit.description}</p>}
            <div className={styles.meta}>
              <span className="tag tag-orange">🔥 {habit.streak}</span>
              {habit.motivationalContext && (
                <span className={styles.context}>{habit.motivationalContext}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {habit.quantity_target ? (
        <form onSubmit={handleQuantitySubmit} className={styles.quantityForm}>
          <input
            type="number"
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder={`Target: ${habit.quantity_target} ${habit.quantity_unit || ''}`}
            className="input"
          />
          <button type="submit" disabled={quantity === ''} className="btn btn-primary">
            Log
          </button>
        </form>
      ) : (
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => onToggleStatus(habit.id, 'done')}
            className={habit.statusToday === 'done' ? 'btn btn-primary' : 'btn btn-secondary'}
          >
            Done
          </button>
          <button
            type="button"
            onClick={() => onToggleStatus(habit.id, 'skip')}
            className={habit.statusToday === 'skip' ? 'btn btn-dark' : 'btn btn-secondary'}
          >
            Skip
          </button>
        </div>
      )}

      <div className={styles.week}>
        <span className={styles.weekLabel}>This Week</span>
        <div className={styles.weekDots}>
          {habit.weeklyGrid.map((day, i) => (
            <div
              key={i}
              title={day.date}
              className={styles.weekDot}
              style={{
                borderColor: day.status === 'none' ? 'var(--hairline)' : statusFill(day.status),
                backgroundColor: statusFill(day.status),
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
