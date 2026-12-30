import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Clock3,
  Database,
  GraduationCap,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  CalendarCheck,
  CircleHelp,
  Zap,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { db } from "../offline/db";

type Role =
  | "owner"
  | "manager"
  | "registrar"
  | "cashier"
  | "teacher";

type Profile = {
  id?: string;
  school_id?: string | null;
  school_branch_id?: string | null;
  role_name?: string | null;
  role_key?: string | null;
  user_role?: string | null;
  role?: string | { name?: string | null } | null;
};

type Branch = { id: string; name: string };

type InsightType = "warning" | "opportunity" | "info" | "success";

type InsightItem = {
  id: string;
  type: InsightType;
  category: string;
  title: string;
  description: string;
  reason: string;
  evidence: string;
  confidence: number;
  targetRole: Role[];
  actionLabel?: string;
  actionRoute?: string;
};

type DashboardData = {
  students: number;
  activeStudents: number;
  newStudents: number;
  previousNewStudents: number;
  previousAttendanceRate: number;
  previousAttendanceRecords: number;
  pendingPayments: number;
  pendingAmount: number;
  absentRecords: number;
  attendanceRecords: number;
  attendanceRate: number;
  totalExams: number;
  unpublishedExams: number;
  draftResults: number;
  classes: number;
  lastUpdated: Date | null;
};

const PROFILE_CACHE = "maamulx_ai_insights_profile_v1";
const BRANCHES_CACHE_PREFIX = "maamulx_ai_insights_branches_v1";
const BRANCH_FILTER_PREFIX = "maamulx_ai_insights_branch_filter_v1";

const EMPTY_DATA: DashboardData = {
  students: 0,
  activeStudents: 0,
  newStudents: 0,
  previousNewStudents: 0,
  previousAttendanceRate: 0,
  previousAttendanceRecords: 0,
  pendingPayments: 0,
  pendingAmount: 0,
  absentRecords: 0,
  attendanceRecords: 0,
  attendanceRate: 0,
  totalExams: 0,
  unpublishedExams: 0,
  draftResults: 0,
  classes: 0,
  lastUpdated: null,
};

// Translations for English, Somali, and Amharic linked with appContext
const translations = {
  en: {
    title: "AI Insights",
    subtitle: "School data-driven analysis, explained warnings, and guidance to help you make decisions.",
    online: "Online", offline: "Offline", refresh: "Refresh", refreshing: "Analyzing...",
    role: "Role", branchScoped: "Branch-scoped data", schoolScoped: "School-wide data",
    allBranches: "All branches", assignedBranch: "Assigned branch", branchLabel: "Branch", chooseBranch: "Choose branch", noBranches: "No branches found",
    dataConnected: "Data connected", dataNotFullyUpdated: "Data could not be fully refreshed", retry: "Try again", loginRequired: "Please sign in again.", warningLabel: "WARNING", opportunityLabel: "OPPORTUNITY", healthyLabel: "HEALTHY", insightLabel: "DATA INSIGHT",
    databaseMetrics: "Metrics retrieved from the database", visibleStudents: "Visible students", active: "active",
    attendance30Days: "Attendance (30 days)", absences: "absences", unpublishedExamsLabel: "Unpublished exams",
    draftResultsLabel: "Draft/submitted results", draftResultsDetail: "draft/submitted results",
    pendingPaymentsLabel: "Pending payments", paymentRecords: "Payment records", insightsFound: "insights found",
    openStudents: "Open students", offlineNoCache: "You are offline and no AI Insights data has been saved for this school and role.",
    cachedFallback: "The latest data could not be loaded; showing the most recently saved data.",
    schoolIdMissing: "School ID was not found. Make sure this user is linked to the correct school.",
    managerBranchMissing: "This manager has not been assigned a school branch. School-wide data will not be shown to a manager.",
    analyticsReadError: "AI Insights data could not be loaded.", lastUpdated: "Last updated",
    warnings: "Warnings found", opportunities: "Opportunities", healthy: "Healthy conditions",
    signals: "School data signals", attendanceWindow: "Attendance window: 30 days",
    trendsTitle: "30-day trends", trendsSubtitle: "Current-period signals from verified school records.",
    admissionsTrend: "New student registrations", attendanceTrend: "Attendance rate",
    previousPeriod: "Previous 30 days", currentPeriod: "Latest 30 days", trendUp: "up", trendDown: "down", trendUnchanged: "unchanged",
    qualityTitle: "Data quality & readiness", qualitySubtitle: "A quick check of core data needed for useful insights.",
    qualityChecks: "checks passed", qualityStudents: "Student records available", qualityClasses: "Active classes available",
    qualityAttendance: "Attendance records available", qualityExams: "Exam publication reviewed", qualityResults: "Result workflow reviewed",
    priorityCritical: "CRITICAL", priorityHigh: "HIGH", priorityMedium: "MEDIUM", priorityLow: "LOW", priorityLabel: "Priority",
    feedTitle: "Intelligence feed", feedSub: "Every recommendation includes a reason and supporting data.",
    noInsights: "No insights generated", noInsightsDesc: "Not enough data was found or insights are not available for your role.",
    reason: "Reason", evidence: "Supporting evidence", analyzed: "This data has been analyzed",
    howTo: "How to understand AI Insights", howToDesc: "This dashboard produces rule-based analytical insights derived from your data.",
    ownerRole: "Owner", managerRole: "Manager", registrarRole: "Registrar", cashierRole: "Cashier", teacherRole: "Teacher", staffRole: "Staff",
  },
  so: {
    title: "AI Insights",
    subtitle: "Falanqayn ku salaysan xogta dugsiga, digniino la sharxay, iyo tilmaamo kaa caawinaya go'aan qaadashada.",
    online: "Online", offline: "Offline", refresh: "Cusboonaysii", refreshing: "Falanqaynaya...",
    role: "Doorka", branchScoped: "Xogta laanta", schoolScoped: "Xogta dugsiga oo dhan",
    allBranches: "Dhammaan laamaha", assignedBranch: "Laanta laguu qoondeeyey", branchLabel: "Laanta", chooseBranch: "Dooro laanta", noBranches: "Laamo lama helin",
    dataConnected: "Xogtu way xidhan tahay", dataNotFullyUpdated: "Xogta si buuxda looma cusboonaysiin", retry: "Isku day mar kale", loginRequired: "Fadlan mar kale gal nidaamka.", warningLabel: "DIGNIIN", opportunityLabel: "FURSAD", healthyLabel: "WANAAGSAN", insightLabel: "FAHANKA XOGTA",
    databaseMetrics: "Cabbirrada laga soo akhriyey kaydka xogta", visibleStudents: "Ardayda muuqata", active: "firfircoon",
    attendance30Days: "Xaadirinta (30 maalmood)", absences: "maqnaansho", unpublishedExamsLabel: "Imtixaannada aan la daabicin",
    draftResultsLabel: "Natiijooyin qabyo/diran", draftResultsDetail: "natiijooyin qabyo/diran",
    pendingPaymentsLabel: "Lacag-bixinno sugaya", paymentRecords: "Diiwaannada lacag-bixinta", insightsFound: "tilmaamood ayaa la helay",
    openStudents: "Fur ardayda", offlineNoCache: "Internet ma jiro, mana jirto xog AI Insights ah oo hore loogu kaydiyey dugsigan iyo doorkan.",
    cachedFallback: "Xogta cusub lama heli karin; waxaa la tusayaa xogtii ugu dambaysay ee la kaydiyey.",
    schoolIdMissing: "School ID lama helin. Hubi in user-ka lagu xidhay dugsiga saxda ah.",
    managerBranchMissing: "Maareeyahan looma qoondeyn laan dugsi. Xogta dugsiga oo dhan lama tusayo maareeyaha.",
    analyticsReadError: "Xogta AI Insights lama soo akhrin karin.", lastUpdated: "La cusboonaysiiyey",
    warnings: "Digniinaha la helay", opportunities: "Fursadaha", healthy: "Xaalado wanaagsan",
    signals: "Cabbirrada xogta dugsiga", attendanceWindow: "Muddada xaadirinta: 30 maalmood",
    trendsTitle: "Tilmaamayaasha 30-ka maalmood", trendsSubtitle: "Calaamadaha muddadan ee laga helay diiwaannada dugsiga.",
    admissionsTrend: "Diiwaangelinta ardayda cusub", attendanceTrend: "Heerka xaadirinta",
    previousPeriod: "30-kii maalmood ee ka horreeyey", currentPeriod: "30-ka maalmood ee u dambeeyey", trendUp: "kor ayuu u kacay", trendDown: "hoos ayuu u dhacay", trendUnchanged: "isma beddelin",
    qualityTitle: "Tayada xogta iyo diyaar-garowga", qualitySubtitle: "Hubin kooban oo ku saabsan xogta aasaasiga ah ee falanqaynta.",
    qualityChecks: "hubin ayaa gudubtay", qualityStudents: "Diiwaanka ardayda waa jiraa", qualityClasses: "Fasallo firfircoon waa jiraan",
    qualityAttendance: "Diiwaanka xaadirintu waa jiraa", qualityExams: "Daabacaadda imtixaannada waa la hubiyey", qualityResults: "Socodka natiijooyinka waa la hubiyey",
    priorityCritical: "MUHIIM AAD U SAREEYA", priorityHigh: "SARE", priorityMedium: "DHEXE", priorityLow: "HOOSE", priorityLabel: "Mudnaan",
    feedTitle: "Talooyinka sirdoonka", feedSub: "Talo kasta waxaa la socda sabab iyo xogta taageeraysa.",
    noInsights: "Ma jiraan tilmaamo la soo saaray", noInsightsDesc: "Xog ku filan lama helin ama doorkaaga kuma jiraan tilmaamahan.",
    reason: "Sababta", evidence: "Xogta taageeraysa", analyzed: "Xogtan waa la falanqeeyey",
    howTo: "Sida loo fahmo AI Insights", howToDesc: "Dashboard-kani wuxuu soo saaraa falanqayn ku salaysan xeerar iyo xogta Supabase.",
    ownerRole: "Mulkiile", managerRole: "Maamule", registrarRole: "Diiwaangeliye", cashierRole: "Qasnade", teacherRole: "Macallin", staffRole: "Shaqaale",
  },
  am: {
    title: "AI Insights",
    subtitle: "በትምህርት ቤት መረጃ ላይ የተመሰረተ ትንተና፣ የተብራሩ ማስጠንቀቂያዎች እና ውሳኔ ለመስጠት የሚረዱ መመሪያዎች።",
    online: "በመስመር ላይ", offline: "ከመስመር ውጭ", refresh: "አድስ", refreshing: "በመተንተን ላይ...",
    role: "ሚና", branchScoped: "የቅርንጫፍ መረጃ", schoolScoped: "የትምህርት ቤቱ አጠቃላይ መረጃ",
    allBranches: "ሁሉም ቅርንጫፎች", assignedBranch: "የተመደበው ቅርንጫፍ", branchLabel: "ቅርንጫፍ", chooseBranch: "ቅርንጫፍ ይምረጡ", noBranches: "ምንም ቅርንጫፍ አልተገኘም",
    dataConnected: "ዳታ ተገናኝቷል", dataNotFullyUpdated: "ዳታውን ሙሉ በሙሉ ማደስ አልተቻለም", retry: "እንደገና ይሞክሩ", loginRequired: "እባክዎ እንደገና ይግቡ።", warningLabel: "ማስጠንቀቂያ", opportunityLabel: "ዕድል", healthyLabel: "ጥሩ", insightLabel: "የዳታ ግንዛቤ",
    databaseMetrics: "ከዳታቤዝ የተወሰዱ መለኪያዎች", visibleStudents: "የሚታዩ ተማሪዎች", active: "ንቁ",
    attendance30Days: "ክትትል (30 ቀናት)", absences: "መቅረቶች", unpublishedExamsLabel: "ያልታተሙ ፈተናዎች",
    draftResultsLabel: "ረቂቅ/የተላኩ ውጤቶች", draftResultsDetail: "ረቂቅ/የተላኩ ውጤቶች",
    pendingPaymentsLabel: "በመጠባበቅ ላይ ያሉ ክፍያዎች", paymentRecords: "የክፍያ መዝገቦች", insightsFound: "ግንዛቤዎች ተገኝተዋል",
    openStudents: "ተማሪዎችን ክፈት", offlineNoCache: "ከመስመር ውጭ ነዎት፤ ለዚህ ትምህርት ቤትና ሚና የተቀመጠ AI Insights ዳታ የለም።",
    cachedFallback: "አዲስ ዳታ ማግኘት አልተቻለም፤ በቅርቡ የተቀመጠው ዳታ እየታየ ነው።",
    schoolIdMissing: "የትምህርት ቤቱ ID አልተገኘም። ተጠቃሚው ከትክክለኛው ትምህርት ቤት ጋር መያያዙን ያረጋግጡ።",
    managerBranchMissing: "ለዚህ አስተዳዳሪ ቅርንጫፍ አልተመደበም። የትምህርት ቤቱ ሙሉ ዳታ አይታይም።",
    analyticsReadError: "የAI Insights ዳታ ማንበብ አልተቻለም።", lastUpdated: "የተዘመነበት ጊዜ",
    warnings: "የተገኙ ማስጠንቀቂያዎች", opportunities: "እድሎች", healthy: "ጥሩ ሁኔታዎች",
    signals: "የትምህርት ቤት ዳታ መለኪያዎች", attendanceWindow: "የክትትል ጊዜ: 30 ቀናት",
    trendsTitle: "የ30 ቀናት አመልካቾች", trendsSubtitle: "ከትምህርት ቤቱ መዝገቦች የተገኙ የአሁኑ ጊዜ ምልክቶች።",
    admissionsTrend: "አዲስ የተማሪ ምዝገባዎች", attendanceTrend: "የመገኘት መጠን",
    previousPeriod: "ያለፉት 30 ቀናት", currentPeriod: "የመጨረሻዎቹ 30 ቀናት", trendUp: "ጨምሯል", trendDown: "ቀንሷል", trendUnchanged: "አልተለወጠም",
    qualityTitle: "የዳታ ጥራትና ዝግጁነት", qualitySubtitle: "ለትክክለኛ ግንዛቤ የሚያስፈልጉ ዋና ዳታዎች አጭር ምርመራ።",
    qualityChecks: "ምርመራዎች ተሳክተዋል", qualityStudents: "የተማሪ መዝገቦች አሉ", qualityClasses: "ንቁ ክፍሎች አሉ",
    qualityAttendance: "የመገኘት መዝገቦች አሉ", qualityExams: "የፈተና ህትመት ተመርምሯል", qualityResults: "የውጤት ሂደት ተመርምሯል",
    priorityCritical: "እጅግ ከፍተኛ", priorityHigh: "ከፍተኛ", priorityMedium: "መካከለኛ", priorityLow: "ዝቅተኛ", priorityLabel: "ቅድሚያ",
    feedTitle: "የትንተና ምክሮች", feedSub: "እያንዳንዱ ምክር ምክንያትና የሚደግፍ መረጃ አለው።",
    noInsights: "ምንም ግንዛቤ አልተፈጠረም", noInsightsDesc: "በቂ ዳታ አልተገኘም ወይም ለእርስዎ ሚና የሚሆን ግንዛቤ የለም።",
    reason: "ምክንያት", evidence: "የሚደግፍ ማስረጃ", analyzed: "ይህ ዳታ ተተንትኗል",
    howTo: "AI Insightsን እንዴት መረዳት ይቻላል", howToDesc: "ይህ ዳሽቦርድ ከSupabase ዳታ ላይ የተመሰረተ ትንተና ያቀርባል።",
    ownerRole: "ባለቤት", managerRole: "አስተዳዳሪ", registrarRole: "መዝጋቢ", cashierRole: "ገንዘብ ተቀባይ", teacherRole: "መምህር", staffRole: "ሰራተኛ",
  },
};

