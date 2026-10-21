import React from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  GraduationCap,
  Loader2,
  Sparkles,
  Users,
  WalletCards,
} from "lucide-react";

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

  staffCount?: number;
}

interface Branch {
  id: string | number;
  branch_name: string;
}

interface BranchStats {
  studentsCount: number;
  teachersCount: number;
  totalRevenue: number;
  attendanceRate: number;
}

interface ScheduleItem {
  time: string;
  title: string;
  room?: string;
  teacher?: string;
}

interface ActivityItem {
  text: string;
  time: string;
}

interface ManagerDashboardProps {
  t: any;
  darkMode: boolean;
  currentUser: any;

  /*
   * Data comes from pages/dashboard.tsx
   * which is the DB/controller layer.
   */
  dbStats: DashboardStats;

  selectedYear: string;
  setSelectedYear: (value: string) => void;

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
   English / Somali / Amharic

   Language comes from AppContext.
============================================================ */

const managerDashboardTranslations = {
  en: {
    branchControlCenter: "Branch Control Center",
    branchOverview: "Branch-level operational overview",
    branchHealthy: "Branch Healthy",

    myBranch: "My Branch",

    students: "Students",
    studentsBranch: "Students in this branch",

    teachers: "Teachers",
    teachersBranch: "Active teaching staff",

    attendance: "Attendance",
    attendanceToday: "Today's attendance",
    branchAttendanceToday: "Branch attendance today",

    activeClasses: "Active Classes",
    currentAcademicActivity: "Current academic activity",

    branchPerformance: "Branch Performance",
    operationalFinancial: "Operational and financial indicators",

    totalStaff: "Total Staff",
    branchEmployees: "Branch employees",

    revenue: "Revenue",
    collectedPayments: "Collected payments",

    pendingFees: "Pending Fees",
    pendingPayments: "pending payments",
    noPendingPayments: "No pending payments",

    academicYear: "Academic Year",
    currentAcademicYear: "Current academic year",

    managementInsights: "Management Insights",
    automatedObservations:
      "Automated observations for your branch",

    feeCollection: "Fee Collection",
    academic: "Academic",
    staff: "Staff",

    feeStatus: "Fee Status",
    collectedVsOutstanding:
      "Collected vs outstanding branch fees",

    academicPerformance: "Academic Performance",
    academicPerformanceBranch:
      "Academic performance within your branch",

    noAcademicPerformance:
      "No academic performance data available",

    financialOverview: "Financial Overview",
    currentBranchFeeCollection:
      "Current branch fee collection",

    totalTracked: "Total Tracked",
    collected: "Collected",
    pending: "Pending",

    todaysSchedule: "Today's Schedule",
    classesActivities:
      "Classes and activities for this branch",

    noClasses:
      "No classes scheduled for today",

    liveActivity: "Live Activity",
    latestBranchActivity:
      "Latest branch system activity",

    noRecentActivity:
      "No recent activity",

    attendanceFallback:
      "Attendance insights will appear when attendance data becomes available.",

    feeFallback:
      "Financial insights will appear when payment data becomes available.",

    academicFallback:
      "Academic insights will appear when examination data becomes available.",

    staffFallback:
      "Staff insights will appear when staff data becomes available.",

    pdfGeneratedReport:
      "MaamulX Manager Report",

    pdfBranch:
      "Branch",

    pdfAcademicYear:
      "Academic Year",

    pdfGenerated:
      "Generated",

    pdfManagementDashboard:
      "Management Dashboard",

    pdfConfidential:
      "Confidential Management Report",

    currency:
      "ETB",
  },

  so: {
    branchControlCenter:
      "Xarunta Xakamaynta Laanta",

    branchOverview:
      "Guudmarka hawlaha heerka laanta",

    branchHealthy:
      "Laantu Way Caafimaad Qabtaa",

    myBranch:
      "Laantayda",

    students: "Arday",
    studentsBranch:
      "Ardayda ku jirta laantan",

    teachers: "Macallimiin",
    teachersBranch:
      "Macallimiinta firfircoon",

    attendance: "Xaadiris",
    attendanceToday:
      "Xaadirista maanta",

    branchAttendanceToday:
      "Xaadirista laanta maanta",

    activeClasses:
      "Fasallada Firfircoon",

    currentAcademicActivity:
      "Hawlaha waxbarasho ee hadda",

    branchPerformance:
      "Waxqabadka Laanta",

    operationalFinancial:
      "Tilmaamayaasha hawlgalka iyo maaliyadda",

    totalStaff:
      "Wadarta Shaqaalaha",

    branchEmployees:
      "Shaqaalaha laanta",

    revenue:
      "Dakhliga",

    collectedPayments:
      "Lacagaha la ururiyey",

    pendingFees:
      "Kharashaadka Sugaya",

    pendingPayments:
      "lacag-bixin oo sugaya",

    noPendingPayments:
      "Lacag-bixin sugaya ma jiro",

    academicYear:
      "Sannadka Waxbarashada",

    currentAcademicYear:
      "Sannadka waxbarasho ee hadda",

    managementInsights:
      "Aragtiyada Maamulka",

    automatedObservations:
      "Falanqayn otomaatig ah oo ku saabsan laantaada",

    feeCollection:
      "Ururinta Kharashaadka",

    academic:
      "Waxbarasho",

    staff:
      "Shaqaale",

    feeStatus:
      "Xaaladda Kharashaadka",

    collectedVsOutstanding:
      "Lacagta la ururiyey iyo tan harsan",

    academicPerformance:
      "Waxqabadka Waxbarashada",

    academicPerformanceBranch:
      "Waxqabadka waxbarasho ee laantaada",

    noAcademicPerformance:
      "Xog waxqabad waxbarasho lama hayo",

    financialOverview:
      "Guudmarka Maaliyadda",

    currentBranchFeeCollection:
      "Ururinta kharashaadka laanta hadda",

    totalTracked:
      "Wadarta La Raacay",

    collected:
      "La Ururiyey",

    pending:
      "Sugaya",

    todaysSchedule:
      "Jadwalka Maanta",

    classesActivities:
      "Fasallada iyo hawlaha laantan",

    noClasses:
      "Fasallo maanta loo qorsheeyey ma jiraan",

    liveActivity:
      "Hawlaha Tooska ah",

    latestBranchActivity:
      "Hawlaha ugu dambeeyey ee nidaamka laanta",

    noRecentActivity:
      "Hawl cusub ma jiro",

    attendanceFallback:
      "Aragtiyada xaadiristu waxay soo muuqan doonaan marka xogta xaadiristu diyaar noqoto.",

    feeFallback:
      "Aragtiyada maaliyaddu waxay soo muuqan doonaan marka xogta lacag-bixintu diyaar noqoto.",

    academicFallback:
      "Aragtiyada waxbarashadu waxay soo muuqan doonaan marka xogta imtixaanku diyaar noqoto.",

    staffFallback:
      "Aragtiyada shaqaaluhu waxay soo muuqan doonaan marka xogta shaqaaluhu diyaar noqoto.",

    pdfGeneratedReport:
      "Warbixinta Maamulaha MaamulX",

    pdfBranch:
      "Laanta",

    pdfAcademicYear:
      "Sannadka Waxbarashada",

    pdfGenerated:
      "La sameeyey",

    pdfManagementDashboard:
      "Dashboard-ka Maamulka",

    pdfConfidential:
      "Warbixin Maamul oo Qarsoodi ah",

    currency:
      "ETB",
  },

  am: {
    branchControlCenter:
      "የቅርንጫፍ ቁጥጥር ማዕከል",

    branchOverview:
      "የቅርንጫፉ የሥራ አጠቃላይ እይታ",

    branchHealthy:
      "ቅርንጫፉ ጤናማ ነው",

    myBranch:
      "የእኔ ቅርንጫፍ",

    students:
      "ተማሪዎች",

    studentsBranch:
      "በዚህ ቅርንጫፍ ያሉ ተማሪዎች",

    teachers:
      "መምህራን",

    teachersBranch:
      "ንቁ የማስተማር ሠራተኞች",

    attendance:
      "ተገኝቶት",

    attendanceToday:
      "የዛሬ ተገኝቶት",

    branchAttendanceToday:
      "የቅርንጫፉ የዛሬ ተገኝቶት",

    activeClasses:
      "ንቁ ክፍሎች",

    currentAcademicActivity:
      "የአሁኑ የትምህርት እንቅስቃሴ",

    branchPerformance:
      "የቅርንጫፍ አፈጻጸም",

    operationalFinancial:
      "የሥራ እና የፋይናንስ መለኪያዎች",

    totalStaff:
      "ጠቅላላ ሠራተኞች",

    branchEmployees:
      "የቅርንጫፍ ሠራተኞች",

    revenue:
      "ገቢ",

    collectedPayments:
      "የተሰበሰቡ ክፍያዎች",

    pendingFees:
      "በመጠባበቅ ላይ ያሉ ክፍያዎች",

    pendingPayments:
      "በመጠባበቅ ላይ ያሉ ክፍያዎች",

    noPendingPayments:
      "የሚጠባበቅ ክፍያ የለም",

    academicYear:
      "የትምህርት ዓመት",

    currentAcademicYear:
      "የአሁኑ የትምህርት ዓመት",

    managementInsights:
      "የአስተዳደር ግንዛቤዎች",

    automatedObservations:
      "ለቅርንጫፍዎ ራስ-ሰር ትንታኔዎች",

    feeCollection:
      "የክፍያ ስብስብ",

    academic:
      "ትምህርት",

    staff:
      "ሠራተኞች",

    feeStatus:
      "የክፍያ ሁኔታ",

    collectedVsOutstanding:
      "የተሰበሰበ እና ያልተከፈለ የቅርንጫፍ ክፍያ",

    academicPerformance:
      "የትምህርት አፈጻጸም",

    academicPerformanceBranch:
      "በቅርንጫፍዎ ያለ የትምህርት አፈጻጸም",

    noAcademicPerformance:
      "የትምህርት አፈጻጸም መረጃ የለም",

    financialOverview:
      "የፋይናንስ አጠቃላይ እይታ",

    currentBranchFeeCollection:
      "የአሁኑ የቅርንጫፍ ክፍያ ስብስብ",

    totalTracked:
      "ጠቅላላ የተከታተለ",

    collected:
      "የተሰበሰበ",

    pending:
      "በመጠባበቅ ላይ",

    todaysSchedule:
      "የዛሬ መርሐግብር",

    classesActivities:
      "የዚህ ቅርንጫፍ ክፍሎች እና እንቅስቃሴዎች",

    noClasses:
      "ለዛሬ የተመደቡ ክፍሎች የሉም",

    liveActivity:
      "የቀጥታ እንቅስቃሴ",

    latestBranchActivity:
      "የቅርንጫፉ የቅርብ ጊዜ የሥርዓት እንቅስቃሴ",

    noRecentActivity:
      "የቅርብ ጊዜ እንቅስቃሴ የለም",

    attendanceFallback:
      "የተገኝቶት ግንዛቤዎች የተገኝቶት መረጃ ሲኖር ይታያሉ።",

    feeFallback:
      "የፋይናንስ ግንዛቤዎች የክፍያ መረጃ ሲኖር ይታያሉ።",

    academicFallback:
      "የትምህርት ግንዛቤዎች የፈተና መረጃ ሲኖር ይታያሉ።",

    staffFallback:
      "የሠራተኞች ግንዛቤዎች የሠራተኞች መረጃ ሲኖር ይታያሉ።",

    pdfGeneratedReport:
      "የMaamulX የአስተዳዳሪ ሪፖርት",

    pdfBranch:
      "ቅርንጫፍ",

    pdfAcademicYear:
      "የትምህርት ዓመት",

    pdfGenerated:
      "የተፈጠረበት ጊዜ",

    pdfManagementDashboard:
      "የአስተዳደር ዳሽቦርድ",

    pdfConfidential:
      "ሚስጥራዊ የአስተዳደር ሪፖርት",

    currency:
      "ETB",
  },
} as const;

/* ============================================================
   COMPONENT
============================================================ */

export default function ManagerDashboard({
  t,
  darkMode,
  currentUser,

  dbStats,

  selectedYear,
  setSelectedYear,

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
}: ManagerDashboardProps) {
  /* ==========================================================
     APP CONTEXT LANGUAGE
  ========================================================== */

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
    key: keyof typeof managerDashboardTranslations.en
  ) => {
    return (
      managerDashboardTranslations[
        locale as keyof typeof managerDashboardTranslations
      ][key] ??
      managerDashboardTranslations.en[key]
    );
  };

