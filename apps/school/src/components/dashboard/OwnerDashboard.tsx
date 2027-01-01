import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  GraduationCap,
  Loader2,
  Printer,
  Sparkles,
  Users,
  WalletCards,
  UserPlus,
  Receipt,
  ClipboardCheck,
  BookMarked,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { motion } from "framer-motion";

import StatCard from "./shared/StatCard";
import AcademicChart from "./shared/AcademicChart";
import PaymentStatusChart from "./shared/PaymentStatusChart";
import AttendanceChart from "./shared/AttendanceChart";

import { useApp } from "../../contexts/appContext";

/* ============================================================
   TYPES
============================================================ */

interface DashboardStats {
  studentsCount: number;
  teachersCount: number;
  totalRevenue: number;
  pendingFees: number;
  pendingFeesCount: number;
  attendanceRate: number;
  activeClassesCount: number;
}

interface Branch {
  id: string;
  branch_name: string;
}

interface BranchStats {
  studentsCount: number;
  teachersCount: number;
  attendanceRate: number;
  totalRevenue: number;
}

interface ScheduleItem {
  id?: string;
  classId?: string;
  branchId?: string;
  grade?: string;
  section?: string;
  className?: string;
  time: string;
  endTime?: string;
  title: string;
  room?: string;
  teacher?: string;
}

type ActivityType =
  | "student"
  | "payment"
  | "attendance"
  | "exam"
  | "teacher"
  | "class"
  | "security"
  | "system"
  | "general";

type ActivityStatus =
  | "success"
  | "warning"
  | "info"
  | "error";

interface ActivityItem {
  text: string;
  time: string;

  id?: string;
  type?: ActivityType;
  status?: ActivityStatus;

  branch?: string;
  user?: string;
  createdAt?: string;
  description?: string;
}

interface OwnerDashboardProps {
  t?: any;
  darkMode: boolean;
  currentUser: any;

  dbStats: DashboardStats;

  selectedYear: string;
  setSelectedYear: (value: string) => void;

  selectedBranchId: string;
  setSelectedBranchId: (value: string) => void;

  branchesList: Branch[];
  branchStatsMap: Record<string, BranchStats>;

  academicPerformanceData: any[];
  todaySchedule: ScheduleItem[];
  liveActivities: ActivityItem[];

  loadingMetrics: boolean;
  loadingAcademic: boolean;
  loadingSchedule: boolean;
  loadingActivity: boolean;
  loadingBranchStats: boolean;

  aiAttendanceDesc: string;
  aiFeeDesc: string;
  aiAcademicDesc: string;
  aiStaffDesc: string;

  calendarSystem?: "ethiopian" | "gregorian";
  classesList?: any[];
  subjectsList?: any[];
  selectedClassId?: string;
  setSelectedClassId?: (value: string) => void;
  selectedSubjectId?: string;
  setSelectedSubjectId?: (value: string) => void;
  selectedMonth?: string;
  setSelectedMonth?: (value: string) => void;
  calendarMonths?: string[];
  academicPerformanceFiltersNode?: React.ReactNode;
}

/* ============================================================
   TRANSLATIONS
============================================================ */

