import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface PaymentStatusChartProps {
  collected: number;
  pending: number;
  loading?: boolean;
  darkMode?: boolean;
  title?: string;
  subtitle?: string;
}

export default function PaymentStatusChart({
  collected,
  pending,
  loading = false,
  darkMode = false,
  title = "Payment Status",
  subtitle = "Collected vs outstanding fees",
}: PaymentStatusChartProps) {

  const safeCollected = Math.max(
    0,
    Number(collected) || 0
  );

  const safePending = Math.max(
    0,
    Number(pending) || 0
  );

  const total = safeCollected + safePending;

  const data = useMemo(() => {
    if (total <= 0) {
      return [];
    }

    return [
      {
        name: "Collected",
        value: safeCollected,
      },
      {
        name: "Pending",
        value: safePending,
      },
    ].filter((item) => item.value > 0);
  }, [safeCollected, safePending, total]);


  const collectedPercentage =
    total > 0
      ? Math.round((safeCollected / total) * 100)
      : 0;

  const pendingPercentage =
    total > 0
      ? Math.round((safePending / total) * 100)
      : 0;


  if (loading) {
    return (
      <div
        className={`
          rounded-3xl
          border
          p-6
          min-h-[320px]
          flex
          items-center
          justify-center
          ${
            darkMode
              ? "bg-[#0B1120] border-blue-500/10"
              : "bg-white border-slate-200"
          }
        `}
      >
        <div className="text-sm text-slate-400 animate-pulse">
          Loading payment status...
        </div>
      </div>
    );
  }


  if (total <= 0) {
    return (
      <div
        className={`
          rounded-3xl
          border
          p-6
          min-h-[320px]
          ${
            darkMode
              ? "bg-[#0B1120] border-blue-500/10"
              : "bg-white border-slate-200"
          }
        `}
      >

        <div className="mb-5">
          <h2 className="text-base font-black">
            {title}
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            {subtitle}
          </p>
        </div>

        <div className="h-[240px] flex flex-col items-center justify-center">

          <div
            className="
              w-16
              h-16
              rounded-2xl
              bg-blue-500/10
              text-blue-500
              flex
              items-center
              justify-center
              mb-4
            "
          >
            <span className="text-2xl font-black">
              0
            </span>
          </div>

          <p className="text-sm font-bold text-slate-400">
            No payment data available
          </p>

          <p className="text-xs text-slate-500 mt-1 text-center max-w-xs">
            Payment information will appear here once
            fees or payments are recorded.
          </p>

        </div>
      </div>
    );
  }


  return (
    <div
      className={`
        rounded-3xl
        border
        p-6
        ${
          darkMode
            ? "bg-[#0B1120] border-blue-500/10"
            : "bg-white border-slate-200"
        }
      `}
    >

      {/* HEADER */}

      <div className="mb-4">

        <h2 className="text-base font-black">
          {title}
        </h2>

        <p className="text-xs text-slate-400 mt-1">
          {subtitle}
        </p>

      </div>


      {/* CHART */}

      <div className="h-[230px]">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <PieChart>

            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={4}
              stroke="none"
            >

              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.name === "Collected"
                      ? "#22c55e"
                      : "#f97316"
                  }
                />
              ))}

            </Pie>

            <Tooltip
              formatter={(value: number) =>
                `ETB ${Number(value).toLocaleString()}`
              }
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                background: darkMode
                  ? "#0f172a"
                  : "#ffffff",
                color: darkMode
                  ? "#ffffff"
                  : "#0f172a",
              }}
            />

          </PieChart>

        </ResponsiveContainer>

      </div>


      {/* CENTER TOTAL */}

      <div className="relative -mt-[150px] mb-[110px] flex flex-col items-center pointer-events-none">

        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          Total
        </span>

        <span className="text-lg font-black">
          ETB {total.toLocaleString()}
        </span>

      </div>


      {/* LEGEND */}

      <div className="grid grid-cols-2 gap-3">

        {/* COLLECTED */}

        <div
          className={`
            rounded-2xl
            border
            p-3
            ${
              darkMode
                ? "bg-green-500/5 border-green-500/10"
                : "bg-green-50 border-green-100"
            }
          `}
        >

          <div className="flex items-center gap-2">

            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />

            <span className="text-xs font-bold text-slate-400">
              Collected
            </span>

          </div>

          <div className="text-sm font-black text-green-500 mt-1">
            ETB {safeCollected.toLocaleString()}
          </div>

          <div className="text-[10px] text-slate-400 mt-0.5">
            {collectedPercentage}%
          </div>

        </div>


        {/* PENDING */}

        <div
          className={`
            rounded-2xl
            border
            p-3
            ${
              darkMode
                ? "bg-orange-500/5 border-orange-500/10"
                : "bg-orange-50 border-orange-100"
            }
          `}
        >

          <div className="flex items-center gap-2">

            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />

            <span className="text-xs font-bold text-slate-400">
              Pending
            </span>

          </div>

          <div className="text-sm font-black text-orange-500 mt-1">
            ETB {safePending.toLocaleString()}
          </div>

          <div className="text-[10px] text-slate-400 mt-0.5">
            {pendingPercentage}%
          </div>

        </div>

      </div>

    </div>
  );
}