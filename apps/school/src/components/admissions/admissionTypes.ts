export type AppLanguage = "so" | "en" | "am";

export type AppTheme = "light" | "dark";

export type AdmissionPrintMode = "id-card" | "exam-ticket" | "both";

export interface SchoolInfo {
  id: string;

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

  branch_name?: string | null;

  /**
   * Custom colors for Student ID Cards.
   * Each school can have its own ID card branding.
   */
  id_card_settings?: {
    primaryColor?: string;
    primaryDarkColor?: string;
    primaryLightColor?: string;
    accentColor?: string;
    borderColor?: string;
    fontColor?: string;
    mutedColor?: string;
    footerColor?: string;
    backgroundColor?: string;

    /**
     * Allows adding future ID card settings
     * without breaking this type.
     */
    [key: string]: any;
  };
}

export interface SchoolBranch {
  id: string;

  school_id: string;

  branch_name: string;

  branch_code?: string | null;

  phone?: string | null;

  email?: string | null;

  manager_name?: string | null;

  address?: string | null;

  city?: string | null;

  location?: string | null;

  status?: string | null;
}

export interface Student {
  id: string;

  school_id: string;

  user_id?: string | null;

  parent_id?: string | null;

  admission_number?: string | null;

  student_id?: string | null;

  first_name: string;

  second_name?: string | null;

  last_name: string;

  gender?: string | null;

  date_of_birth?: string | null;

  email?: string | null;

  phone?: string | null;

  address?: string | null;

  blood_group?: string | null;

  photo_url?: string | null;

  admission_date?: string | null;

  status?: string | null;

  school_branch_id?: string | null;

  created_at?: string | null;

  updated_at?: string | null;
}

export interface SchoolClass {
  id: string;

  school_id: string;

  class_name: string;

  grade?: string | null;

  section?: string | null;

  room?: string | null;

  capacity?: number | null;

  class_teacher?: string | null;

  school_branch_id?: string | null;

  status?: string | null;
}

export interface Exam {
  id: string;

  school_id?: string | null;

  school_branch_id?: string | null;

  exam_name?: string | null;

  exam_type?: string | null;

  exam_date?: string | null;

  academic_year?: string | null;

  term?: string | null;

  grade?: string | null;

  class_name?: string | null;

  subject?: string | null;

  teacher?: string | null;

  duration?: string | null;

  duration_minutes?: number | null;

  room?: string | null;

  max_marks?: number | null;

  passing_marks?: number | null;

  instructions?: string | null;

  description?: string | null;

  exam_code?: string | null;

  class_id?: string | null;

  subject_id?: string | null;

  teacher_id?: string | null;

  start_time?: string | null;

  end_time?: string | null;
}

export interface StudentWithRelations extends Student {
  school?: SchoolInfo | null;

  branch?: SchoolBranch | null;

  branchInfo?: SchoolBranch | null;

  classInfo?: SchoolClass | null;
}

export interface StudentIdCardProps {
  student: StudentWithRelations;

  school: SchoolInfo;

  branch?: SchoolBranch | null;

  classInfo?: SchoolClass | null;

  language?: AppLanguage;

  theme?: AppTheme;

  qrUrl?: string | null;

  qrData?: string;
}

export interface ExamTicketProps {
  student: StudentWithRelations;

  school: SchoolInfo;

  branch?: SchoolBranch | null;

  exam?: Exam | null;

  classInfo?: SchoolClass | null;

  language?: AppLanguage;

  theme?: AppTheme;

  qrUrl?: string | null;

  qrData?: string;
}

export interface AdmissionPrintAreaProps {
  mode: AdmissionPrintMode;

  student: StudentWithRelations;

  school: SchoolInfo;

  branch?: SchoolBranch | null;

  classInfo?: SchoolClass | null;

  exam?: Exam | null;

  language?: AppLanguage;

  theme?: AppTheme;

  qrUrl?: string | null;

  qrData?: string;

  autoPrint?: boolean;
}