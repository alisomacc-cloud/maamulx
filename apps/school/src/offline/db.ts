
import Dexie, { Table } from "dexie";

import { SyncQueueItem } from "./types";

/* =========================================================
   LOCAL TYPES
========================================================= */

/* =========================================================
   STUDENT
========================================================= */

export interface LocalStudent {
  id: string;
  school_id: string;
  branch_id?: string | null;
  first_name?: string;
  last_name?: string;
  admission_number?: string;
  data: Record<string, any>;
  updated_at: string;
  cached_at: string;
}

/* =========================================================
   TEACHER
========================================================= */

export interface LocalTeacher {
  id: string;
  school_id: string;
  branch_id?: string | null;
  data: Record<string, any>;
  updated_at: string;
  cached_at: string;
}

/* =========================================================
   ATTENDANCE
========================================================= */

export interface LocalAttendance {
  id: string;
  school_id: string;
  branch_id?: string | null;
  student_id: string;
  attendance_date: string;
  status: string;
  data: Record<string, any>;
  updated_at: string;
  cached_at: string;
}

/* =========================================================
   BRANCH
========================================================= */

export interface LocalBranch {
  id: string;
  school_id: string;
  branch_name: string;
  branch_code?: string | null;
  status?: string | null;
  timezone?: string | null;
  currency?: string | null;
  data: Record<string, any>;
  created_at: string;
  updated_at: string;
  cached_at: string;
}

/* =========================================================
   SCHOOL PROFILE
   Mirrors public.schools
========================================================= */

export interface LocalSchoolProfile {
  id: string;
  business_id: string;
  school_name: string;
  school_code?: string | null;
  principal_name?: string | null;
  email?: string | null;
  phone?: string | null;
  logo_url?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  academic_year?: string | null;
  timezone?: string | null;
  currency?: string | null;
  status?: string | null;
  school_type?: string | null;
  created_at?: string;
  updated_at?: string;
  cached_at: string;
  [key: string]: any;
}

/* =========================================================
   SCHOOL SETTINGS
   Mirrors public.school_settings
========================================================= */

export interface LocalSchoolSettings {
  id: string;
  school_id: string;
  logo_url?: string | null;
  favicon_url?: string | null;
  calendar_system: "ethiopian" | "gregorian";
  academic_year?: string | null;
  current_term?: string | null;
  id_card_settings?: Record<string, any>;
  exam_ticket_settings?: Record<string, any>;
  grade_report_settings?: Record<string, any>;
  document_settings?: Record<string, any>;
  settings?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
  cached_at: string;
  [key: string]: any;
}

/* =========================================================
   CLASS
   Mirrors public.classes
========================================================= */

export interface LocalClass {
  id: string;
  school_id: string;
  branch_id?: string | null;
  class_name?: string | null;
  grade?: string | number | null;
  section?: string | null;
  room?: string | null;
  capacity?: number | null;
  class_teacher?: string | null;
  status?: string | null;
  created_at?: string;
  updated_at?: string;
  cached_at: string;
  data: Record<string, any>;
  [key: string]: any;
}

/* =========================================================
   STUDENT CLASS RELATION
   Mirrors public.student_classes
========================================================= */

export interface LocalStudentClass {
  id: string;
  student_id: string;
  class_id: string;
  school_id: string;
  branch_id?: string | null;
  academic_year?: string | null;
  status?: string | null;
  assigned_at?: string | null;
  created_at?: string;
  updated_at?: string;
  cached_at: string;
  data: Record<string, any>;
  [key: string]: any;
}

/* =========================================================
   PARENT
   Lightweight offline cache for Student page
========================================================= */

export interface LocalParent {
  id: string;
  school_id: string;
  branch_id?: string | null;
  data: Record<string, any>;
  created_at?: string;
  updated_at?: string;
  cached_at: string;
  [key: string]: any;
}

/* =========================================================
   AUTH CACHE
   OFFLINE SESSION & PERMISSIONS
========================================================= */

export interface LocalAuthCache {
  key: string;
  user: any;
  role: string | null;
  permissions?: string[];
  updated_at: string;
}

/* =========================================================
   REPORTS CACHE
   Read-only offline snapshot for Reports page
========================================================= */

export interface LocalReportCache {
  id: string;

  school_id: string;

  user_id: string;