function formatCurrency(value: number, lang: "en" | "so" | "am"): string {
  const locale = lang === "am" ? "am-ET" : lang === "so" ? "en-ET" : "en-ET";
  return new Intl.NumberFormat(locale, { style: "currency", currency: "ETB", maximumFractionDigits: 2 }).format(value);
}

function readCache<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

const aiInsightsCacheId = (schoolId: string, userId: string, role: Role, branchId: string) => {
  const scope = role === "owner" && (!branchId || branchId === "all")
    ? "school-wide"
    : branchId || "no-branch";
  return `ai-insights:${schoolId}:${userId}:${role}:${scope}`;
};

async function readAiInsightsCache(
  schoolId: string,
  userId: string,
  role: Role,
  branchId: string,
): Promise<DashboardData | null> {
  if (!schoolId || !userId) return null;

  try {
    const cached = await db.reports.get(
      aiInsightsCacheId(schoolId, userId, role, branchId),
    );

    if (
      !cached ||
      cached.school_id !== schoolId ||
      cached.user_id !== userId ||
      cached.role !== role
    ) return null;

    const value = cached.data as Partial<DashboardData>;
    if (
      typeof value.students !== "number" ||
      typeof value.attendanceRate !== "number"
    ) return null;

    return {
      ...EMPTY_DATA,
      ...value,
      lastUpdated: value.lastUpdated
        ? new Date(value.lastUpdated as unknown as string)
        : null,
    };
  } catch {
    return null;
  }
}

async function writeAiInsightsCache(
  schoolId: string,
  userId: string,
  role: Role,
  branchId: string,
  data: DashboardData,
): Promise<void> {
  if (!schoolId || !userId) return;

  const now = new Date().toISOString();
  const cacheId = aiInsightsCacheId(schoolId, userId, role, branchId);

  await db.reports.put({
    id: cacheId,
    school_id: schoolId,
    user_id: userId,
    role,
    branch_id: branchId && branchId !== "all" ? branchId : null,
    data: {
      ...data,
      lastUpdated: data.lastUpdated?.toISOString() ?? null,
    },
    updated_at: now,
    cached_at: now,
  });
}

function normalizeRole(value: unknown): Role {
  const raw = String(
    typeof value === "object" && value !== null && "name" in value
      ? (value as { name?: string }).name ?? ""
      : value ?? "",
  )
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (["owner", "school owner", "super admin", "admin"].includes(raw)) {
    return "owner";
  }
  if (["manager", "branch manager"].includes(raw)) return "manager";
  if (["registrar", "diiwaangelin"].includes(raw)) return "registrar";
  if (["cashier", "maaliyad", "finance"].includes(raw)) return "cashier";
  if (["teacher", "macallin"].includes(raw)) return "teacher";

  return "teacher";
}

type SupportedLanguage = "en" | "so" | "am";

function normalizeLanguage(value: unknown): SupportedLanguage {
  const language = String(value ?? "").trim().toLowerCase();
  if (["en", "eng", "english"].includes(language)) return "en";
  if (["am", "amh", "amharic", "አማርኛ"].includes(language)) return "am";
  if (["so", "som", "somali", "af-soomaali"].includes(language)) return "so";
  return "so";
}

function formatNumber(value: number, language: SupportedLanguage = "en"): string {
  const locale = language === "am" ? "am-ET" : language === "so" ? "en-ET" : "en-US";
  return new Intl.NumberFormat(locale).format(value);
}

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

