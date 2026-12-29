import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Lock,
  Printer,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  X,
} from "lucide-react";

import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { supabase } from "../lib/supabase";

/* =========================================================
   TYPES (MATCHED TO DB SCHEMA)
========================================================= */

type Status = "draft" | "submitted" | "approved" | "published" | "locked";
type ReportScope = "section" | "grade";
type ReportPeriod = "sem1" | "sem2" | "annual";
type WorkspaceTab =
  | "overview"
  | "broadsheet"
  | "semester"
  | "atrisk"
  | "reports";
type StudentQuickFilter = "all" | "top" | "passed" | "failed" | "incomplete";
type AtRiskCategory = "all" | "failed_avg" | "failed_subject" | "watch_subject" | "missing_work";

interface Exam {
  id: string;
  school_id: string;
  exam_name: string;
  exam_type?: string | null;
  exam_date?: string | null;
  school_branch_id?: string | null;
  academic_year?: string | null;
  term?: string | null;
  grade?: string | null;
  max_marks: number;
  passing_marks?: number | null;
  results_published?: boolean;
  class_id?: string | null;
  subject_id: string;
  teacher_id?: string | null;
  results_status?: string | null;
  assessment_structure_id?: string | null;
  assessment_semester?: number | null;
}

interface Student {
  id: string;
  school_id: string;
  admission_number?: string | null;
  first_name: string;
  last_name: string;
  second_name?: string | null;
  status?: string | null;
}

interface ExamResult {
  id: string;
  school_id?: string | null;
  exam_id: string;
  student_id: string;
  subject_id: string;
  marks: number | null;
  grade?: string | null;
  remarks?: string | null;
  percentage?: number | null;
  result_status: Status;
  is_absent?: boolean;
  is_excused?: boolean;
  rank?: number | null;
  entered_by?: string | null;
  updated_by?: string | null;
}

interface Assignment {
  id: string;
  class_id: string;
  subject_id: string;
  academic_year?: string | null;
  school_branch_id?: string | null;
}

interface ClassInfo {
  id: string;
  class_name: string;
  grade?: string | null;
  section?: string | null;
  school_branch_id?: string | null;
}

interface SchoolBranch {
  id: string;
  branch_name: string;
}

interface SubjectInfo {
  id: string;
  subject_name: string;
  subject_code?: string | null;
}

interface GradeSubjectLink {
  id?: string;
  school_id: string;
  grade: string;
  subject_id: string;
}

interface AssessmentComponentRow {
  id: string;
  structure_id?: string;
  component_name: string;
  component_code?: string | null;
  max_marks: number;
  sort_order: number;
}

interface StudentAssessmentScoreRow {
  id?: string;
  school_id: string;
  structure_id: string;
  component_id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  semester: number;
  marks: number | null;
  is_absent: boolean;
  is_excused: boolean;
  result_status: Status;
  remarks?: string | null;
}

interface GradeScaleRow {
  id: string;
  grade_label: string;
  min_percentage: number;
  max_percentage: number;
  grade_description?: string | null;
  sort_order: number;
}

interface Membership {
  student_id: string;
  class_id: string;
}

interface SubjectBreakdownItem {
  subject: SubjectInfo;
  compDetails: Array<{
    component: AssessmentComponentRow;
    filled: boolean;
    marks: number | null;
    isAbsent: boolean;
    isExcused: boolean;
  }>;
  filledCount: number;
  totalComponents: number;
  missingComponents: Array<{
    component: AssessmentComponentRow;
    filled: boolean;
    marks: number | null;
    isAbsent: boolean;
    isExcused: boolean;
  }>;
  enteredMarksSum: number;
  pct: number | null;
  gradeLabel: string;
}

interface StudentGradeMatrixItem {
  student: Student;
  className: string;
  subjectBreakdowns: SubjectBreakdownItem[];
  totalFilledSlots: number;
  totalPossibleSlots: number;
  totalMissingSlots: number;
  overallAvg: number | null;
  overallGrade: string;
  sem1Total: number;
  sem1SubjectsCount: number;
  sem1Avg: number | null;
  sem2Total: number;
  sem2SubjectsCount: number;
  sem2Avg: number | null;
  annualAvg: number | null;
  annualGrade: string;
}

interface BroadsheetSubjectCell {
  subjectId: string;
  marks: number | null;
  maxMarks: number;
  pct: number | null;
  isAbsent: boolean;
  isExcused: boolean;
  status: Status | null;
  isFailedSubject: boolean;
}

interface BroadsheetRow {
  student: Student;
  className: string;
  cells: Record<string, BroadsheetSubjectCell>;
  totalEarned: number;
  totalPossible: number;
  subjectsTaken: number;
  expectedSubjects: number;
  missingSubjectsCount: number;
  missingSubjectNames: string[];
  failedSubjectNames: string[];
  atRiskSubjects: { name: string; pct: number }[];
  averagePct: number | null;
  gradeLabel: string;
  passed: boolean | null;
  failedSubjectsCount: number;
  rank: number | null;
}

interface MidtermStudentSummary {
  student: Student;
  className: string;
  earned: number;
  maxPossible: number;
  subjectsCount: number;
  avgPct: number;
  passed: boolean;
}

/* =========================================================
   CONSTANTS + HELPERS
========================================================= */

const CACHE_KEY = "maamulx_exam_results_cache_v6";
const PROFILE_CACHE_KEY = "maamulx_exam_results_profile_v1";

const STATUS_ORDER: Status[] = [
  "draft",
  "submitted",
  "approved",
  "published",
  "locked",
];

const statusRank = (status?: string | null) =>
  Math.max(0, STATUS_ORDER.indexOf((status as Status) || "draft"));

const minStatus = (list: (string | null | undefined)[]): Status =>
  list.length ? STATUS_ORDER[Math.min(...list.map(statusRank))] : "draft";

const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveStored = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Local cache could not be saved:", error);
  }
};

const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"]/g,
    (c) =>
      (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<
          string,
          string
        >
      )[c]
  );

/* =========================================================
   TRANSLATIONS
========================================================= */

const translations: Record<string, Record<string, string>> = {
  en: {
    title: "Results Intelligence Center",
    subtitle:
      "School-wide exam analytics, section broadsheets, semester averages & official transcripts",
    students: "Students",
    entered: "Entered",
    average: "Average",
    selectExam: "Select examination",
    section: "Section",
    search: "Search student name, ID, or class...",
    sort: "Sort",
    defaultOrder: "Default order",
    nameAZ: "Name A–Z",
    marksHighLow: "Average: High to Low",
    marksLowHigh: "Average: Low to High",
    rankOrder: "Rank order",
    admission: "Admission No.",
    student: "Student Name",
    marks: "Marks",
    percentage: "Percentage",
    grade: "Grade",
    rank: "Rank",
    remarks: "Remarks",
    absent: "Absent",
    excused: "Excused",
    print: "Print Broadsheet",
    exportCsv: "Export CSV",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    noExams: "No examinations found.",
    noStudents: "No students found for this filter.",
    noSections: "No sections available for this filter.",
    noAssignments:
      "No examinations match your assigned classes and subjects.",
    loading: "Loading examination analytics...",
    offline: "Offline mode",
    online: "Online",
    error: "Something went wrong.",
    maxMarks: "Max marks",
    passingMarks: "Pass mark",
    examDate: "Exam date",
    class: "Class",
    subject: "Subject",
    status: "Status",
    all: "All",
    draft: "Draft",
    submittedStatus: "Submitted",
    approvedStatus: "Approved",
    publishedStatus: "Published",
    locked: "Locked",
    noPermission: "You do not have permission to access this page.",
    passed: "Passed",
    failed: "Failed",
    highest: "Highest",
    lowest: "Lowest",
    overviewTab: "School & Grade Overview",
    broadsheetTab: "Section Broadsheet",
    semesterTab: "Semester & Annual",
    atRiskTab: "At-Risk Students",
    examReportsTab: "Bulk Transcripts",
    printAllInSection: "Selected Scope Students",
    printAllInGrade: "All Sections in Grade",
    bulkReportsHint:
      "Generate and print Semester 1, Semester 2, or Annual academic reports dynamically based on your filter scope.",
    totalReportSheets: "Report Sheets Ready",
    sectionsIncluded: "Sections Included",
    preview: "Preview",
    complete: "Complete",
    missing: "Missing",
    close: "Close",
    assessmentSlotsFilled: "Assessment Slots Filled",
    missingAssessments: "Missing Assessments",
    semesterAverageGrade: "Semester Average / Grade",
    enteredLabel: "Entered",
    studentGradeReport: "Student Grade Report",
    academicYearSemester: "Academic Year / Semester",
    overallAverageGrade: "Overall Average / Grade",
    noAdmissionNumber: "No admission number",
    printSemester: "Print Semester",
    semesterLabel: "Semester",
    subjectLabel: "Subject",
    statusLabel: "Status",
    subjectsLabel: "Subjects",
    subjectsEnteredMissing: "Subjects (Entered / Missing)",
    assessmentFilled: "Assessment Filled",
    missingCount: "missing",
    gradeCourses: "Grade Courses",
    printSemesterOne: "Print Semester 1",
    printSemesterTwo: "Print Semester 2",
    printAnnual: "Print Annual (Sem 1 + Sem 2 Avg)",
    studentLabel: "Student",
    gradeLabel: "Grade",
  },
  so: {
    title: "Xarunta Falanqaynta Natiijooyinka",
    subtitle:
      "Falanqaynta imtixaanada dugsiga, broadsheet-ka fasallada, celceliska semester-ka iyo warbixinada rasmiga ah",
    students: "Ardayda",
    entered: "La geliyey",
    average: "Celceliska",
    selectExam: "Dooro imtixaan",
    section: "Qayb",
    search: "Raadi magaca ardayga, ID, ama fasal...",
    sort: "Kala saar",
    defaultOrder: "Sida caadiga ah",
    nameAZ: "Magac A–Z",
    marksHighLow: "Celceliska: Sare ilaa Hoose",
    marksLowHigh: "Celceliska: Hoose ilaa Sare",
    rankOrder: "Kala horraynta kaalinta",
    admission: "Lambarka Ardayga",
    student: "Magaca Ardayga",
    marks: "Dhibcaha",
    percentage: "Boqolleyda",
    grade: "Darajada",
    rank: "Kaalinta",
    remarks: "Faallo",
    absent: "Maqan",
    excused: "Cudur-daar",
    print: "Daabac Jadwalka Dhibcaha",
    exportCsv: "Dhoofi CSV",
    refresh: "Cusboonaysii",
    refreshing: "Waa la cusboonaysiinayaa...",
    noExams: "Wax imtixaan ah lama helin.",
    noStudents: "Filter-kan arday lagama helin.",
    noSections: "Filter-kan section laguma helin.",
    noAssignments:
      "Imtixaan ku habboon fasallada iyo maaddooyinka laguu xilsaaray lama helin.",
    loading: "Waxaa la soo rarayaa xogta natiijooyinka...",
    offline: "Internet ma jiro",
    online: "Internet waa jiraa",
    error: "Khalad ayaa dhacay.",
    maxMarks: "Ugu badan",
    passingMarks: "Dhibcaha Gudubka",
    examDate: "Taariikhda",
    class: "Fasal",
    subject: "Maaddo",
    status: "Xaalad",
    all: "Dhammaan",
    draft: "Qabyo",
    submittedStatus: "La gudbiyey",
    approvedStatus: "La ansixiyey",
    publishedStatus: "La daabacay",
    locked: "Xiran",
    noPermission: "Ma lihid oggolaanshaha boggan.",
    passed: "Gudbay",
    failed: "Dhacay",
    highest: "Ugu sarreeya",
    lowest: "Ugu hooseeya",
    overviewTab: "Guudmarka Dugsiga & Heerarka",
    broadsheetTab: "Jadwalka Dhibcaha ee Qaybta",
    semesterTab: "Semester & Sanadlaha",
    atRiskTab: "Ardayda Khatarta Ku Jira",
    examReportsTab: "Daabacaadda Warbixinada",
    printAllInSection: "Ardayda Xulashada Hadda",
    printAllInGrade: "Dhammaan Sections-ka Grade-ka",
    bulkReportsHint:
      "Hal mar daabac warbixinta Semester 1, Semester 2, ama Annual ee ku xiran xulashadaada hadda.",
    totalReportSheets: "Warbixinada Diyaarsan",
    sectionsIncluded: "Sections-ka Ku Jira",
    preview: "Hordhac",
    complete: "Dhammaystiran",
    missing: "Dhiman",
    close: "Xir",
    assessmentSlotsFilled: "Qiimaymaha la geliyey",
    missingAssessments: "Qiimaymaha dhiman",
    semesterAverageGrade: "Celceliska / Darajada Semester-ka",
    enteredLabel: "La geliyey",
    studentGradeReport: "Warbixinta Darajada Ardayga",
    academicYearSemester: "Sanad-dugsiyeedka / Semester-ka",
    overallAverageGrade: "Celceliska Guud / Darajada",
    noAdmissionNumber: "Lambar arday ma jiro",
    printSemester: "Daabac Semester",
    semesterLabel: "Semester",
    subjectLabel: "Maaddo",
    statusLabel: "Xaalad",
    subjectsLabel: "Maaddooyin",
    subjectsEnteredMissing: "Maaddooyinka (La geliyey / Dhiman)",
    assessmentFilled: "Qiimaymaha la buuxiyey",
    missingCount: "way dhiman yihiin",
    gradeCourses: "Maaddooyinka Grade-ka",
    printSemesterOne: "Daabac Semester 1",
    printSemesterTwo: "Daabac Semester 2",
    printAnnual: "Daabac Sanadlaha (Celceliska Sem 1 + Sem 2)",
    studentLabel: "Arday",
    gradeLabel: "Heer",
  },
  am: {
    title: "የውጤት ትንተና ማዕከል",
    subtitle:
      "የትምህርት ቤት አጠቃላይ የፈተና ትንተና፣ የክፍል ብሮድሺት እና ሪፖርቶች",
    students: "ተማሪዎች",
    entered: "የገባ",
    average: "አማካይ",
    selectExam: "ፈተና ይምረጡ",
    section: "ሴክሽን",
    search: "ተማሪ ፈልግ...",
    sort: "ደርድር",
    defaultOrder: "ነባሪ ቅደም ተከተል",
    nameAZ: "ስም A–Z",
    marksHighLow: "አማካይ፡ ከፍተኛ ወደ ዝቅተኛ",
    marksLowHigh: "አማካይ፡ ዝቅተኛ ወደ ከፍተኛ",
    rankOrder: "የደረጃ ቅደም ተከተል",
    admission: "የተማሪ ቁጥር",
    student: "የተማሪ ስም",
    marks: "ነጥብ",
    percentage: "መቶኛ",
    grade: "ደረጃ",
    rank: "ደረጃ",
    remarks: "አስተያየት",
    absent: "ቀሪ",
    excused: "ምክንያት ያለው",
    print: "አትም",
    exportCsv: "CSV ላክ",
    refresh: "አድስ",
    refreshing: "በማደስ ላይ...",
    noExams: "ምንም ፈተና አልተገኘም።",
    noStudents: "በዚህ ማጣሪያ ተማሪ አልተገኘም።",
    noSections: "ሴክሽን አልተገኘም።",
    noAssignments: "ከተመደቡት ክፍሎች ጋር የሚዛመድ ፈተና የለም።",
    loading: "ውጤቶች በመጫን ላይ...",
    offline: "ኢንተርኔት የለም",
    online: "በይነመረብ አለ",
    error: "ስህተት ተፈጥሯል።",
    maxMarks: "ከፍተኛ ነጥብ",
    passingMarks: "ማለፊያ ነጥብ",
    examDate: "የፈተና ቀን",
    class: "ክፍል",
    subject: "ትምህርት",
    status: "ሁኔታ",
    all: "ሁሉም",
    draft: "ረቂቅ",
    submittedStatus: "የቀረበ",
    approvedStatus: "የጸደቀ",
    publishedStatus: "የታተመ",
    locked: "የተቆለፈ",
    noPermission: "ይህን ገጽ ለመጠቀም ፈቃድ የለዎትም።",
    passed: "አልፏል",
    failed: "ወድቋል",
    highest: "ከፍተኛ",
    lowest: "ዝቅተኛ",
    overviewTab: "አጠቃላይ እይታ",
    broadsheetTab: "የክፍል ብሮድሺት",
    semesterTab: "ሴሚስተር እና ዓመታዊ",
    atRiskTab: "አደጋ ላይ ያሉ ተማሪዎች",
    examReportsTab: "የፈተና ሪፖርቶች",
    printAllInSection: "የተመረጠው ወሰን ተማሪዎች",
    printAllInGrade: "በደረጃው ያሉ ሴክሽኖች",
    bulkReportsHint: "ሴሚስተር 1፣ ሴሚስተር 2 ወይም አመታዊ ሪፖርት ያትሙ።",
    totalReportSheets: "ዝግጁ ሪፖርቶች",
    sectionsIncluded: "ሴክሽኖች",
    preview: "ቅድመ እይታ",
    complete: "ተጠናቋል",
    missing: "የጎደለ",
    close: "ዝጋ",
    assessmentSlotsFilled: "የተሞሉ ግምገማዎች",
    missingAssessments: "የጎደሉ ግምገማዎች",
    semesterAverageGrade: "የሴሚስተር አማካይ",
    enteredLabel: "የገባ",
    studentGradeReport: "የተማሪ ውጤት ሪፖርት",
    academicYearSemester: "የትምህርት ዓመት / ሴሚስተር",
    overallAverageGrade: "አጠቃላይ አማካይ",
    noAdmissionNumber: "የተማሪ ቁጥር የለም",
    printSemester: "ሴሚስተርን አትም",
    semesterLabel: "ሴሚስተር",
    subjectLabel: "ትምህርት",
    statusLabel: "ሁኔታ",
    subjectsLabel: "ትምህርቶች",
    subjectsEnteredMissing: "ትምህርቶች (የገባ / የጎደለ)",
    assessmentFilled: "የተሞሉ ግምገማዎች",
    missingCount: "የጎደሉ",
    gradeCourses: "የደረጃ ትምህርቶች",
    printSemesterOne: "ሴሚስተር 1 አትም",
    printSemesterTwo: "ሴሚስተር 2 አትም",
    printAnnual: "ዓመታዊ አትም",
    studentLabel: "ተማሪ",
    gradeLabel: "ደረጃ",
  },
};

const extraTranslations: Record<string, Record<string, string>> = {
 en: { semesterWord:"Semester", gradeReportPreview:"Grade Report Preview", approvedPublishedComponents:"approved/published components", max:"Max", total:"Total", print:"Print", evaluated:"Evaluated", action:"Action", gradeByGradeComparison:"Grade-by-grade comparison of student count, average score, and pass rate under the active filters.", showingTotals:"Showing total earned marks, average per subject, and overall pass rate for", coverage:"Coverage", overallAvg:"Overall Avg", broadsheet:"Broadsheet", openClass:"Open Class", masterBroadsheet:"Master Broadsheet", averageCalcHelp:"Average is calculated dynamically by dividing total marks by the exact number of subjects taken (e.g., 4 subjects → ÷ 4).", requireEverySubject:"Require passing every subject to pass", admission:"Admission", result:"Result", report:"Report", pending:"Pending", transcript:"Transcript", semesterTotals:"Semester 1, Semester 2 & Annual Totals", semesterTotalsHelp:"Each student’s total subject marks and average per semester, plus continuous assessment completion status.", actions:"Actions", components:"Components", automaticallyIdentifies:"Automatically identifies students with one or more subjects below 59%, including critical scores below 50%, as well as low overall averages or missing/incomplete subject results.", riskReason:"Risk Reason", clear:"Clear", selected:"selected", of:"of", none:"None", overallAvgBelow59:"Overall Avg < 59%", missingIncomplete:"Missing / Incomplete" },
 so: { semesterWord:"Semester", gradeReportPreview:"Hordhaca warbixinta darajada", approvedPublishedComponents:"qaybo la ansixiyey/la daabacay", max:"Ugu badan", total:"Wadar", print:"Daabac", evaluated:"La qiimeeyey", action:"Ficil", gradeByGradeComparison:"Isbarbardhig heer-heer ah oo muujinaya tirada ardayda, celceliska dhibcaha iyo heerka gudubka iyadoo la raacayo shaandhaynta hadda.", showingTotals:"Waxaa la muujinayaa wadarta dhibcaha la helay, celceliska maaddo kasta iyo heerka gudubka guud ee", coverage:"Baaxadda", overallAvg:"Celceliska guud", broadsheet:"Broadsheet", openClass:"Fur fasalka", masterBroadsheet:"Broadsheet-ka guud", averageCalcHelp:"Celceliska waxaa lagu xisaabiyaa wadarta dhibcaha oo loo qaybiyo tirada saxda ah ee maaddooyinka uu ardaygu qaatay (tusaale, 4 maaddo → ÷ 4).", requireEverySubject:"Si loo gudbo waa in maaddo kasta la gudbaa", admission:"Diiwaangelin", result:"Natiijo", report:"Warbixin", pending:"Sugaya", transcript:"Warbixinta dhibcaha", semesterTotals:"Wadarta Semester 1, Semester 2 iyo Sanadlaha", semesterTotalsHelp:"Wadarta dhibcaha maaddooyinka arday kasta iyo celceliska semester kasta, iyo xaaladda dhammaystirka qiimaynta joogtada ah.", actions:"Hawlaha", components:"Qaybaha", automaticallyIdentifies:"Si toos ah ayuu u aqoonsadaa ardayda leh hal ama in ka badan maaddo oo ka hooseeya 59%, oo ay ku jiraan dhibcaha khatarta ah ee ka hooseeya 50%, iyo sidoo kale celcelis guud oo hooseeya ama maaddooyin dhiman/aan dhammaystirnayn.", riskReason:"Sababta halista", clear:"Nadiifi", selected:"la doortay", of:"ka mid ah", none:"Midna", overallAvgBelow59:"Celceliska guud <59%", missingIncomplete:"Dhiman / Aan dhammaystirnayn" },
 am: { semesterWord:"ሴሚስተር", gradeReportPreview:"የውጤት ሪፖርት ቅድመ እይታ", approvedPublishedComponents:"የጸደቁ/የታተሙ ክፍሎች", max:"ከፍተኛ", total:"ድምር", print:"አትም", evaluated:"የተገመገሙ", action:"ተግባር", gradeByGradeComparison:"በአሁኑ ማጣሪያ መሠረት የተማሪዎችን ብዛት፣ አማካይ ውጤት እና የማለፍ መጠን በደረጃ ያነጻጽራል።", showingTotals:"ጠቅላላ የተገኙ ነጥቦች፣ በእያንዳንዱ ትምህርት አማካይ እና አጠቃላይ የማለፍ መጠን ለ", coverage:"ሽፋን", overallAvg:"አጠቃላይ አማካይ", broadsheet:"ብሮድሺት", openClass:"ክፍል ክፈት", masterBroadsheet:"ዋና ብሮድሺት", averageCalcHelp:"አማካዩ ጠቅላላ ነጥቦችን በተወሰዱ ትምህርቶች ትክክለኛ ብዛት በመካፈል ይሰላል (ለምሳሌ 4 ትምህርቶች → ÷ 4)።", requireEverySubject:"ለማለፍ በሁሉም ትምህርቶች ማለፍ ያስፈልጋል", admission:"ምዝገባ", result:"ውጤት", report:"ሪፖርት", pending:"በመጠባበቅ ላይ", transcript:"የውጤት ሪፖርት", semesterTotals:"ሴሚስተር 1፣ ሴሚስተር 2 እና ዓመታዊ ድምሮች", semesterTotalsHelp:"የእያንዳንዱ ተማሪ የትምህርት ነጥቦች ድምር እና የእያንዳንዱ ሴሚስተር አማካይ፣ ከቀጣይ ግምገማ ማጠናቀቂያ ሁኔታ ጋር።", actions:"ተግባራት", components:"ክፍሎች", automaticallyIdentifies:"ከ59% በታች በአንድ ወይም ከዚያ በላይ ትምህርቶች ያላቸውን ተማሪዎች፣ ከ50% በታች ወሳኝ ውጤቶችን፣ ዝቅተኛ አጠቃላይ አማካዮችን እና የጎደሉ ወይም ያልተጠናቀቁ ውጤቶችን በራስ-ሰር ይለያል።", riskReason:"የአደጋ ምክንያት", clear:"አጽዳ", selected:"የተመረጡ", of:"ከ", none:"ምንም", overallAvgBelow59:"አጠቃላይ አማካይ <59%", missingIncomplete:"የጎደለ / ያልተጠናቀቀ" }
};

/* Additional interface copy: all visible controls use the active app language. */
const extendedTranslations: Record<string, Record<string, string>> = {
  en: {
    overallAvgBelow59: "Overall Avg < 59%", missingIncomplete: "Missing / Incomplete", academicYear: "Academic Year", allAcademicYears: "All Academic Years", semester: "Semester", allSemesters: "All Semesters", examination: "Examination", allExaminations: "All Examinations", otherGeneral: "Other / General", branch: "Branch", allBranches: "All Branches", grade: "Grade", allGrades: "All Grades", sectionClass: "Section / Class", allSections: "All Sections", resetAll: 'Reset all to "All"', academicFilterScope: "Academic Filter Scope", scope: "Scope", noScoresYet: "No scores yet", failedBelowPass: "Failed / Below Pass", noStudentsFailed: "No students failed in this scope", passedLabel: "Passed", topScorers: "Top Scorers", subjectsTracked: "subjects tracked", scopeCoverage: "Scope Coverage", scopeAverage: "Scope Average", passRate: "Pass Rate", highestLowest: "Highest / Lowest", scoreSpread: "Score spread", atRiskStudents: "At-Risk Students", studentsLabel: "students", openAtRisk: "Click to open At-Risk tab", resultsWorkspaceTabs: "Results workspace tabs", gradesSummary: "Grades Summary", sections: "Sections", totalStudents: "Total Students", gradeAverage: "Grade Average", filterGrade: "Filter Grade", sectionsSubjectsMatrix: "Sections × Subjects Total & Average Matrix", gradeSection: "Grade / Section", average: "Average", totalMarks: "Total Marks", subjects: "Subjects", averageIsCalculated: "Average is calculated dynamically by dividing total marks by the number of subjects with entered marks.", subjectsTaken: "Subjects Taken", averagePercent: "Average (%)", subjectAverages: "Scope Subject Averages", overallAverage: "Overall Average", breakdown: "Breakdown", semesterOne: "Semester 1", semesterTwo: "Semester 2", annual: "Annual", atRiskWatchlist: "At-Risk & Intervention Watchlist", allAtRisk: "All At-Risk", below50Subjects: "Subjects below 50%", watchSubjects: "Subjects 50–58.9%", missingSubjects: "Missing Subjects", atRiskSubjects: "At-Risk Subjects (<59%)", missing: "Missing", selectStudents: "Select students", selectAll: "Select all", noAtRiskMatch: "No at-risk students match this filter scope.", noAtRiskThreshold: "No student has a subject or overall average below the selected risk thresholds.", missingSubjectCount: "missing subject(s)", allExamsSummary: "All examinations summary for", breakdownFor: "breakdown for", subjectsCount: "subjects", allSectionsInGrade: "All Sections in Grade", selectedScopeStudents: "Selected Scope Students", printAllInGrade: "All Sections in Grade", reportSheetsReady: "Report Sheets Ready", sectionsIncluded: "Sections Included", generateReportsHint: "Generate and print Semester 1, Semester 2, or Annual academic reports dynamically based on your filter scope.", examDate: "Exam date", class: "Class", subject: "Subject", status: "Status", noSectionsAvailable: "No sections available for this filter.", noExaminationsFound: "No examinations found.", noStudentsForFilter: "No students found for this filter.", noAssignmentsFound: "No examinations match your assigned classes and subjects.", printSemesterOne: "Print Semester 1", printSemesterTwo: "Print Semester 2", printAnnual: "Print Annual (Sem 1 + Sem 2 Avg)", preview: "Preview", close: "Close", gradeReport: "Student Grade Report", searchStudents: "Search student name, ID, or class...", sort: "Sort", rankOrder: "Rank order", nameAZ: "Name A–Z", marksHighLow: "Average: High to Low", marksLowHigh: "Average: Low to High", exportCsv: "Export CSV", printBroadsheet: "Print Broadsheet", refresh: "Refresh", refreshing: "Refreshing...", online: "Online", offline: "Offline — showing saved data", loading: "Loading examination analytics...", noPermission: "You do not have permission to access this page.", all: "All", complete: "Complete", entered: "Entered", absent: "Absent", excused: "Excused", gradeLabel: "Grade", student: "Student", studentName: "Student Name", admissionNo: "Admission No.", marks: "Marks", percentage: "Percentage", rank: "Rank", remarks: "Remarks", passed: "Passed", failed: "Failed", statusDraft: "Draft", statusSubmitted: "Submitted", statusApproved: "Approved", statusPublished: "Published", locked: "Locked", error: "Something went wrong.", cachedData: "Showing saved data. Connect to the internet to refresh.", offlineNoCache: "No saved results are available on this device yet. Connect to the internet and refresh."
  },
  so: {
    print: "Daabac", online: "Internet waa jiraa", gradeLabel: "Heer",
    overallAvgBelow59: "Celceliska guud <59%", missingIncomplete: "Dhiman / Aan dhammaystirnayn", academicYear: "Sanad-dugsiyeedka", allAcademicYears: "Dhammaan sanad-dugsiyeedyada", semester: "Semester-ka", allSemesters: "Dhammaan semester-yada", examination: "Imtixaan", allExaminations: "Dhammaan imtixaannada", otherGeneral: "Kale / Guud", branch: "Farac", allBranches: "Dhammaan faracyada", grade: "Heerka", allGrades: "Dhammaan heerarka", sectionClass: "Qaybta / Fasalka", allSections: "Dhammaan qaybaha", resetAll: 'Dhammaan ku celi "Dhammaan"', academicFilterScope: "Xadka Shaandhaynta Waxbarashada", scope: "Xadka", noScoresYet: "Weli dhibco lama gelin", failedBelowPass: "Dhacay / Ka hooseeya heerka gudubka", noStudentsFailed: "Arday ku dhacay xadkan ma jiro", passedLabel: "Gudbay", topScorers: "Ardayda ugu dhibcaha sarreeya", subjectsTracked: "maaddo ayaa lala socdaa", scopeCoverage: "Baaxadda xogta", scopeAverage: "Celceliska xadka", passRate: "Heerka gudubka", highestLowest: "Ugu sarreeya / Ugu hooseeya", scoreSpread: "Kala duwanaanta dhibcaha", atRiskStudents: "Ardayda halista ku jira", studentsLabel: "arday", openAtRisk: "Guji si aad u furto qaybta ardayda halista ku jira", resultsWorkspaceTabs: "Tab-yada natiijooyinka", gradesSummary: "Soo koobidda heerarka", sections: "Qaybaha", totalStudents: "Wadarta ardayda", gradeAverage: "Celceliska heerka", filterGrade: "Shaandhee heerka", sectionsSubjectsMatrix: "Isbarbardhigga wadarta iyo celceliska qaybaha iyo maaddooyinka", gradeSection: "Heer / Qayb", average: "Celcelis", totalMarks: "Wadarta dhibcaha", subjects: "Maaddooyin", averageIsCalculated: "Celceliska waxaa lagu xisaabiyaa wadarta dhibcaha oo loo qaybiyo tirada maaddooyinka dhibco loo geliyey.", subjectsTaken: "Maaddooyinka la qaatay", averagePercent: "Celcelis (%)", subjectAverages: "Celceliska maaddooyinka xadkan", overallAverage: "Celceliska guud", breakdown: "Faahfaahin", semesterOne: "Semester 1", semesterTwo: "Semester 2", annual: "Sanadle", atRiskWatchlist: "Liiska ardayda halista ku jira iyo kuwa u baahan taageero", allAtRisk: "Dhammaan ardayda halista ku jira", below50Subjects: "Maaddooyin ka hooseeya 50%", watchSubjects: "Maaddooyin 50–58.9%", missingSubjects: "Maaddooyinka dhiman", atRiskSubjects: "Maaddooyinka halista ah (<59%)", missing: "Dhiman", selectStudents: "Dooro ardayda", selectAll: "Dooro dhammaan", noAtRiskMatch: "Arday halis ku jira oo waafaqsan shaandhayntan lama helin.", noAtRiskThreshold: "Arday ma jiro maaddo ama celcelis guud oo ka hooseeya heerarka halista ee la doortay.", missingSubjectCount: "maaddo oo dhiman", allExamsSummary: "Soo koobidda dhammaan imtixaannada ee", breakdownFor: "faahfaahinta", subjectsCount: "maaddo", allSectionsInGrade: "Dhammaan qaybaha heerkan", selectedScopeStudents: "Ardayda xadka hadda la doortay", printAllInGrade: "Dhammaan qaybaha heerkan", reportSheetsReady: "Warbixinno diyaar ah", sectionsIncluded: "Qaybaha ku jira", generateReportsHint: "Samee oo daabac warbixinnada Semester 1, Semester 2 ama sanadlaha iyadoo lagu salaynayo shaandhayntaada.", examDate: "Taariikhda imtixaanka", class: "Fasal", subject: "Maaddo", status: "Xaalad", noSectionsAvailable: "Qaybo kuma jiraan shaandhayntan.", noExaminationsFound: "Wax imtixaan ah lama helin.", noStudentsForFilter: "Arday lagama helin shaandhayntan.", noAssignmentsFound: "Imtixaan ku habboon fasallada iyo maaddooyinka laguu xilsaaray lama helin.", printSemesterOne: "Daabac Semester 1", printSemesterTwo: "Daabac Semester 2", printAnnual: "Daabac warbixinta sanadlaha ah (Celceliska Sem 1 + Sem 2)", preview: "Hordhac", close: "Xir", gradeReport: "Warbixinta darajada ardayga", searchStudents: "Raadi magaca ardayga, aqoonsiga ama fasalka...", sort: "Kala saar", rankOrder: "Kala horraynta kaalinta", nameAZ: "Magac A–Z", marksHighLow: "Celcelis: Sare ilaa hoose", marksLowHigh: "Celcelis: Hoose ilaa sare", exportCsv: "Dhoofso CSV", printBroadsheet: "Daabac broadsheet-ka", refresh: "Cusboonaysii", refreshing: "Waa la cusboonaysiinayaa...", online: "Internet waa jiraa", offline: "Internet ma jiro — xogtii kaydsan ayaa la muujinayaa", loading: "Waxaa la soo rarayaa xogta natiijooyinka...", noPermission: "Ma lihid oggolaanshaha boggan.", all: "Dhammaan", complete: "Dhammaystiran", entered: "La geliyey", absent: "Maqan", excused: "Cudur-daar", gradeLabel: "Darajo", student: "Arday", studentName: "Magaca ardayga", admissionNo: "Lambarka ardayga", marks: "Dhibco", percentage: "Boqolley", rank: "Kaalin", remarks: "Faallo", passed: "Gudbay", failed: "Dhacay", statusDraft: "Qabyo", statusSubmitted: "La gudbiyey", statusApproved: "La ansixiyey", statusPublished: "La daabacay", locked: "Xiran", error: "Khalad ayaa dhacay.", cachedData: "Xogtii hore loo kaydiyey ayaa la muujinayaa. Internet ku xidh si aad u cusboonaysiiso.", offlineNoCache: "Qalabkan weli laguma kaydin natiijooyin. Internet ku xidh oo dib u cusboonaysii."
  },
  am: {
    print: "አትም", online: "በይነመረብ አለ", gradeLabel: "ደረጃ",
    overallAvgBelow59: "አጠቃላይ አማካይ <59%", missingIncomplete: "የጎደለ / ያልተጠናቀቀ", academicYear: "የትምህርት ዓመት", allAcademicYears: "ሁሉም የትምህርት ዓመታት", semester: "ሴሚስተር", allSemesters: "ሁሉም ሴሚስተሮች", examination: "ፈተና", allExaminations: "ሁሉም ፈተናዎች", otherGeneral: "ሌላ / አጠቃላይ", branch: "ቅርንጫፍ", allBranches: "ሁሉም ቅርንጫፎች", grade: "ክፍል ደረጃ", allGrades: "ሁሉም ደረጃዎች", sectionClass: "ሴክሽን / ክፍል", allSections: "ሁሉም ሴክሽኖች", resetAll: "ሁሉንም ወደ ሁሉም ዳግም አስጀምር", academicFilterScope: "የትምህርት ማጣሪያ ወሰን", scope: "ወሰን", noScoresYet: "እስካሁን ውጤት አልገባም", failedBelowPass: "ያልተሳኩ / ከማለፊያ በታች", noStudentsFailed: "በዚህ ወሰን የወደቀ ተማሪ የለም", passedLabel: "አልፏል", topScorers: "ከፍተኛ ውጤት ያገኙ", subjectsTracked: "ትምህርቶች እየተከታተሉ ነው", scopeCoverage: "የወሰን ሽፋን", scopeAverage: "የወሰን አማካይ", passRate: "የማለፍ መጠን", highestLowest: "ከፍተኛ / ዝቅተኛ", scoreSpread: "የውጤት ልዩነት", atRiskStudents: "አደጋ ላይ ያሉ ተማሪዎች", studentsLabel: "ተማሪዎች", openAtRisk: "የአደጋ ላይ ተማሪዎችን ለመክፈት ይጫኑ", resultsWorkspaceTabs: "የውጤት የስራ ቦታ ታቦች", gradesSummary: "የደረጃዎች ማጠቃለያ", sections: "ሴክሽኖች", totalStudents: "ጠቅላላ ተማሪዎች", gradeAverage: "የደረጃ አማካይ", filterGrade: "ደረጃ አጣራ", sectionsSubjectsMatrix: "የሴክሽኖች × ትምህርቶች ድምር እና አማካይ ሰንጠረዥ", gradeSection: "ደረጃ / ሴክሽን", average: "አማካይ", totalMarks: "ጠቅላላ ነጥቦች", subjects: "ትምህርቶች", averageIsCalculated: "አማካዩ ጠቅላላ ነጥቦችን በነጥብ የገባላቸው ትምህርቶች ብዛት በመካፈል ይሰላል።", subjectsTaken: "የተወሰዱ ትምህርቶች", averagePercent: "አማካይ (%)", subjectAverages: "የወሰኑ ትምህርቶች አማካይ", overallAverage: "አጠቃላይ አማካይ", breakdown: "ዝርዝር", semesterOne: "ሴሚስተር 1", semesterTwo: "ሴሚስተር 2", annual: "ዓመታዊ", atRiskWatchlist: "የአደጋ ላይ እና ድጋፍ የሚፈልጉ ተማሪዎች ዝርዝር", allAtRisk: "ሁሉም አደጋ ላይ ያሉ", below50Subjects: "ከ50% በታች ያሉ ትምህርቶች", watchSubjects: "50–58.9% ያሉ ትምህርቶች", missingSubjects: "የጎደሉ ትምህርቶች", atRiskSubjects: "አደጋ ላይ ያሉ ትምህርቶች (<59%)", missing: "የጎደለ", selectStudents: "ተማሪዎችን ይምረጡ", selectAll: "ሁሉንም ይምረጡ", noAtRiskMatch: "ከዚህ ማጣሪያ ጋር የሚዛመድ አደጋ ላይ ያለ ተማሪ አልተገኘም።", noAtRiskThreshold: "ከተመረጡት የአደጋ መጠኖች በታች የትምህርት ወይም አጠቃላይ አማካይ ያለው ተማሪ የለም።", missingSubjectCount: "የጎደሉ ትምህርቶች", allExamsSummary: "የሁሉም ፈተናዎች ማጠቃለያ ለ", breakdownFor: "ዝርዝር ለ", subjectsCount: "ትምህርቶች", allSectionsInGrade: "በዚህ ደረጃ ያሉ ሁሉም ሴክሽኖች", selectedScopeStudents: "በተመረጠው ወሰን ያሉ ተማሪዎች", printAllInGrade: "በዚህ ደረጃ ያሉ ሁሉም ሴክሽኖች", reportSheetsReady: "ዝግጁ ሪፖርቶች", sectionsIncluded: "የተካተቱ ሴክሽኖች", generateReportsHint: "በማጣሪያዎ መሠረት የሴሚስተር 1፣ 2 ወይም ዓመታዊ ሪፖርቶችን ያዘጋጁ እና ያትሙ።", examDate: "የፈተና ቀን", class: "ክፍል", subject: "ትምህርት", status: "ሁኔታ", noSectionsAvailable: "በዚህ ማጣሪያ ሴክሽን የለም።", noExaminationsFound: "ምንም ፈተና አልተገኘም።", noStudentsForFilter: "በዚህ ማጣሪያ ተማሪ አልተገኘም።", noAssignmentsFound: "ከተመደቡት ክፍሎች እና ትምህርቶች ጋር የሚዛመድ ፈተና የለም።", printSemesterOne: "ሴሚስተር 1 አትም", printSemesterTwo: "ሴሚስተር 2 አትም", printAnnual: "ዓመታዊ ሪፖርት አትም (የሴሚስተር 1 + 2 አማካይ)", preview: "ቅድመ እይታ", close: "ዝጋ", gradeReport: "የተማሪ ውጤት ሪፖርት", searchStudents: "የተማሪ ስም፣ መለያ ወይም ክፍል ይፈልጉ...", sort: "ደርድር", rankOrder: "የደረጃ ቅደም ተከተል", nameAZ: "ስም A–Z", marksHighLow: "አማካይ፡ ከከፍተኛ ወደ ዝቅተኛ", marksLowHigh: "አማካይ፡ ከዝቅተኛ ወደ ከፍተኛ", exportCsv: "CSV ወደ ውጭ ላክ", printBroadsheet: "ብሮድሺት አትም", refresh: "አድስ", refreshing: "በማደስ ላይ...", online: "በይነመረብ አለ", offline: "በይነመረብ የለም — የተቀመጠ ውሂብ እየታየ ነው", loading: "የፈተና ትንተና በመጫን ላይ...", noPermission: "ይህን ገጽ ለመጠቀም ፈቃድ የለዎትም።", all: "ሁሉም", complete: "ተጠናቋል", entered: "የገባ", absent: "ቀሪ", excused: "ምክንያት ያለው", gradeLabel: "ደረጃ", student: "ተማሪ", studentName: "የተማሪ ስም", admissionNo: "የተማሪ ቁጥር", marks: "ነጥብ", percentage: "መቶኛ", rank: "ደረጃ", remarks: "አስተያየት", passed: "አልፏል", failed: "ወድቋል", statusDraft: "ረቂቅ", statusSubmitted: "የቀረበ", statusApproved: "የጸደቀ", statusPublished: "የታተመ", locked: "የተቆለፈ", error: "ስህተት ተፈጥሯል።", cachedData: "የተቀመጠው ውሂብ እየታየ ነው። ለማደስ ከበይነመረብ ጋር ይገናኙ።", offlineNoCache: "በዚህ መሣሪያ ላይ የተቀመጠ ውጤት የለም። ከበይነመረብ ጋር ይገናኙና ያድሱ።"
  }
};

/* =========================================================
   ASSESSMENT POPUP PREVIEW MODAL
========================================================= */

