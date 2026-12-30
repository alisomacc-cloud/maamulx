
export type AppLanguage = "so" | "en" | "am";
export type Language = AppLanguage;

export type AppTheme = "light" | "dark";

export type AdmissionPrintMode = "id-card" | "exam-ticket" | "both";
export type DocumentType = "id" | "exam";

// ============================================================
// SCHOOL INFORMATION
// ============================================================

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
    [key: string]: any;
  };
}

export type School = SchoolInfo;

// ============================================================
// SCHOOL BRANCH
// ============================================================

export interface SchoolBranch {
  id: string;
  school_id?: string;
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

export type Branch = SchoolBranch;

// ============================================================
// STUDENT
// ============================================================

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
  issue_date?: string | null;
  status?: string | null;
  school_branch_id?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

// ============================================================
// SCHOOL CLASS
// ============================================================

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

// ============================================================
// STUDENT CLASS
// ============================================================

export interface StudentClass {
  id: string;
  student_id: string;
  class_id: string;
  academic_year?: string | null;
  school_branch_id?: string | null;
  status?: string | null;
  assigned_at?: string | null;
}

// ============================================================
// EXAM
// ============================================================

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

// ============================================================
// STUDENT RELATIONS
// ============================================================

export interface StudentWithRelations extends Student {
  school?: SchoolInfo | null;
  branch?: SchoolBranch | null;
  branchInfo?: SchoolBranch | null;
  classInfo?: SchoolClass | null;
}

export type StudentWithClass = StudentWithRelations;

// ============================================================
// ADMISSION TRANSLATIONS
// ============================================================

export interface AdmissionTranslation {
  documentCenter: string;
  title: string;
  subtitle: string;
  students: string;
  classes: string;
  selected: string;
  studentIdCards: string;
  studentIdDescription: string;
  examTickets: string;
  examTicketDescription: string;
  search: string;
  allClasses: string;
  allBranches: string;
  selectExam: string;
  selectAll: string;
  clear: string;
  printIdCards: string;
  printExamTickets: string;
  studentList: string;
  studentsFound: string;
  ready: string;
  student: string;
  studentId: string;
  class: string;
  branch: string;
  action: string;
  preview: string;
  noStudents: string;
  noStudentsDescription: string;
  officialDocument: string;
  studentIdCard: string;
  academicYear: string;
  dateOfBirth: string;
  section: string;
  gender: string;
  issueDate: string;
  scanVerify: string;
  officialIdentification: string;
  generatedBy: string;
  principal: string;
  poweredBy: string;
  schoolErp: string;
  candidate: string;
  examination: string;
  examinationEntry: string;
  ticketNumber: string;
  examDate: string;
  subject: string;
  room: string;
  duration: string;
  examinationTime: string;
  verifyTicket: string;
  instructions: string;
  studentSignature: string;
  principalOfficer: string;
  close: string;
  print: string;
  tryAgain: string;
  logoMissing: string;
  logoMissingDescription: string;
  openSettings: string;
  errorTitle: string;
  selectStudentFirst: string;
  selectExamFirst: string;
  mainBranch: string;
  notAssigned: string;
  roomNotAssigned: string;
  allSubjects: string;
  loadingTitle: string;
  loadingDescription: string;
}

// ============================================================
// STUDENT ID CARD PROPS
// ============================================================

export interface StudentIdCardProps {
  student: StudentWithRelations;
  school: SchoolInfo;
  branch?: SchoolBranch | null;
  classInfo?: SchoolClass | null;
  language?: AppLanguage;
  theme?: AppTheme;
  qrUrl?: string | null;
  qrData?: string;
  t?: AdmissionTranslation;
}

// ============================================================
// EXAM TICKET PROPS
// ============================================================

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

// ============================================================
// ADMISSION PRINT AREA PROPS
// ============================================================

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
