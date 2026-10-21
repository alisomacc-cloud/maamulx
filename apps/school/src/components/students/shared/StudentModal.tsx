import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Loader2,
  Building2,
  BookOpen,
  Calendar,
  UserPlus,
  UserPen,
} from "lucide-react";

interface Branch {
  id: string;
  branch_name?: string;
  city?: string;
}

interface StudentClass {
  id: string;
  class_name?: string;
  grade?: string | number;
  section?: string;
  school_branch_id?: string;
  capacity?: number;
  max_students?: number;
}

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
  school_branch_id?: string;
}

interface StudentFormData {
  first_name: string;
  second_name: string;
  last_name: string;
  gender: string;
  phone: string;
  email: string;
  status: string;
  school_branch_id: string;
}

interface StudentModalProps {
  isOpen: boolean;
  darkMode: boolean;

  editingStudent?: Student | null;

  branchesList: Branch[];
  classesList: StudentClass[];

  classEnrollmentCounts?: Record<string, number>;

  selectedClassId: string;
  setSelectedClassId: (value: string) => void;

  academicYear: string;
  setAcademicYear: (value: string) => void;

  formData: StudentFormData;
  setFormData: React.Dispatch<React.SetStateAction<StudentFormData>>;

  saving?: boolean;

  onClose: () => void;
  onSave: (e: React.FormEvent) => void;

  translations?: {
    modalTitle?: string;
    modalEditTitle?: string;
    selectBranch?: string;
    selectBranchOption?: string;
    firstName?: string;
    secondName?: string;
    lastName?: string;
    gender?: string;
    selectGender?: string;
    male?: string;
    female?: string;
    phone?: string;
    email?: string;
    assignClass?: string;
    selectClassOption?: string;
    academicYear?: string;
    status?: string;
    active?: string;
    inactive?: string;
    save?: string;
    saving?: string;
    cancel?: string;
  };
}

