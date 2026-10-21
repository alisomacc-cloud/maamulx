import React from "react";
import { Search, Filter, X } from "lucide-react";

interface StudentClass {
  id: string;
  class_name?: string;
  grade?: string | number;
  section?: string;
}

interface StudentFiltersProps {
  darkMode: boolean;

  searchTerm: string;
  setSearchTerm: (value: string) => void;

  statusFilter: string;
  setStatusFilter: (value: string) => void;

  selectedClassFilter: string;
  setSelectedClassFilter: (value: string) => void;

  classesList: StudentClass[];

  showStatusFilter?: boolean;
  showClassFilter?: boolean;

  searchPlaceholder?: string;

  activeLabel?: string;
  inactiveLabel?: string;
  allStatusLabel?: string;
  allClassesLabel?: string;
}

const StudentFilters: React.FC<StudentFiltersProps> = ({
  darkMode,

  searchTerm,
  setSearchTerm,

  statusFilter,
  setStatusFilter,

  selectedClassFilter,
  setSelectedClassFilter,

  classesList,

  showStatusFilter = true,
  showClassFilter = true,

  searchPlaceholder = "Search by student name or phone...",

  activeLabel = "Active",
  inactiveLabel = "Inactive",
  allStatusLabel = "All Status",
  allClassesLabel = "All Classes",
}) => {
  const hasFilters =
    searchTerm !== "" ||
    statusFilter !== "all" ||
    selectedClassFilter !== "all";

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setSelectedClassFilter("all");
  };

  const inputClass = `
    w-full bg-transparent outline-none text-xs sm:text-sm
    ${
      darkMode
        ? "text-slate-200 placeholder-slate-500"
        : "text-slate-800 placeholder-slate-400"
    }
  `;

  const selectClass = `
    px-3 py-2.5 rounded-xl text-xs sm:text-sm
    border outline-none cursor-pointer
    transition-all duration-200
    ${
      darkMode
        ? "bg-[#1F2937] border-slate-700 text-white hover:border-slate-600"
        : "bg-slate-100 border-slate-300 text-slate-800 hover:border-slate-400"
    }
  `;

  return (
    <div
      className={`
        relative rounded-2xl p-4 sm:p-5
        shadow-xl backdrop-blur-md
        border transition-all duration-300
        ${
          darkMode
            ? "bg-[#111827]/90 border-blue-500/25 text-white"
            : "bg-white/90 border-slate-200 text-slate-900"
        }
      `}
    >
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Search
            size={18}
            className="text-slate-400 shrink-0"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchPlaceholder}
            className={inputClass}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className={`
                p-1 rounded-lg transition
                ${
                  darkMode
                    ? "text-slate-400 hover:bg-slate-700 hover:text-white"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                }
              `}
              title="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Class Filter */}
          {showClassFilter && (
            <div className="flex items-center gap-2">
              <Filter
                size={15}
                className="text-slate-400 hidden sm:block"
              />

              <select
                value={selectedClassFilter}
                onChange={(e) =>
                  setSelectedClassFilter(e.target.value)
                }
                className={`${selectClass} w-full sm:w-auto min-w-[160px]`}
              >
                <option value="all">
                  {allClassesLabel}
                </option>

                {classesList.map((cls) => (
                  <option
                    key={cls.id}
                    value={cls.id}
                  >
                    {cls.class_name || "Unnamed Class"}

                    {cls.grade !== undefined &&
                      cls.grade !== null &&
                      ` (Grade: ${cls.grade})`}

                    {cls.section &&
                      ` - ${cls.section}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status Filter */}
          {showStatusFilter && (
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
              className={`${selectClass} w-full sm:w-auto min-w-[130px]`}
            >
              <option value="all">
                {allStatusLabel}
              </option>

              <option value="active">
                {activeLabel}
              </option>

              <option value="inactive">
                {inactiveLabel}
              </option>
            </select>
          )}

          {/* Clear Filters */}
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={`
                flex items-center justify-center gap-1.5
                px-3 py-2.5 rounded-xl
                text-xs font-semibold
                border transition-all duration-200
                ${
                  darkMode
                    ? "border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }
              `}
            >
              <X size={14} />
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentFilters;