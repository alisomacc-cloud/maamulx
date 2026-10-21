import React from "react";
import { LucideIcon, Loader2 } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;

  icon: LucideIcon;

  iconClassName?: string;
  valueClassName?: string;

  badge?: string;
  badgeClassName?: string;

  loading?: boolean;
  darkMode?: boolean;

  children?: React.ReactNode;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,

  iconClassName = "bg-blue-500/10 text-blue-500",
  valueClassName = "",

  badge,
  badgeClassName = "text-blue-500",

  loading = false,
  darkMode = true,

  children,
}: StatCardProps) {
  return (
    <div
      className={`
        group
        p-5
        rounded-3xl
        border
        shadow-sm
        transition-all
        duration-300

        ${
          darkMode
            ? `
              bg-[#0B1120]
              border-blue-500/15
              hover:border-blue-500/25
            `
            : `
              bg-white
              border-slate-200
              hover:border-blue-500/20
            `
        }
      `}
    >
      {/* =========================================
          HEADER
      ========================================= */}

      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {title}
        </span>

        <div
          className={`
            w-8
            h-8
            rounded-xl
            flex
            items-center
            justify-center
            shrink-0
            transition-transform
            duration-300
            group-hover:scale-105
            ${iconClassName}
          `}
        >
          <Icon
            size={16}
            aria-hidden="true"
          />
        </div>
      </div>


      {/* =========================================
          VALUE
      ========================================= */}

      <div className="flex items-baseline gap-2 min-h-[34px]">
        {loading ? (
          <div
            className="flex items-center"
            aria-label={`Loading ${title}`}
          >
            <Loader2
              className="w-5 h-5 animate-spin text-blue-500"
              aria-hidden="true"
            />
          </div>
        ) : (
          <h3
            className={`
              text-2xl
              font-black
              leading-tight
              ${valueClassName}
            `}
          >
            {value}
          </h3>
        )}

        {!loading && badge && (
          <span
            className={`
              text-xs
              font-bold
              whitespace-nowrap
              ${badgeClassName}
            `}
          >
            {badge}
          </span>
        )}
      </div>


      {/* =========================================
          SUBTITLE
      ========================================= */}

      {subtitle && (
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
          {subtitle}
        </p>
      )}


      {/* =========================================
          OPTIONAL CONTENT
      ========================================= */}

      {children && (
        <div
          className={`
            mt-3
            py-2
            border-y
            ${
              darkMode
                ? "border-slate-500/10"
                : "border-slate-200"
            }
          `}
        >
          {children}
        </div>
      )}
    </div>
  );
}