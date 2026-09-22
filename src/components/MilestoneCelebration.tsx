'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MilestoneCelebration.module.css';

interface MilestoneEvent {
  id: string;
  title: string;
  message: string;
  icon?: string;
}

export function triggerMilestone(event: Omit<MilestoneEvent, 'id'>) {
  const customEvent = new CustomEvent('habit-milestone', {
    detail: { ...event, id: Math.random().toString(36).substring(7) },
  });
  window.dispatchEvent(customEvent);
}

const CONFETTI = ['#5645d4', '#ff64c8', '#dd5b00', '#1aae39', '#f5d75e', '#2a9d99'];

type ConfettiPiece = {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  color: string;
};

function makeConfetti(): ConfettiPiece[] {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1000;
  const height = typeof window !== 'undefined' ? window.innerHeight : 800;
  return Array.from({ length: 50 }).map((_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * width,
    y: (Math.random() - 0.5) * height,
    rotation: Math.random() * 360,
    scale: Math.random() * 1.5 + 0.5,
    color: CONFETTI[i % CONFETTI.length],
  }));
}

export default function MilestoneCelebration() {
  const [activeMilestone, setActiveMilestone] = useState<MilestoneEvent | null>(null);
  const [confettiPieces, setConfettiPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const handleMilestone = (e: Event) => {
      const customEvent = e as CustomEvent<MilestoneEvent>;
      setConfettiPieces(makeConfetti());
      setActiveMilestone(customEvent.detail);
      setTimeout(() => {
        setActiveMilestone(null);
      }, 5000);
    };

    window.addEventListener('habit-milestone', handleMilestone);
    return () => window.removeEventListener('habit-milestone', handleMilestone);
  }, []);

  return (
    <AnimatePresence>
      {activeMilestone && (
        <div className={styles.root}>
          {confettiPieces.map((piece) => (
            <motion.div
              key={piece.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{
                x: piece.x,
                y: piece.y,
                scale: piece.scale,
                rotate: piece.rotation,
                opacity: 0,
              }}
              transition={{ duration: 2, ease: 'easeOut' }}
              className={styles.confetti}
              style={{ backgroundColor: piece.color }}
            />
          ))}

          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className={styles.card}
          >
            <div className={styles.icon}>{activeMilestone.icon || '🏆'}</div>
            <h2 className={styles.title}>{activeMilestone.title}</h2>
            <p className={styles.message}>{activeMilestone.message}</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
