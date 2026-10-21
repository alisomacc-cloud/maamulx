// src/permissions/rolePermissions.ts

import {
  PERMISSIONS,
  Permission,
} from "./permissions";

export type UserRole =
  | "owner"
  | "manager"
  | "registrar"
  | "cashier"
  | "teacher";

/* =========================================================
   OWNER (Full Access - 23/23 pages & all actions)
========================================================= */

export const OWNER_PERMISSIONS: Permission[] = Object.values(
  PERMISSIONS
);

/* =========================================================
   MANAGER (Operational Access + can act via capabilities)
========================================================= */

export const MANAGER_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,

  PERMISSIONS.STUDENTS_VIEW,
  PERMISSIONS.STUDENTS_CREATE,
  PERMISSIONS.STUDENTS_EDIT,
  PERMISSIONS.STUDENTS_EXPORT,

  PERMISSIONS.ADMISSIONS_VIEW,
  PERMISSIONS.ADMISSIONS_CREATE,
  PERMISSIONS.ADMISSIONS_EDIT,
  PERMISSIONS.ADMISSIONS_APPROVE,

  PERMISSIONS.PARENTS_VIEW,
  PERMISSIONS.PARENTS_CREATE,
  PERMISSIONS.PARENTS_EDIT,

  PERMISSIONS.TEACHERS_VIEW,
  PERMISSIONS.TEACHERS_CREATE,
  PERMISSIONS.TEACHERS_EDIT,

  PERMISSIONS.CLASSES_VIEW,
  PERMISSIONS.CLASSES_CREATE,
  PERMISSIONS.CLASSES_EDIT,

  PERMISSIONS.SUBJECTS_VIEW,
  PERMISSIONS.SUBJECTS_CREATE,
  PERMISSIONS.SUBJECTS_EDIT,

  PERMISSIONS.ATTENDANCE_VIEW,
  PERMISSIONS.ATTENDANCE_MARK,
  PERMISSIONS.ATTENDANCE_EDIT,
  PERMISSIONS.ATTENDANCE_REPORT,

  PERMISSIONS.EXAMS_VIEW,
  PERMISSIONS.EXAMS_CREATE,
  PERMISSIONS.EXAMS_EDIT,

  PERMISSIONS.RESULTS_VIEW,
  PERMISSIONS.RESULTS_ENTER,
  PERMISSIONS.RESULTS_EDIT,
  PERMISSIONS.RESULTS_APPROVE,
  PERMISSIONS.RESULTS_PUBLISH,

  PERMISSIONS.FEES_VIEW,
  PERMISSIONS.FEES_CREATE,
  PERMISSIONS.FEES_EDIT,

  PERMISSIONS.PAYMENTS_VIEW,
  PERMISSIONS.PAYMENTS_CREATE,

  PERMISSIONS.INVOICES_VIEW,
  PERMISSIONS.INVOICES_CREATE,
  PERMISSIONS.INVOICES_EDIT,

  PERMISSIONS.RECEIPTS_VIEW,
  PERMISSIONS.RECEIPTS_PRINT,

  PERMISSIONS.REPORTS_VIEW,
  PERMISSIONS.REPORTS_EXPORT,
  PERMISSIONS.FINANCIAL_REPORTS_VIEW,

  PERMISSIONS.STAFF_VIEW,
  PERMISSIONS.STAFF_CREATE,
  PERMISSIONS.STAFF_EDIT,

  PERMISSIONS.BRANCHES_VIEW,

  PERMISSIONS.CALENDAR_VIEW,
  PERMISSIONS.CALENDAR_CREATE,
  PERMISSIONS.CALENDAR_EDIT,

  PERMISSIONS.TIMETABLE_VIEW,
  PERMISSIONS.TIMETABLE_CREATE,
  PERMISSIONS.TIMETABLE_EDIT,

  PERMISSIONS.NOTIFICATIONS_VIEW,
  PERMISSIONS.NOTIFICATIONS_SEND,
];

/* =========================================================
   REGISTRAR (Student + Academic Administration)
========================================================= */