const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  darkMode,

  editingStudent = null,

  branchesList,
  classesList,
  classEnrollmentCounts = {},

  selectedClassId,
  setSelectedClassId,

  academicYear,
  setAcademicYear,

  formData,
  setFormData,

  saving = false,

  onClose,
  onSave,

  translations = {},
}) => {
  const t = {
    modalTitle:
      translations.modalTitle ?? "Register New Student",

    modalEditTitle:
      translations.modalEditTitle ??
      "Edit Student Details",

    selectBranch:
      translations.selectBranch ?? "Select Branch",

    selectBranchOption:
      translations.selectBranchOption ??
      "-- Select Branch (Required) --",

    firstName:
      translations.firstName ?? "First Name",

    secondName:
      translations.secondName ?? "Second Name",

    lastName:
      translations.lastName ?? "Last Name",

    gender:
      translations.gender ?? "Gender",

    selectGender:
      translations.selectGender ?? "-- Select Gender --",

    male:
      translations.male ?? "Male",

    female:
      translations.female ?? "Female",

    phone:
      translations.phone ?? "Phone",

    email:
      translations.email ?? "Email",

    assignClass:
      translations.assignClass ?? "Assign Class",

    selectClassOption:
      translations.selectClassOption ??
      "-- Select Class (Required) --",

    academicYear:
      translations.academicYear ?? "Academic Year",

    status:
      translations.status ?? "Status",

    active:
      translations.active ?? "Active",

    inactive:
      translations.inactive ?? "Inactive",

    save:
      translations.save ?? "Save",

    saving:
      translations.saving ?? "Saving...",

    cancel:
      translations.cancel ?? "Cancel",
  };

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  /*
   * Reset validation errors every time modal opens.
   */
  useEffect(() => {
    if (isOpen) {
      setErrors({});
    }
  }, [isOpen, editingStudent]);

  /*
   * Classes available for the selected branch.
   *
   * Current student's class is kept visible even if
   * its capacity has technically been reached.
   */
  const modalClassesList = useMemo(() => {
    return classesList.filter((cls) => {
      const matchesBranch =
        !formData.school_branch_id ||
        !cls.school_branch_id ||
        cls.school_branch_id === formData.school_branch_id;

      const currentCount =
        classEnrollmentCounts[cls.id] || 0;

      const maxCapacity =
        cls.capacity ||
        cls.max_students ||
        50;

      const hasSpace =
        currentCount < maxCapacity;

      const isCurrentAssignedClass =
        editingStudent &&
        selectedClassId === cls.id;

      return (
        matchesBranch &&
        (hasSpace || isCurrentAssignedClass)
      );
    });
  }, [
    classesList,
    classEnrollmentCounts,
    formData.school_branch_id,
    editingStudent,
    selectedClassId,
  ]);

  /*
   * Basic client-side validation.
   */
  const validateForm = () => {
    const nextErrors: Record<string, string> = {};

    if (!formData.school_branch_id) {
      nextErrors.school_branch_id =
        "Please select a school branch.";
    }

    if (!formData.first_name.trim()) {
      nextErrors.first_name =
        "First name is required.";
    }

    if (!formData.last_name.trim()) {
      nextErrors.last_name =
        "Last name is required.";
    }

    if (!formData.gender) {
      nextErrors.gender =
        "Please select gender.";
    }

    if (!selectedClassId) {
      nextErrors.class_id =
        "Please select a class.";
    }

    if (!academicYear.trim()) {
      nextErrors.academicYear =
        "Academic year is required.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (saving) return;

    if (!validateForm()) {
      return;
    }

    onSave(e);
  };

  /*
   * Don't render anything while closed.
   */
  if (!isOpen) {
    return null;
  }

  const inputClass = `
    w-full px-3 py-2.5 rounded-xl
    text-xs sm:text-sm
    border outline-none
    transition-all duration-200
    ${
      darkMode
        ? "bg-[#1F2937] border-slate-700 text-white placeholder-slate-500 focus:border-blue-500"
        : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500"
    }
  `;

  const labelClass = `
    block text-xs font-semibold uppercase mb-1.5
    ${
      darkMode
        ? "text-slate-400"
        : "text-slate-600"
    }
  `;

  const errorClass =
    "text-[10px] text-rose-400 mt-1";

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-center justify-center
        p-4
        bg-black/60
        backdrop-blur-sm
        overflow-y-auto
      "
      onMouseDown={(e) => {
        /*
         * Close only when clicking the overlay itself.
         */
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        className={`
          relative
          w-full max-w-2xl
          max-h-[92vh]
          overflow-y-auto
          rounded-2xl
          shadow-2xl
          border
          my-auto
          ${
            darkMode
              ? "bg-[#111827] border-blue-500/30 text-white"
              : "bg-white border-slate-200 text-slate-900"
          }
        `}
      >
        {/* =================================
            HEADER
        ================================== */}
        <div
          className={`
            sticky top-0 z-20
            flex items-center justify-between
            px-5 sm:px-6 py-4
            border-b
            ${
              darkMode
                ? "bg-[#111827]/95 border-slate-800"
                : "bg-white/95 border-slate-200"
            }
            backdrop-blur-md
          `}
        >
          <div className="flex items-center gap-3">
            <div
              className="
                p-2.5 rounded-xl
                bg-blue-500/10
                border border-blue-500/20
                text-blue-400
              "
            >
              {editingStudent ? (
                <UserPen size={19} />
              ) : (
                <UserPlus size={19} />
              )}
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold">
                {editingStudent
                  ? t.modalEditTitle
                  : t.modalTitle}
              </h3>

              <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">
                {editingStudent
                  ? "Update the student's information."
                  : "Enter the student's information below."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="
              p-2 rounded-lg
              text-slate-400
              hover:text-white
              hover:bg-slate-700/50
              transition
              cursor-pointer
              disabled:opacity-40
              disabled:cursor-not-allowed
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* =================================
            FORM
        ================================== */}
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 space-y-5"
        >
          {/* Admission ID when editing */}
          {editingStudent && (
            <div
              className="
                p-3 rounded-xl
                bg-blue-500/10
                border border-blue-500/20
                text-xs
              "
            >
              <span className="font-semibold text-slate-400">
                Admission ID:
              </span>{" "}
              <span className="font-mono font-bold text-blue-400">
                {editingStudent.admission_number ||
                  "N/A"}
              </span>
            </div>
          )}

          {/* =================================
              BRANCH
          ================================== */}
          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1">
                <Building2
                  size={14}
                  className="text-blue-400"
                />
                {t.selectBranch}
              </span>
            </label>

            <select
              required
              value={formData.school_branch_id}
              disabled={saving}
              onChange={(e) => {
                setFormData((prev) => ({
                  ...prev,
                  school_branch_id: e.target.value,
                }));

                /*
                 * Reset class when branch changes.
                 */
                setSelectedClassId("");

                setErrors((prev) => ({
                  ...prev,
                  school_branch_id: "",
                  class_id: "",
                }));
              }}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="">
                {t.selectBranchOption}
              </option>

              {branchesList.map((branch) => (
                <option
                  key={branch.id}
                  value={branch.id}
                >
                  {branch.branch_name || "Unnamed Branch"}
                  {branch.city
                    ? ` (${branch.city})`
                    : ""}
                </option>
              ))}
            </select>

            {errors.school_branch_id && (
              <p className={errorClass}>
                {errors.school_branch_id}
              </p>
            )}
          </div>

          {/* =================================
              NAME GRID
          ================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className={labelClass}>
                {t.firstName}
              </label>

              <input
                type="text"
                required
                disabled={saving}
                value={formData.first_name}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    first_name: e.target.value,
                  }));

                  setErrors((prev) => ({
                    ...prev,
                    first_name: "",
                  }));
                }}
                className={inputClass}
                placeholder="Ex: Ahmed"
              />

              {errors.first_name && (
                <p className={errorClass}>
                  {errors.first_name}
                </p>
              )}
            </div>

            {/* Second Name */}
            <div>
              <label className={labelClass}>
                {t.secondName}
              </label>

              <input
                type="text"
                disabled={saving}
                value={formData.second_name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    second_name: e.target.value,
                  }))
                }
                className={inputClass}
                placeholder="Ex: Hassan"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className={labelClass}>
                {t.lastName}
              </label>

              <input
                type="text"
                required
                disabled={saving}
                value={formData.last_name}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    last_name: e.target.value,
                  }));

                  setErrors((prev) => ({
                    ...prev,
                    last_name: "",
                  }));
                }}
                className={inputClass}
                placeholder="Ex: Mohamed"
              />

              {errors.last_name && (
                <p className={errorClass}>
                  {errors.last_name}
                </p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className={labelClass}>
                {t.gender}
              </label>

              <select
                disabled={saving}
                value={formData.gender}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    gender: e.target.value,
                  }));

                  setErrors((prev) => ({
                    ...prev,
                    gender: "",
                  }));
                }}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">
                  {t.selectGender}
                </option>

                <option value="male">
                  {t.male}
                </option>

                <option value="female">
                  {t.female}
                </option>
              </select>

              {errors.gender && (
                <p className={errorClass}>
                  {errors.gender}
                </p>
              )}
            </div>
          </div>

          {/* =================================
              CONTACT
          ================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone */}
            <div>
              <label className={labelClass}>
                {t.phone}
              </label>

              <input
                type="tel"
                disabled={saving}
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    phone: e.target.value,
                  }))
                }
                className={inputClass}
                placeholder="Ex: +25261..."
              />
            </div>

            {/* Email */}
            <div>
              <label className={labelClass}>
                {t.email}
              </label>

              <input
                type="email"
                disabled={saving}
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className={inputClass}
                placeholder="student@example.com"
              />
            </div>
          </div>

          {/* =================================
              CLASS
          ================================== */}
          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1">
                <BookOpen
                  size={14}
                  className="text-blue-400"
                />
                {t.assignClass}
              </span>
            </label>

            <select
              required
              disabled={
                saving ||
                !formData.school_branch_id
              }
              value={selectedClassId}
              onChange={(e) => {
                setSelectedClassId(e.target.value);

                setErrors((prev) => ({
                  ...prev,
                  class_id: "",
                }));
              }}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="">
                {!formData.school_branch_id
                  ? "Select a branch first"
                  : t.selectClassOption}
              </option>

              {modalClassesList.map((cls) => {
                const currentCount =
                  classEnrollmentCounts[cls.id] ||
                  0;

                const maxCapacity =
                  cls.capacity ||
                  cls.max_students ||
                  50;

                return (
                  <option
                    key={cls.id}
                    value={cls.id}
                  >
                    {cls.class_name ||
                      "Unnamed Class"}

                    {cls.grade !== undefined &&
                      cls.grade !== null
                      ? ` - Grade ${cls.grade}`
                      : ""}

                    {cls.section
                      ? ` - Section ${cls.section}`
                      : ""}

                    {` (${currentCount}/${maxCapacity} seats)`}
                  </option>
                );
              })}
            </select>

            {errors.class_id && (
              <p className={errorClass}>
                {errors.class_id}
              </p>
            )}

            {formData.school_branch_id &&
              modalClassesList.length === 0 && (
                <p className="text-[10px] text-amber-400 mt-1">
                  No available classes found for
                  this branch.
                </p>
              )}
          </div>

          {/* =================================
              ACADEMIC YEAR
          ================================== */}
          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1">
                <Calendar
                  size={14}
                  className="text-blue-400"
                />
                {t.academicYear}
              </span>
            </label>

            <input
              type="text"
              required
              disabled={saving}
              value={academicYear}
              onChange={(e) => {
                setAcademicYear(e.target.value);

                setErrors((prev) => ({
                  ...prev,
                  academicYear: "",
                }));
              }}
              className={inputClass}
              placeholder="2026/2027"
            />

            {errors.academicYear && (
              <p className={errorClass}>
                {errors.academicYear}
              </p>
            )}

            <p className="text-[10px] text-slate-400 mt-1">
              Example: 2026/2027
            </p>
          </div>

          {/* =================================
              STATUS
          ================================== */}
          <div>
            <label className={labelClass}>
              {t.status}
            </label>

            <select
              disabled={saving}
              value={formData.status}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
              className={`${inputClass} cursor-pointer`}
            >
              <option value="active">
                {t.active}
              </option>

              <option value="inactive">
                {t.inactive}
              </option>
            </select>
          </div>

          {/* =================================
              ACTIONS
          ================================== */}
          <div
            className={`
              sticky bottom-0
              flex flex-col-reverse sm:flex-row
              justify-end gap-3
              pt-4 pb-1
              border-t
              ${
                darkMode
                  ? "bg-[#111827] border-slate-800"
                  : "bg-white border-slate-200"
              }
            `}
          >
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className={`
                px-5 py-2.5
                rounded-xl
                text-xs font-semibold
                transition
                cursor-pointer
                disabled:opacity-50
                disabled:cursor-not-allowed
                ${
                  darkMode
                    ? "bg-slate-700/50 hover:bg-slate-700 text-slate-300"
                    : "bg-slate-200 hover:bg-slate-300 text-slate-700"
                }
              `}
            >
              {t.cancel}
            </button>

            <button
              type="submit"
              disabled={saving}
              className="
                flex items-center
                justify-center gap-2
                px-6 py-2.5
                rounded-xl
                text-xs font-bold
                bg-blue-600
                hover:bg-blue-500
                text-white
                transition
                cursor-pointer
                shadow-lg
                shadow-blue-600/20
                disabled:opacity-50
                disabled:cursor-not-allowed
              "
            >
              {saving && (
                <Loader2
                  className="animate-spin"
                  size={15}
                />
              )}

              {saving
                ? t.saving
                : editingStudent
                ? "Update Student"
                : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentModal;