'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HabitData } from './HabitCard';

interface RoutineFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
  routineName: string;
  habits: HabitData[];
  onCompleteHabit: (id: number, status: 'done' | 'skip', quantity?: number) => Promise<void>;
}

export default function RoutineFocusModal({ isOpen, onClose, routineName, habits, onCompleteHabit }: RoutineFocusModalProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [quantity, setQuantity] = useState<number | ''>('');

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
      setIsFinished(false);
      setQuantity('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNext = async (status: 'done' | 'skip') => {
    const currentHabit = habits[currentIndex];
    
    // Optimistically go to next
    if (currentIndex < habits.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setQuantity('');
    } else {
      setIsFinished(true);
    }

    // Call API in background
    if (currentHabit.quantity_target && status === 'done') {
      await onCompleteHabit(currentHabit.id, status, Number(quantity));
    } else {
      await onCompleteHabit(currentHabit.id, status);
    }
  };

  const currentHabit = habits[currentIndex];
  const progress = ((currentIndex) / habits.length) * 100;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex flex-col bg-gray-900/95 backdrop-blur-xl text-white overflow-hidden"
      >
        {/* Header */}
        <header className="p-6 flex justify-between items-center">
          <button onClick={onClose} className="text-white/60 hover:text-white transition-colors">
            Close ✕
          </button>
          <div className="text-center">
            <h2 className="font-semibold text-lg">{routineName}</h2>
            <p className="text-white/50 text-sm">Step {isFinished ? habits.length : currentIndex + 1} of {habits.length}</p>
          </div>
          <div className="w-16" /> {/* Spacer for centering */}
        </header>

        {/* Progress Bar */}
        <div className="h-1 bg-white/10 w-full">
          <motion.div 
            className="h-full bg-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${isFinished ? 100 : progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center p-6 relative">
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 50, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -50, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="max-w-md w-full flex flex-col items-center text-center gap-6"
              >
                <div 
                  className="w-32 h-32 rounded-3xl flex items-center justify-center text-6xl shadow-2xl"
                  style={{ backgroundColor: `${currentHabit.color || '#3b82f6'}20` }}
                >
                  {currentHabit.icon || '✨'}
                </div>
                
                <div>
                  <h1 className="text-4xl font-bold mb-3">{currentHabit.name}</h1>
                  {currentHabit.description && (
                    <p className="text-xl text-white/60">{currentHabit.description}</p>
                  )}
                </div>

                {currentHabit.quantity_target ? (
                  <div className="w-full mt-8">
                    <input 
                      type="number" 
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder={`Target: ${currentHabit.quantity_target} ${currentHabit.quantity_unit || ''}`}
                      className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-4 text-center text-2xl outline-none focus:border-blue-500 transition-all placeholder:text-white/30"
                    />
                    <div className="flex gap-4 mt-6">
                      <button 
                        onClick={() => handleNext('skip')}
                        className="flex-1 py-4 rounded-2xl font-semibold bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        Skip
                      </button>
                      <button 
                        onClick={() => handleNext('done')}
                        disabled={quantity === ''}
                        className="flex-[2] py-4 rounded-2xl font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                      >
                        Log & Continue
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4 w-full mt-8">
                    <button 
                      onClick={() => handleNext('skip')}
                      className="flex-1 py-5 rounded-2xl font-semibold text-lg bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      Skip
                    </button>
                    <button 
                      onClick={() => handleNext('done')}
                      className="flex-[2] py-5 rounded-2xl font-semibold text-lg bg-green-500 hover:bg-green-400 text-white transition-colors shadow-[0_0_40px_rgba(34,197,94,0.3)] hover:shadow-[0_0_60px_rgba(34,197,94,0.5)]"
                    >
                      Done!
                    </button>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-center flex flex-col items-center gap-6"
              >
                <div className="text-8xl mb-4">🎉</div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 text-transparent bg-clip-text">
                  Routine Complete!
                </h1>
                <p className="text-xl text-white/60">You crushed it today.</p>
                <button 
                  onClick={onClose}
                  className="mt-8 px-8 py-4 rounded-2xl bg-white text-gray-900 font-bold hover:scale-105 transition-transform"
                >
                  Return to Dashboard
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </motion.div>
    </AnimatePresence>
  );
}