  role: "owner" | "manager";

  branch_id?: string | null;

  data: Record<string, any>;

  updated_at: string;

  cached_at: string;
}

/* =========================================================
   DATABASE
========================================================= */

export class MaamulXDatabase extends Dexie {

  /* -------------------------------------------------------
     EXISTING TABLES
  ------------------------------------------------------- */

  students!: Table<LocalStudent, string>;

  teachers!: Table<LocalTeacher, string>;

  attendance!: Table<LocalAttendance, string>;

  branches!: Table<LocalBranch, string>;

  schools!: Table<LocalSchoolProfile, string>;

  schoolSettings!: Table<LocalSchoolSettings, string>;

  syncQueue!: Table<SyncQueueItem, number>;

  authCache!: Table<LocalAuthCache, string>;

  /* -------------------------------------------------------
     NEW REUSABLE OFFLINE TABLES
  ------------------------------------------------------- */

  classes!: Table<LocalClass, string>;

  studentClasses!: Table<LocalStudentClass, string>;

  parents!: Table<LocalParent, string>;

  /* -------------------------------------------------------
     REPORTS OFFLINE TABLE
  ------------------------------------------------------- */

  reports!: Table<LocalReportCache, string>;

  /* -------------------------------------------------------
     EXAMS OFFLINE CACHE (VERSION 8)
  ------------------------------------------------------- */
  exams!: Table<any, string>;
  examPapers!: Table<any, string>;
  examInvigilators!: Table<any, string>;
  subjects!: Table<any, string>;
  teacherSubjectAssignments!: Table<any, string>;

