import React from "react";
import {
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  Loader2,
} from "lucide-react";

interface StudentStatsProps {
  darkMode: boolean;
  totalStudents: number;
  activeStudents: number;
  inactiveStudents?: number;
  loading?: boolean;
  showInactive?: boolean;
}

const StudentStats: React.FC<StudentStatsProps> = ({
  darkMode,
  totalStudents,
  activeStudents,
  inactiveStudents,
  loading = false,
  showInactive = false,
}) => {
  const calculatedInactive =
    inactiveStudents ?? Math.max(totalStudents - activeStudents, 0);

  const cardClassName = `
    relative rounded-2xl p-4 sm:p-5 md:p-6
    shadow-2xl transition-all duration-300
    backdrop-blur-md overflow-hidden
    border
    ${
      darkMode
        ? "bg-[#111827]/90 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,0.15)] text-[#F8FAFC]"
        : "bg-white/90 border-slate-200 shadow-xl text-[#0F172A]"
    }
  `;

  const renderValue = (value: number) => {
    if (loading) {
      return (
        <Loader2
          size={22}
          className="animate-spin text-blue-500"
        />
      );
    }

    return value.toLocaleString();
  };

  return (
    <div
      className={`
        grid gap-4
        ${
          showInactive
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2"
        }
      `}
    >
      {/* Total Students */}
      <div className={cardClassName}>
        <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-blue-500/10 blur-2xl pointer-events-none" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p
              className={`text-[10px] sm:text-xs uppercase tracking-wider font-semibold ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }`}
            >
              Total Students
            </p>

            <h3 className="text-2xl sm:text-3xl font-black mt-1">
              {renderValue(totalStudents)}
            </h3>
          </div>

          <div
            className={`
              p-3 rounded-xl
              bg-blue-500/10
              border border-blue-500/20
              text-blue-400
              shrink-0
            `}
          >
            <Users size={22} />
          </div>
        </div>
      </div>

      {/* Active Students */}
      <div className={cardClassName}>
        <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p
              className={`text-[10px] sm:text-xs uppercase tracking-wider font-semibold ${
                darkMode
                  ? "text-slate-400"
                  : "text-slate-500"
              }`}
            >
              Active Students
            </p>

            <h3 className="text-2xl sm:text-3xl font-black mt-1">
              {renderValue(activeStudents)}
            </h3>
          </div>

          <div
            className="
              p-3 rounded-xl
              bg-emerald-500/10
              border border-emerald-500/20
              text-emerald-400
              shrink-0
            "
          >
            <UserCheck size={22} />
          </div>
        </div>
      </div>

      {/* Inactive Students - Optional */}
      {showInactive && (
        <div className={cardClassName}>
          <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />

          <div className="relative flex items-center justify-between gap-4">
            <div>
              <p
                className={`text-[10px] sm:text-xs uppercase tracking-wider font-semibold ${
                  darkMode
                    ? "text-slate-400"
                    : "text-slate-500"
                }`}
              >
                Inactive Students
              </p>

              <h3 className="text-2xl sm:text-3xl font-black mt-1">
                {renderValue(calculatedInactive)}
              </h3>
            </div>

            <div
              className="
                p-3 rounded-xl
                bg-rose-500/10
                border border-rose-500/20
                text-rose-400
                shrink-0
              "
            >
              <UserX size={22} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentStats;