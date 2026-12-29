
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  Scroll,
  ChevronDown,
  Clock3,
  Database,
  Download,
  Eye,
  FileJson,
  FileText,
  Filter,
  GitCompareArrows,
  History,
  Info,
  Layers,
  Monitor,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { NetworkSensor } from "../components/common/NetworkSensor";
import CalendarDatePicker from "../components/CalendarDatePicker";
import { db } from "../offline/db";

type Role = "owner" | "manager" | "registrar" | "";
type AuditProfile = {
  id?: string;
  school_id?: string | null;
  school_branch_id?: string | null;
  role_name?: string | null;
  role_key?: string | null;
  user_role?: string | null;
  role_id?: string | null;
  role?: string | { name?: string | null } | null;
};

type SchoolBranch = {
  id: string;
  branch_name: string;
  branch_code?: string | null;
};

type Actor = {
  id: string;
  name: string | null;
  email: string | null;
};

type AuditLog = {
  id: string;
  user_id: string | null;
  action: string | null;
  table_name: string | null;
  record_id: string | null;
  created_at: string;
  school_id: string | null;
  school_branch_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
};

type Notice = {
  text: string;
  kind: "success" | "error" | "info";
};

const PAGE_SIZE = 500;
const CACHE = "maamulx_audit_logs_cache_v3";
const BRANCH_CACHE = "maamulx_school_branches_cache_v1";
const ACTOR_CACHE = "maamulx_audit_actors_cache_v2";
const PROFILE_CACHE = "maamulx_audit_logs_profile_v1";

const translations = {
  so: {
    title: "Audit Logs",
    subtitle: "La soco cidda wax beddeshay, waxa la beddelay iyo goorta ay dhacday.",
    search: "Raadi action, module, record ID ama user...",
    total: "Wadarta diiwaannada",
    today: "Dhaqdhaqaaqa maanta",
    changes: "Isbeddellada xogta",
    deletions: "Tirtiritaannada",
    action: "Ficilka",
    table: "Module / Table",
    user: "Isticmaalaha",
    date: "Taariikhda",
    details: "Faahfaahin",
    close: "Xir",
    old: "Xogtii hore",
    next: "Xogta cusub",
    metadata: "Macluumaad dheeraad ah",
    noLogs: "Wax diiwaan ah lama helin.",
    loading: "Xogta waa la soo gelinayaa...",
    online: "Online",
    offline: "Offline — xogta kaydsan ayaa la adeegsan karaa.",
    refresh: "Cusboonaysii",
    refreshing: "Waa la cusboonaysiinayaa...",
    access: "Boggan waxaa geli kara Owner iyo Manager oo keliya.",
    missingSchool: "Xogta dugsiga lama helin. Fadlan dib u gal.",
    missingBranch: "Akoonkaagu ma laha laan loo xilsaaray.",
    schoolScope: "Waxaad arkaysaa diiwaannada dugsigaaga.",
    branchScope: "Waxaad arkaysaa diiwaannada laanta laguu xilsaaray.",
    allBranches: "Dhammaan laamaha",
    allTables: "Dhammaan modules-ka",
    allActions: "Dhammaan ficillada",
    allDates: "Taariikh kasta",
    todayDate: "Maanta",
    sevenDays: "7 maalmood",
    thirtyDays: "30 maalmood",
    from: "Laga bilaabo",
    to: "Ilaa",
    export: "Soo deji CSV",
    filters: "Shaandhaynta",
    result: "Natiijooyin",
    record: "Record ID",
    timestamp: "Waqtiga",
    ip: "IP address",
    browser: "Browser / Device",
    branch: "Laanta",
    noChanges: "Isbeddel xogeed lama diiwaangelin.",
    field: "Field",
    before: "Ka hor",
    after: "Ka dib",
    system: "System / User aan la aqoonsan",
    unknown: "Lama yaqaan",
    created: "La abuuray",
    updated: "La beddelay",
    deleted: "La tirtiray",
    other: "Ficil kale",
    security: "Amniga iyo xaddidaadda xogta",
    noResults: "Isku day inaad beddesho shaandhaynta ama erayga raadinta.",
    loadError: "Audit Logs lama soo dejin. Hubi database-ka iyo permissions-ka.",
    missingDetails: "Diiwaankan ma laha xog dheeraad ah.",
    identityNote: "Magaca isticmaalaha waxaa laga akhriyaa users table haddii la heli karo.",
    summaryNote: "Tiradu waxay ku salaysan tahay diiwaannada la soo dejiyey.",
    reset: "Dib u celi shaandhaynta",
    loaded: "diiwaan ayaa la soo dejiyey",
    overview: "Dulmarka dhaqdhaqaaqa",
    beforeAfter: "Xogtii hore iyo tan cusub",
    changedFields: "fields ayaa isbeddelay",
    rawData: "Xogta asalka ah",
    technical: "Macluumaadka farsamada",
    noData: "Xog lama diiwaangelin.",
    seeMore: "See more",
    showLess: "Show less",
    datePlaceholder: "Dooro taariikh",
  },
  en: {
    title: "Audit Logs",
    subtitle: "Track who changed what, when it happened, and which record was affected.",
    search: "Search action, module, record ID or user...",
    total: "Total audit logs",
    today: "Activity today",
    changes: "Data changes",
    deletions: "Deletions",
    action: "Action",
    table: "Module / Table",
    user: "User",
    date: "Timestamp",
    details: "View details",
    close: "Close",
    old: "Previous data",
    next: "New data",
    metadata: "Additional metadata",
    noLogs: "No audit logs found.",
    loading: "Loading records...",
    online: "Online",
    offline: "Offline — saved records may be available.",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    access: "Only Owners and Managers can access this page.",
    missingSchool: "School information is missing. Please sign in again.",
    missingBranch: "Your account has no assigned branch.",
    schoolScope: "Showing records for your school.",
    branchScope: "Showing records for your assigned branch.",
    allBranches: "All branches",
    allTables: "All modules",
    allActions: "All actions",
    allDates: "Any date",
    todayDate: "Today",
    sevenDays: "7 days",
    thirtyDays: "30 days",
    from: "From",
    to: "To",
    export: "Export CSV",
    filters: "Filters",
    result: "Results",
    record: "Record ID",
    timestamp: "Timestamp",
    ip: "IP address",
    browser: "Browser / Device",
    branch: "Branch",
    noChanges: "No recorded field changes.",
    field: "Field",
    before: "Before",
    after: "After",
    system: "System / Unknown user",
    unknown: "Unknown",
    created: "Created",
    updated: "Updated",
    deleted: "Deleted",
    other: "Other action",
    security: "Security and data scope",
    noResults: "Try changing your filters or search terms.",
    loadError: "Could not load audit logs. Check the database and permissions.",
    missingDetails: "This log has no additional details.",
    identityNote: "User names are resolved from the users table when available.",
    summaryNote: "Counts are based on the records loaded.",
    reset: "Reset filters",
    loaded: "records loaded",
    overview: "Activity overview",
    beforeAfter: "Before & After",
    changedFields: "changed fields",
    rawData: "Raw record data",
    technical: "Technical context",
    noData: "No data recorded.",
    seeMore: "See more",
    showLess: "Show less",
    datePlaceholder: "Select date",
  },
  am: {
    title: "የኦዲት መዝገቦች",
    subtitle: "ማን ምን እንደቀየረ እና መቼ እንደተፈጸመ ይከታተሉ።",
    search: "በድርጊት፣ ሰንጠረዥ፣ Record ID ወይም ተጠቃሚ ይፈልጉ...",
    total: "ጠቅላላ መዝገቦች",
    today: "የዛሬ እንቅስቃሴ",
    changes: "የውሂብ ለውጦች",
    deletions: "ስረዛዎች",
    action: "ድርጊት",
    table: "ሞጁል / ሰንጠረዥ",
    user: "ተጠቃሚ",
    date: "ቀን",
    details: "ዝርዝር",
    close: "ዝጋ",
    old: "የቀድሞ ውሂብ",
    next: "አዲስ ውሂብ",
    metadata: "ተጨማሪ መረጃ",
    noLogs: "የኦዲት መዝገብ አልተገኘም።",
    loading: "መዝገቦች በመጫን ላይ...",
    online: "Online",
    offline: "Offline — የተቀመጠ ውሂብ ሊገኝ ይችላል።",
    refresh: "አድስ",
    refreshing: "በማደስ ላይ...",
    access: "Owner እና Manager ብቻ ይህን ገጽ ማየት ይችላሉ።",
    missingSchool: "የትምህርት ቤት መረጃ የለም።",
    missingBranch: "ቅርንጫፍ አልተመደበም።",
    schoolScope: "የትምህርት ቤትዎን መዝገቦች እያዩ ነው።",
    branchScope: "የተመደበውን ቅርንጫፍ መዝገቦች እያዩ ነው።",
    allBranches: "ሁሉም ቅርንጫፎች",
    allTables: "ሁሉም ሰንጠረዦች",
    allActions: "ሁሉም ድርጊቶች",
    allDates: "ማንኛውም ቀን",
    todayDate: "ዛሬ",
    sevenDays: "7 ቀናት",
    thirtyDays: "30 ቀናት",
    from: "ከ",
    to: "እስከ",
    export: "CSV አውርድ",
    filters: "ማጣሪያዎች",
    result: "ውጤቶች",
    record: "Record ID",
    timestamp: "ሰዓት",
    ip: "IP address",
    browser: "Browser / Device",
    branch: "ቅርንጫፍ",
    noChanges: "የተመዘገበ የውሂብ ለውጥ የለም።",
    field: "መስክ",
    before: "ከዚህ በፊት",
    after: "ከዚህ በኋላ",
    system: "System / ያልታወቀ ተጠቃሚ",
    unknown: "ያልታወቀ",
    created: "ተፈጥሯል",
    updated: "ተቀይሯል",
    deleted: "ተሰርዟል",
    other: "ሌላ ድርጊት",
    security: "ደህንነት እና የውሂብ ወሰን",
    noResults: "ማጣሪያዎችን ወይም የፍለጋ ቃላትን ይቀይሩ።",
    loadError: "የኦዲት መዝገቦችን ማምጣት አልተቻለም።",
    missingDetails: "ይህ መዝገብ ተጨማሪ ዝርዝር የለውም።",
    identityNote: "የተጠቃሚ ስሞች ካሉ ከusers ሰንጠረዥ ይገኛሉ።",
    summaryNote: "ቁጥሮቹ በተጫኑ መዝገቦች ላይ የተመሰረቱ ናቸው።",
    reset: "ማጣሪያዎችን ዳግም አስጀምር",
    loaded: "መዝገቦች ተጭነዋል",
    overview: "የእንቅስቃሴ ማጠቃለያ",
    beforeAfter: "ከዚህ በፊት እና በኋላ",
    changedFields: "የተቀየሩ መስኮች",
    rawData: "የመዝገብ ውሂብ",
    technical: "ቴክኒካዊ መረጃ",
    noData: "ውሂብ አልተመዘገበም።",
    seeMore: "ተጨማሪ አሳይ",
    showLess: "ያነሰ አሳይ",
    datePlaceholder: "ቀን ይምረጡ",
  },
} as const;

