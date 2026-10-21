import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Loader2 } from "lucide-react";

interface AttendanceChartProps {
  rate: number;
  loading?: boolean;
  darkMode?: boolean;
  presentLabel?: string;
  absentLabel?: string;
}

export default function AttendanceChart({
  rate,
  loading = false,
  darkMode = true,
  presentLabel = "Present",
  absentLabel = "Absent",
}: AttendanceChartProps) {
  const safeRate = Math.max(0, Math.min(100, rate));

  const data = [
    {
      name: presentLabel,
      value: safeRate,
      color: "#3B82F6",
    },
    {
      name: absentLabel,
      value: 100 - safeRate,
      color: darkMode ? "#1E293B" : "#E2E8F0",
    },
  ];

  if (loading) {
    return (
      <div className="h-44 flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="relative h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={54}
            outerRadius={70}
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`attendance-${index}`}
                fill={entry.color}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-black text-blue-500">
          {safeRate}%
        </span>

        <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
          Attendance
        </span>
      </div>
    </div>
  );
}