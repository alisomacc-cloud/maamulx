import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";

import StatCard from "./shared/StatCard";
import AcademicChart from "./shared/AcademicChart";
import AttendanceChart from "./shared/AttendanceChart";

// IMPORTANT:
// If your AppContext is located somewhere else,
// change ONLY this import path.
import { useApp } from "../../contexts/appContext";

interface RegistrarDashboardProps {
  t: any;
  darkMode: boolean;
  currentUser: any;

  /*
   * ALL DATABASE METRICS COME FROM pages/dashboard.tsx
   *
   * dashboard.tsx -> Supabase -> dbStats
   *                         |
   *                         v
   *                RegistrarDashboard
   */
  dbStats: {
    studentsCount?: number | null;
    teachersCount?: number | null;
    totalRevenue?: number | null;
    pendingFees?: number | null;
    pendingFeesCount?: number | null;
    attendanceRate?: number | null;
    activeClassesCount?: number | null;

    /*
     * Optional aliases in case another dashboard
     * version uses these names.
     */
    students?: number | null;
    teachers?: number | null;
    classesCount?: number | null;
    staffCount?: number | null;
  };

  selectedYear: string;
  setSelectedYear: (value: string) => void;

  branchesList: any[];

  academicPerformanceData: any[];
  todaySchedule: any[];
  liveActivities: any[];

  loadingMetrics: boolean;
  loadingAcademic: boolean;
  loadingSchedule: boolean;
  loadingActivity: boolean;

  aiAcademicDesc?: string;
  aiAttendanceDesc?: string;
}

/*
 * ============================================================
 * TRANSLATIONS
 * ============================================================
 */

