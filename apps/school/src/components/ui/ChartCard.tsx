import React from 'react';
import { GlassCard } from './GlassCard';

export const ChartCard: React.FC<{ title: string; darkMode: boolean; children?: React.ReactNode }> = ({ title, darkMode, children }) => (
  <GlassCard darkMode={darkMode}>
    <div className="flex justify-between items-center mb-4">
      <h3 className="font-bold text-sm tracking-wide">{title}</h3>
    </div>
    <div className="h-64 flex items-center justify-center border border-dashed rounded-xl border-sky-500/20 text-xs text-sky-400/70">
      {children || "Chart Analytics Integration Area"}
    </div>
  </GlassCard>
);
