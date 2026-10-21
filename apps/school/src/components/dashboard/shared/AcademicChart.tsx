import React, { useId, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { GraduationCap, Loader2 } from "lucide-react";

interface AcademicChartData {
  month: string;
  average: number;
}

interface AcademicChartProps {
  data: AcademicChartData[];
  loading?: boolean;
  darkMode?: boolean;
  title: string;
  subtitle: string;
  noDataText?: string;
}

export default function AcademicChart({
  data,
  loading = false,
  darkMode = true,
  title,
  subtitle,
  noDataText = "There is no academic performance data",
}: AcademicChartProps) {
  /*
   * ------------------------------------------------------------
   * NORMALIZE DATA
   * ------------------------------------------------------------
   * Make sure the chart never receives invalid average values.
   */
  const chartData = useMemo<AcademicChartData[]>(() => {
    if (!Array.isArray(data)) return [];

    return data
      .map((item) => {
        const average = Number(item?.average);

        return {
          month: String(item?.month ?? ""),
          average: Number.isFinite(average)
            ? Math.max(0, Math.min(100, average))
            : 0,
        };
      })
      .filter((item) => item.month);
  }, [data]);

  /*
   * ------------------------------------------------------------
   * HAS DATA
   * ------------------------------------------------------------
   * 0% is still valid academic data.
   * Therefore we check for valid records instead of average > 0.
   */
  const hasData = chartData.length > 0;

  /*
   * ------------------------------------------------------------
   * UNIQUE GRADIENT ID
   * ------------------------------------------------------------
   * Prevents gradient conflicts if multiple AcademicChart
   * components exist on the same page.
   */
  const gradientId = useId().replace(/:/g, "");

  return (
    <div
      className={`p-6 rounded-3xl border shadow-sm ${
        darkMode
          ? "bg-[#0B1120] border-blue-500/15"
          : "bg-white border-slate-200"
      }`}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2
            className={`text-base font-bold ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            {title}
          </h2>

          <p className="text-xs text-slate-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        <span
          className="
            text-xs
            px-3
            py-1
            rounded-xl
            bg-blue-500/10
            text-blue-500
            font-bold
            border
            border-blue-500/20
          "
        >
          Average Score
        </span>
      </div>

      {/* ======================================================
          CHART AREA
      ====================================================== */}

      <div className="h-56 w-full">
        {/* ----------------------------------------------------
            LOADING
        ---------------------------------------------------- */}

        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-blue-500" />

            <span className="text-xs text-slate-400">
              Fetching academic records...
            </span>
          </div>
        ) : !hasData ? (
          /* --------------------------------------------------
             EMPTY STATE
          -------------------------------------------------- */

          <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
            <GraduationCap
              size={32}
              className="text-slate-600"
            />

            <p className="text-sm font-bold text-slate-400">
              {noDataText}
            </p>

            <p className="text-[11px] text-slate-500 max-w-xs">
              Academic performance will appear here once exam
              results are available.
            </p>
          </div>
        ) : (
          /* --------------------------------------------------
             ACTUAL CHART
          -------------------------------------------------- */

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 0,
              }}
            >
              {/* ==================================================
                  GRADIENT
              ================================================== */}

              <defs>
                <linearGradient
                  id={gradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#3B82F6"
                    stopOpacity={0.4}
                  />

                  <stop
                    offset="95%"
                    stopColor="#3B82F6"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              {/* ==================================================
                  X AXIS
              ================================================== */}

              <XAxis
                dataKey="month"
                stroke={
                  darkMode
                    ? "#64748b"
                    : "#94a3b8"
                }
                fontSize={12}
                tickLine={false}
                axisLine={false}
                minTickGap={18}
              />

              {/* ==================================================
                  Y AXIS
              ================================================== */}

              <YAxis
                stroke={
                  darkMode
                    ? "#64748b"
                    : "#94a3b8"
                }
                fontSize={12}
                domain={[0, 100]}
                tickFormatter={(value) =>
                  `${value}%`
                }
                tickLine={false}
                axisLine={false}
                width={42}
              />

              {/* ==================================================
                  TOOLTIP
              ================================================== */}

              <Tooltip
                formatter={(value) => {
                  const numericValue = Number(value);

                  return [
                    `${numericValue.toFixed(1)}%`,
                    "Average Score",
                  ];
                }}
                labelFormatter={(label) =>
                  String(label)
                }
                contentStyle={{
                  backgroundColor: darkMode
                    ? "#030712"
                    : "#ffffff",

                  borderColor: darkMode
                    ? "#1e293b"
                    : "#e2e8f0",

                  borderRadius: "12px",

                  color: darkMode
                    ? "#f8fafc"
                    : "#0f172a",

                  boxShadow:
                    "0 10px 30px rgba(0,0,0,0.15)",
                }}
                cursor={{
                  stroke: "#3B82F6",
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
              />

              {/* ==================================================
                  ACADEMIC PERFORMANCE
              ================================================== */}

              <Area
                type="monotone"
                dataKey="average"
                stroke="#3B82F6"
                strokeWidth={3}
                fill={`url(#${gradientId})`}
                connectNulls
                activeDot={{
                  r: 5,
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}