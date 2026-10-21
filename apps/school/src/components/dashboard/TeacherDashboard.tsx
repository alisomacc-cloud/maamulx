import React from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Loader2,
  Sparkles,
  Users,
} from "lucide-react";

import { motion } from "framer-motion";

import StatCard from "./shared/StatCard";
import AcademicChart from "./shared/AcademicChart";
import AttendanceChart from "./shared/AttendanceChart";

// ============================================================
// APP CONTEXT
// ============================================================

import { useApp } from "../../contexts/appContext";


// ============================================================
// PROPS
// ============================================================

interface TeacherDashboardProps {
  t: any;
  darkMode: boolean;
  currentUser: any;

  dbStats: any;

  selectedYear: string;
  setSelectedYear: (value: string) => void;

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


// ============================================================
// ANIMATION VARIANTS
// ============================================================

const containerVariants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};


const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 24,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};


const cardVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.98,
  },

  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};


const itemVariants = {
  hidden: {
    opacity: 0,
    x: -12,
  },

  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};


// ============================================================
// MAIN COMPONENT
// ============================================================

export default function TeacherDashboard({
  t,
  darkMode,
  currentUser,

  dbStats,

  selectedYear,
  setSelectedYear,

  academicPerformanceData,
  todaySchedule,
  liveActivities,

  loadingMetrics,
  loadingAcademic,
  loadingSchedule,
  loadingActivity,

  aiAcademicDesc,
  aiAttendanceDesc,
}: TeacherDashboardProps) {

  // ==========================================================
  // APP CONTEXT LANGUAGE
  // ==========================================================

  const app = useApp();

  const language =
    app?.language ??
    "en";


  // ==========================================================
  // LANGUAGE NORMALIZATION
  // Supports:
  // en / english
  // so / somali
  // am / amharic
  // ==========================================================

  const normalizedLanguage =
    String(language).toLowerCase();


  const isSomali =
    normalizedLanguage === "so" ||
    normalizedLanguage === "somali" ||
    normalizedLanguage.startsWith("so-");


  const isAmharic =
    normalizedLanguage === "am" ||
    normalizedLanguage === "amharic" ||
    normalizedLanguage.startsWith("am-");


  const isEnglish =
    !isSomali &&
    !isAmharic;


  // ==========================================================
  // TRANSLATIONS
  // ==========================================================

  const translations = {

    // ========================================================
    // ENGLISH
    // ========================================================

    en: {

      teacherCenter:
        "Teacher Center",

      teacherCenterDescription:
        "Academic performance, attendance and today's teaching schedule",

      academicSystemActive:
        "Academic System Active",

      students:
        "Students",

      studentsInBranch:
        "Students in your branch",

      classes:
        "Classes",

      academicClasses:
        "Academic classes",

      attendance:
        "Attendance",

      currentAttendanceRate:
        "Current attendance rate",

      academicYear:
        "Academic Year",

      currentReportingYear:
        "Current reporting year",

      currentStudentAttendance:
        "Current student attendance",

      teachingOverview:
        "Teaching Overview",

      currentAcademicWorkload:
        "Current academic workload",

      academicPerformance:
        "Academic Performance",

      studentAcademicPerformance:
        "Student academic performance for the selected year",

      noAcademicPerformance:
        "No academic performance data available",

      teachingInsights:
        "Teaching Insights",

      academicAttendanceObservations:
        "Academic and attendance observations",

      attendanceInsight:
        "Attendance",

      academicPerformanceInsight:
        "Academic Performance",

      studentOverview:
        "Student Overview",

      attendanceRateIs:
        "The current attendance rate is",

      academicPerformanceData:
        "Academic performance data is available in the performance chart above.",

      studentsRepresented:
        "students are currently represented in the dashboard data.",

      noStudentRecords:
        "No student records are currently available.",

      todayTeachingSchedule:
        "Today’s Teaching Schedule",

      classesActivitiesToday:
        "Classes and activities scheduled for today",

      noClassesToday:
        "No classes scheduled for today",

      recentActivity:
        "Recent Activity",

      latestAcademicSystemActivity:
        "Latest academic and system activity",

      noRecentActivity:
        "No recent activity",

      academicDashboardSynchronized:
        "Academic dashboard synchronized",

      latestAcademicAttendance:
        "Showing the latest available academic and attendance data",

      active:
        "Active",

      teachingSchedule:
        "Teaching Schedule",

      studentsShort:
        "Students",

      classesShort:
        "Classes",

    },


    // ========================================================
    // SOMALI
    // ========================================================

    so: {

      teacherCenter:
        "Xarunta Macallinka",

      teacherCenterDescription:
        "Waxqabadka waxbarashada, xaadiritaanka iyo jadwalka waxbaridda maanta",

      academicSystemActive:
        "Nidaamka Waxbarashadu Wuu Shaqaynayaa",

      students:
        "Arday",

      studentsInBranch:
        "Ardayda laantaada",

      classes:
        "Fasallo",

      academicClasses:
        "Fasallada waxbarashada",

      attendance:
        "Xaadiritaan",

      currentAttendanceRate:
        "Heerka xaadiritaanka hadda",

      academicYear:
        "Sannad Waxbarasho",

      currentReportingYear:
        "Sannadka waxbarashada hadda",

      currentStudentAttendance:
        "Xaadiritaanka ardayda hadda",

      teachingOverview:
        "Guudmarka Waxbaridda",

      currentAcademicWorkload:
        "Shaqada waxbarashada ee hadda",

      academicPerformance:
        "Waxqabadka Waxbarashada",

      studentAcademicPerformance:
        "Waxqabadka waxbarashada ardayda ee sannadka la doortay",

      noAcademicPerformance:
        "Ma jiro xog waxqabad waxbarasho oo la heli karo",

      teachingInsights:
        "Aragtiyo Waxbarid",

      academicAttendanceObservations:
        "Aragtiyo ku saabsan waxbarashada iyo xaadiritaanka",

      attendanceInsight:
        "Xaadiritaan",

      academicPerformanceInsight:
        "Waxqabadka Waxbarashada",

      studentOverview:
        "Guudmarka Ardayda",

      attendanceRateIs:
        "Heerka xaadiritaanka hadda waa",

      academicPerformanceData:
        "Xogta waxqabadka waxbarashada waxaa laga heli karaa jaantuska waxqabadka ee kore.",

      studentsRepresented:
        "arday ayaa hadda ku jira xogta dashboard-ka.",

      noStudentRecords:
        "Hadda ma jiraan xog arday oo la heli karo.",

      todayTeachingSchedule:
        "Jadwalka Waxbaridda Maanta",

      classesActivitiesToday:
        "Fasallada iyo hawlaha maanta loo qorsheeyay",

      noClassesToday:
        "Ma jiraan fasallo maanta loo qorsheeyay",

      recentActivity:
        "Hawlihii Ugu Dambeeyay",

      latestAcademicSystemActivity:
        "Hawlaha ugu dambeeyay ee waxbarashada iyo nidaamka",

      noRecentActivity:
        "Ma jiraan hawlo dhowaan dhacay",

      academicDashboardSynchronized:
        "Dashboard-ka waxbarashada waa la waafajiyay",

      latestAcademicAttendance:
        "Waxa la muujinayaa xogta ugu dambeysa ee waxbarashada iyo xaadiritaanka",

      active:
        "Firfircoon",

      teachingSchedule:
        "Jadwalka Waxbaridda",

      studentsShort:
        "Arday",

      classesShort:
        "Fasallo",

    },


    // ========================================================
    // AMHARIC
    // ========================================================

    am: {

      teacherCenter:
        "የመምህር ማዕከል",

      teacherCenterDescription:
        "የትምህርት አፈጻጸም፣ ክትትል እና የዛሬ የትምህርት መርሃ ግብር",

      academicSystemActive:
        "የትምህርት ስርዓቱ ንቁ ነው",

      students:
        "ተማሪዎች",

      studentsInBranch:
        "በቅርንጫፍዎ ያሉ ተማሪዎች",

      classes:
        "ክፍሎች",

      academicClasses:
        "የትምህርት ክፍሎች",

      attendance:
        "ክትትል",

      currentAttendanceRate:
        "የአሁኑ የክትትል መጠን",

      academicYear:
        "የትምህርት ዓመት",

      currentReportingYear:
        "የአሁኑ የሪፖርት ዓመት",

      currentStudentAttendance:
        "የተማሪዎች የአሁኑ ክትትል",

      teachingOverview:
        "የትምህርት አጠቃላይ እይታ",

      currentAcademicWorkload:
        "የአሁኑ የትምህርት የሥራ ጫና",

      academicPerformance:
        "የትምህርት አፈጻጸም",

      studentAcademicPerformance:
        "ለተመረጠው ዓመት የተማሪዎች የትምህርት አፈጻጸም",

      noAcademicPerformance:
        "ምንም የትምህርት አፈጻጸም መረጃ የለም",

      teachingInsights:
        "የትምህርት ግንዛቤዎች",

      academicAttendanceObservations:
        "የትምህርት እና የክትትል ምልከታዎች",

      attendanceInsight:
        "ክትትል",

      academicPerformanceInsight:
        "የትምህርት አፈጻጸም",

      studentOverview:
        "የተማሪዎች አጠቃላይ እይታ",

      attendanceRateIs:
        "የአሁኑ የክትትል መጠን",

      academicPerformanceData:
        "የትምህርት አፈጻጸም መረጃ ከላይ ባለው የአፈጻጸም ገበታ ላይ ይገኛል።",

      studentsRepresented:
        "ተማሪዎች በአሁኑ ጊዜ በdashboard መረጃ ውስጥ ተመዝግበዋል።",

      noStudentRecords:
        "በአሁኑ ጊዜ የተማሪ መዝገቦች የሉም።",

      todayTeachingSchedule:
        "የዛሬ የትምህርት መርሃ ግብር",

      classesActivitiesToday:
        "ለዛሬ የታቀዱ ክፍሎች እና እንቅስቃሴዎች",

      noClassesToday:
        "ለዛሬ የታቀዱ ክፍሎች የሉም",

      recentActivity:
        "የቅርብ ጊዜ እንቅስቃሴ",

      latestAcademicSystemActivity:
        "የቅርብ ጊዜ የትምህርት እና የስርዓት እንቅስቃሴ",

      noRecentActivity:
        "የቅርብ ጊዜ እንቅስቃሴ የለም",

      academicDashboardSynchronized:
        "የትምህርት dashboard ተመሳስሏል",

      latestAcademicAttendance:
        "የቅርብ ጊዜ የትምህርት እና የክትትል መረጃ እየታየ ነው",

      active:
        "ንቁ",

      teachingSchedule:
        "የትምህርት መርሃ ግብር",

      studentsShort:
        "ተማሪዎች",

      classesShort:
        "ክፍሎች",

    },

  };


  // ==========================================================
  // ACTIVE TRANSLATION
  // ==========================================================

  const tr =
    isSomali
      ? translations.so
      : isAmharic
        ? translations.am
        : translations.en;


  // ==========================================================
  // GLOW / ANIMATION CARD CLASSES
  // ==========================================================

  const cardClass = `
    rounded-3xl
    border
    shadow-sm
    transition-all
    duration-500
    ease-out
    ${
      darkMode
        ? "bg-[#0B1120] border-blue-500/15 hover:border-blue-500/40 hover:shadow-blue-500/10"
        : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-blue-500/10"
    }
  `;


  const softCardClass = `
    rounded-2xl
    border
    transition-all
    duration-500
    ease-out
    ${
      darkMode
        ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5"
        : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/5"
    }
  `;


  const glowCardClass = `
    transition-all
    duration-500
    ease-out
    ${
      darkMode
        ? "hover:shadow-2xl hover:shadow-blue-500/10"
        : "hover:shadow-2xl hover:shadow-blue-500/10"
    }
  `;


  // ==========================================================
  // DATABASE VALUES
  // ==========================================================

  const studentsCount = Number(
    dbStats?.studentsCount ?? 0
  );


  const teachersCount = Number(
    dbStats?.teachersCount ?? 0
  );


  const classesCount = Number(
    dbStats?.classesCount ?? 0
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


  const currentUserName =
    currentUser?.name ||
    currentUser?.username ||
    "Teacher";


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >


      {/* =====================================================
          1. TEACHER HEADER
      ===================================================== */}

      <motion.section
        variants={sectionVariants}
        className={`
          p-6
          rounded-3xl
          border
          shadow-xl
          relative
          overflow-hidden
          transition-all
          duration-500
          ${
            darkMode
              ? "bg-gradient-to-br from-[#0B1120] to-[#040812] border-blue-500/30 shadow-blue-500/5"
              : "bg-gradient-to-br from-white to-slate-50 border-slate-200 shadow-blue-500/5"
          }
        `}
      >

        {/* Main glow */}

        <motion.div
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
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.35, 0.65, 0.35],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />


        {/* Secondary glow */}

        <motion.div
          className="
            absolute
            -bottom-24
            -left-24
            w-72
            h-72
            bg-cyan-500/5
            rounded-full
            blur-3xl
            pointer-events-none
          "
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.25, 0.5, 0.25],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1,
          }}
        />


        <div className="relative z-10">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

            <div>

              <div className="flex items-center gap-2 mb-1">

                <motion.div
                  className="
                    w-8
                    h-8
                    rounded-xl
                    bg-blue-500/10
                    text-blue-500
                    flex
                    items-center
                    justify-center
                    shadow-lg
                    shadow-blue-500/10
                  "
                  whileHover={{
                    scale: 1.12,
                    rotate: 5,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 15,
                  }}
                >
                  <BookOpen size={16} />
                </motion.div>


                <span className="text-xs font-black uppercase tracking-wider text-blue-500">
                  {tr.teacherCenter}
                </span>

              </div>


              <p className="text-xs text-slate-400 mt-1">
                {tr.teacherCenterDescription}
              </p>

            </div>


            {/* STATUS */}

            <motion.div
              className="
                flex
                items-center
                gap-2
                px-3
                py-2
                rounded-xl
                bg-green-500/10
                border
                border-green-500/20
                shadow-lg
                shadow-green-500/5
              "
              whileHover={{
                scale: 1.04,
              }}
            >

              <motion.span
                className="w-2 h-2 rounded-full bg-green-500"
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [1, 0.55, 1],
                }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                }}
              />

              <span className="text-xs font-bold text-green-500">
                {tr.academicSystemActive}
              </span>

            </motion.div>

          </div>


          {/* =================================================
              PRIMARY TEACHER KPIs
          ================================================= */}

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            variants={containerVariants}
          >

            {/* STUDENTS */}

            <motion.div
              variants={cardVariants}
              className={glowCardClass}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <StatCard
                title={tr.students}
                value={studentsCount.toLocaleString()}
                subtitle={tr.studentsInBranch}
                icon={GraduationCap}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-blue-500/10 text-blue-500"
              />

            </motion.div>


            {/* CLASSES */}

            <motion.div
              variants={cardVariants}
              className={glowCardClass}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <StatCard
                title={tr.classes}
                value={classesCount.toLocaleString()}
                subtitle={tr.academicClasses}
                icon={BookOpen}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-purple-500/10 text-purple-500"
              />

            </motion.div>


            {/* ATTENDANCE */}

            <motion.div
              variants={cardVariants}
              className={glowCardClass}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <StatCard
                title={tr.attendance}
                value={`${attendanceRate}%`}
                subtitle={tr.currentAttendanceRate}
                icon={CheckCircle2}
                darkMode={darkMode}
                loading={loadingMetrics}
                iconClassName="bg-green-500/10 text-green-500"
                valueClassName="text-green-500"
              />

            </motion.div>


            {/* YEAR */}

            <motion.div
              variants={cardVariants}
              className={glowCardClass}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <StatCard
                title={tr.academicYear}
                value={selectedYear}
                subtitle={tr.currentReportingYear}
                icon={CalendarDays}
                darkMode={darkMode}
                loading={false}
                iconClassName="bg-orange-500/10 text-orange-500"
              />

            </motion.div>

          </motion.div>

        </div>

      </motion.section>


      {/* =====================================================
          2. ATTENDANCE + ACADEMIC QUICK VIEW
      ===================================================== */}

      <motion.div
        variants={sectionVariants}
        className={`
          p-6
          rounded-3xl
          border
          shadow-sm
          relative
          overflow-hidden
          transition-all
          duration-500
          ${
            darkMode
              ? "bg-gradient-to-r from-blue-950/20 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-50 border-blue-200"
          }
        `}
      >

        <motion.div
          className="
            absolute
            top-0
            right-0
            w-72
            h-72
            rounded-full
            bg-blue-500/5
            blur-3xl
            pointer-events-none
          "
          animate={{
            scale: [1, 1.12, 1],
            opacity: [0.25, 0.5, 0.25],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />


        <section className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ATTENDANCE */}

          <motion.div
            className={`${cardClass} p-6`}
            variants={cardVariants}
            whileHover={{
              y: -4,
              boxShadow: darkMode
                ? "0 20px 45px rgba(59,130,246,0.10)"
                : "0 20px 45px rgba(59,130,246,0.08)",
            }}
          >

            <div className="flex items-center justify-between">

              <div>

                <h2 className="text-base font-black">
                  {tr.attendance}
                </h2>

                <p className="text-xs text-slate-400">
                  {tr.currentStudentAttendance}
                </p>

              </div>

              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <CheckCircle2
                  size={17}
                  className="text-green-500"
                />
              </motion.div>

            </div>


            <AttendanceChart
              rate={attendanceRate}
              loading={loadingMetrics}
              darkMode={darkMode}
            />

          </motion.div>


          {/* TEACHING OVERVIEW */}

          <div className="lg:col-span-2">

            <motion.div
              className={`${cardClass} p-6 h-full`}
              variants={cardVariants}
              whileHover={{
                y: -4,
                boxShadow: darkMode
                  ? "0 20px 45px rgba(59,130,246,0.10)"
                  : "0 20px 45px rgba(59,130,246,0.08)",
              }}
            >

              <div className="flex items-center gap-2 mb-5">

                <motion.div
                  animate={{
                    rotate: [0, 3, -3, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <BarChart3
                    size={17}
                    className="text-blue-500"
                  />
                </motion.div>

                <div>

                  <h2 className="text-base font-black">
                    {tr.teachingOverview}
                  </h2>

                  <p className="text-xs text-slate-400">
                    {tr.currentAcademicWorkload}
                  </p>

                </div>

              </div>


              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                variants={containerVariants}
              >

                {/* STUDENTS */}

                <motion.div
                  variants={cardVariants}
                  whileHover={{
                    y: -5,
                    scale: 1.015,
                  }}
                  className={`
                    p-5
                    rounded-2xl
                    border
                    transition-all
                    duration-500
                    ${
                      darkMode
                        ? "bg-blue-500/5 border-blue-500/10 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/10"
                        : "bg-blue-50 border-blue-100 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/10"
                    }
                  `}
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <span className="text-xs text-slate-400">
                        {tr.studentsShort}
                      </span>

                      <h3 className="text-2xl font-black text-blue-500 mt-1">
                        {studentsCount.toLocaleString()}
                      </h3>

                    </div>

                    <motion.div
                      whileHover={{
                        scale: 1.15,
                        rotate: 5,
                      }}
                    >
                      <GraduationCap
                        size={20}
                        className="text-blue-500"
                      />
                    </motion.div>

                  </div>

                </motion.div>


                {/* CLASSES */}

                <motion.div
                  variants={cardVariants}
                  whileHover={{
                    y: -5,
                    scale: 1.015,
                  }}
                  className={`
                    p-5
                    rounded-2xl
                    border
                    transition-all
                    duration-500
                    ${
                      darkMode
                        ? "bg-purple-500/5 border-purple-500/10 hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-500/10"
                        : "bg-purple-50 border-purple-100 hover:border-purple-200 hover:shadow-xl hover:shadow-purple-500/10"
                    }
                  `}
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <span className="text-xs text-slate-400">
                        {tr.classesShort}
                      </span>

                      <h3 className="text-2xl font-black text-purple-500 mt-1">
                        {classesCount.toLocaleString()}
                      </h3>

                    </div>

                    <motion.div
                      whileHover={{
                        scale: 1.15,
                        rotate: -5,
                      }}
                    >
                      <BookOpen
                        size={20}
                        className="text-purple-500"
                      />
                    </motion.div>

                  </div>

                </motion.div>

              </motion.div>

            </motion.div>

          </div>

        </section>

      </motion.div>


      {/* =====================================================
          3. ACADEMIC PERFORMANCE
      ===================================================== */}

      <motion.section
        variants={sectionVariants}
      >

        <AcademicChart
          data={academicPerformanceData}
          loading={loadingAcademic}
          darkMode={darkMode}
          title={tr.academicPerformance}
          subtitle={tr.studentAcademicPerformance}
          noDataText={tr.noAcademicPerformance}
        />

      </motion.section>


      {/* =====================================================
          4. TEACHER INSIGHTS
      ===================================================== */}

      <motion.div
        variants={sectionVariants}
        className={`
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

        <section>

          <div className="flex items-center gap-2 mb-4">

            <motion.div
              animate={{
                y: [0, -3, 0],
                rotate: [0, 4, 0],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Sparkles
                size={17}
                className="text-blue-500"
              />
            </motion.div>

            <div>

              <h2 className="text-base font-black">
                {tr.teachingInsights}
              </h2>

              <p className="text-xs text-slate-400">
                {tr.academicAttendanceObservations}
              </p>

            </div>

          </div>


          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            variants={containerVariants}
          >

            {/* ATTENDANCE */}

            <motion.div
              variants={cardVariants}
              className={`${softCardClass} p-5`}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <motion.div
                  className="w-8 h-8 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center shadow-lg shadow-green-500/5"
                  whileHover={{
                    scale: 1.1,
                  }}
                >
                  <CheckCircle2 size={15} />
                </motion.div>

                <span className="text-xs font-black">
                  {tr.attendanceInsight}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {aiAttendanceDesc ||
                  `${tr.attendanceRateIs} ${attendanceRate}%.`}

              </p>

            </motion.div>


            {/* ACADEMIC */}

            <motion.div
              variants={cardVariants}
              className={`${softCardClass} p-5`}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <motion.div
                  className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shadow-lg shadow-purple-500/5"
                  whileHover={{
                    scale: 1.1,
                  }}
                >
                  <BarChart3 size={15} />
                </motion.div>

                <span className="text-xs font-black">
                  {tr.academicPerformanceInsight}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {aiAcademicDesc ||
                  tr.academicPerformanceData}

              </p>

            </motion.div>


            {/* STUDENTS */}

            <motion.div
              variants={cardVariants}
              className={`${softCardClass} p-5`}
              whileHover={{
                y: -5,
                scale: 1.015,
              }}
            >

              <div className="flex items-center gap-2 mb-3">

                <motion.div
                  className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/5"
                  whileHover={{
                    scale: 1.1,
                  }}
                >
                  <Users size={15} />
                </motion.div>

                <span className="text-xs font-black">
                  {tr.studentOverview}
                </span>

              </div>

              <p className="text-xs leading-5 text-slate-400">

                {studentsCount > 0
                  ? `${studentsCount.toLocaleString()} ${tr.studentsRepresented}`
                  : tr.noStudentRecords}

              </p>

            </motion.div>

          </motion.div>

        </section>

      </motion.div>


      {/* =====================================================
          5. TODAY'S TEACHING SCHEDULE
      ===================================================== */}

      <motion.section
        variants={sectionVariants}
        className={`${cardClass} p-6`}
      >

        <div className="flex items-center justify-between mb-5">

          <div>

            <div className="flex items-center gap-2">

              <motion.div
                animate={{
                  y: [0, -2, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <CalendarDays
                  size={17}
                  className="text-blue-500"
                />
              </motion.div>

              <h2 className="text-base font-black">
                {tr.todayTeachingSchedule}
              </h2>

            </div>

            <p className="text-xs text-slate-400 mt-1">
              {tr.classesActivitiesToday}
            </p>

          </div>


          {loadingSchedule && (
            <motion.div
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <Loader2
                size={17}
                className="text-blue-500"
              />
            </motion.div>
          )}

        </div>


        {todaySchedule.length === 0 ? (

          <motion.div
            className="py-8 text-center"
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.4,
            }}
          >

            <CalendarDays
              size={30}
              className="mx-auto mb-3 text-slate-600"
            />

            <p className="text-sm font-bold text-slate-400">
              {tr.noClassesToday}
            </p>

          </motion.div>

        ) : (

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
            variants={containerVariants}
          >

            {todaySchedule.map(
              (item: any, index: number) => (

                <motion.div
                  key={`${item.time}-${index}`}
                  variants={itemVariants}
                  className={`
                    p-4
                    rounded-2xl
                    border
                    flex
                    items-center
                    gap-4
                    transition-all
                    duration-500
                    ${
                      darkMode
                        ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/30 hover:shadow-blue-500/5"
                        : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-blue-500/5"
                    }
                  `}
                  whileHover={{
                    y: -4,
                    scale: 1.01,
                    boxShadow: darkMode
                      ? "0 15px 35px rgba(59,130,246,0.08)"
                      : "0 15px 35px rgba(59,130,246,0.06)",
                  }}
                >

                  <motion.div
                    className="w-11 h-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/5"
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

          </motion.div>

        )}

      </motion.section>


      {/* =====================================================
          6. LIVE ACTIVITY
      ===================================================== */}

      <motion.section
        variants={sectionVariants}
        className={`${cardClass} p-6`}
      >

        <div className="flex items-center justify-between mb-5">

          <div>

            <div className="flex items-center gap-2">

              <motion.div
                animate={{
                  scale: [1, 1.08, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Activity
                  size={17}
                  className="text-blue-500"
                />
              </motion.div>

              <h2 className="text-base font-black">
                {tr.recentActivity}
              </h2>

            </div>

            <p className="text-xs text-slate-400 mt-1">
              {tr.latestAcademicSystemActivity}
            </p>

          </div>


          {loadingActivity && (
            <motion.div
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <Loader2
                size={17}
                className="text-blue-500"
              />
            </motion.div>
          )}

        </div>


        {liveActivities.length === 0 ? (

          <motion.div
            className="py-8 text-center"
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.4,
            }}
          >

            <AlertCircle
              size={30}
              className="mx-auto mb-3 text-slate-600"
            />

            <p className="text-sm font-bold text-slate-400">
              {tr.noRecentActivity}
            </p>

          </motion.div>

        ) : (

          <motion.div
            className="space-y-2"
            variants={containerVariants}
          >

            {liveActivities.map(
              (activity: any, index: number) => (

                <motion.div
                  key={`${activity.time}-${index}`}
                  variants={itemVariants}
                  className={`
                    p-4
                    rounded-2xl
                    border
                    flex
                    items-center
                    gap-3
                    transition-all
                    duration-500
                    ${
                      darkMode
                        ? "bg-slate-900/50 border-slate-800 hover:border-blue-500/30 hover:shadow-blue-500/5"
                        : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:shadow-blue-500/5"
                    }
                  `}
                  whileHover={{
                    y: -2,
                    x: 2,
                    scale: 1.005,
                  }}
                >

                  <motion.div
                    className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 shadow-md shadow-blue-500/5"
                    whileHover={{
                      scale: 1.1,
                      rotate: 5,
                    }}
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

      </motion.section>


      {/* =====================================================
          7. TEACHER STATUS
      ===================================================== */}

      <motion.section
        variants={sectionVariants}
        className={`${cardClass} p-5`}
        whileHover={{
          y: -3,
        }}
      >

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <motion.div
              className="w-9 h-9 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center shadow-lg shadow-green-500/5"
              animate={{
                boxShadow: [
                  "0 0 0 rgba(34,197,94,0.00)",
                  "0 0 18px rgba(34,197,94,0.18)",
                  "0 0 0 rgba(34,197,94,0.00)",
                ],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <CheckCircle2 size={17} />
            </motion.div>


            <div>

              <h3 className="text-sm font-black">
                {tr.academicDashboardSynchronized}
              </h3>

              <p className="text-[11px] text-slate-400">
                {tr.latestAcademicAttendance}
              </p>

            </div>

          </div>


          <div className="flex items-center gap-2">

            <motion.span
              className="w-2 h-2 rounded-full bg-green-500"
              animate={{
                scale: [1, 1.45, 1],
                opacity: [1, 0.5, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
            />

            <span className="text-xs font-bold text-green-500">
              {tr.active}
            </span>

          </div>

        </div>

      </motion.section>


    </motion.div>
  );
}