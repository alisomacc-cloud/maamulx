import React from 'react';

export const TableContainer: React.FC<{ children: React.ReactNode; darkMode: boolean }> = ({ children, darkMode }) => (
  <div className={`overflow-x-auto rounded-2xl border ${darkMode ? 'border-slate-800 bg-[#111827]/60' : 'border-slate-200 bg-white'}`}>
    <table className="w-full text-left border-collapse text-xs md:text-sm">
      {children}
    </table>
  </div>
);
