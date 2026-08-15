'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function HabitDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [habit, setHabit] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }
    fetch(`${API_URL}/habits/${id}?user_id=1`)
      .then(res => res.json())
      .then(data => {
        setHabit(data);
        setIsLoading(false);
      })
      .catch(e => {
        console.error(e);
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) return <div className="min-h-screen bg-slate-50 flex justify-center items-center">Loading...</div>;
  if (!habit) return <div className="min-h-screen bg-slate-50 flex justify-center items-center">Habit not found</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex justify-between items-center mb-8">
          <a href="/dashboard" className="text-slate-500 hover:text-slate-900 transition-colors">← Dashboard</a>
          <button className="bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-medium hover:bg-slate-300">Edit Settings</button>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex gap-6 items-center"
        >
          <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl bg-blue-50 text-blue-500">
            {habit.icon || '✨'}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{habit.name}</h1>
            <p className="text-slate-500 mt-1">{habit.description || 'No description provided.'}</p>
            <div className="flex gap-2 mt-4">
              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-medium capitalize">
                {habit.frequency_type}
              </span>
              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-sm font-medium capitalize">
                {habit.time_slot}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
          >
            <h2 className="font-bold text-slate-800 mb-4">Quantity Target</h2>
            {habit.quantity_target ? (
              <div className="text-4xl font-bold text-blue-600">
                {habit.quantity_target} <span className="text-xl text-slate-400">{habit.quantity_unit}</span>
              </div>
            ) : (
              <p className="text-slate-400">Not a quantity habit.</p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
          >
            <h2 className="font-bold text-slate-800 mb-4">Journal Prompt</h2>
            <p className="text-slate-600 italic border-l-4 border-blue-200 pl-4 py-1">
              "{habit.journal_prompt || 'How did this habit go today?'}"
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-slate-800">Recent Journal Logs</h2>
            <button className="text-blue-600 text-sm font-medium">View All</button>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-xs text-slate-400 font-bold uppercase mb-2">Today</div>
              <p className="text-slate-700">Felt really good about completing this. Was hard to get started but pushed through.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 opacity-70">
              <div className="text-xs text-slate-400 font-bold uppercase mb-2">Yesterday</div>
              <p className="text-slate-700">Skipped today because I was traveling.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function HabitDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex justify-center items-center">Loading...</div>}>
      <HabitDetailContent />
    </Suspense>
  );
}
