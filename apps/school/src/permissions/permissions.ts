/**
 * All permissions available in MaamulX School ERP.
 *
 * Format:
 * resource.action
 */

export const PERMISSIONS = {
  /* =====================================================
     DASHBOARD
  ===================================================== */
  DASHBOARD_VIEW: 'dashboard.view',

  /* =====================================================
     STUDENTS
  ===================================================== */
  STUDENTS_VIEW: 'students.view',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_EDIT: 'students.edit',
  STUDENTS_DELETE: 'students.delete',
  STUDENTS_EXPORT: 'students.export',

  /* =====================================================
     ADMISSIONS (Cusub)
  ===================================================== */
  ADMISSIONS_VIEW: 'admissions.view',
  ADMISSIONS_CREATE: 'admissions.create',
  ADMISSIONS_EDIT: 'admissions.edit',
  ADMISSIONS_DELETE: 'admissions.delete',
  ADMISSIONS_APPROVE: 'admissions.approve',

  /* =====================================================
     PARENTS
  ===================================================== */
  PARENTS_VIEW: 'parents.view',
  PARENTS_CREATE: 'parents.create',
  PARENTS_EDIT: 'parents.edit',
  PARENTS_DELETE: 'parents.delete',

  /* =====================================================
     TEACHERS
  ===================================================== */
  TEACHERS_VIEW: 'teachers.view',
  TEACHERS_CREATE: 'teachers.create',
  TEACHERS_EDIT: 'teachers.edit',
  TEACHERS_DELETE: 'teachers.delete',

  /* =====================================================
     CLASSES
  ===================================================== */
  CLASSES_VIEW: 'classes.view',
  CLASSES_CREATE: 'classes.create',
  CLASSES_EDIT: 'classes.edit',
  CLASSES_DELETE: 'classes.delete',

  /* =====================================================
     SUBJECTS / COURSES
  ===================================================== */
  SUBJECTS_VIEW: 'subjects.view',
  SUBJECTS_CREATE: 'subjects.create',
  SUBJECTS_EDIT: 'subjects.edit',
  SUBJECTS_DELETE: 'subjects.delete',

  /* =====================================================
     ATTENDANCE
  ===================================================== */
  ATTENDANCE_VIEW: 'attendance.view',
  ATTENDANCE_MARK: 'attendance.mark',
  ATTENDANCE_EDIT: 'attendance.edit',
  ATTENDANCE_DELETE: 'attendance.delete',
  ATTENDANCE_REPORT: 'attendance.report',

  /* =====================================================
     EXAMS
  ===================================================== */
  EXAMS_VIEW: 'exams.view',
  EXAMS_CREATE: 'exams.create',
  EXAMS_EDIT: 'exams.edit',
  EXAMS_DELETE: 'exams.delete',

  /* =====================================================
     EXAM RESULTS / GRADES
  ===================================================== */
  RESULTS_VIEW: 'results.view',
  RESULTS_ENTER: 'results.enter',
  RESULTS_EDIT: 'results.edit',
  RESULTS_DELETE: 'results.delete',
  RESULTS_APPROVE: 'results.approve',
  RESULTS_PUBLISH: 'results.publish',

  /* =====================================================
     FEES
  ===================================================== */
  FEES_VIEW: 'fees.view',
  FEES_CREATE: 'fees.create',
  FEES_EDIT: 'fees.edit',
  FEES_DELETE: 'fees.delete',

  /* =====================================================
     PAYMENTS
  ===================================================== */
  PAYMENTS_VIEW: 'payments.view',
  PAYMENTS_CREATE: 'payments.create',
  PAYMENTS_EDIT: 'payments.edit',
  PAYMENTS_REFUND: 'payments.refund',
  PAYMENTS_VOID: 'payments.void',

  /* =====================================================
     INVOICES / RECEIPTS
  ===================================================== */
  INVOICES_VIEW: 'invoices.view',
  INVOICES_CREATE: 'invoices.create',
  INVOICES_EDIT: 'invoices.edit',
  INVOICES_VOID: 'invoices.void',

  RECEIPTS_VIEW: 'receipts.view',
  RECEIPTS_PRINT: 'receipts.print',

  /* =====================================================
     REPORTS & FINANCIAL REPORTS (Cusub)
  ===================================================== */
  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',
  FINANCIAL_REPORTS_VIEW: 'financial_reports.view',
  FINANCIAL_REPORTS_EXPORT: 'financial_reports.export',

  /* =====================================================
     AI INSIGHTS (Cusub)
  ===================================================== */
  AI_INSIGHTS_VIEW: 'ai_insights.view',

  /* =====================================================
     STAFF
  ===================================================== */
  STAFF_VIEW: 'staff.view',
  STAFF_CREATE: 'staff.create',
  STAFF_EDIT: 'staff.edit',
  STAFF_DELETE: 'staff.delete',
  STAFF_ASSIGN_ROLE: 'staff.assign_role',

  /* =====================================================
     BRANCHES
  ===================================================== */
  BRANCHES_VIEW: 'branches.view',
  BRANCHES_CREATE: 'branches.create',
  BRANCHES_EDIT: 'branches.edit',
  BRANCHES_DELETE: 'branches.delete',

  /* =====================================================
     CALENDAR
  ===================================================== */
  CALENDAR_VIEW: 'calendar.view',
  CALENDAR_CREATE: 'calendar.create',
  CALENDAR_EDIT: 'calendar.edit',
  CALENDAR_DELETE: 'calendar.delete',

  /* =====================================================
     TIMETABLE / SCHEDULE
  ===================================================== */
  TIMETABLE_VIEW: 'timetable.view',
  TIMETABLE_CREATE: 'timetable.create',
  TIMETABLE_EDIT: 'timetable.edit',
  TIMETABLE_DELETE: 'timetable.delete',

  /* =====================================================
     NOTIFICATIONS
  ===================================================== */
  NOTIFICATIONS_VIEW: 'notifications.view',
  NOTIFICATIONS_SEND: 'notifications.send',

  /* =====================================================
     SCHOOL SETTINGS
  ===================================================== */
  SETTINGS_VIEW: 'settings.view',
  SETTINGS_EDIT: 'settings.edit',

  /* =====================================================
     ROLES & PERMISSIONS
  ===================================================== */
  ROLES_VIEW: 'roles.view',
  ROLES_MANAGE: 'roles.manage',

  PERMISSIONS_VIEW: 'permissions.view',
  PERMISSIONS_MANAGE: 'permissions.manage',

  /* =====================================================
     AUDIT LOG
  ===================================================== */
  AUDIT_LOG_VIEW: 'audit_log.view',
} as const;

export type Permission =
  (typeof PERMISSIONS)[keyof typeof PERMISSIONS];