  /* ==========================================================
     COMMON CARD STYLES
  ========================================================== */

  const cardClass = `
    manager-dashboard-card
    rounded-3xl
    border
    shadow-sm
    ${
      darkMode
        ? "bg-[#0B1120] border-blue-500/15"
        : "bg-white border-slate-200"
    }
  `;

  const softCardClass = `
    manager-dashboard-card
    rounded-2xl
    border
    ${
      darkMode
        ? "bg-slate-900/50 border-slate-800"
        : "bg-slate-50 border-slate-200"
    }
  `;

  /* ============================================================
     DATABASE VALUES
  ============================================================ */

  const students = Number(
    dbStats?.studentsCount ?? 0
  );

  const teachers = Number(
    dbStats?.teachersCount ?? 0
  );

  const staff = Number(
    dbStats?.staffCount ??
    teachers
  );

  const attendanceRate = Math.min(
    100,
    Math.max(
      0,
      Number(
        dbStats?.attendanceRate ?? 0
      )
    )
  );

  const totalRevenue = Number(
    dbStats?.totalRevenue ?? 0
  );

  const pendingFees = Number(
    dbStats?.pendingFees ?? 0
  );

  const pendingFeesCount = Number(
    dbStats?.pendingFeesCount ?? 0
  );

  const activeClasses = Number(
    dbStats?.activeClassesCount ?? 0
  );