const ownerDashboardTranslations = {
  en: {
    schoolHealth: "School Health",
    overallSchoolPerformance: "Overall School Performance",
    liveOverview: "Live overview of your school ecosystem",
    systemHealthy: "System Healthy",

    students: "Students",
    activeStudents: "Active students",

    teachers: "Teachers",
    teachingStaff: "Teaching staff",

    attendance: "Attendance",
    todaysAttendance: "Today's attendance",

    branches: "Branches",
    activeSchoolBranches: "Active school branches",

    keyPerformanceIndicators: "Key Performance Indicators",
    currentOperationalMetrics: "Current operational metrics",

    totalStaff: "Total Staff",
    paymentsReceived: "Payments received",

    collectedFees: "Collected Fees",
    pendingFees: "Pending Fees",
    pendingPayments: "pending payments",
    noPendingPayments: "No pending payments",

    academicYear: "Academic Year",
    currentlySelectedYear: "Currently selected year",

    aiInsights: "AI Insights",
    automatedObservations: "Automated observations from your school data",

    fees: "Fees",
    academic: "Academic",
    staff: "Staff",

    attendanceInsightFallback:
      "Attendance insights will appear when enough attendance data is available.",
    feeInsightFallback:
      "Financial insights will appear when payment data is available.",
    academicInsightFallback:
      "Academic insights will appear when examination data is available.",
    staffInsightFallback:
      "Staff insights will appear when staff data is available.",

    attendanceHealth: "Current attendance health",
    paymentStatus: "Payment Status",
    collectedVsOutstanding: "Collected vs outstanding fees",

    academicPerformance: "Academic Performance",
    academicPerformanceSubtitle:
      "Course & subject performance across the academic year",
    noAcademicPerformance: "No academic performance data available",

    financialOverview: "Financial Overview",
    currentFeeCollection: "Current fee collection position",
    totalTracked: "Total Tracked",
    collected: "Collected",
    pending: "Pending",

    branchPerformance: "Branch Performance",
    liveBranchPerformance: "Live performance across school branches",
    noBranchPerformance: "No branch performance data available",

    studentsLabel: "students",
    teachersLabel: "teachers",
    attendanceLabel: "Attendance",
    revenue: "Revenue",

    todaysTimetable: "Today's Timetable",
    currentScheduledClasses: "Current scheduled classes",
    noClassesToday: "No classes scheduled for today",

    liveActivity: "Live Activity",
    latestSystemActivity: "Latest system activity",
    noRecentActivity: "No recent activity",

    allBranches: "All Branches",
    selectedBranch: "Selected Branch",

    generateReport: "Generate Report",
    managerReport: "Manager Report",
    schoolReport: "School Report",

    managerBranch: "Manager Branch",
    reportBranch: "Report Branch",
    reportGenerated: "Report Generated",

    reportOverview: "Report Overview",
    reportDate: "Report Date",
    reportAcademicYear: "Academic Year",
    reportStudents: "Students",
    reportTeachers: "Teachers",
    reportAttendance: "Attendance",
    reportRevenue: "Revenue",
    reportPendingFees: "Pending Fees",
    reportBranches: "Branches",

    printSavePdf: "Print / Save as PDF",
    generatedBy: "Generated by MaamulX School Management",
    branchManager: "Branch Manager",
    close: "Close",

    justNow: "Just now",
    minutesAgo: "minutes ago",
    hoursAgo: "hours ago",
    daysAgo: "days ago",

    studentAdded: "Student activity",
    paymentReceived: "Payment activity",
    attendanceRecorded: "Attendance activity",
    examActivity: "Examination activity",
    teacherActivity: "Teacher activity",
    classActivity: "Class activity",
    securityActivity: "Security activity",
    systemActivity: "System activity",

    recent: "Recent",
    live: "LIVE",
  },

  so: {
    schoolHealth: "Caafimaadka Dugsiga",
    overallSchoolPerformance: "Waxqabadka Guud ee Dugsiga",
    liveOverview: "Guudmarka tooska ah ee nidaamka dugsigaaga",
    systemHealthy: "Nidaamku Wuu Caafimaad Qabaa",

    students: "Arday",
    activeStudents: "Ardayda firfircoon",

    teachers: "Macallimiin",
    teachingStaff: "Shaqaalaha waxbarashada",

    attendance: "Xaadiris",
    todaysAttendance: "Xaadirista maanta",

    branches: "Laamo",
    activeSchoolBranches: "Laamaha dugsiga ee firfircoon",

    keyPerformanceIndicators: "Tilmaamayaasha Waxqabadka Muhiimka ah",
    currentOperationalMetrics: "Cabirrada hawlgalka ee hadda",

    totalStaff: "Wadarta Shaqaalaha",
    paymentsReceived: "Lacagaha la helay",

    collectedFees: "Kharashaadka la Ururiyey",
    pendingFees: "Kharashaadka Sugaya",
    pendingPayments: "lacag-bixin oo sugaya",
    noPendingPayments: "Lacag-bixin sugaya ma jiro",

    academicYear: "Sannadka Waxbarashada",
    currentlySelectedYear: "Sannadka hadda la doortay",

    aiInsights: "Aragtiyada AI",
    automatedObservations: "Falanqayn otomaatig ah oo laga sameeyey xogta dugsiga",

    fees: "Kharashaad",
    academic: "Waxbarasho",
    staff: "Shaqaale",

    attendanceInsightFallback:
      "Aragtiyada xaadiristu waxay soo muuqan doonaan marka xog ku filan la helo.",
    feeInsightFallback:
      "Aragtiyada maaliyaddu waxay soo muuqan doonaan marka xogta lacag-bixintu diyaar noqoto.",
    academicInsightFallback:
      "Aragtiyada waxbarashadu waxay soo muuqan doonaan marka xogta imtixaanku diyaar noqoto.",
    staffInsightFallback:
      "Aragtiyada shaqaaluhu waxay soo muuqan doonaan marka xogta shaqaaluhu diyaar noqoto.",

    attendanceHealth: "Xaaladda xaadirista hadda",
    paymentStatus: "Xaaladda Lacag-bixinta",
    collectedVsOutstanding: "Lacagta la ururiyey iyo tan harsan",

    academicPerformance: "Waxqabadka Waxbarashada",
    academicPerformanceSubtitle:
      "Waxqabadka koorsooyinka & maaddooyinka inta lagu jiro sannadka waxbarashada",
    noAcademicPerformance: "Xog waxqabad waxbarasho lama hayo",

    financialOverview: "Guudmarka Maaliyadda",
    currentFeeCollection: "Xaaladda ururinta kharashaadka hadda",
    totalTracked: "Wadarta La Raacay",
    collected: "La Ururiyey",
    pending: "Sugaya",

    branchPerformance: "Waxqabadka Laamaha",
    liveBranchPerformance: "Waxqabadka tooska ah ee dhammaan laamaha dugsiga",
    noBranchPerformance: "Xog waxqabad laamo lama hayo",

    studentsLabel: "arday",
    teachersLabel: "macallimiin",
    attendanceLabel: "Xaadiris",
    revenue: "Dakhli",

    todaysTimetable: "Jadwalka Maanta",
    currentScheduledClasses: "Fasallada hadda loo qorsheeyey",
    noClassesToday: "Fasallo maanta loo qorsheeyey ma jiraan",

    liveActivity: "Hawlaha Tooska ah",
    latestSystemActivity: "Hawlaha ugu dambeeyey ee nidaamka",
    noRecentActivity: "Hawl cusub ma jiro",

    allBranches: "Dhammaan Laamaha",
    selectedBranch: "Laanta la doortay",

    generateReport: "Samee Warbixin",
    managerReport: "Warbixinta Maamulaha",
    schoolReport: "Warbixinta Dugsiga",

    managerBranch: "Laanta Maamulaha",
    reportBranch: "Laanta Warbixinta",
    reportGenerated: "Warbixinta Waa La Sameeyey",

    reportOverview: "Guudmarka Warbixinta",
    reportDate: "Taariikhda Warbixinta",
    reportAcademicYear: "Sannadka Waxbarashada",
    reportStudents: "Arday",
    reportTeachers: "Macallimiin",
    reportAttendance: "Xaadiris",
    reportRevenue: "Dakhli",
    reportPendingFees: "Kharashaadka Sugaya",
    reportBranches: "Laamaha",

    printSavePdf: "Daabac / PDF u kaydi",
    generatedBy: "Waxaa sameeyey MaamulX School Management",
    branchManager: "Maamulaha Laanta",
    close: "Xir",

    justNow: "Hadda",
    minutesAgo: "daqiiqo kahor",
    hoursAgo: "saacadood kahor",
    daysAgo: "maalmo kahor",

    studentAdded: "Hawl arday",
    paymentReceived: "Hawl lacag-bixin",
    attendanceRecorded: "Hawl xaadiris",
    examActivity: "Hawl imtixaan",
    teacherActivity: "Hawl macallin",
    classActivity: "Hawl fasal",
    securityActivity: "Hawl amni",
    systemActivity: "Hawl nidaam",

    recent: "Dhawaan",
    live: "TOOS",
  },

  am: {
    schoolHealth: "የትምህርት ቤት ጤና",
    overallSchoolPerformance: "አጠቃላይ የትምህርት ቤት አፈጻጸም",
    liveOverview: "የትምህርት ቤትዎ ሥርዓት የቀጥታ እይታ",
    systemHealthy: "ሥርዓቱ ጤናማ ነው",

    students: "ተማሪዎች",
    activeStudents: "ንቁ ተማሪዎች",

    teachers: "መምህራን",
    teachingStaff: "የማስተማር ሠራተኞች",

    attendance: "ተገኝቶት",
    todaysAttendance: "የዛሬ ተገኝቶት",

    branches: "ቅርንጫፎች",
    activeSchoolBranches: "ንቁ የትምህርት ቤት ቅርንጫፎች",

    keyPerformanceIndicators: "ዋና የአፈጻጸም መለኪያዎች",
    currentOperationalMetrics: "የአሁኑ የሥራ መለኪያዎች",

    totalStaff: "ጠቅላላ ሠራተኞች",
    paymentsReceived: "የተቀበሉ ክፍያዎች",

    collectedFees: "የተሰበሰቡ ክፍያዎች",
    pendingFees: "በመጠባበቅ ላይ ያሉ ክፍያዎች",
    pendingPayments: "በመጠባበቅ ላይ ያሉ ክፍያዎች",
    noPendingPayments: "የሚጠባበቅ ክፍያ የለም",

    academicYear: "የትምህርት ዓመት",
    currentlySelectedYear: "አሁን የተመረጠው ዓመት",

    aiInsights: "የAI ግንዛቤዎች",
    automatedObservations: "ከትምህርት ቤትዎ መረጃ የተወሰዱ ራስ-ሰር ትንታኔዎች",

    fees: "ክፍያዎች",
    academic: "ትምህርት",
    staff: "ሠራተኞች",

    attendanceInsightFallback:
      "በቂ የተገኝቶት መረጃ ሲኖር የተገኝቶት ግንዛቤዎች ይታያሉ።",
    feeInsightFallback:
      "የክፍያ መረጃ ሲኖር የፋይናንስ ግንዛቤዎች ይታያሉ።",
    academicInsightFallback:
      "የፈተና መረጃ ሲኖር የትምህርት ግንዛቤዎች ይታያሉ።",
    staffInsightFallback:
      "የሠራተኞች መረጃ ሲኖር የሠራተኞች ግንዛቤዎች ይታያሉ።",

    attendanceHealth: "የአሁኑ የተገኝቶት ሁኔታ",
    paymentStatus: "የክፍያ ሁኔታ",
    collectedVsOutstanding: "የተሰበሰበ እና ያልተከፈለ ክፍያ",

    academicPerformance: "የትምህርት አፈጻጸም",
    academicPerformanceSubtitle: "በትምህርት ዓመቱ ውስጥ የተማሪዎች አፈጻጸም",
    noAcademicPerformance: "የትምህርት አፈጻጸም መረጃ የለም",

    financialOverview: "የፋይናንስ አጠቃላይ እይታ",
    currentFeeCollection: "የአሁኑ የክፍያ ስብስብ ሁኔታ",
    totalTracked: "ጠቅላላ የተከታተለ",
    collected: "የተሰበሰበ",
    pending: "በመጠባበቅ ላይ",

    branchPerformance: "የቅርንጫፍ አፈጻጸም",
    liveBranchPerformance: "በሁሉም የትምህርት ቤት ቅርንጫፎች የቀጥታ አፈጻጸም",
    noBranchPerformance: "የቅርንጫፍ አፈጻጸም መረጃ የለም",

    studentsLabel: "ተማሪዎች",
    teachersLabel: "መምህራን",
    attendanceLabel: "ተገኝቶት",
    revenue: "ገቢ",

    todaysTimetable: "የዛሬ መርሐግብር",
    currentScheduledClasses: "አሁን የተመደቡ ክፍሎች",
    noClassesToday: "ለዛሬ የተመደቡ ክፍሎች የሉም",

    liveActivity: "የቀጥታ እንቅስቃሴ",
    latestSystemActivity: "የቅርብ ጊዜ የሥርዓት እንቅስቃሴ",
    noRecentActivity: "የቅርብ ጊዜ እንቅስቃሴ የለም",

    allBranches: "ሁሉም ቅርንጫፎች",
    selectedBranch: "የተመረጠ ቅርንጫፍ",

    generateReport: "ሪፖርት ፍጠር",
    managerReport: "የአስተዳዳሪ ሪፖርት",
    schoolReport: "የትምህርት ቤት ሪፖርት",

    managerBranch: "የአስተዳዳሪው ቅርንጫፍ",
    reportBranch: "የሪፖርት ቅርንጫፍ",
    reportGenerated: "ሪፖርቱ ተፈጥሯል",

    reportOverview: "የሪፖርት አጠቃላይ እይታ",
    reportDate: "የሪፖርት ቀን",
    reportAcademicYear: "የትምህርት ዓመት",
    reportStudents: "ተማሪዎች",
    reportTeachers: "መምህራን",
    reportAttendance: "ተገኝቶት",
    reportRevenue: "ገቢ",
    reportPendingFees: "በመጠባበቅ ላይ ያሉ ክፍያዎች",
    reportBranches: "ቅርንጫፎች",

    printSavePdf: "አትም / PDF አስቀምጥ",
    generatedBy: "በMaamulX School Management የተፈጠረ",
    branchManager: "የቅርንጫፍ አስተዳዳሪ",
    close: "ዝጋ",

    justNow: "አሁን",
    minutesAgo: "ደቂቃዎች በፊት",
    hoursAgo: "ሰዓታት በፊት",
    daysAgo: "ቀናት በፊት",

    studentAdded: "የተማሪ እንቅስቃሴ",
    paymentReceived: "የክፍያ እንቅስቃሴ",
    attendanceRecorded: "የተገኝቶት እንቅስቃሴ",
    examActivity: "የፈተና እንቅስቃሴ",
    teacherActivity: "የመምህር እንቅስቃሴ",
    classActivity: "የክፍል እንቅስቃሴ",
    securityActivity: "የደህንነት እንቅስቃሴ",
    systemActivity: "የሥርዓት እንቅስቃሴ",

    recent: "የቅርብ",
    live: "ቀጥታ",
  },
} as const;

