import React from "react";
import {
  GraduationCap,
  UserPlus,
  RefreshCw,
} from "lucide-react";

interface StudentHeaderProps {
  title: string;
  subtitle?: string;
  darkMode: boolean;
  onAddStudent?: () => void;
  onRefresh?: () => void;
  loading?: boolean;
  showAddButton?: boolean;
  addButtonText?: string;
}

const StudentHeader: React.FC<StudentHeaderProps> = ({
  title,
  subtitle,
  darkMode,
  onAddStudent,
  onRefresh,
  loading = false,
  showAddButton = false,
  addButtonText = "Add New Student",
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      {/* Left Side */}
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center justify-center w-11 h-11 rounded-xl shrink-0 ${
              darkMode
                ? "bg-blue-500/10 border border-blue-500/20"
                : "bg-blue-50 border border-blue-100"
            }`}
          >
            <GraduationCap
              size={25}
              className="text-blue-500"
            />
          </div>

          <div className="min-w-0">
            <h1
              className={`text-xl sm:text-2xl md:text-3xl font-black tracking-tight truncate ${
                darkMode
                  ? "text-white"
                  : "text-slate-900"
              }`}
            >
              {title}
            </h1>

            {subtitle && (
              <p
                className={`text-xs md:text-sm mt-1 ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-600"
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-2 w-full md:w-auto">
        {/* Refresh */}
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh students"
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-200 ${
              darkMode
                ? "bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

            <span className="hidden sm:inline">
              Refresh
            </span>
          </button>
        )}

        {/* Add Student */}
        {showAddButton && onAddStudent && (
          <button
            type="button"
            onClick={onAddStudent}
            className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition-all duration-200 cursor-pointer flex-1 md:flex-none"
          >
            <UserPlus size={17} />

            <span>
              {addButtonText}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

export default StudentHeader;