  /* ============================================================
     MANAGER BRANCH
  ============================================================ */

  const managerBranchId =
    currentUser?.branchId ??
    currentUser?.school_branch_id ??
    currentUser?.schoolBranchId ??
    null;

  const selectedBranch =
    branchesList.find(
      (branch) =>
        String(branch.id) ===
        String(managerBranchId)
    ) ?? null;

  const branchName =
    selectedBranch?.branch_name ??
    currentUser?.branchName ??
    currentUser?.branch_name ??
    tr("myBranch");

  /* ============================================================
     BRANCH STATS
  ============================================================ */

  const branchStats =
    managerBranchId
      ? branchStatsMap?.[
          String(managerBranchId)
        ]
      : null;

  const branchStudents = Number(
    branchStats?.studentsCount ??
    students
  );

  const branchTeachers = Number(
    branchStats?.teachersCount ??
    teachers
  );

  const branchRevenue = Number(
    branchStats?.totalRevenue ??
    totalRevenue
  );

  const branchAttendance = Math.min(
    100,
    Math.max(
      0,
      Number(
        branchStats?.attendanceRate ??
        attendanceRate
      )
    )
  );

  /* ============================================================
     FINANCIAL TOTAL
  ============================================================ */

  const totalTrackedFees =
    branchRevenue +
    pendingFees;