function StudentAssessmentPreviewModal({
  matrixItem,
  semester,
  components,
  totalAssessmentMax,
  classNameLabel,
  darkMode,
  lang,
  onClose,
}: {
  matrixItem: StudentGradeMatrixItem;
  semester: number;
  components: AssessmentComponentRow[];
  totalAssessmentMax: number;
  classNameLabel: string;
  darkMode: boolean;
  lang: Record<string, string>;
  onClose: () => void;
}) {
  const isDark = darkMode;
  const shell = isDark
    ? "bg-[#111827] text-slate-100 border-slate-700"
    : "bg-white text-slate-800 border-slate-200";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const studentFullName = [
    matrixItem.student.first_name,
    matrixItem.student.second_name,
    matrixItem.student.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5">
      <div
        className={`${shell} flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-inherit p-4 sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BarChart3 size={20} className="text-blue-500" />
              {lang.preview} — {studentFullName}
            </h2>
            <p className={`mt-1 text-xs ${muted}`}>
              {classNameLabel} · {lang.semesterLabel} {semester} ·{" "}
              {lang.enteredLabel}: {matrixItem.totalFilledSlots}/
              {matrixItem.totalPossibleSlots} · {lang.missing}:{" "}
              {matrixItem.totalMissingSlots}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-2 ${muted}`}
            aria-label={lang.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.assessmentSlotsFilled}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {matrixItem.totalFilledSlots} / {matrixItem.totalPossibleSlots}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.missingAssessments}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-amber-500">
                {matrixItem.totalMissingSlots}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.semesterAverageGrade}</p>
              <p className="mt-1 text-xl font-extrabold tabular-nums">
                {matrixItem.overallAvg !== null
                  ? `${matrixItem.overallAvg}%`
                  : "—"}{" "}
                <span className="text-blue-500">{matrixItem.overallGrade}</span>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-inherit">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className={isDark ? "bg-slate-900" : "bg-slate-50"}>
                <tr>
                  <th className="p-3">{lang.subject}</th>
                  {components.map((comp) => (
                    <th key={comp.id} className="p-3 text-center">
                      {comp.component_name} ({comp.max_marks})
                    </th>
                  ))}
                  <th className="p-3 text-center">{lang.enteredLabel}</th>
                  <th className="p-3 text-left">{lang.missing}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {matrixItem.subjectBreakdowns.map((sb) => (
                  <tr key={sb.subject.id}>
                    <td className="p-3 font-semibold">
                      {sb.subject.subject_name}
                    </td>
                    {sb.compDetails.map((cd) => (
                      <td
                        key={cd.component.id}
                        className="p-3 text-center tabular-nums"
                      >
                        {cd.isAbsent ? (
                          <span className="font-semibold text-rose-500">
                            {lang.absent}
                          </span>
                        ) : cd.isExcused ? (
                          <span className="font-semibold text-amber-500">
                            {lang.excused}
                          </span>
                        ) : cd.marks !== null && cd.marks !== undefined ? (
                          <span className="font-bold text-emerald-500">
                            {cd.marks}
                          </span>
                        ) : (
                          <span className="text-rose-500">—</span>
                        )}
                      </td>
                    ))}
                    <td className="p-3 text-center font-bold tabular-nums">
                      {sb.enteredMarksSum}/{totalAssessmentMax}
                    </td>
                    <td className="p-3 text-xs">
                      {sb.missingComponents.length === 0 ? (
                        <span className="font-semibold text-emerald-500">
                          {lang.complete}
                        </span>
                      ) : (
                        <span className="font-semibold text-amber-500">
                          {sb.missingComponents
                            .map((m) => m.component.component_name)
                            .join(", ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end border-t border-inherit p-3 sm:p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {lang.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   STUDENT SEMESTER TRANSCRIPT MODAL
========================================================= */

function StudentSemesterReportModal({
  schoolInfo,
  calendarSystem,
  gradeReportSettings,
  classInfo,
  student,
  semester,
  gradeSubjects,
  components,
  scores,
  gradeScale,
  academicYear,
  darkMode,
  lang,
  onClose,
}: {
  schoolInfo: any;
  calendarSystem: "ethiopian" | "gregorian";
  gradeReportSettings: Record<string, any>;
  classInfo: ClassInfo;
  student: Student;
  semester: number;
  gradeSubjects: SubjectInfo[];
  components: AssessmentComponentRow[];
  scores: StudentAssessmentScoreRow[];
  gradeScale: GradeScaleRow[];
  academicYear: string;
  darkMode: boolean;
  lang: Record<string, string>;
  onClose: () => void;
}) {
  const isDark = darkMode;
  const [printPreviewHtml, setPrintPreviewHtml] = useState<string | null>(null);
  const shell = isDark
    ? "bg-[#111827] text-slate-100 border-slate-700"
    : "bg-white text-slate-800 border-slate-200";
  const muted = isDark ? "text-slate-400" : "text-slate-500";

  const publishedComponents = useMemo(
    () =>
      components.filter((component) =>
        scores.some(
          (score) =>
            score.component_id === component.id &&
            Number(score.semester) === Number(semester) &&
            ["approved", "published", "locked"].includes(score.result_status)
        )
      ),
    [components, scores, semester]
  );

  const rows = useMemo(() => {
    return gradeSubjects.map((subj) => {
      const compMarks = publishedComponents.map((comp) => {
        const sc = scores.find(
          (s) =>
            s.student_id === student.id &&
            s.subject_id === subj.id &&
            s.component_id === comp.id &&
            Number(s.semester) === Number(semester) &&
            ["approved", "published", "locked"].includes(s.result_status)
        );
        if (!sc) return null;
        if (sc.is_absent || sc.is_excused) return sc.is_absent ? "ABS" : "EXC";
        return sc.marks !== null && sc.marks !== undefined
          ? Number(sc.marks)
          : null;
      });

      const calculationMarks = compMarks.map((mark) =>
        mark === "ABS" ? 0 : mark === "EXC" ? null : mark
      );
      const availableIndexes = calculationMarks
        .map((mark, index) =>
          typeof mark === "number" && !Number.isNaN(mark) ? index : -1
        )
        .filter((index) => index >= 0);
      const availableMax = availableIndexes.reduce(
        (sum, index) => sum + Number(publishedComponents[index]?.max_marks || 0),
        0
      );
      const total = availableIndexes.reduce(
        (sum, index) => sum + Number(calculationMarks[index] || 0),
        0
      );
      const pct =
        availableMax > 0
          ? Number(((total / availableMax) * 100).toFixed(2))
          : null;

      const matchedGrade =
        pct !== null
          ? gradeScale.find(
              (g) =>
                pct >= Number(g.min_percentage) &&
                pct <= Number(g.max_percentage)
            )?.grade_label ||
            (pct >= 90
              ? "A+"
              : pct >= 80
              ? "A"
              : pct >= 70
              ? "B"
              : pct >= 60
              ? "C"
              : pct >= 50
              ? "D"
              : "F")
          : "—";

      const subjectScores = scores.filter(
        (s) =>
          s.student_id === student.id &&
          s.subject_id === subj.id &&
          Number(s.semester) === Number(semester)
      );
      const publishedSubjectScores = subjectScores.filter((s) =>
        ["approved", "published", "locked"].includes(s.result_status)
      );
      const statusText = !publishedSubjectScores.length
        ? "Pending approval"
        : publishedSubjectScores.some((score) => score.result_status === "approved")
        ? "Approved"
        : "Published";

      return {
        subjectId: subj.id,
        subjectName: subj.subject_name,
        compMarks,
        total,
        availableMax,
        pct,
        grade: matchedGrade,
        statusText,
      };
    });
  }, [gradeSubjects, publishedComponents, scores, student.id, semester, gradeScale]);

  const validSubjectRows = rows.filter(
    (r) => r.availableMax > 0 && r.pct !== null
  );
  const reportReady = validSubjectRows.length > 0;
  const totalMarksSum = validSubjectRows.reduce((s, r) => s + r.total, 0);
  const totalPossibleSum = validSubjectRows.reduce(
    (s, r) => s + r.availableMax,
    0
  );
  const totalAverage = reportReady
    ? Number(
        (
          validSubjectRows.reduce((sum, row) => sum + Number(row.pct || 0), 0) /
          validSubjectRows.length
        ).toFixed(2)
      )
    : null;

  const overallGrade =
    totalAverage !== null
      ? gradeScale.find(
          (g) =>
            totalAverage >= Number(g.min_percentage) &&
            totalAverage <= Number(g.max_percentage)
        )?.grade_label ||
        (totalAverage >= 90
          ? "A+"
          : totalAverage >= 80
          ? "A"
          : totalAverage >= 70
          ? "B"
          : totalAverage >= 60
          ? "C"
          : totalAverage >= 50
          ? "D"
          : "F")
      : "—";

  const studentName = [student.first_name, student.second_name, student.last_name]
    .filter(Boolean)
    .join(" ");

  const printReport = () => {
    if (!reportReady) return;
    const showLogo =
      gradeReportSettings?.showLogo !== false &&
      gradeReportSettings?.showSchoolLogo !== false;
    const logo = showLogo
      ? gradeReportSettings?.logo_url || schoolInfo?.logo_url || ""
      : "";
    const schoolName = schoolInfo?.school_name || "SCHOOL NAME";
    const schoolAddress = [schoolInfo?.city, schoolInfo?.country || "Ethiopia"]
      .filter(Boolean)
      .join(", ");
    const headHtml = [
      "SUBJECT",
      ...publishedComponents.map((c) => `${c.component_name} (${c.max_marks})`),
      "TOTAL",
      "%",
      "GRADE",
      "STATUS",
    ]
      .map((h) => `<th>${esc(h)}</th>`)
      .join("");
    const bodyHtml = rows
      .map(
        (r) =>
          `<tr><td>${esc(r.subjectName)}</td>${r.compMarks
            .map((m) => `<td>${esc(m ?? "—")}</td>`)
            .join("")}<td><b>${
            r.availableMax > 0 ? `${esc(r.total)} / ${esc(r.availableMax)}` : "—"
          }</b></td><td>${
            r.pct !== null ? `${r.pct.toFixed(1)}%` : "—"
          }</td><td><b>${esc(r.grade)}</b></td><td>${esc(r.statusText)}</td></tr>`
      )
      .join("");
    const dateText = new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      calendar: calendarSystem === "ethiopian" ? "ethiopic" : "gregory",
    }).format(new Date());
    const html = `<!doctype html><html><head><title>Academic Grade Report</title><style>
      @page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}html,body{font-family:Arial,sans-serif;color:#111827;margin:0}.sheet{min-height:277mm;position:relative;padding:7mm 6mm 17mm}.school-head{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1d4f91;padding-bottom:9px}.logo,.logo-fallback{width:76px;height:76px;object-fit:contain;border:3px solid #2563eb;border-radius:16px;padding:4px}.logo-fallback{display:grid;place-items:center;font-size:40px;font-weight:900;color:#1d4f91}.school-title{flex:1}.school-title h1{font-size:26px;margin:0;color:#10244b}.school-title strong{display:block;color:#1d4f91;font-size:14px;margin:2px 0 5px}.school-title div{font-size:12px}.erp-mark{writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;font-weight:900;letter-spacing:4px;color:#cbd5e1}.erp-mark small{font-size:10px}.sheet h2{text-align:center;font-size:21px;margin:15px 0 4px;color:#10244b}.year-line{text-align:center;font-size:12px;font-weight:800;margin-bottom:16px}.student-info{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-bottom:16px;font-size:13px}.student-info div{border-bottom:1px solid #94a3b8;padding:5px 0}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #24466f;padding:8px 6px;text-align:center}th{background:#10244b;color:white;font-size:10px}td:first-child,th:first-child{text-align:left}.summary{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:18px;font-size:12px;font-weight:700}.signature{display:flex;justify-content:space-between;margin-top:38px;font-size:12px}footer{position:absolute;bottom:0;left:6mm;right:6mm;background:#0d1c3c;color:white;padding:10px 14px;display:flex;justify-content:space-between;font-size:10px}@media screen{body{background:#e5e7eb}.sheet{background:white;max-width:210mm;margin:10px auto;box-shadow:0 2px 12px #0002}}@media print{body{background:#fff}.sheet{margin:0;box-shadow:none;break-after:avoid}}
    </style></head><body><section class="sheet"><header class="school-head">${
      logo
        ? `<img class="logo" src="${esc(logo)}"/>`
        : `<div class="logo-fallback">M</div>`
    }<div class="school-title"><h1>${esc(
      schoolName
    )}</h1><strong>Excellence in Education</strong><div>${esc(
      schoolAddress
    )}</div></div><div class="erp-mark">MAAMULX<br/><small>SCHOOL ERP</small></div></header><h2>ACADEMIC GRADE REPORT — SEMESTER ${semester}</h2><div class="year-line">ACADEMIC YEAR: ${esc(
      academicYear || "—"
    )} · ${
      calendarSystem === "ethiopian"
        ? "ETHIOPIAN CALENDAR"
        : "GREGORIAN CALENDAR"
    } · CLASS: ${esc(classInfo.class_name)}</div><div class="student-info"><div><b>Student Name:</b> ${esc(
      studentName
    )}</div><div><b>Student ID:</b> ${esc(
      student.admission_number || "—"
    )}</div><div><b>Grade:</b> ${esc(
      classInfo.grade || "—"
    )}</div><div><b>Semester:</b> ${semester}</div></div><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table><div class="summary"><div><b>Total Marks (${
      validSubjectRows.length
    } Subjects):</b> ${totalMarksSum} / ${totalPossibleSum}</div><div><b>Semester Average:</b> ${
      totalAverage?.toFixed(1) ?? "—"
    }% (${esc(overallGrade)})</div></div><div class="signature"><span>Principal Signature: __________________________</span><span>Date: ${esc(
      dateText
    )}</span></div><footer><b>Powered by MaamulX School ERP</b><span>${esc(
      schoolName
    )} · ${esc(schoolInfo?.website || "")}</span></footer></section></body></html>`;
    setPrintPreviewHtml(html);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5">
      <div
        className={`${shell} flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-inherit p-4 sm:p-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <FileText size={20} className="text-blue-500" />
              {lang.studentGradeReport}
            </h2>
            <p className={`mt-1 text-xs ${muted}`}>
              {studentName} · {classInfo.class_name} · {lang.semesterWord} {semester}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`rounded-lg p-2 ${muted}`}
            aria-label={lang.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.studentLabel}</p>
              <p className="mt-1 font-bold">{studentName}</p>
              <p className={`text-xs ${muted}`}>
                {student.admission_number || lang.noAdmissionNumber}
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.academicYearSemester}</p>
              <p className="mt-1 font-bold">
                {academicYear || "—"} · {lang.semesterWord} {semester}
              </p>
              <p className={`text-xs ${muted}`}>
                {classInfo.class_name}  ({lang.grade} {classInfo.grade || "—"})
              </p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <p className={`text-xs ${muted}`}>{lang.overallAverageGrade}</p>
              <p className="mt-1 text-xl font-extrabold">
                {totalAverage !== null ? `${totalAverage.toFixed(2)}%` : "—"}{" "}
                <span className="text-blue-500">{overallGrade}</span>
              </p>
              <p className={`text-xs ${muted}`}>
                {reportReady
                  ? `${totalMarksSum} / ${totalPossibleSum} across ${validSubjectRows.length} subjects`
                  : "No approved/published results yet"}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-inherit">
            <table className="w-full min-w-[760px] text-sm">
              <thead className={isDark ? "bg-slate-900" : "bg-slate-50"}>
                <tr>
                  <th className="p-3 text-left">{lang.subjectLabel}</th>
                  {publishedComponents.map((c) => (
                    <th key={c.id} className="p-3 text-center">
                      {c.component_name}
                      <span className={`block text-[10px] font-normal ${muted}`}>
                        
                        {lang.max} {c.max_marks}
                      </span>
                    </th>
                  ))}
                  <th className="p-3 text-center">{lang.total}</th>
                  <th className="p-3 text-center">%</th>
                  <th className="p-3 text-center">{lang.gradeLabel}</th>
                  <th className="p-3 text-center">{lang.statusLabel}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.subjectId} className="border-t border-inherit">
                    <td className="p-3 font-semibold">{r.subjectName}</td>
                    {r.compMarks.map((m, i) => (
                      <td
                        key={`${r.subjectId}-${i}`}
                        className="p-3 text-center tabular-nums"
                      >
                        {m === null ? (
                          <span className="text-rose-500">—</span>
                        ) : (
                          m
                        )}
                      </td>
                    ))}
                    <td className="p-3 text-center font-bold">
                      {r.availableMax > 0
                        ? `${r.total} / ${r.availableMax}`
                        : "—"}
                    </td>
                    <td className="p-3 text-center tabular-nums">
                      {r.pct !== null ? `${r.pct.toFixed(1)}%` : "—"}
                    </td>
                    <td className="p-3 text-center font-bold">{r.grade}</td>
                    <td className="p-3 text-center text-xs">{r.statusText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-inherit p-3 sm:p-4">
          <span className={`text-xs ${muted}`}>
            {rows.length} {lang.subjectsLabel} · {publishedComponents.length}{" "}
            {lang.approvedPublishedComponents}
          </span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold ${
                isDark ? "border-slate-600" : "border-slate-300"
              }`}
            >
              {lang.close}
            </button>
            <button
              onClick={printReport}
              disabled={!reportReady}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer size={16} />
              {lang.printSemester} {semester}
            </button>
          </div>
        </div>
      </div>

      {printPreviewHtml && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-5">
          <div className="flex h-[96vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 text-slate-800">
              <div className="min-w-0">
                <h3 className="font-bold">{lang.gradeReportPreview}</h3>
                <p className="text-xs text-slate-500">
                  {studentName} · {lang.semesterWord} {semester}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const frame = document.getElementById(
                      "grade-report-print-frame"
                    ) as HTMLIFrameElement | null;
                    frame?.contentWindow?.focus();
                    frame?.contentWindow?.print();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <Printer size={16} />  {lang.print}
                </button>
                <button
                  type="button"
                  onClick={() => setPrintPreviewHtml(null)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  {lang.close}
                </button>
              </div>
            </div>
            <iframe
              id="grade-report-print-frame"
              title="Grade Report Print Preview"
              srcDoc={printPreviewHtml}
              className="min-h-0 flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT: RESULTS INTELLIGENCE CENTER
========================================================= */

export default function ResultsCenter() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();

  const langCode = language === "am" ? "am" : language === "en" ? "en" : "so";
  const lang = useMemo(
    () => ({ ...translations.en, ...translations[langCode], ...extendedTranslations.en, ...extendedTranslations[langCode], ...extraTranslations.en, ...extraTranslations[langCode] }),
    [langCode]
  );

  const isDark = Boolean(darkMode);

  const [userId, setUserId] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [role, setRole] = useState("");
  const [schoolAcademicYear, setSchoolAcademicYear] = useState("");
  const [calendarSystem, setCalendarSystem] = useState<"ethiopian" | "gregorian">(
    "ethiopian"
  );
  const [schoolInfo, setSchoolInfo] = useState<any>(null);
  const [gradeReportSettings, setGradeReportSettings] = useState<
    Record<string, any>
  >({});

  const [online, setOnline] = useState(navigator.onLine);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [exams, setExams] = useState<Exam[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [allMemberships, setAllMemberships] = useState<Membership[]>([]);
  const [allExamResults, setAllExamResults] = useState<ExamResult[]>([]);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [schoolBranches, setSchoolBranches] = useState<SchoolBranch[]>([]);
  const [subjects, setSubjects] = useState<SubjectInfo[]>([]);
  const [gradeSubjectLinks, setGradeSubjectLinks] = useState<GradeSubjectLink[]>(
    []
  );

  const [assessmentComponents, setAssessmentComponents] = useState<
    AssessmentComponentRow[]
  >([]);
  const [assessmentScores, setAssessmentScores] = useState<
    StudentAssessmentScoreRow[]
  >([]);
  const [gradeScaleRows, setGradeScaleRows] = useState<GradeScaleRow[]>([]);

  // Global Selectors ("all" supported on all selectors)
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("all");
  const [hasInitializedYear, setHasInitializedYear] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState("all");
  const [selectedExamGroup, setSelectedExamGroup] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [selectedClassId, setSelectedClassId] = useState("all");

  // Workspace & Broadsheet Filters
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [quickFilter, setQuickFilter] = useState<StudentQuickFilter>("all");
  const [atRiskCategory, setAtRiskCategory] = useState<AtRiskCategory>("all");
  const [requireAllSubjectsPass, setRequireAllSubjectsPass] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<
    "rank" | "name" | "marks-desc" | "marks-asc"
  >("rank");

  // Semester & Bulk Reports State
  const [gradeReportSemester, setGradeReportSemester] = useState<number>(1);
  const [previewModalStudentId, setPreviewModalStudentId] = useState<
    string | null
  >(null);
  const [reportScope, setReportScope] = useState<ReportScope>("section");
  const [selectedReportStudentIds, setSelectedReportStudentIds] = useState<
    string[]
  >([]);
  const [reportStudent, setReportStudent] = useState<Student | null>(null);

  const [error, setError] = useState("");

  const isOwner = role === "owner";
  const isManager = role === "manager";
  const isTeacher = role === "teacher";
  const allowed = isOwner || isManager || isTeacher;

  const scopeRef = useRef({ schoolId: "", userId: "" });
  scopeRef.current = {
    schoolId: schoolId || scopeRef.current.schoolId,
    userId: userId || scopeRef.current.userId,
  };
  const getScopedCacheKey = () =>
    `${CACHE_KEY}:${scopeRef.current.schoolId || "pending"}:${
      scopeRef.current.userId || "pending"
    }`;
  const scopedProfileKey = (uid: string) => `${PROFILE_CACHE_KEY}:${uid}`;

  const formatSchoolDate = (value?: string | null) => {
    if (!value) return "—";
    const date = new Date(`${value.slice(0, 10)}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      calendar: calendarSystem === "ethiopian" ? "ethiopic" : "gregory",
    }).format(date);
  };

  /* =======================================================
     ACADEMIC YEAR, SECTION VISIBILITY & EXAM GROUPING
  ======================================================= */

  const academicYearOptions = useMemo(() => {
    const years = new Set<string>();
    if (schoolAcademicYear) years.add(schoolAcademicYear);
    exams.forEach((e) => {
      if (e.academic_year) years.add(String(e.academic_year).trim());
    });
    assignments.forEach((a) => {
      if (a.academic_year) years.add(String(a.academic_year).trim());
    });
    return Array.from(years)
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a));
  }, [schoolAcademicYear, exams, assignments]);

  useEffect(() => {
    if (!hasInitializedYear && academicYearOptions.length > 0) {
      if (
        schoolAcademicYear &&
        academicYearOptions.includes(schoolAcademicYear)
      ) {
        setSelectedAcademicYear(schoolAcademicYear);
      } else {
        setSelectedAcademicYear(academicYearOptions[0]);
      }
      setHasInitializedYear(true);
    }
  }, [hasInitializedYear, academicYearOptions, schoolAcademicYear]);

  const effectiveAcademicYear =
    selectedAcademicYear !== "all"
      ? selectedAcademicYear
      : schoolAcademicYear || academicYearOptions[0] || "";

  const yearFilteredExams = useMemo(
    () =>
      exams.filter(
        (exam) =>
          selectedAcademicYear === "all" ||
          !exam.academic_year ||
          String(exam.academic_year).trim() === selectedAcademicYear
      ),
    [exams, selectedAcademicYear]
  );

  const allSectionsOf = useCallback(
    (exam: Exam): ClassInfo[] => {
      if (exam.grade) {
        return classes.filter(
          (c) =>
            !!c.grade &&
            c.grade.trim().toLowerCase() === exam.grade?.trim().toLowerCase() &&
            (!exam.school_branch_id ||
              !c.school_branch_id ||
              c.school_branch_id === exam.school_branch_id)
        );
      }
      if (exam.class_id) {
        return classes.filter((c) => c.id === exam.class_id);
      }
      return [];
    },
    [classes]
  );

  const visibleSectionsOf = useCallback(
    (exam: Exam): ClassInfo[] => {
      const base = allSectionsOf(exam);
      if (role === "teacher") {
        return base.filter((c) =>
          assignments.some(
            (a) =>
              a.class_id === c.id &&
              a.subject_id === exam.subject_id &&
              (!a.academic_year ||
                !exam.academic_year ||
                a.academic_year === exam.academic_year) &&
              (!a.school_branch_id ||
                !c.school_branch_id ||
                a.school_branch_id === c.school_branch_id)
          )
        );
      }
      if (role === "manager") {
        return branchId
          ? base.filter((c) => c.school_branch_id === branchId)
          : [];
      }
      return base;
    },
    [allSectionsOf, assignments, role, branchId]
  );

  const accessibleExams = useMemo(
    () => yearFilteredExams.filter((exam) => visibleSectionsOf(exam).length > 0),
    [yearFilteredExams, visibleSectionsOf]
  );

  const examSemester = (exam: Exam) => {
    const raw =
      `${exam.assessment_semester ?? ""} ${exam.term ?? ""} ${
        exam.exam_name ?? ""
      }`.toLowerCase();
    if (
      /semester\s*2|sem\s*2|term\s*2|\b2nd\b|\bsecond\b/.test(raw) ||
      exam.assessment_semester === 2
    )
      return "2";
    if (
      /semester\s*1|sem\s*1|term\s*1|\b1st\b|\bfirst\b/.test(raw) ||
      exam.assessment_semester === 1
    )
      return "1";
    return "other";
  };

  const semesterFilteredExams = useMemo(
    () =>
      accessibleExams.filter(
        (exam) =>
          selectedSemester === "all" || examSemester(exam) === selectedSemester
      ),
    [accessibleExams, selectedSemester]
  );

  const examGroupOptions = useMemo(() => {
    const map = new Map<string, string>();
    semesterFilteredExams.forEach((e) => {
      const key = e.exam_name.trim().toLowerCase();
      if (!map.has(key)) map.set(key, e.exam_name.trim());
    });
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [semesterFilteredExams]);

  const activeExams = useMemo(
    () =>
      semesterFilteredExams.filter(
        (exam) =>
          selectedExamGroup === "all" ||
          exam.exam_name.trim().toLowerCase() === selectedExamGroup
      ),
    [semesterFilteredExams, selectedExamGroup]
  );

  const visibleClasses = useMemo(() => {
    const map = new Map<string, ClassInfo>();
    activeExams.forEach((exam) =>
      visibleSectionsOf(exam).forEach((sec) => map.set(sec.id, sec))
    );
    if (!map.size && isTeacher) {
      assignments
        .filter(
          (a) =>
            selectedAcademicYear === "all" ||
            !a.academic_year ||
            a.academic_year === selectedAcademicYear
        )
        .forEach((a) => {
          const cls = classes.find((c) => c.id === a.class_id);
          if (cls) map.set(cls.id, cls);
        });
    }
    return Array.from(map.values()).sort(
      (a, b) =>
        String(a.grade || "").localeCompare(String(b.grade || "")) ||
        a.class_name.localeCompare(b.class_name)
    );
  }, [
    activeExams,
    visibleSectionsOf,
    isTeacher,
    assignments,
    classes,
    selectedAcademicYear,
  ]);

  const branchFilterOptions = useMemo(() => {
    const ids = new Set(
      visibleClasses.map((c) => c.school_branch_id).filter(Boolean) as string[]
    );
    return schoolBranches
      .filter((b) => ids.has(b.id))
      .sort((a, b) => a.branch_name.localeCompare(b.branch_name));
  }, [visibleClasses, schoolBranches]);

  const gradeFilterOptions = useMemo(
    () =>
      Array.from(
        new Set(
          visibleClasses
            .filter(
              (c) => branchFilter === "all" || c.school_branch_id === branchFilter
            )
            .map((c) => String(c.grade || "").trim())
            .filter(Boolean)
        )
      ).sort(),
    [visibleClasses, branchFilter]
  );

  const filteredSections = useMemo(
    () =>
      visibleClasses.filter(
        (c) =>
          (branchFilter === "all" || c.school_branch_id === branchFilter) &&
          (gradeFilter === "all" || String(c.grade || "").trim() === gradeFilter)
      ),
    [visibleClasses, branchFilter, gradeFilter]
  );

  useEffect(() => {
    if (
      selectedClassId !== "all" &&
      !filteredSections.some((c) => c.id === selectedClassId)
    ) {
      setSelectedClassId("all");
    }
  }, [filteredSections, selectedClassId]);

  useEffect(() => {
    if (
      selectedExamGroup !== "all" &&
      !examGroupOptions.some((g) => g.key === selectedExamGroup)
    ) {
      setSelectedExamGroup("all");
    }
  }, [examGroupOptions, selectedExamGroup]);

  const targetSections = useMemo(() => {
    if (selectedClassId === "all") return filteredSections;
    const found = filteredSections.find((c) => c.id === selectedClassId);
    return found ? [found] : filteredSections;
  }, [selectedClassId, filteredSections]);

  const selectedClass = useMemo(
    () => (targetSections.length === 1 ? targetSections[0] : null),
    [targetSections]
  );

  const scopeTitle = useMemo(() => {
    const yearPrefix =
      selectedAcademicYear !== "all" ? `${selectedAcademicYear} · ` : "";
    if (selectedClass) return `${yearPrefix}${selectedClass.class_name}`;
    if (gradeFilter !== "all")
      return `${yearPrefix}Grade ${gradeFilter} (${targetSections.length} sections)`;
    if (branchFilter !== "all") {
      const b = schoolBranches.find((x) => x.id === branchFilter);
      return `${yearPrefix}${b?.branch_name || "Branch"} (${
        targetSections.length
      } sections)`;
    }
    return `${yearPrefix}All Sections (${targetSections.length})`;
  }, [
    selectedAcademicYear,
    selectedClass,
    gradeFilter,
    branchFilter,
    schoolBranches,
    targetSections.length,
  ]);

  /* =======================================================
     CACHE & PROFILE
  ======================================================= */

  const savePageCache = useCallback((data: Record<string, unknown>) => {
    const previous = getStored<Record<string, unknown>>(getScopedCacheKey(), {});
    saveStored(getScopedCacheKey(), {
      ...previous,
      ...data,
      saved_at: new Date().toISOString(),
    });
  }, []);

  const loadPageCache = useCallback(() => {
    const cached = getStored<Record<string, any>>(getScopedCacheKey(), null);
    if (!cached) return;
    if (cached.exams) setExams(cached.exams);
    if (cached.allStudents) setAllStudents(cached.allStudents);
    if (cached.allMemberships) setAllMemberships(cached.allMemberships);
    if (cached.allExamResults) setAllExamResults(cached.allExamResults);
    if (cached.assignments) setAssignments(cached.assignments);
    if (cached.classes) setClasses(cached.classes);
    if (cached.schoolBranches) setSchoolBranches(cached.schoolBranches);
    if (cached.subjects) setSubjects(cached.subjects);
    if (cached.gradeSubjectLinks) setGradeSubjectLinks(cached.gradeSubjectLinks);
    if (cached.schoolAcademicYear) setSchoolAcademicYear(cached.schoolAcademicYear);
    if (cached.schoolInfo) setSchoolInfo(cached.schoolInfo);
    if (cached.gradeReportSettings) setGradeReportSettings(cached.gradeReportSettings);
    if (cached.calendarSystem === "gregorian" || cached.calendarSystem === "ethiopian")
      setCalendarSystem(cached.calendarSystem);
  }, []);

  const resolveProfile = useCallback(async () => {
    let authUser: any = null;
    try {
      const { data } = await supabase.auth.getUser();
      authUser = data?.user || null;
    } catch {
      authUser = null;
    }

    if (!authUser) {
      try {
        const { data } = await supabase.auth.getSession();
        authUser = data?.session?.user || null;
      } catch {
        authUser = null;
      }
    }

    const knownUserId =
      authUser?.id || profile?.authUserId || profile?.user_id || profile?.id;
    let currentProfile: any =
      profile ||
      (knownUserId ? getStored(scopedProfileKey(knownUserId), null) : null);

    const resolvedUserId =
      knownUserId ||
      currentProfile?.authUserId ||
      currentProfile?.user_id ||
      currentProfile?.id;

    if (!resolvedUserId) {
      throw new Error("Authenticated user profile not found.");
    }

    let userData: any = null;
    if (navigator.onLine) {
      const { data, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", resolvedUserId)
        .maybeSingle();

      if (!userError) userData = data;
    }

    currentProfile = { ...(currentProfile || {}), ...(userData || {}) };

    let roleName =
      currentProfile?.role_name ||
      currentProfile?.roles?.name ||
      currentProfile?.role?.name ||
      (typeof currentProfile?.role === "string" ? currentProfile.role : "") ||
      currentProfile?.user_role ||
      "";

    if (!roleName && currentProfile?.role_id && navigator.onLine) {
      const { data: roleData } = await supabase
        .from("roles")
        .select("id, name, role, title")
        .eq("id", currentProfile.role_id)
        .maybeSingle();

      roleName = roleData?.name || roleData?.role || roleData?.title || "";
    }

    const normalizedRole = String(roleName)
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");

    const roleAliases: Record<string, string> = {
      school_owner: "owner",
      schoolowner: "owner",
      school_manager: "manager",
      schoolmanager: "manager",
      class_teacher: "teacher",
      subject_teacher: "teacher",
    };

    const finalRole = roleAliases[normalizedRole] || normalizedRole;
    const resolvedSchoolId = currentProfile?.school_id || "";
    scopeRef.current = { schoolId: resolvedSchoolId, userId: resolvedUserId };
    const resolvedBranchId =
      currentProfile?.school_branch_id || currentProfile?.branch_id || "";

    if (!resolvedSchoolId) {
      throw new Error("School ID is missing from the user profile.");
    }

    const finalProfile = {
      ...currentProfile,
      id: resolvedUserId,
      authUserId: resolvedUserId,
      school_id: resolvedSchoolId,
      school_branch_id: resolvedBranchId,
      role_name: finalRole,
    };

    saveStored(scopedProfileKey(resolvedUserId), finalProfile);

    setUserId(resolvedUserId);
    setSchoolId(resolvedSchoolId);
    setBranchId(resolvedBranchId);
    setRole(finalRole);

    return {
      userId: resolvedUserId,
      schoolId: resolvedSchoolId,
      branchId: resolvedBranchId,
      role: finalRole,
    };
  }, [profile]);

  /* =======================================================
     FETCH DATA
  ======================================================= */

  const fetchSchoolSettings = useCallback(
    async (currentSchoolId: string) => {
      const [{ data }, { data: schoolRow }] = await Promise.all([
        supabase
          .from("school_settings")
          .select(
            "academic_year, calendar_system, calendar_type, grade_report_settings, logo_url"
          )
          .eq("school_id", currentSchoolId)
          .maybeSingle(),
        supabase
          .from("schools")
          .select(
            "school_name, logo_url, phone, email, website, address, city, country, principal_name, academic_year"
          )
          .eq("id", currentSchoolId)
          .maybeSingle(),
      ]);
      setSchoolInfo(schoolRow || null);
      const reportSettings = (data?.grade_report_settings || {}) as Record<string, any>;
      setGradeReportSettings(reportSettings);
      const cal = String(
        data?.calendar_system ||
          (data?.calendar_type === "GRE"
            ? "gregorian"
            : data?.calendar_type === "ETH"
            ? "ethiopian"
            : "ethiopian")
      ).toLowerCase();
      setCalendarSystem(cal === "gregorian" ? "gregorian" : "ethiopian");

      const yr = String(
        data?.academic_year || schoolRow?.academic_year || ""
      ).trim();
      setSchoolAcademicYear(yr);
      savePageCache({
        schoolAcademicYear: yr,
        schoolInfo: schoolRow || null,
        gradeReportSettings: reportSettings,
        calendarSystem: cal === "gregorian" ? "gregorian" : "ethiopian",
      });
      return yr;
    },
    [savePageCache]
  );

  const fetchTeacherAssignments = useCallback(
    async (teacherUserId: string, currentSchoolId: string) => {
      const { data: teacher, error: teacherError } = await supabase
        .from("teachers")
        .select("id")
        .eq("user_id", teacherUserId)
        .eq("school_id", currentSchoolId)
        .maybeSingle();

      if (teacherError) throw teacherError;
      if (!teacher) {
        setAssignments([]);
        return;
      }

      const { data, error: assignmentError } = await supabase
        .from("teacher_assignments")
        .select("id, class_id, subject_id, academic_year, school_branch_id")
        .eq("school_id", currentSchoolId)
        .eq("teacher_id", teacher.id);

      if (assignmentError) throw assignmentError;

      const rows = (data || []) as Assignment[];
      setAssignments(rows);
      savePageCache({ assignments: rows });
    },
    [savePageCache]
  );

  const fetchSchoolBranches = useCallback(
    async (currentSchoolId: string) => {
      const { data, error: branchError } = await supabase
        .from("school_branches")
        .select("id, branch_name")
        .eq("school_id", currentSchoolId)
        .order("branch_name", { ascending: true });

      if (branchError) throw branchError;

      const rows = (data || []) as SchoolBranch[];
      setSchoolBranches(rows);
      savePageCache({ schoolBranches: rows });
    },
    [savePageCache]
  );

  const fetchClassesSubjectsAndGradeSubjects = useCallback(
    async (currentSchoolId: string) => {
      const [
        { data: classData, error: classError },
        { data: subjectData, error: subjectError },
        { data: gsData, error: gsError },
      ] = await Promise.all([
        supabase
          .from("classes")
          .select("id, class_name, grade, section, school_branch_id")
          .eq("school_id", currentSchoolId),
        supabase
          .from("subjects")
          .select("id, subject_name, subject_code")
          .eq("school_id", currentSchoolId),
        supabase
          .from("grade_subjects")
          .select("id, school_id, grade, subject_id")
          .eq("school_id", currentSchoolId),
      ]);

      if (classError) throw classError;
      if (subjectError) throw subjectError;
      if (gsError && gsError.code !== "42P01") throw gsError;

      const classRows = (classData || []) as ClassInfo[];
      const subjectRows = (subjectData || []) as SubjectInfo[];
      const gsRows = (gsData || []) as GradeSubjectLink[];

      setClasses(classRows);
      setSubjects(subjectRows);
      setGradeSubjectLinks(gsRows);
      savePageCache({
        classes: classRows,
        subjects: subjectRows,
        gradeSubjectLinks: gsRows,
      });
    },
    [savePageCache]
  );

  const fetchExamsAndRoster = useCallback(
    async (currentSchoolId: string, academicYear: string) => {
      const { data: examData, error: examError } = await supabase
        .from("exams")
        .select("*")
        .eq("school_id", currentSchoolId)
        .order("exam_date", { ascending: false });

      if (examError) throw examError;
      const examRows = (examData || []) as Exam[];
      setExams(examRows);
      savePageCache({ exams: examRows });

      const examIds = examRows.map((e) => e.id);
      const [resultsRes, studentsRes, memberRes] = await Promise.all([
        examIds.length
          ? supabase.from("exam_results").select("*").in("exam_id", examIds)
          : Promise.resolve({ data: [], error: null }),
        supabase
          .from("students")
          .select(
            "id, school_id, admission_number, first_name, last_name, second_name, status"
          )
          .eq("school_id", currentSchoolId)
          .order("first_name", { ascending: true }),
        academicYear
          ? supabase
              .from("student_classes")
              .select("student_id, class_id")
              .eq("academic_year", academicYear)
              .eq("status", "active")
          : supabase
              .from("student_classes")
              .select("student_id, class_id")
              .eq("status", "active"),
      ]);

      if (resultsRes.error) throw resultsRes.error;
      if (studentsRes.error) throw studentsRes.error;
      if (memberRes.error) throw memberRes.error;

      const resRows = (resultsRes.data || []) as ExamResult[];
      const stRows = (studentsRes.data || []) as Student[];
      const memRows = Array.from(
        new Map(
          ((memberRes.data || []) as Membership[]).map((m) => [
            `${m.student_id}:${m.class_id}`,
            m,
          ])
        ).values()
      );

      setAllExamResults(resRows);
      setAllStudents(stRows);
      setAllMemberships(memRows);
      savePageCache({
        allExamResults: resRows,
        allStudents: stRows,
        allMemberships: memRows,
      });
    },
    [savePageCache]
  );

  const fetchAssessmentDetails = useCallback(
    async (currentSchoolId: string, sectionsList: ClassInfo[]) => {
      const targetYear = effectiveAcademicYear;
      if (!sectionsList.length || !targetYear) return;

      const primarySec = sectionsList[0];
      const cache = getStored<Record<string, any>>(getScopedCacheKey(), {});
      const assessmentCacheKey = `grade-report:${targetYear}:${primarySec.id}`;
      const cachedAssessment = cache.assessmentDetails?.[assessmentCacheKey];
      const applyAssessmentCache = (value: any) => {
        setAssessmentComponents(value?.components || []);
        setAssessmentScores(value?.scores || []);
        setGradeScaleRows(value?.gradeScales || []);
      };

      if (!navigator.onLine) {
        if (cachedAssessment) applyAssessmentCache(cachedAssessment);
        else {
          setAssessmentComponents([]);
          setAssessmentScores([]);
          setGradeScaleRows([]);
        }
        return;
      }

      try {
        const secIds = sectionsList.map((s) => s.id);
        const { data: classStructureLinks, error: linksError } = await supabase
          .from("assessment_structure_classes")
          .select("structure_id, class_id")
          .in("class_id", secIds);
        if (linksError) throw linksError;

        const structureIds = Array.from(
          new Set(
            (classStructureLinks || [])
              .map((row: any) => row.structure_id)
              .filter(Boolean)
          )
        );

        let activeStructureIds: string[] = [];
        if (structureIds.length) {
          const { data: structures, error: structuresError } = await supabase
            .from("assessment_structures")
            .select("id, version, status")
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear)
            .eq("status", "active")
            .in("id", structureIds)
            .order("version", { ascending: false });
          if (structuresError) throw structuresError;
          activeStructureIds = (structures || []).map((row: any) => row.id);
        }

        if (!activeStructureIds.length) {
          const emptyAssessment = {
            components: [],
            scores: [],
            gradeScales: [],
          };
          applyAssessmentCache(emptyAssessment);
          return;
        }

        const [compRes, scoreRes, scaleRes, classExamsRes] = await Promise.all([
          supabase
            .from("assessment_components")
            .select(
              "id, structure_id, component_name, component_code, max_marks, sort_order"
            )
            .in("structure_id", activeStructureIds)
            .order("sort_order", { ascending: true }),
          supabase
            .from("student_assessment_scores")
            .select(
              "id, school_id, structure_id, component_id, student_id, class_id, subject_id, semester, marks, is_absent, is_excused, result_status, remarks"
            )
            .eq("school_id", currentSchoolId)
            .in("class_id", secIds)
            .in("structure_id", activeStructureIds),
          supabase
            .from("grading_scales")
            .select(
              "id, grade_label, min_percentage, max_percentage, grade_description, sort_order"
            )
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear)
            .order("sort_order", { ascending: true }),
          supabase
            .from("exams")
            .select(
              "id, school_id, exam_name, exam_type, class_id, grade, school_branch_id, subject_id, academic_year, assessment_structure_id, assessment_semester"
            )
            .eq("school_id", currentSchoolId)
            .eq("academic_year", targetYear),
        ]);

        if (compRes.error) throw compRes.error;
        if (scoreRes.error) throw scoreRes.error;
        if (scaleRes.error) throw scaleRes.error;
        if (classExamsRes.error) throw classExamsRes.error;

        const components = (compRes.data || []).map((c: any) => ({
          id: c.id,
          structure_id: c.structure_id,
          component_name: c.component_name,
          component_code: c.component_code,
          max_marks: Number(c.max_marks || 0),
          sort_order: Number(c.sort_order || 0),
        })) as AssessmentComponentRow[];

        const classExamIds = (classExamsRes.data || []).map((row: any) => row.id);
        let releasedExamRows: any[] = [];
        if (classExamIds.length) {
          const { data: resultRows, error: resultError } = await supabase
            .from("exam_results")
            .select(
              "id, exam_id, student_id, subject_id, marks, result_status, is_absent, is_excused, remarks"
            )
            .in("exam_id", classExamIds)
            .in("result_status", ["approved", "published", "locked"]);
          if (resultError) throw resultError;
          releasedExamRows = resultRows || [];
        }

        const normalizeAssessmentName = (value: unknown) =>
          String(value || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, " ")
            .trim();
        const mergedScores = (scoreRes.data || []) as StudentAssessmentScoreRow[];

        for (const examRow of (classExamsRes.data || []) as any[]) {
          const examName = normalizeAssessmentName(
            `${examRow.exam_type || ""} ${examRow.exam_name || ""}`
          );
          const structureComponents = examRow.assessment_structure_id
            ? components.filter(
                (component) =>
                  component.structure_id === examRow.assessment_structure_id
              )
            : components;
          const componentMatchesExam = (component: AssessmentComponentRow) => {
            const componentName = normalizeAssessmentName(
              `${component.component_name} ${component.component_code || ""}`
            );
            const has = (...terms: string[]) =>
              terms.some((term) => componentName.includes(term));
            if (/(mid|midterm|mid term)/.test(examName))
              return has("mid exam", "midterm", "mid term", "mid examination");
            if (/(final|end term|endterm)/.test(examName))
              return has(
                "final exam",
                "final examination",
                "end term",
                "endterm"
              );
            if (/(assignment|homework|classwork)/.test(examName))
              return has("assignment", "homework", "classwork");
            if (/(book|notebook|exercise)/.test(examName))
              return has("book evaluation", "book work", "notebook", "exercise");
            const tokens = examName
              .split(" ")
              .filter((token) => token.length > 3);
            return (
              tokens.length > 0 &&
              tokens.some((token) => componentName.includes(token))
            );
          };
          const matchedComponent =
            structureComponents.find(componentMatchesExam) ||
            (structureComponents.length === 1 ? structureComponents[0] : null);
          if (!matchedComponent) continue;

          const resultsForExam = releasedExamRows.filter(
            (result) => result.exam_id === examRow.id
          );
          for (const result of resultsForExam) {
            const studentClassId =
              allMemberships.find((m) => m.student_id === result.student_id)
                ?.class_id ||
              examRow.class_id ||
              primarySec.id;
            const semesterNumber = Number(examRow.assessment_semester || 1);
            const existingIndex = mergedScores.findIndex(
              (score) =>
                score.student_id === result.student_id &&
                score.subject_id === (result.subject_id || examRow.subject_id) &&
                score.component_id === matchedComponent.id &&
                Number(score.semester) === semesterNumber
            );
            const linkedScore: StudentAssessmentScoreRow = {
              id:
                existingIndex >= 0
                  ? mergedScores[existingIndex].id
                  : `exam-result-${examRow.id}-${result.student_id}`,
              school_id: currentSchoolId,
              structure_id:
                matchedComponent.structure_id || activeStructureIds[0],
              component_id: matchedComponent.id,
              student_id: result.student_id,
              class_id: studentClassId,
              subject_id: result.subject_id || examRow.subject_id,
              semester: semesterNumber,
              marks: result.marks === null ? null : Number(result.marks),
              is_absent: !!result.is_absent,
              is_excused: !!result.is_excused,
              result_status: result.result_status,
              remarks: result.remarks || null,
            };
            if (existingIndex >= 0) mergedScores[existingIndex] = linkedScore;
            else mergedScores.push(linkedScore);
          }
        }

        const assessmentDetails = {
          components,
          scores: mergedScores,
          gradeScales: (scaleRes.data || []).map((g: any) => ({
            id: g.id,
            grade_label: g.grade_label,
            min_percentage: Number(g.min_percentage),
            max_percentage: Number(g.max_percentage),
            grade_description: g.grade_description || "",
            sort_order: Number(g.sort_order || 0),
          })) as GradeScaleRow[],
        };
        applyAssessmentCache(assessmentDetails);
        saveStored(getScopedCacheKey(), {
          ...cache,
          assessmentDetails: {
            ...(cache.assessmentDetails || {}),
            [assessmentCacheKey]: assessmentDetails,
          },
          saved_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn("Assessment details fetch warning:", err);
      }
    },
    [effectiveAcademicYear, allMemberships]
  );

  const loadPage = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const current = await resolveProfile();
      if (!["owner", "manager", "teacher"].includes(current.role)) {
        setRole(current.role);
        setLoading(false);
        return;
      }

      if (current.role === "teacher") {
        setActiveTab("broadsheet");
      }

      if (!navigator.onLine) {
        loadPageCache();
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const [, yr] = await Promise.all([
        fetchClassesSubjectsAndGradeSubjects(current.schoolId),
        fetchSchoolSettings(current.schoolId),
        fetchSchoolBranches(current.schoolId),
      ]);

      if (current.role === "teacher") {
        await fetchTeacherAssignments(current.userId, current.schoolId);
      }

      await fetchExamsAndRoster(current.schoolId, yr);
      if (yr) setSchoolAcademicYear(yr);
    } catch (err: any) {
      console.error("Exam Results loading error:", err);
      loadPageCache();
      if (navigator.onLine) {
        setError(err?.message || lang.error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    resolveProfile,
    fetchClassesSubjectsAndGradeSubjects,
    fetchSchoolSettings,
    fetchSchoolBranches,
    fetchTeacherAssignments,
    fetchExamsAndRoster,
    loadPageCache,
    lang.error,
  ]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPage();
  };

  useEffect(() => {
    if (!schoolId || !filteredSections.length || !effectiveAcademicYear) return;
    void fetchAssessmentDetails(schoolId, filteredSections);
  }, [
    schoolId,
    filteredSections,
    effectiveAcademicYear,
    fetchAssessmentDetails,
    online,
  ]);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      void loadPage();
    };
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [loadPage]);

  /* =======================================================
     GRADE SCALE RESOLVER
  ======================================================= */

  const resolveGradeLabel = useCallback(
    (pct: number | null) => {
      if (pct === null || Number.isNaN(pct)) return "—";
      if (gradeScaleRows.length) {
        const matched = gradeScaleRows.find(
          (g) =>
            pct >= Number(g.min_percentage) && pct <= Number(g.max_percentage)
        );
        if (matched) return matched.grade_label;
      }
      if (pct >= 90) return "A+";
      if (pct >= 80) return "A";
      if (pct >= 70) return "B";
      if (pct >= 60) return "C";
      if (pct >= 50) return "D";
      return "F";
    },
    [gradeScaleRows]
  );

  const getStudentName = (student: Student) =>
    [student.first_name, student.second_name, student.last_name]
      .filter(Boolean)
      .join(" ");

  /* =======================================================
     BROADSHEET ENGINE (WORKS FOR BOTH "ALL SECTIONS" AND SINGLE SECTION)
  ======================================================= */

  const scopedStudentsWithClass = useMemo(() => {
    if (!targetSections.length)
      return [] as Array<{ student: Student; classInfo: ClassInfo }>;
    const secMap = new Map(targetSections.map((s) => [s.id, s]));
    const seen = new Set<string>();
    const list: Array<{ student: Student; classInfo: ClassInfo }> = [];

    allMemberships.forEach((m) => {
      const sec = secMap.get(m.class_id);
      if (!sec) return;
      const st = allStudents.find((s) => s.id === m.student_id);
      if (!st) return;
      const key = `${sec.id}:${st.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      list.push({ student: st, classInfo: sec });
    });

    return list;
  }, [targetSections, allMemberships, allStudents]);

  const scopeExams = useMemo(() => {
    if (!targetSections.length) return [];
    const secIds = new Set(targetSections.map((s) => s.id));
    return activeExams.filter((exam) =>
      visibleSectionsOf(exam).some((sec) => secIds.has(sec.id))
    );
  }, [activeExams, targetSections, visibleSectionsOf]);

  const broadsheetSubjects = useMemo(() => {
    const examSubjectIds = new Set(scopeExams.map((e) => e.subject_id));
    if (examSubjectIds.size > 0) {
      return subjects
        .filter((s) => examSubjectIds.has(s.id))
        .sort((a, b) => a.subject_name.localeCompare(b.subject_name));
    }
    const gradeKeys = new Set(
      targetSections.map((c) => String(c.grade || "").trim().toLowerCase())
    );
    const linkedIds = new Set(
      gradeSubjectLinks
        .filter((g) =>
          gradeKeys.has(String(g.grade || "").trim().toLowerCase())
        )
        .map((g) => g.subject_id)
    );
    return subjects
      .filter((s) => linkedIds.has(s.id))
      .sort((a, b) => a.subject_name.localeCompare(b.subject_name));
  }, [scopeExams, subjects, targetSections, gradeSubjectLinks]);

  const broadsheetRows: BroadsheetRow[] = useMemo(() => {
    if (!scopedStudentsWithClass.length) return [];

    const rowsWithoutRank: BroadsheetRow[] = scopedStudentsWithClass.map(
      ({ student, classInfo }) => {
        const studentApplicableExams = scopeExams.filter((ex) =>
          visibleSectionsOf(ex).some((sec) => sec.id === classInfo.id)
        );
        const cells: Record<string, BroadsheetSubjectCell> = {};
        let totalEarned = 0;
        let totalPossible = 0;
        let subjectsTaken = 0;
        let pctSum = 0;
        let failedSubjectsCount = 0;
        const failedSubjectNames: string[] = [];
        const atRiskSubjects: { name: string; pct: number }[] = [];
        const missingSubjectNames: string[] = [];

        for (const subj of broadsheetSubjects) {
          const subjExams = studentApplicableExams.filter(
            (e) => e.subject_id === subj.id
          );
          if (!subjExams.length) {
            cells[subj.id] = {
              subjectId: subj.id,
              marks: null,
              maxMarks: 0,
              pct: null,
              isAbsent: false,
              isExcused: false,
              status: null,
              isFailedSubject: false,
            };
            continue;
          }

          const subjExamIds = new Set(subjExams.map((e) => e.id));
          const subjResults = allExamResults.filter(
            (r) => subjExamIds.has(r.exam_id) && r.student_id === student.id
          );

          if (!subjResults.length) {
            missingSubjectNames.push(subj.subject_name);
            cells[subj.id] = {
              subjectId: subj.id,
              marks: null,
              maxMarks: subjExams.reduce(
                (s, e) => s + Number(e.max_marks || 0),
                0
              ),
              pct: null,
              isAbsent: false,
              isExcused: false,
              status: null,
              isFailedSubject: false,
            };
            continue;
          }

          let earned = 0;
          let max = 0;
          let hasNumeric = false;
          let allAbsent = true;
          let allExcused = true;

          for (const exam of subjExams) {
            const res = subjResults.find((r) => r.exam_id === exam.id);
            const m = Number(exam.max_marks || 0);
            const p = Number(exam.passing_marks ?? m * 0.5);
            if (!res) {
              allAbsent = false;
              allExcused = false;
              continue;
            }
            if (res.is_excused) {
              allAbsent = false;
              continue;
            }
            if (res.is_absent) {
              allExcused = false;
              max += m;
              hasNumeric = true;
              continue;
            }
            if (res.marks !== null && res.marks !== undefined) {
              allAbsent = false;
              allExcused = false;
              earned += Number(res.marks);
              max += m;
              hasNumeric = true;
            }
          }

          const pct =
            hasNumeric && max > 0
              ? Number(((earned / max) * 100).toFixed(1))
              : null;
          const status = minStatus(subjResults.map((r) => r.result_status));
          const isFailedSubject = hasNumeric && max > 0 && pct !== null && pct < 50;

          cells[subj.id] = {
            subjectId: subj.id,
            marks: hasNumeric ? earned : null,
            maxMarks: max,
            pct,
            isAbsent: allAbsent && !hasNumeric,
            isExcused: allExcused && !hasNumeric,
            status,
            isFailedSubject,
          };

          if (hasNumeric && max > 0 && pct !== null) {
            totalEarned += earned;
            totalPossible += max;
            subjectsTaken += 1;
            pctSum += pct;
            if (pct < 59) {
              atRiskSubjects.push({ name: subj.subject_name, pct });
            }
            if (isFailedSubject) {
              failedSubjectsCount += 1;
              failedSubjectNames.push(subj.subject_name);
            }
          } else {
            missingSubjectNames.push(subj.subject_name);
          }
        }

        const averagePct =
          subjectsTaken > 0
            ? Number((pctSum / subjectsTaken).toFixed(2))
            : null;
        const gradeLabel = resolveGradeLabel(averagePct);
        const passed =
          averagePct === null
            ? null
            : requireAllSubjectsPass
            ? averagePct >= 50 && failedSubjectsCount === 0
            : averagePct >= 50;

        return {
          student,
          className: classInfo.class_name,
          cells,
          totalEarned: Number(totalEarned.toFixed(2)),
          totalPossible,
          subjectsTaken,
          expectedSubjects: broadsheetSubjects.length,
          missingSubjectsCount: Math.max(
            0,
            broadsheetSubjects.length - subjectsTaken
          ),
          missingSubjectNames,
          failedSubjectNames,
          atRiskSubjects,
          averagePct,
          gradeLabel,
          passed,
          failedSubjectsCount,
          rank: null,
        };
      }
    );

    const ranked = [...rowsWithoutRank]
      .filter((r) => r.averagePct !== null)
      .sort((a, b) => Number(b.averagePct) - Number(a.averagePct));

    const rankByStudent = new Map<string, number>();
    let currentRank = 0;
    let prevScore: number | null = null;
    ranked.forEach((row, idx) => {
      if (prevScore === null || row.averagePct !== prevScore) {
        currentRank = idx + 1;
        prevScore = row.averagePct;
      }
      rankByStudent.set(row.student.id, currentRank);
    });

    return rowsWithoutRank.map((row) => ({
      ...row,
      rank: rankByStudent.get(row.student.id) ?? null,
    }));
  }, [
    scopedStudentsWithClass,
    broadsheetSubjects,
    scopeExams,
    visibleSectionsOf,
    allExamResults,
    resolveGradeLabel,
    requireAllSubjectsPass,
  ]);

  /* =======================================================
     MIDTERM CARD ANALYTICS (ALWAYS SHOWS MIDTERM WHEN EXAM = ALL, OR SELECTED EXAM WHEN SPECIFIC)
  ======================================================= */

  const midtermAnalytics = useMemo(() => {
    const isAllExamsSelected = selectedExamGroup === "all";
    const fallbackLabel = isAllExamsSelected
      ? "Midterm"
      : examGroupOptions.find((g) => g.key === selectedExamGroup)?.label ||
        "Selected Exam";

    if (!scopedStudentsWithClass.length) {
      return {
        hasExamData: false,
        examLabel: fallbackLabel,
        subjectsCount: 0,
        perSubjectMax: 0,
        totalPossible: 0,
        avgEarned: null as number | null,
        avgPct: null as number | null,
        topScorers: [] as MidtermStudentSummary[],
        failedStudents: [] as MidtermStudentSummary[],
        passedCount: 0,
        evaluatedCount: 0,
      };
    }

   const matchingExams = semesterFilteredExams.filter((ex) => {
      const matchesExamType = isAllExamsSelected
        ? true
        : ex.exam_name.trim().toLowerCase() === selectedExamGroup;
      const matchesScope = visibleSectionsOf(ex).some((c) =>
        targetSections.some((ts) => ts.id === c.id)
      );
      return matchesExamType && matchesScope;
    });

    if (!matchingExams.length) {
      return {
        hasExamData: false,
        examLabel: fallbackLabel,
        subjectsCount: 0,
        perSubjectMax: 0,
        totalPossible: 0,
        avgEarned: null as number | null,
        avgPct: null as number | null,
        topScorers: [] as MidtermStudentSummary[],
        failedStudents: [] as MidtermStudentSummary[],
        passedCount: 0,
        evaluatedCount: 0,
      };
    }

    const subjectExamMap = new Map<string, Exam>();
    matchingExams.forEach((ex) => {
      if (!subjectExamMap.has(ex.subject_id)) {
        subjectExamMap.set(ex.subject_id, ex);
      }
    });
    const uniqueExams = Array.from(subjectExamMap.values());
    // 👇 HALKAN AYAA LA GALIYAA
    const cardHeadingLabel = isAllExamsSelected
      ? "All Examinations"
      : uniqueExams[0]?.exam_name || fallbackLabel;
    const subjectsCount = uniqueExams.length;
    const totalPossible = uniqueExams.reduce(
      (sum, ex) => sum + Number(ex.max_marks || 0),
      0
    );
    const perSubjectMax =
      subjectsCount > 0 ? Number((totalPossible / subjectsCount).toFixed(1)) : 0;

    const studentSummaries: MidtermStudentSummary[] = scopedStudentsWithClass
      .map(({ student, classInfo }) => {
        let earned = 0;
        let possibleForStudent = 0;
        let passReqTotal = 0;
        let takenCount = 0;

        for (const ex of uniqueExams) {
          const res = allExamResults.find(
            (r) => r.exam_id === ex.id && r.student_id === student.id
          );
          if (!res || res.is_excused) continue;
          const m = Number(ex.max_marks || 0);
          const p = Number(ex.passing_marks ?? m * 0.5);
          if (res.is_absent) {
            possibleForStudent += m;
            passReqTotal += p;
            takenCount += 1;
            continue;
          }
          if (res.marks !== null && res.marks !== undefined) {
            earned += Number(res.marks);
            possibleForStudent += m;
            passReqTotal += p;
            takenCount += 1;
          }
        }

        if (takenCount === 0 || possibleForStudent <= 0) return null;

        const avgPct = Number(((earned / possibleForStudent) * 100).toFixed(1));
        const passed =
          passReqTotal > 0 ? earned >= passReqTotal : avgPct >= 50;

        return {
          student,
          className: classInfo.class_name,
          earned: Number(earned.toFixed(1)),
          maxPossible: possibleForStudent,
          subjectsCount: takenCount,
          avgPct,
          passed,
        };
      })
      .filter((x): x is MidtermStudentSummary => x !== null);

    const evaluatedCount = studentSummaries.length;
    const passedCount = studentSummaries.filter((s) => s.passed).length;
    const avgEarned =
      evaluatedCount > 0
        ? Number(
            (
              studentSummaries.reduce((sum, s) => sum + s.earned, 0) /
              evaluatedCount
            ).toFixed(1)
          )
        : null;
    const avgPct =
      evaluatedCount > 0
        ? Number(
            (
              studentSummaries.reduce((sum, s) => sum + s.avgPct, 0) /
              evaluatedCount
            ).toFixed(1)
          )
        : null;

    const topScorers = [...studentSummaries]
      .sort((a, b) => b.avgPct - a.avgPct || b.earned - a.earned)
      .slice(0, 3);

    const failedStudents = [...studentSummaries]
      .filter((s) => !s.passed)
      .sort((a, b) => a.avgPct - b.avgPct);

    return {
      hasExamData: true,
      examLabel: cardHeadingLabel,
      subjectsCount,
      perSubjectMax,
      totalPossible,
      avgEarned,
      avgPct,
      topScorers,
      failedStudents,
      passedCount,
      evaluatedCount,
    };
  }, [
    scopedStudentsWithClass,
    semesterFilteredExams,
    selectedExamGroup,
    examGroupOptions,
    visibleSectionsOf,
    targetSections,
    allExamResults,
  ]);

  const broadsheetSubjectAverages = useMemo(() => {
    const map: Record<
      string,
      { avgMarks: number | null; avgPct: number | null; maxMarks: number }
    > = {};
    for (const subj of broadsheetSubjects) {
      const validCells = broadsheetRows
        .map((r) => r.cells[subj.id])
        .filter((c) => c && c.marks !== null && c.pct !== null);
      if (!validCells.length) {
        map[subj.id] = { avgMarks: null, avgPct: null, maxMarks: 0 };
        continue;
      }
      const avgMarks =
        validCells.reduce((s, c) => s + Number(c.marks || 0), 0) /
        validCells.length;
      const avgPct =
        validCells.reduce((s, c) => s + Number(c.pct || 0), 0) /
        validCells.length;
      map[subj.id] = {
        avgMarks: Number(avgMarks.toFixed(1)),
        avgPct: Number(avgPct.toFixed(1)),
        maxMarks: validCells[0].maxMarks,
      };
    }
    return map;
  }, [broadsheetSubjects, broadsheetRows]);

  const topThreeBroadsheet = useMemo(
    () =>
      [...broadsheetRows]
        .filter((r) => r.averagePct !== null)
        .sort((a, b) => Number(b.averagePct) - Number(a.averagePct))
        .slice(0, 3),
    [broadsheetRows]
  );

  const filteredBroadsheetRows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    const list = broadsheetRows.filter((row) => {
      const matchesSearch =
        !kw ||
        getStudentName(row.student).toLowerCase().includes(kw) ||
        row.className.toLowerCase().includes(kw) ||
        String(row.student.admission_number || "")
          .toLowerCase()
          .includes(kw);

      if (!matchesSearch) return false;

      if (quickFilter === "top")
        return row.averagePct !== null && row.averagePct >= 85;
      if (quickFilter === "passed") return row.passed === true;
      if (quickFilter === "failed") return row.passed === false;
      if (quickFilter === "incomplete") return row.missingSubjectsCount > 0;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name")
        return getStudentName(a.student).localeCompare(getStudentName(b.student));
      if (sortBy === "marks-desc")
        return (b.averagePct ?? -1) - (a.averagePct ?? -1);
      if (sortBy === "marks-asc")
        return (a.averagePct ?? 999) - (b.averagePct ?? 999);
      return (a.rank ?? 9999) - (b.rank ?? 9999);
    });
  }, [broadsheetRows, search, quickFilter, sortBy]);

  /* =======================================================
     AT-RISK STUDENTS ENGINE (RESPONDS TO ALL FILTERS & SEARCH)
  ======================================================= */

  const passedAverageThreshold = useMemo(() => {
    const passedScores = broadsheetRows
      .filter((r) => r.passed === true && r.averagePct !== null)
      .map((r) => Number(r.averagePct));
    if (!passedScores.length) return 50;
    return Number(
      (passedScores.reduce((a, b) => a + b, 0) / passedScores.length).toFixed(1)
    );
  }, [broadsheetRows]);

  const allAtRiskRows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return broadsheetRows.filter((row) => {
      const belowRiskAverage = row.averagePct !== null && row.averagePct < 59;
      const hasAtRiskSubject = row.atRiskSubjects.length > 0;
      const hasMissingSubject = row.missingSubjectsCount > 0;

      const isAtRisk =
        belowRiskAverage ||
        hasAtRiskSubject ||
        hasMissingSubject;

      if (!isAtRisk) return false;
      if (!kw) return true;

      return (
        getStudentName(row.student).toLowerCase().includes(kw) ||
        row.className.toLowerCase().includes(kw) ||
        String(row.student.admission_number || "").toLowerCase().includes(kw) ||
        row.failedSubjectNames.some((n) => n.toLowerCase().includes(kw)) ||
        row.atRiskSubjects.some((subject) => subject.name.toLowerCase().includes(kw)) ||
        row.missingSubjectNames.some((n) => n.toLowerCase().includes(kw))
      );
    });
  }, [broadsheetRows, search]);

const filteredAtRiskRows = useMemo(() => {
    const list = allAtRiskRows.filter((row) => {
      if (atRiskCategory === "failed_avg")
        return row.averagePct !== null && row.averagePct < 59;
      if (atRiskCategory === "failed_subject")
        return row.atRiskSubjects.some((subject) => subject.pct < 50);
      if (atRiskCategory === "watch_subject")
        return row.atRiskSubjects.some((subject) => subject.pct >= 50 && subject.pct < 59);
      if (atRiskCategory === "missing_work") return row.missingSubjectsCount > 0;
      return true;
    });
    return [...list].sort(
      (a, b) =>
        (a.averagePct ?? 0) - (b.averagePct ?? 0) ||
        b.failedSubjectsCount - a.failedSubjectsCount ||
        b.missingSubjectsCount - a.missingSubjectsCount
    );
  }, [allAtRiskRows, atRiskCategory]);

  /* =======================================================
     SCHOOL & GRADE OVERVIEW ENGINE (RESPONDS TO ALL FILTERS)
  ======================================================= */

  const schoolOverviewData = useMemo(() => {
    const allSubjectIds = Array.from(
      new Set(activeExams.map((e) => e.subject_id))
    );
    const overviewSubjects = subjects
      .filter((s) => allSubjectIds.includes(s.id))
      .sort((a, b) => a.subject_name.localeCompare(b.subject_name));

    const sectionRows = targetSections.map((sec) => {
      const studentIds = new Set(
        allMemberships
          .filter((m) => m.class_id === sec.id)
          .map((m) => m.student_id)
      );
      const secExams = activeExams.filter((e) =>
        visibleSectionsOf(e).some((c) => c.id === sec.id)
      );

      const subjectCells = overviewSubjects.map((subj) => {
        const subjExams = secExams.filter((e) => e.subject_id === subj.id);
        const subjExamIds = new Set(subjExams.map((e) => e.id));
        const rows = allExamResults.filter(
          (r) =>
            subjExamIds.has(r.exam_id) &&
            studentIds.has(r.student_id) &&
            r.marks !== null &&
            !r.is_absent &&
            !r.is_excused
        );
        const earnedTotal = rows.reduce(
          (sum, r) => sum + Number(r.marks || 0),
          0
        );
        const maxPerStudent = subjExams.reduce(
          (sum, e) => sum + Number(e.max_marks || 0),
          0
        );
        const possibleTotal = maxPerStudent * rows.length;
        const avgMarks = rows.length ? earnedTotal / rows.length : null;
        const avgPct =
          possibleTotal > 0 ? (earnedTotal / possibleTotal) * 100 : null;

        return {
          subjectId: subj.id,
          earnedTotal,
          possibleTotal,
          avgMarks,
          avgPct,
          maxPerStudent,
          entered: rows.length,
          totalStudents: studentIds.size,
        };
      });

      let passedStudents = 0;
      let evaluatedStudents = 0;
      let sectionPctSum = 0;

      studentIds.forEach((stId) => {
        let stPctSum = 0;
        let stSubjCount = 0;
        overviewSubjects.forEach((subj) => {
          const subjExams = secExams.filter((e) => e.subject_id === subj.id);
          if (!subjExams.length) return;
          const subjExamIds = new Set(subjExams.map((e) => e.id));
          const res = allExamResults.filter(
            (r) =>
              subjExamIds.has(r.exam_id) &&
              r.student_id === stId &&
              r.marks !== null &&
              !r.is_absent &&
              !r.is_excused
          );
          if (!res.length) return;
          const earned = res.reduce((s, r) => s + Number(r.marks || 0), 0);
          const max = subjExams.reduce(
            (s, e) => s + Number(e.max_marks || 0),
            0
          );
          if (max > 0) {
            stPctSum += (earned / max) * 100;
            stSubjCount += 1;
          }
        });
        if (stSubjCount > 0) {
          const stAvg = stPctSum / stSubjCount;
          evaluatedStudents += 1;
          sectionPctSum += stAvg;
          if (stAvg >= 50) passedStudents += 1;
        }
      });

      const overallAvgPct =
        evaluatedStudents > 0 ? sectionPctSum / evaluatedStudents : null;
      const passRate =
        evaluatedStudents > 0
          ? (passedStudents / evaluatedStudents) * 100
          : null;

      return {
        section: sec,
        studentsCount: studentIds.size,
        evaluatedStudents,
        passedStudents,
        passRate,
        overallAvgPct,
        subjectCells,
      };
    });

    const gradeMap = new Map<
      string,
      {
        grade: string;
        sectionsCount: number;
        studentsCount: number;
        evaluatedStudents: number;
        passedStudents: number;
        weightedPctSum: number;
      }
    >();

    sectionRows.forEach((sr) => {
      const gKey = String(sr.section.grade || "Unassigned").trim();
      const prev = gradeMap.get(gKey) || {
        grade: gKey,
        sectionsCount: 0,
        studentsCount: 0,
        evaluatedStudents: 0,
        passedStudents: 0,
        weightedPctSum: 0,
      };
      prev.sectionsCount += 1;
      prev.studentsCount += sr.studentsCount;
      prev.evaluatedStudents += sr.evaluatedStudents;
      prev.passedStudents += sr.passedStudents;
      if (sr.overallAvgPct !== null) {
        prev.weightedPctSum += sr.overallAvgPct * sr.evaluatedStudents;
      }
      gradeMap.set(gKey, prev);
    });

    const gradeRows = Array.from(gradeMap.values())
      .map((g) => ({
        ...g,
        avgPct:
          g.evaluatedStudents > 0
            ? g.weightedPctSum / g.evaluatedStudents
            : null,
        passRate:
          g.evaluatedStudents > 0
            ? (g.passedStudents / g.evaluatedStudents) * 100
            : null,
      }))
      .sort((a, b) => a.grade.localeCompare(b.grade));

    return { overviewSubjects, sectionRows, gradeRows };
  }, [
    targetSections,
    activeExams,
    subjects,
    allMemberships,
    allExamResults,
    visibleSectionsOf,
  ]);

  /* =======================================================
     SEMESTER 1, SEMESTER 2 & ANNUAL MATRIX ENGINE
  ======================================================= */

  const gradeSubjectsForScope = useMemo(() => {
    const gradeKeys = new Set(
      targetSections.map((c) => String(c.grade || "").trim().toLowerCase())
    );
    const secIds = new Set(targetSections.map((c) => c.id));
    const linkedIds = gradeSubjectLinks
      .filter((g) => gradeKeys.has(String(g.grade || "").trim().toLowerCase()))
      .map((g) => g.subject_id);
    const assignedIds = assignments
      .filter((a) => secIds.has(a.class_id))
      .map((a) => a.subject_id);
    const uniqueIds = Array.from(
      new Set([...linkedIds, ...assignedIds].filter(Boolean))
    );
    return subjects.filter((subject) => uniqueIds.includes(subject.id));
  }, [targetSections, gradeSubjectLinks, assignments, subjects]);

  const totalAssessmentMax = useMemo(
    () =>
      assessmentComponents.reduce(
        (sum, c) => sum + Number(c.max_marks || 0),
        0
      ),
    [assessmentComponents]
  );

  const studentGradeMatrix: StudentGradeMatrixItem[] = useMemo(() => {
    const computeSemesterSummary = (studentId: string, sem: number) => {
      let totalMarks = 0;
      let subjectsCount = 0;
      let pctSum = 0;

      for (const subj of gradeSubjectsForScope) {
        const subScores = assessmentScores.filter(
          (sc) =>
            sc.student_id === studentId &&
            sc.subject_id === subj.id &&
            Number(sc.semester) === sem
        );
        if (!subScores.length) continue;

        let earned = 0;
        let max = 0;
        for (const comp of assessmentComponents) {
          const entry = subScores.find((s) => s.component_id === comp.id);
          if (!entry) continue;
          if (entry.is_excused) continue;
          if (entry.is_absent) {
            max += Number(comp.max_marks || 0);
            continue;
          }
          if (entry.marks !== null && entry.marks !== undefined) {
            earned += Number(entry.marks);
            max += Number(comp.max_marks || 0);
          }
        }
        if (max > 0) {
          totalMarks += earned;
          subjectsCount += 1;
          pctSum += (earned / max) * 100;
        }
      }

      return {
        total: Number(totalMarks.toFixed(1)),
        subjectsCount,
        avg:
          subjectsCount > 0 ? Number((pctSum / subjectsCount).toFixed(1)) : null,
      };
    };

    return scopedStudentsWithClass.map(({ student, classInfo }) => {
      const subjectBreakdowns: SubjectBreakdownItem[] =
        gradeSubjectsForScope.map((subj) => {
          const compDetails = assessmentComponents.map((comp) => {
            const entry = assessmentScores.find(
              (sc) =>
                sc.student_id === student.id &&
                sc.subject_id === subj.id &&
                sc.component_id === comp.id &&
                Number(sc.semester) === Number(gradeReportSemester)
            );

            const isExcusedOrAbsent = !!(
              entry?.is_absent || entry?.is_excused
            );
            const hasMark =
              entry !== undefined &&
              entry !== null &&
              (isExcusedOrAbsent ||
                (entry.marks !== null && entry.marks !== undefined));

            return {
              component: comp,
              filled: hasMark,
              marks: entry?.marks ?? null,
              isAbsent: !!entry?.is_absent,
              isExcused: !!entry?.is_excused,
            };
          });

          const filledCount = compDetails.filter((d) => d.filled).length;
          const missingComponents = compDetails.filter((d) => !d.filled);
          const enteredMarksSum = compDetails.reduce(
            (sum, d) =>
              !d.isAbsent && !d.isExcused && d.marks !== null
                ? sum + Number(d.marks)
                : sum,
            0
          );

          const pct =
            totalAssessmentMax > 0 && filledCount > 0
              ? Number(
                  ((enteredMarksSum / totalAssessmentMax) * 100).toFixed(1)
                )
              : null;

          return {
            subject: subj,
            compDetails,
            filledCount,
            totalComponents: assessmentComponents.length,
            missingComponents,
            enteredMarksSum,
            pct,
            gradeLabel:
              filledCount === assessmentComponents.length &&
              assessmentComponents.length > 0
                ? resolveGradeLabel(pct)
                : "—",
          };
        });

      const totalFilledSlots = subjectBreakdowns.reduce(
        (s, x) => s + x.filledCount,
        0
      );
      const totalPossibleSlots = subjectBreakdowns.reduce(
        (s, x) => s + x.totalComponents,
        0
      );
      const totalMissingSlots = Math.max(
        0,
        totalPossibleSlots - totalFilledSlots
      );

      const validBreakdowns = subjectBreakdowns.filter(
        (x) => x.filledCount > 0 && x.pct !== null
      );
      const overallAvg =
        validBreakdowns.length > 0
          ? Number(
              (
                validBreakdowns.reduce((s, x) => s + Number(x.pct || 0), 0) /
                validBreakdowns.length
              ).toFixed(1)
            )
          : null;

      const s1 = computeSemesterSummary(student.id, 1);
      const s2 = computeSemesterSummary(student.id, 2);
      const annualAvg =
        s1.avg !== null && s2.avg !== null
          ? Number(((s1.avg + s2.avg) / 2).toFixed(1))
          : s1.avg ?? s2.avg;

      return {
        student,
        className: classInfo.class_name,
        subjectBreakdowns,
        totalFilledSlots,
        totalPossibleSlots,
        totalMissingSlots,
        overallAvg,
        overallGrade:
          overallAvg !== null ? resolveGradeLabel(overallAvg) : "—",
        sem1Total: s1.total,
        sem1SubjectsCount: s1.subjectsCount,
        sem1Avg: s1.avg,
        sem2Total: s2.total,
        sem2SubjectsCount: s2.subjectsCount,
        sem2Avg: s2.avg,
        annualAvg,
        annualGrade: annualAvg !== null ? resolveGradeLabel(annualAvg) : "—",
      };
    });
  }, [
    scopedStudentsWithClass,
    gradeSubjectsForScope,
    assessmentComponents,
    assessmentScores,
    gradeReportSemester,
    totalAssessmentMax,
    resolveGradeLabel,
  ]);

  const activePreviewModalItem = useMemo(() => {
    if (!previewModalStudentId) return null;
    return (
      studentGradeMatrix.find((m) => m.student.id === previewModalStudentId) ||
      null
    );
  }, [studentGradeMatrix, previewModalStudentId]);

  /* =======================================================
     BULK REPORTS & EXPORT
  ======================================================= */

  const bulkReportItems = useMemo(() => {
    const sectionsForScope =
      reportScope === "grade" ? filteredSections : targetSections;

    const items: Array<{ classInfo: ClassInfo; student: Student }> = [];
    for (const sec of sectionsForScope) {
      const secStudentIds = new Set(
        allMemberships
          .filter((m) => m.class_id === sec.id)
          .map((m) => m.student_id)
      );
      const secStudentsList = allStudents.filter((s) =>
        secStudentIds.has(s.id)
      );
      for (const st of secStudentsList) {
        items.push({ classInfo: sec, student: st });
      }
    }
    return items;
  }, [reportScope, filteredSections, targetSections, allMemberships, allStudents]);

  useEffect(() => {
    setSelectedReportStudentIds(bulkReportItems.map((item) => item.student.id));
  }, [bulkReportItems]);

  const selectedBulkReportItems = useMemo(
    () =>
      bulkReportItems.filter((item) =>
        selectedReportStudentIds.includes(item.student.id)
      ),
    [bulkReportItems, selectedReportStudentIds]
  );

  const printBroadsheet = () => {
    if (!filteredBroadsheetRows.length) return;
    const w = window.open("", "_blank");
    if (!w) return;

    const headers = [
      "Rank",
      "Admission No",
      "Student Name",
      "Class",
      ...broadsheetSubjects.map((s) => s.subject_name),
      "Total Marks",
      "Subjects",
      "Average %",
      "Grade",
      "Status",
    ];
    const head = headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const body = filteredBroadsheetRows
      .map((row) => {
        const subCells = broadsheetSubjects
          .map((s) => {
            const c = row.cells[s.id];
            if (!c) return "<td>—</td>";
            if (c.isAbsent) return "<td>ABS</td>";
            if (c.isExcused) return "<td>EXC</td>";
            return `<td>${c.marks !== null ? c.marks : "—"}</td>`;
          })
          .join("");
        return `<tr>
          <td><b>${row.rank ?? "—"}</b></td>
          <td>${esc(row.student.admission_number || "—")}</td>
          <td style="text-align:left">${esc(getStudentName(row.student))}</td>
          <td>${esc(row.className)}</td>
          ${subCells}
          <td><b>${row.totalEarned} / ${row.totalPossible}</b></td>
          <td>${row.subjectsTaken}</td>
          <td><b>${
            row.averagePct !== null ? `${row.averagePct.toFixed(1)}%` : "—"
          }</b></td>
          <td><b>${esc(row.gradeLabel)}</b></td>
          <td>${
            row.passed === null
              ? "Pending"
              : row.passed
              ? "Passed"
              : "Failed"
          }</td>
        </tr>`;
      })
      .join("");

    w.document.write(`<html><head><title>Broadsheet — ${esc(
      scopeTitle
    )}</title><style>
      @page{size:A4 landscape;margin:10mm}
      body{font-family:Arial,sans-serif;padding:8px;color:#000}
      h1{font-size:18px;margin:0 0 4px}
      .meta{font-size:12px;margin-bottom:12px}
      table{border-collapse:collapse;width:100%;font-size:11px}
      th,td{border:1px solid #999;padding:5px;text-align:center}
      th{background:#10244b;color:#fff}
    </style></head><body>
      <h1>Broadsheet — ${esc(scopeTitle)}</h1>
      <div class="meta">Academic Year: <b>${esc(
        effectiveAcademicYear || "—"
      )}</b> &nbsp;|&nbsp; Students: <b>${
      filteredBroadsheetRows.length
    }</b></div>
      <table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
    </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const exportBroadsheetCsv = () => {
    if (!filteredBroadsheetRows.length) return;
    const headers = [
      "Rank",
      "Admission No",
      "Student Name",
      "Class",
      ...broadsheetSubjects.map((s) => s.subject_name),
      "Total Earned",
      "Total Possible",
      "Subjects Taken",
      "Average (%)",
      "Grade",
      "Result",
    ];
    const lines = [headers.join(",")].concat(
      filteredBroadsheetRows.map((row) => {
        const vals = [
          row.rank ?? "",
          row.student.admission_number || "",
          getStudentName(row.student),
          row.className,
          ...broadsheetSubjects.map((s) => {
            const c = row.cells[s.id];
            if (!c) return "";
            if (c.isAbsent) return "ABS";
            if (c.isExcused) return "EXC";
            return c.marks ?? "";
          }),
          row.totalEarned,
          row.totalPossible,
          row.subjectsTaken,
          row.averagePct !== null ? row.averagePct.toFixed(1) : "",
          row.gradeLabel,
          row.passed === null ? "Pending" : row.passed ? "Passed" : "Failed",
        ];
        return vals
          .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
          .join(",");
      })
    );
    const blob = new Blob(["\ufeff" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Broadsheet_${scopeTitle}.csv`.replace(/\s+/g, "_");
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const printBulkPeriodReports = async (period: ReportPeriod) => {
    const reportItemsToPrint = selectedBulkReportItems;
    if (!reportItemsToPrint.length) return;
    const w = window.open("", "_blank");
    if (!w) return;

    const sectionsToFetch: ClassInfo[] = [
      ...new Map<string, ClassInfo>(
        reportItemsToPrint.map((x) => [x.classInfo.id, x.classInfo])
      ).values(),
    ];
    const settings = gradeReportSettings || {};
    const logoUrl =
      settings.showLogo === false
        ? ""
        : settings.logo_url || schoolInfo?.logo_url || "";
    const schoolName = schoolInfo?.school_name || "SCHOOL NAME";
    const schoolAddress = [schoolInfo?.city, schoolInfo?.country || "Ethiopia"]
      .filter(Boolean)
      .join(", ");
    const yearLabel = effectiveAcademicYear || "—";
    const headerTitle =
      period === "sem1"
        ? "ACADEMIC GRADE REPORT — SEMESTER 1"
        : period === "sem2"
        ? "ACADEMIC GRADE REPORT — SEMESTER 2"
        : "ACADEMIC GRADE REPORT — ANNUAL";

    const sectionData = new Map<
      string,
      {
        subjects: SubjectInfo[];
        components: AssessmentComponentRow[];
        scores: StudentAssessmentScoreRow[];
        scales: GradeScaleRow[];
      }
    >();
    const offlineCache = !navigator.onLine
      ? getStored<Record<string, any>>(getScopedCacheKey(), {})
      : null;
    const cachedAssessmentEntries = Object.values(
      offlineCache?.assessmentDetails || {}
    ).filter((entry: any) =>
      entry && Array.isArray(entry.components) && Array.isArray(entry.scores)
    ) as Array<{
      components: AssessmentComponentRow[];
      scores: StudentAssessmentScoreRow[];
      gradeScales: GradeScaleRow[];
    }>;
    if (!navigator.onLine && !cachedAssessmentEntries.length) {
      w.close();
      setError(lang.offlineNoCache);
      return;
    }
    const cachedComponents = Array.from(
      new Map(cachedAssessmentEntries.flatMap((entry) => entry.components || []).map((item) => [item.id, item])).values()
    );
    const cachedScores = Array.from(
      new Map(cachedAssessmentEntries.flatMap((entry) => entry.scores || []).map((item) => [item.id || `${item.class_id}:${item.student_id}:${item.subject_id}:${item.component_id}:${item.semester}`, item])).values()
    );
    const cachedScales = Array.from(
      new Map(cachedAssessmentEntries.flatMap((entry) => entry.gradeScales || []).map((item) => [item.id, item])).values()
    );
    for (const sec of sectionsToFetch) {
      const gradeKey = String(sec.grade || "").trim().toLowerCase();
      const linkedIds = gradeSubjectLinks
        .filter((g) => String(g.grade || "").trim().toLowerCase() === gradeKey)
        .map((g) => g.subject_id);
      const fallbackIds = assignments
        .filter((a) => a.class_id === sec.id)
        .map((a) => a.subject_id);
      const subjectIds = [
        ...new Set(
          (linkedIds.length ? linkedIds : fallbackIds).filter(Boolean)
        ),
      ];
      const sectionSubjects = subjects.filter((sub) =>
        subjectIds.includes(sub.id)
      );
      let components: AssessmentComponentRow[] = [];
      let scores: StudentAssessmentScoreRow[] = [];
      let scales: GradeScaleRow[] = [];
      if (!navigator.onLine) {
        components = cachedComponents;
        scores = cachedScores.filter((score) => score.class_id === sec.id);
        scales = cachedScales;
      } else {
        const { data: linkRows } = await supabase
          .from("assessment_structure_classes")
          .select("structure_id")
          .eq("class_id", sec.id);
        const linkIdsForSection = (linkRows || [])
          .map((x: any) => x.structure_id)
          .filter(Boolean);
        let structureId = "";
        if (linkIdsForSection.length) {
          const { data: structures } = await supabase
            .from("assessment_structures")
            .select("id, version")
            .eq("school_id", schoolId)
            .eq("academic_year", yearLabel)
            .eq("status", "active")
            .in("id", linkIdsForSection)
            .order("version", { ascending: false })
            .limit(1);
          structureId = structures?.[0]?.id || "";
        }
        if (structureId) {
          const [componentRes, scoreRes, scaleRes] = await Promise.all([
            supabase
              .from("assessment_components")
              .select("id, structure_id, component_name, component_code, max_marks, sort_order")
              .eq("structure_id", structureId)
              .order("sort_order", { ascending: true }),
            supabase
              .from("student_assessment_scores")
              .select("id, school_id, structure_id, component_id, student_id, class_id, subject_id, semester, marks, is_absent, is_excused, result_status, remarks")
              .eq("school_id", schoolId)
              .eq("structure_id", structureId)
              .eq("class_id", sec.id),
            supabase
              .from("grading_scales")
              .select("id, grade_label, min_percentage, max_percentage, grade_description, sort_order")
              .eq("school_id", schoolId)
              .eq("academic_year", yearLabel)
              .order("sort_order", { ascending: true }),
          ]);
          components = (componentRes.data || []).map((c: any) => ({
            ...c,
            max_marks: Number(c.max_marks || 0),
            sort_order: Number(c.sort_order || 0),
          }));
          scores = (scoreRes.data || []) as StudentAssessmentScoreRow[];
          scales = (scaleRes.data || []).map((g: any) => ({
            ...g,
            min_percentage: Number(g.min_percentage),
            max_percentage: Number(g.max_percentage),
            sort_order: Number(g.sort_order || 0),
          }));
        }
      }
      sectionData.set(sec.id, {
        subjects: sectionSubjects,
        components,
        scores,
        scales,
      });
    }

    const gradeFor = (pct: number | null, scales: GradeScaleRow[]) => {
      if (pct === null) return "—";
      const found = scales.find(
        (g) => pct >= g.min_percentage && pct <= g.max_percentage
      );
      if (found) return found.grade_label;
      return pct >= 90
        ? "A+"
        : pct >= 80
        ? "A"
        : pct >= 70
        ? "B"
        : pct >= 60
        ? "C"
        : pct >= 50
        ? "D"
        : "F";
    };

    const sheetsHtml = reportItemsToPrint
      .map((item, idx) => {
        const data = sectionData.get(item.classInfo.id)!;
        const components = data.components;
        const maxTotal = components.reduce(
          (sum, c) => sum + Number(c.max_marks || 0),
          0
        );
        const subjectRows = data.subjects
          .map((subj) => {
            const semResult = (sem: number) => {
              if (!components.length || maxTotal <= 0) return null;
              let total = 0;
              let hasAny = false;
              for (const component of components) {
                const score = data.scores.find(
                  (sc) =>
                    sc.student_id === item.student.id &&
                    sc.subject_id === subj.id &&
                    sc.component_id === component.id &&
                    Number(sc.semester) === sem
                );
                if (
                  !score ||
                  (!score.is_absent && !score.is_excused && score.marks == null)
                )
                  continue;
                hasAny = true;
                total +=
                  score.is_absent || score.is_excused
                    ? 0
                    : Number(score.marks || 0);
              }
              if (!hasAny) return null;
              return {
                total,
                pct: Number(((total / maxTotal) * 100).toFixed(1)),
              };
            };
            const s1 = semResult(1);
            const s2 = semResult(2);
            if (period === "sem1" || period === "sem2") {
              const current = period === "sem1" ? s1 : s2;
              return `<tr><td>${esc(subj.subject_name)}</td><td>${esc(
                current ? current.total : "—"
              )}</td><td>${esc(maxTotal || "—")}</td><td>${esc(
                current ? `${current.pct}%` : "—"
              )}</td><td>${esc(
                gradeFor(current?.pct ?? null, data.scales)
              )}</td></tr>`;
            }
            const annualPct =
              s1 && s2 ? Number(((s1.pct + s2.pct) / 2).toFixed(1)) : null;
            return `<tr><td>${esc(subj.subject_name)}</td><td>${esc(
              s1 ? s1.pct + "%" : "—"
            )}</td><td>${esc(s2 ? s2.pct + "%" : "—")}</td><td><b>${esc(
              annualPct === null ? "—" : `${annualPct}%`
            )}</b></td><td>${esc(gradeFor(annualPct, data.scales))}</td></tr>`;
          })
          .join("");
        const tableHead =
          period === "annual"
            ? "<tr><th>SUBJECT</th><th>SEMESTER 1</th><th>SEMESTER 2</th><th>ANNUAL AVG</th><th>GRADE</th></tr>"
            : "<tr><th>SUBJECT</th><th>MARKS</th><th>MAX MARKS</th><th>PERCENTAGE</th><th>GRADE</th></tr>";
        return `<section class="sheet${
          idx < reportItemsToPrint.length - 1 ? " page-break" : ""
        }">
        <header class="school-head">${
          logoUrl
            ? `<img class="logo" src="${esc(logoUrl)}" />`
            : `<div class="logo-fallback">M</div>`
        }<div class="school-title"><h1>${esc(
          schoolName
        )}</h1><strong>Excellence in Education</strong><div>${esc(
          schoolAddress
        )}</div></div><div class="erp-mark">MAAMULX<br/><small>SCHOOL ERP</small></div></header>
        <h2>${esc(headerTitle)}</h2><div class="year-line">ACADEMIC YEAR: ${esc(
          yearLabel
        )} · ${esc(
          calendarSystem === "ethiopian"
            ? "ETHIOPIAN CALENDAR"
            : "GREGORIAN CALENDAR"
        )} · CLASS: ${esc(item.classInfo.class_name)}</div>
        <div class="student-info"><div><b>Student Name:</b> ${esc(
          getStudentName(item.student)
        )}</div><div><b>Student ID:</b> ${esc(
          item.student.admission_number || "—"
        )}</div><div><b>Grade:</b> ${esc(
          item.classInfo.grade || "—"
        )}</div></div>
        <table><thead>${tableHead}</thead><tbody>${subjectRows}</tbody></table>
        <div class="signature"><span>Principal Signature: __________________________</span><span>Date: ${esc(
          formatSchoolDate(new Date().toISOString())
        )}</span></div>
        <footer><b>Powered by MaamulX School ERP</b><span>${esc(
          schoolName
        )} · ${esc(schoolInfo?.website || "")}</span></footer>
      </section>`;
      })
      .join("");

    w.document.write(`<!doctype html><html><head><title>${esc(
      headerTitle
    )}</title><style>
      @page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#111827;margin:0;background:#fff}.sheet{position:relative;min-height:277mm;padding:8mm 7mm 16mm;page-break-inside:avoid}.page-break{page-break-after:always}.school-head{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1d4f91;padding-bottom:9px}.logo,.logo-fallback{width:76px;height:76px;object-fit:contain;border:3px solid #2563eb;border-radius:16px;padding:4px}.logo-fallback{display:grid;place-items:center;font-size:40px;font-weight:900;color:#1d4f91}.school-title{flex:1}.school-title h1{font-size:26px;margin:0;color:#10244b;letter-spacing:.3px}.school-title strong{display:block;color:#1d4f91;font-size:14px;margin:2px 0 5px}.school-title div{font-size:12px}.erp-mark{writing-mode:vertical-rl;transform:rotate(180deg);font-size:20px;font-weight:900;letter-spacing:4px;color:#cbd5e1;text-align:center}.erp-mark small{font-size:10px;letter-spacing:2px}.sheet h2{text-align:center;font-size:21px;margin:15px 0 4px;color:#10244b}.year-line{text-align:center;font-size:12px;font-weight:800;margin-bottom:16px}.student-info{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin:0 0 16px;font-size:13px}.student-info div{border-bottom:1px solid #94a3b8;padding:5px 0}.student-info b{color:#10244b}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #24466f;padding:9px 7px;text-align:center}th{background:#10244b;color:#fff;font-size:11px}td:first-child,th:first-child{text-align:left}.signature{display:flex;justify-content:space-between;margin-top:38px;font-size:12px}.signature span{min-width:42%}footer{position:absolute;bottom:0;left:7mm;right:7mm;background:#0d1c3c;color:white;padding:10px 14px;display:flex;justify-content:space-between;font-size:10px}@media screen{body{background:#e5e7eb}.sheet{background:white;max-width:210mm;margin:10px auto;box-shadow:0 2px 12px #0002}}@media print{.sheet{margin:0;box-shadow:none}}
    </style></head><body>${sheetsHtml}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  /* =======================================================
     EXECUTIVE KPI METRICS (DYNAMIC FOR ALL OR SPECIFIC SELECTION)
  ======================================================= */

  const kpiStats = useMemo(() => {
    const graded = broadsheetRows.filter((r) => r.averagePct !== null);
    const passed = graded.filter((r) => r.passed === true).length;
    const failed = graded.filter((r) => r.passed === false).length;
    const avg = graded.length
      ? graded.reduce((s, r) => s + Number(r.averagePct || 0), 0) / graded.length
      : null;
    const highest = graded.length
      ? Math.max(...graded.map((r) => Number(r.averagePct || 0)))
      : null;
    const lowest = graded.length
      ? Math.min(...graded.map((r) => Number(r.averagePct || 0)))
      : null;
    const passRate = graded.length ? (passed / graded.length) * 100 : null;

    return {
      totalStudents: scopedStudentsWithClass.length,
      gradedCount: graded.length,
      passed,
      failed,
      avg,
      highest,
      lowest,
      passRate,
      atRiskCount: allAtRiskRows.length,
    };
  }, [broadsheetRows, scopedStudentsWithClass.length, allAtRiskRows.length]);

  /* =======================================================
     STYLES
  ======================================================= */

  const cardClass = isDark
    ? "rounded-2xl border border-blue-500/25 bg-[#111827]/95 shadow-lg shadow-black/15"
    : "rounded-2xl border border-blue-100 bg-white/95 shadow-sm";

  const inputClass = isDark
    ? "border border-slate-700 bg-[#1F2937] text-white placeholder:text-slate-500 focus:border-blue-500"
    : "border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-blue-500";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const buttonPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

  const buttonSecondary = isDark
    ? "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
    : "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50";

  const cellHeatClass = (pct: number | null) => {
    if (pct === null) return "";
    if (pct >= 80)
      return isDark
        ? "bg-emerald-500/10 text-emerald-300"
        : "bg-emerald-50 text-emerald-800";
    if (pct < 50)
      return isDark
        ? "bg-rose-500/10 text-rose-300"
        : "bg-rose-50 text-rose-800";
    if (pct < 59)
      return isDark
        ? "bg-orange-500/15 text-orange-300"
        : "bg-orange-100 text-orange-800";
    return "";
  };

  if (loading) {
    const skeletonCard = isDark
      ? "border-white/10 bg-[#151A24]/80"
      : "border-slate-200 bg-white/80";
    const skeletonLine = isDark ? "bg-slate-700/70" : "bg-slate-200";
    const skeletonSoft = isDark ? "bg-slate-800/70" : "bg-slate-100";

    return (
      <div
        className={`relative min-h-screen overflow-x-hidden p-2 sm:p-3 font-sans ${
          isDark ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
        }`}
      >
        <div
          className={`w-full p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
            isDark
              ? "bg-gradient-to-r from-[#0B1120] via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-white border-blue-200"
          }`}
        >
          <div className="relative z-10 mx-auto max-w-7xl space-y-5">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-700/20 pb-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`h-12 w-12 shrink-0 animate-pulse rounded-2xl ${skeletonLine}`} />
                <div className="flex-1 space-y-2">
                  <div className={`h-7 w-60 max-w-full animate-pulse rounded-lg ${skeletonLine}`} />
                  <div className={`h-4 w-80 max-w-full animate-pulse rounded-md ${skeletonSoft}`} />
                </div>
              </div>
              <div className={`h-10 w-full sm:w-48 animate-pulse rounded-xl ${skeletonLine}`} />
            </header>

            <section className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${skeletonCard}`}>
              <div className="flex items-center justify-between">
                <div className={`h-4 w-24 animate-pulse rounded ${skeletonLine}`} />
                <div className={`h-3 w-14 animate-pulse rounded ${skeletonSoft}`} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className={`h-10 animate-pulse rounded-xl ${skeletonSoft}`} />
                ))}
              </div>
            </section>

            <section className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className={`rounded-2xl border p-4 sm:p-5 ${skeletonCard}`}>
                  <div className={`h-3 w-24 animate-pulse rounded ${skeletonSoft}`} />
                  <div className={`mt-3 h-8 w-16 animate-pulse rounded-lg ${skeletonLine}`} />
                </div>
              ))}
            </section>

            <section className={`overflow-hidden rounded-2xl border ${skeletonCard}`}>
              <div className={`hidden grid-cols-6 gap-4 border-b px-5 py-4 md:grid ${
                isDark ? "border-white/10 bg-slate-900/40" : "border-slate-200 bg-slate-50/80"
              }`}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className={`h-3 animate-pulse rounded ${skeletonLine}`} />
                ))}
              </div>
              <div className="divide-y divide-slate-500/10">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex flex-col gap-3 px-5 py-4 md:grid md:grid-cols-6 md:items-center md:gap-4">
                    <div className="space-y-2">
                      <div className={`h-4 w-32 max-w-full animate-pulse rounded ${skeletonLine}`} />
                      <div className={`h-3 w-20 animate-pulse rounded ${skeletonSoft}`} />
                    </div>
                    {Array.from({ length: 4 }).map((_, cellIndex) => (
                      <div key={cellIndex} className={`h-4 w-24 max-w-full animate-pulse rounded ${skeletonSoft}`} />
                    ))}
                    <div className={`h-8 w-20 animate-pulse rounded-lg ${skeletonLine}`} />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div
        className={`flex min-h-screen items-center justify-center p-6 ${
          isDark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
        <div className={`${cardClass} max-w-md space-y-3 p-8 text-center`}>
          <Lock className="mx-auto h-10 w-10 text-rose-500" />
          <h2 className="text-lg font-bold">{lang.title}</h2>
          <p className={`text-sm ${mutedText}`}>{lang.noPermission}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`results-page-enter relative min-h-screen overflow-x-hidden p-2 sm:p-3 font-sans ${
        isDark ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* <style>{`@keyframes resultsFadeUp{from{opacity:0;transform:translate3d(0,12px,0)}to{opacity:1;transform:translate3d(0,0,0)}}@keyframes resultsSoftGlow{0%,100%{opacity:.42;transform:scale(1)}50%{opacity:.68;transform:scale(1.035)}}.results-page-enter{animation:resultsFadeUp .55s cubic-bezier(.2,.75,.25,1) both}.results-page-enter .relative.z-10>*{animation:resultsFadeUp .58s cubic-bezier(.2,.75,.25,1) both}.results-page-enter .relative.z-10>*:nth-child(2){animation-delay:.045s}.results-page-enter .relative.z-10>*:nth-child(3){animation-delay:.09s}.results-page-enter .relative.z-10>*:nth-child(4){animation-delay:.135s}.results-page-enter .relative.z-10>*:nth-child(5){animation-delay:.18s}.results-page-enter .rounded-2xl.border{transition:transform .24s ease,box-shadow .24s ease,border-color .24s ease}.results-page-enter .rounded-2xl.border:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(37,99,235,.10)}@media(prefers-reduced-motion:reduce){.results-page-enter,.results-page-enter .relative.z-10>*,.results-page-enter .rounded-2xl.border{animation:none!important;transition:none!important}}`}</style> */}
       {/* Ambient background layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && <>
          <div className="absolute rounded-full filter blur-[24px] animate-pulse" style={{bottom:'-720px',left:'-150px',width:'750px',height:'750px',background:'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',boxShadow:'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'}} />
          <div className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40" style={{background:'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',boxShadow:'0 0 100px rgba(59, 130, 246, 0.4)'}} />
        </>}
        {!darkMode && <>
          <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
        </>}
        <div className="absolute inset-0" style={{background:`radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`}} />
        <div className="absolute inset-0" style={{backgroundImage:`radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,backgroundSize:'28px 28px'}} />
        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none"><defs><linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2"/><stop offset="35%" stopColor="#60A5FA" stopOpacity="1"/><stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8"/><stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2"/></linearGradient><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={darkMode ? '6' : '2'} result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter></defs><g filter="url(#glow)" style={{stroke:'url(#waveRibbonGrad)',strokeWidth:darkMode?'2px':'1.2px',fill:'none',opacity:darkMode?0.95:0.65}}><path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380"/><path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7"/><path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4"/></g></svg>
      </div>
      <div className={`w-full p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        

        <div className="relative z-10 mx-auto max-w-7xl space-y-5">
        {/* TOP HEADER */}
        <header
          className={`${cardClass} flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                isDark
                  ? "border border-blue-400/25 bg-blue-500/15 text-blue-300"
                  : "border border-blue-200 bg-blue-100 text-blue-700"
              }`}
            >
              <GraduationCap size={26} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                  {lang.title}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    isDark
                      ? "bg-blue-500/15 text-blue-300"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {selectedAcademicYear === "all"
                    ? "All Academic Years"
                    : effectiveAcademicYear || "Academic Year"}
                </span>
              </div>
              <p className={`mt-1 text-xs sm:text-sm ${mutedText}`}>
                {lang.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                online
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-500"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  online ? "animate-pulse bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {online ? lang.online : lang.offline}
            </span>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className={buttonSecondary}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin text-blue-400" : ""}
              />
              {refreshing ? lang.refreshing : lang.refresh}
            </button>

            <button
              type="button"
              onClick={printBroadsheet}
              disabled={!filteredBroadsheetRows.length}
              className={buttonPrimary}
            >
              <Printer size={15} />
              {lang.print}
            </button>
          </div>
        </header>

        {!online && !exams.length && !allStudents.length && (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-xs font-medium text-amber-600">
            {lang.offlineNoCache}
          </div>
        )}
        {!online && (exams.length > 0 || allStudents.length > 0) && (
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-3 py-2.5 text-xs text-blue-500">
            {lang.cachedData}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-500">
            <AlertCircle size={17} />
            <span>{error}</span>
            <button onClick={() => setError("")} className="ml-auto">
              <X size={16} />
            </button>
          </div>
        )}

        {/* GLOBAL SELECTOR BAR (ACADEMIC YEAR + SEMESTER + EXAM + BRANCH + GRADE + SECTION) */}
        <section className={`${cardClass} p-4 sm:p-5`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter size={17} className="text-blue-500" />
              <h2 className="text-sm font-bold">
                
                {lang.academicFilterScope} —{" "}
                <span className="text-blue-500">{scopeTitle}</span>
              </h2>
            </div>
            {(selectedAcademicYear !== "all" ||
              selectedSemester !== "all" ||
              selectedExamGroup !== "all" ||
              branchFilter !== "all" ||
              gradeFilter !== "all" ||
              selectedClassId !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSelectedAcademicYear("all");
                  setSelectedSemester("all");
                  setSelectedExamGroup("all");
                  setBranchFilter("all");
                  setGradeFilter("all");
                  setSelectedClassId("all");
                }}
                className="text-xs font-semibold text-blue-500 hover:underline"
              >
                
                {lang.resetAll}
              </button>
            )}
          </div>

          <div
            className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${
              isOwner ? "xl:grid-cols-6" : "xl:grid-cols-5"
            }`}
          >
            <label className="block">
              <span
                className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
              >
                
                {lang.academicYear}
              </span>
              <div className="relative">
                <select
                  value={selectedAcademicYear}
                  onChange={(e) => {
                    setSelectedAcademicYear(e.target.value);
                    setSelectedExamGroup("all");
                    setGradeFilter("all");
                    setSelectedClassId("all");
                  }}
                  className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                >
                  <option value="all">{lang.allAcademicYears}</option>
                  {academicYearOptions.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
              </div>
            </label>

            <label className="block">
              <span
                className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
              >
                
                {lang.semester}
              </span>
              <div className="relative">
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                >
                  <option value="all">{lang.allSemesters}</option>
                  <option value="1">{lang.semesterOne}</option>
                  <option value="2">{lang.semesterTwo}</option>
                  <option value="other">{lang.otherGeneral}</option>
                </select>
                <ChevronDown
                  size={15}
                  className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
              </div>
            </label>

            <label className="block">
              <span
                className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
              >
                
                {lang.examination}
              </span>
              <div className="relative">
                <select
                  value={selectedExamGroup}
                  onChange={(e) => setSelectedExamGroup(e.target.value)}
                  className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                >
                  <option value="all">{lang.allExaminations}</option>
                  {examGroupOptions.map((g) => (
                    <option key={g.key} value={g.key}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
              </div>
            </label>

            {isOwner && (
              <label className="block">
                <span
                  className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
                >
                  
                  {lang.branch}
                </span>
                <div className="relative">
                  <select
                    value={branchFilter}
                    onChange={(e) => {
                      setBranchFilter(e.target.value);
                      setGradeFilter("all");
                      setSelectedClassId("all");
                    }}
                    className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                  >
                    <option value="all">{lang.allBranches}</option>
                    {branchFilterOptions.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.branch_name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={15}
                    className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span
                className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
              >
                
                {lang.grade}
              </span>
              <div className="relative">
                <select
                  value={gradeFilter}
                  onChange={(e) => {
                    setGradeFilter(e.target.value);
                    setSelectedClassId("all");
                  }}
                  className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                >
                  <option value="all">{lang.allGrades}</option>
                  {gradeFilterOptions.map((g) => (
                    <option key={g} value={g}>
                      
                      {lang.grade} {g}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
              </div>
            </label>

            <label className="block">
              <span
                className={`mb-1 block text-[11px] font-bold uppercase tracking-wide ${mutedText}`}
              >
                
                {lang.sectionClass}
              </span>
              <div className="relative">
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className={`${inputClass} w-full appearance-none rounded-xl px-3 py-2.5 pr-8 text-sm outline-none`}
                >
                  <option value="all">
                    
                    {lang.allSections} ({filteredSections.length})
                  </option>
                  {filteredSections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.class_name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className={`pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
              </div>
            </label>
          </div>
        </section>

        {/* MIDTERM / SELECTED EXAM ANALYTICS CARD (SHOWS MIDTERM WHEN ALL IS SELECTED) */}
        {midtermAnalytics.hasExamData && (
          <section
            className={`${cardClass} space-y-4 border-l-4 border-l-blue-500 p-4 sm:p-5`}
          >
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                    {midtermAnalytics.examLabel}
                  </span>
                  <h2 className="text-base font-bold">
                    {scopeTitle} — {midtermAnalytics.subjectsCount}  {lang.subjects} ×{" "}
                    {midtermAnalytics.perSubjectMax}  {lang.marks}  ({lang.total}:{" "}
                    {midtermAnalytics.totalPossible})
                  </h2>
                </div>
               <p className={`mt-1 text-xs ${mutedText}`}>
                  {selectedExamGroup === "all"
                    ? `All examinations summary for ${scopeTitle}.`
                    : `${midtermAnalytics.examLabel} breakdown for ${scopeTitle}.`}
                </p>
              </div>
              <span
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  isDark
                    ? "bg-slate-800 text-slate-300"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {midtermAnalytics.passedCount} / {midtermAnalytics.evaluatedCount}{" "}
                
                {lang.passedLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-slate-700 bg-slate-900/60"
                    : "border-slate-200 bg-slate-50/80"
                }`}
              >
                <span className={`text-xs font-bold uppercase ${mutedText}`}>
                  {midtermAnalytics.examLabel}  {lang.average}
                </span>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-extrabold tabular-nums text-blue-500">
                    {midtermAnalytics.avgPct !== null
                      ? `${midtermAnalytics.avgPct}%`
                      : "—"}
                  </span>
                  <span className={`text-sm font-bold tabular-nums ${mutedText}`}>
                    ({midtermAnalytics.avgEarned ?? "—"} /{" "}
                    {midtermAnalytics.totalPossible})
                  </span>
                </div>
                <p className={`mt-2 text-xs ${mutedText}`}>
                  
                  {lang.grade}:{" "}
                  <strong className="text-blue-500">
                    {resolveGradeLabel(midtermAnalytics.avgPct)}
                  </strong>{" "}
                  · {midtermAnalytics.subjectsCount}  {lang.subjects}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-slate-700 bg-slate-900/60"
                    : "border-slate-200 bg-slate-50/80"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-emerald-500">
                  <Trophy size={14} />
                  
                  {lang.topScorers} ({midtermAnalytics.examLabel})
                </span>
                <div className="mt-2.5 space-y-2">
                  {midtermAnalytics.topScorers.length ? (
                    midtermAnalytics.topScorers.map((s, idx) => (
                      <div
                        key={`${s.className}-${s.student.id}`}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate font-semibold">
                          #{idx + 1} {getStudentName(s.student)}{" "}
                          <span className={mutedText}>({s.className})</span>
                        </span>
                        <span className="shrink-0 font-extrabold tabular-nums text-emerald-500">
                          {s.earned}/{s.maxPossible} ({s.avgPct}%)
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className={`text-xs ${mutedText}`}>{lang.noScoresYet}</p>
                  )}
                </div>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-slate-700 bg-slate-900/60"
                    : "border-slate-200 bg-slate-50/80"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase text-rose-500">
                  <TrendingDown size={14} />
                  
                  {lang.failedBelowPass} ({midtermAnalytics.failedStudents.length})
                </span>
                <div className="mt-2.5 max-h-24 space-y-2 overflow-y-auto pr-1">
                  {midtermAnalytics.failedStudents.length ? (
                    midtermAnalytics.failedStudents.map((s) => (
                      <div
                        key={`${s.className}-${s.student.id}`}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate font-semibold">
                          {getStudentName(s.student)}{" "}
                          <span className={mutedText}>({s.className})</span>
                        </span>
                        <span className="shrink-0 font-extrabold tabular-nums text-rose-500">
                          {s.earned}/{s.maxPossible} ({s.avgPct}%)
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs font-semibold text-emerald-500">
                      
                      {lang.noStudentsFailed}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* EXECUTIVE KPI RIBBON */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className={`${cardClass} p-4`}>
            <div className="flex items-center justify-between">
              <span className={`truncate text-xs font-medium ${mutedText}`}>
                {scopeTitle}  {lang.scopeCoverage}
              </span>
              <Users size={18} className="shrink-0 text-cyan-500" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold tabular-nums">
              {kpiStats.gradedCount}{" "}
              <span className={`text-sm font-normal ${mutedText}`}>
                / {kpiStats.totalStudents}
              </span>
            </p>
            <p className={`mt-1 text-[11px] ${mutedText}`}>
              {broadsheetSubjects.length}  {lang.subjectsTracked}
            </p>
          </div>

          <div className={`${cardClass} p-4`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${mutedText}`}>
                
                {lang.scopeAverage}
              </span>
              <Sparkles size={18} className="text-blue-500" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold tabular-nums">
              {kpiStats.avg !== null ? `${kpiStats.avg.toFixed(1)}%` : "—"}
            </p>
            <p className={`mt-1 text-[11px] ${mutedText}`}>
              
              {lang.grade}:{" "}
              <strong className="text-blue-500">
                {resolveGradeLabel(kpiStats.avg)}
              </strong>
            </p>
          </div>

          <div className={`${cardClass} p-4`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${mutedText}`}>
                
                {lang.passRate}
              </span>
              <CheckCircle2 size={18} className="text-emerald-500" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold tabular-nums text-emerald-500">
              {kpiStats.passRate !== null
                ? `${kpiStats.passRate.toFixed(1)}%`
                : "—"}
            </p>
            <p className={`mt-1 text-[11px] ${mutedText}`}>
              {kpiStats.passed}  {lang.passed} · {kpiStats.failed}  {lang.failed}
            </p>
          </div>

          <div className={`${cardClass} p-4`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${mutedText}`}>
                
                {lang.highestLowest}
              </span>
              <TrendingUp size={18} className="text-indigo-500" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold tabular-nums">
              {kpiStats.highest !== null
                ? `${kpiStats.highest.toFixed(0)}%`
                : "—"}
              <span className={`mx-1.5 text-sm font-normal ${mutedText}`}>
                /
              </span>
              <span className="text-amber-500">
                {kpiStats.lowest !== null ? `${kpiStats.lowest.toFixed(0)}%` : "—"}
              </span>
            </p>
            <p className={`mt-1 text-[11px] ${mutedText}`}>{lang.scoreSpread}</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("atrisk")}
            className={`${cardClass} col-span-2 p-4 text-left transition hover:border-rose-500/50 lg:col-span-1`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${mutedText}`}>
                
                {lang.atRiskStudents}
              </span>
              <ShieldAlert size={18} className="text-rose-500" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold tabular-nums text-rose-500">
              {kpiStats.atRiskCount}{" "}
              <span className={`text-sm font-normal ${mutedText}`}>
                
                {lang.studentsLabel}
              </span>
            </p>
            <p className={`mt-1 text-[11px] ${mutedText}`}>
              
              {lang.openAtRisk}
            </p>
          </button>
        </section>

        {/* WORKSPACE TABS (5 TABS INCLUDING AT-RISK STUDENTS) */}
        <nav
          role="tablist"
          aria-label={lang.resultsWorkspaceTabs}
          className={`${cardClass} grid grid-cols-2 gap-2 p-2 sm:grid-cols-3 lg:grid-cols-5`}
        >
          {(
            [
              {
                id: "overview",
                label: lang.overviewTab,
                badge: schoolOverviewData.sectionRows.length,
                Icon: Layers,
              },
              {
                id: "broadsheet",
                label: lang.broadsheetTab,
                badge: broadsheetRows.length,
                Icon: ClipboardList,
              },
              {
                id: "semester",
                label: lang.semesterTab,
                badge: studentGradeMatrix.length,
                Icon: BarChart3,
              },
              {
                id: "atrisk",
                label: lang.atRiskTab,
                badge: allAtRiskRows.length,
                Icon: ShieldAlert,
              },
              {
                id: "reports",
                label: lang.examReportsTab,
                badge: selectedBulkReportItems.length,
                Icon: FileSpreadsheet,
              },
            ] as const
          ).map(({ id, label, badge, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  active
                    ? id === "atrisk"
                      ? "bg-rose-600 text-white shadow-md shadow-rose-600/20"
                      : "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : isDark
                    ? "text-slate-300 hover:bg-slate-800"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon size={16} />
                <span className="truncate">{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-white/20 text-white"
                      : isDark
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {badge}
                </span>
              </button>
            );
          })}
        </nav>

        {/* =======================================================
            TAB 1: SCHOOL & GRADE OVERVIEW
        ======================================================= */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <section className={`${cardClass} overflow-hidden`}>
              <div className="border-b border-inherit p-4 sm:p-5">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <Award size={18} className="text-blue-500" />
                  
                  {lang.gradesSummary} ({scopeTitle})
                </h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  
                  {lang.gradeByGradeComparison}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead
                    className={
                      isDark
                        ? "bg-[#1F2937] text-slate-300"
                        : "bg-slate-50 text-slate-600"
                    }
                  >
                    <tr>
                      <th className="px-4 py-3 text-xs font-bold">{lang.grade}</th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.sections}</th>
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.totalStudents}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.evaluated}</th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.passedLabel}</th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.passRate}</th>
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.gradeAverage}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {schoolOverviewData.gradeRows.map((g) => (
                      <tr
                        key={g.grade}
                        className={
                          isDark
                            ? "hover:bg-slate-800/50"
                            : "hover:bg-blue-50/50"
                        }
                      >
                        <td className="px-4 py-3 font-bold">{lang.grade} {g.grade}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {g.sectionsCount}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {g.studentsCount}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {g.evaluatedStudents}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-emerald-500">
                          {g.passedStudents}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {g.passRate !== null
                            ? `${g.passRate.toFixed(1)}%`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 font-extrabold tabular-nums text-blue-500">
                          {g.avgPct !== null ? `${g.avgPct.toFixed(1)}%` : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setGradeFilter(g.grade);
                              setSelectedClassId("all");
                            }}
                            className="rounded-lg border border-blue-500/30 px-3 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10"
                          >
                            
                            {lang.filterGrade}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!schoolOverviewData.gradeRows.length && (
                      <tr>
                        <td
                          colSpan={8}
                          className={`p-8 text-center text-sm ${mutedText}`}
                        >
                          {lang.noExams}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={`${cardClass} overflow-hidden`}>
              <div className="flex flex-col justify-between gap-2 border-b border-inherit p-4 sm:flex-row sm:items-center sm:p-5">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    <BookOpen size={18} className="text-blue-500" />
                    
                    {lang.sectionsSubjectsMatrix}
                  </h2>
                  <p className={`mt-1 text-xs ${mutedText}`}>
                    
                    {lang.showingTotals} {scopeTitle}.
                  </p>
                </div>
                <span
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    isDark
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {schoolOverviewData.sectionRows.length}  {lang.sections} ·{" "}
                  {schoolOverviewData.overviewSubjects.length}  {lang.subjects}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-sm">
                  <thead
                    className={
                      isDark
                        ? "bg-[#1F2937] text-slate-300"
                        : "bg-slate-50 text-slate-600"
                    }
                  >
                    <tr>
                      <th className="sticky left-0 z-10 bg-inherit px-4 py-3 text-xs font-bold">
                        
                        {lang.gradeSection}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.studentsLabel}</th>
                      {schoolOverviewData.overviewSubjects.map((subj) => (
                        <th
                          key={subj.id}
                          className="px-4 py-3 text-xs font-bold"
                        >
                          {subj.subject_name}
                          <span className="mt-0.5 block text-[10px] font-normal opacity-75">
                            
                            {lang.total} / {lang.average}
                          </span>
                        </th>
                      ))}
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.overallAvg}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.passRate}</th>
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.broadsheet}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {schoolOverviewData.sectionRows.map((row) => (
                      <tr
                        key={row.section.id}
                        className={
                          isDark
                            ? "hover:bg-slate-800/50"
                            : "hover:bg-blue-50/50"
                        }
                      >
                        <td
                          className={`sticky left-0 z-10 px-4 py-3 ${
                            isDark ? "bg-[#111827]" : "bg-white"
                          }`}
                        >
                          <div className="font-bold">
                            {row.section.class_name}
                          </div>
                          <div className={`text-[11px] ${mutedText}`}>
                            
                            {lang.grade} {row.section.grade || "—"}
                          </div>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {row.studentsCount}
                        </td>
                        {row.subjectCells.map((cell) => (
                          <td
                            key={cell.subjectId}
                            className={`px-4 py-3 tabular-nums ${cellHeatClass(
                              cell.avgPct
                            )}`}
                          >
                            {cell.avgMarks === null ? (
                              <span className={mutedText}>—</span>
                            ) : (
                              <>
                                <span className="block font-bold">
                                  {cell.earnedTotal.toFixed(0)} /{" "}
                                  {cell.possibleTotal.toFixed(0)}
                                </span>
                                <span
                                  className={`block text-[10px] ${mutedText}`}
                                >
                                  
                                  {lang.average} {cell.avgMarks.toFixed(1)} (
                                  {cell.avgPct?.toFixed(0)}%) · {cell.entered}/
                                  {cell.totalStudents}
                                </span>
                              </>
                            )}
                          </td>
                        ))}
                        <td className="px-4 py-3 font-extrabold tabular-nums text-blue-500">
                          {row.overallAvgPct !== null
                            ? `${row.overallAvgPct.toFixed(1)}%`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {row.passRate !== null
                            ? `${row.passRate.toFixed(1)}%`
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedClassId(row.section.id);
                              setActiveTab("broadsheet");
                            }}
                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            
                            {lang.openClass}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!schoolOverviewData.sectionRows.length && (
                      <tr>
                        <td
                          colSpan={schoolOverviewData.overviewSubjects.length + 5}
                          className={`p-8 text-center text-sm ${mutedText}`}
                        >
                          {lang.noSections}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* =======================================================
            TAB 2: SECTION BROADSHEET
        ======================================================= */}
        {activeTab === "broadsheet" && (
          <div className="space-y-5">
            {topThreeBroadsheet.length > 0 && (
              <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {topThreeBroadsheet.map((item, index) => {
                  const badgeColors = [
                    "border-amber-400/50 bg-amber-500/10 text-amber-400",
                    "border-slate-400/50 bg-slate-500/10 text-slate-300",
                    "border-orange-500/50 bg-orange-500/10 text-orange-400",
                  ];
                  return (
                    <div
                      key={`${item.className}-${item.student.id}`}
                      className={`${cardClass} flex items-center justify-between gap-3 p-4`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border font-extrabold ${badgeColors[index]}`}
                        >
                          <Trophy size={20} />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-500">
                            
                            {lang.rank} #{item.rank} · {item.className}
                          </span>
                          <h3 className="truncate text-sm font-bold">
                            {getStudentName(item.student)}
                          </h3>
                          <p className={`text-xs ${mutedText}`}>
                            
                            {lang.total}: {item.totalEarned}/{item.totalPossible} (
                            {item.subjectsTaken}  {lang.subjects})
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="block text-xl font-extrabold tabular-nums text-emerald-500">
                          {item.averagePct?.toFixed(1)}%
                        </span>
                        <span className="text-xs font-bold text-blue-500">
                          
                          {lang.grade} {item.gradeLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </section>
            )}

            <section className={`${cardClass} overflow-hidden`}>
              <div className="space-y-4 border-b border-inherit p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-bold">
                      {scopeTitle} — {lang.masterBroadsheet}
                    </h2>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      
                      {lang.averageCalcHelp}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[210px] flex-1">
                      <Search
                        size={15}
                        className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                      />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={lang.searchStudents}
                        className={`${inputClass} w-full rounded-xl py-2 pl-9 pr-3 text-sm outline-none`}
                      />
                    </div>

                    <select
                      aria-label={lang.sort}
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className={`${inputClass} rounded-xl px-3 py-2 text-sm outline-none`}
                    >
                      <option value="rank">{lang.rankOrder}</option>
                      <option value="marks-desc">{lang.marksHighLow}</option>
                      <option value="marks-asc">{lang.marksLowHigh}</option>
                      <option value="name">{lang.nameAZ}</option>
                    </select>

                    <button
                      type="button"
                      onClick={exportBroadsheetCsv}
                      disabled={!filteredBroadsheetRows.length}
                      className={buttonSecondary}
                    >
                      <Download size={15} />
                      {lang.exportCsv}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        {
                          id: "all",
                          label: `All (${broadsheetRows.length})`,
                        },
                        {
                          id: "top",
                          label: `Top ≥ 85% (${
                            broadsheetRows.filter(
                              (r) => r.averagePct !== null && r.averagePct >= 85
                            ).length
                          })`,
                        },
                        {
                          id: "passed",
                          label: `Passed (${
                            broadsheetRows.filter((r) => r.passed === true)
                              .length
                          })`,
                        },
                        {
                          id: "failed",
                          label: `Failed / Below Avg (${
                            broadsheetRows.filter((r) => r.passed === false)
                              .length
                          })`,
                        },
                        {
                          id: "incomplete",
                          label: `Incomplete (${
                            broadsheetRows.filter(
                              (r) => r.missingSubjectsCount > 0
                            ).length
                          })`,
                        },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setQuickFilter(chip.id)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          quickFilter === chip.id
                            ? "border-blue-600 bg-blue-600 text-white"
                            : isDark
                            ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={requireAllSubjectsPass}
                      onChange={(e) =>
                        setRequireAllSubjectsPass(e.target.checked)
                      }
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    <span className={mutedText}>
                      
                      {lang.requireEverySubject}
                    </span>
                  </label>
                </div>
              </div>

              {!filteredBroadsheetRows.length ? (
                <div className="p-10 text-center">
                  <Users className={`mx-auto mb-3 h-9 w-9 ${mutedText}`} />
                  <p className={`text-sm ${mutedText}`}>{lang.noStudents}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1080px] text-left text-sm">
                    <thead
                      className={
                        isDark
                          ? "bg-[#1F2937] text-slate-300"
                          : "bg-slate-50 text-slate-600"
                      }
                    >
                      <tr>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.rank}
                        </th>
                        <th className="px-3 py-3 text-xs font-bold">
                          
                          {lang.admission}
                        </th>
                        <th className="sticky left-0 z-10 bg-inherit px-4 py-3 text-xs font-bold">
                          
                          {lang.studentName}
                        </th>
                        <th className="px-3 py-3 text-xs font-bold">{lang.class}</th>
                        {broadsheetSubjects.map((subj) => (
                          <th
                            key={subj.id}
                            className="px-3 py-3 text-center text-xs font-bold"
                          >
                            {subj.subject_name}
                          </th>
                        ))}
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.totalMarks}
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.subjects}
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.average}
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.grade}
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.result}
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-bold">
                          
                          {lang.report}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-inherit">
                      {filteredBroadsheetRows.map((row) => {
                        const studentClassObj =
                          classes.find((c) => c.class_name === row.className) ||
                          selectedClass;
                        return (
                          <tr
                            key={`${row.className}-${row.student.id}`}
                            className={
                              row.passed === false
                                ? isDark
                                  ? "bg-rose-950/20 hover:bg-rose-950/30"
                                  : "bg-rose-50/60 hover:bg-rose-50"
                                : isDark
                                ? "hover:bg-slate-800/50"
                                : "hover:bg-blue-50/50"
                            }
                          >
                            <td className="px-3 py-3 text-center font-extrabold tabular-nums">
                              {row.rank ? `#${row.rank}` : "—"}
                            </td>
                            <td className={`px-3 py-3 text-xs ${mutedText}`}>
                              {row.student.admission_number || "—"}
                            </td>
                            <td
                              className={`sticky left-0 z-10 px-4 py-3 font-semibold ${
                                isDark ? "bg-[#111827]" : "bg-white"
                              }`}
                            >
                              {getStudentName(row.student)}
                            </td>
                            <td className={`px-3 py-3 text-xs ${mutedText}`}>
                              {row.className}
                            </td>

                            {broadsheetSubjects.map((subj) => {
                              const cell = row.cells[subj.id];
                              return (
                                <td
                                  key={subj.id}
                                  className={`px-3 py-3 text-center tabular-nums ${cellHeatClass(
                                    cell?.pct ?? null
                                  )}`}
                                >
                                  {!cell ? (
                                    <span className={mutedText}>—</span>
                                  ) : cell.isAbsent ? (
                                    <span className="text-xs font-bold text-rose-500">
                                      ABS
                                    </span>
                                  ) : cell.isExcused ? (
                                    <span className="text-xs font-bold text-amber-500">
                                      EXC
                                    </span>
                                  ) : cell.marks !== null ? (
                                    <div>
                                      <span className="font-bold">
                                        {cell.marks}
                                      </span>
                                      <span
                                        className={`block text-[10px] ${mutedText}`}
                                      >
                                        /{cell.maxMarks}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className={mutedText}>—</span>
                                  )}
                                </td>
                              );
                            })}

                            <td className="px-3 py-3 text-center font-bold tabular-nums">
                              {row.totalPossible > 0
                                ? `${row.totalEarned} / ${row.totalPossible}`
                                : "—"}
                            </td>

                            <td className="px-3 py-3 text-center text-xs font-semibold tabular-nums">
                              {row.subjectsTaken} / {row.expectedSubjects}
                            </td>

                            <td className="px-3 py-3 text-center font-extrabold tabular-nums text-blue-500">
                              {row.averagePct !== null
                                ? `${row.averagePct.toFixed(1)}%`
                                : "—"}
                            </td>

                            <td className="px-3 py-3 text-center font-bold">
                              {row.gradeLabel}
                            </td>

                            <td className="px-3 py-3 text-center">
                              {row.passed === null ? (
                                <span className="rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                                  
                                  {lang.pending}
                                </span>
                              ) : row.passed ? (
                                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                                  {lang.passed}
                                </span>
                              ) : (
                                <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-bold text-rose-500">
                                  {lang.failed}
                                  {row.failedSubjectsCount > 0
                                    ? ` (${row.failedSubjectsCount})`
                                    : ""}
                                </span>
                              )}
                            </td>

                            <td className="px-3 py-3 text-center">
                              <button
                                type="button"
                                disabled={!studentClassObj}
                                onClick={() => {
                                  if (studentClassObj) {
                                    setSelectedClassId(studentClassObj.id);
                                  }
                                  setReportStudent(row.student);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10 disabled:opacity-40"
                              >
                                <Eye size={13} />
                                
                                {lang.transcript}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>

                    <tfoot
                      className={
                        isDark
                          ? "border-t-2 border-slate-700 bg-slate-900/90 font-bold"
                          : "border-t-2 border-slate-200 bg-slate-100 font-bold"
                      }
                    >
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-3 text-xs uppercase"
                        >
                          
                          {lang.subjectAverages}
                        </td>
                        {broadsheetSubjects.map((subj) => {
                          const stat = broadsheetSubjectAverages[subj.id];
                          return (
                            <td
                              key={subj.id}
                              className="px-3 py-3 text-center text-xs tabular-nums"
                            >
                              {stat?.avgMarks !== null ? (
                                <>
                                  <span className="block">
                                    {stat.avgMarks} / {stat.maxMarks}
                                  </span>
                                  <span className="text-[10px] text-blue-500">
                                    {stat.avgPct}%
                                  </span>
                                </>
                              ) : (
                                "—"
                              )}
                            </td>
                          );
                        })}
                        <td
                          colSpan={6}
                          className="px-3 py-3 text-right text-xs"
                        >
                          
                          {lang.overallAverage} ({scopeTitle}):{" "}
                          <span className="text-blue-500">
                            {kpiStats.avg !== null
                              ? `${kpiStats.avg.toFixed(1)}%`
                              : "—"}
                          </span>
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* =======================================================
            TAB 3: SEMESTER 1, SEMESTER 2 & ANNUAL STUDENT RECORD
        ======================================================= */}
        {activeTab === "semester" && (
          <section className={`${cardClass} space-y-5 p-4 sm:p-5`}>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold">
                  {scopeTitle} — {lang.semesterTotals}
                </h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  
                  {lang.semesterTotalsHelp}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {[1, 2].map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setGradeReportSemester(sem)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      gradeReportSemester === sem
                        ? "border-blue-600 bg-blue-600 text-white"
                        : isDark
                        ? "border-slate-700 bg-slate-800 text-slate-300"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    
                    {lang.breakdown}: {lang.semesterWord} {sem}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-inherit">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead
                  className={
                    isDark
                      ? "bg-[#1F2937] text-slate-300"
                      : "bg-slate-50 text-slate-600"
                  }
                >
                  <tr>
                    <th className="px-4 py-3 text-xs font-bold">#</th>
                    <th className="px-4 py-3 text-xs font-bold">
                      {lang.student}
                    </th>
                    <th className="px-4 py-3 text-xs font-bold">{lang.class}</th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.semesterOne} {lang.total}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.semesterOne} {lang.average}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.semesterTwo} {lang.total}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.semesterTwo} {lang.average}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.annual} {lang.average}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.semesterWord} {gradeReportSemester}  {lang.assessmentSlotsFilled}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold">
                      
                      {lang.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inherit">
                  {studentGradeMatrix.map((item, idx) => {
                    const secObj =
                      classes.find((c) => c.class_name === item.className) ||
                      selectedClass;
                    return (
                      <tr
                        key={`${item.className}-${item.student.id}`}
                        className={
                          isDark
                            ? "hover:bg-slate-800/50"
                            : "hover:bg-blue-50/50"
                        }
                      >
                        <td className={`px-4 py-3 ${mutedText}`}>{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold">
                          {getStudentName(item.student)}
                        </td>
                        <td className={`px-4 py-3 text-xs ${mutedText}`}>
                          {item.className}
                        </td>
                        <td className="px-4 py-3 text-center font-bold tabular-nums">
                          {item.sem1SubjectsCount > 0
                            ? `${item.sem1Total} (${item.sem1SubjectsCount} subj)`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-bold tabular-nums text-blue-500">
                          {item.sem1Avg !== null ? `${item.sem1Avg}%` : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-bold tabular-nums">
                          {item.sem2SubjectsCount > 0
                            ? `${item.sem2Total} (${item.sem2SubjectsCount} subj)`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-bold tabular-nums text-blue-500">
                          {item.sem2Avg !== null ? `${item.sem2Avg}%` : "—"}
                        </td>
                        <td className="px-4 py-3 text-center font-extrabold tabular-nums text-emerald-500">
                          {item.annualAvg !== null
                            ? `${item.annualAvg}% (${item.annualGrade})`
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-semibold tabular-nums">
                          {item.totalFilledSlots}/{item.totalPossibleSlots}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewModalStudentId(item.student.id)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-500/30 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-500/10"
                            >
                              <Eye size={13} />
                              
                              {lang.components}
                            </button>
                            <button
                              type="button"
                              disabled={!secObj}
                              onClick={() => {
                                if (secObj) setSelectedClassId(secObj.id);
                                setReportStudent(item.student);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10 disabled:opacity-40"
                            >
                              <FileText size={13} />
                              
                              {lang.transcript}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* =======================================================
            TAB 4: AT-RISK STUDENTS (RESPONDS TO ALL FILTERS)
        ======================================================= */}
        {activeTab === "atrisk" && (
          <section className={`${cardClass} space-y-5 p-4 sm:p-5`}>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-rose-500">
                  <ShieldAlert size={18} />
                  {scopeTitle}  — {lang.atRiskWatchlist}
                </h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  
                  {lang.automaticallyIdentifies}
                </p>
              </div>

              <div className="relative min-w-[220px]">
                <Search
                  size={15}
                  className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={lang.searchStudents}
                  className={`${inputClass} w-full rounded-xl py-2 pl-9 pr-3 text-sm outline-none`}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  {
                    id: "all",
                    label: `${lang.allAtRisk} (${allAtRiskRows.length})`,
                  },
                  {
                    id: "failed_avg",
                    label: `${lang.overallAvgBelow59} (${
                      allAtRiskRows.filter((r) => r.averagePct !== null && r.averagePct < 59).length
                    })`,
                  },
                  {
                    id: "failed_subject",
                    label: `${lang.below50Subjects} (${
                      allAtRiskRows.filter((r) => r.atRiskSubjects.some((subject) => subject.pct < 50)).length
                    })`,
                  },
                  {
                    id: "watch_subject",
                    label: `${lang.watchSubjects} (${
                      allAtRiskRows.filter((r) =>
                        r.atRiskSubjects.some((subject) => subject.pct >= 50 && subject.pct < 59)
                      ).length
                    })`,
                  },
                  {
                    id: "missing_work",
                    label: `${lang.missingIncomplete} (${
                      allAtRiskRows.filter((r) => r.missingSubjectsCount > 0)
                        .length
                    })`,
                  },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setAtRiskCategory(chip.id)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    atRiskCategory === chip.id
                      ? "border-rose-600 bg-rose-600 text-white"
                      : isDark
                      ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {!filteredAtRiskRows.length ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-10 text-center">
                <CheckCircle2 className="mx-auto mb-2.5 h-9 w-9 text-emerald-500" />
                <p className="text-sm font-bold text-emerald-500">
                  
                  {lang.noAtRiskMatch}
                </p>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  
                  {lang.noAtRiskThreshold}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-inherit">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead
                    className={
                      isDark
                        ? "bg-[#1F2937] text-slate-300"
                        : "bg-slate-50 text-slate-600"
                    }
                  >
                    <tr>
                      <th className="px-4 py-3 text-xs font-bold">{lang.student}</th>
                      <th className="px-4 py-3 text-xs font-bold">{lang.class}</th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        
                        {lang.average}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">
                        {lang.atRiskSubjects}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.missingSubjects}
                      </th>
                      <th className="px-4 py-3 text-xs font-bold">
                        
                        {lang.riskReason}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        
                        {lang.report}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {filteredAtRiskRows.map((row) => {
                      const secObj =
                        classes.find((c) => c.class_name === row.className) ||
                        selectedClass;
                      const reasons: string[] = [];
                      const below50Count = row.atRiskSubjects.filter(
                        (subject) => subject.pct < 50
                      ).length;
                      const orangeCount = row.atRiskSubjects.filter(
                        (subject) => subject.pct >= 50 && subject.pct < 59
                      ).length;
                      if (below50Count > 0)
                        reasons.push(`${below50Count} subject(s) below 50%`);
                      if (orangeCount > 0)
                        reasons.push(`${orangeCount} subject(s) between 50% and 58.9%`);
                      if (row.averagePct !== null && row.averagePct < 50)
                        reasons.push("Overall average below 50%");
                      else if (row.averagePct !== null && row.averagePct < 59)
                        reasons.push("Overall average between 50% and 58.9%");
                      if (row.missingSubjectsCount > 0)
                        reasons.push(`${row.missingSubjectsCount} ${lang.missingSubjectCount}`);

                      return (
                        <tr
                          key={`${row.className}-${row.student.id}`}
                          className={
                            isDark
                              ? "hover:bg-rose-950/20"
                              : "hover:bg-rose-50/60"
                          }
                        >
                          <td className="px-4 py-3">
                            <div className="font-bold">
                              {getStudentName(row.student)}
                            </div>
                            <div className={`text-xs ${mutedText}`}>
                              
                              ID: {row.student.admission_number || "—"}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {row.className}
                          </td>
                          <td className={`px-4 py-3 text-center font-extrabold tabular-nums ${
                            row.averagePct !== null && row.averagePct < 50
                              ? "text-rose-500"
                              : row.averagePct !== null && row.averagePct < 59
                              ? "text-orange-500"
                              : ""
                          }`}>
                            {row.averagePct !== null
                              ? `${row.averagePct.toFixed(1)}% (${
                                  row.gradeLabel
                                })`
                              : "—"}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {row.atRiskSubjects.length ? (
                              <div className="flex flex-wrap gap-1.5">
                                {row.atRiskSubjects.map((subject) => (
                                  <span
                                    key={`${subject.name}-${subject.pct}`}
                                    className={`rounded-md px-2 py-1 font-semibold ${
                                      subject.pct < 50
                                        ? "bg-rose-500/10 text-rose-500"
                                        : "bg-orange-500/15 text-orange-500"
                                    }`}
                                  >
                                    {subject.name} ({subject.pct.toFixed(1)}%)
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className={mutedText}>{lang.none}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {row.missingSubjectNames.length ? (
                              <span className="font-semibold text-amber-500">
                                {row.missingSubjectNames.join(", ")}
                              </span>
                            ) : (
                              <span className={mutedText}>{lang.none}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-bold text-rose-500">
                              {reasons.join(" · ")}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              type="button"
                              disabled={!secObj}
                              onClick={() => {
                                if (secObj) setSelectedClassId(secObj.id);
                                setReportStudent(row.student);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-500/30 px-2.5 py-1.5 text-xs font-semibold text-blue-500 hover:bg-blue-500/10 disabled:opacity-40"
                            >
                              <Eye size={13} />
                              
                              {lang.transcript}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* =======================================================
            TAB 5: BULK REPORTS & TRANSCRIPTS
        ======================================================= */}
        {activeTab === "reports" && (
          <section className={`${cardClass} space-y-5 p-4 sm:p-5`}>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-inherit p-4 lg:flex-row lg:items-center">
              <div className="space-y-1">
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <FileSpreadsheet size={18} className="text-blue-500" />
                  <span>{lang.examReportsTab}</span>
                </h2>
                <p className={`text-xs ${mutedText}`}>{lang.bulkReportsHint}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReportScope("section")}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    reportScope === "section"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : isDark
                      ? "border-slate-700 bg-slate-800 text-slate-300"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <Users size={15} />
                  <span>{lang.printAllInSection}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportScope("grade")}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    reportScope === "grade"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : isDark
                      ? "border-slate-700 bg-slate-800 text-slate-300"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <Layers size={15} />
                  <span>{lang.printAllInGrade}</span>
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                isDark
                  ? "border-slate-700 bg-slate-900/50"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold">{lang.selectStudents}</h3>
                  <p className={`text-xs ${mutedText}`}>
                    {selectedBulkReportItems.length}  {lang.of} {bulkReportItems.length}{" "}
                    
                    {lang.selected}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedReportStudentIds(
                        bulkReportItems.map((x) => x.student.id)
                      )
                    }
                    className="rounded-lg border border-blue-500/30 px-3 py-2 text-xs font-semibold text-blue-500 hover:bg-blue-500/10"
                  >
                    
                    {lang.selectAll}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedReportStudentIds([])}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                      isDark
                        ? "border-slate-700 text-slate-300"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    
                    {lang.clear}
                  </button>
                </div>
              </div>

              <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                {bulkReportItems.map((item) => {
                  const checked = selectedReportStudentIds.includes(
                    item.student.id
                  );
                  return (
                    <label
                      key={`${item.classInfo.id}:${item.student.id}`}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                        isDark ? "hover:bg-slate-800" : "hover:bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setSelectedReportStudentIds((prev) =>
                            e.target.checked
                              ? [...prev, item.student.id]
                              : prev.filter((id) => id !== item.student.id)
                          )
                        }
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {getStudentName(item.student)}
                      </span>
                      <span className={`text-xs ${mutedText}`}>
                        {item.classInfo.class_name}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => printBulkPeriodReports("sem1")}
                disabled={!selectedBulkReportItems.length}
                className={buttonSecondary}
              >
                <Printer size={16} />
                <span>{lang.printSemesterOne}</span>
              </button>
              <button
                type="button"
                onClick={() => printBulkPeriodReports("sem2")}
                disabled={!selectedBulkReportItems.length}
                className={buttonSecondary}
              >
                <Printer size={16} />
                <span>{lang.printSemesterTwo}</span>
              </button>
              <button
                type="button"
                onClick={() => printBulkPeriodReports("annual")}
                disabled={!selectedBulkReportItems.length}
                className={buttonPrimary}
              >
                <Printer size={16} />
                <span>{lang.printAnnual}</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {activePreviewModalItem && (
        <StudentAssessmentPreviewModal
          matrixItem={activePreviewModalItem}
          semester={gradeReportSemester}
          components={assessmentComponents}
          totalAssessmentMax={totalAssessmentMax || 100}
          classNameLabel={activePreviewModalItem.className}
          darkMode={isDark}
          lang={lang}
          onClose={() => setPreviewModalStudentId(null)}
        />
      )}

      {reportStudent && (selectedClass || classes[0]) && (
        <StudentSemesterReportModal
          schoolInfo={schoolInfo}
          calendarSystem={calendarSystem}
          gradeReportSettings={gradeReportSettings}
          classInfo={
            classes.find((c) =>
              allMemberships.some(
                (m) => m.student_id === reportStudent.id && m.class_id === c.id
              )
            ) ||
            selectedClass ||
            classes[0]
          }
          student={reportStudent}
          semester={Number(gradeReportSemester || 1)}
          gradeSubjects={gradeSubjectsForScope}
          components={assessmentComponents}
          scores={assessmentScores}
          gradeScale={gradeScaleRows}
          academicYear={effectiveAcademicYear}
          darkMode={isDark}
          lang={lang}
          onClose={() => setReportStudent(null)}
        />
      )}
    </div>
    </div>
  );
}