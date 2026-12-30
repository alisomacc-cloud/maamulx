import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Receipt,
  Clock,
  CreditCard,
  Banknote,
  Building2,
  Smartphone,
  WalletCards,
  Download,
  RefreshCw,
  ShieldAlert,
  WifiOff,
  Printer,
  FileText,
  X,
  Percent,
} from "lucide-react";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { NetworkSensor } from "../components/common/NetworkSensor";

type Language = "so" | "en" | "am";

interface Payment {
  id: string;
  amount_paid: number;
  payment_method: string;
  status: "paid" | "pending" | string;
  payment_date_actual: string | null;
  payment_date?: string | null;
  school_branch_id: string | null;
  transaction_reference: string | null;
  students?: {
    id: string;
    first_name: string;
    last_name: string;
    school_branch_id: string | null;
    school_id?: string | null;
  } | null;
  school_fees?: {
    id: string;
    fee_name: string;
    fee_category: string | null;
  } | null;
}

interface ExpenseRecord {
  id: string;
  school_id: string;
  school_branch_id: string | null;
  expense_title: string;
  amount: number;
  expense_date: string;
  payment_method?: string | null;
  status: "paid" | "pending" | "cancelled" | string;
  category_id?: string | null;
  category_name?: string | null;
  transaction_reference?: string | null;
}

interface Branch {
  id: string;
  name: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

const translations = {
  so: {
    title: "Financial Analytics & Reports",
    subtitle: "Falanqee dakhliga, biilasha dhiman, iyo hababka lacag bixinta dugsiga",
    totalCollected: "Wadarta La Xaray",
    pending: "Biilasha Dhiman (Pending)",
    transactions: "Tirada Biilasha",
    average: "Celceliska Payment",
    collectionRate: "Heerka Xaraynta Dakhliga",
    targetProgress: "Dakhliga la helay marka loo eego inta dhiman",
    collectionTrend: "Koriinka Dakhliga (Collection Trend)",
    paymentMethods: "Hababka Lacag Bixinta",
    feePerformance: "Kategoriyada Fee-yada",
    dailyCollection: "Xaraynta Maalinlaha Ah",
    branchPerformance: "Xaraynta Laamaha (Branch Performance)",
    allBranches: "Dhammaan Laamaha",
    today: "Maanta",
    sevenDays: "7 Maalmood",
    thirtyDays: "30 Maalmood",
    ninetyDays: "90 Maalmood",
    allTime: "Dhammaan",
    refresh: "Refresh",
    export: "Export CSV",
    previewCsv: "Preview CSV",
    print: "Daabac Report (PDF)",
    paid: "La Bixiyay",
    pendingStatus: "Sugaya",
    noData: "Wax xog financial ah lama helin.",
    accessDenied: "Ogolaansho Lama Haysto",
    accessDesc: "Financial Reports waxaa geli kara School Owner, Manager ama Cashier.",
    currentRole: "Doorkaaga Hada",
    collected: "La Xareeyey",
    count: "Tirada",
    method: "Habka",
    amount: "Lacagta",
    percentage: "Aboodeyda (%)",
    fee: "Nooca Fee-ga",
    branch: "Laanta",
    date: "Taariikhda",
    previewTitle: "Warbixinta Maaliyadda - Preview",
    close: "Xidh",
    studentName: "Ardayga",
    statusCol: "Xaaladda",
    reference: "Tixraaca",
    paidExpenses: "Kharashaadka La Bixiyey",
    pendingExpenses: "Kharashaadka Sugaya",
    netIncome: "Faa'iidada Safiga ah (Net Income)",
    netMargin: "Heerka Faa'iidada (Net Margin)",
    mainBranch: "Laanta Weyn / Caadiga ah",
    revenueMinusExpenses: "Dakhliga − Kharashaadka La Bixiyey",
    netMarginDesc: "Faa'iidada safiga ah ÷ dakhliga la xareeyey",
    expenseRecordsText: "diiwaan kharash oo la bixiyey",
    pendingExpenseText: "diiwaan kharash oo sugaya · aan laga jarin",
  },
  en: {
    title: "Financial Analytics & Reports",
    subtitle: "Analyze revenue, pending receivables, collection trends, and payment channels",
    totalCollected: "Total Revenue Collected",
    pending: "Pending Receivables",
    transactions: "Total Transactions",
    average: "Average Transaction",
    collectionRate: "Collection Rate",
    targetProgress: "Percentage of total expected revenue collected",
    collectionTrend: "Revenue Collection Trend",
    paymentMethods: "Payment Channels",
    feePerformance: "Fee Structure Analytics",
    dailyCollection: "Daily Collection Breakdown",
    branchPerformance: "Branch Performance",
    allBranches: "All Branches",
    today: "Today",
    sevenDays: "7 Days",
    thirtyDays: "30 Days",
    ninetyDays: "90 Days",
    allTime: "All Time",
    refresh: "Refresh",
    export: "Export CSV",
    previewCsv: "Preview CSV",
    print: "Print Report (PDF)",
    paid: "Paid",
    pendingStatus: "Pending",
    noData: "No financial data available.",
    accessDenied: "Access Denied",
    accessDesc: "Financial Reports can only be accessed by School Owner, Manager, or Cashier.",
    currentRole: "Current Role",
    collected: "Collected",
    count: "Count",
    method: "Method",
    amount: "Amount",
    percentage: "Percentage (%)",
    fee: "Fee Type",
    branch: "Branch",
    date: "Date",
    previewTitle: "Financial Report Preview",
    close: "Close",
    studentName: "Student Name",
    statusCol: "Status",
    reference: "Reference",
    paidExpenses: "Paid Expenses",
    pendingExpenses: "Pending Expenses",
    netIncome: "Net Income",
    netMargin: "Net Margin",
    mainBranch: "Main Branch / Default",
    revenueMinusExpenses: "Revenue − Paid Expenses",
    netMarginDesc: "Net income ÷ collected revenue",
    expenseRecordsText: "paid expense records",
    pendingExpenseText: "pending expense records · not deducted",
  },
  am: {
    title: "የፋይናንስ ትንተና እና ሪፖርቶች",
    subtitle: "ገቢዎችን፣ ያልተሰበሰቡ ክፍያዎችን እና የክፍያ መንገዶችን ይተንትኑ",
    totalCollected: "አጠቃላይ የተሰበሰበ ገቢ",
    pending: "ያልተሰበሰበ ክፍያ",
    transactions: "የግብይቶች ብዛት",
    average: "አማካይ ክፍያ",
    collectionRate: "የስብሰባ መጠን (%)",
    targetProgress: "ከተጠበቀው አጠቃላይ ገቢ የተሰበሰበው በመቶኛ",
    collectionTrend: "የገቢ እድገት መስመር",
    paymentMethods: "የክፍያ መንገዶች",
    feePerformance: "የክፍያ ዓይነቶች አፈጻጸም",
    dailyCollection: "ዕለታዊ ገቢ",
    branchPerformance: "የቅርንጫፎች አፈጻጸም",
    allBranches: "ሁሉም ቅርንጫፎች",
    today: "ዛሬ",
    sevenDays: "7 ቀናት",
    thirtyDays: "30 ቀናት",
    ninetyDays: "90 ቀናት",
    allTime: "ሁሉም",
    refresh: "አድስ",
    export: "CSV አውጣ",
    print: "ሪፖርት አትም",
    paid: "ተከፍሏል",
    pendingStatus: "በመጠባበቅ ላይ",
    noData: "የፋይናንስ መረጃ አልተገኘም።",
    accessDenied: "ፈቃድ ተከልክሏል",
    accessDesc: "ይህን ገጽ School owner፣ manager ወይም cashier ብቻ ማየት ይችላሉ።",
    currentRole: "የአሁኑ ሚና",
    collected: "የተሰበሰበ",
    count: "ብዛት",
    method: "መንገድ",
    amount: "መጠን",
    percentage: "መቶኛ (%)",
    fee: "የክፍያ ዓይነት",
    branch: "ቅርንጫፍ",
    date: "ቀን",
    previewTitle: "የሪፖርት ቅድመ እይታ",
    close: "ዝጋ",
    studentName: "የተማሪ ስም",
    statusCol: "ሁኔታ",
    reference: "ማጣቀሻ",
    paidExpenses: "የተከፈሉ ወጪዎች",
    pendingExpenses: "በመጠባበቅ ላይ ያሉ ወጪዎች",
    netIncome: "የተጣራ ገቢ",
    netMargin: "የተጣራ የትርፍ ህዳግ",
    mainBranch: "ዋና ቅርንጫፍ / ነባሪ",
    revenueMinusExpenses: "ገቢ − የተከፈሉ ወጪዎች",
    netMarginDesc: "የተጣራ ገቢ ÷ የተሰበሰበ ገቢ",
    expenseRecordsText: "የተከፈሉ ወጪዎች መዝገቦች",
    pendingExpenseText: "በመጠባበቅ ላይ ያሉ ወጪዎች · ሳይቀነስ",
  },
};

type Range = "today" | "7" | "30" | "90" | "all";
const FINANCIAL_CACHE_KEY = "maamulx_financial_reports_cache_v1";
const FINANCIAL_EXPENSE_CACHE_KEY = "maamulx_school_expenses_cache_v1";
const normalizeRole = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

const normalizePaymentStatus = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

const isPaidPayment = (payment: Payment) =>
  ["paid", "complete", "completed", "success", "successful"].includes(
    normalizePaymentStatus(payment.status)
  );

const isPendingPayment = (payment: Payment) => {
  const status = normalizePaymentStatus(payment.status);
  if (!status || isPaidPayment(payment) || status === "not pending") return false;

  return [
    "pending",
    "unpaid",
    "not paid",
    "due",
    "overdue",
    "awaiting",
    "processing",
    "initiated",
    "in progress",
    "partial",
    "receivable",
  ].some((keyword) => status.includes(keyword));
};

const paymentDateValue = (payment: Payment) =>
  payment.payment_date_actual || payment.payment_date || null;

function hasCashierCapability(value: unknown): boolean {
  let caps: unknown = value;
  if (typeof caps === "string") {
    const rawCaps = String(caps);
    try {
      caps = JSON.parse(rawCaps);
    } catch {
      caps = rawCaps.split(/[,;|]/).map((v: string) => v.trim());
    }
  }
  const accepted = [
    "cashier",
    "fees",
    "payments",
    "financial",
    "fees payments",
    "fees & payments",
  ];
  if (Array.isArray(caps))
    return caps.some((v: unknown) => accepted.includes(normalizeRole(String(v))));
  if (caps && typeof caps === "object") {
    return Object.entries(caps as Record<string, unknown>).some(
      ([key, enabled]) =>
        enabled === true && accepted.includes(normalizeRole(key))
    );
  }
  return false;
}

function useCountUp(end: number, duration: number = 1000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(progress * end);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return count;
}

export function FinancialReports() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();
  const t = translations[(language as Language) || "so"] || translations.so;

  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [currentRole, setCurrentRole] = useState("");
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [schoolBranchId, setSchoolBranchId] = useState<string | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [range, setRange] = useState<Range>("30");
  const [branchFilter, setBranchFilter] = useState("all");
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [usingOfflineCache, setUsingOfflineCache] = useState(false);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [, setToasts] = useState<Toast[]>([]);

