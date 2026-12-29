export type AppLanguage = "en" | "so" | "am";
export type AppTheme = "light" | "dark";

export interface SchoolInfo {
  school_name?: string;
  name?: string;
  logo_url?: string;
  address?: string;
  phone?: string;
  email?: string;
  exam_ticket_settings?: Record<string, any>;
  school_settings?: Record<string, any>;
}

export interface SchoolBranch {
  id?: string;
  branch_name?: string;
  name?: string;
}

export interface SchoolClass {
  id?: string;
  class_name?: string;
  grade?: string | number;
  room?: string;
}

export interface Exam {
  id?: string;
  exam_name?: string;
  name?: string;
  exam_code?: string;
  exam_date?: string;
  start_time?: string;
  end_time?: string;
  duration_minutes?: number | string;
  room?: string;
  academic_year?: string;
  term?: string;
  max_marks?: number | string;
  passing_marks?: number | string;
  instructions?: string | string[];
  created_at?: string;
  created_by?: string;
  created_by_name?: string;
  subjects?: { subject_name?: string; name?: string };
}

export interface StudentWithRelations {
  id?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  full_name?: string;
  admission_number?: string;
  student_id?: string;
  gender?: string;
  date_of_birth?: string;
  photo_url?: string;
  classInfo?: SchoolClass;
  branchInfo?: SchoolBranch;
  classes?: SchoolClass;
  school_branches?: SchoolBranch;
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