type Lang = keyof typeof translations;

type CalendarType = "ethiopian" | "gregorian";

type SchoolCalendarSettings = {
  calendar_system?: string | null;
  calendar_type?: string | null;
};

function resolveSchoolCalendarType(
  settings?: SchoolCalendarSettings | null,
): CalendarType {
  const system = String(settings?.calendar_system ?? "").trim().toLowerCase();
  if (["ethiopian", "eth", "et"].includes(system)) return "ethiopian";
  if (["gregorian", "gre", "gr"].includes(system)) return "gregorian";

  const type = String(settings?.calendar_type ?? "").trim().toUpperCase();
  if (type === "ETH") return "ethiopian";
  if (type === "GRE") return "gregorian";

  return "ethiopian";
}

function schoolCalendarCacheKey(schoolId: string) {
  return `maamulx_school_calendar_type_v1:${schoolId}`;
}


function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is optional. The page continues without it.
  }
}

function auditCacheId(
  schoolId: string,
  userId: string,
  role: "owner" | "manager",
  branchId: string,
  selectedBranchId: string,
) {
  const scope =
    role === "manager"
      ? branchId || "no-branch"
      : selectedBranchId === "all"
        ? "school-wide"
        : selectedBranchId;
  return `audit-logs:${schoolId}:${userId}:${role}:${scope}`;
}

async function readAuditCache(
  id: string,
  schoolId: string,
  userId: string,
  role: "owner" | "manager",
): Promise<AuditLog[] | null> {
  if (!id || !schoolId || !userId) return null;

  try {
    const cached = await db.reports.get(id);
    if (
      !cached ||
      cached.school_id !== schoolId ||
      cached.user_id !== userId ||
      cached.role !== role ||
      !Array.isArray(cached.data?.logs)
    ) {
      return null;
    }
    return cached.data.logs as AuditLog[];
  } catch (error) {
    console.warn("Audit Logs Dexie cache read failed:", error);
    return null;
  }
}

async function writeAuditCache(
  id: string,
  schoolId: string,
  userId: string,
  role: "owner" | "manager",
  branchId: string,
  logs: AuditLog[],
): Promise<void> {
  if (!id || !schoolId || !userId) return;

  const now = new Date().toISOString();
  try {
    await db.reports.put({
      id,
      school_id: schoolId,
      user_id: userId,
      role,
      branch_id: branchId && branchId !== "all" ? branchId : null,
      data: { logs },
      updated_at: now,
      cached_at: now,
    });
  } catch (error) {
    console.warn("Audit Logs Dexie cache write failed:", error);
  }
}

