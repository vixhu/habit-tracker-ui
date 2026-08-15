'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // For demo purposes, we fetch stats for habit ID 1
    fetch(`${API_URL}/analytics/habits/1?user_id=1`)
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setIsLoading(false);
      })
      .catch(e => {
        console.error(e);
        setIsLoading(false);
      });
  }, []);

  const getHeatmapColor = (status: string, quantity: number | null) => {
    switch (status) {
      case 'done': return '#22c55e';
      case 'skip': return '#94a3b8';
      case 'miss': return '#ef4444';
      default: return '#f1f5f9';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
            <p className="text-slate-500 mt-1">Deep dive into your progress.</p>
          </div>
          <a href="/dashboard" className="text-blue-600 font-medium hover:underline">← Back to Dashboard</a>
        </header>

        {isLoading ? (
          <div className="text-center py-20 text-slate-400">Loading your data...</div>
        ) : (
          <div className="space-y-6">
            
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
              >
                <div className="text-slate-500 text-sm font-medium mb-2">Current Streak</div>
                <div className="text-4xl font-bold text-orange-500 flex items-center gap-2">
                  🔥 {stats?.current_streak || 0}
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
              >
                <div className="text-slate-500 text-sm font-medium mb-2">Longest Streak</div>
                <div className="text-4xl font-bold text-blue-500 flex items-center gap-2">
                  🏆 {stats?.longest_streak || 0}
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
              >
                <div className="text-slate-500 text-sm font-medium mb-2">30-Day Completion</div>
                <div className="text-4xl font-bold text-emerald-500">
                  {stats?.completion_rate_30d || 0}%
                </div>
              </motion.div>
            </div>

            {/* Heatmap */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 overflow-x-auto"
            >
              <h2 className="text-xl font-bold text-slate-900 mb-6">90-Day History</h2>
              <div className="flex flex-wrap gap-2 max-w-full">
                {stats?.heatmap?.map((day: any, i: number) => (
                  <div 
                    key={i} 
                    title={`${day.date}: ${day.status}`}
                    className="w-4 h-4 rounded-sm transition-all hover:scale-125 hover:z-10 cursor-help"
                    style={{ backgroundColor: getHeatmapColor(day.status, day.quantity) }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-4 mt-6 text-xs text-slate-500 font-medium">
                <span>Less</span>
                <div className="w-3 h-3 rounded-sm bg-slate-100" />
                <div className="w-3 h-3 rounded-sm bg-green-500" />
                <span>More</span>
              </div>
            </motion.div>

            {/* Mood Correlation Stub */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 p-8 rounded-3xl shadow-sm text-white"
            >
              <h2 className="text-xl font-bold mb-2">Mood & Energy Correlation</h2>
              <p className="text-white/80">On days you complete all habits, your average mood is 4.2 vs 2.8 on days you miss.</p>
            </motion.div>

          </div>
        )}
      </div>
    </div>
  );
}
