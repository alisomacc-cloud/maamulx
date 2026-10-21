import React, { useMemo } from "react";
import {
  Activity,
  AlertCircle,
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
  RefreshCw,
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
  time: string;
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
    automatedObservations:
      "Automated observations from your school data",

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
    collectedVsOutstanding:
      "Collected vs outstanding fees",

    academicPerformance: "Academic Performance",
    academicPerformanceSubtitle:
      "Student performance across the academic year",

    noAcademicPerformance:
      "No academic performance data available",

    financialOverview: "Financial Overview",
    currentFeeCollection:
      "Current fee collection position",

    totalTracked: "Total Tracked",
    collected: "Collected",
    pending: "Pending",

    branchPerformance: "Branch Performance",
    liveBranchPerformance:
      "Live performance across school branches",

    noBranchPerformance:
      "No branch performance data available",

    studentsLabel: "students",
    teachersLabel: "teachers",
    attendanceLabel: "Attendance",
    revenue: "Revenue",

    todaysTimetable: "Today's Timetable",
    currentScheduledClasses:
      "Current scheduled classes",

    noClassesToday:
      "No classes scheduled for today",

    liveActivity: "Live Activity",
    latestSystemActivity:
      "Latest system activity",

    noRecentActivity:
      "No recent activity",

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

    generatedBy:
      "Generated by MaamulX School Management",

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
    overallSchoolPerformance:
      "Waxqabadka Guud ee Dugsiga",
    liveOverview:
      "Guudmarka tooska ah ee nidaamka dugsigaaga",
    systemHealthy: "Nidaamku Wuu Caafimaad Qabaa",

    students: "Arday",
    activeStudents: "Ardayda firfircoon",

    teachers: "Macallimiin",
    teachingStaff: "Shaqaalaha waxbarashada",

    attendance: "Xaadiris",
    todaysAttendance: "Xaadirista maanta",

    branches: "Laamo",
    activeSchoolBranches:
      "Laamaha dugsiga ee firfircoon",

    keyPerformanceIndicators:
      "Tilmaamayaasha Waxqabadka Muhiimka ah",
    currentOperationalMetrics:
      "Cabirrada hawlgalka ee hadda",

    totalStaff: "Wadarta Shaqaalaha",
    paymentsReceived: "Lacagaha la helay",

    collectedFees: "Kharashaadka la Ururiyey",
    pendingFees: "Kharashaadka Sugaya",
    pendingPayments: "lacag-bixin oo sugaya",
    noPendingPayments:
      "Lacag-bixin sugaya ma jiro",

    academicYear: "Sannadka Waxbarashada",
    currentlySelectedYear:
      "Sannadka hadda la doortay",

    aiInsights: "Aragtiyada AI",
    automatedObservations:
      "Falanqayn otomaatig ah oo laga sameeyey xogta dugsiga",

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

    attendanceHealth:
      "Xaaladda xaadirista hadda",

    paymentStatus:
      "Xaaladda Lacag-bixinta",

    collectedVsOutstanding:
      "Lacagta la ururiyey iyo tan harsan",

    academicPerformance:
      "Waxqabadka Waxbarashada",

    academicPerformanceSubtitle:
      "Waxqabadka ardayda inta lagu jiro sannadka waxbarashada",

    noAcademicPerformance:
      "Xog waxqabad waxbarasho lama hayo",

    financialOverview:
      "Guudmarka Maaliyadda",

    currentFeeCollection:
      "Xaaladda ururinta kharashaadka hadda",

    totalTracked: "Wadarta La Raacay",
    collected: "La Ururiyey",
    pending: "Sugaya",

    branchPerformance:
      "Waxqabadka Laamaha",

    liveBranchPerformance:
      "Waxqabadka tooska ah ee dhammaan laamaha dugsiga",

    noBranchPerformance:
      "Xog waxqabad laamo lama hayo",

    studentsLabel: "arday",
    teachersLabel: "macallimiin",
    attendanceLabel: "Xaadiris",
    revenue: "Dakhli",

    todaysTimetable:
      "Jadwalka Maanta",

    currentScheduledClasses:
      "Fasallada hadda loo qorsheeyey",

    noClassesToday:
      "Fasallo maanta loo qorsheeyey ma jiraan",

    liveActivity:
      "Hawlaha Tooska ah",

    latestSystemActivity:
      "Hawlaha ugu dambeeyey ee nidaamka",

    noRecentActivity:
      "Hawl cusub ma jiro",

    allBranches: "Dhammaan Laamaha",
    selectedBranch: "Laanta la doortay",

    generateReport:
      "Samee Warbixin",

    managerReport:
      "Warbixinta Maamulaha",

    schoolReport:
      "Warbixinta Dugsiga",

    managerBranch:
      "Laanta Maamulaha",

    reportBranch:
      "Laanta Warbixinta",

    reportGenerated:
      "Warbixinta Waa La Sameeyey",

    reportOverview:
      "Guudmarka Warbixinta",

    reportDate:
      "Taariikhda Warbixinta",

    reportAcademicYear:
      "Sannadka Waxbarashada",

    reportStudents:
      "Arday",

    reportTeachers:
      "Macallimiin",

    reportAttendance:
      "Xaadiris",

    reportRevenue:
      "Dakhli",

    reportPendingFees:
      "Kharashaadka Sugaya",

    reportBranches:
      "Laamaha",

    printSavePdf:
      "Daabac / PDF u kaydi",

    generatedBy:
      "Waxaa sameeyey MaamulX School Management",

    branchManager:
      "Maamulaha Laanta",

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
    overallSchoolPerformance:
      "አጠቃላይ የትምህርት ቤት አፈጻጸም",

    liveOverview:
      "የትምህርት ቤትዎ ሥርዓት የቀጥታ እይታ",

    systemHealthy:
      "ሥርዓቱ ጤናማ ነው",

    students: "ተማሪዎች",
    activeStudents: "ንቁ ተማሪዎች",

    teachers: "መምህራን",
    teachingStaff: "የማስተማር ሠራተኞች",

    attendance: "ተገኝቶት",
    todaysAttendance: "የዛሬ ተገኝቶት",

    branches: "ቅርንጫፎች",
    activeSchoolBranches:
      "ንቁ የትምህርት ቤት ቅርንጫፎች",

    keyPerformanceIndicators:
      "ዋና የአፈጻጸም መለኪያዎች",

    currentOperationalMetrics:
      "የአሁኑ የሥራ መለኪያዎች",

    totalStaff: "ጠቅላላ ሠራተኞች",
    paymentsReceived: "የተቀበሉ ክፍያዎች",

    collectedFees: "የተሰበሰቡ ክፍያዎች",
    pendingFees: "በመጠባበቅ ላይ ያሉ ክፍያዎች",

    pendingPayments:
      "በመጠባበቅ ላይ ያሉ ክፍያዎች",

    noPendingPayments:
      "የሚጠባበቅ ክፍያ የለም",

    academicYear: "የትምህርት ዓመት",

    currentlySelectedYear:
      "አሁን የተመረጠው ዓመት",

    aiInsights: "የAI ግንዛቤዎች",

    automatedObservations:
      "ከትምህርት ቤትዎ መረጃ የተወሰዱ ራስ-ሰር ትንታኔዎች",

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

    attendanceHealth:
      "የአሁኑ የተገኝቶት ሁኔታ",

    paymentStatus: "የክፍያ ሁኔታ",

    collectedVsOutstanding:
      "የተሰበሰበ እና ያልተከፈለ ክፍያ",

    academicPerformance:
      "የትምህርት አፈጻጸም",

    academicPerformanceSubtitle:
      "በትምህርት ዓመቱ ውስጥ የተማሪዎች አፈጻጸም",

    noAcademicPerformance:
      "የትምህርት አፈጻጸም መረጃ የለም",

    financialOverview:
      "የፋይናንስ አጠቃላይ እይታ",

    currentFeeCollection:
      "የአሁኑ የክፍያ ስብስብ ሁኔታ",

    totalTracked:
      "ጠቅላላ የተከታተለ",

    collected: "የተሰበሰበ",
    pending: "በመጠባበቅ ላይ",

    branchPerformance:
      "የቅርንጫፍ አፈጻጸም",

    liveBranchPerformance:
      "በሁሉም የትምህርት ቤት ቅርንጫፎች የቀጥታ አፈጻጸም",

    noBranchPerformance:
      "የቅርንጫፍ አፈጻጸም መረጃ የለም",

    studentsLabel: "ተማሪዎች",
    teachersLabel: "መምህራን",
    attendanceLabel: "ተገኝቶት",
    revenue: "ገቢ",

    todaysTimetable:
      "የዛሬ መርሐግብር",

    currentScheduledClasses:
      "አሁን የተመደቡ ክፍሎች",

    noClassesToday:
      "ለዛሬ የተመደቡ ክፍሎች የሉም",

    liveActivity:
      "የቀጥታ እንቅስቃሴ",

    latestSystemActivity:
      "የቅርብ ጊዜ የሥርዓት እንቅስቃሴ",

    noRecentActivity:
      "የቅርብ ጊዜ እንቅስቃሴ የለም",

    allBranches: "ሁሉም ቅርንጫፎች",
    selectedBranch: "የተመረጠ ቅርንጫፍ",

    generateReport: "ሪፖርት ፍጠር",
    managerReport: "የአስተዳዳሪ ሪፖርት",
    schoolReport: "የትምህርት ቤት ሪፖርት",

    managerBranch: "የአስተዳዳሪው ቅርንጫፍ",
    reportBranch: "የሪፖርት ቅርንጫፍ",

    reportGenerated:
      "ሪፖርቱ ተፈጥሯል",

    reportOverview:
      "የሪፖርት አጠቃላይ እይታ",

    reportDate: "የሪፖርት ቀን",
    reportAcademicYear: "የትምህርት ዓመት",
    reportStudents: "ተማሪዎች",
    reportTeachers: "መምህራን",
    reportAttendance: "ተገኝቶት",
    reportRevenue: "ገቢ",

    reportPendingFees:
      "በመጠባበቅ ላይ ያሉ ክፍያዎች",

    reportBranches: "ቅርንጫፎች",

    printSavePdf:
      "አትም / PDF አስቀምጥ",

    generatedBy:
      "በMaamulX School Management የተፈጠረ",

    branchManager:
      "የቅርንጫፍ አስተዳዳሪ",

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
  hidden: {
    opacity: 0,
  },

  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.985,
  },

  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const cardHover = {
  y: -5,
  scale: 1.008,
  transition: {
    duration: 0.3,
    ease: "easeOut",
  },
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
}: OwnerDashboardProps) {
  const { language } = useApp();

  const currentLanguage =
    String(language ?? "en").toLowerCase();

  const locale =
    currentLanguage.startsWith("so")
      ? "so"
      : currentLanguage.startsWith("am")
        ? "am"
        : "en";

  const tr = (
    key: keyof typeof ownerDashboardTranslations.en
  ) => {
    return (
      ownerDashboardTranslations[
        locale as keyof typeof ownerDashboardTranslations
      ][key] ??
      ownerDashboardTranslations.en[key]
    );
  };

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
    rounded-3xl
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

  const students = Number(
    dbStats?.studentsCount ?? 0
  );

  const teachers = Number(
    dbStats?.teachersCount ?? 0
  );

  const activeClasses = Number(
    dbStats?.activeClassesCount ?? 0
  );

  const attendanceRate = Math.min(
    100,
    Math.max(
      0,
      Number(dbStats?.attendanceRate ?? 0)
    )
  );

  const collected = Number(
    dbStats?.totalRevenue ?? 0
  );

  const pending = Number(
    dbStats?.pendingFees ?? 0
  );

  const pendingCount = Number(
    dbStats?.pendingFeesCount ?? 0
  );

  const totalFees =
    collected + pending;

  const branches =
    branchesList?.length ?? 0;

  const branchEntries =
    Object.entries(branchStatsMap ?? {});

  /* ==========================================================
     BRANCH LABEL
  ========================================================== */

  const selectedBranchName =
    selectedBranchId === "all"
      ? tr("allBranches")
      : branchesList.find(
          (branch) =>
            String(branch.id) ===
            String(selectedBranchId)
        )?.branch_name ??
        tr("selectedBranch");

  /* ==========================================================
     MANAGER BRANCH
  ========================================================== */

  const managerBranchId =
    currentUser?.branchId ??
    currentUser?.school_branch_id ??
    currentUser?.schoolBranchId ??
    null;

  const managerBranchName =
    branchesList.find(
      (branch) =>
        String(branch.id) ===
        String(managerBranchId)
    )?.branch_name ??
    currentUser?.branchName ??
    currentUser?.branch_name ??
    selectedBranchName;

  const isManager =
    String(
      currentUser?.role?.name ??
      currentUser?.role ??
      ""
    ).toLowerCase() === "manager";

  /* ==========================================================
     REPORT BRANCH
  ========================================================== */

  const reportBranchId =
    isManager
      ? managerBranchId
      : selectedBranchId;

  const reportBranchName =
    isManager
      ? managerBranchName
      : selectedBranchName;

  /* ==========================================================
     REPORT DATA
  ========================================================== */

  const reportStats = useMemo(() => {
    if (isManager) {
      const managerStats =
        managerBranchId
          ? branchStatsMap?.[
              String(managerBranchId)
            ]
          : null;

      return {
        students: Number(
          managerStats?.studentsCount ??
          students
        ),

        teachers: Number(
          managerStats?.teachersCount ??
          teachers
        ),

        attendance: Math.min(
          100,
          Math.max(
            0,
            Number(
              managerStats?.attendanceRate ??
              attendanceRate
            )
          )
        ),

        revenue: Number(
          managerStats?.totalRevenue ??
          collected
        ),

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

  const getActivityType = (
    activity: ActivityItem
  ): ActivityType => {
    if (activity.type) {
      return activity.type;
    }

    const text =
      String(activity.text ?? "").toLowerCase();

    if (
      text.includes("student") ||
      text.includes("arday") ||
      text.includes("ተማሪ")
    ) {
      return "student";
    }

    if (
      text.includes("payment") ||
      text.includes("fee") ||
      text.includes("lacag") ||
      text.includes("kharash") ||
      text.includes("ክፍያ")
    ) {
      return "payment";
    }

    if (
      text.includes("attendance") ||
      text.includes("xaadir") ||
      text.includes("ላይ")
    ) {
      return "attendance";
    }

    if (
      text.includes("exam") ||
      text.includes("imtixaan") ||
      text.includes("ፈተና")
    ) {
      return "exam";
    }

    if (
      text.includes("teacher") ||
      text.includes("macallin") ||
      text.includes("መምህር")
    ) {
      return "teacher";
    }

    if (
      text.includes("class") ||
      text.includes("fasal") ||
      text.includes("ክፍል")
    ) {
      return "class";
    }

    if (
      text.includes("security") ||
      text.includes("login") ||
      text.includes("password") ||
      text.includes("amn")
    ) {
      return "security";
    }

    return "general";
  };

  const getActivityIcon = (
    type: ActivityType
  ) => {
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

  const getActivityStyle = (
    type: ActivityType,
    status?: ActivityStatus
  ) => {
    if (status === "error") {
      return {
        wrapper:
          "bg-red-500/10 border-red-500/15",
        icon:
          "bg-red-500/10 text-red-500",
        dot: "bg-red-500",
      };
    }

    if (status === "warning") {
      return {
        wrapper:
          "bg-orange-500/10 border-orange-500/15",
        icon:
          "bg-orange-500/10 text-orange-500",
        dot: "bg-orange-500",
      };
    }

    switch (type) {
      case "student":
        return {
          wrapper:
            "bg-blue-500/5 border-blue-500/10",
          icon:
            "bg-blue-500/10 text-blue-500",
          dot: "bg-blue-500",
        };

      case "payment":
        return {
          wrapper:
            "bg-green-500/5 border-green-500/10",
          icon:
            "bg-green-500/10 text-green-500",
          dot: "bg-green-500",
        };

      case "attendance":
        return {
          wrapper:
            "bg-cyan-500/5 border-cyan-500/10",
          icon:
            "bg-cyan-500/10 text-cyan-500",
          dot: "bg-cyan-500",
        };

      case "exam":
        return {
          wrapper:
            "bg-purple-500/5 border-purple-500/10",
          icon:
            "bg-purple-500/10 text-purple-500",
          dot: "bg-purple-500",
        };

      case "teacher":
        return {
          wrapper:
            "bg-indigo-500/5 border-indigo-500/10",
          icon:
            "bg-indigo-500/10 text-indigo-500",
          dot: "bg-indigo-500",
        };

      case "security":
        return {
          wrapper:
            "bg-orange-500/5 border-orange-500/10",
          icon:
            "bg-orange-500/10 text-orange-500",
          dot: "bg-orange-500",
        };

      default:
        return {
          wrapper:
            "bg-slate-500/5 border-slate-500/10",
          icon:
            "bg-slate-500/10 text-slate-400",
          dot: "bg-slate-400",
        };
    }
  };

  /* ==========================================================
     TIME FORMATTER
  ========================================================== */

  const formatActivityTime = (
    activity: ActivityItem
  ) => {
    if (!activity.createdAt) {
      return activity.time || tr("justNow");
    }

    const date =
      new Date(activity.createdAt);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return activity.time || tr("justNow");
    }

    const diff =
      Date.now() -
      date.getTime();

    const minutes = Math.floor(
      diff / 60000
    );

    const hours = Math.floor(
      diff / 3600000
    );

    const days = Math.floor(
      diff / 86400000
    );

    if (minutes < 1) {
      return tr("justNow");
    }

    if (minutes < 60) {
      return `${minutes} ${tr(
        "minutesAgo"
      )}`;
    }

    if (hours < 24) {
      return `${hours} ${tr(
        "hoursAgo"
      )}`;
    }

    if (days < 7) {
      return `${days} ${tr(
        "daysAgo"
      )}`;
    }

    return date.toLocaleString(
      locale === "am"
        ? "am-ET"
        : locale === "so"
          ? "so-SO"
          : "en-US",
      {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  /* ==========================================================
     NORMALIZED ACTIVITIES
  ========================================================== */

  const normalizedActivities =
    useMemo(() => {
      return (liveActivities ?? [])
        .map((activity, index) => ({
          ...activity,

          id:
            activity.id ??
            `${activity.createdAt ?? activity.time}-${index}`,

          type:
            getActivityType(activity),

          status:
            activity.status ?? "info",

          formattedTime:
            formatActivityTime(activity),
        }))
        .sort((a, b) => {
          if (
            a.createdAt &&
            b.createdAt
          ) {
            return (
              new Date(
                b.createdAt
              ).getTime() -
              new Date(
                a.createdAt
              ).getTime()
            );
          }

          return 0;
        });
    }, [
      liveActivities,
      locale,
    ]);

  /* ==========================================================
     GENERATE REPORT
  ========================================================== */

  const handleGenerateReport = () => {
    const reportWindow =
      window.open(
        "",
        "_blank",
        "width=1100,height=900"
      );

    if (!reportWindow) {
      return;
    }

    const now =
      new Date().toLocaleString();

    const logoUrl =
      `${window.location.origin}/maamulx-logo.png`;

    const reportHtml = `
      <!DOCTYPE html>

      <html lang="${locale}">

      <head>

        <meta charset="UTF-8" />

        <title>
          MaamulX - ${tr("managerReport")}
        </title>

        <style>

          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 40px;
            background: #f8fafc;
            color: #0f172a;
            font-family:
              Inter,
              Arial,
              Helvetica,
              sans-serif;
          }

          .page {
            max-width: 1000px;
            margin: 0 auto;
          }

          .header {
            background: #000000;
            color: white;
            border: 3px solid #000000;
            border-radius: 26px;
            padding: 28px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 24px;
            margin-bottom: 28px;
          }

          .brand {
            display: flex;
            align-items: center;
            gap: 18px;
          }

          .brand-logo {
            width: 58px;
            height: 58px;
            border-radius: 16px;
            object-fit: contain;
            background: white;
            padding: 6px;
          }

          .brand-fallback {
            width: 58px;
            height: 58px;
            border-radius: 16px;
            background: #111111;
            border: 1px solid #333333;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: 18px;
          }

          .brand-name {
            font-size: 24px;
            font-weight: 900;
          }

          .brand-subtitle {
            margin-top: 5px;
            color: #94a3b8;
            font-size: 12px;
          }

          .report-title {
            text-align: right;
          }

          .report-title h1 {
            margin: 0;
            font-size: 22px;
            font-weight: 900;
          }

          .report-title p {
            margin: 6px 0 0;
            color: #94a3b8;
            font-size: 12px;
          }

          .branch-box {
            border: 2px solid #000;
            border-radius: 22px;
            background: white;
            padding: 22px;
            margin-bottom: 24px;
          }

          .branch-label {
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #64748b;
            font-size: 10px;
            font-weight: 900;
          }

          .branch-name {
            margin-top: 7px;
            font-size: 25px;
            font-weight: 900;
          }

          .manager-label {
            margin-top: 7px;
            color: #2563eb;
            font-weight: 800;
            font-size: 12px;
          }

          .grid {
            display: grid;
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
            gap: 16px;
          }

          .stat {
            background: white;
            border: 1.5px solid #cbd5e1;
            border-radius: 20px;
            padding: 22px;
          }

          .stat-label {
            color: #64748b;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: .8px;
          }

          .stat-value {
            margin-top: 8px;
            font-size: 25px;
            font-weight: 900;
          }

          .blue {
            color: #2563eb;
          }

          .green {
            color: #16a34a;
          }

          .orange {
            color: #ea580c;
          }

          .purple {
            color: #9333ea;
          }

          .section {
            margin-top: 26px;
            background: white;
            border: 1.5px solid #cbd5e1;
            border-radius: 22px;
            padding: 22px;
          }

          .section-title {
            font-size: 16px;
            font-weight: 900;
            margin-bottom: 16px;
          }

          .footer {
            margin-top: 30px;
            padding-top: 18px;
            border-top: 2px solid #000;
            display: flex;
            justify-content: space-between;
            gap: 20px;
            color: #64748b;
            font-size: 10px;
          }

          .print-button {
            margin-top: 26px;
            width: 100%;
            border: none;
            background: #000;
            color: white;
            padding: 14px 20px;
            border-radius: 14px;
            font-size: 13px;
            font-weight: 900;
            cursor: pointer;
          }

          @media print {
            body {
              background: white;
              padding: 0;
            }

            .page {
              max-width: none;
            }

            .print-button {
              display: none;
            }

            .header {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          }

        </style>

      </head>

      <body>

        <div class="page">

          <div class="header">

            <div class="brand">

              <img
                class="brand-logo"
                src="${logoUrl}"
                onerror="
                  this.style.display='none';
                  this.nextElementSibling.style.display='flex';
                "
              />

              <div
                class="brand-fallback"
                style="display:none;"
              >
                M
              </div>

              <div>

                <div class="brand-name">
                  MaamulX
                </div>

                <div class="brand-subtitle">
                  School Management System
                </div>

              </div>

            </div>

            <div class="report-title">

              <h1>
                ${tr(
                  isManager
                    ? "managerReport"
                    : "schoolReport"
                )}
              </h1>

              <p>
                ${tr("reportGenerated")}
              </p>

            </div>

          </div>

          <div class="branch-box">

            <div class="branch-label">
              ${tr("reportBranch")}
            </div>

            <div class="branch-name">
              ${reportBranchName}
            </div>

            ${
              isManager
                ? `
                  <div class="manager-label">
                    ${tr("branchManager")}
                  </div>
                `
                : ""
            }

          </div>

          <div class="grid">

            <div class="stat">
              <div class="stat-label">
                ${tr("reportStudents")}
              </div>

              <div class="stat-value blue">
                ${reportStats.students.toLocaleString()}
              </div>
            </div>

            <div class="stat">
              <div class="stat-label">
                ${tr("reportTeachers")}
              </div>

              <div class="stat-value purple">
                ${reportStats.teachers.toLocaleString()}
              </div>
            </div>

            <div class="stat">
              <div class="stat-label">
                ${tr("reportAttendance")}
              </div>

              <div class="stat-value green">
                ${reportStats.attendance}%
              </div>
            </div>

            <div class="stat">
              <div class="stat-label">
                ${tr("reportRevenue")}
              </div>

              <div class="stat-value green">
                ETB ${reportStats.revenue.toLocaleString()}
              </div>
            </div>

            <div class="stat">
              <div class="stat-label">
                ${tr("reportPendingFees")}
              </div>

              <div class="stat-value orange">
                ETB ${reportStats.pending.toLocaleString()}
              </div>
            </div>

            <div class="stat">
              <div class="stat-label">
                ${tr("reportBranches")}
              </div>

              <div class="stat-value blue">
                ${reportStats.branches.toLocaleString()}
              </div>
            </div>

          </div>

          <div class="section">

            <div class="section-title">
              ${tr("reportOverview")}
            </div>

            <div>
              <strong>
                ${tr("reportAcademicYear")}:
              </strong>

              ${selectedYear}
            </div>

            <div style="margin-top:10px;">
              <strong>
                ${tr("reportDate")}:
              </strong>

              ${now}
            </div>

          </div>

          <div class="footer">

            <div>
              ${tr("generatedBy")}
            </div>

            <div>
              ${reportBranchName}
            </div>

          </div>

          <button
            class="print-button"
            onclick="window.print()"
          >
            ${tr("printSavePdf")}
          </button>

        </div>

      </body>

      </html>
    `;

    reportWindow.document.open();

    reportWindow.document.write(
      reportHtml
    );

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
          0%, 100% {
            box-shadow:
              0 0 0 rgba(59,130,246,0),
              0 0 0 rgba(14,165,233,0);
          }

          50% {
            box-shadow:
              0 0 26px rgba(59,130,246,0.10),
              0 0 55px rgba(14,165,233,0.06);
          }
        }

        @keyframes ownerDashboardBorderGlow {
          0%, 100% {
            border-color:
              rgba(59,130,246,0.18);
          }

          50% {
            border-color:
              rgba(59,130,246,0.42);
          }
        }

        @keyframes ownerDashboardPulse {
          0%, 100% {
            opacity: 0.45;
            transform: scale(1);
          }

          50% {
            opacity: 0.9;
            transform: scale(1.08);
          }
        }

        @keyframes liveActivityPulse {
          0%, 100% {
            opacity: .45;
            transform: scale(1);
          }

          50% {
            opacity: 1;
            transform: scale(1.35);
          }
        }

        .owner-glow-card {
          animation:
            ownerDashboardGlow 4s
            ease-in-out infinite,
            ownerDashboardBorderGlow 4s
            ease-in-out infinite;

          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
        }

        .owner-glow-card:hover {
          box-shadow:
            0 18px 45px
              rgba(37,99,235,.13),
            0 0 35px
              rgba(14,165,233,.08);
        }

        .owner-report-glow {
          animation:
            ownerDashboardGlow 3s
            ease-in-out infinite;
        }

        .owner-light-orb {
          animation:
            ownerDashboardPulse 4s
            ease-in-out infinite;
        }

        .live-activity-dot {
          animation:
            liveActivityPulse 1.8s
            ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .owner-glow-card,
          .owner-report-glow,
          .owner-light-orb,
          .live-activity-dot {
            animation: none !important;
            transition: none !important;
          }
        }

      `}</style>

      <motion.div
        className="space-y-6"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >

        {/* ====================================================
            HEADER
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          className={`
            p-0
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/95 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50 border-blue-200"
            }
          `}
          whileHover={cardHover}
        >

          <div
            className="
              owner-light-orb
              absolute
              -top-32
              right-10
              w-80
              h-80
              rounded-full
              bg-blue-500/10
              blur-3xl
              pointer-events-none
            "
          />

          <div
            className="
              absolute
              -bottom-40
              left-20
              w-96
              h-96
              rounded-full
              bg-cyan-500/5
              blur-3xl
              pointer-events-none
            "
          />

          <div
            className="
              relative
              z-10
              p-5
              md:p-6
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >

            <div className="flex items-center gap-4">

              <motion.div
                className="
                  relative
                  w-14
                  h-14
                  rounded-2xl
                  bg-slate-950/80
                  border border-blue-500/30
                  flex
                  items-center
                  justify-center
                  overflow-hidden
                  shadow-2xl
                  shadow-blue-500/40
                  shrink-0
                "
                animate={{
                  y: [0, -3, 0],
                  rotate: [0, 1, 0, -1, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >

                <div className="absolute inset-0 bg-black/30" />

                <div className="relative z-10 font-black text-2xl tracking-tighter flex items-center">
                  <span className="text-white">
                    M
                  </span>

                  <span className="text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]">
                    X
                  </span>
                </div>

              </motion.div>

              <div>

                <div
                  className={`text-xl font-black tracking-tight ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }`}
                >
                  MaamulX
                </div>

                <div className="text-slate-400 text-[11px] mt-1">
                  School Management System
                </div>

              </div>

            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">

              <div className="text-right hidden sm:block">

                <div className="text-[10px] uppercase tracking-widest font-black text-slate-500">
                  {tr("reportBranch")}
                </div>

                <div
                  className={`text-sm font-black mt-1 ${
                    darkMode
                      ? "text-white"
                      : "text-slate-900"
                  }`}
                >
                  {reportBranchName}
                </div>

              </div>

              <motion.button
                type="button"
                onClick={handleGenerateReport}
                className="
                  owner-report-glow
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  px-5
                  py-3
                  rounded-2xl
                  bg-white
                  text-black
                  font-black
                  text-xs
                  border
                  border-white
                  shadow-xl
                "
                whileHover={{
                  scale: 1.04,
                  y: -2,
                }}
                whileTap={{
                  scale: 0.96,
                }}
              >
                <FileText size={16} />

                {tr("generateReport")}

                <Printer size={14} />
              </motion.button>

            </div>

          </div>

        </motion.section>

        {/* ====================================================
            SCHOOL HEALTH
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`
            owner-glow-card
            p-6
            rounded-3xl
            border
            shadow-xl
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-br from-[#0B1120] to-[#040812] border-blue-500/30"
                : "bg-gradient-to-br from-white to-slate-50 border-slate-200"
            }
          `}
        >

          <div className="owner-light-orb absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

              <div>

                <div className="flex items-center gap-2 mb-1">

                  <motion.div
                    className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center"
                    whileHover={{
                      scale: 1.12,
                      rotate: 5,
                    }}
                  >
                    <Activity size={16} />
                  </motion.div>

                  <span className="text-xs font-black uppercase tracking-wider text-blue-500">
                    {tr("schoolHealth")}
                  </span>

                </div>

                <h2 className="text-lg font-black">
                  {tr("overallSchoolPerformance")}
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  {tr("liveOverview")}
                </p>

              </div>

              <motion.div
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20"
                animate={{
                  scale: [1, 1.02, 1],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                }}
              >

                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

                <span className="text-xs font-bold text-green-500">
                  {tr("systemHealthy")}
                </span>

              </motion.div>

            </div>

            <motion.div
              variants={containerVariants}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >

              <motion.div
                variants={itemVariants}
                whileHover={cardHover}
              >
                <StatCard
                  title={tr("students")}
                  value={students.toLocaleString()}
                  subtitle={tr("activeStudents")}
                  icon={GraduationCap}
                  darkMode={darkMode}
                  loading={loadingMetrics}
                />
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={cardHover}
              >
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

              <motion.div
                variants={itemVariants}
                whileHover={cardHover}
              >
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

              <motion.div
                variants={itemVariants}
                whileHover={cardHover}
              >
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

        {/* ====================================================
            KPI
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`
            owner-glow-card
            p-6
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50/40 border-blue-200"
            }
          `}
        >

          <div className="flex items-center gap-2 mb-4">

            <BarChart3
              size={17}
              className="text-blue-500"
            />

            <div>

              <h2 className="text-base font-black">
                {tr("keyPerformanceIndicators")}
              </h2>

              <p className="text-xs text-slate-400">
                {tr("currentOperationalMetrics")}
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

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
                  ? `${pendingCount.toLocaleString()} ${tr(
                      "pendingPayments"
                    )}`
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

        {/* ====================================================
            AI INSIGHTS
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`
            owner-glow-card
            p-6
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50/40 border-blue-200"
            }
          `}
        >

          <div className="flex items-center gap-2 mb-4">

            <Sparkles
              size={17}
              className="text-blue-500"
            />

            <div>

              <h2 className="text-base font-black">
                {tr("aiInsights")}
              </h2>

              <p className="text-xs text-slate-400">
                {tr("automatedObservations")}
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {[
              {
                title: tr("attendance"),
                icon: CheckCircle2,
                iconClass:
                  "bg-blue-500/10 text-blue-500",
                text:
                  aiAttendanceDesc ||
                  tr("attendanceInsightFallback"),
              },
              {
                title: tr("fees"),
                icon: WalletCards,
                iconClass:
                  "bg-green-500/10 text-green-500",
                text:
                  aiFeeDesc ||
                  tr("feeInsightFallback"),
              },
              {
                title: tr("academic"),
                icon: Award,
                iconClass:
                  "bg-purple-500/10 text-purple-500",
                text:
                  aiAcademicDesc ||
                  tr("academicInsightFallback"),
              },
              {
                title: tr("staff"),
                icon: Users,
                iconClass:
                  "bg-orange-500/10 text-orange-500",
                text:
                  aiStaffDesc ||
                  tr("staffInsightFallback"),
              },
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={index}
                  whileHover={cardHover}
                  className={`${secondaryCardClass} p-5 owner-glow-card`}
                >

                  <div className="flex items-center gap-2 mb-3">

                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.iconClass}`}
                    >
                      <Icon size={15} />
                    </div>

                    <span className="text-xs font-black">
                      {item.title}
                    </span>

                  </div>

                  <p className="text-xs leading-5 text-slate-400">
                    {item.text}
                  </p>

                </motion.div>
              );
            })}

          </div>

        </motion.section>

        {/* ====================================================
            ATTENDANCE + PAYMENTS
        ==================================================== */}

        <motion.div
          variants={itemVariants}
          whileHover={{
            y: -3,
            transition: {
              duration: 0.3,
            },
          }}
          className={`
            owner-glow-card
            p-6
            rounded-3xl
            border
            shadow-sm
            relative
            overflow-hidden
            ${
              darkMode
                ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
                : "bg-blue-50/40 border-blue-200"
            }
          `}
        >

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div
              className={`${cardClass} lg:col-span-1 p-6 owner-glow-card`}
            >

              <div className="flex items-center justify-between mb-2">

                <div>

                  <h2 className="text-base font-black">
                    {tr("attendance")}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {tr("attendanceHealth")}
                  </p>

                </div>

                <CheckCircle2
                  size={17}
                  className="text-green-500"
                />

              </div>

              <AttendanceChart
                rate={attendanceRate}
                loading={loadingMetrics}
                darkMode={darkMode}
              />

            </div>

            <div className="lg:col-span-2">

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

        {/* ====================================================
            ACADEMIC
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className="owner-glow-card rounded-3xl"
        >

          <AcademicChart
            data={academicPerformanceData}
            loading={loadingAcademic}
            darkMode={darkMode}
            title={tr("academicPerformance")}
            subtitle={tr("academicPerformanceSubtitle")}
            noDataText={tr("noAcademicPerformance")}
          />

        </motion.section>

        {/* ====================================================
            FINANCIAL
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-6 owner-glow-card`}
        >

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

            <div>

              <div className="flex items-center gap-2">

                <WalletCards
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {tr("financialOverview")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("currentFeeCollection")}
              </p>

            </div>

            <div className="text-right">

              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                {tr("totalTracked")}
              </span>

              <div className="text-xl font-black text-blue-500">
                ETB {totalFees.toLocaleString()}
              </div>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <motion.div
              whileHover={cardHover}
              className={`
                p-5
                rounded-2xl
                border
                owner-glow-card
                ${
                  darkMode
                    ? "bg-green-500/5 border-green-500/10"
                    : "bg-green-50 border-green-100"
                }
              `}
            >

              <div className="flex items-center justify-between">

                <div>

                  <span className="text-xs text-slate-400">
                    {tr("collected")}
                  </span>

                  <h3 className="text-xl font-black text-green-500 mt-1">
                    ETB {collected.toLocaleString()}
                  </h3>

                </div>

                <ArrowUpRight
                  size={18}
                  className="text-green-500"
                />

              </div>

            </motion.div>

            <motion.div
              whileHover={cardHover}
              className={`
                p-5
                rounded-2xl
                border
                owner-glow-card
                ${
                  darkMode
                    ? "bg-orange-500/5 border-orange-500/10"
                    : "bg-orange-50 border-orange-100"
                }
              `}
            >

              <div className="flex items-center justify-between">

                <div>

                  <span className="text-xs text-slate-400">
                    {tr("pending")}
                  </span>

                  <h3 className="text-xl font-black text-orange-500 mt-1">
                    ETB {pending.toLocaleString()}
                  </h3>

                </div>

                <ArrowDownRight
                  size={18}
                  className="text-orange-500"
                />

              </div>

            </motion.div>

          </div>

        </motion.section>

        {/* ====================================================
            BRANCH PERFORMANCE
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-6 owner-glow-card`}
        >

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <Building2
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {tr("branchPerformance")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("liveBranchPerformance")}
              </p>

            </div>

            {loadingBranchStats && (
              <Loader2
                size={17}
                className="animate-spin text-blue-500"
              />
            )}

          </div>

          {branchEntries.length === 0 ? (

            <div className="py-10 text-center">

              <Building2
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="text-sm font-bold text-slate-400">
                {tr("noBranchPerformance")}
              </p>

            </div>

          ) : (

            <div className="space-y-3">

              {branchEntries.map(
                ([branchId, stats], index) => {

                  const branch =
                    branchesList.find(
                      item =>
                        String(item.id) ===
                        String(branchId)
                    );

                  const branchName =
                    branch?.branch_name ??
                    tr("selectedBranch");

                  const branchStudents =
                    Number(
                      stats?.studentsCount ?? 0
                    );

                  const branchTeachers =
                    Number(
                      stats?.teachersCount ?? 0
                    );

                  const branchAttendance =
                    Math.min(
                      100,
                      Math.max(
                        0,
                        Number(
                          stats?.attendanceRate ?? 0
                        )
                      )
                    );

                  const branchRevenue =
                    Number(
                      stats?.totalRevenue ?? 0
                    );

                  return (
                    <motion.div
                      key={branchId}
                      initial={{
                        opacity: 0,
                        y: 12,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay: index * 0.07,
                        duration: 0.45,
                      }}
                      whileHover={{
                        y: -3,
                        scale: 1.005,
                      }}
                      className={`
                        owner-glow-card
                        p-4
                        rounded-2xl
                        border
                        ${
                          darkMode
                            ? "bg-slate-900/50 border-slate-800"
                            : "bg-slate-50 border-slate-200"
                        }
                      `}
                    >

                      <div className="flex items-center justify-between gap-4 mb-3">

                        <div className="flex items-center gap-3">

                          <motion.div
                            className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center"
                            whileHover={{
                              scale: 1.1,
                              rotate: 4,
                            }}
                          >
                            <Building2 size={16} />
                          </motion.div>

                          <div>

                            <h3 className="text-sm font-black">
                              {branchName}
                            </h3>

                            <span className="text-[11px] text-slate-400">
                              {branchStudents.toLocaleString()}{" "}
                              {tr("studentsLabel")}
                              {" • "}
                              {branchTeachers.toLocaleString()}{" "}
                              {tr("teachersLabel")}
                            </span>

                          </div>

                        </div>

                        <div className="text-right">

                          <strong className="text-sm text-blue-500">
                            {branchAttendance}%
                          </strong>

                          <span className="block text-[10px] text-slate-400">
                            {tr("attendanceLabel")}
                          </span>

                        </div>

                      </div>

                      <div className="h-2 rounded-full bg-slate-500/10 overflow-hidden">

                        <motion.div
                          className="h-full rounded-full bg-blue-500"
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width:
                              `${branchAttendance}%`,
                          }}
                          transition={{
                            duration: 1,
                            ease: "easeOut",
                          }}
                        />

                      </div>

                      <div className="flex justify-end mt-2">

                        <span className="text-[10px] text-slate-400">

                          {tr("revenue")}:{" "}

                          <strong className="text-green-500">

                            ETB{" "}
                            {branchRevenue.toLocaleString()}

                          </strong>

                        </span>

                      </div>

                    </motion.div>
                  );
                }
              )}

            </div>
          )}

        </motion.section>

        {/* ====================================================
            TODAY'S TIMETABLE
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          whileHover={cardHover}
          className={`${cardClass} p-6 owner-glow-card`}
        >

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <CalendarDays
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {tr("todaysTimetable")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("currentScheduledClasses")}
              </p>

            </div>

            {loadingSchedule && (
              <Loader2
                size={17}
                className="animate-spin text-blue-500"
              />
            )}

          </div>

          {todaySchedule.length === 0 ? (

            <div className="py-8 text-center">

              <CalendarDays
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="text-sm font-bold text-slate-400">
                {tr("noClassesToday")}
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {todaySchedule.map(
                (item, index) => (

                  <motion.div
                    key={`${item.time}-${index}`}
                    initial={{
                      opacity: 0,
                      x: -15,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay: index * 0.07,
                    }}
                    whileHover={{
                      y: -3,
                      x: 2,
                    }}
                    className={`
                      owner-glow-card
                      p-4
                      rounded-2xl
                      border
                      flex
                      items-center
                      gap-4
                      ${
                        darkMode
                          ? "bg-slate-900/50 border-slate-800"
                          : "bg-slate-50 border-slate-200"
                      }
                    `}
                  >

                    <motion.div
                      className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0"
                      whileHover={{
                        scale: 1.1,
                        rotate: 5,
                      }}
                    >
                      <Clock3 size={18} />
                    </motion.div>

                    <div className="min-w-0">

                      <h3 className="text-sm font-black truncate">
                        {item.title}
                      </h3>

                      <p className="text-[11px] text-slate-400 mt-1">

                        {item.time}

                        {item.room
                          ? ` • ${item.room}`
                          : ""}

                      </p>

                      {item.teacher && (
                        <p className="text-[11px] text-blue-500 font-semibold mt-0.5">
                          {item.teacher}
                        </p>
                      )}

                    </div>

                  </motion.div>
                )
              )}

            </div>
          )}

        </motion.section>

        {/* ====================================================
            LIVE ACTIVITY — IMPROVED
        ==================================================== */}

        <motion.section
          variants={itemVariants}
          className={`${cardClass} p-6 owner-glow-card`}
        >

          {/* Header */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

            <div>

              <div className="flex items-center gap-2">

                <div className="relative">

                  <Activity
                    size={18}
                    className="text-blue-500"
                  />

                  <span className="live-activity-dot absolute -top-1 -right-1 w-2 h-2 rounded-full bg-green-500" />

                </div>

                <h2 className="text-base font-black">
                  {tr("liveActivity")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("latestSystemActivity")}
              </p>

            </div>

            <div className="flex items-center gap-2">

              <div className="
                flex
                items-center
                gap-2
                px-3
                py-1.5
                rounded-full
                bg-green-500/10
                border
                border-green-500/15
              ">

                <span className="relative flex w-2 h-2">

                  <span className="
                    absolute
                    inline-flex
                    h-full
                    w-full
                    rounded-full
                    bg-green-500
                    opacity-60
                    animate-ping
                  " />

                  <span className="
                    relative
                    inline-flex
                    rounded-full
                    h-2
                    w-2
                    bg-green-500
                  " />

                </span>

                <span className="text-[10px] font-black text-green-500 uppercase tracking-wider">
                  {tr("live")}
                </span>

              </div>

              {loadingActivity && (
                <Loader2
                  size={16}
                  className="animate-spin text-blue-500"
                />
              )}

            </div>

          </div>

          {/* Loading */}

          {loadingActivity ? (

            <div className="space-y-3">

              {Array.from({
                length: 4,
              }).map((_, index) => (

                <div
                  key={index}
                  className={`
                    p-4
                    rounded-2xl
                    border
                    animate-pulse
                    ${
                      darkMode
                        ? "bg-slate-900/50 border-slate-800"
                        : "bg-slate-50 border-slate-200"
                    }
                  `}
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

            /* Empty state */

            <div
              className={`
                py-12
                text-center
                rounded-2xl
                border
                ${
                  darkMode
                    ? "bg-slate-900/40 border-slate-800"
                    : "bg-slate-50 border-slate-200"
                }
              `}
            >

              <motion.div
                className="
                  w-14
                  h-14
                  mx-auto
                  mb-4
                  rounded-2xl
                  bg-blue-500/10
                  text-blue-500
                  flex
                  items-center
                  justify-center
                "
                animate={{
                  y: [0, -3, 0],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                }}
              >
                <Activity size={24} />
              </motion.div>

              <p className="text-sm font-black text-slate-400">
                {tr("noRecentActivity")}
              </p>

              <p className="text-[11px] text-slate-500 mt-1">
                {tr("latestSystemActivity")}
              </p>

            </div>

          ) : (

            /* Activity timeline */

            <div className="relative">

              {/* Vertical line */}

              <div
                className={`
                  absolute
                  left-[20px]
                  top-5
                  bottom-5
                  w-px
                  ${
                    darkMode
                      ? "bg-slate-800"
                      : "bg-slate-200"
                  }
                `}
              />

              <div className="space-y-3">

                {normalizedActivities.map(
                  (
                    activity,
                    index
                  ) => {

                    const type =
                      activity.type ??
                      "general";

                    const Icon =
                      getActivityIcon(
                        type
                      );

                    const style =
                      getActivityStyle(
                        type,
                        activity.status
                      );

                    return (
                      <motion.div
                        key={
                          activity.id
                        }
                        initial={{
                          opacity: 0,
                          x: -14,
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                        }}
                        transition={{
                          delay:
                            index *
                            0.055,
                          duration:
                            0.35,
                        }}
                        whileHover={{
                          x: 3,
                          y: -2,
                        }}
                        className={`
                          relative
                          z-10
                          p-4
                          rounded-2xl
                          border
                          ${style.wrapper}
                          owner-glow-card
                        `}
                      >

                        <div className="flex items-start gap-4">

                          {/* Icon */}

                          <motion.div
                            className={`
                              relative
                              w-10
                              h-10
                              rounded-xl
                              flex
                              items-center
                              justify-center
                              shrink-0
                              ${style.icon}
                            `}
                            whileHover={{
                              scale: 1.08,
                              rotate: 4,
                            }}
                          >

                            <Icon
                              size={17}
                            />

                            {index ===
                              0 && (
                              <span
                                className={`
                                  absolute
                                  -top-1
                                  -right-1
                                  w-2
                                  h-2
                                  rounded-full
                                  ${style.dot}
                                  animate-pulse
                                `}
                              />
                            )}

                          </motion.div>

                          {/* Content */}

                          <div className="flex-1 min-w-0">

                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">

                              <p className="text-xs font-black leading-5">
                                {
                                  activity.text
                                }
                              </p>

                              <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                {
                                  activity.formattedTime
                                }
                              </span>

                            </div>

                            {activity.description && (
                              <p className="text-[11px] text-slate-400 mt-1 leading-5">
                                {
                                  activity.description
                                }
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-2 mt-2">

                              {activity.branch && (
                                <span className="
                                  inline-flex
                                  items-center
                                  gap-1
                                  px-2
                                  py-1
                                  rounded-lg
                                  bg-blue-500/5
                                  text-[9px]
                                  font-bold
                                  text-blue-500
                                ">
                                  <Building2
                                    size={10}
                                  />

                                  {
                                    activity.branch
                                  }
                                </span>
                              )}

                              {activity.user && (
                                <span className="
                                  inline-flex
                                  items-center
                                  gap-1
                                  px-2
                                  py-1
                                  rounded-lg
                                  bg-slate-500/5
                                  text-[9px]
                                  font-bold
                                  text-slate-400
                                ">
                                  <Users
                                    size={10}
                                  />

                                  {
                                    activity.user
                                  }
                                </span>
                              )}

                              <span className="
                                inline-flex
                                items-center
                                gap-1
                                px-2
                                py-1
                                rounded-lg
                                bg-slate-500/5
                                text-[9px]
                                font-bold
                                text-slate-400
                              ">

                                {type ===
                                "student"
                                  ? tr(
                                      "studentAdded"
                                    )
                                  : type ===
                                    "payment"
                                    ? tr(
                                        "paymentReceived"
                                      )
                                    : type ===
                                      "attendance"
                                      ? tr(
                                          "attendanceRecorded"
                                        )
                                      : type ===
                                        "exam"
                                        ? tr(
                                            "examActivity"
                                          )
                                        : type ===
                                          "teacher"
                                          ? tr(
                                              "teacherActivity"
                                            )
                                          : type ===
                                            "class"
                                            ? tr(
                                                "classActivity"
                                              )
                                            : type ===
                                              "security"
                                              ? tr(
                                                  "securityActivity"
                                                )
                                              : tr(
                                                  "systemActivity"
                                                )}

                              </span>

                            </div>

                          </div>

                        </div>

                      </motion.div>
                    );
                  }
                )}

              </div>

            </div>
          )}

        </motion.section>

      </motion.div>
    </>
  );
}