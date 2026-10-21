import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger';
  darkMode: boolean;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', darkMode, className = '', ...props }) => {
  const baseStyles = "px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2";
  
  const variants = {
    primary: darkMode 
      ? "bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.5)]" 
      : "bg-sky-600 hover:bg-sky-500 text-white shadow-lg shadow-sky-600/20",
    outline: darkMode
      ? "border border-sky-500/30 text-sky-400 hover:bg-sky-500/10"
      : "border border-sky-600/30 text-sky-600 hover:bg-sky-50",
    danger: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20"
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};