function normalizeRole(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

function canonicalRole(value: unknown): Role {
  const role = normalizeRole(value);

  if (
    [
      "owner",
      "school owner",
      "schoolowner",
      "school admin",
      "school administrator",
      "super admin",
      "superadmin",
    ].includes(role)
  ) {
    return "owner";
  }

  if (
    [
      "manager",
      "school manager",
      "branch manager",
      "school branch manager",
    ].includes(role)
  ) {
    return "manager";
  }

  if (
    [
      "registrar",
      "school registrar",
      "admission registrar",
      "admissions registrar",
    ].includes(role)
  ) {
    return "registrar";
  }

  return "";
}

function asObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function prettyJson(value: unknown) {
  return JSON.stringify(value, null, 2);
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value || '""';
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return JSON.stringify(value, null, 2);
}

function actionKind(action: string | null) {
  const value = String(action ?? "").toLowerCase();

  if (/delete|remove|drop|truncate/.test(value)) return "delete";
  if (/insert|create|add|signup/.test(value)) return "create";
  if (/update|edit|change|modify|upsert/.test(value)) return "update";

  return "other";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
}

function localDate(daysAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function csvCell(value: unknown) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

  // Prevent spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;

  return `"${safe.replace(/"/g, '""')}"`;
}

function getChangedFields(log: AuditLog) {
  const oldData = asObject(log.old_data) ?? {};
  const newData = asObject(log.new_data) ?? {};

  const keys = Array.from(
    new Set([...Object.keys(oldData), ...Object.keys(newData)])
  );

  return keys
    .filter(
      (key) =>
        JSON.stringify(oldData[key]) !== JSON.stringify(newData[key])
    )
    .map((key) => ({
      key,
      before: oldData[key],
      after: newData[key],
      hasBefore: Object.prototype.hasOwnProperty.call(oldData, key),
      hasAfter: Object.prototype.hasOwnProperty.call(newData, key),
    }));
}

export default function AuditLogs() {
  const app = useApp() as {
    darkMode: boolean;
    language?: string;
    lang?: string;
  };
  const { darkMode } = app;
  const language = String(app.language ?? app.lang ?? "so")
    .trim()
    .toLowerCase();
  const { profile } = useAuthStore();
  const [cachedProfile, setCachedProfile] = useState<AuditProfile | null>(() =>
    readStore<AuditProfile | null>(PROFILE_CACHE, null)
  );
  const [isOnline, setIsOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  // Merge the authStore profile with the last saved profile. Some authStore
  // states keep the user id but temporarily omit school/role fields offline.
  // Cached values fill only missing fields; live values remain authoritative.
  const mergeProfile = (
    cached: AuditProfile | null | undefined,
    live: AuditProfile | null | undefined
  ): AuditProfile | null => {
    if (!cached && !live) return null;
    if (!cached) return live ?? null;
    if (!live) return cached;
    if (cached.id && live.id && cached.id !== live.id) return live;

    const merged: AuditProfile = { ...cached, ...live };
    (Object.keys(cached) as Array<keyof AuditProfile>).forEach((key) => {
      const liveValue = live[key];
      if (
        liveValue === undefined ||
        liveValue === null ||
        liveValue === ""
      ) {
        (merged as unknown as Record<string, unknown>)[key] = cached[key];
      }
    });
    return merged;
  };

  const liveProfile = profile as AuditProfile | null | undefined;
  const activeProfile = !isOnline
    ? mergeProfile(cachedProfile, liveProfile)
    : liveProfile?.id && cachedProfile?.id === liveProfile.id
      ? mergeProfile(cachedProfile, liveProfile)
      : liveProfile ?? null;

  // Save any identified profile, including partial authStore projections.
  // Role resolution below enriches this cache with the verified role name.
  useEffect(() => {
    if (!liveProfile?.id) return;
    const merged = mergeProfile(cachedProfile, liveProfile);
    if (!merged) return;

    writeStore(PROFILE_CACHE, merged);
    setCachedProfile((previous) => {
      if (
        previous?.id === merged.id &&
        JSON.stringify(previous) === JSON.stringify(merged)
      ) {
        return previous;
      }
      return merged;
    });
  }, [profile]);

  const dark = Boolean(darkMode);
  const lang: Lang =
    ["en", "eng", "english"].includes(language)
      ? "en"
      : ["am", "amh", "amharic"].includes(language)
        ? "am"
        : "so";
  const t = translations[lang];

  const schoolId = String(activeProfile?.school_id ?? "");
  const userId = String(activeProfile?.id ?? "");

  // Use the UUID branch reference when available. Do not assume that the
  // legacy numeric branch_id is the same as school_branch_id.
  const branchId = String(activeProfile?.school_branch_id ?? "");

  const [role, setRole] = useState<Role>(() =>
    canonicalRole(
      activeProfile?.role_name ||
        (typeof activeProfile?.role === "object"
          ? activeProfile.role?.name
          : activeProfile?.role) ||
        activeProfile?.user_role ||
        activeProfile?.role_key
    )
  );
  const [roleLoading, setRoleLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const [logsList, setLogsList] = useState<AuditLog[]>([]);
  const [branches, setBranches] = useState<SchoolBranch[]>([]);
  const [actors, setActors] = useState<Record<string, Actor>>({});

  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("all");
  const [selectedTableFilter, setSelectedTableFilter] = useState("all");
  const [selectedActionFilter, setSelectedActionFilter] = useState("all");
  const [datePreset, setDatePreset] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [calendarType, setCalendarType] = useState<CalendarType>("ethiopian");
  const [showAllLogs, setShowAllLogs] = useState(false);

  const allowed = role === "owner" || role === "manager";
  const branchScoped = role === "manager";

  const cacheKey = `${CACHE}_${schoolId}_${userId}_${role}_${branchScoped ? branchId : selectedBranchId}`;
  const dexieCacheId =
    role === "owner" || role === "manager"
      ? auditCacheId(schoolId, userId, role, branchId, selectedBranchId)
      : "";
  const actorCacheKey = `${ACTOR_CACHE}_${schoolId}_${userId}_${role}`;

  useEffect(() => {
    if (!schoolId) return;

    let active = true;
    const cacheKey = schoolCalendarCacheKey(schoolId);

    // Show the last known school preference immediately while settings load.
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached === "ethiopian" || cached === "gregorian") {
        setCalendarType(cached);
      }
    } catch {
      // Optional cache only.
    }

    const loadSchoolCalendar = async () => {
      try {
        const { data, error } = await supabase
          .from("school_settings")
          .select("calendar_system, calendar_type")
          .eq("school_id", schoolId)
          .maybeSingle();

        if (error) throw error;
        if (!active || !data) return;

        const resolved = resolveSchoolCalendarType(data as SchoolCalendarSettings);
        setCalendarType(resolved);

        try {
          localStorage.setItem(cacheKey, resolved);
          localStorage.setItem("school_calendar_type", resolved);
          localStorage.setItem("calendar_type", resolved);
        } catch {
          // The database remains the source of truth.
        }
      } catch (error) {
        console.warn("Audit Logs school calendar settings lookup failed:", error);
      }
    };

    void loadSchoolCalendar();
    return () => {
      active = false;
    };
  }, [schoolId]);


  const pageClass = [
    "relative min-h-screen w-full overflow-x-hidden p-2 sm:p-4 lg:p-6",
    "space-y-3 font-sans transition-colors duration-300",
    dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900",
  ].join(" ");

  const cardClass = [
    "rounded-2xl border p-2.5 backdrop-blur-md transition-all sm:p-3",
    dark
      ? "border-blue-500/20 bg-[#111827]/95 shadow-[0_0_25px_-5px_rgba(59,130,246,.12)]"
      : "border-blue-100 bg-white/95 shadow-[0_10px_30px_-10px_rgba(15,23,42,.10)]",
  ].join(" ");

  const inputClass = [
    "w-full rounded-xl border px-3 py-2.5 text-sm outline-none",
    "focus:ring-2 focus:ring-blue-500/30",
    dark
      ? "border-slate-700 bg-[#0F172A] text-white placeholder:text-slate-500"
      : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400",
  ].join(" ");

  const selectClass = [
    "w-full min-w-0 rounded-xl border px-3 py-2.5 text-sm outline-none",
    "focus:ring-2 focus:ring-blue-500/30",
    dark
      ? "border-slate-700 bg-[#0F172A] text-white"
      : "border-slate-200 bg-white text-slate-900",
  ].join(" ");

  const muted = dark ? "text-slate-400" : "text-slate-500";

  const branchName = useCallback(
    (id: string | null | undefined) => {
      if (!id) return "—";
      return branches.find((branch) => branch.id === id)?.branch_name || id;
    },
    [branches]
  );

  const resolveRole = useCallback(async () => {
    setRoleLoading(true);

    if (!isOnline) {
      const liveOfflineProfile = profile as AuditProfile | null | undefined;
      const storedProfile = readStore<AuditProfile | null>(PROFILE_CACHE, null);
      const offlineProfile =
        storedProfile && liveOfflineProfile?.id &&
        storedProfile.id !== liveOfflineProfile.id
          ? liveOfflineProfile
          : {
              ...(storedProfile ?? {}),
              ...(liveOfflineProfile ?? {}),
              ...Object.fromEntries(
                Object.entries(storedProfile ?? {}).filter(
                  ([key]) => {
                    const liveValue = (
                      liveOfflineProfile as Record<string, unknown> | null | undefined
                    )?.[key];
                    return liveValue === undefined || liveValue === null || liveValue === "";
                  }
                )
              ),
            } as AuditProfile;
      const offlineRole = canonicalRole(
        offlineProfile?.role_name ||
          (typeof offlineProfile?.role === "object"
            ? offlineProfile.role?.name
            : offlineProfile?.role) ||
          offlineProfile?.user_role ||
          offlineProfile?.role_key
      );

      setRole(offlineRole);
      setRoleLoading(false);
      return;
    }

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const sessionUserId = sessionData.session?.user?.id;
      const currentProfile = profile as AuditProfile | null;

      // Do not reuse a cached profile for a different authenticated account.
      if (!sessionUserId || !currentProfile?.id || currentProfile.id !== sessionUserId) {
        setRole("");
        return;
      }

      let resolved = canonicalRole(
        currentProfile.role_name ||
          (typeof currentProfile.role === "object"
            ? currentProfile.role?.name
            : currentProfile.role) ||
          currentProfile.user_role ||
          currentProfile.role_key
      );

      if (!resolved && currentProfile.role_id) {
        const { data, error } = await supabase
          .from("roles")
          .select("name")
          .eq("id", String(currentProfile.role_id))
          .maybeSingle();
        if (error) throw error;
        resolved = canonicalRole(data?.name);
      }

      const verifiedProfile: AuditProfile = {
        ...currentProfile,
        ...(resolved ? { role_name: resolved } : {}),
      };
      writeStore(PROFILE_CACHE, verifiedProfile);
      setCachedProfile((previous) => {
        if (
          previous?.id === verifiedProfile.id &&
          JSON.stringify(previous) === JSON.stringify(verifiedProfile)
        ) {
          return previous;
        }
        return verifiedProfile;
      });
      setRole(resolved);
    } catch (error) {
      console.error("Audit Logs role resolution failed:", error);
      setRole("");
    } finally {
      setRoleLoading(false);
    }
  }, [profile, isOnline]);

  const loadBranches = useCallback(async () => {
    if (!schoolId) return;

    const key = `${BRANCH_CACHE}_${schoolId}`;
    const cached = readStore<SchoolBranch[]>(key, []);

    if (cached.length) setBranches(cached);

    try {
      const { data, error } = await supabase
        .from("school_branches")
        .select("id, branch_name, branch_code")
        .eq("school_id", schoolId)
        .order("branch_name", { ascending: true });

      if (error) throw error;

      const rows = (data ?? []) as SchoolBranch[];
      setBranches(rows);
      writeStore(key, rows);
    } catch (error) {
      console.error("Audit Logs branch lookup failed:", error);
    }
  }, [schoolId]);

  const inScope = useCallback(
    (item: AuditLog) => {
      // Never infer tenant ownership from old_data/new_data in the UI.
      if (item.school_id !== schoolId) return false;

      if (branchScoped) {
        return Boolean(branchId) && item.school_branch_id === branchId;
      }

      if (role === "owner" && selectedBranchId !== "all") {
        return item.school_branch_id === selectedBranchId;
      }

      return true;
    },
    [schoolId, branchScoped, branchId, role, selectedBranchId]
  );

  const loadActors = useCallback(
    async (rows: AuditLog[]) => {
      const ids = Array.from(
        new Set(
          rows
            .map((row) => row.user_id)
            .filter((id): id is string => Boolean(id))
        )
      );

      if (!ids.length) {
        setActors({});
        return;
      }

      const cached = readStore<Record<string, Actor>>(actorCacheKey, {});
      const nextActors: Record<string, Actor> = { ...cached };

      if (!isOnline) {
        setActors(nextActors);
        return;
      }

      try {
        // Resolve actors only from this school. Actor cache is also school-specific.
        const { data, error } = await supabase
          .from("users")
          .select("id, name, email")
          .eq("school_id", schoolId)
          .in("id", ids);

        if (error) throw error;

        const resolvedIds = new Set<string>();

        for (const row of data ?? []) {
          const actor = row as Actor;
          nextActors[actor.id] = actor;
          resolvedIds.add(actor.id);
        }

        // Do not keep cached actor details for IDs not returned by the scoped query.
        for (const id of ids) {
          if (!resolvedIds.has(id)) delete nextActors[id];
        }

        writeStore(actorCacheKey, nextActors);
      } catch (error) {
        console.error("Audit Logs actor lookup failed:", error);
        // Do not use stale cached identity data after a failed authorization query.
        setActors({});
        return;
      }

      setActors(nextActors);
    },
    [schoolId, actorCacheKey, isOnline]
  );

  const fetchLogs = useCallback(
    async (showSpinner = true) => {
      if (!schoolId || !allowed) {
        setLogsList([]);
        setLoading(false);
        return;
      }

      if (branchScoped && !branchId) {
        setLogsList([]);
        setLoading(false);
        setNotice({ text: t.missingBranch, kind: "error" });
        return;
      }

      if (showSpinner) setLoading(true);

      // Restore only this signed-in user's school/role/branch-scoped cache.
      const cached = await readAuditCache(
        dexieCacheId,
        schoolId,
        userId,
        role as "owner" | "manager",
      );
      const scopedCached = (cached ?? []).filter(inScope);

      if (scopedCached.length) {
        // Render cached records immediately; refresh them in the background.
        setLogsList(scopedCached);
        if (showSpinner) setLoading(false);
      } else if (!isOnline) {
        setLogsList([]);
      }

      if (!isOnline) {
        setLoading(false);
        setNotice({
          text: scopedCached.length ? t.offline : t.noLogs,
          kind: "info",
        });
        return;
      }

      const allRows: AuditLog[] = [];
      try {
        let offset = 0;
        let firstPageRendered = false;

        // Render the first page quickly, then continue loading older records
        // in the background so the page does not remain blocked by pagination.
        while (true) {
          let query = supabase
            .from("audit_logs")
            .select(
              "id, user_id, action, table_name, record_id, created_at, school_id, school_branch_id, old_data, new_data, metadata, ip_address, user_agent"
            )
            .eq("school_id", schoolId)
            .order("created_at", { ascending: false })
            .order("id", { ascending: false })
            .range(offset, offset + PAGE_SIZE - 1);

          if (branchScoped) {
            query = query.eq("school_branch_id", branchId);
          } else if (role === "owner" && selectedBranchId !== "all") {
            query = query.eq("school_branch_id", selectedBranchId);
          }

          const { data, error } = await query;

          if (error) throw error;

          const page = (data ?? []) as AuditLog[];
          allRows.push(...page);

          if (!firstPageRendered) {
            firstPageRendered = true;
            setLogsList(allRows.filter(inScope));
            setLoading(false);
          } else {
            // Keep the visible list progressively up to date while older
            // records are fetched; the user can already interact with it.
            setLogsList(allRows.filter(inScope));
          }

          if (page.length < PAGE_SIZE) break;

          offset += PAGE_SIZE;
        }

        const rows = allRows.filter(inScope);

        setLogsList(rows);
        await writeAuditCache(
          dexieCacheId,
          schoolId,
          userId,
          role as "owner" | "manager",
          branchScoped ? branchId : selectedBranchId,
          rows,
        );
        // Keep the legacy cache for backward compatibility with existing installs.
        writeStore(cacheKey, rows);
        setNotice(null);

        void loadActors(rows);
      } catch (error) {
        console.error("Fetching audit logs failed:", error);

        const fallback = allRows.length
          ? allRows.filter(inScope)
          : (cached ?? []).filter(inScope);
        setLogsList(fallback);

        setNotice({
          text: isOnline ? t.loadError : t.offline,
          kind: isOnline ? "error" : "info",
        });
      } finally {
        setLoading(false);
      }
    },
    [
      schoolId,
      userId,
      allowed,
      branchScoped,
      branchId,
      role,
      selectedBranchId,
      t,
      cacheKey,
      dexieCacheId,
      inScope,
      isOnline,
      loadActors,
    ]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await fetchLogs(false);
    } finally {
      setRefreshing(false);
    }
  }, [fetchLogs]);

  useEffect(() => {
    void resolveRole();
  }, [resolveRole]);

  useEffect(() => {
    // Restore the school-scoped branch list from local cache offline;
    // the same effect runs again after reconnect to refresh from Supabase.
    void loadBranches();
  }, [loadBranches, isOnline]);

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);

    window.addEventListener("online", online);
    window.addEventListener("offline", offline);

    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, []);

  useEffect(() => {
    if (roleLoading) return;

    if (!schoolId || !allowed || (branchScoped && !branchId)) {
      setLogsList([]);
      setLoading(false);
      return;
    }

    void fetchLogs();
  }, [
    roleLoading,
    schoolId,
    allowed,
    branchScoped,
    branchId,
    fetchLogs,
  ]);

  useEffect(() => {
    if (!selectedLog) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedLog(null);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedLog]);

  const tableOptions = useMemo(
    () =>
      Array.from(
        new Set(logsList.map((log) => log.table_name).filter(Boolean))
      ).sort() as string[],
    [logsList]
  );

  const actionOptions = useMemo(
    () =>
      Array.from(
        new Set(logsList.map((log) => log.action).filter(Boolean))
      ).sort() as string[],
    [logsList]
  );

  const filteredLogs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return logsList.filter((item) => {
      const actor = item.user_id ? actors[item.user_id] : undefined;

      const searchable = [
        item.action,
        item.table_name,
        item.user_id,
        item.record_id,
        item.ip_address,
        actor?.name,
        actor?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (term && !searchable.includes(term)) return false;

      if (
        selectedTableFilter !== "all" &&
        item.table_name !== selectedTableFilter
      ) {
        return false;
      }

      if (
        selectedActionFilter !== "all" &&
        item.action !== selectedActionFilter
      ) {
        return false;
      }

      const timestamp = new Date(item.created_at).getTime();

      if (!Number.isFinite(timestamp)) return false;

      if (datePreset === "today") {
        if (
          new Date(item.created_at).toDateString() !==
          new Date().toDateString()
        ) {
          return false;
        }
      } else if (datePreset === "7" || datePreset === "30") {
        const from = new Date();
        from.setDate(from.getDate() - Number(datePreset));
        from.setHours(0, 0, 0, 0);

        if (timestamp < from.getTime()) return false;
      }

      if (dateFrom) {
        const from = new Date(`${dateFrom}T00:00:00`).getTime();
        if (timestamp < from) return false;
      }

      if (dateTo) {
        const to = new Date(`${dateTo}T23:59:59.999`).getTime();
        if (timestamp > to) return false;
      }

      return true;
    });
  }, [
    logsList,
    searchTerm,
    selectedTableFilter,
    selectedActionFilter,
    datePreset,
    dateFrom,
    dateTo,
    actors,
  ]);


  useEffect(() => {
    setShowAllLogs(false);
  }, [
    searchTerm,
    selectedTableFilter,
    selectedActionFilter,
    datePreset,
    dateFrom,
    dateTo,
    selectedBranchId,
  ]);

  const visibleLogs = showAllLogs ? filteredLogs : filteredLogs.slice(0, 10);

  const todayCount = useMemo(
    () =>
      logsList.filter(
        (log) =>
          new Date(log.created_at).toDateString() ===
          new Date().toDateString()
      ).length,
    [logsList]
  );

  const changeCount = useMemo(
    () =>
      logsList.filter((log) =>
        ["create", "update"].includes(actionKind(log.action))
      ).length,
    [logsList]
  );

  const deletionCount = useMemo(
    () =>
      logsList.filter((log) => actionKind(log.action) === "delete").length,
    [logsList]
  );

  const selectedChanges = useMemo(
    () => (selectedLog ? getChangedFields(selectedLog) : []),
    [selectedLog]
  );

  const exportToCSV = useCallback(() => {
    if (!filteredLogs.length) {
      setNotice({ text: t.noLogs, kind: "info" });
      return;
    }

    const headers = [
      "ID",
      "Action",
      "Table Name",
      "Record ID",
      "User ID",
      "User Name",
      "User Email",
      "Timestamp",
      "School ID",
      "Branch ID",
      "IP Address",
      "User Agent",
      "Old Data",
      "New Data",
      "Metadata",
    ];

    const rows = filteredLogs.map((log) => {
      const actor = log.user_id ? actors[log.user_id] : undefined;

      return [
        log.id,
        log.action,
        log.table_name,
        log.record_id,
        log.user_id,
        actor?.name,
        actor?.email,
        log.created_at,
        log.school_id,
        log.school_branch_id,
        log.ip_address,
        log.user_agent,
        log.old_data,
        log.new_data,
        log.metadata,
      ]
        .map(csvCell)
        .join(",");
    });

    const csv = "\uFEFF" + [headers.map(csvCell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `MaamulX_Audit_Logs_${localDate()}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setNotice({
      text: `${filteredLogs.length} records exported.`,
      kind: "success",
    });
  }, [filteredLogs, actors, t.noLogs]);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedTableFilter("all");
    setSelectedActionFilter("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
  };

  const actionBadge = (action: string | null) => {
    const kind = actionKind(action);

    if (kind === "create") {
      return dark
        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700";
    }

    if (kind === "delete") {
      return dark
        ? "border-rose-500/25 bg-rose-500/10 text-rose-300"
        : "border-rose-200 bg-rose-50 text-rose-700";
    }

    if (kind === "update") {
      return dark
        ? "border-blue-500/25 bg-blue-500/10 text-blue-300"
        : "border-blue-200 bg-blue-50 text-blue-700";
    }

    return dark
      ? "border-slate-700 bg-slate-800 text-slate-300"
      : "border-slate-200 bg-slate-100 text-slate-700";
  };

  const actorLabel = (userId: string | null) => {
    if (!userId) return t.system;

    const actor = actors[userId];

    if (actor?.name) return actor.name;
    if (actor?.email) return actor.email;

    return `${userId.slice(0, 8)}…`;
  };

  if (roleLoading || loading) {
    return (
      <div className={pageClass}>
        <NetworkSensor />

         <div className={`relative z-10 -mt-1 w-full min-w-0 rounded-xl border p-2.5 shadow-sm sm:-mt-2 sm:rounded-3xl sm:p-4 lg:p-5 overflow-visible ${
         darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
       }`}>
          <div className="mb-6 flex items-center gap-4">
            <div
              className={`h-14 w-14 rounded-2xl ${
                dark ? "bg-white/10" : "bg-slate-200"
              }`}
            />
            <div className="flex-1 space-y-3">
              <div
                className={`h-6 w-52 rounded ${
                  dark ? "bg-white/10" : "bg-slate-200"
                }`}
              />
              <div
                className={`h-4 w-72 max-w-full rounded ${
                  dark ? "bg-white/5" : "bg-slate-100"
                }`}
              />
            </div>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className={`h-28 rounded-2xl ${
                  dark ? "bg-white/5" : "bg-slate-100"
                }`}
              />
            ))}
          </div>

          <div
            className={`mb-4 h-16 rounded-2xl ${
              dark ? "bg-white/5" : "bg-slate-100"
            }`}
          />

          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className={`mb-3 h-14 rounded-xl ${
                dark ? "bg-white/5" : "bg-slate-100"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!schoolId || !allowed || (branchScoped && !branchId)) {
    const message = !schoolId
      ? t.missingSchool
      : !allowed
        ? t.access
        : t.missingBranch;

    return (
      <div className={`${pageClass} flex items-center justify-center`}>
        <NetworkSensor />
        <div className={`${cardClass} max-w-lg text-center`}>
          <ShieldCheck className="mx-auto mb-4 text-blue-500" size={42} />
          <h2 className="mb-2 text-xl font-bold">{message}</h2>
          <p className={muted}>{t.security}</p>
        </div>
      </div>
    );
  }

  return (
  <div
        className={`relative min-h-screen w-full overflow-x-clip px-0 py-0 sm:px-2 sm:py-1 lg:px-3 lg:py-2 m-0 font-sans ${
          dark ? "bg-[#0B1120] text-slate-100" : "bg-[#F8FAFC] text-slate-900"
        }`}
      >
      <NetworkSensor />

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
      <div className={`relative z-10 -mt-1 w-full min-w-0 rounded-xl border p-2.5 shadow-sm sm:-mt-2 sm:rounded-3xl sm:p-4 lg:p-5 overflow-visible ${
         darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
       }`}>
        {/* Header */}
          <div className="relative z-10 space-y-4 sm:space-y-6">
        

<div className="relative w-full min-w-0 overflow-hidden rounded-xl border border-blue-500/10 p-2.5 sm:rounded-3xl sm:p-5 lg:p-7">
  <div className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full blur-3xl" />

  <div className="relative z-10 flex flex-col gap-3 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">

    {/* Title */}
    <div className="flex min-w-0 items-start gap-2.5 sm:items-center sm:gap-3">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border sm:h-12 sm:w-12 ${
          dark
            ? "border-blue-400/20 bg-blue-500/15 text-blue-300"
            : "border-blue-200 bg-blue-100 text-blue-700"
        }`}
      >
        <Scroll size={23} className="sm:hidden" />
        <Scroll size={27} className="hidden sm:block" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h1 className="break-words text-base font-extrabold tracking-tight sm:text-2xl">
            {t.title}
          </h1>

          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
              dark
                ? "border-blue-400/25 bg-blue-500/10 text-blue-300"
                : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
          >
            <ShieldCheck className="mr-1 inline" size={12} />
            Secure view
          </span>
        </div>

        <p className={`mt-1 max-w-2xl text-xs leading-relaxed sm:text-sm ${muted}`}>
          {t.subtitle}
        </p>
      </div>
    </div>

    {/* Actions - Equal Width Buttons */}
    <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:w-auto lg:min-w-[380px]">

      {/* Online / Offline */}
      <div
        className={`col-span-2 flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold sm:col-span-1 ${
          isOnline
            ? dark
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
            : dark
              ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
              : "border-amber-200 bg-amber-50 text-amber-700"
        }`}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${
            isOnline ? "animate-pulse bg-emerald-500" : "bg-amber-500"
          }`}
        />
        {isOnline ? t.online : t.offline}
      </div>

      {/* Refresh */}
      <button
        type="button"
        onClick={() => void handleRefresh()}
        disabled={refreshing || !isOnline}
        className={`flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-2 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm ${
          dark
            ? "border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        <RefreshCw
          size={16}
          className={`shrink-0 ${refreshing ? "animate-spin text-blue-400" : ""}`}
        />
        <span>{refreshing ? t.refreshing : t.refresh}</span>
      </button>

      {/* Export CSV */}
      <button
        type="button"
        onClick={exportToCSV}
        disabled={!filteredLogs.length}
        className="flex min-h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-2 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
      >
        <Download size={16} className="shrink-0" />
        <span>{t.export}</span>
      </button>

    </div>
  </div>

  {/* Footer Information */}
  <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-blue-500/15 pt-3 text-[11px] sm:text-xs">

    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-blue-500">
      MaamulX Audit
    </span>

    <span className={`inline-flex items-center gap-1.5 ${muted}`}>
      <Database size={13} className="shrink-0 text-blue-500" />
      {logsList.length} {t.loaded}
    </span>

    <span className={`inline-flex items-center gap-1.5 ${isOnline ? "text-emerald-500" : "text-amber-500"}`}>
      <Activity size={13} />
      {isOnline ? t.online : t.offline}
    </span>

    <span className={`inline-flex items-center gap-1.5 ${muted}`}>
      <ShieldCheck size={13} />
      {role === "owner" ? "Owner access" : "Manager access"}
    </span>

  </div>
</div>



        {/* Access scope */}
        <section
          className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
            dark
              ? "border-slate-800 bg-[#111827]/90"
              : "border-slate-200 bg-white"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2 text-blue-500">
              <Building2 size={19} />
            </div>

            <div>
              <p className="text-sm font-bold">{t.security}</p>
              <p className={`mt-1 text-xs ${muted}`}>
                {branchScoped
                  ? `${t.branchScope} ${branchName(branchId)}`
                  : t.schoolScope}
              </p>
            </div>
          </div>

          <span className={`text-xs ${muted}`}>
            {role === "owner" ? "Owner access" : "Manager access"}
          </span>
        </section>

        {!isOnline && (
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
              dark
                ? "border-amber-500/25 bg-amber-500/10 text-amber-200"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            <WifiOff size={18} className="mt-0.5 shrink-0" />
            <p>{t.offline}</p>
          </div>
        )}

        {notice && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
              notice.kind === "error"
                ? dark
                  ? "border-rose-500/25 bg-rose-500/10 text-rose-300"
                  : "border-rose-200 bg-rose-50 text-rose-700"
                : notice.kind === "success"
                  ? dark
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : dark
                    ? "border-blue-500/25 bg-blue-500/10 text-blue-200"
                    : "border-blue-200 bg-blue-50 text-blue-700"
            }`}
          >
            <span>{notice.text}</span>
            <button
              onClick={() => setNotice(null)}
              className="rounded-lg p-1 hover:bg-black/5"
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* KPI cards */}
        <section className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
          {[
            {
              label: t.total,
              value: logsList.length,
              icon: Database,
              accent: "blue",
              description: "Loaded records",
            },
            {
              label: t.today,
              value: todayCount,
              icon: Activity,
              accent: "emerald",
              description: "Based on local date",
            },
            {
              label: t.changes,
              value: changeCount,
              icon: GitCompareArrows,
              accent: "violet",
              description: "Create + update actions",
            },
            {
              label: t.deletions,
              value: deletionCount,
              icon: Trash2,
              accent: "rose",
              description: "Delete actions",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            const accentClass: Record<string, string> = {
              blue: dark
                ? "border-blue-500/20 bg-blue-500/10 text-blue-300"
                : "border-blue-100 bg-blue-50 text-blue-700",
              emerald: dark
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border-emerald-100 bg-emerald-50 text-emerald-700",
              violet: dark
                ? "border-violet-500/20 bg-violet-500/10 text-violet-300"
                : "border-violet-100 bg-violet-50 text-violet-700",
              rose: dark
                ? "border-rose-500/20 bg-rose-500/10 text-rose-300"
                : "border-rose-100 bg-rose-50 text-rose-700",
            };

            return (
              <div
                key={stat.label}
                className={`${cardClass} group flex min-h-[88px] min-w-0 items-center justify-between gap-1.5 p-2 sm:min-h-[104px] sm:gap-3 sm:p-3`}
              >
                <div className="min-w-0">
                  <p className={`break-words text-[10px] font-semibold uppercase tracking-wide sm:text-xs sm:tracking-wider ${muted}`}>
                    {stat.label}
                  </p>
                  <p className="mt-1 text-xl font-black tracking-tight sm:mt-2 sm:text-3xl">
                    {stat.value.toLocaleString()}
                  </p>
                  <p className={`mt-1 hidden text-[11px] sm:block ${muted}`}>
                    {stat.description}
                  </p>
                </div>

                <div
                  className={`shrink-0 rounded-xl border p-2 sm:rounded-2xl sm:p-3 transition group-hover:scale-105 ${accentClass[stat.accent]}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            );
          })}
        </section>

        {/* Filters */}
        <section className={`${cardClass} relative z-40 overflow-visible`}>
          <div className="mb-2.5 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <Filter size={18} className="text-blue-500" />
              <h2 className="font-bold">{t.filters}</h2>
            </div>

            <button
              onClick={resetFilters}
              className={`text-xs font-semibold transition hover:text-blue-500 ${muted}`}
            >
              {t.reset}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <label
              className={`relative col-span-2 block min-w-0 rounded-2xl border p-1.5 transition focus-within:ring-2 focus-within:ring-blue-500/25 sm:rounded-xl sm:border-0 sm:p-0 ${
                dark
                  ? "border-blue-500/20 bg-[#0B1220]/70 sm:bg-transparent"
                  : "border-blue-100 bg-blue-50/60 sm:bg-transparent"
              }`}
            >
              <span className="sr-only">{t.search}</span>
              <Search
                size={17}
                className={`pointer-events-none absolute left-4 top-[19px] -translate-y-1/2 sm:left-3 sm:top-1/2 ${muted}`}
              />
              <input
                type="search"
                inputMode="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={100}
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                      .replace(/[\u0000-\u001F\u007F]/g, "")
                      .slice(0, 100)
                  )
                }
                placeholder={t.search}
                aria-label={t.search}
                className={`${inputClass} h-11 rounded-xl border-transparent bg-transparent pl-10 pr-10 shadow-none focus:border-blue-500/40 focus:ring-0 sm:border ${dark ? "sm:bg-[#0F172A]" : "sm:bg-white"}`}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                  className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 transition hover:bg-blue-500/10 ${muted}`}
                >
                  <X size={15} />
                </button>
              )}
            </label>

            <select
              value={selectedTableFilter}
              onChange={(event) => setSelectedTableFilter(event.target.value)}
              className={selectClass}
              aria-label={t.table}
            >
              <option value="all">{t.allTables}</option>
              {tableOptions.map((table) => (
                <option key={table} value={table}>
                  {table}
                </option>
              ))}
            </select>

            <select
              value={selectedActionFilter}
              onChange={(event) => setSelectedActionFilter(event.target.value)}
              className={selectClass}
              aria-label={t.action}
            >
              <option value="all">{t.allActions}</option>
              {actionOptions.map((action) => (
                <option key={action} value={action}>
                  {action}
                </option>
              ))}
            </select>

            {role === "owner" ? (
              <select
                value={selectedBranchId}
                onChange={(event) => setSelectedBranchId(event.target.value)}
                className={selectClass}
                aria-label={t.branch}
              >
                <option value="all">{t.allBranches}</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.branch_name || branch.branch_code || branch.id}
                  </option>
                ))}
              </select>
            ) : (
              <div className={`${selectClass} flex items-center gap-2`}>
                <Building2 size={16} className="shrink-0 text-blue-500" />
                <span className="truncate">{branchName(branchId)}</span>
              </div>
            )}

            <select
              value={datePreset}
              onChange={(event) => setDatePreset(event.target.value)}
              className={selectClass}
              aria-label="Date range"
            >
              <option value="all">{t.allDates}</option>
              <option value="today">{t.todayDate}</option>
              <option value="7">{t.sevenDays}</option>
              <option value="30">{t.thirtyDays}</option>
            </select>

            <label className="block">
              <span className={`mb-1.5 block text-xs ${muted}`}>{t.from}</span>
              <CalendarDatePicker
                value={dateFrom}
                calendarType={calendarType}
                inputClass={inputClass}
                dark={dark}
                placeholder={t.datePlaceholder}
                ariaLabel={t.from}
                maxValue={dateTo || undefined}
                onChange={setDateFrom}
              />
            </label>

            <label className="block">
              <span className={`mb-1.5 block text-xs ${muted}`}>{t.to}</span>
              <CalendarDatePicker
                value={dateTo}
                calendarType={calendarType}
                inputClass={inputClass}
                dark={dark}
                placeholder={t.datePlaceholder}
                ariaLabel={t.to}
                minValue={dateFrom || undefined}
                onChange={setDateTo}
              />
            </label>
          </div>

          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-xs ${
              dark ? "border-slate-800" : "border-slate-100"
            } ${muted}`}
          >
            <span>
              {t.result}:{" "}
              <strong className={dark ? "text-white" : "text-slate-900"}>
                {filteredLogs.length}
              </strong>{" "}
              / {logsList.length}
            </span>
            <span>{t.summaryNote}</span>
          </div>
        </section>

        {/* Audit table */}
        <section className={`${cardClass} relative z-0`}>
          <div className="mb-2.5 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <History size={20} className="text-blue-500" />
              <div>
                <h2 className="font-bold">{t.title}</h2>
                <p className={`mt-0.5 text-xs ${muted}`}>
                  Latest records first
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                dark
                  ? "bg-blue-500/10 text-blue-300"
                  : "bg-blue-50 text-blue-700"
              }`}
            >
              {filteredLogs.length} results
            </span>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-2 sm:hidden">
            {filteredLogs.length ? (
              visibleLogs.map((item) => (
                <article
                  key={`mobile-${item.id}`}
                  className={`min-w-0 rounded-2xl border p-3 shadow-sm ${
                    dark
                      ? "border-slate-800 bg-slate-900/60"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <span
                      className={`inline-flex max-w-[70%] items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${actionBadge(item.action)}`}
                    >
                      {actionKind(item.action) === "delete" ? (
                        <Trash2 size={12} />
                      ) : actionKind(item.action) === "create" ? (
                        <Check size={12} />
                      ) : (
                        <Activity size={12} />
                      )}
                      <span className="truncate">{item.action || "ACTION"}</span>
                    </span>
                    <span className={`shrink-0 text-[10px] ${muted}`}>
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  <div className="mt-2.5 min-w-0">
                    <p className="break-words text-sm font-bold">
                      {item.table_name || "—"}
                    </p>
                    <p className={`mt-1 break-all font-mono text-[10px] ${muted}`}>
                      {item.record_id || "No record ID"}
                    </p>
                  </div>

                  <div className="mt-2.5 flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        dark ? "bg-slate-800 text-slate-300" : "bg-white text-slate-600"
                      }`}
                    >
                      <UserRound size={14} />
                    </span>
                    <span className="min-w-0 flex-1 break-words text-xs font-semibold">
                      {actorLabel(item.user_id)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedLog(item)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] font-bold ${
                        dark
                          ? "border-blue-500/25 bg-blue-500/10 text-blue-300"
                          : "border-blue-200 bg-blue-50 text-blue-700"
                      }`}
                    >
                      <Eye size={13} />
                      {t.details}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className={`rounded-xl border p-6 text-center text-sm ${
                dark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
              }`}>
                <FileText size={24} className="mx-auto mb-2 opacity-70" />
                <p className="font-semibold">{t.noLogs}</p>
                <p className="mt-1 text-xs">{t.noResults}</p>
              </div>
            )}
          </div>

          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr
                  className={`border-b text-[11px] uppercase tracking-wider ${
                    dark
                      ? "border-slate-800 text-slate-400"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  <th className="px-4 py-3">{t.action}</th>
                  <th className="px-4 py-3">{t.table}</th>
                  <th className="px-4 py-3">{t.user}</th>
                  <th className="px-4 py-3">{t.date}</th>
                  <th className="px-4 py-3 text-right">{t.details}</th>
                </tr>
              </thead>

              <tbody
                className={`divide-y text-sm ${
                  dark ? "divide-slate-800/70" : "divide-slate-100"
                }`}
              >
                {filteredLogs.length ? (
                  visibleLogs.map((item) => {
                    const kind = actionKind(item.action);

                    return (
                      <tr
                        key={item.id}
                        className={`transition ${
                          dark
                            ? "hover:bg-blue-500/[0.045]"
                            : "hover:bg-blue-50/70"
                        }`}
                      >
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${actionBadge(item.action)}`}
                          >
                            {kind === "create" ? (
                              <ArrowUpRight size={12} />
                            ) : kind === "delete" ? (
                              <ArrowDownRight size={12} />
                            ) : kind === "update" ? (
                              <GitCompareArrows size={12} />
                            ) : (
                              <Activity size={12} />
                            )}
                            {item.action || "ACTION"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="font-semibold">
                            {item.table_name || "—"}
                          </div>
                          <div
                            className={`mt-1 max-w-[180px] truncate font-mono text-[10px] ${muted}`}
                            title={item.record_id || ""}
                          >
                            {item.record_id || "No record ID"}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                dark
                                  ? "bg-slate-800 text-slate-300"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              <UserRound size={15} />
                            </span>

                            <div className="min-w-0">
                              <div
                                className="max-w-[180px] truncate text-xs font-semibold"
                                title={actorLabel(item.user_id)}
                              >
                                {actorLabel(item.user_id)}
                              </div>

                              {item.user_id && (
                                <div className={`mt-1 font-mono text-[10px] ${muted}`}>
                                  {item.user_id.slice(0, 8)}…
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className={`whitespace-nowrap px-4 py-4 text-xs ${muted}`}>
                          <div className="flex items-center gap-2">
                            <Clock3 size={14} className="shrink-0" />
                            {formatDate(item.created_at)}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-right">
                          <button
                            onClick={() => setSelectedLog(item)}
                            title={t.details}
                            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                              dark
                                ? "border-blue-500/25 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20"
                                : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                            }`}
                          >
                            <Eye size={14} />
                            {t.details}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className={`px-4 py-16 text-center ${muted}`}>
                      <div
                        className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl ${
                          dark ? "bg-slate-800" : "bg-slate-100"
                        }`}
                      >
                        <FileText size={26} className="opacity-70" />
                      </div>
                      <p className="font-semibold">{t.noLogs}</p>
                      <p className="mt-1 text-xs">{t.noResults}</p>

                      {(searchTerm ||
                        selectedTableFilter !== "all" ||
                        selectedActionFilter !== "all" ||
                        datePreset !== "all" ||
                        dateFrom ||
                        dateTo) && (
                        <button
                          onClick={resetFilters}
                          className="mt-3 font-bold text-blue-500 hover:text-blue-400"
                        >
                          {t.reset}
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredLogs.length > 10 && (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllLogs((current) => !current)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  dark
                    ? "border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20"
                    : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                {showAllLogs ? t.showLess : `${t.seeMore} (${filteredLogs.length - 10})`}
                <ChevronDown
                  size={14}
                  className={`transition-transform ${showAllLogs ? "rotate-180" : ""}`}
                />
              </button>
            </div>
          )}

          <div
            className={`mt-4 flex items-start gap-2 border-t pt-3 text-[11px] ${
              dark
                ? "border-slate-800 text-slate-500"
                : "border-slate-100 text-slate-500"
            }`}
          >
            <Info size={14} className="mt-0.5 shrink-0" />
            <p>
              {t.identityNote} {t.summaryNote}
            </p>
          </div>
        </section>
      </div>

      {/* Details modal */}
      {selectedLog &&
        createPortal(
          <div
            className="fixed inset-0 z-[10001] flex items-center justify-center bg-slate-950/75 p-1.5 backdrop-blur-md sm:p-5"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedLog(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="audit-modal-title"
              className={`flex max-h-[96dvh] w-full min-w-0 max-w-5xl flex-col overflow-hidden rounded-2xl border shadow-2xl sm:max-h-[94vh] sm:rounded-3xl ${
                dark
                  ? "border-blue-500/30 bg-[#0F172A] text-slate-100 shadow-blue-950/40"
                  : "border-slate-200 bg-white text-slate-900"
              }`}
            >
              <header
                className={`relative overflow-hidden border-b p-3.5 sm:p-6 ${
                  dark
                    ? "border-slate-800 bg-gradient-to-r from-blue-950/60 to-[#0F172A]"
                    : "border-slate-100 bg-gradient-to-r from-blue-50 to-white"
                }`}
              >
                <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                        dark
                          ? "border-blue-400/20 bg-blue-500/10 text-blue-300"
                          : "border-blue-200 bg-blue-100 text-blue-700"
                      }`}
                    >
                      <FileJson size={24} />
                    </div>

                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${actionBadge(selectedLog.action)}`}
                        >
                          {selectedLog.action || "ACTION"}
                        </span>
                        <span className={`text-xs ${muted}`}>
                          {selectedLog.table_name || "Audit record"}
                        </span>
                      </div>

                      <h2
                        id="audit-modal-title"
                        className="break-words text-xl font-black sm:text-2xl"
                      >
                        {t.details}
                      </h2>
                      <p className={`mt-1 text-xs ${muted}`}>
                        {formatDate(selectedLog.created_at)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedLog(null)}
                    aria-label={t.close}
                    className={`shrink-0 rounded-xl border p-2.5 transition ${
                      dark
                        ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <X size={19} />
                  </button>
                </div>
              </header>

              <div className="min-h-0 space-y-5 overflow-y-auto overscroll-contain p-3 sm:space-y-6 sm:p-6">
                {/* Overview */}
                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <Layers size={17} className="text-blue-500" />
                    <h3 className="text-sm font-bold">{t.overview}</h3>
                  </div>

                  <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {[
                      {
                        label: t.user,
                        value: actorLabel(selectedLog.user_id),
                        icon: UserRound,
                        mono: false,
                      },
                      {
                        label: t.table,
                        value: selectedLog.table_name || "—",
                        icon: Database,
                        mono: false,
                      },
                      {
                        label: t.record,
                        value: selectedLog.record_id || "—",
                        icon: FileText,
                        mono: true,
                      },
                      {
                        label: t.timestamp,
                        value: formatDate(selectedLog.created_at),
                        icon: CalendarDays,
                        mono: false,
                      },
                      {
                        label: t.branch,
                        value: branchName(selectedLog.school_branch_id),
                        icon: Building2,
                        mono: false,
                      },
                      {
                        label: t.ip,
                        value: selectedLog.ip_address || "—",
                        icon: Monitor,
                        mono: true,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.label}
                          className={`min-w-0 rounded-2xl border p-3.5 ${
                            dark
                              ? "border-slate-800 bg-slate-900/70"
                              : "border-slate-200 bg-slate-50"
                          }`}
                        >
                          <div className={`mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide ${muted}`}>
                            <Icon size={14} className="text-blue-500" />
                            {item.label}
                          </div>
                          <p
                            className={`break-words text-sm font-semibold ${
                              item.mono ? "font-mono text-xs" : ""
                            }`}
                          >
                            {item.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Before / After */}
                <section>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GitCompareArrows size={18} className="text-blue-500" />
                      <h3 className="text-sm font-bold">{t.beforeAfter}</h3>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        dark
                          ? "bg-blue-500/10 text-blue-300"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {selectedChanges.length} {t.changedFields}
                    </span>
                  </div>

                  {selectedChanges.length ? (
                    <div
                      className={`overflow-hidden rounded-2xl border ${
                        dark ? "border-slate-800" : "border-slate-200"
                      }`}
                    >
                      <div
                        className={`grid grid-cols-1 gap-2 px-3 py-3 sm:grid-cols-[minmax(90px,0.7fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3 sm:px-4 text-[10px] font-bold uppercase tracking-wider ${
                          dark
                            ? "bg-slate-900 text-slate-400"
                            : "bg-slate-50 text-slate-500"
                        }`}
                      >
                        <span>{t.field}</span>
                        <span>{t.old}</span>
                        <span>{t.next}</span>
                      </div>

                      <div className={`divide-y ${dark ? "divide-slate-800" : "divide-slate-100"}`}>
                        {selectedChanges.map((change) => (
                          <div
                            key={change.key}
                            className={`grid grid-cols-1 gap-2 px-3 py-3 sm:grid-cols-[minmax(90px,0.7fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-3 sm:px-4 ${
                              dark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="min-w-0">
                              <span
                                className={`break-words text-xs font-bold ${
                                  dark ? "text-slate-200" : "text-slate-800"
                                }`}
                              >
                                {change.key}
                              </span>
                            </div>

                            <div
                              className={`min-w-0 rounded-lg border p-2 text-xs ${
                                dark
                                  ? "border-rose-500/15 bg-rose-500/[0.06] text-rose-200"
                                  : "border-rose-100 bg-rose-50 text-rose-800"
                              }`}
                            >
                              <span className="mb-1 block text-[9px] font-bold uppercase opacity-70">
                                {change.hasBefore ? t.before : "Not present"}
                              </span>
                              <pre className="whitespace-pre-wrap break-words font-sans">
                                {change.hasBefore ? displayValue(change.before) : "—"}
                              </pre>
                            </div>

                            <div
                              className={`min-w-0 rounded-lg border p-2 text-xs ${
                                dark
                                  ? "border-emerald-500/15 bg-emerald-500/[0.06] text-emerald-200"
                                  : "border-emerald-100 bg-emerald-50 text-emerald-800"
                              }`}
                            >
                              <span className="mb-1 block text-[9px] font-bold uppercase opacity-70">
                                {change.hasAfter ? t.after : "Not present"}
                              </span>
                              <pre className="whitespace-pre-wrap break-words font-sans">
                                {change.hasAfter ? displayValue(change.after) : "—"}
                              </pre>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`rounded-2xl border p-4 text-sm ${
                        dark
                          ? "border-slate-800 bg-slate-900/50 text-slate-400"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                      }`}
                    >
                      <Info size={17} className="mr-2 inline text-blue-500" />
                      {t.noChanges}
                    </div>
                  )}
                </section>

                {/* Raw data */}
                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <FileJson size={17} className="text-blue-500" />
                    <h3 className="text-sm font-bold">{t.rawData}</h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {[
                      {
                        title: t.old,
                        value: selectedLog.old_data,
                        color: "rose",
                      },
                      {
                        title: t.next,
                        value: selectedLog.new_data,
                        color: "emerald",
                      },
                    ].map((item) => (
                      <details
                        key={item.title}
                        className={`overflow-hidden rounded-2xl border ${
                          dark
                            ? "border-slate-800 bg-slate-900/60"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 p-4 text-sm font-bold">
                          <span className="flex items-center gap-2">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                item.color === "rose"
                                  ? "bg-rose-500"
                                  : "bg-emerald-500"
                              }`}
                            />
                            {item.title}
                          </span>
                          <ChevronDown size={16} className={muted} />
                        </summary>

                        <div
                          className={`border-t p-3 ${
                            dark ? "border-slate-800" : "border-slate-200"
                          }`}
                        >
                          {item.value ? (
                            <pre
                              className={`max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl p-3 text-[11px] ${
                                dark
                                  ? "bg-[#080D18] text-slate-300"
                                  : "bg-white text-slate-700"
                              }`}
                            >
                              {prettyJson(item.value)}
                            </pre>
                          ) : (
                            <p className={`text-xs ${muted}`}>{t.noData}</p>
                          )}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>

                {selectedLog.metadata &&
                  Object.keys(selectedLog.metadata).length > 0 && (
                    <section>
                      <div className="mb-3 flex items-center gap-2">
                        <Info size={17} className="text-blue-500" />
                        <h3 className="text-sm font-bold">{t.metadata}</h3>
                      </div>

                      <pre
                        className={`max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-2xl border p-4 text-xs ${
                          dark
                            ? "border-blue-500/20 bg-[#080D18] text-blue-200"
                            : "border-blue-100 bg-blue-50/60 text-blue-900"
                        }`}
                      >
                        {prettyJson(selectedLog.metadata)}
                      </pre>
                    </section>
                  )}

                {/* Technical context */}
                <section>
                  <div className="mb-3 flex items-center gap-2">
                    <Monitor size={17} className="text-blue-500" />
                    <h3 className="text-sm font-bold">{t.technical}</h3>
                  </div>

                  <div
                    className={`space-y-3 rounded-2xl border p-4 ${
                      dark
                        ? "border-slate-800 bg-slate-900/50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    {[
                      {
                        label: t.browser,
                        value: selectedLog.user_agent || "—",
                      },
                      {
                        label: "Audit Log ID",
                        value: selectedLog.id,
                      },
                      {
                        label: "School ID",
                        value: selectedLog.school_id || "—",
                      },
                    ].map((item) => (
                      <div key={item.label}>
                        <p className={`mb-1 text-[10px] font-bold uppercase tracking-wide ${muted}`}>
                          {item.label}
                        </p>
                        <p className="break-all font-mono text-xs">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {!selectedLog.old_data &&
                  !selectedLog.new_data &&
                  !selectedLog.metadata && (
                    <div
                      className={`rounded-xl border p-3 text-xs ${
                        dark
                          ? "border-slate-800 text-slate-400"
                          : "border-slate-200 text-slate-500"
                      }`}
                    >
                      {t.missingDetails}
                    </div>
                  )}
              </div>

              <footer
                className={`flex flex-col items-stretch justify-between gap-3 border-t p-3 sm:flex-row sm:items-center sm:p-4 sm:px-6 ${
                  dark
                    ? "border-slate-800 bg-[#0B1120]"
                    : "border-slate-100 bg-slate-50"
                }`}
              >
                <p className={`text-[11px] ${muted}`}>
                  <ShieldCheck size={13} className="mr-1 inline text-blue-500" />
                  {t.security}
                </p>

                <button
                  onClick={() => setSelectedLog(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 sm:w-auto"
                >
                  <Check size={16} />
                  {t.close}
                </button>
              </footer>
            </section>
          </div>,
          document.body
        )}
    </div>
    </div>
  );
}
