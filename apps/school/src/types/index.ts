export type AppLanguage = "en" | "so" | "am";
export type AppTheme = "light" | "dark";

export interface SchoolInfo {
  school_name?: string | null;
  name?: string | null;
  logo_url?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  exam_ticket_settings?: Record<string, any> | null;
  school_settings?: Record<string, any> | null;
}

export interface SchoolBranch {
  id?: string | null;
  branch_name?: string | null;
  name?: string | null;
}

export interface SchoolClass {
  id?: string | null;
  class_name?: string | null;
  grade?: string | number | null;
  room?: string | null;
}

export interface Exam {
  id?: string | null;
  exam_name?: string | null;
  name?: string | null;
  exam_code?: string | null;
  exam_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  duration_minutes?: number | string | null;
  room?: string | null;
  academic_year?: string | null;
  term?: string | null;
  max_marks?: number | string | null;
  passing_marks?: number | string | null;
  instructions?: string | string[] | null;
  created_at?: string | null;
  created_by?: string | null;
  created_by_name?: string | null;
  subjects?: { subject_name?: string | null; name?: string | null } | null;
}

export interface StudentWithRelations {
  id?: string | null;
  first_name?: string | null;
  middle_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  admission_number?: string | null;
  student_id?: string | null;
  gender?: string | null;
  date_of_birth?: string | null;
  photo_url?: string | null;
  classInfo?: SchoolClass | null;
  branchInfo?: SchoolBranch | null;
  classes?: SchoolClass | null;
  school_branches?: SchoolBranch | null;
}

export interface ExamTicketProps {
  student?: StudentWithRelations | null;
  school?: SchoolInfo | null;
  branch?: SchoolBranch | null;
  exam?: Exam | null;
  classInfo?: SchoolClass | null;
  language?: AppLanguage;
  theme?: AppTheme;
  qrData?: string;
}

export interface ExamTicketProps {
  student?: StudentWithRelations | null;
  school?: SchoolInfo | null;
  branch?: SchoolBranch | null;
  exam?: Exam | null;
  classInfo?: SchoolClass | null;
  language?: AppLanguage;
  theme?: AppTheme;
  qrData?: string;
  qrUrl?: string | null;
  t?: any;
}