export default function AIInsights() {
  const navigate = useNavigate();
  // Using language and darkMode from app context
  const app = useApp() as { darkMode: boolean; language?: string; lang?: string };
  const { darkMode } = app;
  const language = app.language ?? app.lang;
  const { profile } = useAuthStore();

  // Map context language to supported keys ('so', 'en', 'am'), default to 'so' if not matched
  // Accept both short and three-letter language codes from appContext.
  // Supported values: en/eng, so/som, am/amh (plus their language names).
  const currentLang = normalizeLanguage(language);
  const t = translations[currentLang];

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const cachedProfile =
    (profile as Profile | null) ??
    readCache<Profile | null>(PROFILE_CACHE, null);

  const [role, setRole] = useState<Role>(() =>
    normalizeRole(
      cachedProfile?.role_name ??
        cachedProfile?.role_key ??
        cachedProfile?.user_role ??
        cachedProfile?.role,
    ),
  );

  const [schoolId, setSchoolId] = useState(
    String(cachedProfile?.school_id ?? ""),
  );
  const [branchId, setBranchId] = useState(
    String(cachedProfile?.school_branch_id ?? ""),
  );
  const [branches, setBranches] = useState<Branch[]>(() => {
    const initialSchoolId = String(cachedProfile?.school_id ?? "");
    return initialSchoolId
      ? readCache<Branch[]>(`${BRANCHES_CACHE_PREFIX}:${initialSchoolId}`, [])
      : [];
  });
  const [branchFilter, setBranchFilter] = useState<string>(() => {
    const initialSchoolId = String(cachedProfile?.school_id ?? "");
    return initialSchoolId
      ? readCache<string>(`${BRANCH_FILTER_PREFIX}:${initialSchoolId}`, "all")
      : "all";
  });

  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const dark = Boolean(darkMode);

  const cardClass = `
    rounded-2xl border p-4 sm:p-5 backdrop-blur-xl transition-all duration-300
    ${dark ? "bg-[#111827]/90 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.15)]" : "bg-white border-slate-200 shadow-sm"}
  `;

  const headingClass = dark ? "text-white" : "text-slate-900";
  const mutedClass = dark ? "text-slate-400" : "text-slate-500";

  const fetchAiData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    // Show the last verified snapshot immediately while live data refreshes.
    // This keeps the first screen from waiting for every Supabase request.
    if (navigator.onLine) {
      const initialRole = normalizeRole(
        cachedProfile?.role_name ??
          cachedProfile?.role_key ??
          cachedProfile?.user_role ??
          cachedProfile?.role,
      );
      const initialSchoolId = String(cachedProfile?.school_id ?? schoolId ?? "");
      const initialBranchId = initialRole === "owner"
        ? branchFilter
        : String(cachedProfile?.school_branch_id ?? branchId ?? "");
      const initialUserId = String(cachedProfile?.id ?? "");

      if (initialSchoolId && initialUserId) {
        const initialCache = await readAiInsightsCache(
          initialSchoolId,
          initialUserId,
          initialRole,
          initialBranchId,
        );

        if (initialCache) {
          setData(initialCache);
          setLastRefresh(initialCache.lastUpdated);
          setRole(initialRole);
          setLoading(false);
          setRefreshing(true);
        }
      }
    }

    // Offline mode: show only data cached for this school/role/scope.
    if (!navigator.onLine) {
      const offlineRole = normalizeRole(
        cachedProfile?.role_name ??
          cachedProfile?.role_key ??
          cachedProfile?.user_role ??
          cachedProfile?.role,
      );
      const offlineSchoolId = String(cachedProfile?.school_id ?? schoolId ?? "");
      const assignedOfflineBranch = String(cachedProfile?.school_branch_id ?? branchId ?? "");
      const offlineBranchId = offlineRole === "owner"
        ? branchFilter
        : assignedOfflineBranch;
      const offlineUserId = String(cachedProfile?.id ?? "");
      const cachedData = await readAiInsightsCache(
        offlineSchoolId,
        offlineUserId,
        offlineRole,
        offlineBranchId,
      );

      if (cachedData) {
        setData(cachedData);
        setLastRefresh(cachedData.lastUpdated);
        setRole(offlineRole);
        setSchoolId(offlineSchoolId);
        setBranchId(offlineBranchId);
        setError("");
      } else {
        setData(EMPTY_DATA);
        setLastRefresh(null);
        setError(t.offlineNoCache);
      }

      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error(t.loginRequired);

      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("id, school_id, school_branch_id, roles(name)")
        .eq("id", user.id)
        .maybeSingle();

      if (userError) throw userError;

      const joinedRole = userData
        ? Array.isArray(userData.roles)
          ? userData.roles[0]?.name
          : (userData.roles as { name?: string } | null)?.name
        : null;

      const resolvedRole = normalizeRole(
        joinedRole ??
          cachedProfile?.role_name ??
          cachedProfile?.role_key ??
          cachedProfile?.user_role ??
          cachedProfile?.role,
      );

      const resolvedSchoolId = String(
        userData?.school_id ?? cachedProfile?.school_id ?? "",
      );

      const resolvedBranchId = String(
        userData?.school_branch_id ??
          cachedProfile?.school_branch_id ??
          "",
      );

      setRole(resolvedRole);
      setSchoolId(resolvedSchoolId);
      setBranchId(resolvedBranchId);

      if (!resolvedSchoolId) {
        throw new Error(
          t.schoolIdMissing,
        );
      }

      // Owner sees the whole school. Manager must always have an assigned branch.
      if (resolvedRole === "manager" && !resolvedBranchId) {
        throw new Error(
          t.managerBranchMissing,
        );
      }

      let queryBranchId = resolvedBranchId;
      if (resolvedRole === "owner") {
        const { data: branchRows, error: branchError } = await supabase
          .from("school_branches")
          .select("id, branch_name")
          .eq("school_id", resolvedSchoolId)
          .order("branch_name", { ascending: true });
        if (branchError) throw branchError;
        const availableBranches = (branchRows ?? []).map((row: { id: string; branch_name?: string | null; name?: string | null }) => ({
          id: row.id,
          name: String(row.branch_name ?? row.name ?? ""),
        })) as Branch[];
        setBranches(availableBranches);
        try {
          localStorage.setItem(
            `${BRANCHES_CACHE_PREFIX}:${resolvedSchoolId}`,
            JSON.stringify(availableBranches),
          );
        } catch {
          // Keep the live selector usable even if local storage is unavailable.
        }
        if (branchFilter !== "all" && !availableBranches.some((branch) => branch.id === branchFilter)) {
          setBranchFilter("all");
          try {
            localStorage.setItem(`${BRANCH_FILTER_PREFIX}:${resolvedSchoolId}`, "all");
          } catch {
            // Selection persistence is optional.
          }
          queryBranchId = "";
        } else {
          queryBranchId = branchFilter === "all" ? "" : branchFilter;
        }
      } else {
        queryBranchId = resolvedBranchId;
        if (resolvedBranchId) {
          setBranches((current) => current.some((branch) => branch.id === resolvedBranchId)
            ? current
            : [...current, { id: resolvedBranchId, name: t.assignedBranch }]);
        }
      }

      const isTeacher = resolvedRole === "teacher";
      const canViewFinance = ["owner", "manager", "cashier"].includes(
        resolvedRole,
      );

      let teacherId = "";
      let assignedClassIds: string[] = [];
      let visibleStudentIds: string[] | null = null;

      if (isTeacher) {
        const { data: teacher, error: teacherError } = await supabase
          .from("teachers")
          .select("id")
          .eq("user_id", user.id)
          .eq("school_id", resolvedSchoolId)
          .maybeSingle();

        if (teacherError) throw teacherError;

        teacherId = teacher?.id ?? "";

        if (teacherId) {
          let assignmentQuery = supabase
            .from("teacher_assignments")
            .select("class_id")
            .eq("school_id", resolvedSchoolId)
            .eq("teacher_id", teacherId);

          if (resolvedBranchId) {
            assignmentQuery = assignmentQuery.eq(
              "school_branch_id",
              resolvedBranchId,
            );
          }

          const { data: assignments, error: assignmentError } =
            await assignmentQuery;

          if (assignmentError) throw assignmentError;

          const assignmentRows = (assignments ?? []) as { class_id: string | null }[];
          assignedClassIds = [
            ...new Set(
              assignmentRows
                .map((item) => item.class_id)
                .filter((id): id is string => typeof id === "string" && id.length > 0),
            ),
          ];
        }

        if (assignedClassIds.length > 0) {
          const { data: studentClassRows, error: studentClassError } =
            await supabase
              .from("student_classes")
              .select("student_id")
              .in("class_id", assignedClassIds)
              .eq("status", "active");

          if (studentClassError) throw studentClassError;

          const studentClassRecords = (studentClassRows ?? []) as { student_id: string | null }[];
          visibleStudentIds = [
            ...new Set(
              studentClassRecords
                .map((item) => item.student_id)
                .filter((id): id is string => typeof id === "string" && id.length > 0),
            ),
          ];
        } else {
          visibleStudentIds = [];
        }
      }

      let studentsQuery = supabase
        .from("students")
        .select("id, status, gender, created_at, school_branch_id")
        .eq("school_id", resolvedSchoolId);

      if (isTeacher) {
        if (!visibleStudentIds?.length) {
          studentsQuery = studentsQuery.in("id", [
            "00000000-0000-0000-0000-000000000000",
          ]);
        } else {
          studentsQuery = studentsQuery.in("id", visibleStudentIds);
        }
      } else if (queryBranchId) {
        studentsQuery = studentsQuery.eq("school_branch_id", queryBranchId);
      }

      const { data: studentsRows, error: studentsError } =
        await studentsQuery;

      if (studentsError) throw studentsError;

      const students = studentsRows ?? [];
      const studentIds = students.map((student) => student.id);
      const activeStudents = students.filter(
        (student) => student.status === "active",
      ).length;

      const cutoff = daysAgo(30);
      const previousCutoff = daysAgo(60);
      const newStudents = students.filter(
        (student) => student.created_at && student.created_at.slice(0, 10) >= cutoff,
      ).length;
      const previousNewStudents = students.filter(
        (student) => student.created_at && student.created_at.slice(0, 10) >= previousCutoff && student.created_at.slice(0, 10) < cutoff,
      ).length;

      // Run independent analytics queries together instead of waiting for
      // attendance, exams, finance and classes one after another.
      const [attendanceRows, exams, paymentSummary, classCount] = await Promise.all([
        (async () => {
          if (studentIds.length === 0) return [];
          let attendanceQuery = supabase
            .from("attendance")
            .select("id, status, attendance_date, student_id")
            .in("student_id", studentIds)
            .gte("attendance_date", previousCutoff);

          if (queryBranchId) {
            attendanceQuery = attendanceQuery.eq("school_branch_id", queryBranchId);
          }

          const { data: attendanceResult, error: attendanceError } =
            await attendanceQuery;
          if (attendanceError) throw attendanceError;
          return attendanceResult ?? [];
        })(),
        (async () => {
          let examsQuery = supabase
            .from("exams")
            .select("id, exam_name, exam_date, results_published, teacher_id")
            .eq("school_id", resolvedSchoolId);

          if (isTeacher) {
            if (teacherId) {
              examsQuery = examsQuery.eq("teacher_id", teacherId);
            } else {
              examsQuery = examsQuery.in("id", [
                "00000000-0000-0000-0000-000000000000",
              ]);
            }
          } else if (queryBranchId) {
            examsQuery = examsQuery.eq("school_branch_id", queryBranchId);
          }

          const { data: examsRows, error: examsError } = await examsQuery;
          if (examsError) throw examsError;
          return examsRows ?? [];
        })(),
        (async () => {
          if (!canViewFinance) return { count: 0, amount: 0 };

          // Scope payments through their linked student, preserving school
          // and branch restrictions from the original query.
          let paymentsQuery = supabase
            .from("student_payments")
            .select(`
              id,
              amount_paid,
              status,
              school_branch_id,
              students!inner (
                id,
                school_id,
                school_branch_id
              )
            `)
            .eq("students.school_id", resolvedSchoolId)
            .eq("status", "pending");

          if (queryBranchId) {
            paymentsQuery = paymentsQuery.eq("students.school_branch_id", queryBranchId);
          }

          const { data: paymentRows, error: paymentsError } =
            await paymentsQuery;
          if (paymentsError) throw paymentsError;

          return {
            count: paymentRows?.length ?? 0,
            amount: (paymentRows ?? []).reduce(
              (total, payment) => total + Number(payment.amount_paid ?? 0),
              0,
            ),
          };
        })(),
        (async () => {
          let classesQuery = supabase
            .from("classes")
            .select("id")
            .eq("school_id", resolvedSchoolId)
            .eq("status", "active");

          if (isTeacher) {
            if (assignedClassIds.length > 0) {
              classesQuery = classesQuery.in("id", assignedClassIds);
            } else {
              classesQuery = classesQuery.in("id", [
                "00000000-0000-0000-0000-000000000000",
              ]);
            }
          } else if (queryBranchId) {
            classesQuery = classesQuery.eq("school_branch_id", queryBranchId);
          }

          const { data: classesRows, error: classesError } =
            await classesQuery;
          if (classesError) throw classesError;
          return classesRows?.length ?? 0;
        })(),
      ]);

      const currentAttendanceRows = attendanceRows.filter((item) => item.attendance_date >= cutoff);
      const previousAttendanceRows = attendanceRows.filter((item) => item.attendance_date >= previousCutoff && item.attendance_date < cutoff);
      const validAttendanceStatuses = ["Present", "Absent", "Late", "Excused"];
      const presentCount = currentAttendanceRows.filter((item) => item.status === "Present").length;
      const absentRecords = currentAttendanceRows.filter((item) => item.status === "Absent").length;
      const attendanceRecords = currentAttendanceRows.filter((item) => validAttendanceStatuses.includes(item.status ?? "")).length;
      const previousAttendanceRecords = previousAttendanceRows.filter((item) => validAttendanceStatuses.includes(item.status ?? "")).length;
      const previousPresentCount = previousAttendanceRows.filter((item) => item.status === "Present").length;
      const attendanceRate = attendanceRecords > 0 ? Math.round((presentCount / attendanceRecords) * 100) : 0;
      const previousAttendanceRate = previousAttendanceRecords > 0 ? Math.round((previousPresentCount / previousAttendanceRecords) * 100) : 0;

      const examIds = exams.map((exam) => exam.id);
      const unpublishedExams = exams.filter(
        (exam) => exam.results_published !== true,
      ).length;

      let draftResults = 0;
      if (examIds.length > 0) {
        const { data: resultsRows, error: resultsError } = await supabase
          .from("exam_results")
          .select("id, result_status, exam_id")
          .in("exam_id", examIds);

        if (resultsError) throw resultsError;

        draftResults = (resultsRows ?? []).filter((result) =>
          ["draft", "submitted"].includes(result.result_status ?? "draft"),
        ).length;
      }

      const pendingPayments = paymentSummary.count;
      const pendingAmount = paymentSummary.amount;

      const refreshedAt = new Date();
      const nextData: DashboardData = {
        students: students.length,
        activeStudents,
        newStudents,
        previousNewStudents,
        previousAttendanceRate,
        previousAttendanceRecords,
        pendingPayments,
        pendingAmount,
        absentRecords,
        attendanceRecords,
        attendanceRate,
        totalExams: exams.length,
        unpublishedExams,
        draftResults,
        classes: classCount,
        lastUpdated: refreshedAt,
      };

      setData(nextData);
      setLastRefresh(refreshedAt);

      // Save a user- and scope-specific snapshot for reliable offline access.
      // AI Insights is read-only, so it never enters the mutation sync queue.
      try {
        await writeAiInsightsCache(
          resolvedSchoolId,
          user.id,
          (role === "owner" || role === "manager" ? role : "manager") as Role,
          resolvedRole === "owner" ? (queryBranchId || "all") : resolvedBranchId,
          nextData,
        );
      } catch (cacheError) {
        console.warn("AI Insights offline cache could not be saved:", cacheError);
      }

      try {
        // Cache the last verified profile so the page can identify its scope offline.
        localStorage.setItem(
          PROFILE_CACHE,
          JSON.stringify({
            id: user.id,
            school_id: resolvedSchoolId,
            school_branch_id: resolvedBranchId || null,
            role_name: joinedRole ?? resolvedRole,
          }),
        );
      } catch {
        // Storage can be unavailable or full; live page still works.
      }
    } catch (err: unknown) {
      const fallbackRole = normalizeRole(
        cachedProfile?.role_name ??
          cachedProfile?.role_key ??
          cachedProfile?.user_role ??
          cachedProfile?.role,
      );
      const fallbackSchoolId = String(cachedProfile?.school_id ?? schoolId ?? "");
      const assignedFallbackBranch = String(cachedProfile?.school_branch_id ?? branchId ?? "");
      const fallbackBranchId = fallbackRole === "owner" ? branchFilter : assignedFallbackBranch;
      const fallbackUserId = String(cachedProfile?.id ?? "");
      const cachedData = await readAiInsightsCache(
        fallbackSchoolId,
        fallbackUserId,
        fallbackRole,
        fallbackBranchId,
      );

      if (cachedData) {
        setData(cachedData);
        setLastRefresh(cachedData.lastUpdated);
        setError(
          t.cachedFallback,
        );
      } else {
        const knownMessage = err instanceof Error ? err.message : "";
        const translatedKnownMessages = [
          t.loginRequired,
          t.schoolIdMissing,
          t.managerBranchMissing,
          t.offlineNoCache,
        ];
        setError(
          translatedKnownMessages.includes(knownMessage)
            ? knownMessage
            : t.analyticsReadError,
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [cachedProfile, branchFilter, role, schoolId, branchId, t.assignedBranch, t.cachedFallback, t.loginRequired, t.managerBranchMissing, t.offlineNoCache, t.schoolIdMissing, t.analyticsReadError]);

  useEffect(() => {
    void fetchAiData(true);
  }, [fetchAiData]);

  // Refresh the read-only analytics when connectivity returns.
  useEffect(() => {
    const handleReconnect = () => {
      void fetchAiData(true);
    };

    window.addEventListener("online", handleReconnect);
    return () => window.removeEventListener("online", handleReconnect);
  }, [fetchAiData]);

  const insights = useMemo<InsightItem[]>(() => {
    const list: InsightItem[] = [];

    if (data.students === 0) {
      list.push({
        id: "student-data",
        type: "info",
        category: "Academic",
        title: "Diiwaanka ardaydu wuxuu u baahan yahay xog",
        description: "Lama helin arday ku jira baaxadda xogta aad geli karto.",
        reason: "Dashboard-ku wuxuu u baahan yahay diiwaanno arday si uu u falanqeeyo waxqabadka dugsiga.",
        evidence: "Ardayda la helay: 0",
        confidence: 100,
        targetRole: ["owner", "manager", "registrar", "teacher"],
        actionLabel: "Fur ardayda",
        actionRoute: "/students",
      });
    } else {
      if (data.newStudents > 0) {
        list.push({
          id: "admissions",
          type: "opportunity",
          category: "Growth",
          title: "Diiwaangelin cusub ayaa socota",
          description: `${data.newStudents} arday ayaa diiwaankooda la sameeyey 30-kii maalmood ee u dambeeyey.`,
          reason: "Tirada diiwaannada cusub waxay kaa caawin kartaa la socodka dhaqdhaqaaqa admissions-ka.",
          evidence: `Arday cusub: ${data.newStudents} · Muddada: 30 maalmood`,
          confidence: 100,
          targetRole: ["owner", "manager", "registrar"],
          actionLabel: "Eeg ardayda",
          actionRoute: "/students",
        });
      }

      if (data.activeStudents < data.students) {
        list.push({
          id: "student-status",
          type: "info",
          category: "Academic",
          title: "Dib u eeg xaaladda diiwaannada ardayda",
          description: `${data.students - data.activeStudents} arday ayaan ku jirin xaaladda active.`,
          reason: "Hubinta diiwaannada inactive ama graduated waxay hagaajin kartaa saxnaanta warbixinnada.",
          evidence: `Wadarta: ${data.students} · Active: ${data.activeStudents}`,
          confidence: 100,
          targetRole: ["owner", "manager", "registrar"],
          actionLabel: "Hubi diiwaanka",
          actionRoute: "/students",
        });
      }
    }

    if (data.attendanceRecords > 0) {
      if (data.attendanceRate < 85) {
        list.push({
          id: "attendance-risk",
          type: "warning",
          category: "Attendance",
          title: "Xaadirintu waxay u baahan yahay fiiro gaar ah",
          description: `Heerka xaadirinta ee diiwaannada 30-kii maalmood ee u dambeeyey waa ${data.attendanceRate}%.`,
          reason: "Heer ka hooseeya 85% wuxuu noqon karaa calaamad u baahan in la hubiyo fasallada, taariikhaha iyo sababaha maqnaanshaha.",
          evidence: `Xaadirinta: ${data.attendanceRate}% · Maqnaansho: ${data.absentRecords}`,
          confidence: 100,
          targetRole: ["owner", "manager", "registrar", "teacher"],
          actionLabel: "Hubi xaadirinta",
          actionRoute: "/attendance",
        });
      } else {
        list.push({
          id: "attendance-stable",
          type: "success",
          category: "Attendance",
          title: "Xaadirinta guud waa heer wanaagsan",
          description: `Diiwaannada la helay waxay muujinayaan ${data.attendanceRate}% xaadirin muddadii la falanqeeyey.`,
          reason: "Tani waa cabbirka Present marka loo eego dhammaan diiwaannada attendance ee la helay.",
          evidence: `${data.attendanceRecords} diiwaan · ${data.absentRecords} maqnaansho`,
          confidence: 100,
          targetRole: ["owner", "manager", "registrar", "teacher"],
          actionLabel: "Faahfaahinta xaadirinta",
          actionRoute: "/attendance",
        });
      }

      if (data.absentRecords >= 10) {
        list.push({
          id: "absence-volume",
          type: "warning",
          category: "Attendance",
          title: "Maqnaansho badan ayaa la diiwaangeliyey",
          description: `${data.absentRecords} diiwaan oo absent ah ayaa la helay 30-kii maalmood ee u dambeeyey.`,
          reason: "Tani waa tirada diiwaannada maqnaanshaha, mana aha tirada ardayda kala duwan. Dib u eeg fasallada iyo taariikhaha.",
          evidence: `Attendance status = Absent · ${data.absentRecords} diiwaan`,
          confidence: 100,
          targetRole: ["owner", "manager", "registrar", "teacher"],
          actionLabel: "Falanqee maqnaanshaha",
          actionRoute: "/attendance",
        });
      }
    } else {
      list.push({
        id: "attendance-no-data",
        type: "info",
        category: "Attendance",
        title: "Xog xaadirin oo ku filan lama helin",
        description: "Ma jiraan diiwaanno xaadirin oo la helay 30-kii maalmood ee u dambeeyey.",
        reason: "Waxaa laga yaabaa in xaadirinta aan la gelin ama muddada la doortay aysan lahayn diiwaanno.",
        evidence: `${currentLang === "en" ? "Period reviewed" : currentLang === "am" ? "የተመረመረ ጊዜ" : "Muddada la eegay"}: ${cutoffLabel(currentLang)}`,
        confidence: 100,
        targetRole: ["owner", "manager", "registrar", "teacher"],
        actionLabel: "Fur xaadirinta",
        actionRoute: "/attendance",
      });
    }

    if (data.unpublishedExams > 0) {
      list.push({
        id: "exam-results",
        type: "warning",
        category: "Exams",
        title: "Natiijooyin aan weli la daabicin",
        description: `${data.unpublishedExams} imtixaan ayaan lahayn results_published = true.`,
        reason: "Hubi in calaamadda daabacaadda iyo natiijooyinka imtixaannadu ay sax yihiin ka hor inta aan warbixinnada la wadaagin.",
        evidence: `Imtixaanno aan la daabicin: ${data.unpublishedExams}`,
        confidence: 100,
        targetRole: ["owner", "manager", "registrar", "teacher"],
        actionLabel: "Fur imtixaannada",
        actionRoute: "/exams",
      });
    }

    if (data.draftResults > 0) {
      list.push({
        id: "draft-results",
        type: "info",
        category: "Results",
        title: "Natiijooyin sugaya dhammeystir",
        description: `${data.draftResults} natiijo ayaa leh xaalad draft ama submitted.`,
        reason: "Dib u eeg natiijooyinka si loo ogaado kuwa sugaya hubin, ansixin ama tallaabada xigta.",
        evidence: `Exam results: ${data.draftResults} draft/submitted`,
        confidence: 100,
        targetRole: ["owner", "manager", "registrar", "teacher"],
        actionLabel: "Hubi natiijooyinka",
        actionRoute: "/exams",
      });
    }

    if (["owner", "manager", "cashier"].includes(role)) {
      if (data.pendingPayments > 0) {
        list.push({
          id: "pending-payments",
          type: "warning",
          category: "Finance",
          title: "Lacag-bixinno sugaya ayaa jira",
          description: `${data.pendingPayments} diiwaan oo lacag-bixin ah ayaa leh status pending.`,
          reason: "Pending wuxuu ka dhigan yahay xaaladda diiwaanka lacag-bixinta; khasab ma aha inuu matalo dhammaan khidmadaha ardaydu ku leeyihiin dugsiga.",
          evidence: `student_payments.status = pending · ${data.pendingPayments} diiwaan`,
          confidence: 100,
          targetRole: ["owner", "manager", "cashier"],
          actionLabel: "Eeg maaliyadda",
          actionRoute: "/Financial",
        });
      } else {
        list.push({
          id: "finance-clear",
          type: "success",
          category: "Finance",
          title: "Diiwaanno pending ah lama helin",
          description: "Ma jiraan diiwaanno student_payments oo status-koodu yahay pending gudaha xogta aad geli karto.",
          reason: "Tani ma caddaynayso in dhammaan khidmadaha la bixiyey; waxay kaliya ka tarjumaysaa diiwaannada pending ee la helay.",
          evidence: "Pending payment records: 0",
          confidence: 100,
          targetRole: ["owner", "manager", "cashier"],
          actionLabel: "Fur maaliyadda",
          actionRoute: "/Financial",
        });
      }
    }

    if (data.classes === 0) {
      list.push({
        id: "class-setup",
        type: "info",
        category: "Setup",
        title: "Hubi habaynta fasallada",
        description: "Lama helin fasallo active ah oo ku jira baaxadda xogta aad geli karto.",
        reason: "Fasallada active waxay muhiim u yihiin habaynta ardayda, xaadirinta iyo waxbarashada.",
        evidence: "Active classes: 0",
        confidence: 100,
        targetRole: ["owner", "manager", "registrar", "teacher"],
        actionLabel: "Hubi fasallada",
        actionRoute: "/classes",
      });
    }

    const insightCopy: Record<string, Record<string, Partial<InsightItem>>> = {
      en: {
        "student-data": { category: "Academic", title: "Student records need data", description: "No students were found within the data scope available to you.", reason: "The dashboard needs student records to analyze school performance.", evidence: "Students found: 0", actionLabel: "Open students" },
        admissions: { category: "Growth", title: "New admissions are underway", description: `${data.newStudents} students were registered in the last 30 days.`, reason: "New records help you monitor admission activity.", evidence: `New students: ${data.newStudents} · Period: 30 days`, actionLabel: "View students" },
        "student-status": { category: "Academic", title: "Review student record statuses", description: `${data.students - data.activeStudents} students are not marked active.`, reason: "Reviewing inactive or graduated records can improve report accuracy.", evidence: `Total: ${data.students} · Active: ${data.activeStudents}`, actionLabel: "Review records" },
        "attendance-risk": { category: "Attendance", title: "Attendance needs attention", description: `Attendance across records for the last 30 days is ${data.attendanceRate}%.`, reason: "A rate below 85% may indicate that classes, dates, and absence reasons should be reviewed.", evidence: `Attendance: ${data.attendanceRate}% · Absences: ${data.absentRecords}`, actionLabel: "Review attendance" },
        "attendance-stable": { category: "Attendance", title: "Overall attendance is healthy", description: `Records show ${data.attendanceRate}% attendance during the period analyzed.`, reason: "This measures Present records against all attendance records found.", evidence: `${data.attendanceRecords} records · ${data.absentRecords} absences`, actionLabel: "Attendance details" },
        "absence-volume": { category: "Attendance", title: "A high number of absences were recorded", description: `${data.absentRecords} absent records were found in the last 30 days.`, reason: "This counts absence records, not unique students. Review classes and dates.", evidence: `Attendance status = Absent · ${data.absentRecords} records`, actionLabel: "Analyze absences" },
        "attendance-no-data": { category: "Attendance", title: "Not enough attendance data", description: "No attendance records were found in the last 30 days.", reason: "Attendance may not have been entered, or there may be no records for this period.", evidence: `${currentLang === "am" ? "የተመረመረ ጊዜ" : "Period reviewed"}: ${cutoffLabel(currentLang)}`, actionLabel: "Open attendance" },
        "exam-results": { category: "Exams", title: "Exam results have not been published", description: `${data.unpublishedExams} exams do not have results_published = true.`, reason: "Verify publication status and exam results before sharing reports.", evidence: `Unpublished exams: ${data.unpublishedExams}`, actionLabel: "Open exams" },
        "draft-results": { category: "Results", title: "Results are awaiting completion", description: `${data.draftResults} results have draft or submitted status.`, reason: "Review results that may be waiting for checking, approval, or the next step.", evidence: `Exam results: ${data.draftResults} draft/submitted`, actionLabel: "Review results" },
        "pending-payments": { category: "Finance", title: "Pending payments were found", description: `${data.pendingPayments} payment records have pending status.`, reason: "Pending describes the payment record status and may not represent all fees owed by students.", evidence: `student_payments.status = pending · ${data.pendingPayments} records`, actionLabel: "View finances" },
        "finance-clear": { category: "Finance", title: "No pending payment records found", description: "No student_payments records with pending status were found in your data scope.", reason: "This does not prove that all fees are paid; it only reflects pending payment records found.", evidence: "Pending payment records: 0", actionLabel: "Open finances" },
        "class-setup": { category: "Setup", title: "Review class setup", description: "No active classes were found within the data scope available to you.", reason: "Active classes are important for student assignment, attendance, and learning.", evidence: "Active classes: 0", actionLabel: "Review classes" },
      },
      so: {
        "student-data": { category: "Waxbarasho" },
        admissions: { category: "Koboc" },
        "student-status": { category: "Waxbarasho" },
        "attendance-risk": { category: "Xaadirin" },
        "attendance-stable": { category: "Xaadirin" },
        "absence-volume": { category: "Xaadirin" },
        "attendance-no-data": { category: "Xaadirin" },
        "exam-results": { category: "Imtixaanno" },
        "draft-results": { category: "Natiijooyin" },
        "pending-payments": { category: "Maaliyad" },
        "finance-clear": { category: "Maaliyad" },
        "class-setup": { category: "Habaynta" },
      },
      am: {
        "student-data": { category: "ትምህርት", title: "የተማሪ መዝገቦች ዳታ ያስፈልጋቸዋል", description: "በእርስዎ የመዳረሻ ወሰን ውስጥ ተማሪዎች አልተገኙም።", reason: "የትምህርት ቤቱን አፈጻጸም ለመተንተን ዳሽቦርዱ የተማሪ መዝገቦች ያስፈልጉታል።", evidence: "የተገኙ ተማሪዎች: 0", actionLabel: "ተማሪዎችን ክፈት" },
        admissions: { category: "እድገት", title: "አዲስ ምዝገባዎች እየተካሄዱ ነው", description: `ባለፉት 30 ቀናት ${data.newStudents} ተማሪዎች ተመዝግበዋል።`, reason: "አዲስ መዝገቦች የምዝገባ እንቅስቃሴን ለመከታተል ይረዳሉ።", evidence: `አዲስ ተማሪዎች: ${data.newStudents} · ጊዜ: 30 ቀናት`, actionLabel: "ተማሪዎችን ይመልከቱ" },
        "student-status": { category: "ትምህርት", title: "የተማሪ መዝገብ ሁኔታዎችን ይገምግሙ", description: `${data.students - data.activeStudents} ተማሪዎች ንቁ ተብለው አልተመዘገቡም።`, reason: "ንቁ ያልሆኑ ወይም የተመረቁ መዝገቦችን መገምገም የሪፖርት ትክክለኛነትን ያሻሽላል።", evidence: `ጠቅላላ: ${data.students} · ንቁ: ${data.activeStudents}`, actionLabel: "መዝገቦችን ይገምግሙ" },
        "attendance-risk": { category: "ክትትል", title: "የተማሪ መገኘት ትኩረት ይፈልጋል", description: `ባለፉት 30 ቀናት የመገኘት መጠን ${data.attendanceRate}% ነው።`, reason: "ከ85% በታች የሆነ መጠን ክፍሎችን፣ ቀኖችን እና የመቅረት ምክንያቶችን መመርመር እንዳለበት ሊያመለክት ይችላል።", evidence: `መገኘት: ${data.attendanceRate}% · መቅረቶች: ${data.absentRecords}`, actionLabel: "ክትትልን ይገምግሙ" },
        "attendance-stable": { category: "ክትትል", title: "አጠቃላይ መገኘት ጥሩ ነው", description: `የተተነተኑት መዝገቦች ${data.attendanceRate}% መገኘት ያሳያሉ።`, reason: "ይህ የPresent መዝገቦችን ከተገኙ ሁሉም የክትትል መዝገቦች ጋር ያነጻጽራል።", evidence: `${data.attendanceRecords} መዝገቦች · ${data.absentRecords} መቅረቶች`, actionLabel: "የክትትል ዝርዝር" },
        "absence-volume": { category: "ክትትል", title: "ብዙ መቅረቶች ተመዝግበዋል", description: `ባለፉት 30 ቀናት ${data.absentRecords} የመቅረት መዝገቦች ተገኝተዋል።`, reason: "ይህ የመቅረት መዝገቦችን ይቆጥራል፣ የተለያዩ ተማሪዎችን አይደለም። ክፍሎችንና ቀኖችን ይመርምሩ።", evidence: `Attendance status = Absent · ${data.absentRecords} መዝገቦች`, actionLabel: "መቅረቶችን ይተንትኑ" },
        "attendance-no-data": { category: "ክትትል", title: "በቂ የክትትል ዳታ የለም", description: "ባለፉት 30 ቀናት የክትትል መዝገቦች አልተገኙም።", reason: "ክትትል አልተመዘገበም ወይም በዚህ ጊዜ ውስጥ መዝገቦች ላይኖሩ ይችላሉ።", evidence: `የተመረመረ ጊዜ: ${cutoffLabel(currentLang)}`, actionLabel: "ክትትልን ክፈት" },
        "exam-results": { category: "ፈተናዎች", title: "የፈተና ውጤቶች አልታተሙም", description: `${data.unpublishedExams} ፈተናዎች results_published = true አይደሉም።`, reason: "ሪፖርቶችን ከማጋራት በፊት የህትመት ሁኔታንና የፈተና ውጤቶችን ያረጋግጡ።", evidence: `ያልታተሙ ፈተናዎች: ${data.unpublishedExams}`, actionLabel: "ፈተናዎችን ክፈት" },
        "draft-results": { category: "ውጤቶች", title: "ውጤቶች ማጠናቀቅን እየጠበቁ ነው", description: `${data.draftResults} ውጤቶች draft ወይም submitted ሁኔታ አላቸው።`, reason: "ማረጋገጫ፣ ማጽደቅ ወይም ቀጣይ እርምጃ የሚጠብቁ ውጤቶችን ይገምግሙ።", evidence: `የፈተና ውጤቶች: ${data.draftResults} draft/submitted`, actionLabel: "ውጤቶችን ይገምግሙ" },
        "pending-payments": { category: "ፋይናንስ", title: "በመጠባበቅ ላይ ያሉ ክፍያዎች ተገኝተዋል", description: `${data.pendingPayments} የክፍያ መዝገቦች pending ሁኔታ አላቸው።`, reason: "Pending የክፍያ መዝገብ ሁኔታን ያመለክታል፤ የተማሪዎችን ያልተከፈሉ ክፍያዎች ሁሉ ላይወክል ይችላል።", evidence: `student_payments.status = pending · ${data.pendingPayments} መዝገቦች`, actionLabel: "ፋይናንስን ይመልከቱ" },
        "finance-clear": { category: "ፋይናንስ", title: "Pending የክፍያ መዝገቦች አልተገኙም", description: "በእርስዎ የዳታ ወሰን ውስጥ pending ሁኔታ ያላቸው student_payments አልተገኙም።", reason: "ይህ ሁሉም ክፍያዎች ተከፍለዋል ማለት አይደለም፤ የተገኙ pending መዝገቦችን ብቻ ያሳያል።", evidence: "Pending payment records: 0", actionLabel: "ፋይናንስን ክፈት" },
        "class-setup": { category: "ማዋቀር", title: "የክፍሎችን ማዋቀር ይገምግሙ", description: "በእርስዎ የዳታ ወሰን ውስጥ ንቁ ክፍሎች አልተገኙም።", reason: "ንቁ ክፍሎች ለተማሪ ምደባ፣ ክትትልና ትምህርት አስፈላጊ ናቸው።", evidence: "ንቁ ክፍሎች: 0", actionLabel: "ክፍሎችን ይገምግሙ" },
      },
    };

    const localizedList = list.map((item) => {
      const localized = insightCopy[currentLang]?.[item.id];
      return localized ? { ...item, ...localized } : item;
    });
    return localizedList.filter((item) => item.targetRole.includes(role));
  }, [data, role, currentLang]);

  const warningCount = insights.filter(
    (item) => item.type === "warning",
  ).length;

  const opportunityCount = insights.filter(
    (item) => item.type === "opportunity",
  ).length;

  const healthyCount = insights.filter(
    (item) => item.type === "success",
  ).length;

  // Priority is rule-based and transparent: warnings first, then informational
  // follow-ups, opportunities, and healthy signals. No AI-generated urgency.
  const priorityInsights = [...insights].sort((a, b) => {
    const rank = (item: InsightItem) => {
      if (item.type === "warning" && ["attendance-risk", "exam-results", "pending-payments"].includes(item.id)) return 0;
      if (item.type === "warning") return 1;
      if (item.type === "info") return 2;
      if (item.type === "opportunity") return 3;
      return 4;
    };
    return rank(a) - rank(b);
  });

  const qualityChecks = [
    { label: t.qualityStudents, passed: data.students > 0 },
    { label: t.qualityClasses, passed: data.classes > 0 },
    { label: t.qualityAttendance, passed: data.attendanceRecords > 0 },
    { label: t.qualityExams, passed: data.totalExams > 0 && data.unpublishedExams === 0 },
    { label: t.qualityResults, passed: data.totalExams > 0 && data.draftResults === 0 },
  ];
  const qualityPassed = qualityChecks.filter((check) => check.passed).length;
  const qualityPercent = Math.round((qualityPassed / qualityChecks.length) * 100);

  const metrics = useMemo(() => {
    const items = [
      {
        label: t.visibleStudents,
        value: formatNumber(data.students, currentLang),
        detail: `${formatNumber(data.activeStudents, currentLang)} ${t.active}`,
        icon: Users,
        color: "blue",
        visible: true,
      },
      {
        label: t.attendance30Days,
        value: data.attendanceRecords > 0 ? `${data.attendanceRate}%` : "—",
        detail: `${formatNumber(data.absentRecords, currentLang)} ${t.absences}`,
        icon: CalendarCheck,
        color: data.attendanceRate < 85 ? "amber" : "emerald",
        visible: true,
      },
      {
        label: t.unpublishedExamsLabel,
        value: formatNumber(data.unpublishedExams, currentLang),
        detail: `${formatNumber(data.draftResults, currentLang)} ${t.draftResultsDetail}`,
        icon: GraduationCap,
        color: data.unpublishedExams > 0 ? "amber" : "emerald",
        visible: true,
      },
      {
        label: t.pendingPaymentsLabel,
        value: formatNumber(data.pendingPayments, currentLang),
        detail: `${t.paymentRecords} · ${formatCurrency(data.pendingAmount, currentLang)}`,
        icon: Wallet,
        color: data.pendingPayments > 0 ? "amber" : "emerald",
        visible: ["owner", "manager", "cashier"].includes(role),
      },
    ];

    return items.filter((item) => item.visible);
  }, [data, role, currentLang, t.active, t.absences, t.attendance30Days, t.draftResultsDetail, t.paymentRecords, t.pendingPaymentsLabel, t.unpublishedExamsLabel, t.visibleStudents]);

  const colorMap: Record<string, string> = {
    blue: "bg-blue-500/10 text-blue-500 ring-blue-500/20",
    amber: "bg-amber-500/10 text-amber-500 ring-amber-500/20",
    emerald: "bg-emerald-500/10 text-emerald-500 ring-emerald-500/20",
  };

 if (loading) {
    return (
      <div
        className={`relative min-h-screen w-full max-w-none min-w-0 space-y-4 overflow-x-clip px-0 py-0 m-0 font-sans transition-colors duration-300 ${
          dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
         <div className={`relative z-10 isolate box-border !mx-0 !my-0 !w-full !max-w-none min-w-0 self-stretch p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 rounded-3xl border shadow-sm overflow-hidden ${
         darkMode
           ? "bg-gradient-to-br from-[#111827] via-[#0B1120] to-[#0B1120] border-blue-500/30"
           : "bg-white/95 border-slate-200"
       }`}>
         <div className="relative z-10 min-w-0 space-y-5 sm:space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center animate-pulse">
          <div className="flex items-center gap-3">
            <div className={`h-12 w-12 rounded-2xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            <div className="space-y-2">
              <div className={`h-5 w-36 rounded-lg ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              <div className={`h-4 w-64 rounded-lg ${dark ? "bg-slate-800/70" : "bg-slate-200/70"}`} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`h-9 w-24 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            <div className={`h-10 w-32 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
          </div>
        </div>

        {/* Overview Cards Skeleton */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 animate-pulse">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`min-w-0 ${i === 2 ? "col-span-2 sm:col-span-1 min-h-36" : "min-h-32"} rounded-2xl border p-3 sm:p-4 ${dark ? "bg-[#111827]/90 border-slate-800" : "bg-white border-slate-200"}`}>
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <div className={`h-3 w-20 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                  <div className={`h-7 w-12 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                </div>
                <div className={`h-10 w-10 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
              </div>
              <div className={`mt-5 h-2 w-full rounded-full ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
            </div>
          ))}
        </div>

        {/* KPI Cards Grid Skeleton */}
        <div className="space-y-3 animate-pulse">
          <div className={`h-4 w-40 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`h-28 rounded-2xl border p-4 ${dark ? "bg-[#111827]/90 border-slate-800" : "bg-white border-slate-200"}`}>
                <div className="flex justify-between">
                  <div className="space-y-2">
                    <div className={`h-3 w-24 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                    <div className={`h-6 w-16 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                    <div className={`h-3 w-20 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                  </div>
                  <div className={`h-10 w-10 rounded-xl ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Intelligence Feed Skeleton */}
        <div className="space-y-3 animate-pulse">
          <div className={`h-4 w-32 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className={`h-64 rounded-2xl border p-5 ${dark ? "bg-[#111827]/90 border-slate-800" : "bg-white border-slate-200"}`}>
                <div className="flex justify-between">
                  <div className={`h-5 w-20 rounded-full ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                  <div className={`h-5 w-16 rounded-lg ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                </div>
                <div className="mt-4 flex gap-3">
                  <div className={`h-9 w-9 rounded-xl shrink-0 ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                  <div className="space-y-2 w-full">
                    <div className={`h-4 w-3/4 rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                    <div className={`h-3 w-full rounded ${dark ? "bg-slate-800" : "bg-slate-200"}`} />
                  </div>
                </div>
                <div className={`mt-6 h-20 w-full rounded-xl ${dark ? "bg-slate-800/60" : "bg-slate-100"}`} />
              </div>
            ))}
          </div>
        </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen w-full max-w-none min-w-0 space-y-4 overflow-x-clip px-0 py-0 m-0 font-sans transition-colors duration-300 ${
        dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
      }`}
    >
      {/* Background Ambient Layers with Blue Glowing Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && (
          <>
            <div
              className="absolute rounded-full filter blur-[24px] animate-pulse"
              style={{
                bottom: '-720px',
                left: '-150px',
                width: '750px',
                height: '750px',
                background: 'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',
                boxShadow: 'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'
              }}
            />
            <div
              className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40"
              style={{
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',
                boxShadow: '0 0 100px rgba(59, 130, 246, 0.4)'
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
            background: `radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,
            backgroundSize: '28px 28px'
          }}
        />

        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
          <defs>
            <linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={darkMode ? "6" : "2"} result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g filter="url(#glow)" style={{ stroke: 'url(#waveRibbonGrad)', strokeWidth: darkMode ? '2px' : '1.2px', fill: 'none', opacity: darkMode ? 0.95 : 0.65 }}>
            <path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380" />
            <path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7" />
            <path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4" />
          </g>
        </svg>
      </div>

      {/* CONTAINER-KA WEYN */}
      <div className={`relative z-10 isolate box-border !mx-0 !my-0 !w-full !max-w-none min-w-0 self-stretch p-3 sm:p-4 lg:p-5 space-y-4 sm:space-y-5 rounded-3xl border shadow-sm overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="relative z-10 min-w-0 space-y-5 sm:space-y-6">
          
          {/* Header with Online/Offline Badge and Refresh Button */}
          <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div className="flex items-center gap-3">
              <div className={`h-12 w-12 flex shrink-0 items-center justify-center rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                <BrainCircuit size={28} />
              </div>

              <div>
                <h1 className={`text-xl font-extrabold tracking-tight sm:text-2xl ${headingClass}`}>
                  {t.title}
                </h1>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  {t.subtitle}
                </p>
              </div>
            </div>

            {/* Controls Right Header: Online/Offline Status and Refresh Button */}
            <div className="flex flex-wrap items-center gap-3">
              
              {/* Online / Offline Status Badge */}
              <div className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold border ${isOnline ? (darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-amber-200 bg-amber-50 text-amber-700')}`}>
                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isOnline ? t.online : t.offline}
              </div>
            
              {/* Refresh Button */}
              <button 
                type="button"
                onClick={() => void fetchAiData(true)} 
                disabled={refreshing}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold border cursor-pointer transition ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-400' : ''}/>
                <span>{refreshing ? t.refreshing : t.refresh}</span>
              </button>
            </div>
          </div>

          {/* Role and metadata info */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-blue-500">
                MaamulX Intelligence
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                <Activity size={12} />
                {isOnline ? t.dataConnected : t.offline}
              </span>
              <span className={`inline-flex items-center gap-1.5 ${mutedClass}`}>
                <ShieldCheck size={14} className="text-blue-500" />
                {t.role}: <strong className={headingClass}>{t[`${role}Role` as keyof typeof t] ?? role}</strong>
              </span>
              <span className={`inline-flex items-center gap-1.5 ${mutedClass}`}>
                <Database size={14} className="text-blue-500" />
                {role === "owner" && branchFilter === "all" ? t.schoolScoped : (role === "owner" || branchId ? t.branchScoped : t.schoolScoped)}
              </span>
              {lastRefresh && (
                <span className={`inline-flex items-center gap-1.5 ${mutedClass}`}>
                  <Clock3 size={14} />
                  {t.lastUpdated}{" "}
                  {lastRefresh.toLocaleTimeString(
                    currentLang === "am" ? "am-ET" : currentLang === "so" ? "en-ET" : "en-US",
                    { hour: "2-digit", minute: "2-digit" },
                  )}
                </span>
              )}
              {role === "owner" ? (
                <label className="inline-flex items-center gap-2">
                  <Building2 size={14} className="text-blue-500" />
                  <span className={`text-xs font-semibold ${mutedClass}`}>{t.branchLabel}:</span>
                  <select
                    value={branchFilter || "all"}
                    onChange={(event) => {
                      const nextBranch = event.target.value;
                      setBranchFilter(nextBranch);
                      // The fetch callback changes with branchFilter, so its effect reloads
                      // the analytics using this exact selection and the matching cache scope.
                      setError("");
                      if (schoolId) {
                        try {
                          localStorage.setItem(`${BRANCH_FILTER_PREFIX}:${schoolId}`, nextBranch);
                        } catch {
                          // The selector still works for the current session.
                        }
                      }
                    }}
                    className={`max-w-[220px] rounded-xl border px-3 py-2 text-xs font-semibold outline-none transition focus:ring-2 focus:ring-blue-500/30 ${
                      darkMode
                        ? "border-blue-500/30 bg-[#111827] text-white"
                        : "border-slate-300 bg-white text-slate-800"
                    }`}
                    aria-label={t.chooseBranch}
                  >
                    <option value="all">{t.allBranches}</option>
                    {branches.length === 0 && <option value="" disabled>{t.noBranches}</option>}
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </label>
              ) : role === "manager" ? (
                <span className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  darkMode ? "border-blue-500/30 bg-[#111827] text-slate-200" : "border-slate-300 bg-white text-slate-700"
                }`}>
                  <Building2 size={14} className="text-blue-500" />
                  {branches.find((branch) => branch.id === branchId)?.name || t.assignedBranch}
                </span>
              ) : null}
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div
              className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                dark
                  ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-300"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold">{t.dataNotFullyUpdated}</p>
                  <p className="mt-1 text-sm">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void fetchAiData(true)}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-current/20 px-3 py-2 text-sm font-bold hover:bg-black/5"
              >
                <RefreshCw size={14} />
                {t.retry}
              </button>
            </div>
          )}

          {/* Insight overview */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <div className={cardClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-semibold ${mutedClass}`}>
                    {t.warnings}
                  </p>
                  <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                    {warningCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-3 text-amber-500 border border-amber-500/20">
                  <AlertTriangle size={22} />
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-500/10">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(warningCount * 20, 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-semibold ${mutedClass}`}>
                    {t.opportunities}
                  </p>
                  <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                    {opportunityCount}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500 border border-blue-500/20">
                  <Lightbulb size={22} />
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-500/10">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(opportunityCount * 25, 100)}%`,
                  }}
                />
              </div>
            </div>

            <div className={`${cardClass} col-span-2 sm:col-span-1 min-h-[148px] sm:min-h-[132px]`}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className={`text-xs font-semibold ${mutedClass}`}>
                    {t.healthy}
                  </p>
                  <p className={`mt-2 text-3xl font-black ${headingClass}`}>
                    {healthyCount}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500 border border-emerald-500/20">
                  <CheckCircle2 size={22} />
                </div>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-500/10">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(healthyCount * 25, 100)}%`,
                  }}
                />
              </div>
            </div>
          </section>

{/* Real-data KPI cards — Speedometer Gauges */}
          <section>
            <div className="mb-4 grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap sm:justify-between">
              <div className="min-w-0">
                <h2 className={`text-lg font-extrabold ${headingClass}`}>
                  {t.signals}
                </h2>
                <p className={`mt-1 text-xs ${mutedClass}`}>
                  {t.databaseMetrics}
                </p>
              </div>
              <span className={`min-w-0 text-right text-[11px] ${mutedClass}`}>
                {t.attendanceWindow}
              </span>
            </div>

            <div className={`grid w-full min-w-0 grid-cols-2 gap-3 sm:gap-4 ${role === "teacher" ? "xl:grid-cols-3" : "xl:grid-cols-4"}`}>
              {metrics.map((metric, idx) => {
                const Icon = metric.icon;
                const rawStr = String(metric.value ?? "");
                const numericMatch = rawStr.match(/-?\d+(\.\d+)?/);
                const parsedNum = numericMatch ? Number(numericMatch[0]) : 0;
                const isPercent = rawStr.includes("%");
                const gaugePercent = isPercent
                  ? Math.min(100, Math.max(0, parsedNum))
                  : Math.min(100, Math.max(8, parsedNum > 100 ? 100 : parsedNum));

                const accentHexMap: Record<string, string> = {
                  blue: "#3B82F6",
                  emerald: "#10B981",
                  amber: "#F59E0B",
                  purple: "#A855F7",
                  rose: "#F43F5E",
                  cyan: "#06B6D4",
                  indigo: "#6366F1",
                  orange: "#F97316",
                };

                const strokeColor =
                  accentHexMap[String(metric.color ?? "").toLowerCase()] ?? "#3B82F6";

                const radius = 50;
                const circumference = Math.PI * radius;
                const dashOffset = circumference * (1 - gaugePercent / 100);

                return (
                  <div
                    key={metric.label || idx}
                    className={`${cardClass} min-w-0 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${role === "teacher" && idx === 2 ? "col-span-2 xl:col-span-1" : ""}`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold ${mutedClass}`}>
                          {metric.label}
                        </p>
                      </div>
                      <div className={`rounded-xl p-2.5 ring-1 shrink-0 ${colorMap[metric.color] ?? ""}`}>
                        <Icon size={18} />
                      </div>
                    </div>

                    {/* Speedometer Gauge */}
                    <div className="relative my-2 flex flex-col items-center justify-center select-none">
                      <svg
                        viewBox="0 0 132 78"
                        className="w-36 h-20 overflow-visible"
                        aria-hidden="true"
                      >
                        {[0, 0.25, 0.5, 0.75, 1].map((tick, tIdx) => {
                          const angle = Math.PI - tick * Math.PI;
                          const x1 = 66 + (radius - 8) * Math.cos(angle);
                          const y1 = 66 - (radius - 8) * Math.sin(angle);
                          const x2 = 66 + (radius - 3) * Math.cos(angle);
                          const y2 = 66 - (radius - 3) * Math.sin(angle);
                          return (
                            <line
                              key={tIdx}
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke="rgba(148, 163, 184, 0.35)"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                            />
                          );
                        })}

                        <path
                          d={`M ${66 - radius} 66 A ${radius} ${radius} 0 0 1 ${66 + radius} 66`}
                          fill="none"
                          stroke="rgba(148, 163, 184, 0.16)"
                          strokeWidth="10"
                          strokeLinecap="round"
                        />

                        <path
                          d={`M ${66 - radius} 66 A ${radius} ${radius} 0 0 1 ${66 + radius} 66`}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          className="transition-all duration-700 ease-out"
                          style={{
                            filter: `drop-shadow(0 0 7px ${strokeColor}55)`,
                          }}
                        />
                      </svg>

                      <div className="-mt-7 text-center">
                        <p className={`text-xl font-black tracking-tight leading-none ${headingClass}`}>
                          {metric.value}
                        </p>
                      </div>
                    </div>

                    {/* Detail Footer */}
                    <p className={`mt-1 text-center text-xs ${mutedClass}`}>
                      {metric.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Trend signals + data quality: uses the same verified, scoped 30-day snapshot */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <div className={cardClass}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className={`text-lg font-extrabold ${headingClass}`}>{t.trendsTitle}</h2>
                  <p className={`mt-1 text-xs ${mutedClass}`}>{t.trendsSubtitle}</p>
                  <p className={`mt-1 text-[11px] ${mutedClass}`}>{t.previousPeriod} → {t.currentPeriod}</p>
                </div>
                <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-3 text-blue-500"><TrendingUp size={20} /></div>
              </div>
              <div className="mt-5 space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className={`text-sm font-semibold ${headingClass}`}>{t.admissionsTrend}</span>
                    <span className={`text-sm font-extrabold ${headingClass}`}>{formatNumber(data.newStudents, currentLang)} <span className={`text-[11px] font-semibold ${data.newStudents > data.previousNewStudents ? "text-emerald-500" : data.newStudents < data.previousNewStudents ? "text-amber-500" : mutedClass}`}>({data.newStudents > data.previousNewStudents ? "+" : ""}{formatNumber(data.newStudents - data.previousNewStudents, currentLang)})</span></span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-500/10"><div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${Math.min(data.students > 0 ? (data.newStudents / data.students) * 100 : 0, 100)}%` }} /></div>
                  <p className={`mt-1 text-[11px] ${mutedClass}`}>{t.previousPeriod}: {formatNumber(data.previousNewStudents, currentLang)} · {t.currentPeriod}: {formatNumber(data.newStudents, currentLang)}</p>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className={`text-sm font-semibold ${headingClass}`}>{t.attendanceTrend}</span>
                    <span className={`text-sm font-extrabold ${headingClass}`}>{data.attendanceRecords > 0 ? `${data.attendanceRate}%` : "—"} <span className={`text-[11px] font-semibold ${data.attendanceRate > data.previousAttendanceRate ? "text-emerald-500" : data.attendanceRate < data.previousAttendanceRate ? "text-amber-500" : mutedClass}`}>({data.attendanceRate > data.previousAttendanceRate ? "+" : ""}{data.attendanceRecords > 0 && data.previousAttendanceRecords > 0 ? `${data.attendanceRate - data.previousAttendanceRate} pp` : "—"})</span></span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-500/10"><div className={`h-full rounded-full transition-all ${data.attendanceRate < 85 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${data.attendanceRecords > 0 ? data.attendanceRate : 0}%` }} /></div>
                  <p className={`mt-1 text-[11px] ${mutedClass}`}>{t.previousPeriod}: {data.previousAttendanceRecords > 0 ? `${data.previousAttendanceRate}%` : "—"} · {t.currentPeriod}: {data.attendanceRecords > 0 ? `${data.attendanceRate}%` : "—"}</p>
                </div>
                <p className={`text-[11px] leading-5 ${mutedClass}`}>{t.attendanceWindow}</p>
              </div>
            </div>

            <div className={cardClass}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className={`text-lg font-extrabold ${headingClass}`}>{t.qualityTitle}</h2>
                  <p className={`mt-1 text-xs ${mutedClass}`}>{t.qualitySubtitle}</p>
                </div>
                <div className={`rounded-xl border p-3 ${qualityPercent >= 80 ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500" : "border-amber-500/20 bg-amber-500/10 text-amber-500"}`}><ShieldCheck size={20} /></div>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <p className={`text-3xl font-black ${headingClass}`}>{qualityPercent}%</p>
                <p className={`text-xs ${mutedClass}`}>{qualityPassed}/{qualityChecks.length} {t.qualityChecks}</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-500/10"><div className={`h-full rounded-full transition-all ${qualityPercent >= 80 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${qualityPercent}%` }} /></div>
              <div className="mt-4 space-y-2">
                {qualityChecks.map((check) => (
                  <div key={check.label} className="flex items-center gap-2 text-xs">
                    {check.passed ? <CheckCircle2 size={14} className="shrink-0 text-emerald-500" /> : <AlertTriangle size={14} className="shrink-0 text-amber-500" />}
                    <span className={check.passed ? mutedClass : headingClass}>{check.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Intelligence feed */}
          <section>
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles size={19} className="text-blue-500" />
                  <h2 className={`text-lg font-extrabold ${headingClass}`}>
                    {t.feedTitle}
                  </h2>
                </div>
                <p className={`mt-1 text-xs ${mutedClass}`}>
                  {t.feedSub}
                </p>
              </div>
              <span className={`text-xs ${mutedClass}`}>
                {insights.length} {t.insightsFound}
              </span>
            </div>

            {insights.length === 0 ? (
              <div className={`rounded-2xl border p-10 text-center ${cardClass}`}>
                <CheckCircle2
                  size={38}
                  className="mx-auto mb-3 text-emerald-500"
                />
                <h3 className={`text-lg font-bold ${headingClass}`}>
                  {t.noInsights}
                </h3>
                <p className={`mx-auto mt-2 max-w-lg text-sm ${mutedClass}`}>
                  {t.noInsightsDesc}
                </p>
                <button
                  type="button"
                  onClick={() => void fetchAiData(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
                >
                  <RefreshCw size={15} />
                  {t.refresh}
                </button>
              </div>
            ) : (
              <div className={`grid grid-cols-1 gap-4 ${role === "teacher" ? "xl:grid-cols-3" : "xl:grid-cols-2"}`}>
                {priorityInsights.map((insight) => {
                  const isWarning = insight.type === "warning";
                  const isOpportunity = insight.type === "opportunity";
                  const isSuccess = insight.type === "success";
                  const isFinanceHealthy = insight.id === "finance-clear" && isSuccess;

                  const tone = isWarning
                    ? {
                        text: "text-amber-500",
                        badge: "border-amber-500/20 bg-amber-500/10 text-amber-500",
                        bar: "bg-amber-500",
                        icon: AlertTriangle,
                        label: t.warningLabel,
                      }
                    : isOpportunity
                      ? {
                          text: "text-blue-500",
                          badge: "border-blue-500/20 bg-blue-500/10 text-blue-500",
                          bar: "bg-blue-500",
                          icon: TrendingUp,
                          label: t.opportunityLabel,
                        }
                      : isSuccess
                        ? {
                            text: "text-emerald-500",
                            badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",
                            bar: "bg-emerald-500",
                            icon: CheckCircle2,
                            label: t.healthyLabel,
                          }
                        : {
                            text: "text-cyan-500",
                            badge: "border-cyan-500/20 bg-cyan-500/10 text-cyan-500",
                            bar: "bg-cyan-500",
                            icon: BrainCircuit,
                            label: t.insightLabel,
                          };

                  const Icon = tone.icon;

                  return (
                    <article
                      key={insight.id}
                      className={`group relative flex min-w-0 flex-col overflow-hidden ${cardClass} ${
                        isFinanceHealthy
                          ? "mx-auto w-full xl:w-[96%] xl:max-w-[80rem] xl:col-span-2 border border-emerald-500/30 bg-gradient-to-br from-emerald-500/[0.10] via-teal-500/[0.045] to-emerald-500/[0.025] shadow-[0_18px_48px_rgba(16,185,129,0.12)] ring-1 ring-emerald-500/10"
                          : role === "teacher" && insight.id === "attendance-risk"
                            ? "xl:col-span-3 border border-amber-500/30 shadow-[0_18px_48px_rgba(245,158,11,0.10)] ring-1 ring-amber-500/10"
                            : ""
                      }`}
                    >
                      {isFinanceHealthy && (
                        <>
                          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-emerald-400/[0.10] blur-3xl" />
                          <div className="pointer-events-none absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-teal-400/[0.08] blur-3xl" />
                        </>
                      )}
                      <div className={`h-1 w-full ${isFinanceHealthy ? "bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" : tone.bar}`} />

                      <div className={`relative z-10 flex flex-1 flex-col p-4 sm:p-5 ${isFinanceHealthy ? "sm:px-7 sm:py-6" : role === "teacher" && insight.id === "attendance-risk" ? "sm:px-8 sm:py-7 xl:px-10 xl:py-8" : ""}`}>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold tracking-wider ${tone.badge}`}>
                            <Icon size={12} />
                            {tone.label}
                          </span>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-lg border px-2 py-1 text-[10px] font-semibold ${
                              dark
                                ? "border-slate-700 bg-slate-800/60 text-slate-300"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                            }`}>
                              {insight.category}
                            </span>
                            <span className={`rounded-lg border px-2 py-1 text-[10px] font-extrabold tracking-wide ${
                              insight.type === "warning"
                                ? "border-rose-500/20 bg-rose-500/10 text-rose-500"
                                : insight.type === "info"
                                  ? "border-amber-500/20 bg-amber-500/10 text-amber-500"
                                  : insight.type === "opportunity"
                                    ? "border-blue-500/20 bg-blue-500/10 text-blue-500"
                                    : "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
                            }`}>
                              {t.priorityLabel}: {insight.type === "warning" && ["attendance-risk", "exam-results", "pending-payments"].includes(insight.id) ? t.priorityCritical : insight.type === "warning" ? t.priorityHigh : insight.type === "info" ? t.priorityMedium : t.priorityLow}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-start gap-3">
                          <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            dark ? "bg-slate-800" : "bg-slate-100"
                          }`}>
                            <span className={tone.text}>
                              <Icon size={18} />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <h3 className={`text-base font-extrabold leading-snug ${headingClass}`}>
                              {insight.title}
                            </h3>
                            <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>
                              {insight.description}
                            </p>
                          </div>
                        </div>

                        <div className={`mt-5 rounded-xl border p-3.5 sm:p-4 ${
                          dark
                            ? "border-slate-800 bg-[#0B1120]/70"
                            : "border-slate-100 bg-slate-50/80"
                        }`}>
                          <div className="flex items-start gap-2.5">
                            <CircleHelp
                              size={16}
                              className="mt-0.5 shrink-0 text-blue-500"
                            />
                            <div className="min-w-0">
                              <p className={`text-xs font-extrabold ${headingClass}`}>
                                {t.reason}
                              </p>
                              <p className={`mt-1.5 text-xs leading-5 ${mutedClass}`}>
                                {insight.reason}
                              </p>
                            </div>
                          </div>

                          <div className={`my-3 border-t ${dark ? "border-slate-800" : "border-slate-200"}`} />

                          <div className="flex items-start gap-2.5">
                            <Database
                              size={15}
                              className="mt-0.5 shrink-0 text-blue-500"
                            />
                            <div className="min-w-0">
                              <p className={`text-xs font-bold ${headingClass}`}>
                                {t.evidence}
                              </p>
                              <p className={`mt-1 break-words font-mono text-[11px] leading-5 ${mutedClass}`}>
                                {insight.evidence}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-auto pt-5">
                          {insight.actionRoute && insight.actionLabel ? (
                            <button
                              type="button"
                              onClick={() => navigate(insight.actionRoute!)}
                              className="inline-flex w-full items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-600/[0.07] px-4 py-3 text-left text-xs font-extrabold text-blue-500 transition hover:border-blue-500/40 hover:bg-blue-600/10"
                            >
                              <span>{insight.actionLabel}</span>
                              <ArrowRight
                                size={15}
                                className="shrink-0 transition-transform group-hover:translate-x-1"
                              />
                            </button>
                          ) : (
                            <div className={`flex items-center gap-2 text-xs ${mutedClass}`}>
                              <CheckCircle2 size={15} className="text-emerald-500" />
                              {t.analyzed}
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* How to interpret the dashboard */}
          <section className={cardClass}>
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500 border border-violet-500/20">
                <Zap size={21} />
              </div>
              <div className="min-w-0">
                <h3 className={`font-extrabold ${headingClass}`}>
                  {t.howTo}
                </h3>
                <p className={`mt-1 text-sm leading-6 ${mutedClass}`}>
                  {t.howToDesc}
                </p>
                {lastRefresh && (
                  <p className={`mt-4 text-[11px] ${mutedClass}`}>
                    {t.lastUpdated}: {lastRefresh.toLocaleString(currentLang === "am" ? "am-ET" : currentLang === "so" ? "en-ET" : "en-US")}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function cutoffLabel(language: "en" | "so" | "am" = "so"): string {
  const start = daysAgo(30);
  const end = new Date().toISOString().slice(0, 10);
  if (language === "en") return `${start} to ${end}`;
  if (language === "am") return `${start} እስከ ${end}`;
  return `${start} ilaa ${end}`;
}