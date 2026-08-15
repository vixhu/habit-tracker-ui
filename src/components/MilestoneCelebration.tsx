'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MilestoneEvent {
  id: string;
  title: string;
  message: string;
  icon?: string;
}

// In a real app, you'd trigger this via a global state manager or custom event
export function triggerMilestone(event: Omit<MilestoneEvent, 'id'>) {
  const customEvent = new CustomEvent('habit-milestone', { 
    detail: { ...event, id: Math.random().toString(36).substring(7) } 
  });
  window.dispatchEvent(customEvent);
}

export default function MilestoneCelebration() {
  const [activeMilestone, setActiveMilestone] = useState<MilestoneEvent | null>(null);

  useEffect(() => {
    const handleMilestone = (e: Event) => {
      const customEvent = e as CustomEvent<MilestoneEvent>;
      setActiveMilestone(customEvent.detail);
      
      // Auto dismiss after 5 seconds
      setTimeout(() => {
        setActiveMilestone(null);
      }, 5000);
    };

    window.addEventListener('habit-milestone', handleMilestone);
    return () => window.removeEventListener('habit-milestone', handleMilestone);
  }, []);

  // Simple Confetti using Framer Motion
  const confettiPieces = Array.from({ length: 50 }).map((_, i) => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const height = typeof window !== 'undefined' ? window.innerHeight : 800;
    return {
      id: i,
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      rotation: Math.random() * 360,
      scale: Math.random() * 1.5 + 0.5,
      color: ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'][Math.floor(Math.random() * 5)]
    };
  });

  return (
    <AnimatePresence>
      {activeMilestone && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none overflow-hidden">
          {/* Confetti Explosion */}
          {confettiPieces.map(piece => (
            <motion.div
              key={piece.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
              animate={{ 
                x: piece.x, 
                y: piece.y, 
                scale: piece.scale, 
                rotate: piece.rotation,
                opacity: 0 
              }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute w-3 h-3 rounded-sm"
              style={{ backgroundColor: piece.color }}
            />
          ))}

          {/* Modal / Banner */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -50 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="bg-white rounded-3xl p-8 shadow-[0_20px_60px_rgba(0,0,0,0.15)] flex flex-col items-center text-center max-w-sm mx-4 border border-blue-100"
          >
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
              transition={{ delay: 0.2, type: "spring" }}
              className="text-6xl mb-4"
            >
              {activeMilestone.icon || '🏆'}
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{activeMilestone.title}</h2>
            <p className="text-gray-500 font-medium">{activeMilestone.message}</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