  /* ============================================================
     CURRENT DATE FOR PDF / PRINT HEADER
  ============================================================ */

  const generatedDate =
    new Intl.DateTimeFormat(
      locale === "so"
        ? "so-ET"
        : locale === "am"
          ? "am-ET"
          : "en-ET",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    ).format(new Date());

  return (
    <>
      {/* ======================================================
          DASHBOARD ANIMATIONS + PDF / PRINT STYLES
      ====================================================== */}

      <style>{`
        @keyframes managerDashboardFadeUp {
          from {
            opacity: 0;
            transform: translateY(18px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes managerDashboardFadeIn {
          from {
            opacity: 0;
          }

          to {
            opacity: 1;
          }
        }

        @keyframes managerDashboardScaleIn {
          from {
            opacity: 0;
            transform: scale(0.97);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes managerDashboardGlow {
          0%,
          100% {
            box-shadow:
              0 0 0 rgba(59, 130, 246, 0),
              0 0 0 rgba(14, 165, 233, 0);
          }

          50% {
            box-shadow:
              0 0 28px rgba(59, 130, 246, 0.10),
              0 0 55px rgba(14, 165, 233, 0.06);
          }
        }

        @keyframes managerDashboardPulseGlow {
          0%,
          100% {
            box-shadow:
              0 0 0 rgba(59, 130, 246, 0);
          }

          50% {
            box-shadow:
              0 0 24px rgba(59, 130, 246, 0.16);
          }
        }

        @keyframes managerDashboardIconFloat {
          0%,
          100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(-2px);
          }
        }

        @keyframes managerDashboardShimmer {
          0% {
            transform: translateX(-120%);
            opacity: 0;
          }

          20% {
            opacity: 0.15;
          }

          50% {
            opacity: 0.25;
          }

          100% {
            transform: translateX(120%);
            opacity: 0;
          }
        }

        .manager-dashboard-card {
          position: relative;
          isolation: isolate;

          animation:
            managerDashboardFadeUp 0.55s ease-out both,
            managerDashboardGlow 4s ease-in-out infinite;

          transition:
            transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.35s ease,
            border-color 0.35s ease,
            background 0.35s ease;
        }

        .manager-dashboard-card::after {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          z-index: -1;

          background:
            linear-gradient(
              120deg,
              transparent 25%,
              rgba(59, 130, 246, 0.06) 45%,
              rgba(14, 165, 233, 0.04) 50%,
              transparent 75%
            );

          transform: translateX(-120%);
          opacity: 0;

          transition:
            opacity 0.35s ease;
        }

        .manager-dashboard-card:hover::after {
          opacity: 1;
          animation:
            managerDashboardShimmer 1.4s ease-in-out;
        }

        .manager-dashboard-card:hover {
          transform: translateY(-4px);

          box-shadow:
            0 14px 35px rgba(59, 130, 246, 0.12),
            0 0 30px rgba(59, 130, 246, 0.08);
        }

        .manager-dashboard-glow {
          animation:
            managerDashboardPulseGlow 3.5s ease-in-out infinite;
        }

        .manager-dashboard-row {
          animation:
            managerDashboardFadeUp 0.55s ease-out both;

          transition:
            transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.3s ease,
            border-color 0.3s ease,
            background 0.3s ease;
        }

        .manager-dashboard-row:hover {
          transform: translateY(-2px);

          box-shadow:
            0 10px 26px rgba(59, 130, 246, 0.10);
        }

        .manager-dashboard-icon {
          transition:
            transform 0.3s ease,
            box-shadow 0.3s ease;
        }

        .manager-dashboard-card:hover
        .manager-dashboard-icon {
          transform: scale(1.06);

          box-shadow:
            0 0 18px rgba(59, 130, 246, 0.14);

          animation:
            managerDashboardIconFloat 2s ease-in-out infinite;
        }

        .manager-pdf-header {
          display: none;
        }

        @media print {
          body {
            background: white !important;
          }

          .manager-pdf-header {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
            gap: 20px;

            width: 100%;

            padding: 18px 22px;
            margin-bottom: 24px;

            background: white !important;

            border: 2px solid #000000 !important;
            border-radius: 18px !important;

            color: #000000 !important;

            box-sizing: border-box;

            page-break-inside: avoid;
            break-inside: avoid;
          }

          .manager-pdf-logo {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .manager-pdf-logo img {
            width: 52px;
            height: 52px;
            object-fit: contain;
          }

          .manager-pdf-title {
            font-size: 18px;
            font-weight: 900;
            color: #000000 !important;
            margin: 0;
          }

          .manager-pdf-subtitle {
            font-size: 10px;
            font-weight: 600;
            color: #444444 !important;
            margin-top: 3px;
          }

          .manager-pdf-meta {
            text-align: right;
            font-size: 10px;
            color: #000000 !important;
          }

          .manager-pdf-meta strong {
            font-weight: 900;
          }

          .manager-dashboard-card {
            animation: none !important;
            box-shadow: none !important;
            transform: none !important;
            border-color: #d1d5db !important;
          }

          .manager-dashboard-card::after {
            display: none !important;
          }

          .manager-dashboard-row {
            animation: none !important;
            transform: none !important;
            box-shadow: none !important;
          }

          .manager-dashboard-glow {
            animation: none !important;
            box-shadow: none !important;
          }

          @page {
            size: A4;
            margin: 14mm;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .manager-dashboard-card,
          .manager-dashboard-row,
          .manager-dashboard-glow,
          .manager-dashboard-icon {
            animation: none !important;
            transition: none !important;
          }

          .manager-dashboard-card:hover,
          .manager-dashboard-row:hover {
            transform: none !important;
          }
        }
      `}</style>

      <div className="space-y-6">

        {/* ======================================================
            PDF / PRINT HEADER

            Put your actual MaamulX logo at:
            /public/maamulx-logo.png

            Browser Print -> Save as PDF will show this header.
        ====================================================== */}

        <div className="manager-pdf-header">

          <div className="manager-pdf-logo">

            <img
              src="/maamulx-logo.png"
              alt="MaamulX"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />

            <div>
              <h1 className="manager-pdf-title">
                {tr("pdfGeneratedReport")}
              </h1>

              <p className="manager-pdf-subtitle">
                {tr("pdfManagementDashboard")}
              </p>
            </div>

          </div>

          <div className="manager-pdf-meta">

            <div>
              <strong>
                {tr("pdfBranch")}:
              </strong>{" "}
              {branchName}
            </div>

            <div>
              <strong>
                {tr("pdfAcademicYear")}:
              </strong>{" "}
              {selectedYear}
            </div>

            <div>
              <strong>
                {tr("pdfGenerated")}:
              </strong>{" "}
              {generatedDate}
            </div>

            <div
              style={{
                marginTop: "4px",
                fontSize: "9px",
                fontWeight: 800,
              }}
            >
              {tr("pdfConfidential")}
            </div>

          </div>

        </div>


        {/* ======================================================
            1. MANAGER / BRANCH HEALTH
        ====================================================== */}

        <section
          className={`
            manager-dashboard-card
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

          <div
            className="
              absolute
              top-0
              right-0
              w-96
              h-96
              bg-blue-500/5
              rounded-full
              blur-3xl
              pointer-events-none
            "
          />

          <div
            className="
              absolute
              bottom-0
              left-0
              w-72
              h-72
              bg-cyan-500/5
              rounded-full
              blur-3xl
              pointer-events-none
            "
          />

          <div className="relative z-10">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

              <div>

                <div className="flex items-center gap-2 mb-1">

                  <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                    <Building2 size={16} />
                  </div>

                  <span className="text-xs font-black uppercase tracking-wider text-blue-500">
                    {tr("branchControlCenter")}
                  </span>

                </div>

                <h2 className="text-lg font-black">
                  {branchName}
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                  {tr("branchOverview")}
                </p>

              </div>

              <div className="flex items-center gap-2">

                <div className="manager-dashboard-glow flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20">

                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

                  <span className="text-xs font-bold text-green-500">
                    {tr("branchHealthy")}
                  </span>

                </div>

              </div>

            </div>

            {/* ==================================================
                BRANCH KPI
            ================================================== */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              <StatCard
                title={tr("students")}
                value={branchStudents.toLocaleString()}
                subtitle={tr("studentsBranch")}
                icon={GraduationCap}
                darkMode={darkMode}
                loading={
                  loadingMetrics ||
                  loadingBranchStats
                }
                iconClassName="bg-blue-500/10 text-blue-500"
              />

              <StatCard
                title={tr("teachers")}
                value={branchTeachers.toLocaleString()}
                subtitle={tr("teachersBranch")}
                icon={BookOpen}
                darkMode={darkMode}
                loading={
                  loadingMetrics ||
                  loadingBranchStats
                }
                iconClassName="bg-purple-500/10 text-purple-500"
              />

              <StatCard
                title={tr("attendance")}
                value={`${branchAttendance}%`}
                subtitle={tr("attendanceToday")}
                icon={CheckCircle2}
                darkMode={darkMode}
                loading={
                  loadingMetrics ||
                  loadingBranchStats
                }
                iconClassName="bg-green-500/10 text-green-500"
                valueClassName="text-green-500"
              />

              <StatCard
                title={tr("activeClasses")}
                value={activeClasses.toLocaleString()}
                subtitle={tr("currentAcademicActivity")}
                icon={BookOpen}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-orange-500/10 text-orange-500"
              />

            </div>

          </div>

        </section>


        {/* ======================================================
            2. MANAGER KPIs
        ====================================================== */}

        <section
          className={`
            manager-dashboard-card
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
                {tr("branchPerformance")}
              </h2>

              <p className="text-xs text-slate-400">
                {tr("operationalFinancial")}
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <StatCard
              title={tr("totalStaff")}
              value={staff.toLocaleString()}
              subtitle={tr("branchEmployees")}
              icon={Users}
              darkMode={darkMode}
              loading={loadingMetrics}
              iconClassName="bg-blue-500/10 text-blue-500"
            />

            <StatCard
              title={tr("revenue")}
              value={`${tr("currency")} ${branchRevenue.toLocaleString()}`}
              subtitle={tr("collectedPayments")}
              icon={WalletCards}
              darkMode={darkMode}
              loading={
                loadingMetrics ||
                loadingBranchStats
              }
              iconClassName="bg-green-500/10 text-green-500"
              valueClassName="text-green-500"
            />

            <StatCard
              title={tr("pendingFees")}
              value={`${tr("currency")} ${pendingFees.toLocaleString()}`}
              subtitle={
                pendingFeesCount > 0
                  ? `${pendingFeesCount.toLocaleString()} ${tr("pendingPayments")}`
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
              subtitle={tr("currentAcademicYear")}
              icon={CalendarDays}
              darkMode={darkMode}
              iconClassName="bg-purple-500/10 text-purple-500"
            />

          </div>

        </section>


        {/* ======================================================
            3. MANAGEMENT INSIGHTS
        ====================================================== */}

        <section
          className={`
            manager-dashboard-card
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
                {tr("managementInsights")}
              </h2>

              <p className="text-xs text-slate-400">
                {tr("automatedObservations")}
              </p>

            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

            {/* Attendance */}

            <div
              className={`${softCardClass} p-5`}
              style={{
                animationDelay: "80ms",
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <CheckCircle2 size={15} />
                </div>

                <span className="text-xs font-black">
                  {tr("attendance")}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">
                {aiAttendanceDesc ||
                  tr("attendanceFallback")}
              </p>

            </div>


            {/* Fees */}

            <div
              className={`${softCardClass} p-5`}
              style={{
                animationDelay: "150ms",
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">
                  <WalletCards size={15} />
                </div>

                <span className="text-xs font-black">
                  {tr("feeCollection")}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">
                {aiFeeDesc ||
                  tr("feeFallback")}
              </p>

            </div>


            {/* Academic */}

            <div
              className={`${softCardClass} p-5`}
              style={{
                animationDelay: "220ms",
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <GraduationCap size={15} />
                </div>

                <span className="text-xs font-black">
                  {tr("academic")}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">
                {aiAcademicDesc ||
                  tr("academicFallback")}
              </p>

            </div>


            {/* Staff */}

            <div
              className={`${softCardClass} p-5`}
              style={{
                animationDelay: "290ms",
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                  <Users size={15} />
                </div>

                <span className="text-xs font-black">
                  {tr("staff")}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">
                {aiStaffDesc ||
                  tr("staffFallback")}
              </p>

            </div>

          </div>

        </section>


        {/* ======================================================
            4. ATTENDANCE + PAYMENT
        ====================================================== */}

        <div
          className={`
            manager-dashboard-card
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

          <section
            className="
              grid
              grid-cols-1
              lg:grid-cols-3
              gap-6
            "
          >

            {/* Attendance */}

            <div className={`${cardClass} p-6`}>

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-base font-black">
                    {tr("attendance")}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {tr("branchAttendanceToday")}
                  </p>

                </div>

                <CheckCircle2
                  size={17}
                  className="text-green-500"
                />

              </div>

              <AttendanceChart
                rate={branchAttendance}
                loading={
                  loadingMetrics ||
                  loadingBranchStats
                }
                darkMode={darkMode}
              />

            </div>


            {/* Payments */}

            <div className="lg:col-span-2">

              <PaymentStatusChart
                collected={branchRevenue}
                pending={pendingFees}
                loading={
                  loadingMetrics ||
                  loadingBranchStats
                }
                darkMode={darkMode}
                title={tr("feeStatus")}
                subtitle={tr("collectedVsOutstanding")}
              />

            </div>

          </section>

        </div>


        {/* ======================================================
            5. ACADEMIC PERFORMANCE
        ====================================================== */}

        <section
          className="manager-dashboard-card rounded-3xl"
        >

          <AcademicChart
            data={academicPerformanceData}
            loading={loadingAcademic}
            darkMode={darkMode}
            title={tr("academicPerformance")}
            subtitle={tr("academicPerformanceBranch")}
            noDataText={tr("noAcademicPerformance")}
          />

        </section>


        {/* ======================================================
            6. FINANCIAL OVERVIEW
        ====================================================== */}

        <section className={`${cardClass} p-6`}>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">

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
                {tr("currentBranchFeeCollection")}
              </p>

            </div>

            <div className="text-right">

              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                {tr("totalTracked")}
              </span>

              <div className="text-xl font-black text-blue-500">
                {tr("currency")}{" "}
                {totalTrackedFees.toLocaleString()}
              </div>

            </div>

          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Collected */}

            <div
              className={`
                manager-dashboard-card
                p-5
                rounded-2xl
                border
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
                    {tr("currency")}{" "}
                    {branchRevenue.toLocaleString()}
                  </h3>

                </div>

                <WalletCards
                  size={18}
                  className="text-green-500"
                />

              </div>

            </div>


            {/* Pending */}

            <div
              className={`
                manager-dashboard-card
                p-5
                rounded-2xl
                border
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
                    {tr("currency")}{" "}
                    {pendingFees.toLocaleString()}
                  </h3>

                </div>

                <CreditCard
                  size={18}
                  className="text-orange-500"
                />

              </div>

            </div>

          </div>

        </section>


        {/* ======================================================
            7. TODAY'S SCHEDULE
        ====================================================== */}

        <section className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <CalendarDays
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {tr("todaysSchedule")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("classesActivities")}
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
                {tr("noClasses")}
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {todaySchedule.map(
                (item, index) => (

                  <div
                    key={`${item.time}-${index}`}
                    className={`
                      manager-dashboard-row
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
                    style={{
                      animationDelay:
                        `${index * 70}ms`,
                    }}
                  >

                    <div className="manager-dashboard-icon w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                      <Clock3 size={18} />
                    </div>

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

                  </div>

                )
              )}

            </div>

          )}

        </section>


        {/* ======================================================
            8. LIVE ACTIVITY
        ====================================================== */}

        <section className={`${cardClass} p-6`}>

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <Activity
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {tr("liveActivity")}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {tr("latestBranchActivity")}
              </p>

            </div>

            {loadingActivity && (
              <Loader2
                size={17}
                className="animate-spin text-blue-500"
              />
            )}

          </div>


          {liveActivities.length === 0 ? (

            <div className="py-8 text-center">

              <AlertCircle
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="text-sm font-bold text-slate-400">
                {tr("noRecentActivity")}
              </p>

            </div>

          ) : (

            <div className="space-y-2">

              {liveActivities.map(
                (activity, index) => (

                  <div
                    key={`${activity.time}-${index}`}
                    className={`
                      manager-dashboard-row
                      p-4
                      rounded-2xl
                      border
                      flex
                      items-center
                      gap-3
                      ${
                        darkMode
                          ? "bg-slate-900/50 border-slate-800"
                          : "bg-slate-50 border-slate-200"
                      }
                    `}
                    style={{
                      animationDelay:
                        `${index * 70}ms`,
                    }}
                  >

                    <div className="manager-dashboard-icon w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                      <Activity size={14} />
                    </div>

                    <div className="flex-1 min-w-0">

                      <p className="text-xs font-semibold truncate">
                        {activity.text}
                      </p>

                      <span className="text-[10px] text-slate-400">
                        {activity.time}
                      </span>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </section>

      </div>
    </>
  );
}