  const addToast = (
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4000);
  };

  const formatMoney = (value: number) =>
    `${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ETB`;

  const getStartDate = useCallback((selectedRange: Range) => {
    if (selectedRange === "all") return null;
    const date = new Date();
    if (selectedRange === "today") date.setHours(0, 0, 0, 0);
    if (selectedRange === "7") {
      date.setDate(date.getDate() - 6);
      date.setHours(0, 0, 0, 0);
    }
    if (selectedRange === "30") {
      date.setDate(date.getDate() - 29);
      date.setHours(0, 0, 0, 0);
    }
    if (selectedRange === "90") {
      date.setDate(date.getDate() - 89);
      date.setHours(0, 0, 0, 0);
    }
    return date;
  }, []);

  const readFinancialCache = (activeSchoolId: string) => {
    try {
      const raw = localStorage.getItem(FINANCIAL_CACHE_KEY);
      return raw ? JSON.parse(raw)?.[activeSchoolId] || null : null;
    } catch {
      return null;
    }
  };
  const saveFinancialCache = (
    activeSchoolId: string,
    values: {
      payments?: Payment[];
      expenses?: ExpenseRecord[];
      branches?: Branch[];
    }
  ) => {
    try {
      const raw = localStorage.getItem(FINANCIAL_CACHE_KEY);
      const all = raw ? JSON.parse(raw) : {};
      all[activeSchoolId] = {
        ...(all[activeSchoolId] || {}),
        ...values,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(FINANCIAL_CACHE_KEY, JSON.stringify(all));
    } catch (error) {
      console.warn("Financial cache save failed", error);
    }
  };

  const readExpensePageCache = (activeSchoolId: string): ExpenseRecord[] => {
    try {
      const raw = localStorage.getItem(FINANCIAL_EXPENSE_CACHE_KEY);
      const rows = raw ? JSON.parse(raw) : [];
      return Array.isArray(rows)
        ? rows.filter((row: ExpenseRecord) => row.school_id === activeSchoolId)
        : [];
    } catch {
      return [];
    }
  };

  const fetchBranches = async (activeSchoolId: string) => {
    if (!navigator.onLine) {
      setBranches(readFinancialCache(activeSchoolId)?.branches || []);
      return;
    }
    const { data, error } = await supabase
      .from("school_branches")
      .select("*")
      .eq("school_id", activeSchoolId);

    if (error) {
      setBranches(readFinancialCache(activeSchoolId)?.branches || []);
      return;
    }
    const mappedBranches = (data || [])
      .map((b: any) => ({
        id: b.id,
        name: b.branch_name || b.name || b.school_branch_name || "Branch",
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    setBranches(mappedBranches);
    saveFinancialCache(activeSchoolId, { branches: mappedBranches });
  };

  const fetchPayments = async (
    activeSchoolId: string,
    activeBranchId: string | null
  ) => {
    setLoading(true);
    const cached = readFinancialCache(activeSchoolId);
    const branchMatches = (p: Payment, branchId: string | null) =>
      !branchId ||
      p.school_branch_id === branchId ||
      p.students?.school_branch_id === branchId;
    if (!navigator.onLine) {
      setPayments(
        ((cached?.payments || []) as Payment[]).filter(
          (p) =>
            p.students?.school_id === activeSchoolId &&
            branchMatches(p, activeBranchId)
        )
      );
      setUsingOfflineCache(true);
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("student_payments")
        .select(`
          id,
          amount_paid,
          payment_method,
          status,
          payment_date_actual,
          payment_date,
          school_branch_id,
          transaction_reference,
          student_id,
          students!inner (
            id,
            first_name,
            last_name,
            school_branch_id,
            school_id
          ),
          school_fees (
            id,
            fee_name,
            fee_category
          )
        `)
        .eq("students.school_id", activeSchoolId)
        .order("payment_date_actual", { ascending: false, nullsFirst: false });
      if (error) throw error;

      const schoolPayments = (data || []) as unknown as Payment[];
      const result = schoolPayments.filter((p) =>
        branchMatches(p, activeBranchId)
      );
      setPayments(result);
      setUsingOfflineCache(false);
      saveFinancialCache(activeSchoolId, { payments: schoolPayments });
    } catch (error) {
      console.error("Financial payments error:", error);
      const fallback = ((cached?.payments || []) as Payment[]).filter(
        (p) =>
          p.students?.school_id === activeSchoolId &&
          branchMatches(p, activeBranchId)
      );
      setPayments(fallback);
      setUsingOfflineCache(fallback.length > 0);
      addToast(
        fallback.length
          ? "Offline cache ayaa la isticmaalayaa."
          : "Xogta lacagaha lama helin.",
        fallback.length ? "info" : "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async (
    activeSchoolId: string,
    activeBranchId: string | null
  ) => {
    const cached = readFinancialCache(activeSchoolId);
    const branchMatches = (expense: ExpenseRecord) =>
      !activeBranchId || expense.school_branch_id === activeBranchId;

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const cachedRows = (cached?.expenses ||
        readExpensePageCache(activeSchoolId)) as ExpenseRecord[];
      setExpenses(
        cachedRows.filter(
          (expense) =>
            expense.school_id === activeSchoolId && branchMatches(expense)
        )
      );
      setUsingOfflineCache(true);
      return;
    }

    try {
      const [expenseResult, categoryResult] = await Promise.all([
        supabase
          .from("school_expenses")
          .select(
            "id, school_id, school_branch_id, expense_title, amount, expense_date, payment_method, status, category_id, transaction_reference"
          )
          .eq("school_id", activeSchoolId)
          .order("expense_date", { ascending: false }),
        supabase
          .from("expense_categories")
          .select("id, name")
          .eq("school_id", activeSchoolId),
      ]);

      if (expenseResult.error) throw expenseResult.error;
      if (categoryResult.error) throw categoryResult.error;

      const categoryNames = new Map(
        (categoryResult.data || []).map((category: any) => [
          category.id,
          category.name,
        ])
      );
      const schoolExpenses = ((expenseResult.data || []) as ExpenseRecord[]).map(
        (expense) => ({
          ...expense,
          category_name:
            categoryNames.get(expense.category_id || "") || "Uncategorised",
        })
      );
      const scopedExpenses = schoolExpenses.filter(branchMatches);
      setExpenses(scopedExpenses);
      saveFinancialCache(activeSchoolId, { expenses: schoolExpenses });
      setUsingOfflineCache(false);
    } catch (error) {
      console.error("Financial expenses fetch error:", error);
      const fallback = (
        (cached?.expenses ||
          readExpensePageCache(activeSchoolId)) as ExpenseRecord[]
      ).filter(
        (expense) =>
          expense.school_id === activeSchoolId && branchMatches(expense)
      );
      setExpenses(fallback);
      if (fallback.length) setUsingOfflineCache(true);
      else addToast("Xogta kharashaadka lama helin.", "error");
    }
  };

  const checkAccess = useCallback(async () => {
    setAuthLoading(true);
    try {
      let user: any = null;
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();
      if (!sessionError) user = sessionData?.session?.user ?? null;

      if (!user && typeof navigator !== "undefined" && navigator.onLine) {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();
        if (!authError) user = authData?.user ?? null;
      }

      const profileRecord = profile as Record<string, any> | null;
      const cachedProfile = (() => {
        try {
          const raw =
            localStorage.getItem("maamulx_fees_payments_profile_v1") ||
            localStorage.getItem("maamulx_teacher_assignments_profile_v1");
          return raw ? (JSON.parse(raw) as Record<string, any>) : null;
        } catch {
          return null;
        }
      })();

      if (
        !user &&
        typeof navigator !== "undefined" &&
        !navigator.onLine &&
        cachedProfile?.authUserId
      ) {
        user = { id: cachedProfile.authUserId };
      }
      if (!user) {
        setHasAccess(false);
        setCurrentRole("");
        setSchoolId(null);
        setSchoolBranchId(null);
        return;
      }

      let userRecord: Record<string, any> | null = null;
      if (typeof navigator === "undefined" || navigator.onLine) {
        const { data, error } = await supabase
          .from("users")
          .select(
            "id, school_id, business_school_id, school_branch_id, branch_id, role_id, role, role_name, user_role, manager_capabilities, capabilities, permissions, roles ( id, name )"
          )
          .eq("id", user.id)
          .maybeSingle();
        if (!error && data) userRecord = data as Record<string, any>;
      }

      if (!userRecord && cachedProfile?.authUserId === user.id)
        userRecord = cachedProfile;
      if (
        !userRecord &&
        profileRecord &&
        (!profileRecord.id || profileRecord.id === user.id)
      )
        userRecord = profileRecord;
      if (!userRecord) {
        setHasAccess(false);
        setCurrentRole("");
        return;
      }

      const roleRelation = userRecord.roles ?? userRecord.role;
      const roleData = Array.isArray(roleRelation)
        ? roleRelation[0]
        : roleRelation;
      const profileRoleRelation = profileRecord?.roles ?? profileRecord?.role;
      const profileRoleData = Array.isArray(profileRoleRelation)
        ? profileRoleRelation[0]
        : profileRoleRelation;
      const cachedRoleRelation = cachedProfile?.roles ?? cachedProfile?.role;
      const cachedRoleData = Array.isArray(cachedRoleRelation)
        ? cachedRoleRelation[0]
        : cachedRoleRelation;

      let roleName = normalizeRole(
        roleData?.name ||
          roleData?.role ||
          userRecord.role_name ||
          userRecord.roleName ||
          userRecord.user_role ||
          (typeof userRecord.role === "string" ? userRecord.role : "") ||
          profileRoleData?.name ||
          profileRoleData?.role ||
          profileRecord?.role_name ||
          profileRecord?.roleName ||
          profileRecord?.user_role ||
          (typeof profileRecord?.role === "string"
            ? profileRecord.role
            : "") ||
          cachedRoleData?.name ||
          cachedRoleData?.role ||
          cachedProfile?.role_name ||
          cachedProfile?.roleName ||
          cachedProfile?.user_role ||
          (typeof cachedProfile?.role === "string" ? cachedProfile.role : "")
      );
      if (
        !roleName &&
        userRecord.role_id &&
        typeof navigator !== "undefined" &&
        navigator.onLine
      ) {
        const { data: roleRow } = await supabase
          .from("roles")
          .select("name, role")
          .eq("id", userRecord.role_id)
          .maybeSingle();
        roleName = normalizeRole(roleRow?.name || roleRow?.role);
      }

      const roleAliases: Record<string, string> = {
        owner: "owner",
        "school owner": "owner",
        schoolowner: "owner",
        "school admin": "owner",
        "school administrator": "owner",
        admin: "owner",
        manager: "manager",
        "school manager": "manager",
        "branch manager": "manager",
        cashier: "cashier",
        "school cashier": "cashier",
      };
      const normalizedRole = roleAliases[roleName] || roleName;
      const capabilities =
        userRecord.manager_capabilities ||
        userRecord.capabilities ||
        userRecord.permissions;
      const isOwner = normalizedRole === "owner";
      const isCashier = normalizedRole === "cashier";
      const isManager =
        normalizedRole === "manager" && hasCashierCapability(capabilities);
      const assignedBranchId =
        userRecord.school_branch_id || userRecord.branch_id || null;
      const allowed =
        isOwner || ((isCashier || isManager) && Boolean(assignedBranchId));
      const activeSchoolId =
        userRecord.school_id || userRecord.business_school_id || null;

      setCurrentRole(normalizedRole);
      setSchoolId(activeSchoolId);
      setSchoolBranchId(isOwner ? null : assignedBranchId);
      setHasAccess(allowed);

      const mergedProfile = {
        ...userRecord,
        id: user.id,
        authUserId: user.id,
        school_id: activeSchoolId,
        role_name: normalizedRole,
        manager_capabilities: capabilities,
      };
      try {
        localStorage.setItem(
          "maamulx_fees_payments_profile_v1",
          JSON.stringify(mergedProfile)
        );
        localStorage.setItem(
          "maamulx_teacher_assignments_profile_v1",
          JSON.stringify(mergedProfile)
        );
      } catch {
        /* local storage may be unavailable */
      }

      if (!allowed || !activeSchoolId) return;
      if (isOwner) {
        setBranchFilter((previous) =>
          previous === "__no_assigned_branch__" ? "all" : previous
        );
      } else {
        setBranchFilter(assignedBranchId || "__no_assigned_branch__");
      }

      await fetchBranches(activeSchoolId);
      await Promise.all([
        fetchPayments(activeSchoolId, isOwner ? null : assignedBranchId),
        fetchExpenses(activeSchoolId, isOwner ? null : assignedBranchId),
      ]);
    } catch (error) {
      console.error("Financial Reports access check failed:", error);
      const fallback = (() => {
        try {
          const raw =
            localStorage.getItem("maamulx_fees_payments_profile_v1") ||
            localStorage.getItem("maamulx_teacher_assignments_profile_v1");
          return raw
            ? (JSON.parse(raw) as Record<string, any>)
            : (profile as Record<string, any> | null);
        } catch {
          return profile as Record<string, any> | null;
        }
      })();

      if (fallback) {
        const fallbackRoleRelation = fallback.roles ?? fallback.role;
        const fallbackRoleData = Array.isArray(fallbackRoleRelation)
          ? fallbackRoleRelation[0]
          : fallbackRoleRelation;
        const roleName = normalizeRole(
          fallbackRoleData?.name ||
            fallbackRoleData?.role ||
            fallback.role_name ||
            fallback.roleName ||
            fallback.user_role ||
            (typeof fallback.role === "string" ? fallback.role : "")
        );
        const aliases: Record<string, string> = {
          owner: "owner",
          "school owner": "owner",
          schoolowner: "owner",
          "school admin": "owner",
          "school administrator": "owner",
          admin: "owner",
          manager: "manager",
          "school manager": "manager",
          "branch manager": "manager",
          cashier: "cashier",
          "school cashier": "cashier",
        };
        const resolvedRole = aliases[roleName] || roleName;
        const branchId =
          resolvedRole === "owner"
            ? null
            : fallback.school_branch_id || fallback.branch_id || null;
        const activeSchoolId =
          fallback.school_id || fallback.business_school_id || null;
        const managerAllowed =
          resolvedRole === "manager" &&
          hasCashierCapability(
            fallback.manager_capabilities ||
              fallback.capabilities ||
              fallback.permissions
          );
        const fallbackAllowed =
          resolvedRole === "owner" ||
          ((resolvedRole === "cashier" || managerAllowed) && Boolean(branchId));

        setCurrentRole(resolvedRole);
        setSchoolId(activeSchoolId);
        setSchoolBranchId(branchId);
        setHasAccess(fallbackAllowed);
        if (activeSchoolId && fallbackAllowed) {
          const cached = readFinancialCache(activeSchoolId);
          setBranches(cached?.branches || []);
          const rows = (cached?.payments || []) as Payment[];
          setPayments(
            rows.filter(
              (payment) =>
                payment.students?.school_id === activeSchoolId &&
                (resolvedRole === "owner" ||
                  (Boolean(branchId) &&
                    (payment.school_branch_id === branchId ||
                      payment.students?.school_branch_id === branchId)))
            )
          );
          const expenseRows = (cached?.expenses ||
            readExpensePageCache(activeSchoolId)) as ExpenseRecord[];
          setExpenses(
            expenseRows.filter(
              (expense) =>
                expense.school_id === activeSchoolId &&
                (resolvedRole === "owner" ||
                  (Boolean(branchId) && expense.school_branch_id === branchId))
            )
          );
          setUsingOfflineCache(true);
        }
      } else {
        setHasAccess(false);
        setCurrentRole("");
      }
    } finally {
      setAuthLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (schoolId) {
        fetchBranches(schoolId);
        const owner = ["owner", "school owner"].includes(currentRole);
        const activeBranch = owner
          ? branchFilter === "all"
            ? null
            : branchFilter
          : schoolBranchId;
        fetchPayments(schoolId, activeBranch);
        fetchExpenses(schoolId, activeBranch);
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      if (!schoolId) return;
      const cached = readFinancialCache(schoolId);
      if (!cached) return;
      setBranches(cached.branches || []);
      const owner = ["owner", "school owner"].includes(currentRole);
      setPayments(
        ((cached.payments || []) as Payment[]).filter(
          (p) =>
            p.students?.school_id === schoolId &&
            (owner
              ? branchFilter === "all" ||
                p.school_branch_id === branchFilter ||
                p.students?.school_branch_id === branchFilter
              : Boolean(schoolBranchId) &&
                (p.school_branch_id === schoolBranchId ||
                  p.students?.school_branch_id === schoolBranchId))
        )
      );
      const expenseRows = (cached.expenses ||
        readExpensePageCache(schoolId)) as ExpenseRecord[];
      setExpenses(
        expenseRows.filter(
          (expense) =>
            expense.school_id === schoolId &&
            (owner
              ? branchFilter === "all" ||
                expense.school_branch_id === branchFilter
              : Boolean(schoolBranchId) &&
                expense.school_branch_id === schoolBranchId)
        )
      );
      setUsingOfflineCache(true);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [schoolId, currentRole, branchFilter, schoolBranchId]);

  useEffect(() => {
    if (!schoolId) return;
    const owner = ["owner", "school owner"].includes(currentRole);
    const activeBranch = owner
      ? branchFilter === "all"
        ? null
        : branchFilter
      : schoolBranchId;
    fetchPayments(schoolId, activeBranch);
    fetchExpenses(schoolId, activeBranch);
  }, [range, branchFilter, schoolId, currentRole, schoolBranchId]);

  const filteredPayments = useMemo(() => {
    const startDate = getStartDate(range);
    return payments.filter((payment) => {
      const paid = isPaidPayment(payment);
      const pending = isPendingPayment(payment);
      if (!paid && !pending) return false;

      const dateValue = paymentDateValue(payment);
      if (startDate && dateValue) {
        const paymentDate = new Date(dateValue);
        if (!Number.isNaN(paymentDate.getTime()) && paymentDate < startDate)
          return false;
      } else if (startDate && !dateValue && !pending) {
        return false;
      }
      const owner = ["owner", "school owner"].includes(currentRole);
      const effectiveBranch = owner
        ? branchFilter
        : schoolBranchId || "__no_assigned_branch__";
      if (
        effectiveBranch !== "all" &&
        payment.school_branch_id !== effectiveBranch &&
        payment.students?.school_branch_id !== effectiveBranch
      )
        return false;
      return true;
    });
  }, [payments, range, branchFilter, currentRole, schoolBranchId, getStartDate]);

  const paidPayments = useMemo(
    () => filteredPayments.filter((p) => isPaidPayment(p)),
    [filteredPayments]
  );

  const pendingPayments = useMemo(
    () => filteredPayments.filter((p) => isPendingPayment(p)),
    [filteredPayments]
  );

  const totalCollected = useMemo(
    () => paidPayments.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0),
    [paidPayments]
  );

  const totalPending = useMemo(
    () =>
      pendingPayments.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0),
    [pendingPayments]
  );

  const filteredExpenses = useMemo(() => {
    const startDate = getStartDate(range);
    const startKey = startDate
      ? `${startDate.getFullYear()}-${String(
          startDate.getMonth() + 1
        ).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`
      : null;

    return expenses.filter((expense) => {
      if (branchFilter !== "all" && expense.school_branch_id !== branchFilter)
        return false;
      if (startKey && String(expense.expense_date || "").slice(0, 10) < startKey)
        return false;
      return true;
    });
  }, [expenses, range, branchFilter, getStartDate]);

  const paidExpenses = useMemo(
    () =>
      filteredExpenses.filter(
        (expense) => normalizePaymentStatus(expense.status) === "paid"
      ),
    [filteredExpenses]
  );
  const pendingExpenses = useMemo(
    () =>
      filteredExpenses.filter(
        (expense) => normalizePaymentStatus(expense.status) === "pending"
      ),
    [filteredExpenses]
  );
  const totalExpenses = useMemo(
    () =>
      paidExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
      ),
    [paidExpenses]
  );
  const totalPendingExpenses = useMemo(
    () =>
      pendingExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0),
        0
      ),
    [pendingExpenses]
  );
  const netProfit = totalCollected - totalExpenses;
  const netMargin =
    totalCollected > 0 ? (netProfit / totalCollected) * 100 : 0;

  const totalExpected = totalCollected + totalPending;
  const collectionRate =
    totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;

  const averagePayment =
    paidPayments.length > 0 ? totalCollected / paidPayments.length : 0;

  const animatedTotal = useCountUp(totalCollected, 1200);
  const animatedPending = useCountUp(totalPending, 1200);
  const animatedTransactions = useCountUp(paidPayments.length, 1000);

  const methodStats = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    paidPayments.forEach((payment) => {
      const method = payment.payment_method || "Cash";
      if (!map[method]) map[method] = { amount: 0, count: 0 };
      map[method].amount += Number(payment.amount_paid || 0);
      map[method].count++;
    });
    return Object.entries(map)
      .map(([method, value]) => ({
        method,
        ...value,
        percentage:
          totalCollected > 0 ? (value.amount / totalCollected) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [paidPayments, totalCollected]);

  const feeStats = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    paidPayments.forEach((payment) => {
      const fee = payment.school_fees?.fee_name || "General Payment";
      if (!map[fee]) map[fee] = { amount: 0, count: 0 };
      map[fee].amount += Number(payment.amount_paid || 0);
      map[fee].count++;
    });
    return Object.entries(map)
      .map(([fee, value]) => ({ fee, ...value }))
      .sort((a, b) => b.amount - a.amount);
  }, [paidPayments]);

  const dailyStats = useMemo(() => {
    const map: Record<string, number> = {};
    paidPayments.forEach((payment) => {
      const dateValue = paymentDateValue(payment);
      if (!dateValue) return;
      const parsedDate = new Date(dateValue);
      if (Number.isNaN(parsedDate.getTime())) return;
      const date = parsedDate.toISOString().split("T")[0];
      map[date] = (map[date] || 0) + Number(payment.amount_paid || 0);
    });
    return Object.entries(map)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [paidPayments]);

  const maxDailyAmount = Math.max(...dailyStats.map((item) => item.amount), 1);

  const branchStats = useMemo(() => {
    const map: Record<string, { amount: number; count: number }> = {};
    paidPayments.forEach((payment) => {
      const branchId =
        payment.school_branch_id || payment.students?.school_branch_id || "unknown";
      if (!map[branchId]) map[branchId] = { amount: 0, count: 0 };
      map[branchId].amount += Number(payment.amount_paid || 0);
      map[branchId].count++;
    });
    return Object.entries(map)
      .map(([branchId, value]) => {
        const branch = branches.find((item) => item.id === branchId);
        return { branchId, branch: branch?.name || t.mainBranch, ...value };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [paidPayments, branches, t.mainBranch]);

  const getRangeLabel = () =>
    ({
      today: t.today,
      "7": t.sevenDays,
      "30": t.thirtyDays,
      "90": t.ninetyDays,
      all: t.allTime,
    }[range] || t.allTime);

  const csvCell = (value: unknown) => {
    let text = String(value ?? "");
    if (/^[=+@]/.test(text) || /^\s*-[0-9]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };

  const exportCSV = () => {
    const reportDate = new Date().toLocaleDateString();
    const branchName =
      branchFilter === "all"
        ? t.allBranches
        : branches.find((branch) => branch.id === branchFilter)?.name ||
          "Assigned Branch";
    const rows: unknown[][] = [
      ["MAAMULX SCHOOL ERP"],
      ["FINANCIAL ANALYTICS & REPORT"],
      ["Generated on", reportDate],
      ["Reporting period", getRangeLabel()],
      ["Branch", branchName],
      [],
      ["FINANCIAL SUMMARY"],
      ["Total collected (ETB)", totalCollected.toFixed(2)],
      ["Pending receivables (ETB)", totalPending.toFixed(2)],
      ["Collection rate (%)", collectionRate.toFixed(2)],
      ["Paid transactions", paidPayments.length],
      ["Pending transactions", pendingPayments.length],
      ["Average payment (ETB)", averagePayment.toFixed(2)],
      ["Total paid expenses (ETB)", totalExpenses.toFixed(2)],
      ["Pending expenses (ETB)", totalPendingExpenses.toFixed(2)],
      ["NET INCOME (Revenue - Paid Expenses) (ETB)", netProfit.toFixed(2)],
      ["Net margin (%)", netMargin.toFixed(2)],
      [],
      ["INCOME TRANSACTION DETAILS"],
      [
        "Date",
        "Student",
        "Fee type",
        "Amount (ETB)",
        "Payment method",
        "Status",
        "Reference",
        "Branch",
      ],
      ...filteredPayments.map((payment) => {
        const branchId =
          payment.school_branch_id || payment.students?.school_branch_id;
        const paymentBranch =
          branches.find((branch) => branch.id === branchId)?.name ||
          t.mainBranch;
        return [
          paymentDateValue(payment)
            ? new Date(paymentDateValue(payment) as string).toLocaleDateString()
            : "",
          payment.students
            ? `${payment.students.first_name} ${payment.students.last_name}`
            : "Unknown",
          payment.school_fees?.fee_name || "General Payment",
          Number(payment.amount_paid || 0).toFixed(2),
          payment.payment_method || "Cash",
          payment.status || "unknown",
          payment.transaction_reference || "",
          paymentBranch,
        ];
      }),
    ];
    const csv =
      "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `maamulx-financial-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setIsPreviewOpen(false);
    addToast("CSV report-ka si guul leh ayaa loo soo dejiyey.", "success");
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank", "width=1100,height=800");
    if (!printWindow) {
      addToast(
        "Browser-ku wuxuu xannibay print window. Fadlan oggolow pop-ups kadib isku day mar kale.",
        "error"
      );
      return;
    }
    const escapeHtml = (value: unknown) =>
      String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    const branchName =
      branchFilter === "all"
        ? t.allBranches
        : branches.find((branch) => branch.id === branchFilter)?.name ||
          "Assigned Branch";
    const transactionRows = filteredPayments
      .map((payment) => {
        const student = payment.students
          ? `${payment.students.first_name} ${payment.students.last_name}`
          : "Unknown";
        const branchId =
          payment.school_branch_id || payment.students?.school_branch_id;
        const paymentBranch =
          branches.find((branch) => branch.id === branchId)?.name ||
          t.mainBranch;
        return `<tr>
        <td>${escapeHtml(
          paymentDateValue(payment)
            ? new Date(paymentDateValue(payment) as string).toLocaleDateString()
            : "—"
        )}</td>
        <td class="student">${escapeHtml(student)}</td>
        <td>${escapeHtml(payment.school_fees?.fee_name || "General Payment")}</td>
        <td>${escapeHtml(payment.payment_method || "Cash")}</td>
        <td><span class="status ${
          isPaidPayment(payment) ? "paid" : "pending"
        }">${escapeHtml(payment.status || "unknown")}</span></td>
        <td class="amount">${escapeHtml(
          Number(payment.amount_paid || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        )} ETB</td>
        <td>${escapeHtml(payment.transaction_reference || "—")}</td>
        <td>${escapeHtml(paymentBranch)}</td>
      </tr>`;
      })
      .join("");
    const generatedAt = new Date().toLocaleString();
    printWindow.document.open();
    printWindow.document.write(`<!doctype html>
      <html lang="en"><head><meta charset="utf-8" />
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <title>MaamulX Financial Report</title>
      <style>
        *{box-sizing:border-box} body{margin:0;background:#eef2f7;color:#172033;font-family:Arial,Helvetica,sans-serif;font-size:11px}
        .sheet{width:100%;max-width:1200px;margin:24px auto;background:#fff;padding:28px;border-top:7px solid #2563eb;box-shadow:0 10px 35px #0f172a12}
        .brand{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;padding-bottom:18px;border-bottom:1px solid #dbe4f0}
        .eyebrow{font-size:10px;font-weight:800;letter-spacing:2px;color:#2563eb;text-transform:uppercase}
        h1{margin:7px 0 5px;font-size:25px;color:#0f172a} .subtitle{color:#64748b;font-size:12px}
        .meta{text-align:right;line-height:1.8;color:#475569}.meta strong{color:#0f172a}
        .summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0}
        .metric{border:1px solid #dbe4f0;border-radius:10px;padding:13px;background:linear-gradient(145deg,#fff,#f8fbff)}
        .metric-label{font-size:9px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;color:#64748b}
        .metric-value{font-size:17px;font-weight:800;margin-top:8px;color:#0f172a}.metric-value.green{color:#047857}.metric-value.amber{color:#b45309}.metric-value.blue{color:#1d4ed8}.metric-value.red{color:#dc2626}
        h2{font-size:13px;margin:22px 0 10px;color:#0f172a}
        table{width:100%;border-collapse:collapse;table-layout:auto}thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}
        th{background:#eff6ff;color:#1e3a8a;text-align:left;font-size:9px;text-transform:uppercase;letter-spacing:.4px;padding:10px 8px;border-bottom:1px solid #bfdbfe}
        td{padding:9px 8px;border-bottom:1px solid #e2e8f0;color:#334155;vertical-align:top}tbody tr:nth-child(even){background:#f8fafc}.student{font-weight:700;color:#0f172a}.amount{text-align:right;white-space:nowrap;font-weight:800;color:#047857}
        .status{display:inline-block;padding:4px 7px;border-radius:99px;font-size:9px;font-weight:800;text-transform:capitalize}.paid{background:#d1fae5;color:#065f46}.pending{background:#fef3c7;color:#92400e}
        .empty{padding:24px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:8px}
        .signatures{display:grid;grid-template-columns:1fr 1fr;gap:80px;margin:36px 12px 20px}.signature{border-top:1px solid #64748b;padding-top:8px;text-align:center;font-weight:700;color:#475569}
        footer{margin-top:22px;padding-top:12px;border-top:1px solid #e2e8f0;text-align:center;color:#94a3b8;font-size:9px}
        @page{size:A4 landscape;margin:12mm}
        @media print{body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{max-width:none;margin:0;padding:0;border-top:5px solid #2563eb;box-shadow:none}.no-print{display:none!important}}
      </style></head><body><main class="sheet">
        <header class="brand"><div><div class="eyebrow">MaamulX · School ERP</div><h1>Financial Analytics &amp; Report</h1><div class="subtitle">Revenue, receivables and transaction details</div></div>
        <div class="meta"><div><strong>Generated:</strong> ${escapeHtml(
          generatedAt
        )}</div><div><strong>Period:</strong> ${escapeHtml(
      getRangeLabel()
    )}</div><div><strong>Branch:</strong> ${escapeHtml(
      branchName
    )}</div><div><strong>Prepared by:</strong> ${escapeHtml(
      profile?.name || profile?.full_name || currentRole || "Authorized user"
    )}</div></div></header>
        <section class="summary">
          <div class="metric"><div class="metric-label">Total collected</div><div class="metric-value green">${escapeHtml(
            formatMoney(totalCollected)
          )}</div></div>
          <div class="metric"><div class="metric-label">Pending receivables</div><div class="metric-value amber">${escapeHtml(
            formatMoney(totalPending)
          )}</div></div>
          <div class="metric"><div class="metric-label">Collection rate</div><div class="metric-value blue">${collectionRate.toFixed(
            1
          )}%</div></div>
          <div class="metric"><div class="metric-label">Total paid expenses</div><div class="metric-value red">${escapeHtml(
            formatMoney(totalExpenses)
          )}</div></div>
          <div class="metric"><div class="metric-label">NET INCOME · Revenue − Expenses</div><div class="metric-value ${
            netProfit >= 0 ? "green" : "red"
          }">${escapeHtml(formatMoney(netProfit))}</div></div>
        </section>
        <h2>Income transaction details <span style="font-weight:400;color:#64748b">(${
          filteredPayments.length
        } records)</span></h2>
        ${
          filteredPayments.length
            ? `<table><thead><tr><th>Date</th><th>Student</th><th>Fee type</th><th>Method</th><th>Status</th><th style="text-align:right">Amount</th><th>Reference</th><th>Branch</th></tr></thead><tbody>${transactionRows}</tbody></table>`
            : `<div class="empty">No income transactions were found for this filter.</div>`
        }
        <section class="signatures"><div class="signature">Prepared by · Cashier</div><div class="signature">Approved by · Manager / School Owner</div></section>
        <footer>MaamulX School Management System · Confidential financial report · ${escapeHtml(
          generatedAt
        )}</footer>
      </main><script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},350);});</script></body></html>`);
    printWindow.document.close();
  };

  const refresh = async () => {
    if (!schoolId) return;
    const owner = ["owner", "school owner"].includes(currentRole);
    const activeBranch = owner
      ? branchFilter === "all"
        ? null
        : branchFilter
      : schoolBranchId;
    await Promise.all([
      fetchPayments(schoolId, activeBranch),
      fetchExpenses(schoolId, activeBranch),
    ]);
    addToast("Xogta financial-ka si guul leh bay u cusboonaatay!", "info");
  };

  const cardClass = `
    min-w-0 rounded-2xl border p-3.5 sm:p-5 report-card-hover transition-all duration-300
    ${
      darkMode
        ? "bg-[#111827]/90 border-blue-500/30 glowing-border shadow-[0_8px_30px_rgb(0,0,0,0.3)]"
        : "bg-white border-slate-200 shadow-sm"
    }
  `;

if (authLoading || loading) {
    return (
      <div
        className={`min-h-screen overflow-x-hidden ${
          darkMode ? "bg-[#0B0F19] text-white" : "bg-slate-50 text-slate-900"
        }`}
      >
        <NetworkSensor />
        <div
          className={`w-full max-w-none mx-0 px-2.5 py-3 sm:p-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden ${
            darkMode
              ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
              : "bg-blue-10 border-blue-200"
          }`}
        >
          <div className="mx-auto w-full max-w-none space-y-5 sm:space-y-6 animate-pulse">
            {/* Header Skeleton */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl ${
                    darkMode ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div className="space-y-2 min-w-0">
                  <div
                    className={`h-6 sm:h-7 w-44 sm:w-48 rounded-lg ${
                      darkMode ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`h-3.5 sm:h-4 w-56 sm:w-72 rounded-md ${
                      darkMode ? "bg-white/5" : "bg-slate-100"
                    }`}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
                <div
                  className={`h-10 sm:h-11 w-full sm:w-28 rounded-xl ${
                    darkMode ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div
                  className={`h-10 sm:h-11 w-full sm:w-32 rounded-xl ${
                    darkMode ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
              </div>
            </div>

            {/* Stats Grid Skeleton: 4 even (2x2) + 5th card stretched on mobile */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-2xl border p-3.5 sm:p-5 ${
                    i === 4 ? "col-span-2 sm:col-span-1" : ""
                  } ${
                    darkMode
                      ? "border-white/10 bg-[#151A24]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div
                    className={`mb-3 sm:mb-4 h-9 w-9 sm:h-10 sm:w-10 rounded-xl ${
                      darkMode ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`h-3 w-20 rounded ${
                      darkMode ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`mt-2 h-6 sm:h-7 w-20 sm:w-16 rounded-lg ${
                      darkMode ? "bg-white/15" : "bg-slate-300"
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Search Skeleton */}
            <div
              className={`h-12 sm:h-14 rounded-2xl border p-1.5 ${
                darkMode
                  ? "border-white/10 bg-[#151A24]"
                  : "border-slate-200 bg-white"
              }`}
            />

            {/* Table / Content Section Skeleton */}
            <div
              className={`rounded-2xl border p-4 sm:p-6 ${
                darkMode
                  ? "border-white/10 bg-[#151A24]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="space-y-3 sm:space-y-4">
                <div
                  className={`h-10 sm:h-11 w-full rounded-xl ${
                    darkMode ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div className="space-y-2.5 sm:space-y-3 pt-1 sm:pt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-14 sm:h-16 w-full rounded-xl ${
                        darkMode ? "bg-white/5" : "bg-slate-100"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-4 sm:p-6 ${
          darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
        }`}
      >
        <div
          className={`max-w-md w-full rounded-3xl border p-6 sm:p-8 text-center transition-all duration-300 ${
            darkMode
              ? "bg-[#111827] border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.2)]"
              : "bg-white border-rose-200 shadow-xl"
          }`}
        >
          <ShieldAlert
            size={40}
            className="mx-auto text-rose-400 animate-bounce"
          />
          <h2 className="text-xl font-black mt-5">{t.accessDenied}</h2>
          <p className="text-sm text-slate-400 mt-3">{t.accessDesc}</p>
          <div className="mt-5 p-3 rounded-xl bg-slate-500/10 border border-slate-500/20">
            <p className="text-xs text-slate-400">{t.currentRole}</p>
            <p className="font-bold text-rose-400 mt-1">
              {currentRole || "No role assigned"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const hasOddFeeRemainder = feeStats.slice(0, 8).length % 2 === 1;

  return (
     <div
  className={`relative min-h-screen w-full transition-colors duration-300 overflow-x-hidden font-sans ${
    darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
  }`}
>
      {/* Background Ambient Layers with Blue Glowing Effects */}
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
                boxShadow: "0 0 100px rgba(59, 130, 246, 0.4)",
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
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="35%" stopColor="#60A5FA" stopOpacity="1" />
              <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur
                stdDeviation={darkMode ? "6" : "2"}
                result="blur"
              />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <g
            filter="url(#glow)"
            style={{
              stroke: "url(#waveRibbonGrad)",
              strokeWidth: darkMode ? "2px" : "1.2px",
              fill: "none",
              opacity: darkMode ? 0.95 : 0.65,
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

      <NetworkSensor />

        <div
    className={`w-full max-w-none mx-0 px-3 py-4 sm:p-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden ${
         darkMode
            ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
            : "bg-blue-10 border-blue-200"
        }`}
  >
        <div className="print:hidden w-full space-y-4 sm:space-y-6 relative z-10">
          {/* HEADER */}
          <div
            className="p-3 sm:p-5 rounded-2xl report-enter"
            style={{ animationDelay: "60ms" }}
          >
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 border-b border-slate-700/20 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                    darkMode
                      ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
                      : "bg-blue-100 text-blue-700 border border-blue-200"
                  }`}
                >
                  <BarChart3 size={22} />
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-3xl font-black truncate">
                    {t.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 line-clamp-2">
                    {t.subtitle}
                  </p>
                </div>
              </div>

              {/* Mobile: compact status + 2 equal action buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <span
                  className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                    isOnline
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                  }`}
                >
                  {isOnline ? (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  ) : (
                    <WifiOff size={13} />
                  )}
                  {isOnline ? "Online" : "Offline"}
                </span>

                <button
                  type="button"
                  onClick={refresh}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all active:scale-[0.98]"
                  title={t.refresh}
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "animate-spin" : ""}
                  />
                  <span>{t.refresh}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-all duration-300 ease-out active:scale-[0.98]"
                >
                  <FileText size={15} className="shrink-0" />
                  <span className="truncate">{("previewCsv" in t ? t.previewCsv : "Preview CSV")}</span>
                </button>
              </div>
            </div>

            {/* FILTERS & PRINT ROW */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 pt-4">
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full sm:w-auto">
                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value as Range)}
                  className={`w-full sm:w-auto px-3.5 py-2.5 sm:py-2 rounded-xl border text-xs font-semibold outline-none transition-all ${
                    darkMode
                      ? "bg-[#111827] border-blue-500/30 text-white"
                      : "bg-white border-slate-300 text-slate-800"
                  }`}
                >
                  <option value="today">{t.today}</option>
                  <option value="7">{t.sevenDays}</option>
                  <option value="30">{t.thirtyDays}</option>
                  <option value="90">{t.ninetyDays}</option>
                  <option value="all">{t.allTime}</option>
                </select>

                {["owner", "school owner"].includes(currentRole) ? (
                  <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className={`w-full sm:w-auto px-3.5 py-2.5 sm:py-2 rounded-xl border text-xs font-semibold outline-none transition-all ${
                      darkMode
                        ? "bg-[#111827] border-blue-500/30 text-white"
                        : "bg-white border-slate-300 text-slate-800"
                    }`}
                  >
                    <option value="all">{t.allBranches}</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div
                    className={`flex items-center gap-2 px-3.5 py-2.5 sm:py-2 rounded-xl border text-xs font-semibold ${
                      darkMode
                        ? "bg-[#111827] border-blue-500/30 text-slate-200"
                        : "bg-white border-slate-300 text-slate-700"
                    }`}
                  >
                    <Building2
                      size={14}
                      className="text-blue-400 shrink-0"
                    />
                    <span className="truncate">
                      {branches.find((branch) => branch.id === schoolBranchId)
                        ?.name || "Assigned Branch"}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] active:scale-[0.98]"
              >
                <Printer size={15} />
                <span>{t.print}</span>
              </button>
            </div>
          </div>

          {(!isOnline || usingOfflineCache) && (
            <div
              className={`relative z-10 flex items-center gap-2 rounded-xl border px-3.5 py-3 text-xs font-semibold ${
                darkMode
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              <WifiOff size={16} className="shrink-0" />
              <span>
                {usingOfflineCache
                  ? "Waxaad arkaysaa xogtii ugu dambaysay ee cache-ka offline."
                  : "Internet ma jiro; xogta la kaydiyey ayaa la isticmaalayaa."}
              </span>
            </div>
          )}

          {/* TOP METRICS: 5 cards -> 4 even in col-2 on mobile + 5th card stretched (col-span-2 lg:col-span-1) */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className={cardClass}>
              <div className="flex justify-between items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold leading-tight truncate">
                    {t.totalCollected}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-1">
                    <h2 className="text-base sm:text-xl xl:text-2xl font-black text-emerald-400 tracking-tight break-all sm:break-normal">
                      {animatedTotal.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </h2>
                    <span className="text-[10px] sm:text-xs font-bold text-emerald-500/80">
                      ETB
                    </span>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <div className="flex justify-between items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold leading-tight truncate">
                    {t.pending}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-x-1">
                    <h2 className="text-base sm:text-xl xl:text-2xl font-black text-amber-400 tracking-tight break-all sm:break-normal">
                      {animatedPending.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </h2>
                    <span className="text-[10px] sm:text-xs font-bold text-amber-500/80">
                      ETB
                    </span>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 shrink-0">
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <div className="flex justify-between items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold leading-tight truncate">
                    {t.collectionRate}
                  </p>
                  <h2 className="text-base sm:text-xl xl:text-2xl font-black text-blue-400 mt-2 tracking-tight">
                    {collectionRate.toFixed(1)}%
                  </h2>
                </div>
                <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 shrink-0">
                  <Percent className="w-4 h-4 text-blue-400" />
                </div>
              </div>
            </div>

            <div className={cardClass}>
              <div className="flex justify-between items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold leading-tight truncate">
                    {t.transactions}
                  </p>
                  <h2 className="text-base sm:text-xl xl:text-2xl font-black text-violet-400 mt-2 tracking-tight">
                    {Math.round(animatedTransactions)}
                  </h2>
                </div>
                <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20 shrink-0">
                  <Receipt className="w-4 h-4 text-violet-400" />
                </div>
              </div>
            </div>

            {/* 5th remainder card stretched across col-2 on mobile */}
            <div className={`${cardClass} col-span-2 lg:col-span-1`}>
              <div className="flex justify-between items-center lg:items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold leading-tight">
                    {t.average}
                  </p>
                  <div className="mt-1.5 lg:mt-2 flex flex-wrap items-baseline gap-x-1.5">
                    <h2 className="text-lg sm:text-xl xl:text-2xl font-black text-cyan-400 tracking-tight">
                      {averagePayment.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </h2>
                    <span className="text-xs font-bold text-cyan-500/80">
                      ETB
                    </span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 shrink-0">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>

          {/* PROFIT & EXPENSE SUMMARY: 4 cards (even) -> grid-cols-2 on mobile */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className={cardClass}>
              <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                {t.paidExpenses}
              </p>
              <p className="mt-2 text-base sm:text-2xl font-black text-rose-400 break-all sm:break-normal">
                {formatMoney(totalExpenses)}
              </p>
              <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 line-clamp-1">
                {paidExpenses.length} {t.expenseRecordsText}
              </p>
            </div>
            <div className={cardClass}>
              <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                {t.pendingExpenses}
              </p>
              <p className="mt-2 text-base sm:text-2xl font-black text-amber-400 break-all sm:break-normal">
                {formatMoney(totalPendingExpenses)}
              </p>
              <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 line-clamp-1">
                {pendingExpenses.length} {t.pendingExpenseText}
              </p>
            </div>
            <div className={cardClass}>
              <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                {t.netIncome}
              </p>
              <p
                className={`mt-2 text-base sm:text-2xl font-black break-all sm:break-normal ${
                  netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {formatMoney(netProfit)}
              </p>
              <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 line-clamp-1">
                {t.revenueMinusExpenses}
              </p>
            </div>
            <div className={cardClass}>
              <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                {t.netMargin}
              </p>
              <p
                className={`mt-2 text-base sm:text-2xl font-black ${
                  netMargin >= 0 ? "text-cyan-400" : "text-rose-400"
                }`}
              >
                {netMargin.toFixed(1)}%
              </p>
              <p className="mt-1 text-[10px] sm:text-[11px] text-slate-400 line-clamp-1">
                {t.netMarginDesc}
              </p>
            </div>
          </div>

          {/* COLLECTION PROGRESS BAR */}
          <div className={`${cardClass} p-4`}>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5 sm:gap-2 mb-2.5">
              <div>
                <h3 className="text-sm font-black">{t.collectionRate}</h3>
                <p className="text-xs text-slate-400">{t.targetProgress}</p>
              </div>
              <span className="text-xs sm:text-sm font-black text-blue-400">
                {collectionRate.toFixed(1)}% ({formatMoney(totalCollected)} /{" "}
                {formatMoney(totalExpected)})
              </span>
            </div>
            <div className="w-full h-3.5 bg-slate-700/30 rounded-full overflow-hidden p-0.5 border border-blue-500/20">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-emerald-400 to-cyan-400 rounded-full transition-all duration-1000 shadow-[0_0_12px_rgba(59,130,246,0.6)]"
                style={{ width: `${Math.min(collectionRate, 100)}%` }}
              />
            </div>
          </div>

          {/* DAILY TREND & PAYMENT METHODS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <div className={`${cardClass} lg:col-span-2`}>
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div>
                  <h2 className="font-black text-base sm:text-lg">
                    {t.collectionTrend}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.dailyCollection}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <TrendingUp className="text-emerald-400" size={18} />
                </div>
              </div>

              {loading ? (
                <div className="py-6 space-y-3 animate-pulse">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-5 rounded-lg ${
                        darkMode ? "bg-slate-800" : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
              ) : dailyStats.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-sm">
                  {t.noData}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {dailyStats.map((item) => (
                    <div
                      key={item.date}
                      className="grid grid-cols-[64px_1fr_auto] sm:grid-cols-[90px_1fr_120px] items-center gap-2 sm:gap-3 hover:bg-blue-500/5 p-1.5 rounded-xl transition-all"
                    >
                      <span className="text-[11px] sm:text-xs text-slate-400 font-medium">
                        {new Date(`${item.date}T00:00:00`).toLocaleDateString(
                          undefined,
                          {
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </span>
                      <div className="h-2.5 sm:h-3 rounded-full bg-slate-500/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-700 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                          style={{
                            width: `${(item.amount / maxDailyAmount) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-right text-[11px] sm:text-xs font-black text-blue-400 whitespace-nowrap">
                        {formatMoney(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardClass}>
              <div className="flex justify-between items-center mb-4 sm:mb-5">
                <h2 className="font-black text-base sm:text-lg">
                  {t.paymentMethods}
                </h2>
                <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30">
                  <CreditCard className="text-blue-400" size={18} />
                </div>
              </div>

              <div className="space-y-3">
                {methodStats.length === 0 ? (
                  <p className="text-center text-slate-400 py-10 text-sm">
                    {t.noData}
                  </p>
                ) : (
                  methodStats.map((item) => {
                    const Icon =
                      item.method === "Cash"
                        ? Banknote
                        : item.method === "Bank"
                        ? Building2
                        : item.method === "Mobile Money"
                        ? Smartphone
                        : WalletCards;
                    return (
                      <div
                        key={item.method}
                        className="flex items-center gap-3 p-3 rounded-xl bg-slate-500/5 border border-blue-500/20"
                      >
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0">
                          <Icon size={18} className="text-blue-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline gap-2">
                            <span className="font-bold text-xs truncate">
                              {item.method}
                            </span>
                            <span className="text-xs font-black text-emerald-400 shrink-0">
                              {formatMoney(item.amount)}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 rounded-full bg-slate-500/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                            <span>
                              {item.count} {t.transactions}
                            </span>
                            <span className="font-bold text-blue-400">
                              {item.percentage.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

      {/* FEE STRUCTURE & BRANCH PERFORMANCE */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className={cardClass}>
              <div className="flex justify-between items-center mb-4 sm:mb-5">
                <h2 className="font-black text-base sm:text-lg">
                  {t.feePerformance}
                </h2>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <Receipt className="text-emerald-400" size={18} />
                </div>
              </div>

              {feeStats.length === 0 ? (
                <p className="text-center text-slate-400 py-10 text-sm">
                  {t.noData}
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5 sm:gap-3">
                  {feeStats.slice(0, 8).map((item, index, arr) => {
                    const isLastOddMobile =
                      arr.length % 2 === 1 && index === arr.length - 1;
                    return (
                      <div
                        key={item.fee}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 p-3 rounded-xl bg-slate-500/5 border border-blue-500/20 ${
                          isLastOddMobile ? "col-span-2 sm:col-span-1" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-xs sm:text-sm truncate">
                            {item.fee}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
                            {item.count} {t.transactions}
                          </p>
                        </div>
                        <p className="font-black text-emerald-400 text-xs sm:text-sm shrink-0">
                          {formatMoney(item.amount)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={cardClass}>
              <div className="flex justify-between items-center mb-4 sm:mb-5">
                <h2 className="font-black text-base sm:text-lg">
                  {t.branchPerformance}
                </h2>
                <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/30">
                  <Building2 className="text-violet-400" size={18} />
                </div>
              </div>

              {branchStats.length === 0 ? (
                <p className="py-10 text-center text-slate-400 text-sm">
                  {t.noData}
                </p>
              ) : (
                <>
                  {/* MOBILE VIEW: 2-column cards + stretch odd remainder */}
                  <div className="grid grid-cols-2 gap-2.5 sm:hidden">
                    {branchStats.map((item, index, arr) => {
                      const percentage =
                        totalCollected > 0
                          ? (item.amount / totalCollected) * 100
                          : 0;
                      const isLastOddMobile =
                        arr.length % 2 === 1 && index === arr.length - 1;
                      return (
                        <div
                          key={`mobile-branch-${item.branchId}`}
                          className={`rounded-xl p-3 bg-slate-500/5 border border-blue-500/20 flex flex-col justify-between gap-2 ${
                            isLastOddMobile ? "col-span-2" : ""
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-xs truncate">
                              {item.branch}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {item.count} {t.count} ·{" "}
                              <span className="font-bold text-blue-400">
                                {percentage.toFixed(1)}%
                              </span>
                            </p>
                          </div>
                          <p className="font-black text-emerald-400 text-xs truncate">
                            {formatMoney(item.amount)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* DESKTOP / TABLET TABLE VIEW */}
                  <div className="hidden sm:block overflow-x-auto -mx-1 px-1">
                    <table className="w-full min-w-[440px] text-left">
                      <thead>
                        <tr className="border-b border-blue-500/20 text-[11px] sm:text-xs uppercase text-slate-400">
                          <th className="p-2.5 sm:p-3">{t.branch}</th>
                          <th className="p-2.5 sm:p-3">{t.count}</th>
                          <th className="p-2.5 sm:p-3 text-right">
                            {t.collected}
                          </th>
                          <th className="p-2.5 sm:p-3 text-right">
                            {t.percentage}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/20">
                        {branchStats.map((item) => {
                          const percentage =
                            totalCollected > 0
                              ? (item.amount / totalCollected) * 100
                              : 0;
                          return (
                            <tr
                              key={item.branchId}
                              className="hover:bg-blue-500/5 transition-colors"
                            >
                              <td className="p-2.5 sm:p-3 font-bold text-xs">
                                {item.branch}
                              </td>
                              <td className="p-2.5 sm:p-3 text-xs text-slate-400">
                                {item.count}
                              </td>
                              <td className="p-2.5 sm:p-3 text-right font-black text-emerald-400 text-xs whitespace-nowrap">
                                {formatMoney(item.amount)}
                              </td>
                              <td className="p-2.5 sm:p-3 text-right font-bold text-blue-400 text-xs">
                                {percentage.toFixed(1)}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* PREVIEW MODAL */}
          {isPreviewOpen && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-2 sm:p-6 animate-fade-in">
              <div
                className={`w-full max-w-3xl max-h-[90vh] sm:max-h-[85vh] flex flex-col rounded-3xl border ${
                  darkMode
                    ? "bg-[#111827] border-blue-500/50 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                } shadow-2xl overflow-hidden`}
              >
                <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-700/30">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText
                      className="text-blue-400 shrink-0"
                      size={20}
                    />
                    <h3 className="text-sm sm:text-lg font-black truncate">
                      {t.previewTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(false)}
                    className="p-2 rounded-xl bg-slate-500/10 hover:bg-slate-500/20 transition shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-3.5 sm:p-5 overflow-y-auto flex-1 space-y-4">
                  <div className="grid grid-cols-2 sm:flex sm:flex-row justify-between items-center text-xs text-slate-400 bg-slate-500/10 p-3 rounded-xl border border-slate-500/20 gap-2">
                    <span>
                      Tirada Guud: <b>{filteredPayments.length} records</b>
                    </span>
                    <span>
                      Income:{" "}
                      <b className="text-emerald-400">
                        {formatMoney(totalCollected)}
                      </b>
                    </span>
                    <span>
                      Expenses:{" "}
                      <b className="text-rose-400">
                        {formatMoney(totalExpenses)}
                      </b>
                    </span>
                    <span>
                      Net:{" "}
                      <b
                        className={
                          netProfit >= 0 ? "text-emerald-400" : "text-rose-400"
                        }
                      >
                        {formatMoney(netProfit)}
                      </b>
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-700/30">
                    <table className="w-full min-w-[640px] text-left text-xs">
                      <thead className="bg-slate-800/50 uppercase text-slate-400 border-b border-slate-700/30">
                        <tr>
                          <th className="p-3">{t.date}</th>
                          <th className="p-3">{t.studentName}</th>
                          <th className="p-3">{t.fee}</th>
                          <th className="p-3">{t.amount}</th>
                          <th className="p-3">{t.method}</th>
                          <th className="p-3">{t.statusCol}</th>
                          <th className="p-3">{t.reference}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/20">
                        {filteredPayments.map((p) => (
                          <tr key={p.id} className="hover:bg-blue-500/5">
                            <td className="p-3 whitespace-nowrap">
                              {paymentDateValue(p)
                                ? new Date(
                                    paymentDateValue(p) as string
                                  ).toLocaleDateString()
                                : "-"}
                            </td>
                            <td className="p-3 font-bold">
                              {p.students
                                ? `${p.students.first_name} ${p.students.last_name}`
                                : "Unknown"}
                            </td>
                            <td className="p-3">
                              {p.school_fees?.fee_name || "General"}
                            </td>
                            <td className="p-3 font-black text-emerald-400 whitespace-nowrap">
                              {formatMoney(Number(p.amount_paid))}
                            </td>
                            <td className="p-3">
                              {p.payment_method || "Cash"}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isPaidPayment(p)
                                    ? "bg-emerald-500/20 text-emerald-300"
                                    : "bg-amber-500/20 text-amber-300"
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="p-3 text-slate-400">
                              {p.transaction_reference || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-4 sm:p-5 border-t border-slate-700/30 flex justify-end gap-3 bg-slate-900/40">
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-500/10 text-slate-300 font-bold text-xs hover:bg-slate-500/20 transition"
                  >
                    {t.close}
                  </button>
                  <button
                    type="button"
                    onClick={exportCSV}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg transition"
                  >
                    <Download size={15} />
                    {t.export}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}