/* ============================================================
   ANIMATION
============================================================ */

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const cardHover = {
  y: -5,
  scale: 1.008,
  transition: { duration: 0.3, ease: "easeOut" as const },
};

/* ============================================================
   COMPONENT
============================================================ */

export default function OwnerDashboard({
  darkMode,
  currentUser,
  dbStats,

  selectedYear,
  setSelectedYear,

  selectedBranchId,
  setSelectedBranchId,

  branchesList,
  branchStatsMap,

  academicPerformanceData,
  todaySchedule,
  classesList = [],
  liveActivities,

  loadingMetrics,
  loadingAcademic,
  loadingSchedule,
  loadingActivity,
  loadingBranchStats,

  aiAttendanceDesc,
  aiFeeDesc,
  aiAcademicDesc,
  aiStaffDesc,

  academicPerformanceFiltersNode,
}: OwnerDashboardProps) {
  void setSelectedYear;
  void setSelectedBranchId;

  const { language } = useApp();

  // Timetable view state: update automatically so ongoing/upcoming classes stay current.
  const [scheduleTab, setScheduleTab] = useState<"ongoing" | "upcoming" | "all">("ongoing");
  const [scheduleGrade, setScheduleGrade] = useState("all");
  const [scheduleSection, setScheduleSection] = useState("all");
  const [scheduleClock, setScheduleClock] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setScheduleClock(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const scheduleMinutes = (value?: string) => {
    if (!value) return null;
    const match = value.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (!match) return null;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const meridiem = match[3]?.toUpperCase();
    if (minutes > 59 || hours > 23) return null;
    if (meridiem) {
      if (hours < 1 || hours > 12) return null;
      if (meridiem === "AM" && hours === 12) hours = 0;
      if (meridiem === "PM" && hours !== 12) hours += 12;
    }
    return hours * 60 + minutes;
  };

  const currentScheduleMinutes = (() => {
    const now = new Date(scheduleClock);
    return now.getHours() * 60 + now.getMinutes();
  })();

  const classMetadataById = new Map(
    (classesList ?? []).map((item: any) => [String(item.id), item])
  );
  const getScheduleClass = (item: ScheduleItem) =>
    item.classId ? classMetadataById.get(String(item.classId)) : undefined;
  const getScheduleGrade = (item: ScheduleItem) => {
    const value = item.grade ?? getScheduleClass(item)?.grade;
    return String(value ?? "").trim();
  };
  const getScheduleSection = (item: ScheduleItem) => {
    const value = item.section ?? getScheduleClass(item)?.section;
    return String(value ?? "").trim();
  };

  const availableGrades = Array.from(
    new Set(
      [
        ...(todaySchedule ?? []).map(getScheduleGrade),
        ...(classesList ?? []).map((item: any) => String(item.grade ?? "").trim()),
      ].filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const availableSections = Array.from(
    new Set(
      [
        ...(todaySchedule ?? [])
          .filter(
            (item) =>
              scheduleGrade === "all" ||
              getScheduleGrade(item).toLowerCase() === scheduleGrade.toLowerCase()
          )
          .map(getScheduleSection),
        ...(classesList ?? [])
          .filter(
            (item: any) =>
              scheduleGrade === "all" ||
              String(item.grade ?? "").trim().toLowerCase() === scheduleGrade.toLowerCase()
          )
          .map((item: any) => String(item.section ?? "").trim()),
      ].filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const visibleSchedule = (todaySchedule ?? [])
    .filter((item) => {
      if (
        scheduleGrade !== "all" &&
        getScheduleGrade(item).toLowerCase() !== scheduleGrade.toLowerCase()
      )
        return false;
      if (
        scheduleSection !== "all" &&
        getScheduleSection(item).toLowerCase() !== scheduleSection.toLowerCase()
      )
        return false;
      const start = scheduleMinutes(item.time);
      const end = scheduleMinutes(item.endTime);
      if (start === null || end === null) return scheduleTab === "all";
      if (scheduleTab === "ongoing")
        return currentScheduleMinutes >= start && currentScheduleMinutes < end;
      if (scheduleTab === "upcoming") return start > currentScheduleMinutes;
      return true;
    })
    .sort((a, b) => (scheduleMinutes(a.time) ?? 0) - (scheduleMinutes(b.time) ?? 0));

  const currentLanguage = String(language ?? "en").toLowerCase();

  const locale = currentLanguage.startsWith("so")
    ? "so"
    : currentLanguage.startsWith("am")
      ? "am"
      : "en";

  const scheduleTabLabels =
    locale === "so"
      ? { ongoing: "Hadda socda", upcoming: "Soo socda", all: "Dhammaan maanta" }
      : locale === "am"
        ? { ongoing: "አሁን የሚካሄድ", upcoming: "ቀጣይ", all: "ሁሉም ዛሬ" }
        : { ongoing: "Ongoing", upcoming: "Upcoming", all: "All Today" };

  const tr = (key: keyof typeof ownerDashboardTranslations.en) => {
    return (
      ownerDashboardTranslations[locale as keyof typeof ownerDashboardTranslations][key] ??
      ownerDashboardTranslations.en[key]
    );
  };

  /* ==========================================================
     COURSE / SUBJECT LINES FROM ACADEMIC DATA
  ========================================================== */

  const courseKeys = useMemo(() => {
    if (!Array.isArray(academicPerformanceData) || academicPerformanceData.length === 0) {
      return [];
    }

    const keysSet = new Set<string>();
    academicPerformanceData.forEach((row) => {
      if (!row || typeof row !== "object") return;
      Object.keys(row).forEach((k) => {
        if (k !== "month" && k !== "average") {
          keysSet.add(k);
        }
      });
    });

    return Array.from(keysSet);
  }, [academicPerformanceData]);

  /* ==========================================================
     STYLES
  ========================================================== */

  const cardClass = `
    rounded-3xl
    border
    shadow-sm
    relative
    overflow-hidden
    ${
      darkMode
        ? "bg-[#0B1120] border-blue-500/15"
        : "bg-white border-slate-200"
    }
  `;

  const secondaryCardClass = `
    rounded-2xl sm:rounded-3xl
    border
    ${
      darkMode
        ? "bg-slate-900/50 border-blue-500/10"
        : "bg-slate-50 border-slate-200"
    }
  `;

  /* ==========================================================
     SAFE VALUES
  ========================================================== */

  const students = Number(dbStats?.studentsCount ?? 0);
  const teachers = Number(dbStats?.teachersCount ?? 0);

  const attendanceRate = Math.min(
    100,
    Math.max(0, Number(dbStats?.attendanceRate ?? 0))
  );

  const collected = Number(dbStats?.totalRevenue ?? 0);
  const pending = Number(dbStats?.pendingFees ?? 0);
  const pendingCount = Number(dbStats?.pendingFeesCount ?? 0);
  const totalFees = collected + pending;
  const branches = branchesList?.length ?? 0;
  const branchEntries = Object.entries(branchStatsMap ?? {});

  /* ==========================================================
     BRANCH LABEL
  ========================================================== */

  const selectedBranchName =
    selectedBranchId === "all"
      ? tr("allBranches")
      : branchesList.find((branch) => String(branch.id) === String(selectedBranchId))
          ?.branch_name ?? tr("selectedBranch");

  /* ==========================================================
     MANAGER BRANCH
  ========================================================== */

  const managerBranchId =
    currentUser?.branchId ??
    currentUser?.school_branch_id ??
    currentUser?.schoolBranchId ??
    null;

  const managerBranchName =
    branchesList.find((branch) => String(branch.id) === String(managerBranchId))
      ?.branch_name ??
    currentUser?.branchName ??
    currentUser?.branch_name ??
    selectedBranchName;

  const isManager =
    String(currentUser?.role?.name ?? currentUser?.role ?? "").toLowerCase() ===
    "manager";

  const reportBranchName = isManager ? managerBranchName : selectedBranchName;

  /* ==========================================================
     REPORT DATA
  ========================================================== */

  const reportStats = useMemo(() => {
    if (isManager) {
      const managerStats = managerBranchId
        ? branchStatsMap?.[String(managerBranchId)]
        : null;

      return {
        students: Number(managerStats?.studentsCount ?? students),
        teachers: Number(managerStats?.teachersCount ?? teachers),
        attendance: Math.min(
          100,
          Math.max(0, Number(managerStats?.attendanceRate ?? attendanceRate))
        ),
        revenue: Number(managerStats?.totalRevenue ?? collected),
        pending,
        branches: 1,
      };
    }

    return {
      students,
      teachers,
      attendance: attendanceRate,
      revenue: collected,
      pending,
      branches,
    };
  }, [
    isManager,
    managerBranchId,
    branchStatsMap,
    students,
    teachers,
    attendanceRate,
    collected,
    pending,
    branches,
  ]);

  /* ==========================================================
     LIVE ACTIVITY HELPERS
  ========================================================== */

  const getActivityType = (activity: ActivityItem): ActivityType => {
    if (activity.type) return activity.type;
    const text = String(activity.text ?? "").toLowerCase();

    if (text.includes("student") || text.includes("arday") || text.includes("ተማሪ"))
      return "student";
    if (
      text.includes("payment") ||
      text.includes("fee") ||
      text.includes("lacag") ||
      text.includes("kharash") ||
      text.includes("ክፍያ")
    )
      return "payment";
    if (text.includes("attendance") || text.includes("xaadir") || text.includes("ላይ"))
      return "attendance";
    if (text.includes("exam") || text.includes("imtixaan") || text.includes("ፈተና"))
      return "exam";
    if (text.includes("teacher") || text.includes("macallin") || text.includes("መምህር"))
      return "teacher";
    if (text.includes("class") || text.includes("fasal") || text.includes("ክፍል"))
      return "class";
    if (
      text.includes("security") ||
      text.includes("login") ||
      text.includes("password") ||
      text.includes("amn")
    )
      return "security";

    return "general";
  };

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case "student":
        return UserPlus;
      case "payment":
        return Receipt;
      case "attendance":
        return ClipboardCheck;
      case "exam":
        return Award;
      case "teacher":
        return BookMarked;
      case "class":
        return BookOpen;
      case "security":
        return ShieldCheck;
      case "system":
        return Settings;
      default:
        return Activity;
    }
  };

  const getActivityStyle = (type: ActivityType, status?: ActivityStatus) => {
    if (status === "error") {
      return {
        wrapper: "bg-red-500/10 border-red-500/15",
        icon: "bg-red-500/10 text-red-500",
        dot: "bg-red-500",
      };
    }
    if (status === "warning") {
      return {
        wrapper: "bg-orange-500/10 border-orange-500/15",
        icon: "bg-orange-500/10 text-orange-500",
        dot: "bg-orange-500",
      };
    }
    switch (type) {
      case "student":
        return { wrapper: "bg-blue-500/5 border-blue-500/10", icon: "bg-blue-500/10 text-blue-500", dot: "bg-blue-500" };
      case "payment":
        return { wrapper: "bg-green-500/5 border-green-500/10", icon: "bg-green-500/10 text-green-500", dot: "bg-green-500" };
      case "attendance":
        return { wrapper: "bg-cyan-500/5 border-cyan-500/10", icon: "bg-cyan-500/10 text-cyan-500", dot: "bg-cyan-500" };
      case "exam":
        return { wrapper: "bg-purple-500/5 border-purple-500/10", icon: "bg-purple-500/10 text-purple-500", dot: "bg-purple-500" };
      case "teacher":
        return { wrapper: "bg-indigo-500/5 border-indigo-500/10", icon: "bg-indigo-500/10 text-indigo-500", dot: "bg-indigo-500" };
      case "security":
        return { wrapper: "bg-orange-500/5 border-orange-500/10", icon: "bg-orange-500/10 text-orange-500", dot: "bg-orange-500" };
      default:
        return { wrapper: "bg-slate-500/5 border-slate-500/10", icon: "bg-slate-500/10 text-slate-400", dot: "bg-slate-400" };
    }
  };

  /* ==========================================================
     TIME FORMATTER
  ========================================================== */

  const formatActivityTime = (activity: ActivityItem) => {
    if (!activity.createdAt) return activity.time || tr("justNow");
    const date = new Date(activity.createdAt);
    if (Number.isNaN(date.getTime())) return activity.time || tr("justNow");

    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return tr("justNow");
    if (minutes < 60) return `${minutes} ${tr("minutesAgo")}`;
    if (hours < 24) return `${hours} ${tr("hoursAgo")}`;
    if (days < 7) return `${days} ${tr("daysAgo")}`;

    return date.toLocaleString(
      locale === "am" ? "am-ET" : locale === "so" ? "so-SO" : "en-US",
      { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }
    );
  };

  /* ==========================================================
     NORMALIZED ACTIVITIES
  ========================================================== */

  const normalizedActivities = useMemo(() => {
    return (liveActivities ?? [])
      .map((activity, index) => ({
        ...activity,
        id: activity.id ?? `${activity.createdAt ?? activity.time}-${index}`,
        type: getActivityType(activity),
        status: activity.status ?? "info",
        formattedTime: formatActivityTime(activity),
      }))
      .sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  }, [liveActivities, locale]);

  /* ==========================================================
     GENERATE REPORT
  ========================================================== */

  const handleGenerateReport = () => {
    const reportWindow = window.open("", "_blank", "width=1100,height=900");
    if (!reportWindow) return;

    const now = new Date().toLocaleString();
    const logoUrl = `${window.location.origin}/maamulx-logo.png`;

    const reportHtml = `
      <!DOCTYPE html>
      <html lang="${locale}">
      <head>
        <meta charset="UTF-8" />
        <title>MaamulX - ${tr("managerReport")}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 40px; background: #f8fafc; color: #0f172a; font-family: Inter, Arial, Helvetica, sans-serif; }
          .page { max-width: 1000px; margin: 0 auto; }
          .header { background: #000000; color: white; border: 3px solid #000000; border-radius: 26px; padding: 28px; display: flex; align-items: center; justify-content: space-between; gap: 24px; margin-bottom: 28px; }
          .brand { display: flex; align-items: center; gap: 18px; }
          .brand-logo { width: 58px; height: 58px; border-radius: 16px; object-fit: contain; background: white; padding: 6px; }
          .brand-fallback { width: 58px; height: 58px; border-radius: 16px; background: #111111; border: 1px solid #333333; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 18px; }
          .brand-name { font-size: 24px; font-weight: 900; }
          .brand-subtitle { margin-top: 5px; color: #94a3b8; font-size: 12px; }
          .report-title { text-align: right; }
          .report-title h1 { margin: 0; font-size: 22px; font-weight: 900; }
          .report-title p { margin: 6px 0 0; color: #94a3b8; font-size: 12px; }
          .branch-box { border: 2px solid #000; border-radius: 22px; background: white; padding: 22px; margin-bottom: 24px; }
          .branch-label { text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; font-size: 10px; font-weight: 900; }
          .branch-name { margin-top: 7px; font-size: 25px; font-weight: 900; }
          .manager-label { margin-top: 7px; color: #2563eb; font-weight: 800; font-size: 12px; }
          .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
          .stat { background: white; border: 1.5px solid #cbd5e1; border-radius: 20px; padding: 22px; }
          .stat-label { color: #64748b; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; }
          .stat-value { margin-top: 8px; font-size: 25px; font-weight: 900; }
          .blue { color: #2563eb; } .green { color: #16a34a; } .orange { color: #ea580c; } .purple { color: #9333ea; }
          .section { margin-top: 26px; background: white; border: 1.5px solid #cbd5e1; border-radius: 22px; padding: 22px; }
          .section-title { font-size: 16px; font-weight: 900; margin-bottom: 16px; }
          .footer { margin-top: 30px; padding-top: 18px; border-top: 2px solid #000; display: flex; justify-content: space-between; gap: 20px; color: #64748b; font-size: 10px; }
          .print-button { margin-top: 26px; width: 100%; border: none; background: #000; color: white; padding: 14px 20px; border-radius: 14px; font-size: 13px; font-weight: 900; cursor: pointer; }
          @media print {
            body { background: white; padding: 0; }
            .page { max-width: none; }
            .print-button { display: none; }
            .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="brand">
              <img class="brand-logo" src="${logoUrl}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
              <div class="brand-fallback" style="display:none;">M</div>
              <div>
                <div class="brand-name">MaamulX</div>
                <div class="brand-subtitle">School Management System</div>
              </div>
            </div>
            <div class="report-title">
              <h1>${tr(isManager ? "managerReport" : "schoolReport")}</h1>
              <p>${tr("reportGenerated")}</p>
            </div>
          </div>

          <div class="branch-box">
            <div class="branch-label">${tr("reportBranch")}</div>
            <div class="branch-name">${reportBranchName}</div>
            ${isManager ? `<div class="manager-label">${tr("branchManager")}</div>` : ""}
          </div>

          <div class="grid">
            <div class="stat"><div class="stat-label">${tr("reportStudents")}</div><div class="stat-value blue">${reportStats.students.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-label">${tr("reportTeachers")}</div><div class="stat-value purple">${reportStats.teachers.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-label">${tr("reportAttendance")}</div><div class="stat-value green">${reportStats.attendance}%</div></div>
            <div class="stat"><div class="stat-label">${tr("reportRevenue")}</div><div class="stat-value green">ETB ${reportStats.revenue.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-label">${tr("reportPendingFees")}</div><div class="stat-value orange">ETB ${reportStats.pending.toLocaleString()}</div></div>
            <div class="stat"><div class="stat-label">${tr("reportBranches")}</div><div class="stat-value blue">${reportStats.branches.toLocaleString()}</div></div>
          </div>

          <div class="section">
            <div class="section-title">${tr("reportOverview")}</div>
            <div><strong>${tr("reportAcademicYear")}:</strong> ${selectedYear}</div>
            <div style="margin-top:10px;"><strong>${tr("reportDate")}:</strong> ${now}</div>
          </div>

          <div class="footer">
            <div>${tr("generatedBy")}</div>
            <div>${reportBranchName}</div>
          </div>

          <button class="print-button" onclick="window.print()">${tr("printSavePdf")}</button>
        </div>
      </body>
      </html>
    `;

    reportWindow.document.open();
    reportWindow.document.write(reportHtml);
    reportWindow.document.close();
    reportWindow.focus();
  };

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <>
      <style>{`
        @keyframes ownerDashboardGlow {
          0%, 100% { box-shadow: 0 0 0 rgba(59,130,246,0), 0 0 0 rgba(14,165,233,0); }
          50% { box-shadow: 0 0 26px rgba(59,130,246,0.10), 0 0 55px rgba(14,165,233,0.06); }
        }
        @keyframes ownerDashboardBorderGlow {
          0%, 100% { border-color: rgba(59,130,246,0.18); }
          50% { border-color: rgba(59,130,246,0.42); }
        }
        @keyframes ownerDashboardPulse {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.08); }
        }
        @keyframes liveActivityPulse {
          0%, 100% { opacity: .45; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.35); }
        }
        .owner-glow-card {
          animation: ownerDashboardGlow 4s ease-in-out infinite, ownerDashboardBorderGlow 4s ease-in-out infinite;
          transition: transform .35s ease, box-shadow .35s ease, border-color .35s ease;
        }
        .owner-glow-card:hover {
          box-shadow: 0 18px 45px rgba(37,99,235,.13), 0 0 35px rgba(14,165,233,.08);
        }
        .owner-report-glow { animation: ownerDashboardGlow 3s ease-in-out infinite; }
        .owner-light-orb { animation: ownerDashboardPulse 4s ease-in-out infinite; }
        .live-activity-dot { animation: liveActivityPulse 1.8s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .owner-glow-card, .owner-report-glow, .owner-light-orb, .live-activity-dot {
            animation: none !important; transition: none !important;
          }
        }
      `}</style>

      <motion.div
        className="space-y-4 sm:space-y-6 min-w-0"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        
        {/* HEADER */}
        <motion.section
          variants={itemVariants}
          className={`p-0 rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-[#0B1120]/35 backdrop-blur-xl border-sky-300/20 shadow-[0_18px_55px_rgba(2,132,199,0.10),inset_0_1px_0_rgba(255,255,255,0.10)]"
              : "bg-white/35 backdrop-blur-xl border-white/60 shadow-[0_18px_45px_rgba(14,165,233,0.08),inset_0_1px_0_rgba(255,255,255,0.65)]"
          }`}
          whileHover={cardHover}
        >
          <div className="owner-light-orb absolute -top-32 right-10 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 left-20 w-96 h-96 rounded-full bg-cyan-500/5 blur-3xl pointer-events-none" />

          <div className="relative z-10 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <motion.div
                className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-950/80 border border-blue-500/30 flex items-center justify-center overflow-hidden shadow-2xl shadow-blue-500/40 shrink-0"
                animate={{ y: [0, -3, 0], rotate: [0, 1, 0, -1, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="absolute inset-0 bg-black/30" />
                <div className="relative z-10 font-black text-xl sm:text-2xl tracking-tighter flex items-center">
                  <span className="text-white">M</span>
                  <span className="text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]">X</span>
                </div>
              </motion.div>

              <div className="min-w-0">
                <div className={`text-lg sm:text-xl font-black tracking-tight truncate ${darkMode ? "text-white" : "text-slate-900"}`}>
                  MaamulX
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5 truncate">
                  School Management System · {reportBranchName}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="text-right hidden lg:block">
                <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">
                  {tr("reportBranch")}
                </div>
                <div className={`text-sm font-black mt-1 ${darkMode ? "text-white" : "text-slate-900"}`}>
                  {reportBranchName}
                </div>
              </div>

              <motion.button
                type="button"
                onClick={handleGenerateReport}
                className="owner-report-glow w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-white text-black font-black text-xs border border-white shadow-xl"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <FileText size={16} />
                {tr("generateReport")}
                <Printer size={14} />
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* SCHOOL HEALTH */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`owner-glow-card p-4 sm:p-6 rounded-3xl border shadow-xl relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-br from-[#0B1120] to-[#040812] border-blue-500/30"
              : "bg-gradient-to-br from-white to-slate-50 border-slate-200"
          }`}
        >
          <div className="owner-light-orb absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <motion.div
                    className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center"
                    whileHover={{ scale: 1.12, rotate: 5 }}
                  >
                    <Activity size={16} />
                  </motion.div>
                  <span className="text-xs font-black uppercase tracking-wider text-blue-500">
                    {tr("schoolHealth")}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black">{tr("overallSchoolPerformance")}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{tr("liveOverview")}</p>
              </div>

              <motion.div
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20 self-start md:self-auto"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-bold text-green-500">{tr("systemHealthy")}</span>
              </motion.div>
            </div>

            <motion.div
              variants={containerVariants}
              className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 [&>*]:min-w-0"
            >
              <motion.div variants={itemVariants} whileHover={cardHover}>
                <StatCard
                  title={tr("students")}
                  value={students.toLocaleString()}
                  subtitle={tr("activeStudents")}
                  icon={GraduationCap}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                />
              </motion.div>

              <motion.div variants={itemVariants} whileHover={cardHover}>
                <StatCard
                  title={tr("teachers")}
                  value={teachers.toLocaleString()}
                  subtitle={tr("teachingStaff")}
                  icon={BookOpen}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-purple-500/10 text-purple-500"
                />
              </motion.div>

              <motion.div variants={itemVariants} whileHover={cardHover}>
                <StatCard
                  title={tr("attendance")}
                  value={`${attendanceRate}%`}
                  subtitle={tr("todaysAttendance")}
                  icon={CheckCircle2}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-green-500/10 text-green-500"
                  valueClassName="text-green-500"
                />
              </motion.div>

              <motion.div variants={itemVariants} whileHover={cardHover}>
                <StatCard
                  title={tr("branches")}
                  value={branches.toLocaleString()}
                  subtitle={tr("activeSchoolBranches")}
                  icon={Building2}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                  iconClassName="bg-orange-500/10 text-orange-500"
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.section>

        {/* KPI */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`owner-glow-card p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-50/40 border-blue-200"
          }`}
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={17} className="text-blue-500" />
            <div>
              <h2 className="text-sm sm:text-base font-black">{tr("keyPerformanceIndicators")}</h2>
              <p className="text-xs text-slate-400">{tr("currentOperationalMetrics")}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 [&>*]:min-w-0">
            <StatCard
              title={tr("totalStaff")}
              value={teachers.toLocaleString()}
              subtitle={tr("teachingStaff")}
              icon={Users}
              darkMode={darkMode}
              loading={loadingMetrics}
              iconClassName="bg-blue-500/10 text-blue-500"
            />

            <StatCard
              title={tr("collectedFees")}
              value={`ETB ${collected.toLocaleString()}`}
              subtitle={tr("paymentsReceived")}
              icon={WalletCards}
              darkMode={darkMode}
              loading={loadingMetrics}
              iconClassName="bg-green-500/10 text-green-500"
              valueClassName="text-green-500"
            />

            <StatCard
              title={tr("pendingFees")}
              value={`ETB ${pending.toLocaleString()}`}
              subtitle={
                pendingCount > 0
                  ? `${pendingCount.toLocaleString()} ${tr("pendingPayments")}`
                  : tr("noPendingPayments")
              }
              icon={CreditCard}
              darkMode={darkMode}
              loading={loadingMetrics}
              iconClassName="bg-orange-500/10 text-orange-500"
              valueClassName="text-orange-500"
            />

            <StatCard
              title={tr("academicYear")}
              value={selectedYear}
              subtitle={tr("currentlySelectedYear")}
              icon={CalendarDays}
              darkMode={darkMode}
              iconClassName="bg-purple-500/10 text-purple-500"
            />
          </div>
        </motion.section>

        {/* AI INSIGHTS — SPEEDOMETER PIE GAUGES */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`owner-glow-card p-4 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-50/40 border-blue-200"
          }`}
        >
          <div className="owner-light-orb absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center shadow-sm">
                <Sparkles size={17} />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black tracking-tight">{tr("aiInsights")}</h2>
                <p className="text-xs text-slate-400">{tr("automatedObservations")}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                Gauge Telemetry
              </span>

              <a
                href="/ai-insights"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30 shadow-sm transition-colors"
              >
                <span>View More</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          {(() => {
            const academicAvg =
              academicPerformanceData?.length > 0
                ? Math.min(
                    100,
                    Math.max(
                      0,
                      academicPerformanceData.reduce(
                        (acc, item) => acc + (Number(item?.average) || 0),
                        0
                      ) / academicPerformanceData.length
                    )
                  )
                : 0;

            const feesPct =
              totalFees > 0
                ? Math.min(100, Math.max(0, Math.round((collected / totalFees) * 100)))
                : 0;

            const ratio = teachers > 0 ? students / teachers : 0;
            const staffPct =
              teachers > 0
                ? Math.min(
                    100,
                    Math.max(
                      12,
                      Math.round(
                        (Math.min(teachers, branches * 4 || teachers) /
                          Math.max(1, branches * 4)) *
                          100
                      )
                    )
                  )
                : 0;

            const renderSpeedometerPie = ({
              percent,
              centerLabel,
              subLabel,
              strokeColor,
              trackColor,
            }: {
              percent: number;
              centerLabel: string;
              subLabel: string;
              strokeColor: string;
              trackColor: string;
            }) => {
              const clamped = Math.min(100, Math.max(0, percent));
              const radius = 54;
              const circumference = Math.PI * radius;
              const dashOffset = circumference * (1 - clamped / 100);

              return (
                <div className="relative flex flex-col items-center justify-center pt-1 pb-1 select-none">
                  <svg viewBox="0 0 140 84" className="w-28 sm:w-40 h-16 sm:h-24 overflow-visible" aria-hidden="true">
                    {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
                      const angle = Math.PI - t * Math.PI;
                      const x1 = 70 + (radius - 9) * Math.cos(angle);
                      const y1 = 70 - (radius - 9) * Math.sin(angle);
                      const x2 = 70 + (radius - 4) * Math.cos(angle);
                      const y2 = 70 - (radius - 4) * Math.sin(angle);
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={darkMode ? "rgba(148,163,184,0.35)" : "rgba(100,116,139,0.35)"}
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      );
                    })}

                    <path
                      d={`M ${70 - radius} 70 A ${radius} ${radius} 0 0 1 ${70 + radius} 70`}
                      fill="none"
                      stroke={trackColor}
                      strokeWidth="11"
                      strokeLinecap="round"
                    />

                    <motion.path
                      d={`M ${70 - radius} 70 A ${radius} ${radius} 0 0 1 ${70 + radius} 70`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: dashOffset }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      style={{ filter: `drop-shadow(0 0 8px ${strokeColor}55)` }}
                    />
                  </svg>

                  <div className="-mt-5 sm:-mt-7 text-center">
                    <div className="text-sm sm:text-lg font-black tracking-tight leading-none" style={{ color: strokeColor }}>
                      {centerLabel}
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-bold text-slate-400 mt-1 truncate max-w-[120px] sm:max-w-none">
                      {subLabel}
                    </div>
                  </div>
                </div>
              );
            };

            const cards = [
              {
                title: tr("attendance"),
                icon: CheckCircle2,
                badgeClass: "bg-blue-500/10 text-blue-500 border-blue-500/20",
                percent: attendanceRate,
                centerLabel: `${attendanceRate}%`,
                subLabel: `${students.toLocaleString()} ${tr("studentsLabel")}`,
                strokeColor: "#3B82F6",
                trackColor: darkMode ? "rgba(59, 130, 246, 0.14)" : "rgba(59, 130, 246, 0.16)",
                desc: aiAttendanceDesc || tr("attendanceInsightFallback"),
              },
              {
                title: tr("fees"),
                icon: WalletCards,
                badgeClass: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
                percent: feesPct,
                centerLabel: `${feesPct}%`,
                subLabel: `${tr("collected")}: ${collected.toLocaleString()}`,
                strokeColor: "#10B981",
                trackColor: darkMode ? "rgba(16, 185, 129, 0.14)" : "rgba(16, 185, 129, 0.16)",
                desc: aiFeeDesc || tr("feeInsightFallback"),
              },
              {
                title: tr("academic"),
                icon: Award,
                badgeClass: "bg-purple-500/10 text-purple-500 border-purple-500/20",
                percent: academicAvg,
                centerLabel: `${academicAvg.toFixed(1)}%`,
                subLabel: tr("academicPerformance"),
                strokeColor: "#A855F7",
                trackColor: darkMode ? "rgba(168, 85, 247, 0.14)" : "rgba(168, 85, 247, 0.16)",
                desc: aiAcademicDesc || tr("academicInsightFallback"),
              },
              {
                title: tr("staff"),
                icon: Users,
                badgeClass: "bg-amber-500/10 text-amber-500 border-amber-500/20",
                percent: staffPct,
                centerLabel: `${teachers} : ${branches || 1}`,
                subLabel: `~${Math.round(ratio)} ${tr("studentsLabel")}/teacher`,
                strokeColor: "#F59E0B",
                trackColor: darkMode ? "rgba(245, 158, 11, 0.14)" : "rgba(245, 158, 11, 0.16)",
                desc: aiStaffDesc || tr("staffInsightFallback"),
              },
            ];

            return (
              <div className="relative z-10 grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4 [&>*]:min-w-0">
                {cards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={idx}
                      whileHover={cardHover}
                      className={`${secondaryCardClass} p-3 sm:p-5 owner-glow-card flex flex-col justify-between transition-all`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center shrink-0 ${card.badgeClass}`}>
                              <Icon size={14} />
                            </div>
                            <span className="text-[11px] sm:text-xs font-black truncate">{card.title}</span>
                          </div>
                          <span className={`text-[9px] sm:text-[10px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-lg border shrink-0 ${card.badgeClass}`}>
                            {Math.round(card.percent)}%
                          </span>
                        </div>

                        {renderSpeedometerPie({
                          percent: card.percent,
                          centerLabel: card.centerLabel,
                          subLabel: card.subLabel,
                          strokeColor: card.strokeColor,
                          trackColor: card.trackColor,
                        })}
                      </div>

                      <p className="text-[10px] sm:text-[11px] leading-4 text-slate-400 mt-2 pt-2 border-t border-slate-500/10 line-clamp-3">
                        {card.desc}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            );
          })()}
        </motion.section>

        {/* ATTENDANCE + PAYMENTS */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -3, transition: { duration: 0.3 } }}
          className={`owner-glow-card p-3 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-50/40 border-blue-200"
          }`}
        >
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className={`${cardClass} lg:col-span-1 p-4 sm:p-6 owner-glow-card`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h2 className="text-sm sm:text-base font-black">{tr("attendance")}</h2>
                  <p className="text-xs text-slate-400">{tr("attendanceHealth")}</p>
                </div>
                <CheckCircle2 size={17} className="text-green-500" />
              </div>

              <AttendanceChart
                rate={attendanceRate}
                loading={loadingMetrics}
                darkMode={darkMode}
              />
            </div>

            <div className="lg:col-span-2 min-w-0">
              <PaymentStatusChart
                collected={collected}
                pending={pending}
                loading={loadingMetrics}
                darkMode={darkMode}
                title={tr("paymentStatus")}
                subtitle={tr("collectedVsOutstanding")}
              />
            </div>
          </section>
        </motion.div>

        {/* ACADEMIC */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-4 sm:p-6 owner-glow-card space-y-4 min-w-0`}
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap size={18} className="text-blue-500" />
                <h2 className="text-sm sm:text-base font-black">{tr("academicPerformance")}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">{tr("academicPerformanceSubtitle")}</p>
            </div>

            {academicPerformanceFiltersNode && (
              <div className="flex items-center overflow-x-auto">{academicPerformanceFiltersNode}</div>
            )}
          </div>

          <AcademicChart
            data={academicPerformanceData}
            courses={courseKeys}
            courseKeys={courseKeys}
            seriesKeys={courseKeys}
            loading={loadingAcademic}
            darkMode={darkMode}
            title={tr("academicPerformance")}
            subtitle={tr("academicPerformanceSubtitle")}
            noDataText={tr("noAcademicPerformance")}
            filtersNode={academicPerformanceFiltersNode}
          />
        </motion.section>

        {/* FINANCIAL */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-4 sm:p-6 owner-glow-card min-w-0`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <WalletCards size={17} className="text-blue-500" />
                <h2 className="text-sm sm:text-base font-black">{tr("financialOverview")}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">{tr("currentFeeCollection")}</p>
            </div>

            <div className="md:text-right">
              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                {tr("totalTracked")}
              </span>
              <div className="text-lg sm:text-xl font-black text-blue-500">
                ETB {totalFees.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 [&>*]:min-w-0">
            <motion.div
              whileHover={cardHover}
              className={`p-3.5 sm:p-5 rounded-2xl border owner-glow-card ${
                darkMode ? "bg-green-500/5 border-green-500/10" : "bg-green-50 border-green-100"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs text-slate-400">{tr("collected")}</span>
                  <h3 className="text-sm sm:text-xl font-black text-green-500 mt-1 truncate">
                    ETB {collected.toLocaleString()}
                  </h3>
                </div>
                <ArrowUpRight size={17} className="text-green-500 shrink-0" />
              </div>
            </motion.div>

            <motion.div
              whileHover={cardHover}
              className={`p-3.5 sm:p-5 rounded-2xl border owner-glow-card ${
                darkMode ? "bg-orange-500/5 border-orange-500/10" : "bg-orange-50 border-orange-100"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs text-slate-400">{tr("pending")}</span>
                  <h3 className="text-sm sm:text-xl font-black text-orange-500 mt-1 truncate">
                    ETB {pending.toLocaleString()}
                  </h3>
                </div>
                <ArrowDownRight size={17} className="text-orange-500 shrink-0" />
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* BRANCH PERFORMANCE */}
        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-4 sm:p-6 owner-glow-card min-w-0`}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <Building2 size={17} className="text-blue-500" />
                <h2 className="text-sm sm:text-base font-black">{tr("branchPerformance")}</h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">{tr("liveBranchPerformance")}</p>
            </div>

            {loadingBranchStats && <Loader2 size={17} className="animate-spin text-blue-500" />}
          </div>

          {branchEntries.length === 0 ? (
            <div className="py-10 text-center">
              <Building2 size={30} className="mx-auto mb-3 text-slate-600" />
              <p className="text-sm font-bold text-slate-400">{tr("noBranchPerformance")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {branchEntries.map(([branchId, stats], index) => {
                const branch = branchesList.find((item) => String(item.id) === String(branchId));
                const branchName = branch?.branch_name ?? tr("selectedBranch");
                const branchStudents = Number(stats?.studentsCount ?? 0);
                const branchTeachers = Number(stats?.teachersCount ?? 0);
                const branchAttendance = Math.min(100, Math.max(0, Number(stats?.attendanceRate ?? 0)));
                const branchRevenue = Number(stats?.totalRevenue ?? 0);

                return (
                  <motion.div
                    key={branchId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07, duration: 0.45 }}
                    whileHover={{ y: -3, scale: 1.005 }}
                    className={`owner-glow-card p-4 rounded-2xl border ${
                      darkMode ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <motion.div
                          className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0"
                          whileHover={{ scale: 1.1, rotate: 4 }}
                        >
                          <Building2 size={16} />
                        </motion.div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-black truncate">{branchName}</h3>
                          <span className="text-[11px] text-slate-400 block truncate">
                            {branchStudents.toLocaleString()} {tr("studentsLabel")} •{" "}
                            {branchTeachers.toLocaleString()} {tr("teachersLabel")}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <strong className="text-sm text-blue-500">{branchAttendance}%</strong>
                        <span className="block text-[10px] text-slate-400">{tr("attendanceLabel")}</span>
                      </div>
                    </div>

                    <div className="h-2 rounded-full bg-slate-500/10 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-blue-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${branchAttendance}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                      />
                    </div>

                    <div className="flex justify-end mt-2">
                      <span className="text-[10px] text-slate-400">
                        {tr("revenue")}:{" "}
                        <strong className="text-green-500">
                          ETB {branchRevenue.toLocaleString()}
                        </strong>
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* TODAY'S TIMETABLE */}
        <motion.section
          variants={itemVariants}
          className={`${cardClass} p-0 owner-glow-card min-w-0`}
        >
          <div
            className={`relative overflow-hidden rounded-t-3xl border-b p-4 sm:p-6 backdrop-blur-xl ${
              darkMode
                ? "border-blue-500/30 bg-gradient-to-r from-blue-950/40 via-[#0B1120]/95 to-[#0B1120]"
                : "border-blue-200/80 bg-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
            }`}
          >
            <div
              className={`pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full blur-3xl ${
                darkMode ? "bg-blue-500/10" : "bg-sky-200/45"
              }`}
            />
            <div className="relative flex flex-col gap-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                      darkMode
                        ? "border-blue-400/20 bg-blue-500/15 text-blue-300"
                        : "border-blue-200 bg-white text-blue-600 shadow-sm"
                    }`}
                  >
                    <CalendarDays size={20} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-black tracking-tight sm:text-lg">
                      {tr("todaysTimetable")}
                    </h2>
                    <p className={`mt-0.5 text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                      {tr("currentScheduledClasses")}
                    </p>
                  </div>
                </div>
                <div
                  className={`flex w-fit items-center gap-2 rounded-xl border px-3 py-2 ${
                    darkMode ? "border-slate-700 bg-slate-950/50" : "border-slate-200 bg-white/90 shadow-sm"
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span
                    className={`text-xs font-extrabold tabular-nums ${
                      darkMode ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {new Date(scheduleClock).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {loadingSchedule && <Loader2 size={14} className="animate-spin text-blue-500" />}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                    darkMode ? "bg-slate-950/50 text-slate-400" : "bg-white/80 text-slate-500"
                  }`}
                >
                  {selectedBranchName}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${
                    darkMode ? "bg-blue-500/10 text-blue-300" : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {todaySchedule.length} {locale === "so" ? "cashar guud" : "scheduled classes"}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 sm:p-6 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div
                className={`grid grid-cols-3 gap-1 p-1 rounded-xl border flex-1 ${
                  darkMode ? "bg-slate-900/70 border-slate-800" : "bg-slate-100 border-slate-200"
                }`}
              >
                {(["ongoing", "upcoming", "all"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setScheduleTab(tab)}
                    className={`px-2 py-2 rounded-lg text-[10px] sm:text-xs font-extrabold transition-colors ${
                      scheduleTab === tab
                        ? "bg-blue-600 text-white shadow-sm"
                        : darkMode
                          ? "text-slate-400 hover:text-white"
                          : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {scheduleTabLabels[tab]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:w-[260px]">
                <select
                  value={scheduleGrade}
                  onChange={(event) => {
                    setScheduleGrade(event.target.value);
                    setScheduleSection("all");
                  }}
                  className={`min-w-0 rounded-xl border px-3 py-2.5 text-xs font-semibold outline-none ${
                    darkMode ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-white border-slate-200 text-slate-700"
                  }`}
                  aria-label="Filter by grade"
                >
                  <option value="all">{locale === "so" ? "Dhammaan fasallada" : "All Grades"}</option>
                  {availableGrades.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
                <select
                  value={scheduleSection}
                  onChange={(event) => setScheduleSection(event.target.value)}
                  className={`min-w-0 rounded-xl border px-3 py-2.5 text-xs font-semibold outline-none ${
                    darkMode ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-white border-slate-200 text-slate-700"
                  }`}
                  aria-label="Filter by section"
                  title={
                    availableSections.length
                      ? "Filter timetable by section"
                      : "No sections found for the selected grade"
                  }
                >
                  <option value="all">{locale === "so" ? "Dhammaan qaybaha" : "All Sections"}</option>
                  {availableSections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
              <span>{locale === "so" ? "Natiijada jadwalka" : "Schedule results"}</span>
              <span className="font-extrabold tabular-nums">
                {visibleSchedule.length} {locale === "so" ? "cashar" : "classes"}
              </span>
            </div>

            {loadingSchedule && todaySchedule.length === 0 ? (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className={`h-20 rounded-2xl animate-pulse ${
                      darkMode ? "bg-slate-800/70" : "bg-slate-100"
                    }`}
                  />
                ))}
              </div>
            ) : visibleSchedule.length === 0 ? (
              <div
                className={`py-9 px-4 text-center rounded-2xl border ${
                  darkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}
              >
                <CalendarDays size={28} className="mx-auto mb-3 text-slate-500" />
                <p className="text-sm font-bold text-slate-400">
                  {scheduleTab === "ongoing"
                    ? locale === "so"
                      ? "Hadda ma jiro cashar socda"
                      : "No classes are ongoing right now"
                    : scheduleTab === "upcoming"
                      ? locale === "so"
                        ? "Ma jiraan casharro soo socda maanta"
                        : "No upcoming classes today"
                      : tr("noClassesToday")}
                </p>
                {scheduleTab !== "all" && todaySchedule.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setScheduleTab("all")}
                    className="mt-3 text-xs font-bold text-blue-500 hover:text-blue-400"
                  >
                    {scheduleTabLabels.all}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 [&>*]:min-w-0">
                {visibleSchedule.map((item, index) => {
                  const start = scheduleMinutes(item.time);
                  const end = scheduleMinutes(item.endTime);
                  const ongoing =
                    start !== null &&
                    end !== null &&
                    currentScheduleMinutes >= start &&
                    currentScheduleMinutes < end;
                  return (
                    <motion.div
                      key={
                        item.id ??
                        `${item.classId ?? item.className ?? item.title}-${item.time}-${index}`
                      }
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(index * 0.035, 0.25) }}
                      whileHover={{ y: -2 }}
                      className={`owner-glow-card p-3 sm:p-4 rounded-2xl border flex items-start gap-2.5 sm:gap-3 ${
                        darkMode
                          ? "bg-slate-900/50 border-slate-800"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          ongoing
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-blue-500/10 text-blue-500"
                        }`}
                      >
                        <Clock3 size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <h3 className="text-xs sm:text-sm font-black truncate">{item.title}</h3>
                          {ongoing && (
                            <span className="shrink-0 rounded-full bg-emerald-500/10 text-emerald-500 px-1.5 sm:px-2 py-0.5 text-[8px] sm:text-[9px] font-black">
                              LIVE
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] sm:text-[11px] font-semibold text-slate-400 truncate">
                          <span className="tabular-nums">
                            {item.time}
                            {item.endTime ? ` – ${item.endTime}` : ""}
                          </span>
                          {item.room ? ` · ${item.room}` : ""}
                        </p>
                        {ongoing && start !== null && end !== null && end > start && (
                          <div
                            className={`mt-2 h-1.5 overflow-hidden rounded-full ${
                              darkMode ? "bg-slate-800" : "bg-slate-200"
                            }`}
                          >
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all"
                              style={{
                                width: `${Math.max(
                                  2,
                                  Math.min(
                                    100,
                                    ((currentScheduleMinutes - start) / (end - start)) * 100
                                  )
                                )}%`,
                              }}
                            />
                          </div>
                        )}
                        {item.teacher && (
                          <p className="mt-1.5 truncate text-[10px] sm:text-[11px] font-semibold text-blue-500">
                            {item.teacher}
                          </p>
                        )}
                        {(item.className || item.grade || item.section) && (
                          <p className="text-[9px] sm:text-[10px] text-slate-500 mt-1 truncate">
                            {[
                              item.className,
                              item.grade,
                              item.section ? `Section ${item.section}` : "",
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </motion.section>

        {/* LIVE ACTIVITY */}
        <motion.section
          variants={itemVariants}
          className={`${cardClass} p-4 sm:p-6 owner-glow-card min-w-0`}
        >
          <div className="owner-light-orb absolute -top-24 right-8 w-72 h-72 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="relative w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center">
                  <Activity size={18} />
                  <span className="live-activity-dot absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-green-500 ring-2 ring-white" />
                </div>

                <div>
                  <h2 className="text-sm sm:text-base font-black tracking-tight">
                    {tr("liveActivity")}
                  </h2>
                  <p className="text-xs text-slate-400">{tr("latestSystemActivity")}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {normalizedActivities.length > 0 && (
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
                    darkMode
                      ? "bg-slate-900/80 border-slate-700/80 text-slate-300"
                      : "bg-slate-100 border-slate-200 text-slate-600"
                  }`}
                >
                  {normalizedActivities.length}
                </span>
              )}

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-65 animate-ping" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                <span className="text-[10px] font-black text-green-500 uppercase tracking-wider">
                  {tr("live")}
                </span>
              </div>

              <a
                href="/audit-logs"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/30 shadow-sm transition-colors"
              >
                <span>View More</span>
                <ArrowUpRight size={14} />
              </a>

              {loadingActivity && <Loader2 size={16} className="animate-spin text-blue-500" />}
            </div>
          </div>

          {loadingActivity ? (
            <div className="relative z-10 space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-2xl border animate-pulse ${
                    darkMode ? "bg-slate-900/50 border-slate-800" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-500/10" />
                    <div className="flex-1">
                      <div className="h-3 w-3/4 rounded bg-slate-500/10" />
                      <div className="h-2 w-1/3 rounded bg-slate-500/10 mt-2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : normalizedActivities.length === 0 ? (
            <div
              className={`relative z-10 py-12 px-4 text-center rounded-2xl border ${
                darkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <motion.div
                className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <Activity size={24} />
              </motion.div>

              <p className="text-sm font-black text-slate-400">{tr("noRecentActivity")}</p>
              <p className="text-[11px] text-slate-500 mt-1">{tr("latestSystemActivity")}</p>

              <a
                href="/audit-logs"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/25 transition-colors"
              >
                <span>Open Audit Logs</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          ) : (
            <div className="relative z-10">
              <div
                className={`absolute left-[20px] top-6 bottom-6 w-px ${
                  darkMode
                    ? "bg-gradient-to-b from-blue-500/40 via-slate-800 to-transparent"
                    : "bg-gradient-to-b from-blue-500/30 via-slate-200 to-transparent"
                }`}
              />

              <div className="space-y-3">
                {normalizedActivities.map((activity, index) => {
                  const type = activity.type ?? "general";
                  const Icon = getActivityIcon(type);
                  const style = getActivityStyle(type, activity.status);

                  return (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.35 }}
                      whileHover={{ x: 3, y: -2 }}
                      className={`relative z-10 p-3.5 sm:p-4 rounded-2xl border backdrop-blur-sm transition-all ${style.wrapper} owner-glow-card`}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <motion.div
                          className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-blue-500/20 flex items-center justify-center shrink-0 ${style.icon}`}
                          whileHover={{ scale: 1.08, rotate: 4 }}
                        >
                          <Icon size={17} />

                          {index === 0 && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-white animate-pulse" />
                          )}
                        </motion.div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5">
                            <p className="text-xs font-black leading-5">{activity.text}</p>

                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg whitespace-nowrap self-start ${
                                darkMode
                                  ? "bg-slate-900/70 text-slate-400 border border-slate-800"
                                  : "bg-white/80 text-slate-500 border border-slate-200"
                              }`}
                            >
                              {activity.formattedTime}
                            </span>
                          </div>

                          {activity.description && (
                            <p className="text-[11px] text-slate-400 mt-1 leading-5">
                              {activity.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 mt-2.5">
                            {activity.branch && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/15 text-[9px] font-bold text-blue-500">
                                <Building2 size={10} />
                                {activity.branch}
                              </span>
                            )}

                            {activity.user && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-500/10 border border-slate-500/15 text-[9px] font-bold text-slate-400">
                                <Users size={10} />
                                {activity.user}
                              </span>
                            )}

                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-500/10 border border-slate-500/15 text-[9px] font-bold text-slate-400">
                              {type === "student"
                                ? tr("studentAdded")
                                : type === "payment"
                                  ? tr("paymentReceived")
                                  : type === "attendance"
                                    ? tr("attendanceRecorded")
                                    : type === "exam"
                                      ? tr("examActivity")
                                      : type === "teacher"
                                        ? tr("teacherActivity")
                                        : type === "class"
                                          ? tr("classActivity")
                                          : type === "security"
                                            ? tr("securityActivity")
                                            : tr("systemActivity")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.section>
      </motion.div>
    </>
  );
}