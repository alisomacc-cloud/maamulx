import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { GlassCard } from './GlassCard';

interface ChartComponentProps {
  title: string;
  data: Array<{ name: string; value: number }>;
  darkMode: boolean;
}

export const GlowingChart: React.FC<ChartComponentProps> = ({ title, data, darkMode }) => {
  return (
    <GlassCard darkMode={darkMode} className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className={`font-bold text-sm tracking-wide ${darkMode ? 'text-sky-400' : 'text-sky-600'}`}>
          {title}
        </h3>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="blueGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={darkMode ? '#38BDF8' : '#0284C7'} stopOpacity={0.4} />
                <stop offset="95%" stopColor={darkMode ? '#38BDF8' : '#0284C7'} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? 'rgba(56, 189, 248, 0.1)' : '#E2E8F0'} />
            <XAxis 
              dataKey="name" 
              stroke={darkMode ? '#94A3B8' : '#64748B'} 
              fontSize={12} 
              tickLine={false} 
            />
            <YAxis 
              stroke={darkMode ? '#94A3B8' : '#64748B'} 
              fontSize={12} 
              tickLine={false} 
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: darkMode ? '#111827' : '#FFFFFF',
                borderColor: darkMode ? 'rgba(56, 189, 248, 0.3)' : '#CBD5E1',
                borderRadius: '12px',
                color: darkMode ? '#F8FAFC' : '#0F172A',
                boxShadow: darkMode ? '0 0 20px rgba(56, 189, 248, 0.2)' : '0 10px 15px -3px rgba(0,0,0,0.1)'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={darkMode ? '#38BDF8' : '#0284C7'} 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#blueGlow)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
};