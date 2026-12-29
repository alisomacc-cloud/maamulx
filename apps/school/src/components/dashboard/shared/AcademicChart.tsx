import React, { useMemo, useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  GraduationCap,
  Loader2,
  TrendingUp,
  TrendingDown,
  Search,
  Eye,
  EyeOff,
} from "lucide-react";

interface AcademicChartData {
  month: string;
  average?: number;
  [courseName: string]: string | number | null | undefined;
}

interface AcademicChartProps {
  data: AcademicChartData[] | Record<string, any>;
  courses?: string[];
  courseKeys?: string[];
  seriesKeys?: string[];
  loading?: boolean;
  darkMode?: boolean;
  title: string;
  subtitle: string;
  noDataText?: string;
}

type TopFilter = "top1" | "top3" | "top5" | "top10" | "all";

// 30 distinct colors for up to 30 courses
const COURSE_PALETTE = [
  "#22C55E", // 1. Green
  "#38BDF8", // 2. Sky Blue
  "#F59E0B", // 3. Amber
  "#A78BFA", // 4. Purple
  "#EC4899", // 5. Pink
  "#06B6D4", // 6. Cyan
  "#EF4444", // 7. Red
  "#84CC16", // 8. Lime
  "#FB923C", // 9. Orange
  "#6366F1", // 10. Indigo
  "#14B8A6", // 11. Teal
  "#F43F5E", // 12. Rose
  "#EAB308", // 13. Yellow
  "#10B981", // 14. Emerald
  "#C084FC", // 15. Violet
  "#0EA5E9", // 16. Light Blue
  "#D946EF", // 17. Fuchsia
  "#2DD4BF", // 18. Aqua
  "#FACC15", // 19. Gold
  "#818CF8", // 20. Periwinkle
  "#4ADE80", // 21. Mint Green
  "#FB7185", // 22. Coral
  "#34D399", // 23. Seafoam
  "#FBBF24", // 24. Warm Gold
  "#60A5FA", // 25. Cornflower
  "#E879F9", // 26. Orchid
  "#A3E635", // 27. Chartreuse
  "#38A169", // 28. Forest
  "#F97316", // 29. Tangerine
  "#94A3B8", // 30. Cool Slate
];

const TOP_OPTIONS: { id: TopFilter; label: string; limit?: number }[] = [
  { id: "top1", label: "Top 1", limit: 1 },
  { id: "top3", label: "Top 3", limit: 3 },
  { id: "top5", label: "Top 5", limit: 5 },
  { id: "top10", label: "Top 10", limit: 10 },
  { id: "all", label: "All" },
];

const toSafeId = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9_-]/g, "-");