export const REGISTRAR_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,

  PERMISSIONS.STUDENTS_VIEW,
  PERMISSIONS.STUDENTS_CREATE,
  PERMISSIONS.STUDENTS_EDIT,
  PERMISSIONS.STUDENTS_EXPORT,

  PERMISSIONS.ADMISSIONS_VIEW,
  PERMISSIONS.ADMISSIONS_CREATE,
  PERMISSIONS.ADMISSIONS_EDIT,
  PERMISSIONS.ADMISSIONS_APPROVE,

  PERMISSIONS.PARENTS_VIEW,
  PERMISSIONS.PARENTS_CREATE,
  PERMISSIONS.PARENTS_EDIT,

  PERMISSIONS.CLASSES_VIEW,
  PERMISSIONS.SUBJECTS_VIEW,

  PERMISSIONS.ATTENDANCE_VIEW,

  PERMISSIONS.EXAMS_VIEW,
  PERMISSIONS.RESULTS_VIEW,

  PERMISSIONS.CALENDAR_VIEW,
  PERMISSIONS.TIMETABLE_VIEW,
  PERMISSIONS.NOTIFICATIONS_VIEW,

  // Registrar wuxuu arki karaa fee status (read-only) haddii loo baahdo
  PERMISSIONS.FEES_VIEW,
];

/* =========================================================
   CASHIER (Finance Focused)
========================================================= */

export const CASHIER_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,

  // Read-only student basic info for billing
  PERMISSIONS.STUDENTS_VIEW,

  PERMISSIONS.FEES_VIEW,
  PERMISSIONS.FEES_CREATE,
  PERMISSIONS.FEES_EDIT,

  PERMISSIONS.PAYMENTS_VIEW,
  PERMISSIONS.PAYMENTS_CREATE,
  PERMISSIONS.PAYMENTS_EDIT,

  PERMISSIONS.INVOICES_VIEW,
  PERMISSIONS.INVOICES_CREATE,

  PERMISSIONS.RECEIPTS_VIEW,
  PERMISSIONS.RECEIPTS_PRINT,

  PERMISSIONS.FINANCIAL_REPORTS_VIEW,
  PERMISSIONS.REPORTS_VIEW,

  PERMISSIONS.NOTIFICATIONS_VIEW,
];

/* =========================================================
   TEACHER (Own Classes & Teaching Focused)
========================================================= */

export const TEACHER_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,

  PERMISSIONS.STUDENTS_VIEW,
  PERMISSIONS.CLASSES_VIEW,
  PERMISSIONS.SUBJECTS_VIEW,

  PERMISSIONS.ATTENDANCE_VIEW,
  PERMISSIONS.ATTENDANCE_MARK,
  PERMISSIONS.ATTENDANCE_EDIT,

  PERMISSIONS.EXAMS_VIEW,

  PERMISSIONS.RESULTS_VIEW,
  PERMISSIONS.RESULTS_ENTER,
  PERMISSIONS.RESULTS_EDIT,

  PERMISSIONS.TIMETABLE_VIEW,
  PERMISSIONS.CALENDAR_VIEW,
  PERMISSIONS.NOTIFICATIONS_VIEW,
];

/* =========================================================
   ROLE → PERMISSIONS MAPPING
========================================================= */

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  owner: OWNER_PERMISSIONS,
  manager: MANAGER_PERMISSIONS,
  registrar: REGISTRAR_PERMISSIONS,
  cashier: CASHIER_PERMISSIONS,
  teacher: TEACHER_PERMISSIONS,
};

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

export const getRolePermissions = (
  role: UserRole
): Permission[] => {
  return ROLE_PERMISSIONS[role] ?? [];
};

export const hasPermission = (
  role: UserRole,
  permission: Permission
): boolean => {
  return getRolePermissions(role).includes(permission);
};

export const hasAnyPermission = (
  role: UserRole,
  permissions: Permission[]
): boolean => {
  const rolePermissions = getRolePermissions(role);
  return permissions.some((permission) =>
    rolePermissions.includes(permission)
  );
};

export const hasAllPermissions = (
  role: UserRole,
  permissions: Permission[]
): boolean => {
  const rolePermissions = getRolePermissions(role);
  return permissions.every((permission) =>
    rolePermissions.includes(permission)
  );
};