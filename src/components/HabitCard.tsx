'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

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

export default function HabitCard({ habit, onToggleStatus, index }: HabitCardProps) {
  const [quantity, setQuantity] = useState<number | ''>('');
  
  const handleQuantitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity !== '') {
      onToggleStatus(habit.id, 'done', Number(quantity));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return '#22c55e'; // Green
      case 'skip': return '#94a3b8'; // Gray
      case 'miss': return '#ef4444'; // Red
      default: return 'transparent';
    }
  };

  const cardVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        type: 'spring',
        stiffness: 260,
        damping: 20
      }
    })
  };

  return (
    <motion.div 
      className="bg-white/80 backdrop-blur-md rounded-2xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/40 flex flex-col gap-4 relative overflow-hidden"
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex justify-between items-start">
        <div className="flex gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-inner"
            style={{ backgroundColor: `${habit.color || '#3b82f6'}20`, color: habit.color || '#3b82f6' }}
          >
            {habit.icon || '✨'}
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-lg">{habit.name}</h3>
            {habit.description && (
              <p className="text-gray-500 text-sm mt-0.5">{habit.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-sm font-medium">
              <span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                🔥 {habit.streak}
              </span>
              {habit.motivationalContext && (
                <span className="text-gray-400 text-xs truncate max-w-[200px]">
                  {habit.motivationalContext}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {habit.quantity_target ? (
        <form onSubmit={handleQuantitySubmit} className="flex gap-2 items-center mt-2">
          <input 
            type="number" 
            step="any"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder={`Target: ${habit.quantity_target} ${habit.quantity_unit || ''}`}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
          <button 
            type="submit"
            disabled={quantity === ''}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-xl text-sm transition-colors"
          >
            Log
          </button>
        </form>
      ) : (
        <div className="flex gap-2 mt-2">
          <button 
            onClick={() => onToggleStatus(habit.id, 'done')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium flex justify-center items-center gap-2 transition-all duration-300 ${
              habit.statusToday === 'done' 
                ? 'bg-green-500 text-white shadow-lg shadow-green-500/30 scale-[1.02]' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {habit.statusToday === 'done' ? (
              <><motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>✅</motion.div> Done</>
            ) : 'Done'}
          </button>
          
          <button 
            onClick={() => onToggleStatus(habit.id, 'skip')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
              habit.statusToday === 'skip'
                ? 'bg-gray-700 text-white shadow-lg shadow-gray-700/30'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Skip
          </button>
        </div>
      )}

      {/* Weekly Grid */}
      <div className="flex justify-between items-center mt-3 pt-4 border-t border-gray-100">
        <span className="text-xs text-gray-400 font-medium tracking-wide uppercase">This Week</span>
        <div className="flex gap-1.5">
          {habit.weeklyGrid.map((day, i) => (
            <div 
              key={i} 
              title={day.date}
              className={`w-4 h-4 rounded-full border-2 transition-colors`}
              style={{
                borderColor: day.status === 'none' ? '#e2e8f0' : getStatusColor(day.status),
                backgroundColor: day.status === 'none' ? 'transparent' : getStatusColor(day.status)
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