export default function AcademicChart({
  data,
  courses,
  courseKeys,
  seriesKeys,
  loading = false,
  darkMode = true,
  title,
  subtitle,
  noDataText = "There is no academic performance data",
}: AcademicChartProps) {
  const [topFilter, setTopFilter] = useState<TopFilter>("top5");
  const [manualHidden, setManualHidden] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllChips, setShowAllChips] = useState(false);

  // 1. NORMALIZE RAW INPUT
  const rawRows = useMemo<AcademicChartData[]>(() => {
    if (Array.isArray(data)) return data;

    if (data && typeof data === "object") {
      return Object.entries(data).map(([month, val]) => {
        if (val && typeof val === "object") {
          return { month, ...(val as Record<string, any>) };
        }
        return {
          month,
          average: Number(val) || 0,
        };
      });
    }

    return [];
  }, [data]);

  // 2. DETECT COURSE KEYS (up to 30)
  const detectedCourses = useMemo<string[]>(() => {
    const provided =
      (Array.isArray(courses) && courses.length > 0 && courses) ||
      (Array.isArray(courseKeys) && courseKeys.length > 0 && courseKeys) ||
      (Array.isArray(seriesKeys) && seriesKeys.length > 0 && seriesKeys) ||
      [];

    let keys: string[] = [];

    if (provided.length > 0) {
      keys = Array.from(
        new Set(
          provided
            .map((course) => String(course || "").trim())
            .filter(
              (course) =>
                course &&
                course !== "month" &&
                course !== "average" &&
                !course.endsWith("_diff")
            )
        )
      );
    } else if (rawRows.length > 0) {
      const keysSet = new Set<string>();
      rawRows.forEach((row) => {
        if (!row || typeof row !== "object") return;
        Object.keys(row).forEach((key) => {
          if (
            key !== "month" &&
            key !== "average" &&
            !key.endsWith("_diff")
          ) {
            keysSet.add(key);
          }
        });
      });
      keys = Array.from(keysSet);
    }

    return keys.slice(0, 30);
  }, [rawRows, courses, courseKeys, seriesKeys]);

  const hasCourseSeries = detectedCourses.length > 0;

  // 3. NORMALIZE DATA AND CALCULATE TRENDS
  const chartData = useMemo<AcademicChartData[]>(() => {
    if (rawRows.length === 0) return [];

    const normalized = rawRows
      .map((item) => {
        const month = String(item?.month ?? "").trim();
        if (!month) return null;

        const normalizedRow: AcademicChartData = { month };

        if (hasCourseSeries) {
          detectedCourses.forEach((courseName) => {
            const rawValue = item?.[courseName];
            if (
              rawValue !== null &&
              rawValue !== undefined &&
              rawValue !== ""
            ) {
              const num = Number(rawValue);
              normalizedRow[courseName] = Number.isFinite(num)
                ? Math.max(0, Math.min(100, num))
                : null;
            } else {
              normalizedRow[courseName] = null;
            }
          });
        }

        const avgValue = Number(item?.average);
        normalizedRow.average =
          item?.average !== null &&
          item?.average !== undefined &&
          item?.average !== "" &&
          Number.isFinite(avgValue)
            ? Math.max(0, Math.min(100, avgValue))
            : 0;

        return normalizedRow;
      })
      .filter((row): row is AcademicChartData => row !== null);

    const keysToTrack = hasCourseSeries ? detectedCourses : ["average"];

    return normalized.map((row, index) => {
      const enrichedRow: AcademicChartData = { ...row };

      keysToTrack.forEach((key) => {
        const currentValue = row[key];
        if (typeof currentValue !== "number") {
          enrichedRow[`${key}_diff`] = null;
          return;
        }

        let previousValue: number | null = null;
        for (let i = index - 1; i >= 0; i--) {
          const candidate = normalized[i][key];
          if (typeof candidate === "number") {
            previousValue = candidate;
            break;
          }
        }

        enrichedRow[`${key}_diff`] =
          previousValue !== null
            ? Number((currentValue - previousValue).toFixed(1))
            : 0;
      });

      return enrichedRow;
    });
  }, [rawRows, detectedCourses, hasCourseSeries]);

  const hasData = chartData.length > 0;

  // 4. RANK COURSES BY AVERAGE SCORE FOR TOP 1 / 3 / 5 / 10 / ALL
  const rankedCourses = useMemo(() => {
    const scores = detectedCourses.map((course, idx) => {
      const nums = chartData
        .map((row) => row[course])
        .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

      const avg =
        nums.length > 0
          ? nums.reduce((sum, n) => sum + n, 0) / nums.length
          : -1;

      return {
        key: course,
        name: course,
        avg,
        color: COURSE_PALETTE[idx % COURSE_PALETTE.length],
        gradientId: `area-grad-${toSafeId(course)}-${idx}`,
      };
    });

    return scores.sort((a, b) => b.avg - a.avg);
  }, [detectedCourses, chartData]);

  // Courses selected by Top N filter
  const topSelectedSet = useMemo<Set<string>>(() => {
    if (!hasCourseSeries) return new Set(["average"]);
    if (topFilter === "all") return new Set(detectedCourses);

    const limit =
      TOP_OPTIONS.find((opt) => opt.id === topFilter)?.limit ?? 5;

    return new Set(rankedCourses.slice(0, limit).map((item) => item.key));
  }, [hasCourseSeries, topFilter, detectedCourses, rankedCourses]);

  // Visible series on chart (Top filter + manual hide overrides)
  const visibleSeries = useMemo(() => {
    if (!hasCourseSeries) {
      return [
        {
          key: "average",
          name: "Average Score",
          avg: 0,
          color: "#38BDF8",
          gradientId: "area-grad-average",
        },
      ];
    }

    return rankedCourses.filter(
      (series) => topSelectedSet.has(series.key) && !manualHidden[series.key]
    );
  }, [hasCourseSeries, rankedCourses, topSelectedSet, manualHidden]);

  const isDenseSeries = visibleSeries.length > 8;

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    console.debug("[AcademicChart]", {
      totalCourses: detectedCourses.length,
      topFilter,
      visibleCount: visibleSeries.length,
    });
  }, [detectedCourses.length, topFilter, visibleSeries.length]);

  const toggleCourseVisibility = (courseKey: string) => {
    // If user clicks a course outside current Top N, switch to All or unhide it
    if (!topSelectedSet.has(courseKey)) {
      setTopFilter("all");
      setManualHidden((prev) => ({ ...prev, [courseKey]: false }));
      return;
    }

    setManualHidden((prev) => ({
      ...prev,
      [courseKey]: !prev[courseKey],
    }));
  };

  const handleShowAllInFilter = () => {
    setManualHidden({});
  };

  const handleHideAllInFilter = () => {
    const next: Record<string, boolean> = {};
    detectedCourses.forEach((c) => {
      next[c] = true;
    });
    setManualHidden(next);
  };

  const filteredChips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? rankedCourses.filter((c) => c.name.toLowerCase().includes(q))
      : rankedCourses;

    if (showAllChips || q) return base;
    return base.slice(0, 12);
  }, [rankedCourses, searchQuery, showAllChips]);

  const renderTrendDot =
    (baseColor: string, seriesKey: string) =>
    (props: any) => {
      if (isDenseSeries) return null; // Avoid dot clutter when 10-30 lines are shown

      const { cx, cy, payload, value } = props;
      if (cx == null || cy == null || value === null || value === undefined) {
        return null;
      }

      const diff = payload?.[`${seriesKey}_diff`] ?? 0;
      const isUp = diff > 0;
      const isDown = diff < 0;

      return (
        <g key={`${seriesKey}-${payload?.month}`}>
          <circle
            cx={cx}
            cy={cy}
            r={7}
            fill={baseColor}
            opacity={0.14}
          />
          <circle
            cx={cx}
            cy={cy}
            r={4}
            fill={baseColor}
            stroke={darkMode ? "#0B1120" : "#FFFFFF"}
            strokeWidth={1.75}
          />
          {isUp && (
            <text
              x={cx}
              y={cy - 11}
              textAnchor="middle"
              fill="#22C55E"
              fontSize={9}
              fontWeight="bold"
            >
              ▲
            </text>
          )}
          {isDown && (
            <text
              x={cx}
              y={cy + 16}
              textAnchor="middle"
              fill="#EF4444"
              fontSize={9}
              fontWeight="bold"
            >
              ▼
            </text>
          )}
        </g>
      );
    };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || payload.length === 0) return null;

    const sortedPayload = [...payload].sort(
      (a, b) => (Number(b.value) || 0) - (Number(a.value) || 0)
    );

    const displayedRows = sortedPayload.slice(0, 12);
    const remainingCount = sortedPayload.length - displayedRows.length;

    return (
      <div
        className={`p-3 rounded-xl border shadow-xl text-xs min-w-[205px] max-w-[280px] backdrop-blur-md ${
          darkMode
            ? "bg-[#030712]/95 border-slate-800 text-slate-100"
            : "bg-white/95 border-slate-200 text-slate-900"
        }`}
      >
        <p className="font-bold text-sm mb-2 pb-1.5 border-b border-slate-700/40">
          {label}
        </p>

        <div className="space-y-1.5">
          {displayedRows.map((entry: any) => {
            const name = entry.name;
            const key = entry.dataKey;
            const value = entry.value;
            const diff = entry.payload?.[`${key}_diff`] ?? 0;

            if (value === null || value === undefined) return null;

            const color = entry.color || entry.stroke || "#38BDF8";

            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="font-medium truncate max-w-[115px]">
                    {name}
                  </span>
                </div>

                <div className="flex items-center gap-1 font-bold shrink-0">
                  <span>{Number(value).toFixed(1)}%</span>

                  {diff > 0 && (
                    <span className="flex items-center text-[10px] text-emerald-500 bg-emerald-500/10 px-1 py-0.5 rounded">
                      <TrendingUp size={9} className="mr-0.5" />+{diff}
                    </span>
                  )}

                  {diff < 0 && (
                    <span className="flex items-center text-[10px] text-rose-500 bg-rose-500/10 px-1 py-0.5 rounded">
                      <TrendingDown size={9} className="mr-0.5" />
                      {diff}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {remainingCount > 0 && (
            <p className="pt-1 text-[10px] text-slate-400">
              +{remainingCount} more courses in this month
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`p-3.5 sm:p-5 rounded-2xl border overflow-hidden ${
        darkMode
          ? "bg-[#0B1120] border-blue-500/15"
          : "bg-white border-slate-200/80"
      }`}
    >
      {/* HEADER + TOP SELECTOR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <h2
            className={`text-sm sm:text-base font-bold truncate ${
              darkMode ? "text-slate-100" : "text-slate-800"
            }`}
          >
            {title}
          </h2>
          <p className="text-xs text-slate-400 line-clamp-1">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* TOP 1 / TOP 3 / TOP 5 / TOP 10 / ALL */}
          {hasCourseSeries && (
            <div
              className={`inline-flex items-center p-1 rounded-xl border overflow-x-auto max-w-full ${
                darkMode
                  ? "bg-slate-900/90 border-slate-800"
                  : "bg-slate-100 border-slate-200"
              }`}
            >
              {TOP_OPTIONS.map((opt) => {
                const active = topFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTopFilter(opt.id);
                      setManualHidden({});
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : darkMode
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <span className="text-xs px-2.5 py-1 rounded-xl bg-blue-500/10 text-blue-500 font-bold border border-blue-500/20 whitespace-nowrap">
            {hasCourseSeries
              ? `${visibleSeries.length}/${detectedCourses.length} Courses`
              : "Average Score"}
          </span>
        </div>
      </div>

      {/* CHART */}
      <div className="h-72 sm:h-80 lg:h-96 w-full min-w-0">
        {loading ? (
          <div className="h-full flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-7 h-7 animate-spin text-blue-500" />
            <span className="text-xs text-slate-400">
              Fetching academic records...
            </span>
          </div>
        ) : !hasData ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 text-center">
            <GraduationCap size={32} className="text-slate-600" />
            <p className="text-sm font-bold text-slate-400">{noDataText}</p>
            <p className="text-[11px] text-slate-500 max-w-xs">
              Academic performance will appear here once exam results are
              available.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 18, right: 14, left: 0, bottom: 8 }}
            >
              <defs>
                {visibleSeries.map((series) => (
                  <linearGradient
                    key={series.gradientId}
                    id={series.gradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={series.color}
                      stopOpacity={
                        isDenseSeries ? 0.12 : darkMode ? 0.3 : 0.22
                      }
                    />
                    <stop
                      offset="100%"
                      stopColor={series.color}
                      stopOpacity={0}
                    />
                  </linearGradient>
                ))}
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={darkMode ? "#1e293b" : "#f1f5f9"}
              />

              <XAxis
                dataKey="month"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                padding={{ left: 16, right: 16 }}
              />

              <YAxis
                stroke="#64748b"
                fontSize={11}
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickFormatter={(value) => `${value}%`}
                tickLine={false}
                axisLine={false}
                width={40}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#94a3b8",
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
              />

              {visibleSeries.map((series) => (
                <Area
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.name}
                  stroke={series.color}
                  strokeWidth={isDenseSeries ? 1.85 : 2.6}
                  strokeOpacity={isDenseSeries ? 0.88 : 1}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill={`url(#${series.gradientId})`}
                  fillOpacity={1}
                  connectNulls
                  isAnimationActive={false}
                  dot={renderTrendDot(series.color, series.key)}
                  activeDot={{
                    r: 6.5,
                    fill: series.color,
                    stroke: darkMode ? "#0B1120" : "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* RESPONSIVE COURSE CHIPS (FOR UP TO 30 COURSES) */}
      {hasCourseSeries && detectedCourses.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-700/30 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course..."
                className={`w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border outline-none ${
                  darkMode
                    ? "bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500"
                    : "bg-slate-50 border-slate-200 text-slate-800 placeholder:text-slate-400"
                }`}
              />
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={handleShowAllInFilter}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 font-semibold hover:bg-emerald-500/20 cursor-pointer"
              >
                <Eye size={12} /> Show
              </button>
              <button
                type="button"
                onClick={handleHideAllInFilter}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-500/10 text-slate-400 font-semibold hover:bg-slate-500/20 cursor-pointer"
              >
                <EyeOff size={12} /> Hide All
              </button>
              {detectedCourses.length > 12 && !searchQuery && (
                <button
                  type="button"
                  onClick={() => setShowAllChips((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 font-semibold hover:bg-blue-500/20 cursor-pointer"
                >
                  {showAllChips
                    ? "Less"
                    : `+${detectedCourses.length - 12} more`}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
            {filteredChips.map((course, i) => {
              const isVisible = visibleSeries.some((s) => s.key === course.key);
              return (
                <button
                  key={course.key}
                  type="button"
                  onClick={() => toggleCourseVisibility(course.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                    isVisible
                      ? darkMode
                        ? "bg-slate-800/90 border-slate-700 text-slate-100"
                        : "bg-white border-slate-300 text-slate-800"
                      : darkMode
                      ? "bg-slate-950/60 border-slate-800/70 text-slate-500 opacity-60"
                      : "bg-slate-100 border-slate-200 text-slate-400 opacity-60"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: course.color }}
                  />
                  <span className="truncate max-w-[130px]">
                    {topFilter !== "all" && i < 10 ? `#${i + 1} ` : ""}
                    {course.name}
                  </span>
                  {course.avg >= 0 && (
                    <span className="text-[10px] opacity-75">
                      {course.avg.toFixed(0)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}