const translations = {
  en: {
    registrationCenter: "Registration Center",
    studentRecordsAcademicRegistry:
      "Student Records & Academic Registry",
    studentRecordsAcademicRegistryDesc:
      "Student records, academic structure and registration overview",
    recordsActive: "Records Active",

    students: "Students",
    registeredStudents: "Registered students",
    teachers: "Teachers",
    teachingStaff: "Teaching staff",
    classes: "Classes",
    academicClasses: "Academic classes",
    branches: "Branches",
    schoolBranches: "School branches",

    recordsOverview: "Records Overview",
    currentAcademicStudentRecords:
      "Current academic and student records",

    studentsCurrentlyRegistered:
      "Students currently registered in the system",

    academicStructure: "Academic Structure",
    classesCurrentlyAvailable:
      "Classes currently available",

    teachersConnected:
      "Teaching staff connected to the system",

    attendance: "Attendance",
    currentAttendanceRate:
      "Current attendance rate",

    registrationStatus: "Registration Status",
    currentStudentRecordHealth:
      "Current student record health",

    registeredStudentsLabel: "Registered Students",
    attendanceRate: "Attendance Rate",

    academicPerformance: "Academic Performance",
    academicPerformanceRecords:
      "Academic performance records for",

    noAcademicPerformance:
      "No academic performance data available",

    registrarInsights: "Registrar Insights",
    importantRecordAcademicObservations:
      "Important record and academic observations",

    studentRecords: "Student Records",
    attendanceInsight: "Attendance",
    academic: "Academic",

    studentsRecordsAvailable:
      "student records are currently available in the system.",
    noStudentRecords:
      "No student records are currently available.",

    currentAttendanceRateText:
      "Current attendance rate is",

    academicPerformanceDisplayed:
      "Academic performance data is displayed using the current database records.",

    outstandingRecords: "Outstanding Records",
    feeRecordsRequiringAttention:
      "Fee records requiring attention",

    records: "records",
    pendingAmount: "Pending Amount",
    outstandingStudentFeeRecords:
      "Outstanding student fee records",

    academicYear: "Academic Year",
    currentDashboardReportingYear:
      "Current dashboard reporting year",

    todaysSchedule: "Today’s Schedule",
    currentAcademicSchedule:
      "Current academic schedule",

    noScheduleToday:
      "No schedule available for today",

    recentActivity: "Recent Activity",
    latestSystemActivity:
      "Latest system activity",

    noRecentActivity:
      "No recent activity",
  },

  so: {
    registrationCenter: "Xarunta Diiwaangelinta",
    studentRecordsAcademicRegistry:
      "Diiwaanka Ardayda & Xafiiska Waxbarashada",
    studentRecordsAcademicRegistryDesc:
      "Diiwaanka ardayda, qaab-dhismeedka waxbarashada iyo guudmarka diiwaangelinta",
    recordsActive: "Diiwaannadu Waa Firfircoon yihiin",

    students: "Arday",
    registeredStudents: "Arday diiwaangashan",
    teachers: "Macallimiin",
    teachingStaff: "Shaqaalaha waxbarashada",
    classes: "Fasallo",
    academicClasses: "Fasallada waxbarashada",
    branches: "Laamo",
    schoolBranches: "Laamaha dugsiga",

    recordsOverview: "Guudmarka Diiwaannada",
    currentAcademicStudentRecords:
      "Diiwaannada hadda ee ardayda iyo waxbarashada",

    studentsCurrentlyRegistered:
      "Ardayda hadda ka diiwaangashan nidaamka",

    academicStructure: "Qaab-dhismeedka Waxbarashada",
    classesCurrentlyAvailable:
      "Fasallada hadda la heli karo",

    teachersConnected:
      "Macallimiinta ku xiran nidaamka",

    attendance: "Xaadiritaanka",
    currentAttendanceRate:
      "Heerka xaadiritaanka hadda",

    registrationStatus: "Xaaladda Diiwaangelinta",
    currentStudentRecordHealth:
      "Xaaladda hadda ee diiwaannada ardayda",

    registeredStudentsLabel: "Ardayda Diiwaangashan",
    attendanceRate: "Heerka Xaadiritaanka",

    academicPerformance: "Waxqabadka Waxbarashada",
    academicPerformanceRecords:
      "Diiwaannada waxqabadka waxbarashada ee",

    noAcademicPerformance:
      "Ma jiro xog waxqabad waxbarasho oo la heli karo",

    registrarInsights: "Aragtida Diiwaangeliyaha",
    importantRecordAcademicObservations:
      "Xog muhiim ah oo ku saabsan diiwaannada iyo waxbarashada",

    studentRecords: "Diiwaannada Ardayda",
    attendanceInsight: "Xaadiritaanka",
    academic: "Waxbarasho",

    studentsRecordsAvailable:
      "diiwaanno arday ayaa hadda laga heli karaa nidaamka.",
    noStudentRecords:
      "Hadda ma jiraan diiwaanno arday oo la heli karo.",

    currentAttendanceRateText:
      "Heerka xaadiritaanka hadda waa",

    academicPerformanceDisplayed:
      "Xogta waxqabadka waxbarashada waxaa lagu soo bandhigayaa iyadoo la adeegsanayo xogta hadda ee database-ka.",

    outstandingRecords: "Diiwaannada U Baahan Feejignaan",
    feeRecordsRequiringAttention:
      "Diiwaannada lacagaha u baahan fiiro gaar ah",

    records: "diiwaan",
    pendingAmount: "Lacagta Dhiman",
    outstandingStudentFeeRecords:
      "Diiwaannada lacagaha ardayda ee dhiman",

    academicYear: "Sannadka Waxbarashada",
    currentDashboardReportingYear:
      "Sannadka hadda ee dashboard-ku ka warbixinayo",

    todaysSchedule: "Jadwalka Maanta",
    currentAcademicSchedule:
      "Jadwalka waxbarashada ee maanta",

    noScheduleToday:
      "Ma jiro jadwal maanta la heli karo",

    recentActivity: "Dhaqdhaqaaqii Ugu Dambeeyay",
    latestSystemActivity:
      "Dhaqdhaqaaqii ugu dambeeyay ee nidaamka",

    noRecentActivity:
      "Ma jiro dhaqdhaqaaq dhowaan dhacay",
  },

  am: {
    registrationCenter: "የምዝገባ ማዕከል",
    studentRecordsAcademicRegistry:
      "የተማሪዎች መዝገብ እና የትምህርት መዝገብ ቤት",
    studentRecordsAcademicRegistryDesc:
      "የተማሪ መዝገቦች፣ የትምህርት መዋቅር እና የምዝገባ አጠቃላይ እይታ",
    recordsActive: "መዝገቦች ንቁ ናቸው",

    students: "ተማሪዎች",
    registeredStudents: "የተመዘገቡ ተማሪዎች",
    teachers: "መምህራን",
    teachingStaff: "የማስተማር ሰራተኞች",
    classes: "ክፍሎች",
    academicClasses: "የትምህርት ክፍሎች",
    branches: "ቅርንጫፎች",
    schoolBranches: "የትምህርት ቤት ቅርንጫፎች",

    recordsOverview: "የመዝገቦች አጠቃላይ እይታ",
    currentAcademicStudentRecords:
      "የአሁኑ የተማሪዎች እና የትምህርት መዝገቦች",

    studentsCurrentlyRegistered:
      "በአሁኑ ጊዜ በስርዓቱ የተመዘገቡ ተማሪዎች",

    academicStructure: "የትምህርት መዋቅር",
    classesCurrentlyAvailable:
      "በአሁኑ ጊዜ የሚገኙ ክፍሎች",

    teachersConnected:
      "ከስርዓቱ ጋር የተገናኙ መምህራን",

    attendance: "መገኘት",
    currentAttendanceRate:
      "የአሁኑ የመገኘት መጠን",

    registrationStatus: "የምዝገባ ሁኔታ",
    currentStudentRecordHealth:
      "የተማሪ መዝገብ የአሁኑ ሁኔታ",

    registeredStudentsLabel: "የተመዘገቡ ተማሪዎች",
    attendanceRate: "የመገኘት መጠን",

    academicPerformance: "የትምህርት አፈጻጸም",
    academicPerformanceRecords:
      "የትምህርት አፈጻጸም መዝገቦች ለ",

    noAcademicPerformance:
      "ምንም የትምህርት አፈጻጸም መረጃ የለም",

    registrarInsights: "የመዝገብ ቤት ግንዛቤዎች",
    importantRecordAcademicObservations:
      "አስፈላጊ የመዝገብ እና የትምህርት ምልከታዎች",

    studentRecords: "የተማሪ መዝገቦች",
    attendanceInsight: "መገኘት",
    academic: "ትምህርት",

    studentsRecordsAvailable:
      "የተማሪ መዝገቦች በአሁኑ ጊዜ በስርዓቱ ውስጥ ይገኛሉ።",
    noStudentRecords:
      "በአሁኑ ጊዜ የተማሪ መዝገቦች የሉም።",

    currentAttendanceRateText:
      "የአሁኑ የመገኘት መጠን",

    academicPerformanceDisplayed:
      "የትምህርት አፈጻጸም መረጃ የአሁኑን የዳታቤዝ መረጃ በመጠቀም ይታያል።",

    outstandingRecords: "ትኩረት የሚፈልጉ መዝገቦች",
    feeRecordsRequiringAttention:
      "ትኩረት የሚፈልጉ የክፍያ መዝገቦች",

    records: "መዝገቦች",
    pendingAmount: "ያልተከፈለ መጠን",
    outstandingStudentFeeRecords:
      "ያልተከፈሉ የተማሪ ክፍያ መዝገቦች",

    academicYear: "የትምህርት ዓመት",
    currentDashboardReportingYear:
      "የአሁኑ የዳሽቦርድ ሪፖርት ዓመት",

    todaysSchedule: "የዛሬ መርሃ ግብር",
    currentAcademicSchedule:
      "የአሁኑ የትምህርት መርሃ ግብር",

    noScheduleToday:
      "ለዛሬ ምንም መርሃ ግብር የለም",

    recentActivity: "የቅርብ ጊዜ እንቅስቃሴ",
    latestSystemActivity:
      "የቅርብ ጊዜ የስርዓት እንቅስቃሴ",

    noRecentActivity:
      "በቅርብ ጊዜ ምንም እንቅስቃሴ የለም",
  },
} as const;


/*
 * ============================================================
 * ANIMATION SYSTEM
 * ============================================================
 */

const pageVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },
};

const cardHover = {
  y: -4,
  scale: 1.01,
  transition: {
    duration: 0.2,
    ease: "easeOut",
  },
};


/*
 * ============================================================
 * GLOW CARD COMPONENT
 * ============================================================
 */

interface GlowCardProps {
  children: React.ReactNode;
  darkMode: boolean;
  className?: string;
  glow?: "blue" | "green" | "purple" | "orange";
}

const GlowCard = ({
  children,
  darkMode,
  className = "",
  glow = "blue",
}: GlowCardProps) => {
  const glowClasses = {
    blue: darkMode
      ? "hover:border-blue-500/40 hover:shadow-[0_0_35px_rgba(59,130,246,0.12)]"
      : "hover:border-blue-300 hover:shadow-[0_10px_35px_rgba(59,130,246,0.10)]",

    green: darkMode
      ? "hover:border-green-500/40 hover:shadow-[0_0_35px_rgba(34,197,94,0.12)]"
      : "hover:border-green-300 hover:shadow-[0_10px_35px_rgba(34,197,94,0.10)]",

    purple: darkMode
      ? "hover:border-purple-500/40 hover:shadow-[0_0_35px_rgba(168,85,247,0.12)]"
      : "hover:border-purple-300 hover:shadow-[0_10px_35px_rgba(168,85,247,0.10)]",

    orange: darkMode
      ? "hover:border-orange-500/40 hover:shadow-[0_0_35px_rgba(249,115,22,0.12)]"
      : "hover:border-orange-300 hover:shadow-[0_10px_35px_rgba(249,115,22,0.10)]",
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={cardHover}
      className={`
        relative
        rounded-3xl
        transition-all
        duration-300
        ${glowClasses[glow]}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};


export default function RegistrarDashboard({
  t,
  darkMode,
  currentUser,

  dbStats,

  selectedYear,
  setSelectedYear,

  branchesList,

  academicPerformanceData,
  todaySchedule,
  liveActivities,

  loadingMetrics,
  loadingAcademic,
  loadingSchedule,
  loadingActivity,

  aiAcademicDesc,
  aiAttendanceDesc,
}: RegistrarDashboardProps) {

  /*
   * ============================================================
   * APP CONTEXT
   * ============================================================
   */

  const appContext = useApp();

  /*
   * We support common AppContext language values:
   *
   * "en"
   * "english"
   *
   * "so"
   * "somali"
   *
   * "am"
   * "amharic"
   */

  const rawLanguage =
    appContext?.language ||
    "en";

  const language =
    rawLanguage === "somali"
      ? "so"
      : rawLanguage === "amharic"
      ? "am"
      : rawLanguage === "english"
      ? "en"
      : rawLanguage === "so"
      ? "so"
      : rawLanguage === "am"
      ? "am"
      : "en";

  const tr =
    translations[
      language as keyof typeof translations
    ] || translations.en;


  /*
   * ============================================================
   * TRANSLATION HELPER
   *
   * AppContext can still provide t().
   *
   * Priority:
   *
   * 1. AppContext t
   * 2. Local translations
   */

  const translate = (
    key: keyof typeof translations.en,
    fallback?: string
  ) => {
    try {
      if (
        typeof appContext?.t === "function"
      ) {
        const result =
          appContext.t(key);

        if (
          result &&
          result !== key
        ) {
          return result;
        }
      }
    } catch {
      // fallback below
    }

    return (
      tr[key] ??
      fallback ??
      translations.en[key]
    );
  };


  /*
   * ============================================================
   * DESIGN SYSTEM
   * ============================================================
   */

  const cardClass = `
    rounded-3xl border shadow-sm
    transition-all duration-300
    ${
      darkMode
        ? "bg-[#0B1120] border-blue-500/15"
        : "bg-white border-slate-200"
    }
  `;

  const softCardClass = `
    rounded-2xl border
    transition-all duration-300
    ${
      darkMode
        ? "bg-slate-900/50 border-slate-800"
        : "bg-slate-50 border-slate-200"
    }
  `;

  const sectionClass = `
    p-6 rounded-3xl border shadow-sm
    relative overflow-hidden
    transition-all duration-300
    ${
      darkMode
        ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
        : "bg-blue-50/40 border-blue-200"
    }
  `;


  /*
   * ============================================================
   * DATABASE VALUES
   * ============================================================
   */

  const studentsCount = Number(
    dbStats?.studentsCount ??
      dbStats?.students ??
      0
  );

  const teachersCount = Number(
    dbStats?.teachersCount ??
      dbStats?.teachers ??
      0
  );

  const classesCount = Number(
    dbStats?.activeClassesCount ??
      dbStats?.classesCount ??
      0
  );

  const attendanceRate = Math.min(
    100,
    Math.max(
      0,
      Number(
        dbStats?.attendanceRate ??
          0
      )
    )
  );

  const pendingFees = Number(
    dbStats?.pendingFees ?? 0
  );

  const pendingFeesCount = Number(
    dbStats?.pendingFeesCount ?? 0
  );

  const branchCount =
    branchesList?.length ?? 0;


  /*
   * ============================================================
   * SCHOOL / BRANCH
   * ============================================================
   */

  const schoolName =
    currentUser?.school ||
    "School";

  const branchName =
    currentUser?.branchName ||
    currentUser?.branch_name ||
    "Current Branch";


  /*
   * ============================================================
   * SAFE HELPERS
   * ============================================================
   */

  const formatNumber = (
    value: number
  ) =>
    value.toLocaleString();

  const formatCurrency = (
    value: number
  ) =>
    `ETB ${value.toLocaleString()}`;


  /*
   * ============================================================
   * MAIN UI
   * ============================================================
   */

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >

      {/* ======================================================
          1. REGISTRATION CENTER
      ====================================================== */}

      <motion.section
        variants={itemVariants}
        className={`
          p-6 rounded-3xl border shadow-xl
          relative overflow-hidden
          transition-all duration-500
          ${
            darkMode
              ? "bg-gradient-to-br from-[#0B1120] to-[#040812] border-blue-500/30 shadow-[0_0_40px_rgba(59,130,246,0.08)]"
              : "bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-[0_10px_40px_rgba(59,130,246,0.06)]"
          }
        `}
      >

        {/* Background glow */}

        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            opacity: [0.35, 0.55, 0.35],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="
            absolute top-0 right-0
            w-96 h-96
            bg-blue-500/10
            rounded-full
            blur-3xl
            pointer-events-none
          "
        />

        <motion.div
          animate={{
            x: [0, 20, 0],
            y: [0, -10, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="
            absolute bottom-0 left-1/3
            w-48 h-48
            bg-cyan-500/5
            rounded-full
            blur-3xl
            pointer-events-none
          "
        />

        <div className="relative z-10">

          {/* Header */}

          <div
            className="
              flex flex-col
              md:flex-row
              md:items-center
              justify-between
              gap-4
              mb-6
            "
          >

            <div>

              <div className="flex items-center gap-2 mb-1">

                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 0 rgba(59,130,246,0)",
                      "0 0 20px rgba(59,130,246,0.25)",
                      "0 0 0 rgba(59,130,246,0)",
                    ],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                  }}
                  className="
                    w-8 h-8
                    rounded-xl
                    bg-blue-500/10
                    text-blue-500
                    flex items-center justify-center
                  "
                >
                  <ClipboardList size={16} />
                </motion.div>

                <span
                  className="
                    text-xs
                    font-black
                    uppercase
                    tracking-wider
                    text-blue-500
                  "
                >
                  {translate(
                    "registrationCenter"
                  )}
                </span>

              </div>

              <h2 className="text-lg font-black">
                {translate(
                  "studentRecordsAcademicRegistry"
                )}
              </h2>

              <p className="text-xs text-slate-400 mt-1">
                {schoolName}
                {branchName !== "Current Branch"
                  ? ` • ${branchName}`
                  : ""}
              </p>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "studentRecordsAcademicRegistryDesc"
                )}
              </p>

            </div>


            {/* System status */}

            <motion.div
              whileHover={{
                scale: 1.03,
              }}
              className="
                flex items-center gap-2
                px-3 py-2
                rounded-xl
                bg-green-500/10
                border border-green-500/20
                shadow-[0_0_20px_rgba(34,197,94,0.06)]
              "
            >

              <span
                className="
                  w-2 h-2
                  rounded-full
                  bg-green-500
                  animate-pulse
                "
              />

              <span className="text-xs font-bold text-green-500">
                {translate(
                  "recordsActive"
                )}
              </span>

            </motion.div>

          </div>


          {/* ==================================================
              PRIMARY KPI CARDS
          ================================================== */}

          <motion.div
            variants={pageVariants}
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              lg:grid-cols-4
              gap-4
            "
          >

            {/* Students */}

            <GlowCard
              darkMode={darkMode}
              glow="blue"
            >
              <StatCard
                title={translate(
                  "students"
                )}
                value={formatNumber(
                  studentsCount
                )}
                subtitle={translate(
                  "registeredStudents"
                )}
                icon={GraduationCap}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-blue-500/10 text-blue-500"
              />
            </GlowCard>


            {/* Teachers */}

            <GlowCard
              darkMode={darkMode}
              glow="purple"
            >
              <StatCard
                title={translate(
                  "teachers"
                )}
                value={formatNumber(
                  teachersCount
                )}
                subtitle={translate(
                  "teachingStaff"
                )}
                icon={Users}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-purple-500/10 text-purple-500"
              />
            </GlowCard>


            {/* Classes */}

            <GlowCard
              darkMode={darkMode}
              glow="green"
            >
              <StatCard
                title={translate(
                  "classes"
                )}
                value={formatNumber(
                  classesCount
                )}
                subtitle={translate(
                  "academicClasses"
                )}
                icon={BookOpen}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-green-500/10 text-green-500"
              />
            </GlowCard>


            {/* Branches */}

            <GlowCard
              darkMode={darkMode}
              glow="orange"
            >
              <StatCard
                title={translate(
                  "branches"
                )}
                value={formatNumber(
                  branchCount
                )}
                subtitle={translate(
                  "schoolBranches"
                )}
                icon={Building2}
                darkMode={darkMode}
                loading={false}
                iconClassName="bg-orange-500/10 text-orange-500"
              />
            </GlowCard>

          </motion.div>

        </div>

      </motion.section>


      {/* ======================================================
          2. RECORDS OVERVIEW
      ====================================================== */}

      <motion.section
        variants={itemVariants}
        className={sectionClass}
      >

        <motion.div
          whileHover={{
            x: 3,
          }}
          className="flex items-center gap-2 mb-4"
        >

          <BarChart3
            size={17}
            className="text-blue-500"
          />

          <div>

            <h2 className="text-base font-black">
              {translate(
                "recordsOverview"
              )}
            </h2>

            <p className="text-xs text-slate-400">
              {translate(
                "currentAcademicStudentRecords"
              )}
            </p>

          </div>

        </motion.div>


        <motion.div
          variants={pageVariants}
          className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-4
          "
        >

          {/* Students */}

          <GlowCard
            darkMode={darkMode}
            glow="blue"
          >
            <div
              className={`${cardClass} p-5 h-full`}
            >

              <div className="flex items-center justify-between mb-4">

                <motion.div
                  whileHover={{
                    rotate: 5,
                    scale: 1.08,
                  }}
                  className="
                    w-9 h-9
                    rounded-xl
                    bg-blue-500/10
                    text-blue-500
                    flex items-center justify-center
                  "
                >
                  <GraduationCap size={17} />
                </motion.div>

                <span
                  className="
                    text-[10px]
                    uppercase
                    tracking-wider
                    font-bold
                    text-slate-400
                  "
                >
                  {translate(
                    "students"
                  )}
                </span>

              </div>

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.5,
                }}
                className="text-2xl font-black"
              >
                {formatNumber(
                  studentsCount
                )}
              </motion.div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "studentsCurrentlyRegistered"
                )}
              </p>

            </div>
          </GlowCard>


          {/* Academic structure */}

          <GlowCard
            darkMode={darkMode}
            glow="green"
          >
            <div
              className={`${cardClass} p-5 h-full`}
            >

              <div className="flex items-center justify-between mb-4">

                <motion.div
                  whileHover={{
                    rotate: -5,
                    scale: 1.08,
                  }}
                  className="
                    w-9 h-9
                    rounded-xl
                    bg-green-500/10
                    text-green-500
                    flex items-center justify-center
                  "
                >
                  <BookOpen size={17} />
                </motion.div>

                <span
                  className="
                    text-[10px]
                    uppercase
                    tracking-wider
                    font-bold
                    text-slate-400
                  "
                >
                  {translate(
                    "academicStructure"
                  )}
                </span>

              </div>

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.5,
                  delay: 0.08,
                }}
                className="text-2xl font-black"
              >
                {formatNumber(
                  classesCount
                )}
              </motion.div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "classesCurrentlyAvailable"
                )}
              </p>

            </div>
          </GlowCard>


          {/* Teachers */}

          <GlowCard
            darkMode={darkMode}
            glow="purple"
          >
            <div
              className={`${cardClass} p-5 h-full`}
            >

              <div className="flex items-center justify-between mb-4">

                <motion.div
                  whileHover={{
                    rotate: 5,
                    scale: 1.08,
                  }}
                  className="
                    w-9 h-9
                    rounded-xl
                    bg-purple-500/10
                    text-purple-500
                    flex items-center justify-center
                  "
                >
                  <Users size={17} />
                </motion.div>

                <span
                  className="
                    text-[10px]
                    uppercase
                    tracking-wider
                    font-bold
                    text-slate-400
                  "
                >
                  {translate(
                    "teachers"
                  )}
                </span>

              </div>

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.8,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.5,
                  delay: 0.12,
                }}
                className="text-2xl font-black"
              >
                {formatNumber(
                  teachersCount
                )}
              </motion.div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "teachersConnected"
                )}
              </p>

            </div>
          </GlowCard>

        </motion.div>

      </motion.section>


      {/* ======================================================
          3. ATTENDANCE + REGISTRATION HEALTH
      ====================================================== */}

      <motion.div
        variants={itemVariants}
        className={`
          p-6 rounded-3xl border shadow-sm
          relative overflow-hidden
          ${
            darkMode
              ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-50/40 border-blue-200"
          }
        `}
      >

        <motion.div
          animate={{
            opacity: [0.2, 0.45, 0.2],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
          }}
          className="
            absolute -right-20 -top-20
            w-64 h-64
            rounded-full
            bg-blue-500/10
            blur-3xl
            pointer-events-none
          "
        />

        <section
          className="
            relative z-10
            grid
            grid-cols-1
            lg:grid-cols-3
            gap-6
          "
        >

          {/* Attendance chart */}

          <GlowCard
            darkMode={darkMode}
            glow="green"
          >
            <div
              className={`${cardClass} p-6 h-full`}
            >

              <div className="flex items-center justify-between">

                <div>

                  <h2 className="text-base font-black">
                    {translate(
                      "attendance"
                    )}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {translate(
                      "currentAttendanceRate"
                    )}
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
          </GlowCard>


          {/* Registration health */}

          <GlowCard
            darkMode={darkMode}
            glow="blue"
            className="lg:col-span-2"
          >
            <div
              className={`
                ${cardClass}
                p-6
                h-full
              `}
            >

              <div className="flex items-center gap-2 mb-5">

                <Activity
                  size={17}
                  className="text-blue-500"
                />

                <div>

                  <h2 className="text-base font-black">
                    {translate(
                      "registrationStatus"
                    )}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {translate(
                      "currentStudentRecordHealth"
                    )}
                  </p>

                </div>

              </div>


              <motion.div
                variants={pageVariants}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >

                {/* Students */}

                <motion.div
                  variants={itemVariants}
                  whileHover={{
                    y: -3,
                  }}
                  className={`
                    p-5
                    rounded-2xl
                    border
                    transition-all
                    duration-300
                    ${
                      darkMode
                        ? "bg-blue-500/5 border-blue-500/10 hover:border-blue-500/30 hover:shadow-[0_0_25px_rgba(59,130,246,0.10)]"
                        : "bg-blue-50 border-blue-100 hover:border-blue-200"
                    }
                  `}
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <span className="text-xs text-slate-400">
                        {translate(
                          "registeredStudentsLabel"
                        )}
                      </span>

                      <h3 className="text-2xl font-black text-blue-500 mt-1">
                        {formatNumber(
                          studentsCount
                        )}
                      </h3>

                    </div>

                    <GraduationCap
                      size={20}
                      className="text-blue-500"
                    />

                  </div>

                </motion.div>


                {/* Attendance */}

                <motion.div
                  variants={itemVariants}
                  whileHover={{
                    y: -3,
                  }}
                  className={`
                    p-5
                    rounded-2xl
                    border
                    transition-all
                    duration-300
                    ${
                      darkMode
                        ? "bg-green-500/5 border-green-500/10 hover:border-green-500/30 hover:shadow-[0_0_25px_rgba(34,197,94,0.10)]"
                        : "bg-green-50 border-green-100 hover:border-green-200"
                    }
                  `}
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <span className="text-xs text-slate-400">
                        {translate(
                          "attendanceRate"
                        )}
                      </span>

                      <h3 className="text-2xl font-black text-green-500 mt-1">
                        {attendanceRate}%
                      </h3>

                    </div>

                    <CheckCircle2
                      size={20}
                      className="text-green-500"
                    />

                  </div>

                </motion.div>

              </motion.div>

            </div>
          </GlowCard>

        </section>

      </motion.div>


      {/* ======================================================
          4. ACADEMIC PERFORMANCE
      ====================================================== */}

      <motion.section
        variants={itemVariants}
      >

        <GlowCard
          darkMode={darkMode}
          glow="blue"
        >
          <AcademicChart
            data={
              academicPerformanceData
            }
            loading={
              loadingAcademic
            }
            darkMode={darkMode}
            title={translate(
              "academicPerformance"
            )}
            subtitle={`${translate(
              "academicPerformanceRecords"
            )} ${selectedYear}`}
            noDataText={translate(
              "noAcademicPerformance"
            )}
          />
        </GlowCard>

      </motion.section>


      {/* ======================================================
          5. REGISTRAR INSIGHTS
      ====================================================== */}

      <motion.section
        variants={itemVariants}
        className={sectionClass}
      >

        <div className="flex items-center gap-2 mb-4">

          <motion.div
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          >
            <Sparkles
              size={17}
              className="text-blue-500"
            />
          </motion.div>

          <div>

            <h2 className="text-base font-black">
              {translate(
                "registrarInsights"
              )}
            </h2>

            <p className="text-xs text-slate-400">
              {translate(
                "importantRecordAcademicObservations"
              )}
            </p>

          </div>

        </div>


        <motion.div
          variants={pageVariants}
          className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-4
          "
        >

          {/* Student records */}

          <GlowCard
            darkMode={darkMode}
            glow="blue"
          >
            <div
              className={`${softCardClass} p-5 h-full`}
            >

              <div className="flex items-center gap-2 mb-3">

                <div
                  className="
                    w-8 h-8
                    rounded-xl
                    bg-blue-500/10
                    text-blue-500
                    flex items-center justify-center
                  "
                >
                  <GraduationCap size={15} />
                </div>

                <span className="text-xs font-black">
                  {translate(
                    "studentRecords"
                  )}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {studentsCount > 0
                  ? `${formatNumber(
                      studentsCount
                    )} ${translate(
                      "studentsRecordsAvailable"
                    )}`
                  : translate(
                      "noStudentRecords"
                    )}

              </p>

            </div>
          </GlowCard>


          {/* Attendance */}

          <GlowCard
            darkMode={darkMode}
            glow="green"
          >
            <div
              className={`${softCardClass} p-5 h-full`}
            >

              <div className="flex items-center gap-2 mb-3">

                <div
                  className="
                    w-8 h-8
                    rounded-xl
                    bg-green-500/10
                    text-green-500
                    flex items-center justify-center
                  "
                >
                  <CheckCircle2 size={15} />
                </div>

                <span className="text-xs font-black">
                  {translate(
                    "attendanceInsight"
                  )}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {aiAttendanceDesc ||
                  `${translate(
                    "currentAttendanceRateText"
                  )} ${attendanceRate}%.`}

              </p>

            </div>
          </GlowCard>


          {/* Academic */}

          <GlowCard
            darkMode={darkMode}
            glow="purple"
          >
            <div
              className={`${softCardClass} p-5 h-full`}
            >

              <div className="flex items-center gap-2 mb-3">

                <div
                  className="
                    w-8 h-8
                    rounded-xl
                    bg-purple-500/10
                    text-purple-500
                    flex items-center justify-center
                  "
                >
                  <BarChart3 size={15} />
                </div>

                <span className="text-xs font-black">
                  {translate(
                    "academic"
                  )}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {aiAcademicDesc ||
                  translate(
                    "academicPerformanceDisplayed"
                  )}

              </p>

            </div>
          </GlowCard>

        </motion.div>

      </motion.section>


      {/* ======================================================
          6. OUTSTANDING FEE RECORDS
      ====================================================== */}

      <GlowCard
        darkMode={darkMode}
        glow="orange"
      >

        <section
          className={`${cardClass} p-6`}
        >

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <AlertCircle
                  size={17}
                  className="text-orange-500"
                />

                <h2 className="text-base font-black">
                  {translate(
                    "outstandingRecords"
                  )}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "feeRecordsRequiringAttention"
                )}
              </p>

            </div>

            <motion.span
              animate={{
                opacity:
                  pendingFeesCount > 0
                    ? [1, 0.55, 1]
                    : 1,
              }}
              transition={{
                duration: 2,
                repeat:
                  pendingFeesCount > 0
                    ? Infinity
                    : 0,
              }}
              className="text-xs font-black text-orange-500"
            >
              {formatNumber(
                pendingFeesCount
              )}{" "}
              {translate(
                "records"
              )}
            </motion.span>

          </div>


          <motion.div
            variants={pageVariants}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >

            {/* Pending amount */}

            <motion.div
              variants={itemVariants}
              whileHover={{
                y: -3,
              }}
              className={`
                p-5
                rounded-2xl
                border
                transition-all
                duration-300
                ${
                  darkMode
                    ? "bg-orange-500/5 border-orange-500/10 hover:border-orange-500/30 hover:shadow-[0_0_25px_rgba(249,115,22,0.10)]"
                    : "bg-orange-50 border-orange-100 hover:border-orange-200"
                }
              `}
            >

              <span className="text-xs text-slate-400">
                {translate(
                  "pendingAmount"
                )}
              </span>

              <h3 className="text-2xl font-black text-orange-500 mt-1">
                {formatCurrency(
                  pendingFees
                )}
              </h3>

              <p className="text-[11px] text-slate-400 mt-2">
                {translate(
                  "outstandingStudentFeeRecords"
                )}
              </p>

            </motion.div>


            {/* Academic year */}

            <motion.div
              variants={itemVariants}
              whileHover={{
                y: -3,
              }}
              className={`
                p-5
                rounded-2xl
                border
                transition-all
                duration-300
                ${
                  darkMode
                    ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/20 hover:shadow-[0_0_25px_rgba(59,130,246,0.08)]"
                    : "bg-slate-50 border-slate-200 hover:border-blue-200"
                }
              `}
            >

              <span className="text-xs text-slate-400">
                {translate(
                  "academicYear"
                )}
              </span>

              <h3 className="text-2xl font-black mt-1">
                {selectedYear}
              </h3>

              <p className="text-[11px] text-slate-400 mt-2">
                {translate(
                  "currentDashboardReportingYear"
                )}
              </p>

            </motion.div>

          </motion.div>

        </section>

      </GlowCard>


      {/* ======================================================
          7. TODAY'S SCHEDULE
      ====================================================== */}

      <GlowCard
        darkMode={darkMode}
        glow="blue"
      >

        <section
          className={`${cardClass} p-6`}
        >

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <CalendarDays
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {translate(
                    "todaysSchedule"
                  )}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "currentAcademicSchedule"
                )}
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

            <motion.div
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="py-8 text-center"
            >

              <CalendarDays
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="text-sm font-bold text-slate-400">
                {translate(
                  "noScheduleToday"
                )}
              </p>

            </motion.div>

          ) : (

            <motion.div
              variants={pageVariants}
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-3
              "
            >

              {todaySchedule.map(
                (
                  item: any,
                  index: number
                ) => (

                  <motion.div
                    key={`${item.time}-${index}`}
                    variants={itemVariants}
                    whileHover={{
                      x: 4,
                      scale: 1.01,
                    }}
                    className={`
                      p-4
                      rounded-2xl
                      border
                      flex
                      items-center
                      gap-4
                      transition-all
                      duration-300
                      ${
                        darkMode
                          ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/25 hover:shadow-[0_0_25px_rgba(59,130,246,0.08)]"
                          : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-md"
                      }
                    `}
                  >

                    <motion.div
                      whileHover={{
                        rotate: 5,
                        scale: 1.08,
                      }}
                      className="
                        w-11 h-11
                        rounded-xl
                        bg-blue-500/10
                        text-blue-500
                        flex items-center justify-center
                        shrink-0
                      "
                    >
                      <CalendarDays size={18} />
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

            </motion.div>

          )}

        </section>

      </GlowCard>


      {/* ======================================================
          8. LIVE ACTIVITY
      ====================================================== */}

      <GlowCard
        darkMode={darkMode}
        glow="blue"
      >

        <section
          className={`${cardClass} p-6`}
        >

          <div className="flex items-center justify-between mb-5">

            <div>

              <div className="flex items-center gap-2">

                <Activity
                  size={17}
                  className="text-blue-500"
                />

                <h2 className="text-base font-black">
                  {translate(
                    "recentActivity"
                  )}
                </h2>

              </div>

              <p className="text-xs text-slate-400 mt-1">
                {translate(
                  "latestSystemActivity"
                )}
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

            <motion.div
              initial={{
                opacity: 0,
                y: 10,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="py-8 text-center"
            >

              <Activity
                size={30}
                className="mx-auto mb-3 text-slate-600"
              />

              <p className="text-sm font-bold text-slate-400">
                {translate(
                  "noRecentActivity"
                )}
              </p>

            </motion.div>

          ) : (

            <motion.div
              variants={pageVariants}
              className="space-y-2"
            >

              {liveActivities.map(
                (
                  activity: any,
                  index: number
                ) => (

                  <motion.div
                    key={`${activity.time}-${index}`}
                    variants={itemVariants}
                    whileHover={{
                      x: 4,
                    }}
                    className={`
                      p-4
                      rounded-2xl
                      border
                      flex
                      items-center
                      gap-3
                      transition-all
                      duration-300
                      ${
                        darkMode
                          ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/25 hover:shadow-[0_0_20px_rgba(59,130,246,0.07)]"
                          : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-sm"
                      }
                    `}
                  >

                    <motion.div
                      whileHover={{
                        scale: 1.1,
                        rotate: 5,
                      }}
                      className="
                        w-8 h-8
                        rounded-xl
                        bg-blue-500/10
                        text-blue-500
                        flex items-center justify-center
                        shrink-0
                      "
                    >
                      <Activity size={14} />
                    </motion.div>

                    <div className="flex-1 min-w-0">

                      <p className="text-xs font-semibold truncate">
                        {activity.text}
                      </p>

                      <span className="text-[10px] text-slate-400">
                        {activity.time}
                      </span>

                    </div>

                  </motion.div>

                )
              )}

            </motion.div>

          )}

        </section>

      </GlowCard>

    </motion.div>
  );
}