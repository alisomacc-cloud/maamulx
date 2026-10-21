import React from "react";
import {
  Edit3,
  Trash2,
  Loader2,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";

interface Student {
  id: string;
  admission_number?: string;
  first_name?: string;
  second_name?: string;
  Second_name?: string;
  last_name?: string;
  gender?: string;
  phone?: string;
  email?: string;
  status?: string;
}

interface StudentTableProps {
  darkMode: boolean;

  students: Student[];
  loading?: boolean;

  onEdit?: (student: Student) => void;
  onDelete?: (id: string) => void;

  canEdit?: boolean;
  canDelete?: boolean;

  emptyMessage?: string;
  loadingMessage?: string;

  labels?: {
    admissionId?: string;
    firstName?: string;
    secondName?: string;
    lastName?: string;
    gender?: string;
    phone?: string;
    status?: string;
    actions?: string;
    active?: string;
    inactive?: string;
  };
}

const StudentTable: React.FC<StudentTableProps> = ({
  darkMode,

  students,
  loading = false,

  onEdit,
  onDelete,

  canEdit = true,
  canDelete = true,

  emptyMessage = "No students found.",
  loadingMessage = "Loading records...",

  labels = {},
}) => {
  const t = {
    admissionId: labels.admissionId ?? "Admission ID",
    firstName: labels.firstName ?? "First Name",
    secondName: labels.secondName ?? "Second Name",
    lastName: labels.lastName ?? "Last Name",
    gender: labels.gender ?? "Gender",
    phone: labels.phone ?? "Phone",
    status: labels.status ?? "Status",
    actions: labels.actions ?? "Actions",
    active: labels.active ?? "Active",
    inactive: labels.inactive ?? "Inactive",
  };

  const getSecondName = (student: Student) => {
    return student.second_name || student.Second_name || "";
  };

  const getFullName = (student: Student) => {
    return [
      student.first_name,
      getSecondName(student),
      student.last_name,
    ]
      .filter(Boolean)
      .join(" ");
  };

  const getInitials = (student: Student) => {
    const first = student.first_name?.charAt(0) || "";
    const last = student.last_name?.charAt(0) || "";

    return `${first}${last}`.toUpperCase() || "ST";
  };

  const getGenderLabel = (gender?: string) => {
    if (!gender) return "-";

    if (gender.toLowerCase() === "male") {
      return "Male";
    }

    if (gender.toLowerCase() === "female") {
      return "Female";
    }

    return gender;
  };

  const getStatusLabel = (status?: string) => {
    return status === "active" ? t.active : t.inactive;
  };

  const columnCount =
    8 + (!canEdit && !canDelete ? -1 : 0);

  return (
    <div
      className={`
        relative rounded-2xl
        shadow-2xl backdrop-blur-md
        border overflow-hidden
        transition-all duration-300
        ${
          darkMode
            ? "bg-[#111827]/90 border-blue-500/25 text-[#F8FAFC]"
            : "bg-white/90 border-slate-200 text-[#0F172A]"
        }
      `}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[950px]">
          {/* =========================
              TABLE HEADER
          ========================== */}
          <thead>
            <tr
              className={`
                border-b text-[10px] sm:text-xs
                uppercase tracking-wider
                ${
                  darkMode
                    ? "border-slate-800 text-slate-400"
                    : "border-slate-200 text-slate-500"
                }
              `}
            >
              <th className="py-3.5 px-4 font-bold">
                {t.admissionId}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.firstName}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.secondName}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.lastName}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.gender}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.phone}
              </th>

              <th className="py-3.5 px-4 font-bold">
                {t.status}
              </th>

              {(canEdit || canDelete) && (
                <th className="py-3.5 px-4 font-bold text-right">
                  {t.actions}
                </th>
              )}
            </tr>
          </thead>

          {/* =========================
              TABLE BODY
          ========================== */}
          <tbody
            className={`
              divide-y text-xs sm:text-sm
              ${
                darkMode
                  ? "divide-slate-800/40"
                  : "divide-slate-200"
              }
            `}
          >
            {/* Loading */}
            {loading ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className="py-16 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Loader2
                      size={24}
                      className="animate-spin text-blue-500"
                    />

                    <span className="text-slate-400 text-xs sm:text-sm">
                      {loadingMessage}
                    </span>
                  </div>
                </td>
              </tr>
            ) : students.length > 0 ? (
              /* Students */
              students.map((student) => (
                <tr
                  key={student.id}
                  className={`
                    transition-all duration-200
                    ${
                      darkMode
                        ? "hover:bg-blue-500/5"
                        : "hover:bg-slate-50"
                    }
                  `}
                >
                  {/* Admission ID */}
                  <td className="py-3.5 px-4">
                    <span
                      className="
                        font-mono font-bold
                        text-blue-500
                        whitespace-nowrap
                      "
                    >
                      {student.admission_number || "N/A"}
                    </span>
                  </td>

                  {/* First Name */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      {/* Avatar */}
                      <div
                        className="
                          w-8 h-8 rounded-lg
                          bg-blue-500/10
                          border border-blue-500/20
                          text-blue-400
                          flex items-center justify-center
                          text-[10px] font-black
                          shrink-0
                        "
                      >
                        {getInitials(student)}
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`
                            font-bold truncate
                            ${
                              darkMode
                                ? "text-slate-200"
                                : "text-slate-800"
                            }
                          `}
                        >
                          {student.first_name || "N/A"}
                        </p>

                        {/* Mobile-friendly full name */}
                        <p className="text-[10px] text-slate-400 truncate max-w-[150px]">
                          {getFullName(student)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Second Name */}
                  <td
                    className={`
                      py-3.5 px-4
                      ${
                        darkMode
                          ? "text-slate-300"
                          : "text-slate-700"
                      }
                    `}
                  >
                    {getSecondName(student) || "-"}
                  </td>

                  {/* Last Name */}
                  <td
                    className={`
                      py-3.5 px-4 font-bold
                      ${
                        darkMode
                          ? "text-slate-200"
                          : "text-slate-800"
                      }
                    `}
                  >
                    {student.last_name || "N/A"}
                  </td>

                  {/* Gender */}
                  <td
                    className={`
                      py-3.5 px-4 capitalize
                      ${
                        darkMode
                          ? "text-slate-300"
                          : "text-slate-600"
                      }
                    `}
                  >
                    {getGenderLabel(student.gender)}
                  </td>

                  {/* Phone */}
                  <td
                    className={`
                      py-3.5 px-4
                      ${
                        darkMode
                          ? "text-slate-300"
                          : "text-slate-600"
                      }
                    `}
                  >
                    {student.phone || "N/A"}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    <span
                      className={`
                        inline-flex items-center gap-1.5
                        px-2.5 py-1 rounded-full
                        text-[10px] sm:text-[11px]
                        font-semibold border
                        ${
                          student.status === "active"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }
                      `}
                    >
                      {student.status === "active" ? (
                        <UserCheck size={12} />
                      ) : (
                        <UserX size={12} />
                      )}

                      {getStatusLabel(student.status)}
                    </span>
                  </td>

                  {/* Actions */}
                  {(canEdit || canDelete) && (
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit */}
                        {canEdit && onEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(student)}
                            title="Edit student"
                            className="
                              p-2 rounded-lg
                              bg-blue-500/10
                              text-blue-400
                              border border-blue-500/10
                              hover:bg-blue-500/20
                              hover:border-blue-500/20
                              transition-all
                              cursor-pointer
                            "
                          >
                            <Edit3 size={15} />
                          </button>
                        )}

                        {/* Delete */}
                        {canDelete && onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(student.id)}
                            title="Delete student"
                            className="
                              p-2 rounded-lg
                              bg-rose-500/10
                              text-rose-400
                              border border-rose-500/10
                              hover:bg-rose-500/20
                              hover:border-rose-500/20
                              transition-all
                              cursor-pointer
                            "
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              /* Empty State */
              <tr>
                <td
                  colSpan={columnCount}
                  className="py-16 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div
                      className="
                        w-14 h-14 rounded-2xl
                        bg-blue-500/10
                        border border-blue-500/20
                        flex items-center justify-center
                        text-blue-400
                      "
                    >
                      <Users size={24} />
                    </div>

                    <div>
                      <p
                        className={`
                          font-bold text-sm
                          ${
                            darkMode
                              ? "text-slate-300"
                              : "text-slate-700"
                          }
                        `}
                      >
                        {emptyMessage}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        Try changing your search or filters.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentTable;