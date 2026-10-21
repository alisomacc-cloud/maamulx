import React, { useState, useEffect } from "react";
import {
  Plus,
  FileSpreadsheet,
  Calendar,
  CreditCard,
  Sparkles,
  Loader2,
  Printer,
  X,
  Users,
  GraduationCap,
  WalletCards,
  ClipboardCheck,
  TrendingUp,
  Building2,
  BookOpen,
  ShieldCheck,
} from "lucide-react";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { useApp } from "../contexts/appContext";
import { supabase } from "../lib/supabase";

import OwnerDashboard from "../components/dashboard/OwnerDashboard";
import ManagerDashboard from "../components/dashboard/ManagerDashboard";
import CashierDashboard from "../components/dashboard/CashierDashboard";
import RegistrarDashboard from "../components/dashboard/RegistrarDashboard";
import TeacherDashboard from "../components/dashboard/TeacherDashboard";

import { CustomLoader } from "../components/common/CustomLoader";
import { NetworkSensor } from "../components/common/NetworkSensor";

// ============================================================
// TYPES
// ============================================================

interface MaamulXDashboardProps {
  userRole?: "owner" | "manager" | "teacher" | "cashier" | "registrar";
  darkMode?: boolean;
}

export interface BranchStat {
  studentsCount: number;
  teachersCount: number;
  attendanceRate: number;
  totalRevenue: number;
}

export interface DashboardStats {
  studentsCount: number | null;
  teachersCount: number | null;
  totalRevenue: number | null;
  pendingFees: number | null;
  pendingFeesCount: number | null;
  attendanceRate: number | null;
  activeClassesCount: number | null;
}

export interface DashboardUser {
  name: string;
  school: string;
  schoolId: string | null;
  role: string;
  branchId: string | null;
}

export interface DashboardTranslation {
  [key: string]: string;
}

const getPaymentMethodsData = (dbStats: DashboardStats) => {
  const collected = dbStats.totalRevenue ?? 0;
  const pending = dbStats.pendingFees ?? 0;
  const total = collected + pending;

  if (total === 0) return null;

  const collectedPercent = Math.round((collected / total) * 100);
  const pendingPercent = 100 - collectedPercent;

  return [
    {
      nameKey: "collected",
      value: collectedPercent,
      color: "#3B82F6",
    },
    {
      nameKey: "pending",
      value: pendingPercent,
      color: "#F59E0B",
    },
  ];
};

// ============================================================
// TRANSLATIONS
// Keep your existing translations object exactly as it is.
// ============================================================

const translations = {
  en: {
    Welcome: "welcome",
    academicYear: "Academic Year",
    createInvoice: "Create Invoice",
    report: "Professional Report",
    controlCenter: "Control Center Active",

    schoolHealthTitle: "School Health & Performance Overview",
    schoolHealthSubtitle:
      "Real-time aggregate data across all academic departments",
    schoolHealth: "School Health",
    excellentStatus: "Excellent Status",

    students: "Students",
    attendanceToday: "Attendance Today",
    outstandingFees: "Outstanding Fees",
    criticalAlerts: "Critical Alerts",

    teachers: "Teachers",
    activeFaculty: "Active Faculty",
    classesToday: "Classes Today",
    completed: "Completed",

    noDataFound: "There is no data",
    totalRevenue: "Total Revenue",

    aiInsightsTitle: "AI School Intelligence Insights",
    aiInsightsSubtitle: "Automated systemic analysis and recommendations",

    todaysAttendance: "Today's Attendance",
    attendanceBreakdown: "Real-time attendance breakdown by groups",
    morningSession: "Morning Session",
    afternoonSession: "Afternoon Session",
    biometricSync: "Auto-synced with biometric scanners",

    academicOverview: "Academic Performance Overview",
    academicSubtitle:
      "Core subject test score growth trends over recent months",

    financialOverview: "Financial Overview & Fee Status",
    financialSubtitle: "Comprehensive revenue and invoice tracking",

    paymentMethods: "Payment Methods",
    paymentSubtitle: "Distribution of fee collection channels",

    branchPerformance: "Branch Performance",
    branchSubtitle: "Multi-campus overview & growth",

    scheduleTitle: "Today's Schedule & Timetable",
    scheduleSubtitle: "Upcoming classes and key meetings",

    liveActivity: "Live Activity Feed",
    liveActivitySubtitle: "Real-time system updates",

    viewStudents: "View Students →",
    manageTeachers: "Manage Teachers →",
    viewSchedule: "View Schedule →",
    financeHub: "Finance Hub →",
    viewInvoices: "View All Invoices →",
    viewTimetable: "View Full Timetable →",

    newThisMonth: "New this month:",
    dropoutRisk: "Dropout risk:",
    workload: "Workload:",
    balanced: "Balanced",
    onLeaveToday: "On leave today:",
    ongoing: "Ongoing:",
    completionRate: "Completion rate:",

    collected: "Collected",
    pending: "Pending",
    overdue: "Overdue",
    requiresAction: "Action Needed",
    dueThisMonth: "Due this month",
    requiresFollowUp: "Requires follow-up",

    securedPayEngine: "Secured by MaamulX Pay Engine",

    active: "Active",
    bank: "Bank",
    cash: "Cash",
    mobileMoney: "Mobile Money",

    aiAttendanceTitle: "Attendance Snapshot",
    aiFeeTitle: "Fee Collection",
    aiAcademicTitle: "Academic Snapshot",
    aiStaffTitle: "Staff Overview",

    modalTitle: "Create Professional School Invoice",
    feeNameLabel: "Fee Name / Description",
    amountLabel: "Amount (ETB)",
    studentNameLabel: "Student Full Name",

    cancel: "Cancel",
    saveInvoice: "Save & Generate Invoice",

    reportModalTitle: "Generate Executive Report",
    reportTypeLabel: "Report Category",
    selectReportType: "Select Report Type",

    financialReport: "Financial & Revenue Report",
    attendanceReport: "Student Attendance Report",
    academicReport: "Academic Performance Report",

    generateReportBtn: "Generate & Export Report",
    exportPDF: "Export PDF",
    close: "Close",

    allBranches: "All Branches",
  },

  so: {
    Welcome: "Soo Dhawow",
    academicYear: "Sanadka Waxbarashada",
    createInvoice: "Samee qaansheeg",
    report: "Warbixin Xirfad Leh",
    controlCenter: "Xarunta Maamulka Waa Hawlgal",

    schoolHealthTitle:
      "Guudmarka Caafimaadka & Tayada Iskoolka",
    schoolHealthSubtitle:
      "Xogta waqtiga-dhabta ah ee dhammaan waaxyaha waxbarashada",
    schoolHealth: "Caafimaadka Iskoolka",
    excellentStatus: "Xaalad Wacan",

    students: "Ardayda",
    noDataFound: "Xog ma jirto",
    attendanceToday: "Xaadiriska Maanta",
    outstandingFees: "Lacagaha Maqan",
    criticalAlerts: "Digniino Muhiim ah",

    teachers: "Macallimiinta",
    activeFaculty: "Macallimiinta Shaqeynaya",
    classesToday: "Fasalada Maanta",
    completed: "La Dhameeyay",

    totalRevenue: "Wadarta Dakhliga",

    aiInsightsTitle: "Aragtida Sirdoonka AI ee Iskoolka",
    aiInsightsSubtitle:
      "Falanqayn otomaatig ah iyo talooyin nidaamsan",

    todaysAttendance: "Xaadiriska Maanta",
    attendanceBreakdown:
      "Qaybaha xaadiriska ee waqtiga dhabta ah",

    morningSession: "Fadhiga Subax",
    afternoonSession: "Fadhiga Galab",
    biometricSync:
      "Waxaa la jaanqaaday qalabka sawirka faraha",

    academicOverview:
      "Guudmarka Waxqabadka Waxbarashada",
    academicSubtitle:
      "Isbeddelka koritaanka dhibcaha imtixaanka maaddooyinka",

    financialOverview:
      "Guudmarka Maaliyadda & Xaaladda Lacagaha",
    financialSubtitle:
      "La socodka dakhliga iyo biilasha oo dhameystiran",

    paymentMethods: "Hababka Bixinta",
    paymentSubtitle:
      "Qaybinta hababka ururinta lacagaha",

    branchPerformance: "Waxqabadka Laamaha",
    branchSubtitle:
      "Guudmarka iyo koritaanka xarumaha badan",

    scheduleTitle: "Jadwalka Maanta",
    scheduleSubtitle:
      "Fasalada soo socda iyo kulamada muhiimka ah",

    liveActivity: "Dhaqdhaqaaqa Tooska ah",
    liveActivitySubtitle:
      "Cusboonaysiinta nidaamka ee waqtiga dhabta ah",

    viewStudents: "Eeg Ardayda →",
    manageTeachers: "Maamul Macalimiinta →",
    viewSchedule: "Eeg Jadwalka →",
    financeHub: "Xarunta Maaliyadda →",
    viewInvoices: "Eeg Dhammaan Biilasha →",
    viewTimetable: "Eeg Jadwalka Buuxa →",

    newThisMonth: "Ku cusub bishan:",
    dropoutRisk: "Halista ka bixitaanka:",
    workload: "Culayska shaqada:",
    balanced: "Dheellitiran",
    onLeaveToday: "Maanta fasax ah:",
    ongoing: "Socda:",
    completionRate: "Heerka dhammaystirka:",

    collected: "La Ururiyey",
    pending: "La Sugayo",
    overdue: "Waqtigiisu Dhaafay",
    requiresAction: "Tallaabo Loo Baahan Yahay",
    dueThisMonth: "Lagu leeyahay bishan",
    requiresFollowUp: "U baahan la-socod",

    securedPayEngine:
      "Waxaa suuxiyey MaamulX Pay Engine",

    active: "Shaqaynaya",
    bank: "Bangiga",
    cash: "Kaash",
    mobileMoney: "Lacagta Moobilka",

    aiAttendanceTitle: "Xaaladda Xaadiriska",
    aiFeeTitle: "Ururinta Lacagaha",
    aiAcademicTitle: "Xaaladda Waxbarashada",
    aiStaffTitle: "Guudmarka Shaqaalaha",

    modalTitle: "Samee Biil Professional ah (Invoice)",
    feeNameLabel: "Magaca Biilka / Ujeedada",
    amountLabel: "Lacagta (ETB)",
    studentNameLabel: "Magaca Ardayga",

    cancel: "Ka Noqo",
    saveInvoice: "Keydso & Abuur Biilka",

    reportModalTitle: "Soo Saari Warbixin Xirfad Leh",
    reportTypeLabel: "Nooca Warbixinta",
    selectReportType: "Dooro Nooca Warbixinta",

    financialReport: "Warbixinta Maaliyadda & Dakhliga",
    attendanceReport: "Warbixinta Xaadiriska Ardayda",
    academicReport: "Warbixinta Waxqabadka Waxbarashada",

    generateReportBtn: "Samee & Daabac Warbixinta",
    exportPDF: "Keeni PDF ahaan",
    close: "Xir",

    allBranches: "Dhammaan Laamaha",
  },

  am: {
    Welcome: "እንኳን ደህና መጣህ",
    academicYear: "የትምህርት ዘመን",
    createInvoice: "ፕሮፌሽናል ክፍያ መጠየቂያ ፍጠር",
    report: "ፕሮፌሽናል ሪፖርት",
    controlCenter: "የቁጥጥር ማዕከል ንቁ ነው",

    schoolHealthTitle:
      "የቤተ-ትምህርት ጤና እና አፈጻጸም አጠቃላይ እይታ",
    schoolHealthSubtitle:
      "በሁሉም የትምህርት ክፍሎች ውስጥ ያሉ የእውነተኛ ጊዜ መረጃዎች",
    schoolHealth: "የትምህርት ቤት ጤና",
    excellentStatus: "እጅግ በጣም ጥሩ ሁኔታ",

    students: "ተማሪዎች",
    attendanceToday: "የዛሬው መገኘት",
    outstandingFees: "ያልተከፈሉ ክፍያዎች",
    criticalAlerts: "ወሳኝ ማሳሰቢያዎች",

    teachers: "አስተማሪዎች",
    activeFaculty: "ንቁ አስተማሪዎች",
    classesToday: "የዛሬ ትምህርቶች",
    completed: "ተጠናቋል",

    noDataFound: "ምንም መረጃ የለም",
    totalRevenue: "ጠቅላላ ገቢ",

    aiInsightsTitle:
      "የ AI ትምህርት ቤት ዕውቀት",
    aiInsightsSubtitle:
      "ራስ-ሰር የስርዓት ትንተና እና ምክሮች",

    todaysAttendance: "የዛሬ መገኘት",
    attendanceBreakdown:
      "በቡድኖች የተከፋፈለ የእውነተኛ ጊዜ መገኘት",

    morningSession: "የጥዋት ክፍለ ጊዜ",
    afternoonSession: "ከሰዓት በኋላ ክፍለ ጊዜ",
    biometricSync:
      "በጣት አሻራ መሣሪያዎች በራስ-ሰር የተመሳሰለ",

    academicOverview:
      "የትምህርት አፈጻጸም አጠቃላይ እይታ",
    academicSubtitle:
      "ባለፉት ወራት ውስጥ ዋና ዋና የፈተና ውጤቶች ዕድገት",

    financialOverview:
      "የገንዘብ አጠቃላይ እይታ እና የክፍያ ሁኔታ",
    financialSubtitle:
      "አጠቃላይ የገቢ እና የክፍያ መጠየቂያ ክትትል",

    paymentMethods: "የክፍያ ዘዴዎች",
    paymentSubtitle:
      "የክፍያ መሰብሰቢያ ቻናሎች ስርጭት",

    branchPerformance: "የቅርንጫፍ አፈጻጸም",
    branchSubtitle:
      "ባለብዙ ካምፓስ አጠቃላይ እይታ እና ዕድገት",

    scheduleTitle: "የዛሬ ሰሌዳ እና የጊዜ ሰሌዳ",
    scheduleSubtitle:
      "መጪ ትምህርቶች እና ዋና ዋና ስብሰባዎች",

    liveActivity: "ቀጥታ የእንቅስቃሴ ምግብ",
    liveActivitySubtitle:
      "የእውነተኛ ጊዜ የስርዓት ማሻሻያዎች",

    viewStudents: "ተማሪዎችን ይመልከቱ →",
    manageTeachers: "የመምህራን ያስተዳድሩ →",
    viewSchedule: "ሰሌዳውን ይመልከቱ →",
    financeHub: "የፋይናንስ ማዕከል →",
    viewInvoices: "ሁሉንም የክፍያ መጠየቂያዎች ይመልከቱ →",
    viewTimetable: "ሙሉ የጊዜ ሰሌዳውን ይመልከቱ →",

    newThisMonth: "በዚህ ወር አዲስ:",
    dropoutRisk: "የማቋረጥ አደጋ:",
    workload: "የስራ ጫና:",
    balanced: "ሚዛናዊ",
    onLeaveToday: "ዛሬ ፈቃድ ላይ:",
    ongoing: "በሂደት ላይ:",
    completionRate: "የማጠናቀቂያ መጠን:",

    collected: "የተሰበሰበ",
    pending: "በመጠበቅ ላይ",
    overdue: "ጊዜው ያለፈበት",
    requiresAction: "እርምጃ ያስፈልጋል",
    dueThisMonth: "በዚህ ወር የሚከፈል",
    requiresFollowUp: "ክትትል ያስፈልገዋል",

    securedPayEngine:
      "በማሙልኤክስ ክፍያ ሞተር የተጠበቀ",

    active: "ንቁ",
    bank: "ባንክ",
    cash: "ጥሬ ገንዘብ",
    mobileMoney: "የሞባይል ገንዘብ",

    aiAttendanceTitle: "የመገኘት ሁኔታ",
    aiFeeTitle: "የክፍያ መሰብሰብ",
    aiAcademicTitle: "የትምህርት ሁኔታ",
    aiStaffTitle: "የሰራተኞች አጠቃላይ እይታ",

    modalTitle: "ፕሮፌሽናል የክፍያ መጠየቂያ ፍጠር",
    feeNameLabel: "የክፍያ ስም / መግለጫ",
    amountLabel: "መጠን (ETB)",
    studentNameLabel: "የተማሪው ሙሉ ስም",

    cancel: "ይቅር",
    saveInvoice: "አስቀምጥ እና ክፍያ መጠየቂያ ፍጠር",

    reportModalTitle: "የአስተዳደር ሪፖርት ማመንጨት",
    reportTypeLabel: "የሪፖርት ምድብ",
    selectReportType: "የሪፖርት ዓይነት ይምረጡ",

    financialReport: "የፋይናንስ እና ገቢ ሪፖርት",
    attendanceReport: "የተማሪዎች መገኘት ሪፖርት",
    academicReport: "የትምህርት አፈጻጸም ሪፖርት",

    generateReportBtn: "ሪፖርት አፍልቅ እና ላክ",
    exportPDF: "PDF አውጣ",
    close: "ዝጋ",

    allBranches: "ሁሉም ቅርንጫፎች",
  },
} as const;

// ============================================================
// ROLE HELPERS
// ============================================================

function isOwnerRole(roleName?: string | null): boolean {
  return (roleName || "").toLowerCase().includes("owner");
}

function isManagerRole(roleName?: string | null): boolean {
  return (roleName || "").toLowerCase().includes("manager");
}

function isTeacherRole(roleName?: string | null): boolean {
  return (roleName || "").toLowerCase().includes("teacher");
}

function isCashierRole(roleName?: string | null): boolean {
  return (roleName || "").toLowerCase().includes("cashier");
}

function isRegistrarRole(roleName?: string | null): boolean {
  const role = (roleName || "").toLowerCase();

  return (
    role.includes("registrar") ||
    role.includes("admission")
  );
}

// ============================================================
// DASHBOARD
// ============================================================

export default function MaamulXDashboard({
  userRole = "manager",
  darkMode: propDarkMode,
}: MaamulXDashboardProps) {
  const app = useApp
    ? useApp()
    : {
        language: "en",
        darkMode: true,
      };

  const language = app.language || "en";

  const darkMode =
    propDarkMode !== undefined
      ? propDarkMode
      : (app.darkMode ?? true);

  const t =
    translations[
      language as keyof typeof translations
    ] || translations.en;

  // ==========================================================
  // EXISTING STATE
  // ==========================================================

  const [selectedYear, setSelectedYear] =
    useState("2026/27");

  const [loadingMetadata, setLoadingMetadata] =
    useState(true);

  const [loadingMetrics, setLoadingMetrics] =
    useState(true);

  const [loadingAcademic, setLoadingAcademic] =
    useState(true);

  const [loadingSchedule, setLoadingSchedule] =
    useState(true);

  const [loadingActivity, setLoadingActivity] =
    useState(true);

  const [loadingBranchStats, setLoadingBranchStats] =
    useState(true);

  const [dbStats, setDbStats] =
    useState<DashboardStats>({
      studentsCount: null,
      teachersCount: null,
      totalRevenue: null,
      pendingFees: null,
      pendingFeesCount: null,
      attendanceRate: null,
      activeClassesCount: null,
    });

  const [academicPerformanceData, setAcademicPerformanceData] =
    useState<any[]>([]);

  const [todaySchedule, setTodaySchedule] =
    useState<any[]>([]);

  const [liveActivities, setLiveActivities] =
    useState<any[]>([]);

  const [branchStatsMap, setBranchStatsMap] =
    useState<Record<string, BranchStat>>({});

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] =
    useState(false);

  const [invoiceForm, setInvoiceForm] =
    useState({
      feeName: "",
      amount: "",
      studentName: "",
    });

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [isReportModalOpen, setIsReportModalOpen] =
    useState(false);

  const [reportType, setReportType] =
    useState("financial");

  const [isGeneratingReport, setIsGeneratingReport] =
    useState(false);

  const [generatedReportData, setGeneratedReportData] =
    useState<any | null>(null);

  const [currentUser, setCurrentUser] =
    useState<DashboardUser>({
      name: "",
      school: "",
      schoolId: null,
      role: userRole,
      branchId: null,
    });

  const [branchesList, setBranchesList] =
    useState<any[]>([]);

  const [selectedBranchId, setSelectedBranchId] =
    useState("all");

  // ==========================================================
  // 1. USER METADATA
  // ==========================================================

  useEffect(() => {
    async function fetchDashboardMetadata() {
      setLoadingMetadata(true);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setLoadingMetadata(false);
          return;
        }

        const {
          data: userData,
          error: userError,
        } = await supabase
          .from("users")
          .select(`
            name,
            role_id,
            branch_id,
            school_id,
            school_branch_id,
            schools:school_id (id, school_name),
            school_branches:school_branch_id (id, branch_name),
            roles:role_id (name)
          `)
          .eq("id", user.id)
          .single();

        if (userError) {
          throw userError;
        }

        if (userData) {
          const actualRole = Array.isArray(userData.roles)
            ? (userData.roles[0] as any)?.name
            : (userData.roles as any)?.name;

          setCurrentUser({
            name: userData.name || "",
            school:
              (userData.schools as any)?.school_name || "",
            schoolId: userData.school_id,
            role: actualRole || userRole,
            branchId:
              userData.school_branch_id || null,
          });

          if (userData.school_id) {
            const {
              data: branchesData,
            } = await supabase
              .from("school_branches")
              .select("id, branch_name")
              .eq("school_id", userData.school_id);

            if (
              branchesData &&
              branchesData.length > 0
            ) {
              setBranchesList(branchesData);

              if (isOwnerRole(actualRole)) {
                setSelectedBranchId("all");
              } else {
                setSelectedBranchId(
                  userData.school_branch_id ||
                    branchesData[0].id
                );
              }
            }
          }
        }
      } catch (error) {
        console.error(
          "Error fetching dynamic metadata:",
          error
        );
      } finally {
        setLoadingMetadata(false);
      }
    }

    fetchDashboardMetadata();
  }, []);

  // ==========================================================
  // 2. LIVE METRICS / ACADEMIC / SCHEDULE / ACTIVITY
  // ==========================================================

  useEffect(() => {
    async function fetchLiveMetricsAndData() {
      setLoadingMetrics(true);
      setLoadingAcademic(true);
      setLoadingSchedule(true);
      setLoadingActivity(true);

      let attRate = 0;

      try {
        const commonFilters = (query: any) => {
          if (currentUser.schoolId) {
            query = query.eq(
              "school_id",
              currentUser.schoolId
            );
          }

          if (isOwnerRole(currentUser.role)) {
            if (
              selectedBranchId &&
              selectedBranchId !== "all"
            ) {
              query = query.eq(
                "school_branch_id",
                selectedBranchId
              );
            }
          } else {
            if (currentUser.branchId) {
              query = query.eq(
                "school_branch_id",
                currentUser.branchId
              );
            }
          }

          return query;
        };

        const {
          count: studentsCount,
          error: studentsError,
        } = await commonFilters(
          supabase
            .from("students")
            .select("id", {
              count: "exact",
              head: true,
            })
        );

        if (studentsError) {
          console.error(
            "Error counting students:",
            studentsError
          );
        }

        const {
          count: teachersCount,
          error: teachersError,
        } = await commonFilters(
          supabase
            .from("teachers")
            .select("id", {
              count: "exact",
              head: true,
            })
        );

        if (teachersError) {
          console.error(
            "Error counting teachers:",
            teachersError
          );
        }

        const {
          count: classesCount,
          error: classesError,
        } = await commonFilters(
          supabase
            .from("classes")
            .select("id", {
              count: "exact",
              head: true,
            })
        );

        if (classesError) {
          console.error(
            "Error counting classes:",
            classesError
          );
        }

        // ------------------------------------------------------
        // Payments
        // ------------------------------------------------------

        const {
          data: paymentsData,
          error: paymentsError,
        } = await supabase
          .from("student_payments")
          .select(`
            amount_paid,
            status,
            school_fees!inner(
              school_id,
              school_branch_id
            )
          `);

        let totalRev = 0;
        let pendingRev = 0;
        let pendingCount = 0;

        if (paymentsData && !paymentsError) {
          paymentsData.forEach((payment: any) => {
            const feeRel = payment.school_fees;

            const matchesSchool =
              !currentUser.schoolId ||
              feeRel?.school_id ===
                currentUser.schoolId;

            const effectiveBranchId =
              isOwnerRole(currentUser.role)
                ? selectedBranchId
                : currentUser.branchId;

            const matchesBranch =
              effectiveBranchId === "all" ||
              !effectiveBranchId ||
              feeRel?.school_branch_id ===
                effectiveBranchId;

            if (matchesSchool && matchesBranch) {
              const amount = Number(
                payment.amount_paid || 0
              );

              if (payment.status === "paid") {
                totalRev += amount;
              } else if (
                payment.status === "pending"
              ) {
                pendingRev += amount;
                pendingCount += 1;
              }
            }
          });
        } else if (paymentsError) {
          console.error(
            "Error fetching payments:",
            paymentsError
          );
        }

        // ------------------------------------------------------
        // Attendance
        // ------------------------------------------------------

        const todayStr =
          new Date()
            .toISOString()
            .split("T")[0];

        const {
          data: attData,
          error: attError,
        } = await supabase
          .from("attendance")
          .select("status, school_branch_id")
          .eq("attendance_date", todayStr);

        if (attData && !attError) {
          let filteredAttendance = attData;

          const effectiveBranchId =
            isOwnerRole(currentUser.role)
              ? selectedBranchId
              : currentUser.branchId;

          if (
            effectiveBranchId &&
            effectiveBranchId !== "all"
          ) {
            filteredAttendance =
              filteredAttendance.filter(
                (a: any) =>
                  a.school_branch_id ===
                  effectiveBranchId
              );
          } else if (
            isOwnerRole(currentUser.role) &&
            branchesList.length > 0
          ) {
            const schoolBranchIds =
              branchesList.map((b) => b.id);

            filteredAttendance =
              filteredAttendance.filter(
                (a: any) =>
                  schoolBranchIds.includes(
                    a.school_branch_id
                  )
              );
          }

          const presentCount =
            filteredAttendance.filter(
              (a: any) =>
                String(a.status || "").toLowerCase() ===
                "present"
            ).length;

          const totalStudents =
            studentsCount ?? 0;

          attRate =
            totalStudents > 0
              ? Math.round(
                  (presentCount /
                    totalStudents) *
                    100
                )
              : 0;
        } else {
          console.error(
            "Attendance query error:",
            attError
          );
        }

        setDbStats({
          studentsCount: studentsCount ?? 0,
          teachersCount: teachersCount ?? 0,
          totalRevenue: totalRev,
          pendingFees: pendingRev,
          pendingFeesCount: pendingCount,
          attendanceRate: attRate,
          activeClassesCount:
            classesCount ?? 0,
        });
      } catch (err) {
        console.error(
          "Error fetching live database metrics:",
          err
        );

        setDbStats({
          studentsCount: 0,
          teachersCount: 0,
          totalRevenue: 0,
          pendingFees: 0,
          pendingFeesCount: 0,
          attendanceRate: 0,
          activeClassesCount: 0,
        });
      } finally {
        setLoadingMetrics(false);
      }

// ========================================================
// ACADEMIC PERFORMANCE
// ========================================================

try {
  setLoadingAcademic(true);

  if (!currentUser?.schoolId) {
    setAcademicPerformanceData([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * FETCH EXAM RESULTS
   * --------------------------------------------------------
   *
   * We use exams.exam_date as the academic timeline.
   *
   * exam_results.created_at = when result was entered
   * exams.exam_date         = when exam actually happened
   *
   * Academic chart should use exam_date.
   */

  let resultsQuery = supabase
    .from("exam_results")
    .select(`
      percentage,
      exam_id,
      exams!inner(
        id,
        school_id,
        school_branch_id,
        exam_date,
        academic_year,
        subject
      )
    `)
    .eq(
      "exams.school_id",
      currentUser.schoolId
    );

  /*
   * --------------------------------------------------------
   * ACADEMIC YEAR FILTER
   * --------------------------------------------------------
   */

  if (selectedYear && selectedYear !== "all") {
    resultsQuery = resultsQuery.eq(
      "exams.academic_year",
      selectedYear
    );
  }

  /*
   * --------------------------------------------------------
   * BRANCH FILTER
   * --------------------------------------------------------
   */

  if (
    selectedBranchId &&
    selectedBranchId !== "all"
  ) {
    resultsQuery = resultsQuery.eq(
      "exams.school_branch_id",
      selectedBranchId
    );
  }

  /*
   * --------------------------------------------------------
   * FETCH
   * --------------------------------------------------------
   */

  const {
    data: examResultsData,
    error: examError,
  } = await resultsQuery;

  if (examError) {
    console.error(
      "Academic performance query error:",
      examError
    );

    setAcademicPerformanceData([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * NO RESULTS
   * --------------------------------------------------------
   */

  if (
    !examResultsData ||
    examResultsData.length === 0
  ) {
    setAcademicPerformanceData([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * MONTHS
   * --------------------------------------------------------
   */

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  /*
   * --------------------------------------------------------
   * MONTHLY MAP
   * --------------------------------------------------------
   */

  const monthlyMap: Record<
    string,
    {
      total: number;
      count: number;
    }
  > = {};

  /*
   * --------------------------------------------------------
   * PROCESS REAL RESULTS
   * --------------------------------------------------------
   */

  examResultsData.forEach((result: any) => {
    const percentage = Number(
      result?.percentage
    );

    const examDate =
      result?.exams?.exam_date;

    if (
      !Number.isFinite(percentage) ||
      !examDate
    ) {
      return;
    }

    /*
     * Ignore invalid percentages.
     */

    if (
      percentage < 0 ||
      percentage > 100
    ) {
      return;
    }

    const date = new Date(examDate);

    if (Number.isNaN(date.getTime())) {
      return;
    }

    const month =
      monthNames[date.getMonth()];

    if (!monthlyMap[month]) {
      monthlyMap[month] = {
        total: 0,
        count: 0,
      };
    }

    monthlyMap[month].total +=
      percentage;

    monthlyMap[month].count += 1;
  });

  /*
   * --------------------------------------------------------
   * BUILD ONLY MONTHS THAT HAVE REAL DATA
   * --------------------------------------------------------
   *
   * This is important.
   *
   * We DO NOT create fake 0% months.
   */

  const dynamicAcademic =
    monthNames
      .filter(
        (month) =>
          monthlyMap[month] &&
          monthlyMap[month].count > 0
      )
      .map((month) => {
        const entry =
          monthlyMap[month];

        const average =
          entry.total /
          entry.count;

        return {
          month,
          average: Number(
            average.toFixed(1)
          ),
        };
      });

  /*
   * --------------------------------------------------------
   * SAVE
   * --------------------------------------------------------
   */

  setAcademicPerformanceData(
    dynamicAcademic
  );

} catch (error) {
  console.error(
    "Academic performance error:",
    error
  );

  setAcademicPerformanceData([]);

} finally {
  setLoadingAcademic(false);
}

      // --------------------------------------------------------
      // Timetable
      // --------------------------------------------------------

      try {
        let timetableQuery =
          supabase
            .from("timetables")
            .select(`
              start_time,
              end_time,
              day_of_week,
              classes:class_id(
                class_name,
                room
              ),
              subjects:subject_id(
                subject_name
              ),
              teachers:teacher_id(
                first_name,
                last_name
              )
            `);

        if (currentUser.schoolId) {
          timetableQuery =
            timetableQuery.eq(
              "school_id",
              currentUser.schoolId
            );
        }

        if (
          selectedBranchId &&
          selectedBranchId !== "all"
        ) {
          timetableQuery =
            timetableQuery.eq(
              "school_branch_id",
              selectedBranchId
            );
        }

        const {
          data: timetableData,
          error: timeError,
        } = await timetableQuery;

        if (
          timetableData &&
          !timeError &&
          timetableData.length > 0
        ) {
          const formattedSchedule =
            timetableData
              .slice(0, 4)
              .map((item: any) => ({
                time: item.start_time
                  ? item.start_time.substring(
                      0,
                      5
                    )
                  : "08:00 AM",

                title:
                  item.subjects
                    ?.subject_name ||
                  item.classes
                    ?.class_name ||
                  "Class Session",

                room:
                  item.classes?.room ||
                  "Main Room",

                teacher:
                  item.teachers
                    ? `${item.teachers.first_name || ""} ${item.teachers.last_name || ""}`.trim()
                    : "Staff",
              }));

          setTodaySchedule(
            formattedSchedule
          );
        } else {
          setTodaySchedule([]);
        }
      } catch (err) {
        console.error(
          "Error fetching schedule:",
          err
        );

        setTodaySchedule([]);
      } finally {
        setLoadingSchedule(false);
      }

// ========================================================
// LIVE ACTIVITIES
// ========================================================

try {
  setLoadingActivity(true);

  if (!currentUser?.schoolId) {
    setLiveActivities([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * QUERY AUDIT LOGS DIRECTLY
   * --------------------------------------------------------
   *
   * audit_logs already contains:
   *
   * - user_id
   * - action
   * - table_name
   * - record_id
   * - created_at
   * - school_id
   * - school_branch_id
   *
   * Therefore we do NOT need to fetch users first
   * just to determine school/branch.
   */

  let activityQuery = supabase
    .from("audit_logs")
    .select(`
      id,
      user_id,
      action,
      table_name,
      record_id,
      created_at,
      school_id,
      school_branch_id
    `)
    .eq(
      "school_id",
      currentUser.schoolId
    )
    .not(
      "user_id",
      "is",
      null
    )
    .order(
      "created_at",
      {
        ascending: false,
      }
    )
    .limit(20);

  /*
   * --------------------------------------------------------
   * BRANCH FILTER
   * --------------------------------------------------------
   */

  if (
    selectedBranchId &&
    selectedBranchId !== "all"
  ) {
    activityQuery =
      activityQuery.eq(
        "school_branch_id",
        selectedBranchId
      );
  }

  /*
   * --------------------------------------------------------
   * FETCH AUDIT LOGS
   * --------------------------------------------------------
   */

  const {
    data: auditData,
    error: auditError,
  } =
    await activityQuery;

  if (auditError) {
    console.error(
      "Live activity query error:",
      auditError
    );

    setLiveActivities([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * NO ACTIVITY
   * --------------------------------------------------------
   */

  if (
    !auditData ||
    auditData.length === 0
  ) {
    setLiveActivities([]);
    return;
  }

  /*
   * --------------------------------------------------------
   * GET USER IDS
   * --------------------------------------------------------
   */

  const userIds =
    Array.from(
      new Set(
        auditData
          .map(
            (log: any) =>
              log?.user_id
          )
          .filter(Boolean)
      )
    );

  /*
   * --------------------------------------------------------
   * FETCH USER NAMES
   * --------------------------------------------------------
   *
   * This query is now ONLY for names.
   *
   * School/branch filtering is already done
   * safely on audit_logs.
   */

  let usersMap: Record<
    string,
    {
      name: string;
    }
  > = {};

  if (userIds.length > 0) {
    const {
      data: usersData,
      error: usersError,
    } = await supabase
      .from("users")
      .select(`
        id,
        name
      `)
      .in(
        "id",
        userIds
      );

    if (usersError) {
      console.error(
        "Error fetching activity users:",
        usersError
      );
    } else {
      usersMap =
        (usersData || []).reduce(
          (
            map: Record<
              string,
              { name: string }
            >,
            user: any
          ) => {
            map[user.id] = {
              name:
                user.name ||
                "Staff",
            };

            return map;
          },
          {}
        );
    }
  }

  /*
   * --------------------------------------------------------
   * BUILD ACTIVITIES
   * --------------------------------------------------------
   */

  const activities =
    auditData
      .slice(0, 4)
      .map((log: any) => {
        const user =
          log.user_id
            ? usersMap[
                log.user_id
              ]
            : null;

        const userName =
          user?.name ||
          "Staff";

        const action =
          String(
            log.action ||
              "Updated"
          )
            .trim();

        const tableName =
          String(
            log.table_name ||
              ""
          )
            .trim();

        /*
         * Example:
         *
         * Ahmed — INSERT students
         * Mohamed — UPDATE payments
         * Admin — DELETE teachers
         */

        const text =
          tableName
            ? `${userName} — ${action} ${tableName}`
            : `${userName} — ${action}`;

        return {
          text,

          time: log.created_at
            ? new Date(
                log.created_at
              ).toLocaleTimeString(
                [],
                {
                  hour: "2-digit",
                  minute: "2-digit",
                }
              )
            : "—",

          /*
           * Optional fields if your UI
           * wants to use them later.
           */

          userName,

          action,

          tableName,

          recordId:
            log.record_id ||
            null,

          createdAt:
            log.created_at ||
            null,
        };
      });

  /*
   * --------------------------------------------------------
   * SAVE
   * --------------------------------------------------------
   */

  setLiveActivities(
    activities
  );

} catch (error) {
  console.error(
    "Live activity error:",
    error
  );

  setLiveActivities([]);

} finally {
  setLoadingActivity(false);
}
    }

    if (currentUser.schoolId) {
      fetchLiveMetricsAndData();
    }
  }, [
    currentUser.schoolId,
    selectedBranchId,
  ]);

  // ==========================================================
  // 3. BRANCH STATS
  // ==========================================================

  useEffect(() => {
    async function fetchPerBranchStats() {
      if (
        !currentUser.schoolId ||
        branchesList.length === 0
      ) {
        setLoadingBranchStats(false);
        return;
      }

      setLoadingBranchStats(true);

      const todayStr =
        new Date()
          .toISOString()
          .split("T")[0];

      try {
        const results =
          await Promise.all(
            branchesList.map(
              async (branch) => {
                const [
                  { count: studentsCount },
                  { count: teachersCount },
                  { data: attData },
                  { data: paymentsData },
                ] = await Promise.all([
                  supabase
                    .from("students")
                    .select("id", {
                      count: "exact",
                      head: true,
                    })
                    .eq(
                      "school_branch_id",
                      branch.id
                    ),

                  supabase
                    .from("teachers")
                    .select("id", {
                      count: "exact",
                      head: true,
                    })
                    .eq(
                      "school_branch_id",
                      branch.id
                    ),

                  supabase
                    .from("attendance")
                    .select("status")
                    .eq(
                      "school_branch_id",
                      branch.id
                    )
                    .eq(
                      "attendance_date",
                      todayStr
                    ),

                  supabase
                    .from("student_payments")
                    .select(
                      "amount_paid, status, school_fees!inner(school_branch_id)"
                    )
                    .eq(
                      "school_fees.school_branch_id",
                      branch.id
                    ),
                ]);

                const presentCount =
                  (attData || []).filter(
                    (a: any) =>
                      String(
                        a.status || ""
                      ).toLowerCase() ===
                      "present"
                  ).length;

                const branchAttendanceRate =
                  studentsCount &&
                  studentsCount > 0
                    ? Math.round(
                        (presentCount /
                          studentsCount) *
                          100
                      )
                    : 0;

                const branchRevenue =
                  (paymentsData || [])
                    .filter(
                      (p: any) =>
                        p.status === "paid"
                    )
                    .reduce(
                      (
                        sum: number,
                        p: any
                      ) =>
                        sum +
                        Number(
                          p.amount_paid ||
                            0
                        ),
                      0
                    );

                return [
                  branch.id,
                  {
                    studentsCount:
                      studentsCount ?? 0,
                    teachersCount:
                      teachersCount ?? 0,
                    attendanceRate:
                      branchAttendanceRate,
                    totalRevenue:
                      branchRevenue,
                  } as BranchStat,
                ] as const;
              }
            )
          );

        setBranchStatsMap(
          Object.fromEntries(results)
        );
      } catch (err) {
        console.error(
          "Error fetching per-branch stats:",
          err
        );

        setBranchStatsMap({});
      } finally {
        setLoadingBranchStats(false);
      }
    }

    fetchPerBranchStats();
  }, [
    currentUser.schoolId,
    branchesList,
  ]);

  // ==========================================================
  // 4. CREATE INVOICE
  // ==========================================================

  const handleCreateInvoiceSubmit =
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (
        !invoiceForm.feeName ||
        !invoiceForm.amount
      ) {
        return;
      }

      setIsSubmitting(true);

      try {
        const { error } =
          await supabase
            .from("school_fees")
            .insert([
              {
                school_id:
                  currentUser.schoolId,

                school_branch_id:
                  selectedBranchId !== "all"
                    ? selectedBranchId
                    : null,

                fee_name:
                  invoiceForm.feeName,

                amount:
                  parseFloat(
                    invoiceForm.amount
                  ),

                academic_year:
                  selectedYear,
              },
            ]);

        if (error) {
          throw error;
        }

        alert(
          "Professional Invoice successfully created and saved to database!"
        );

        setIsInvoiceModalOpen(false);

        setInvoiceForm({
          feeName: "",
          amount: "",
          studentName: "",
        });
      } catch (err) {
        console.error(
          "Database insert error:",
          err
        );

        alert(
          "Failed to save invoice to database."
        );
      } finally {
        setIsSubmitting(false);
      }
    };

  // ==========================================================
  // 5. GENERATE REPORT
  // ==========================================================

  const handleGenerateReport =
    async (e: React.FormEvent) => {
      e.preventDefault();

      setIsGeneratingReport(true);

      try {
        const effectiveBranchId =
          isOwnerRole(currentUser.role)
            ? selectedBranchId
            : currentUser.branchId;

        let studentsQuery =
          supabase
            .from("students")
            .select("id")
            .eq(
              "school_id",
              currentUser.schoolId
            );

        if (
          effectiveBranchId &&
          effectiveBranchId !== "all"
        ) {
          studentsQuery =
            studentsQuery.eq(
              "school_branch_id",
              effectiveBranchId
            );
        }

        const {
          data: studentsData,
          error: studentsError,
        } = await studentsQuery;

        if (studentsError) {
          throw studentsError;
        }

        const totalStudents =
          studentsData?.length ?? 0;

        const branchName =
          effectiveBranchId === "all"
            ? t.allBranches
            : branchesList.find(
                (branch) =>
                  branch.id ===
                  effectiveBranchId
              )?.branch_name ||
              "Current Branch";

       setGeneratedReportData({
  type: reportType,

  title:
    reportType === "financial"
      ? t.financialReport
      : reportType === "attendance"
      ? t.attendanceReport
      : t.academicReport,

  dateGenerated:
    new Date().toLocaleDateString(),

  school:
    currentUser.school,

  branchId:
    effectiveBranchId,

  branchName,

  metrics: {
    totalStudents,

    revenueGenerated:
      dbStats.totalRevenue ?? 0,

    attendanceRate:
      dbStats.attendanceRate ?? 0,

    pendingFees:
      dbStats.pendingFees ?? 0,

    pendingFeesCount:
      dbStats.pendingFeesCount ?? 0,

    teachersCount:
      dbStats.teachersCount ?? 0,

    status:
      "Verified & Optimized Active DB",
  },
});
      } catch (error) {
        console.error(
          "Report generation error:",
          error
        );

        alert(
          "Failed to generate report."
        );
      } finally {
        setIsGeneratingReport(false);
      }
    };
// ============================================================
// PROFESSIONAL PDF EXPORT
// ============================================================
const handleExportPDF = () => {
  if (!generatedReportData) return;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ----------------------------------------------------------
  // COLORS
  // ----------------------------------------------------------
  const navy = [15, 23, 42];
  const blue = [37, 99, 235];
  const lightBlue = [239, 246, 255];
  const borderBlue = [147, 197, 253];
  const gray = [100, 116, 139];
  const darkGray = [30, 41, 59];
  const green = [22, 163, 74];
  const white = [255, 255, 255];

  // ----------------------------------------------------------
  // BACKGROUND
  // ----------------------------------------------------------
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  // ----------------------------------------------------------
  // DECORATIVE BLUE PATTERN
  // ----------------------------------------------------------
  doc.setFillColor(...lightBlue);
  doc.circle(190, 18, 35, "F");
  doc.circle(12, 275, 42, "F");

  doc.setDrawColor(...borderBlue);
  doc.setLineWidth(0.35);

  for (let i = 0; i < 9; i++) {
    doc.line(
      145 + i * 7,
      0,
      pageWidth,
      35 + i * 3
    );
  }

  for (let i = 0; i < 7; i++) {
    doc.line(
      0,
      250 + i * 5,
      55 + i * 4,
      pageHeight
    );
  }

  // ----------------------------------------------------------
  // TOP BLUE HEADER
  // ----------------------------------------------------------
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 45, "F");

  // Blue accent line
  doc.setFillColor(...blue);
  doc.rect(0, 42, pageWidth, 3, "F");

  // Logo box
  doc.setFillColor(...blue);
  doc.roundedRect(15, 10, 25, 25, 5, 5, "F");

  doc.setTextColor(...white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("MX", 27.5, 26, {
    align: "center",
  });

  // School name
  doc.setTextColor(...white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);

  const schoolName =
    generatedReportData.school ||
    "MaamulX School";

  doc.setFont("helvetica", "bold");
doc.setFontSize(18);
doc.setTextColor(...white);

doc.text(
  schoolName,
  48,
  19
);
  // Report title
doc.setFont("helvetica", "normal");
doc.setFontSize(9);
doc.setTextColor(191, 219, 254);

doc.text(
  generatedReportData.title,
  48,
  27
);

  // Academic year
  doc.setFontSize(8);
  doc.text(
    `${t.academicYear}: ${selectedYear}`,
    48,
    34
  );

  // Date on right
  doc.setTextColor(...white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);

  doc.text(
    generatedReportData.dateGenerated,
    pageWidth - 15,
    18,
    { align: "right" }
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(191, 219, 254);

  doc.text(
    "OFFICIAL SCHOOL REPORT",
    pageWidth - 15,
    26,
    { align: "right" }
  );

  // ----------------------------------------------------------
  // REPORT INFORMATION
  // ----------------------------------------------------------
  let y = 58;

  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Report Information",
    15,
    y
  );

  y += 7;

  doc.setDrawColor(...borderBlue);
  doc.setLineWidth(0.5);

  doc.line(
    15,
    y,
    pageWidth - 15,
    y
  );

  y += 10;

  // Info cards
  const cardWidth = 84;
  const cardHeight = 24;

  // School
  doc.setFillColor(...white);
  doc.roundedRect(
    15,
    y,
    cardWidth,
    cardHeight,
    4,
    4,
    "F"
  );

  doc.setDrawColor(...borderBlue);
  doc.roundedRect(
    15,
    y,
    cardWidth,
    cardHeight,
    4,
    4,
    "S"
  );

  doc.setTextColor(...gray);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text("SCHOOL", 20, y + 8);

  doc.setTextColor(...darkGray);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);

  doc.text(
    schoolName.substring(0, 32),
    20,
    y + 16
  );

  // Branch
  doc.setFillColor(...white);
  doc.roundedRect(
    110,
    y,
    cardWidth,
    cardHeight,
    4,
    4,
    "F"
  );

  doc.setDrawColor(...borderBlue);
  doc.roundedRect(
    110,
    y,
    cardWidth,
    cardHeight,
    4,
    4,
    "S"
  );

  doc.setTextColor(...gray);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);

  doc.text(
    "BRANCH",
    115,
    y + 8
  );

  doc.setTextColor(...darkGray);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);

  doc.text(
    (
      generatedReportData.branchName ||
      "All Branches"
    ).substring(0, 30),
    115,
    y + 16
  );

  y += 36;

  // ----------------------------------------------------------
  // SUMMARY SECTION
  // ----------------------------------------------------------
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Executive Summary",
    15,
    y
  );

  y += 8;

 const reportType = generatedReportData.type;

let summaryCards = [];

if (reportType === "financial") {
  summaryCards = [
    {
      label: "TOTAL REVENUE",
      value: `ETB ${Number(
        generatedReportData.metrics?.revenueGenerated ?? 0
      ).toLocaleString()}`,
      color: blue,
    },
    {
      label: "PENDING FEES",
      value: `ETB ${Number(
        generatedReportData.metrics?.pendingFees ?? 0
      ).toLocaleString()}`,
      color: green,
    },
    {
      label: "STUDENTS",
      value:
        generatedReportData.metrics?.totalStudents ?? 0,
      color: blue,
    },
  ];
}

if (reportType === "attendance") {
  summaryCards = [
    {
      label: "TOTAL STUDENTS",
      value:
        generatedReportData.metrics?.totalStudents ?? 0,
      color: blue,
    },
    {
      label: "ATTENDANCE RATE",
      value: `${generatedReportData.metrics?.attendanceRate ?? 0}%`,
      color: green,
    },
    {
      label: "STUDENTS ABSENT",
      value:
        Math.max(
          0,
          (generatedReportData.metrics?.totalStudents ?? 0) -
            Math.round(
              ((generatedReportData.metrics?.attendanceRate ?? 0) / 100) *
                (generatedReportData.metrics?.totalStudents ?? 0)
            )
        ),
      color: blue,
    },
  ];
}

if (reportType === "academic") {
  summaryCards = [
    {
      label: "TOTAL STUDENTS",
      value:
        generatedReportData.metrics?.totalStudents ?? 0,
      color: blue,
    },
    {
      label: "ACADEMIC SCORE",
      value:
        `${generatedReportData.metrics?.academicScore ?? 0}%`,
      color: green,
    },
    {
      label: "TEACHERS",
      value:
        generatedReportData.metrics?.teachersCount ?? 0,
      color: blue,
    },
  ];
}

  const summaryWidth = 57;
  const summaryGap = 7;

  summaryCards.forEach(
    (card, index) => {
      const x =
        15 +
        index *
          (summaryWidth + summaryGap);

      doc.setFillColor(...white);

      doc.roundedRect(
        x,
        y,
        summaryWidth,
        32,
        5,
        5,
        "F"
      );

      doc.setDrawColor(...borderBlue);
      doc.roundedRect(
        x,
        y,
        summaryWidth,
        32,
        5,
        5,
        "S"
      );

      // top accent
      doc.setFillColor(...card.color);

      doc.roundedRect(
        x,
        y,
        summaryWidth,
        4,
        5,
        5,
        "F"
      );

      doc.setTextColor(...gray);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.5);

      doc.text(
        card.label,
        x + 6,
        y + 12
      );

      doc.setTextColor(...darkGray);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);

      doc.text(
        String(card.value),
        x + 6,
        y + 24
      );
    }
  );

  y += 45;

  // ----------------------------------------------------------
  // STATUS BOX
  // ----------------------------------------------------------
  doc.setFillColor(240, 253, 244);

  doc.roundedRect(
    15,
    y,
    pageWidth - 30,
    25,
    5,
    5,
    "F"
  );

  doc.setDrawColor(134, 239, 172);

  doc.roundedRect(
    15,
    y,
    pageWidth - 30,
    25,
    5,
    5,
    "S"
  );

  doc.setTextColor(...green);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);

  doc.text(
    "REPORT STATUS",
    22,
    y + 9
  );

  doc.setTextColor(...darkGray);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);

  doc.text(
    generatedReportData.metrics?.status ||
      "Verified",
    22,
    y + 17
  );

  y += 38;

  // ----------------------------------------------------------
  // REPORT DETAILS
  // ----------------------------------------------------------
  doc.setTextColor(...navy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);

  doc.text(
    "Report Details",
    15,
    y
  );

  y += 8;

  const details = [
    [
      "Report Category",
      generatedReportData.title,
    ],
    [
      "School",
      schoolName,
    ],
    [
      "Branch",
      generatedReportData.branchName ||
        "All Branches",
    ],
    [
      "Academic Year",
      selectedYear,
    ],
    [
      "Generated Date",
      generatedReportData.dateGenerated,
    ],
  ];

  details.forEach(
    ([label, value], index) => {
      const rowY = y + index * 12;

      if (index % 2 === 0) {
        doc.setFillColor(
          248,
          250,
          252
        );

        doc.rect(
          15,
          rowY - 6,
          pageWidth - 30,
          11,
          "F"
        );
      }

      doc.setTextColor(...gray);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);

      doc.text(
        label,
        20,
        rowY
      );

      doc.setTextColor(...darkGray);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);

      doc.text(
        String(value || "-"),
        75,
        rowY
      );
    }
  );

  // ----------------------------------------------------------
  // FOOTER
  // ----------------------------------------------------------
  const footerY =
    pageHeight - 24;

  doc.setFillColor(...navy);

  doc.rect(
    0,
    footerY,
    pageWidth,
    24,
    "F"
  );

  doc.setFillColor(...blue);

  doc.rect(
    0,
    footerY,
    pageWidth,
    2,
    "F"
  );

  doc.setTextColor(...white);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
doc.text(
  "Generated by",
  15,
  footerY + 10
);

doc.text(
  currentUser.name || "System User",
  15,
  footerY + 16
);

  // Role
  doc.setFont("helvetica", "bold");

doc.text(
  "Role",
  pageWidth / 2,
  footerY + 10,
  { align: "center" }
);

doc.text(
  currentUser.role || userRole,
  pageWidth / 2,
  footerY + 16,
  { align: "center" }
);

  // System
  doc.setFont("helvetica", "bold");

  doc.text(
    "MaamulX ERP",
    pageWidth - 15,
    footerY + 10,
    { align: "right" }
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);

  doc.text(
    "Official School Management System",
    pageWidth - 15,
    footerY + 16,
    { align: "right" }
  );

  // ----------------------------------------------------------
  // PAGE NUMBER
  // ----------------------------------------------------------
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);

  doc.text(
    "Page 1",
    pageWidth - 15,
    pageHeight - 5,
    { align: "right" }
  );

  // ----------------------------------------------------------
  // SAVE
  // ----------------------------------------------------------
  const safeSchoolName =
    schoolName
      .replace(/[^a-zA-Z0-9]/g, "_")
      .substring(0, 40);

  const safeReportType =
    String(
      generatedReportData.title ||
        "School_Report"
    )
      .replace(/[^a-zA-Z0-9]/g, "_")
      .substring(0, 40);

  doc.save(
    `${safeSchoolName}_${safeReportType}_${new Date()
      .toISOString()
      .split("T")[0]}.pdf`
  );
};
  // ==========================================================
  // 6. AI INSIGHTS
  // ==========================================================

  const latestAcademicEntry =
    [...academicPerformanceData]
      .reverse()
      .find(
        (entry) =>
          entry.Mathematics > 0
      );

  const academicAvg =
    latestAcademicEntry
      ? latestAcademicEntry.Mathematics
      : null;

  const avgTeachersPerBranch =
    branchesList.length > 0
      ? Math.round(
          (dbStats.teachersCount ?? 0) /
            branchesList.length
        )
      : dbStats.teachersCount ?? 0;

  const aiAttendanceDesc =
    dbStats.attendanceRate != null
      ? `${t.attendanceToday}: ${dbStats.attendanceRate}% (${dbStats.studentsCount ?? 0} ${t.students.toLowerCase()})`
      : t.noDataFound;

  const aiFeeDesc =
    dbStats.pendingFeesCount != null &&
    dbStats.pendingFeesCount > 0
      ? `${dbStats.pendingFeesCount} ${t.students.toLowerCase()} — $${(dbStats.pendingFees ?? 0).toLocaleString()} ${t.pending.toLowerCase()}`
      : t.noDataFound;

  const aiAcademicDesc =
    academicAvg != null
      ? `${t.academicOverview}: ${academicAvg}%`
      : t.noDataFound;

  const aiStaffDesc =
    branchesList.length > 0
      ? `${dbStats.teachersCount ?? 0} ${t.teachers.toLowerCase()} — ~${avgTeachersPerBranch}/${t.branchPerformance.toLowerCase()}`
      : `${dbStats.teachersCount ?? 0} ${t.teachers.toLowerCase()}`;

  // ==========================================================
  // 7. ROLE ROUTER
  // ==========================================================

  const effectiveRole =
    currentUser.role || userRole;

  const isOwner =
    isOwnerRole(effectiveRole);

  const isManager =
    isManagerRole(effectiveRole);

  const isTeacher =
    isTeacherRole(effectiveRole);

  const isCashier =
    isCashierRole(effectiveRole);

  const isRegistrar =
    isRegistrarRole(effectiveRole);

  const showFullDashboard =
    isOwner || isManager;

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loadingMetadata) {
    return (
      <CustomLoader
        message="Loading MaamulX System Data..."
      />
    );
  }

  // ==========================================================
  // COMMON PROPS
  // ==========================================================

  const dashboardProps = {
    t,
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
  };

  // ==========================================================
  // MAIN DASHBOARD
  // ==========================================================

  return (
    <div
      className={`relative min-h-screen p-4 sm:p-6 md:p-8 space-y-6 transition-colors duration-300 overflow-x-hidden font-sans ${
        darkMode
          ? "bg-[#0B1120] text-[#F8FAFC]"
          : "bg-[#F8FAFC] text-[#0F172A]"
      }`}
    >
      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: "-720px",
                left: "-150px",
                width: "750px",
                height: "750px",
                background:
                  "radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)",
                boxShadow:
                  "inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)",
              }}
            />

            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background:
                  "radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)",
                boxShadow:
                  "0 0 100px rgba(59, 130, 246, 0.4)",
              }}
            />
          </>
        )}

        {!darkMode && (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />

            <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          </>
        )}

        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${
              darkMode ? "0.22" : "0.08"
            }), transparent)`,
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode
                ? "rgba(255, 255, 255, 0.07)"
                : "rgba(15, 23, 42, 0.035)"
            } 1.4px, transparent 1.4px)`,
            backgroundSize: "28px 28px",
          }}
        />

        <svg
          className="w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="waveRibbonGrad"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop
                offset="0%"
                stopColor="#3B82F6"
                stopOpacity="0.2"
              />
              <stop
                offset="35%"
                stopColor="#60A5FA"
                stopOpacity="1"
              />
              <stop
                offset="70%"
                stopColor="#3B82F6"
                stopOpacity="0.8"
              />
              <stop
                offset="100%"
                stopColor="#1D4ED8"
                stopOpacity="0.2"
              />
            </linearGradient>

            <filter
              id="glow"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur
                stdDeviation={
                  darkMode ? "6" : "2"
                }
                result="blur"
              />

              <feComposite
                in="SourceGraphic"
                in2="blur"
                operator="over"
              />
            </filter>
          </defs>

          <g
            filter="url(#glow)"
            style={{
              stroke:
                "url(#waveRibbonGrad)",
              strokeWidth:
                darkMode
                  ? "2px"
                  : "1.2px",
              fill: "none",
              opacity:
                darkMode ? 0.95 : 0.65,
            }}
          >
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />

            <path
              d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365"
              opacity="0.7"
            />

            <path
              d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350"
              opacity="0.4"
            />
          </g>
        </svg>
      </div>

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div className="relative z-10 space-y-6">

        {/* ====================================================
            HEADER
        ==================================================== */}

        <div
          className={`px-6 py-4 rounded-3xl border shadow-lg backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
            darkMode
              ? "bg-[#0B1120]/90 border-blue-500/20 shadow-blue-950/20"
              : "bg-white/90 border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, #2563EB, #3B82F6)",
              }}
            >
              MX
            </div>

            <div>
              {loadingMetadata ? (
                <div className="flex items-center gap-2 py-2">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-500" />

                  <span className="text-xs text-slate-400">
                    Loading profile...
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
                      {currentUser.school ||
                        "MaamulX School"}
                    </span>

                    <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                      <Calendar size={11} />

                      {t.academicYear}{" "}
                      {selectedYear}
                    </span>
                  </div>

                  <h1 className="text-xl font-black tracking-tight mt-0.5">
                    {t.Welcome},{" "}
                    {currentUser.name ||
                      "User"}
                  </h1>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {showFullDashboard && (
              <div className="flex items-center gap-1.5 bg-blue-500/10 p-1 rounded-2xl border border-blue-500/20">
                <button
                  onClick={() =>
                    setIsInvoiceModalOpen(
                      true
                    )
                  }
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                    darkMode
                      ? "bg-blue-600 hover:bg-blue-500 text-white"
                      : "bg-blue-600 hover:bg-blue-700 text-white"
                  }`}
                >
                  <Plus size={13} />
                  {t.createInvoice}
                </button>

                <button
                  onClick={() =>
                    setIsReportModalOpen(
                      true
                    )
                  }
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    darkMode
                      ? "hover:bg-slate-800 text-blue-400"
                      : "hover:bg-slate-100 text-blue-700"
                  }`}
                >
                  <FileSpreadsheet size={13} />
                  {t.report}
                </button>
              </div>
            )}

            {showFullDashboard &&
              isOwner && (
                <select
                  value={
                    selectedBranchId
                  }
                  onChange={(e) =>
                    setSelectedBranchId(
                      e.target.value
                    )
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border outline-none cursor-pointer transition ${
                    darkMode
                      ? "bg-slate-900 border-blue-500/20 text-white focus:border-blue-500 [&>option]:bg-slate-900 [&>option]:text-white"
                      : "bg-white border-slate-200 text-slate-900 focus:border-blue-500 [&>option]:bg-white [&>option]:text-slate-900"
                  }`}
                >
                  <option value="all">
                    {t.allBranches}
                  </option>

                  {branchesList.map(
                    (branch) => (
                      <option
                        key={branch.id}
                        value={branch.id}
                      >
                        {
                          branch.branch_name
                        }
                      </option>
                    )
                  )}
                </select>
              )}
          </div>
        </div>

        {/* ====================================================
            ROLE ROUTER
        ==================================================== */}

        {isOwner && (
          <OwnerDashboard
            {...dashboardProps}
          />
        )}

        {isManager && !isOwner && (
          <ManagerDashboard
            {...dashboardProps}
          />
        )}

        {isCashier && (
          <CashierDashboard
            {...dashboardProps}
          />
        )}

        {isRegistrar && (
          <RegistrarDashboard
            {...dashboardProps}
          />
        )}

        {isTeacher && (
          <TeacherDashboard
            {...dashboardProps}
          />
        )}

        {!isOwner &&
          !isManager &&
          !isCashier &&
          !isRegistrar &&
          !isTeacher && (
            <div
              className={`p-6 rounded-3xl border text-sm text-slate-400 ${
                darkMode
                  ? "bg-[#0B1120] border-blue-500/15"
                  : "bg-white border-slate-200"
              }`}
            >
              No dashboard view is
              configured for this
              role yet.
            </div>
          )}
      </div>

      {/* ======================================================
          INVOICE MODAL
      ====================================================== */}

      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg p-6 rounded-3xl border shadow-2xl ${
              darkMode
                ? "bg-[#0B1120] border-blue-500/30 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <CreditCard size={16} />
                </div>

                <h3 className="text-lg font-black">
                  {t.modalTitle}
                </h3>
              </div>

              <button
                onClick={() =>
                  setIsInvoiceModalOpen(
                    false
                  )
                }
                className="p-1.5 rounded-xl hover:bg-slate-500/20 transition text-slate-400"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={
                handleCreateInvoiceSubmit
              }
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-bold mb-1 text-slate-400">
                  {t.studentNameLabel}
                </label>

                <input
                  type="text"
                  required
                  placeholder="e.g. Mohamed Abdi"
                  value={
                    invoiceForm.studentName
                  }
                  onChange={(e) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      studentName:
                        e.target.value,
                    })
                  }
                  className={`w-full p-3 rounded-xl border outline-none font-medium transition ${
                    darkMode
                      ? "bg-slate-900 border-slate-800 text-white focus:border-blue-500"
                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-400">
                  {t.feeNameLabel}
                </label>

                <input
                  type="text"
                  required
                  placeholder="e.g. Term 3 Tuition Fee & Lab"
                  value={
                    invoiceForm.feeName
                  }
                  onChange={(e) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      feeName:
                        e.target.value,
                    })
                  }
                  className={`w-full p-3 rounded-xl border outline-none font-medium transition ${
                    darkMode
                      ? "bg-slate-900 border-slate-800 text-white focus:border-blue-500"
                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500"
                  }`}
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-slate-400">
                  {t.amountLabel}
                </label>

                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 250"
                  value={
                    invoiceForm.amount
                  }
                  onChange={(e) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      amount:
                        e.target.value,
                    })
                  }
                  className={`w-full p-3 rounded-xl border outline-none font-medium transition ${
                    darkMode
                      ? "bg-slate-900 border-slate-800 text-white focus:border-blue-500"
                      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500"
                  }`}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-500/10">
                <button
                  type="button"
                  onClick={() =>
                    setIsInvoiceModalOpen(
                      false
                    )
                  }
                  className="px-4 py-2.5 rounded-xl border border-slate-500/30 font-bold text-slate-400 hover:bg-slate-500/10 transition"
                >
                  {t.cancel}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/30 transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSubmitting && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}

                  <CreditCard size={14} />

                  {isSubmitting
                    ? "Processing..."
                    : t.saveInvoice}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================
          REPORT MODAL
      ====================================================== */}

      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            className={`w-full max-w-xl p-6 rounded-3xl border shadow-2xl ${
              darkMode
                ? "bg-[#0B1120] border-blue-500/30 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <FileSpreadsheet size={16} />
                </div>

                <h3 className="text-lg font-black">
                  {t.reportModalTitle}
                </h3>
              </div>

              <button
                onClick={() => {
                  setIsReportModalOpen(
                    false
                  );
                  setGeneratedReportData(
                    null
                  );
                }}
                className="p-1.5 rounded-xl hover:bg-slate-500/20 transition text-slate-400"
              >
                <X size={18} />
              </button>
            </div>

            {!generatedReportData ? (
              <form
                onSubmit={
                  handleGenerateReport
                }
                className="space-y-4 text-xs"
              >
                <div>
                  <label className="block font-bold mb-1 text-slate-400">
                    {t.reportTypeLabel}
                  </label>

                  <select
                    value={reportType}
                    onChange={(e) =>
                      setReportType(
                        e.target.value
                      )
                    }
                    className={`w-full p-3 rounded-xl border outline-none font-medium transition cursor-pointer ${
                      darkMode
                        ? "bg-slate-900 border-slate-800 text-white"
                        : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                  >
                    <option value="financial">
                      {t.financialReport}
                    </option>

                    <option value="attendance">
                      {t.attendanceReport}
                    </option>

                    <option value="academic">
                      {t.academicReport}
                    </option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-slate-400">
                  <p className="font-bold text-blue-500 mb-1">
                    MaamulX Enterprise
                    Report Engine
                  </p>

                  <p>
                    This report compiles
                    verified live database
                    records for{" "}
                    {currentUser.school}{" "}
                    matching the selected
                    category.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-500/10">
                  <button
                    type="button"
                    onClick={() =>
                      setIsReportModalOpen(
                        false
                      )
                    }
                    className="px-4 py-2.5 rounded-xl border border-slate-500/30 font-bold text-slate-400 hover:bg-slate-500/10 transition"
                  >
                    {t.close}
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isGeneratingReport
                    }
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-600/30 transition disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isGeneratingReport && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}

                    <Sparkles size={14} />

                    {isGeneratingReport
                      ? "Generating..."
                      : t.generateReportBtn}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-xs">
                <div
                  className={`p-5 rounded-2xl border ${
                    darkMode
                      ? "bg-slate-900 border-slate-800"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex justify-between items-start mb-4 pb-3 border-b border-slate-500/20">
                    <div>
                      <h4 className="text-sm font-black text-blue-500">
                        {
                          generatedReportData.title
                        }
                      </h4>

                      <p className="text-slate-400">
                        {
                          generatedReportData.school
                        }
                      </p>
                    </div>

                    <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 px-2.5 py-1 rounded-full">
                      {
                        generatedReportData.dateGenerated
                      }
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                      <span className="text-slate-400 block">
                        Total Students
                      </span>

                      <strong className="text-sm font-black">
                        {
                          generatedReportData
                            .metrics
                            .totalStudents
                        }
                      </strong>
                    </div>

                    <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                      <span className="text-slate-400 block">
                        Revenue Tracked
                      </span>

                      <strong className="text-sm font-black text-blue-500">
                        {
                          generatedReportData
                            .metrics
                            .revenueGenerated
                        }
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Status:{" "}
                      <strong className="text-green-500">
                        {
                          generatedReportData
                            .metrics
                            .status
                        }
                      </strong>
                    </span>

                    <span>
                      System: MaamulX ERP Core
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
  onClick={handleExportPDF}
  className="px-4 py-2.5 rounded-xl border border-blue-500/30 text-blue-500 hover:bg-blue-500/10 font-bold transition flex items-center gap-1.5"
>
  <Printer size={14} />
  {t.exportPDF}
</button>

                  <button
                    onClick={() => {
                      setIsReportModalOpen(
                        false
                      );
                      setGeneratedReportData(
                        null
                      );
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    {t.close}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <NetworkSensor darkMode={darkMode} />
    </div>
  );
}