  constructor() {

    super("maamulx_school");

    /* =====================================================
       VERSION 1
       Original database
    ===================================================== */

    this.version(1).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at",

      teachers:
        "id, school_id, branch_id, updated_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, createdAt, updatedAt",

    });

    /* =====================================================
       VERSION 2
       Adds Branches
    ===================================================== */

    this.version(2).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at",

      teachers:
        "id, school_id, branch_id, updated_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, createdAt, updatedAt",

    });

    /* =====================================================
       VERSION 3
       Adds AuthCache
    ===================================================== */

    this.version(3).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at",

      teachers:
        "id, school_id, branch_id, updated_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, createdAt, updatedAt",

      authCache:
        "key, updated_at",

    });

    /* =====================================================
       VERSION 4
       Adds School Settings
    ===================================================== */

    this.version(4).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at",

      teachers:
        "id, school_id, branch_id, updated_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, createdAt, updatedAt",

      authCache:
        "key, updated_at",

      schoolSettings:
        "id, school_id, updated_at, cached_at",

    });

    /* =====================================================
       VERSION 5
       Adds School Profile
    ===================================================== */

    this.version(5).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at",

      teachers:
        "id, school_id, branch_id, updated_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at",

      schools:
        "id, business_id, school_code, status, updated_at, cached_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, createdAt, updatedAt",

      authCache:
        "key, updated_at",

      schoolSettings:
        "id, school_id, updated_at, cached_at",

    });

    /* =====================================================
       VERSION 6
       Reusable Academic Offline Cache

       Adds:
       - classes
       - studentClasses
       - parents

       IMPORTANT:
       Existing tables and data are preserved.
    ===================================================== */

    this.version(6).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at, cached_at",

      teachers:
        "id, school_id, branch_id, updated_at, cached_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at, cached_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at, cached_at",

      schools:
        "id, business_id, school_code, status, updated_at, cached_at",

      schoolSettings:
        "id, school_id, updated_at, cached_at",

      classes:
        "id, school_id, branch_id, class_name, grade, section, status, created_at, updated_at, cached_at",

      studentClasses:
        "id, student_id, class_id, school_id, branch_id, academic_year, status, created_at, updated_at, cached_at",

      parents:
        "id, school_id, branch_id, created_at, updated_at, cached_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, operation, createdAt, updatedAt",

      authCache:
        "key, updated_at",

    });

    /* =====================================================
       VERSION 7
       Adds Reports Offline Cache

       Reports are read-only cached snapshots.
       They do NOT use the syncQueue.

       Cache is separated by:
       - school_id
       - user_id
       - role
       - branch_id
    ===================================================== */

    this.version(7).stores({

      students:
        "id, school_id, branch_id, admission_number, updated_at, cached_at",

      teachers:
        "id, school_id, branch_id, updated_at, cached_at",

      attendance:
        "id, school_id, branch_id, student_id, attendance_date, updated_at, cached_at",

      branches:
        "id, school_id, branch_code, status, created_at, updated_at, cached_at",

      schools:
        "id, business_id, school_code, status, updated_at, cached_at",

      schoolSettings:
        "id, school_id, updated_at, cached_at",

      classes:
        "id, school_id, branch_id, class_name, grade, section, status, created_at, updated_at, cached_at",

      studentClasses:
        "id, student_id, class_id, school_id, branch_id, academic_year, status, created_at, updated_at, cached_at",

      parents:
        "id, school_id, branch_id, created_at, updated_at, cached_at",

      syncQueue:
        "++id, entity, recordId, schoolId, branchId, status, operation, createdAt, updatedAt",

      authCache:
        "key, updated_at",

      reports:
        "id, school_id, user_id, role, branch_id, cached_at",

    });

    /* =====================================================
       VERSION 8
       Exam management offline cache.
       Existing stores are repeated unchanged so existing
       data is preserved during the Dexie upgrade.
    ===================================================== */

    this.version(8).stores({
      students: "id, school_id, branch_id, admission_number, updated_at, cached_at",
      teachers: "id, school_id, branch_id, updated_at, cached_at",
      attendance: "id, school_id, branch_id, student_id, attendance_date, updated_at, cached_at",
      branches: "id, school_id, branch_code, status, created_at, updated_at, cached_at",
      schools: "id, business_id, school_code, status, updated_at, cached_at",
      schoolSettings: "id, school_id, updated_at, cached_at",
      classes: "id, school_id, branch_id, class_name, grade, section, status, created_at, updated_at, cached_at",
      studentClasses: "id, student_id, class_id, school_id, branch_id, academic_year, status, created_at, updated_at, cached_at",
      parents: "id, school_id, branch_id, created_at, updated_at, cached_at",
      syncQueue: "++id, entity, recordId, schoolId, branchId, status, operation, createdAt, updatedAt",
      authCache: "key, updated_at",
      reports: "id, school_id, user_id, role, branch_id, cached_at",
      exams: "id, school_id, school_branch_id, exam_date, academic_year, grade, subject_id, teacher_id, cached_at",
      examPapers: "id, exam_id, teacher_id, status, submitted_at, cached_at",
      examInvigilators: "id, exam_id, class_id, teacher_id, cached_at",
    });

    /* =====================================================
       VERSION 9
       Adds offline lookups required by Exam Management.
       Existing stores and records remain unchanged.
    ===================================================== */

    this.version(9).stores({
      students: "id, school_id, branch_id, admission_number, updated_at, cached_at",
      teachers: "id, school_id, branch_id, updated_at, cached_at",
      attendance: "id, school_id, branch_id, student_id, attendance_date, updated_at, cached_at",
      branches: "id, school_id, branch_code, status, created_at, updated_at, cached_at",
      schools: "id, business_id, school_code, status, updated_at, cached_at",
      schoolSettings: "id, school_id, updated_at, cached_at",
      classes: "id, school_id, branch_id, class_name, grade, section, status, created_at, updated_at, cached_at",
      studentClasses: "id, student_id, class_id, school_id, branch_id, academic_year, status, created_at, updated_at, cached_at",
      parents: "id, school_id, branch_id, created_at, updated_at, cached_at",
      syncQueue: "++id, entity, recordId, schoolId, branchId, status, operation, createdAt, updatedAt",
      authCache: "key, updated_at",
      reports: "id, school_id, user_id, role, branch_id, cached_at",
      exams: "id, school_id, school_branch_id, exam_date, academic_year, grade, subject_id, teacher_id, cached_at",
      examPapers: "id, exam_id, teacher_id, status, submitted_at, cached_at",
      examInvigilators: "id, exam_id, class_id, teacher_id, cached_at",
      subjects: "id, school_id, school_branch_id, subject_name, cached_at",
      teacherSubjectAssignments: "id, school_id, school_branch_id, teacher_id, subject_id, class_id, cached_at",
    });

  }
}

/* =========================================================
   SINGLE DATABASE INSTANCE
========================================================= */

export const db = new MaamulXDatabase();
