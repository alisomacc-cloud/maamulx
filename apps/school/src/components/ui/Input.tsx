import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  darkMode: boolean;
}

export const Input: React.FC<InputProps> = ({ darkMode, className = '', ...props }) => {
  return (
    <input
      className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all duration-300 ${
        darkMode
          ? 'bg-slate-900/80 border-slate-700 text-white focus:border-sky-400 focus:shadow-[0_0_15px_rgba(56,189,248,0.3)]'
          : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-sky-600 focus:shadow-[0_0_10px_rgba(2,132,199,0.15)]'
      } ${className}`}
      {...props}
    />
  );
};
