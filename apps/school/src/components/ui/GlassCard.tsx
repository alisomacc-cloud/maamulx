import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  darkMode: boolean;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, darkMode, className = '' }) => {
  return (
    <div
      className={`relative rounded-2xl p-6 backdrop-blur-md transition-all duration-300 ${
        darkMode
          ? 'bg-[#111827]/90 border border-[rgba(56,189,248,0.2)] shadow-[0_0_25px_-5px_rgba(56,189,248,0.15)] text-[#F8FAFC]'
          : 'bg-white/95 border border-slate-200 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.08)] text-[#0F172A]'
      } ${className}`}
    >
      {children}
    </div>
  );
};
