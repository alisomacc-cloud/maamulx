import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  CreditCard,
  PlusCircle,
  Search,
  DollarSign,
  Clock,
  Trash2,
  X,
  Settings,
  ShieldAlert,
  Receipt,
  CheckCircle2,
  WifiOff,
  RefreshCw,
  Smartphone,
  Building2,
  WalletCards,
  Banknote,
  AlertCircle,
  Edit3,
  CheckCheck,
  Info,
  Filter,
} from "lucide-react";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { NetworkSensor } from "../components/common/NetworkSensor";

import { createPortal } from "react-dom";
type Language = "so" | "en" | "am";
type PaymentStatus = "paid" | "pending";

interface PaymentForm {
  student_id: string;
  fee_id: string;
  amount_paid: string;
  payment_method: string;
  transaction_reference: string;
  payment_date: string;
  notes: string;
  status: PaymentStatus;
}

interface FeeSetupForm {
  fee_name: string;
  amount: string;
  academic_year: string;
  fee_category: string;
  frequency: string;
  description: string;
}

interface OfflinePayment {
  local_id: string;
  type: "payment";
  payload: Record<string, any>;
  created_at: string;
  synced: boolean;
  school_id?: string | null;
}

interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

const OFFLINE_PAYMENT_KEY = "maamulx_offline_fee_payments_v2";
const PROFILE_CACHE = "maamulx_fees_payments_profile_v1";
const SHARED_PROFILE_CACHE = "maamulx_teacher_assignments_profile_v1";
const CACHE_PREFIX = "maamulx_fees_payments_cache_v1";

const readStore = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const writeStore = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Fees & Payments cache could not be saved:", error);
  }
};
const normalizeRole = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
const normalizeCapabilities = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(normalizeRole).filter(Boolean);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(normalizeRole).filter(Boolean);
    } catch {
      /* plain string capability below */
    }
    return value.split(/[,;|]/).map(normalizeRole).filter(Boolean);
  }
  if (value && typeof value === "object")
    return Object.entries(value as Record<string, unknown>)
      .filter(([, enabled]) => enabled === true)
      .map(([key]) => normalizeRole(key));
  return [];
};
const makeId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const translations = {
  so: {
    title: "Maamulka Lacagaha & Biilasha",
    subtitle: "Diiwaangeli lacagaha ardayda, fee-yada, iyo transactions-ka",
    searchPlaceholder: "Raadi arday ama nooca lacagta...",
    addPayment: "Diiwaangeli Lacag",
    setupFee: "Samee Fee Type",
    totalCollected: "Wadarta La Xaray",
    pendingPayments: "Payments Sugaya",
    transactions: "Transactions",
    studentName: "Ardayga",
    feeType: "Nooca Lacagta",
    amount: "Lacagta",
    date: "Taariikhda",
    status: "Xaaladda",
    paymentMethod: "Habka Lacagta",
    transactionReference: "Transaction Reference",
    notes: "Faallo",
    paid: "La Bixiyay",
    pending: "Sugaya",
    actions: "Ficillo",
    save: "Keydi",
    cancel: "Jooji",
    modalTitle: "Diiwaangeli Lacag Cusub",
    editModalTitle: "Wax ka beddel Lacagta",
    setupModalTitle: "Samee Fee Type Cusub",
    feeNameLabel: "Magaca Fee-ga",
    feeCategory: "Qaybta Fee-ga",
    frequency: "Frequency",
    description: "Sharaxaad",
    academicYear: "Academic Year",
    selectStudent: "Dooro Arday",
    selectFee: "Dooro Fee",
    loading: "Loading...",
    noRecords: "Wax payment records ah lama helin.",
    setupFirst: 'Marka hore samee "Fee Type".',
    accessDeniedTitle: "Ogolaansho Lama Haysto",
    accessDeniedDesc: "Boggan waxaa geli kara School owner, cashier ama manager.",
    offlineSaved: "Internet-ka ma jiro. Payment-ka waxaa lagu keydiyey offline queue.",
    synced: "Offline payments waa la sync-gareeyey.",
    offlinePending: "Offline Queue",
    deleteConfirm: "Ma hubtaa inaad tirtirto payment-kan?",
    successAdd: "Lacagta si guul leh ayaa loo keydiyey.",
    successUpdate: "Lacagta si guul leh ayaa loo beddelay.",
    successFeeAdd: "Fee type-ka si guul leh ayaa loo sameeyey.",
    paymentMethods: "Hababka Lacagta",
    completeStatus: "U beddel Paid",
  },
  en: {
    title: "Fees & Payments Management",
    subtitle: "Record student payments, fee structures, and transactions",
    searchPlaceholder: "Search student or fee type...",
    addPayment: "Record Payment",
    setupFee: "Setup Fee Type",
    totalCollected: "Total Collected",
    pendingPayments: "Pending Payments",
    transactions: "Transactions",
    studentName: "Student",
    feeType: "Fee Type",
    amount: "Amount",
    date: "Date",
    status: "Status",
    paymentMethod: "Payment Method",
    transactionReference: "Transaction Reference",
    notes: "Notes",
    paid: "Paid",
    pending: "Pending",
    actions: "Actions",
    save: "Save",
    cancel: "Cancel",
    modalTitle: "Record New Payment",
    editModalTitle: "Edit Payment",
    setupModalTitle: "Create New Fee Type",
    feeNameLabel: "Fee Name",
    feeCategory: "Fee Category",
    frequency: "Frequency",
    description: "Description",
    academicYear: "Academic Year",
    selectStudent: "Select Student",
    selectFee: "Select Fee",
    loading: "Loading...",
    noRecords: "No payment records found.",
    setupFirst: 'Create a "Fee Type" first.',
    accessDeniedTitle: "Access Denied",
    accessDeniedDesc:
      "Only owners, cashiers, or managers with cashier capability can access this page.",
    offlineSaved: "You are offline. Payment saved to offline queue.",
    synced: "Offline payments have been synchronized.",
    offlinePending: "Offline Queue",
    deleteConfirm: "Are you sure you want to delete this payment?",
    successAdd: "Payment recorded successfully.",
    successUpdate: "Payment updated successfully.",
    successFeeAdd: "Fee type created successfully.",
    paymentMethods: "Payment Methods",
    completeStatus: "Mark as Paid",
  },
  am: {
    title: "የክፍያ እና የገንዘብ አስተዳደር",
    subtitle: "የተማሪዎችን ክፍያ እና የግብይት መዝገቦችን ያስተዳድሩ",
    searchPlaceholder: "በተማሪ ወይም በክፍያ ይፈልጉ...",
    addPayment: "ክፍያ መዝግብ",
    setupFee: "የክፍያ ዓይነት ፍጠር",
    totalCollected: "አጠቃላይ የተሰበሰበ",
    pendingPayments: "በመጠባበቅ ላይ",
    transactions: "ግብይቶች",
    studentName: "ተማሪ",
    feeType: "የክፍያ ዓይነት",
    amount: "መጠን",
    date: "ቀን",
    status: "ሁኔታ",
    paymentMethod: "የክፍያ መንገድ",
    transactionReference: "የግብይት ማጣቀሻ",
    notes: "ማስታወሻ",
    paid: "ተከፍሏል",
    pending: "በመጠባበቅ ላይ",
    actions: "ድርጊቶች",
    save: "አስቀምጥ",
    cancel: "ሰርዝ",
    modalTitle: "አዲስ ክፍያ መዝግብ",
    editModalTitle: "ክፍያ አስተካክል",
    setupModalTitle: "አዲስ የክፍያ ዓይነት",
    feeNameLabel: "የክፍያ ስም",
    feeCategory: "የክፍያ ምድብ",
    frequency: "ድግግሞሽ",
    description: "መግለጫ",
    academicYear: "የትምህርት ዓመት",
    selectStudent: "ተማሪ ይምረጡ",
    selectFee: "ክፍያ ይምረጡ",
    loading: "በመጫን ላይ...",
    noRecords: "የክፍያ መዝገብ አልተገኘም።",
    setupFirst: "መጀመሪያ የክፍያ ዓይነት ይፍጠሩ።",
    accessDeniedTitle: "ፈቃድ ተከልክሏል",
    accessDeniedDesc: "ይህን ገጽ School owner፣ cashier ወይም manager ሊጠቀሙበት ይችላሉ።",
    offlineSaved: "ኢንተርኔት የለም። ክፍያው offline queue ውስጥ ተቀምጧል።",
    synced: "Offline payments ተመሳስለዋል።",
    offlinePending: "Offline Queue",
    deleteConfirm: "ይህን ክፍያ መሰረዝ እርግጠኛ ነዎት?",
    successAdd: "ክፍያው በተሳካ ሁኔታ ተመዝግቧል።",
    successUpdate: "ክፍያው ተስተካክሏል።",
    successFeeAdd: "የክፍያ ዓይነቱ ተፈጥሯል።",
    paymentMethods: "የክፍያ መንገዶች",
    completeStatus: "Paid አድርግ",
  },
};

const today = () => new Date().toISOString().split("T")[0];

export function FeesPayments() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();
  const syncingRef = useRef(false);
  const syncFnRef = useRef<(() => Promise<void>) | null>(null);
  const t = translations[(language as Language) || "so"] || translations.so;

  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [schoolBranchId, setSchoolBranchId] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<string>("");
  const [assignedBranchName, setAssignedBranchName] = useState<string>("");
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState("all");
  const [selectedClassFilter, setSelectedClassFilter] = useState("all");
  const [modalClassFilter, setModalClassFilter] = useState("all");

  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [feesList, setFeesList] = useState<any[]>([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);

  const [offlineCount, setOfflineCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (
    message: string,
    type: "success" | "error" | "info" | "warning" = "success"
  ) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  };

  const [formData, setFormData] = useState<PaymentForm>({
    student_id: "",
    fee_id: "",
    amount_paid: "",
    payment_method: "Cash",
    transaction_reference: "",
    payment_date: today(),
    notes: "",
    status: "paid",
  });

  const [feeSetupData, setFeeSetupData] = useState<FeeSetupForm>({
    fee_name: "",
    amount: "",
    academic_year: "2026/2027",
    fee_category: "Tuition",
    frequency: "Termly",
    description: "",
  });

  const paymentMethods = [
    { value: "Cash", label: "Cash", icon: Banknote },
    { value: "Bank", label: "Bank", icon: Building2 },
    { value: "Mobile Money", label: "Mobile Money", icon: Smartphone },
    { value: "Card", label: "Card", icon: WalletCards },
  ];

  const readOfflineQueue = useCallback((): OfflinePayment[] => {
    return readStore<OfflinePayment[]>(OFFLINE_PAYMENT_KEY, []).filter(
      (item) => item && item.type === "payment"
    );
  }, []);

  const updateOfflineCount = useCallback(() => {
    setOfflineCount(readOfflineQueue().length);
  }, [readOfflineQueue]);

  const saveToOfflineQueue = useCallback(
    (payload: Record<string, any>) => {
      const queue = readOfflineQueue();
      const localId = makeId();
      queue.push({
        local_id: localId,
        type: "payment",
        payload: { ...payload, id: localId },
        school_id: schoolId,
        created_at: new Date().toISOString(),
        synced: false,
      });
      writeStore(OFFLINE_PAYMENT_KEY, queue);
      updateOfflineCount();
    },
    [readOfflineQueue, updateOfflineCount, schoolId]
  );

  const syncOfflinePayments = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.onLine ||
      syncingRef.current
    )
      return;
    const queue = readOfflineQueue();
    if (!queue.length) {
      updateOfflineCount();
      return;
    }
    syncingRef.current = true;
    setSyncing(true);
    const remaining: OfflinePayment[] = [];
    try {
      for (const item of queue) {
        if (
          (schoolId && item.school_id && item.school_id !== schoolId) ||
          (currentUserId &&
            item.payload.recorded_by &&
            item.payload.recorded_by !== currentUserId)
        ) {
          remaining.push(item);
          continue;
        }
        const { error } = await supabase
          .from("student_payments")
          .insert([item.payload]);
        if (error) {
          const queuedId = item.payload?.id;
          if (queuedId) {
            const { data: existing, error: lookupError } = await supabase
              .from("student_payments")
              .select("id")
              .eq("id", queuedId)
              .maybeSingle();
            if (!lookupError && existing?.id) continue;
          }
          remaining.push(item);
        }
      }
      writeStore(OFFLINE_PAYMENT_KEY, remaining);
      setOfflineCount(remaining.length);
      if (remaining.length === 0) {
        addToast(t.synced, "success");
        if (schoolId) await fetchPayments(schoolId, schoolBranchId);
      } else if (remaining.length < queue.length) {
        addToast(
          `${queue.length - remaining.length} payment(s) synced; ${
            remaining.length
          } still pending.`,
          "info"
        );
      }
    } catch (error) {
      console.error("Offline payment sync failed:", error);
      updateOfflineCount();
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [
    readOfflineQueue,
    updateOfflineCount,
    t.synced,
    schoolId,
    schoolBranchId,
    currentUserId,
  ]);

  const scopedCacheKey = (
    kind: string,
    activeSchoolId: string,
    activeBranchId: string | null
  ) => `${CACHE_PREFIX}_${kind}_${activeSchoolId}_${activeBranchId || "all"}`;

  const fetchPayments = async (
    activeSchoolId: string | null,
    activeBranchId: string | null
  ) => {
    if (!activeSchoolId) {
      setPaymentsList([]);
      return;
    }
    const cacheKey = scopedCacheKey("payments", activeSchoolId, activeBranchId);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setPaymentsList(readStore<any[]>(cacheKey, []));
      return;
    }
    const { data, error } = await supabase
      .from("student_payments")
      .select(
        `*, students (id, first_name, last_name, admission_number, school_id, school_branch_id), school_fees (id, fee_name, amount, fee_category)`
      )
      .eq("students.school_id", activeSchoolId)
      .order("payment_date_actual", { ascending: false });
    if (error) {
      setPaymentsList(readStore<any[]>(cacheKey, []));
      return;
    }
    let paymentRows: any[] = data || [];
    if (
      paymentRows.length &&
      typeof navigator !== "undefined" &&
      navigator.onLine
    ) {
      try {
        const studentIds = paymentRows
          .map((payment) => payment.students?.id)
          .filter(Boolean);
        if (studentIds.length) {
          const { data: memberships, error: membershipError } = await supabase
            .from("student_classes")
            .select("student_id, class_id, classes(id, class_name)")
            .in("student_id", [...new Set(studentIds)]);
          if (!membershipError && memberships) {
            const classByStudent = new Map<string, any>();
            memberships.forEach((membership: any) => {
              const klass = Array.isArray(membership.classes)
                ? membership.classes[0]
                : membership.classes;
              if (membership.student_id && klass)
                classByStudent.set(membership.student_id, {
                  class_id: membership.class_id || klass.id,
                  class_name: klass.class_name || klass.name || "",
                });
            });
            paymentRows = paymentRows.map((payment) => ({
              ...payment,
              students: payment.students
                ? {
                    ...payment.students,
                    ...(classByStudent.get(payment.students.id) || {}),
                  }
                : payment.students,
            }));
          }
        }
      } catch (classError) {
        console.warn(
          "Could not attach class labels to payment records:",
          classError
        );
      }
    }
    const scoped = activeBranchId
      ? paymentRows.filter(
          (payment: any) =>
            payment.school_branch_id === activeBranchId ||
            payment.students?.school_branch_id === activeBranchId
        )
      : paymentRows;
    writeStore(cacheKey, scoped);
    setPaymentsList(scoped);
  };

  const fetchStudents = async (
    activeSchoolId: string | null,
    activeBranchId: string | null
  ) => {
    if (!activeSchoolId) {
      setStudentsList([]);
      return;
    }
    const cacheKey = scopedCacheKey("students", activeSchoolId, activeBranchId);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setStudentsList(readStore<any[]>(cacheKey, []));
      return;
    }
    let query = supabase
      .from("students")
      .select(
        `id, first_name, last_name, admission_number, school_id, school_branch_id`
      )
      .eq("school_id", activeSchoolId)
      .eq("status", "active")
      .order("first_name");
    if (activeBranchId) query = query.eq("school_branch_id", activeBranchId);
    const { data, error } = await query;
    let rows: any[] = error ? readStore<any[]>(cacheKey, []) : data || [];
    if (!error && rows.length && typeof navigator !== "undefined" && navigator.onLine) {
      try {
        const { data: memberships, error: membershipError } = await supabase
          .from("student_classes")
          .select("student_id, class_id, classes(id, class_name)")
          .in(
            "student_id",
            rows.map((student) => student.id)
          );
        if (!membershipError && memberships) {
          const classByStudent = new Map<string, any>();
          memberships.forEach((membership: any) => {
            const klass = Array.isArray(membership.classes)
              ? membership.classes[0]
              : membership.classes;
            if (membership.student_id && klass)
              classByStudent.set(membership.student_id, {
                class_id: membership.class_id || klass.id,
                class_name: klass.class_name || klass.name || "",
              });
          });
          rows = rows.map((student) => ({
            ...student,
            ...(classByStudent.get(student.id) || {}),
          }));
        }
      } catch (classError) {
        console.warn("Could not load student class labels:", classError);
      }
    }
    if (!error) writeStore(cacheKey, rows);
    setStudentsList(rows);
  };

  const fetchSchoolFees = async (
    activeSchoolId: string | null,
    activeBranchId: string | null
  ) => {
    if (!activeSchoolId) {
      setFeesList([]);
      return;
    }

    const cacheKey = scopedCacheKey("fees", activeSchoolId, activeBranchId);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setFeesList(readStore<any[]>(cacheKey, []));
      return;
    }

    let query = supabase
      .from("school_fees")
      .select("*")
      .eq("school_id", activeSchoolId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (activeBranchId) {
      query = query.or(
        `school_branch_id.is.null,school_branch_id.eq.${activeBranchId}`
      );
    }

    const { data, error } = await query;
    if (error) {
      console.error("Failed to load fee types for Fees & Payments:", error);
      setFeesList(readStore<any[]>(cacheKey, []));
      return;
    }

    const rows = data || [];
    writeStore(cacheKey, rows);
    setFeesList(rows);
  };

  const checkAccess = useCallback(async () => {
    setAuthLoading(true);
    try {
      const cachedProfile =
        readStore<Record<string, any> | null>(PROFILE_CACHE, null) ||
        readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null);
      const { data: sessionData } = await supabase.auth.getSession();
      let user = sessionData?.session?.user ?? null;
      if (!user && typeof navigator !== "undefined" && navigator.onLine) {
        const { data: authData, error } = await supabase.auth.getUser();
        if (!error) user = authData?.user ?? null;
      }
      const storeProfile = profile as Record<string, any> | null;
      if (
        !user &&
        typeof navigator !== "undefined" &&
        !navigator.onLine &&
        cachedProfile?.authUserId
      ) {
        user = { id: cachedProfile.authUserId } as any;
      }
      if (!user) {
        setHasAccess(false);
        setCurrentUserId(null);
        return;
      }
      setCurrentUserId(user.id);

      let userRecord: Record<string, any> | null = null;
      if (typeof navigator === "undefined" || navigator.onLine) {
        const { data, error } = await supabase
          .from("users")
          .select(
            `id, school_id, school_branch_id, branch_id, role_id, role, role_name, user_role, manager_capabilities, roles (id, name)`
          )
          .eq("id", user.id)
          .maybeSingle();
        if (!error && data) userRecord = data as Record<string, any>;
      }
      if (!userRecord && cachedProfile?.authUserId === user.id)
        userRecord = cachedProfile;
      if (
        !userRecord &&
        storeProfile &&
        (!storeProfile.id || storeProfile.id === user.id)
      )
        userRecord = storeProfile;
      if (!userRecord) {
        setHasAccess(false);
        return;
      }

      const roleData = Array.isArray(userRecord.roles)
        ? userRecord.roles[0]
        : userRecord.roles;
      let roleName = normalizeRole(
        roleData?.name ||
          userRecord.role_name ||
          userRecord.user_role ||
          userRecord.role
      );
      if (
        !roleName &&
        userRecord.role_id &&
        typeof navigator !== "undefined" &&
        navigator.onLine
      ) {
        const { data: roleRow } = await supabase
          .from("roles")
          .select("name")
          .eq("id", userRecord.role_id)
          .maybeSingle();
        roleName = normalizeRole(roleRow?.name);
      }
      const roleAliases: Record<string, string> = {
        "school owner": "owner",
        schoolowner: "owner",
        owner: "owner",
        "school admin": "owner",
        "school administrator": "owner",
        manager: "manager",
        "school manager": "manager",
        "branch manager": "manager",
        cashier: "cashier",
        "school cashier": "cashier",
      };
      const normalizedRole = roleAliases[roleName] || roleName;
      const capabilities = normalizeCapabilities(
        userRecord.manager_capabilities ||
          userRecord.capabilities ||
          userRecord.permissions
      );
      const allowed =
        normalizedRole === "owner" ||
        normalizedRole === "cashier" ||
        (normalizedRole === "manager" &&
          capabilities.some((cap) =>
            [
              "cashier",
              "fees",
              "payments",
              "fees payments",
              "fees & payments",
            ].includes(cap)
          ));
      const assignedBranchId =
        normalizedRole === "owner"
          ? null
          : userRecord.school_branch_id || userRecord.branch_id || null;
      const branchScopedRole =
        normalizedRole === "cashier" || normalizedRole === "manager";
      const finalAllowed =
        allowed && (!branchScopedRole || Boolean(assignedBranchId));
      setSchoolId(
        userRecord.school_id || userRecord.business_school_id || null
      );
      setSchoolBranchId(assignedBranchId);
      setCurrentRole(normalizedRole);
      setAssignedBranchName(
        userRecord.school_branch_name ||
          userRecord.branch_name ||
          userRecord.schoolBranchName ||
          userRecord.branch?.name ||
          ""
      );
      setHasAccess(finalAllowed);
      const mergedProfile: Record<string, any> = {
        ...userRecord,
        id: user.id,
        authUserId: user.id,
        role_name: normalizedRole,
        manager_capabilities: capabilities,
      };
      writeStore(PROFILE_CACHE, mergedProfile);
      writeStore(SHARED_PROFILE_CACHE, mergedProfile);
      if (!finalAllowed) return;

      if (
        normalizedRole === "owner" &&
        (typeof navigator === "undefined" || navigator.onLine)
      ) {
        const activeSchoolId =
          userRecord.school_id || userRecord.business_school_id || null;
        if (activeSchoolId) {
          const { data: branchRows, error: branchError } = await supabase
            .from("school_branches")
            .select("*")
            .eq("school_id", activeSchoolId);
          if (!branchError && branchRows) setBranches(branchRows);
        }
      }

      if (
        assignedBranchId &&
        typeof navigator !== "undefined" &&
        navigator.onLine
      ) {
        const { data: branchRow, error: branchLookupError } = await supabase
          .from("school_branches")
          .select("*")
          .eq("id", assignedBranchId)
          .maybeSingle();

        if (!branchLookupError && branchRow) {
          const realBranchName = String(
            branchRow.branch_name ||
              branchRow.name ||
              branchRow.branch_code ||
              ""
          ).trim();
          if (realBranchName) setAssignedBranchName(realBranchName);
        } else if (branchLookupError) {
          console.warn(
            "Could not resolve assigned branch name:",
            branchLookupError
          );
        }
      }

      await Promise.all([
        fetchPayments(
          mergedProfile.school_id || mergedProfile.business_school_id || null,
          mergedProfile.school_branch_id || mergedProfile.branch_id || null
        ),
        fetchStudents(
          mergedProfile.school_id || mergedProfile.business_school_id || null,
          mergedProfile.school_branch_id || mergedProfile.branch_id || null
        ),
        fetchSchoolFees(
          mergedProfile.school_id || mergedProfile.business_school_id || null,
          mergedProfile.school_branch_id || mergedProfile.branch_id || null
        ),
      ]);
      updateOfflineCount();
    } catch (error) {
      console.error("Fees & Payments access check failed:", error);
      const fallback =
        readStore<Record<string, any> | null>(PROFILE_CACHE, null) ||
        readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null) ||
        (profile as Record<string, any> | null);
      if (fallback) {
        const roleName = normalizeRole(
          fallback.role_name ||
            fallback.roles?.name ||
            fallback.role?.name ||
            fallback.role ||
            fallback.user_role
        );
        const aliases: Record<string, string> = {
          "school owner": "owner",
          schoolowner: "owner",
          owner: "owner",
          manager: "manager",
          cashier: "cashier",
          "school cashier": "cashier",
        };
        const resolved = aliases[roleName] || roleName;
        const capabilities = normalizeCapabilities(
          fallback.manager_capabilities || fallback.capabilities
        );
        const fallbackBranchId =
          resolved === "owner"
            ? null
            : fallback.school_branch_id || fallback.branch_id || null;
        setCurrentUserId(fallback.authUserId || fallback.id || null);
        setSchoolId(fallback.school_id || fallback.business_school_id || null);
        setSchoolBranchId(fallbackBranchId);
        setCurrentRole(resolved);
        setAssignedBranchName(
          fallback.school_branch_name ||
            fallback.branch_name ||
            fallback.schoolBranchName ||
            fallback.branch?.name ||
            ""
        );
        const fallbackAllowed =
          resolved === "owner" ||
          ((resolved === "cashier" ||
            (resolved === "manager" && capabilities.includes("cashier"))) &&
            Boolean(fallbackBranchId));
        setHasAccess(fallbackAllowed);
        if (fallback.school_id || fallback.business_school_id) {
          const sid = fallback.school_id || fallback.business_school_id;
          const bid = fallback.school_branch_id || fallback.branch_id || null;
          setPaymentsList(
            readStore<any[]>(scopedCacheKey("payments", sid, bid), [])
          );
          setStudentsList(
            readStore<any[]>(scopedCacheKey("students", sid, bid), [])
          );
          setFeesList(readStore<any[]>(scopedCacheKey("fees", sid, bid), []));
        }
      } else setHasAccess(false);
    } finally {
      setAuthLoading(false);
      setLoading(false);
    }
  }, [profile, updateOfflineCount]);

  syncFnRef.current = syncOfflinePayments;
  useEffect(() => {
    void checkAccess();
    const handleOnline = () => {
      setIsOnline(true);
      void checkAccess().finally(() => {
        window.setTimeout(() => {
          void syncFnRef.current?.();
        }, 300);
      });
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [checkAccess]);

  const handleOpenAddModal = () => {
    setEditingPaymentId(null);
    setModalClassFilter("all");
    setFormData({
      student_id: "",
      fee_id: "",
      amount_paid: "",
      payment_method: "Cash",
      transaction_reference: "",
      payment_date: today(),
      notes: "",
      status: "paid",
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (payment: any) => {
    setEditingPaymentId(payment.id);
    let formattedDate = today();
    if (payment.payment_date_actual)
      formattedDate = payment.payment_date_actual.split("T")[0];
    setFormData({
      student_id: payment.student_id || "",
      fee_id: payment.fee_id || "",
      amount_paid: payment.amount_paid ? String(payment.amount_paid) : "",
      payment_method: payment.payment_method || "Cash",
      transaction_reference: payment.transaction_reference || "",
      payment_date: formattedDate,
      notes: payment.notes || "",
      status: payment.status || "paid",
    });
    setIsModalOpen(true);
  };

  const handleCompleteStatus = async (paymentId: string) => {
    if (!navigator.onLine) {
      addToast("Internet connection required to update status.", "warning");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase
        .from("student_payments")
        .update({ status: "paid" })
        .eq("id", paymentId);
      if (error) throw error;
      addToast("Status updated to Paid successfully!", "success");
      await fetchPayments(schoolId, schoolBranchId);
    } catch (error: any) {
      addToast(error?.message || "Failed to update status.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !schoolId) return;
    if (!formData.student_id) {
      addToast("Please select a student.", "warning");
      return;
    }
    const amount = Number(formData.amount_paid);
    if (!amount || amount <= 0) {
      addToast("Payment amount must be greater than 0.", "warning");
      return;
    }

    const selectedStudent = studentsList.find(
      (s) => s.id === formData.student_id
    );
    if (!selectedStudent) return;

    const paymentPayload = {
      student_id: formData.student_id,
      fee_id: formData.fee_id || null,
      amount_paid: amount,
      payment_method: formData.payment_method,
      transaction_reference: formData.transaction_reference || null,
      notes: formData.notes || null,
      payment_date_actual: formData.payment_date
        ? `${formData.payment_date}T00:00:00`
        : new Date().toISOString(),
      recorded_by: currentUserId,
      school_branch_id:
        selectedStudent.school_branch_id || schoolBranchId || null,
      status: formData.status,
    };

    setLoading(true);
    try {
      if (editingPaymentId) {
        if (!navigator.onLine) {
          addToast(
            "Editing records requires internet connection.",
            "warning"
          );
          setLoading(false);
          return;
        }
        const { error } = await supabase
          .from("student_payments")
          .update(paymentPayload)
          .eq("id", editingPaymentId);
        if (error) throw error;
        addToast(t.successUpdate, "success");
      } else {
        if (!navigator.onLine) {
          saveToOfflineQueue(paymentPayload);
          const offlineRow = {
            ...paymentPayload,
            id: `offline-${Date.now()}`,
            _offline: true,
            students: selectedStudent,
            school_fees:
              feesList.find((fee) => fee.id === formData.fee_id) || null,
          };
          setPaymentsList((previous) => [offlineRow, ...previous]);
          addToast(t.offlineSaved, "info");
          setIsModalOpen(false);
          setLoading(false);
          return;
        }
        const { error } = await supabase
          .from("student_payments")
          .insert([paymentPayload]);
        if (error) throw error;
        addToast(t.successAdd, "success");
      }

      setIsModalOpen(false);
      setEditingPaymentId(null);
      await fetchPayments(schoolId, schoolBranchId);
    } catch (error: any) {
      addToast(error?.message || "Unable to save payment.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFeeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolId) return;
    if (!feeSetupData.fee_name.trim()) {
      addToast("Fee name is required.", "warning");
      return;
    }
    const amount = Number(feeSetupData.amount);
    if (!amount || amount <= 0) {
      addToast("Fee amount must be greater than 0.", "warning");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("school_fees").insert([
        {
          school_id: schoolId,
          school_branch_id: schoolBranchId || null,
          fee_name: feeSetupData.fee_name.trim(),
          amount,
          academic_year: feeSetupData.academic_year,
          fee_category: feeSetupData.fee_category,
          frequency: feeSetupData.frequency,
          description: feeSetupData.description || null,
          is_active: true,
        },
      ]);
      if (error) throw error;
      addToast(t.successFeeAdd, "success");
      setIsSetupModalOpen(false);
      setFeeSetupData({
        fee_name: "",
        amount: "",
        academic_year: "2026/2027",
        fee_category: "Tuition",
        frequency: "Termly",
        description: "",
      });
      await fetchSchoolFees(schoolId, schoolBranchId);
    } catch (error: any) {
      addToast(error?.message || "Unable to create fee type.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.deleteConfirm)) return;
    if (!navigator.onLine) {
      addToast("Delete requires internet connection.", "warning");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase
        .from("student_payments")
        .delete()
        .eq("id", id);
      if (error) throw error;
      addToast("Payment deleted successfully.", "success");
      await fetchPayments(schoolId, schoolBranchId);
    } catch (error: any) {
      addToast(error?.message || "Unable to delete payment.", "error");
    } finally {
      setLoading(false);
    }
  };

  const classOptions = useMemo(() => {
    const options = new Map<string, string>();
    [
      ...studentsList,
      ...paymentsList.map((payment) => payment.students).filter(Boolean),
    ].forEach((student: any) => {
      const id = String(student?.class_id || student?.class_name || "");
      const name = String(student?.class_name || student?.class?.class_name || "");
      if (id && name) options.set(id, name);
    });
    return Array.from(options.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [studentsList, paymentsList]);

  const filteredPayments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    return paymentsList.filter((payment) => {
      const paymentBranchId =
        payment.school_branch_id || payment.students?.school_branch_id || "";
      if (
        currentRole === "owner" &&
        selectedBranchId !== "all" &&
        paymentBranchId !== selectedBranchId
      )
        return false;
      if (selectedClassFilter !== "all") {
        const studentClassId = String(
          payment.students?.class_id || payment.students?.class_name || ""
        );
        if (studentClassId !== selectedClassFilter) return false;
      }
      if (!search) return true;
      const student = `${payment.students?.first_name || ""} ${
        payment.students?.last_name || ""
      }`.toLowerCase();
      const admission =
        payment.students?.admission_number?.toLowerCase() || "";
      const fee = payment.school_fees?.fee_name?.toLowerCase() || "";
      const reference = payment.transaction_reference?.toLowerCase() || "";
      const className = String(
        payment.students?.class_name || ""
      ).toLowerCase();
      return (
        student.includes(search) ||
        admission.includes(search) ||
        fee.includes(search) ||
        reference.includes(search) ||
        className.includes(search)
      );
    });
  }, [paymentsList, searchTerm, currentRole, selectedBranchId, selectedClassFilter]);

  const totalCollected = useMemo(
    () =>
      paymentsList
        .filter((p) => p.status === "paid")
        .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0),
    [paymentsList]
  );

  const totalPending = useMemo(
    () =>
      paymentsList
        .filter((p) => p.status === "pending")
        .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0),
    [paymentsList]
  );

  const formatMoney = (value: number) =>
    `${value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} ETB`;

  const cardClass = `
    min-w-0 rounded-2xl border p-3.5 sm:p-5 backdrop-blur-xl transition-all duration-300
    ${
      darkMode
        ? "bg-[#111827]/90 border-blue-500/30 glowing-border"
        : "bg-white border-slate-200 shadow-sm"
    }
  `;

  if (!authLoading && !loading && !hasAccess) {
    return (
      <div
        className={`min-h-screen flex items-center justify-center p-4 sm:p-6 ${
          darkMode ? "bg-[#0B1120]" : "bg-[#F8FAFC]"
        }`}
      >
        <div
          className={`max-w-md w-full rounded-3xl border p-6 sm:p-8 text-center animate-fade-in-up ${
            darkMode
              ? "bg-[#111827] border-rose-500/30"
              : "bg-white border-rose-200"
          }`}
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 flex items-center justify-center shadow-[0_0_15px_rgba(244,63,94,0.3)]">
            <ShieldAlert size={32} className="text-rose-500" />
          </div>
          <h2 className="mt-5 text-xl font-black">{t.accessDeniedTitle}</h2>
          <p className="mt-3 text-sm text-slate-400 leading-6">
            {t.accessDeniedDesc}
          </p>
        </div>
      </div>
    );
  }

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

            {/* Stats Grid Skeleton: 2 even on mobile + 3rd card stretched */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-2xl border p-3.5 sm:p-5 ${
                    i === 2 ? "col-span-2 sm:col-span-1" : ""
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
                    className={`mt-2 h-6 sm:h-7 w-24 sm:w-16 rounded-lg ${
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

      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 left-4 sm:left-auto sm:top-5 sm:right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md animate-toast-slide ${
              toast.type === "success"
                ? "bg-emerald-950/90 border-emerald-500/50 text-emerald-300"
                : toast.type === "error"
                ? "bg-rose-950/90 border-rose-500/50 text-rose-300"
                : toast.type === "warning"
                ? "bg-amber-950/90 border-amber-500/50 text-amber-300"
                : "bg-blue-950/90 border-blue-500/50 text-blue-300"
            }`}
          >
            {toast.type === "success" && (
              <CheckCircle2 size={18} className="shrink-0" />
            )}
            {toast.type === "error" && (
              <ShieldAlert size={18} className="shrink-0" />
            )}
            {toast.type === "warning" && (
              <AlertCircle size={18} className="shrink-0" />
            )}
            {toast.type === "info" && <Info size={18} className="shrink-0" />}
            <p className="text-xs font-bold">{toast.message}</p>
          </div>
        ))}
      </div>

      <NetworkSensor />
      {!isOnline && (
        <div className="relative z-10 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-500">
          <WifiOff size={16} className="shrink-0" />
          <span>
            {t.offlineSaved} {offlineCount > 0 && `(${offlineCount})`}
          </span>
        </div>
      )}

          <div
    className={`w-full max-w-none mx-0 px-3 py-4 sm:p-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden ${
         darkMode
            ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
            : "bg-blue-10 border-blue-200"
        }`}
  >
        <div className="w-full max-w-none space-y-4 sm:space-y-6 relative z-10">
          {/* HEADER */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-700/20 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`h-11 w-11 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                  darkMode
                    ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}
              >
                <CreditCard size={22} />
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

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
              {offlineCount > 0 && (
                <button
                  type="button"
                  onClick={syncOfflinePayments}
                  disabled={syncing}
                  className="col-span-2 sm:col-span-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold text-xs sm:text-sm shadow-[0_0_10px_rgba(245,158,11,0.2)] transition-all hover:scale-[1.02]"
                >
                  {syncing ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <WifiOff size={16} />
                  )}
                  <span>
                    {t.offlinePending}: {offlineCount}
                  </span>
                </button>
              )}

              {currentRole === "owner" && (
                <button
                  type="button"
                  onClick={() => {
                    if (!isOnline) {
                      addToast(
                        "Creating fee types requires an internet connection.",
                        "warning"
                      );
                      return;
                    }
                    setIsSetupModalOpen(true);
                  }}
                  className="flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all active:scale-[0.98]"
                >
                  <Settings size={16} className="shrink-0" />
                  <span className="truncate">{t.setupFee}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleOpenAddModal}
                className={`flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all active:scale-[0.98] btn-save ${
                  currentRole !== "owner" ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <PlusCircle size={16} className="shrink-0" />
                <span className="truncate">{t.addPayment}</span>
              </button>
            </div>
          </div>

          {/* STATS: 2 even on mobile + 3rd card stretched (col-span-2 sm:col-span-1) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className={`${cardClass} animate-fade-in-up`}>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                    {t.totalCollected}
                  </p>
                  <h3 className="text-base sm:text-2xl font-black text-emerald-400 mt-2 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)] animate-counting break-all sm:break-normal">
                    {formatMoney(totalCollected)}
                  </h3>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shrink-0">
                  <DollarSign size={18} className="sm:w-6 sm:h-6 text-emerald-400" />
                </div>
              </div>
            </div>

            <div
              className={`${cardClass} animate-fade-in-up`}
              style={{ animationDelay: "0.1s" }}
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                    {t.pendingPayments}
                  </p>
                  <h3 className="text-base sm:text-2xl font-black text-amber-400 mt-2 drop-shadow-[0_0_10px_rgba(251,191,36,0.3)] animate-counting break-all sm:break-normal">
                    {formatMoney(totalPending)}
                  </h3>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 shrink-0">
                  <Clock size={18} className="sm:w-6 sm:h-6 text-amber-400" />
                </div>
              </div>
            </div>

            <div
              className={`${cardClass} col-span-2 sm:col-span-1 animate-fade-in-up`}
              style={{ animationDelay: "0.2s" }}
            >
              <div className="flex items-center sm:items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] sm:text-xs uppercase tracking-wider text-slate-400 font-bold truncate">
                    {t.transactions}
                  </p>
                  <h3 className="text-lg sm:text-2xl font-black text-blue-400 mt-1.5 sm:mt-2 drop-shadow-[0_0_10px_rgba(96,165,250,0.3)] animate-counting">
                    {paymentsList.length.toLocaleString()}
                  </h3>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 shrink-0">
                  <Receipt size={20} className="sm:w-6 sm:h-6 text-blue-400" />
                </div>
              </div>
            </div>
          </div>

          {/* FILTERS: Search, Branch, and Class selectors */}
          <div className={`${cardClass} animate-fade-in-up`}>
            <div className="flex items-center gap-2 mb-3 font-bold text-xs uppercase tracking-wider text-blue-400">
              <Filter size={15} />
              <span>
                {language === "en"
                  ? "Filters"
                  : language === "am"
                  ? "ማጣሪያዎች"
                  : "Shaandhooyin"}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3 items-center">
              <div
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${
                  darkMode
                    ? "bg-[#0F172A] border-slate-700/80 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <Search size={17} className="text-slate-400 shrink-0" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-transparent outline-none text-xs sm:text-sm placeholder:text-slate-500"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="text-slate-400 hover:text-blue-500"
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {currentRole === "owner" ? (
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${
                    darkMode
                      ? "bg-[#0F172A] border-slate-700/80 text-white"
                      : "bg-white border-slate-200 text-slate-900"
                  }`}
                >
                  <option value="all">
                    {language === "en"
                      ? "All branches"
                      : language === "am"
                      ? "ሁሉም ቅርንጫፎች"
                      : "Dhammaan laamaha"}
                  </option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.branch_name ||
                        branch.name ||
                        branch.branch_code ||
                        branch.id}
                    </option>
                  ))}
                </select>
              ) : (
                <div
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold ${
                    darkMode
                      ? "border-slate-700/80 bg-[#0F172A] text-slate-300"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <Building2 size={16} className="text-blue-500 shrink-0" />
                  <span
                    className="truncate"
                    title={assignedBranchName || schoolBranchId || ""}
                  >
                    {assignedBranchName ||
                      (schoolBranchId
                        ? `${
                            language === "en"
                              ? "Branch ID"
                              : language === "am"
                              ? "የቅርንጫፍ መለያ"
                              : "Aqoonsiga laanta"
                          }: ${schoolBranchId.slice(0, 8)}`
                        : language === "en"
                        ? "Branch not found"
                        : language === "am"
                        ? "ቅርንጫፍ አልተገኘም"
                        : "Laanta lama helin")}
                  </span>
                </div>
              )}

              <select
                value={selectedClassFilter}
                onChange={(e) => setSelectedClassFilter(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm outline-none ${
                  darkMode
                    ? "bg-[#0F172A] border-slate-700/80 text-white"
                    : "bg-white border-slate-200 text-slate-900"
                }`}
              >
                <option value="all">
                  {language === "en"
                    ? "All classes"
                    : language === "am"
                    ? "ሁሉም ክፍሎች"
                    : "Dhammaan fasallada"}
                </option>
                {classOptions.map((klass) => (
                  <option key={klass.id} value={klass.id}>
                    {klass.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* MOBILE CARDS (< md) + DESKTOP TABLE (>= md) */}
          <div className={`${cardClass} animate-fade-in-up`}>
            {filteredPayments.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs sm:text-sm">
                {t.noRecords}
              </div>
            ) : (
              <>
                {/* MOBILE VIEW: clean stacked/2-detail cards */}
                <div className="space-y-3 md:hidden">
                  {filteredPayments.map((payment, index) => (
                    <div
                      key={payment.id}
                      className="rounded-2xl border border-blue-500/20 bg-slate-500/5 p-3.5 space-y-3 animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-sm truncate">
                            {payment.students
                              ? `${payment.students.first_name} ${payment.students.last_name}`
                              : "Unknown"}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                            {payment.students?.admission_number || "N/A"}
                            {payment.students?.class_name
                              ? ` · ${payment.students.class_name}`
                              : ""}
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                            payment.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          {payment.status === "paid" ? t.paid : t.pending}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs border-y border-slate-700/20 py-2.5">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase text-slate-400">
                            {t.feeType}
                          </p>
                          <p className="font-semibold truncate mt-0.5">
                            {payment.school_fees?.fee_name || "General Payment"}
                          </p>
                        </div>
                        <div className="text-right min-w-0">
                          <p className="text-[10px] uppercase text-slate-400">
                            {t.amount}
                          </p>
                          <p className="font-black text-blue-400 mt-0.5 truncate">
                            {formatMoney(Number(payment.amount_paid))}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase text-slate-400">
                            {t.paymentMethod}
                          </p>
                          <p className="text-slate-300 mt-0.5">
                            {payment.payment_method || "Cash"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase text-slate-400">
                            {t.date}
                          </p>
                          <p className="text-slate-400 mt-0.5">
                            {payment.payment_date_actual
                              ? new Date(
                                  payment.payment_date_actual
                                ).toLocaleDateString()
                              : "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {payment.status === "pending" && !payment._offline && (
                          <button
                            type="button"
                            title={t.completeStatus}
                            onClick={() => handleCompleteStatus(payment.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold transition-all btn-complete"
                          >
                            <CheckCheck size={14} />
                            <span>{t.completeStatus}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          title="Edit"
                          disabled={Boolean(payment._offline)}
                          onClick={() => handleOpenEditModal(payment)}
                          className="p-2 rounded-xl btn-edit border border-blue-500/30"
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          disabled={Boolean(payment._offline)}
                          onClick={() => handleDelete(payment.id)}
                          className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* DESKTOP / TABLET TABLE VIEW */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-700/30 text-xs uppercase text-slate-400">
                        <th className="p-4">{t.studentName}</th>
                        <th className="p-4">{t.feeType}</th>
                        <th className="p-4">{t.amount}</th>
                        <th className="p-4">{t.paymentMethod}</th>
                        <th className="p-4">{t.date}</th>
                        <th className="p-4">{t.status}</th>
                        <th className="p-4 text-right">{t.actions}</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-700/20">
                      {filteredPayments.map((payment, index) => (
                        <tr
                          key={payment.id}
                          className="hover:bg-blue-500/10 transition-all animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.03}s` }}
                        >
                          <td className="p-4">
                            <div className="font-bold">
                              {payment.students
                                ? `${payment.students.first_name} ${payment.students.last_name}`
                                : "Unknown"}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-1">
                              {payment.students?.admission_number || "N/A"}
                            </div>
                          </td>

                          <td className="p-4">
                            {payment.school_fees?.fee_name || "General Payment"}
                          </td>

                          <td className="p-4 font-black text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.3)]">
                            {formatMoney(Number(payment.amount_paid))}
                          </td>

                          <td className="p-4">
                            <span className="text-xs">
                              {payment.payment_method || "Cash"}
                            </span>
                          </td>

                          <td className="p-4 text-sm text-slate-400">
                            {payment.payment_date_actual
                              ? new Date(
                                  payment.payment_date_actual
                                ).toLocaleDateString()
                              : "N/A"}
                          </td>

                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                payment.status === "paid"
                                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                                  : "bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                              }`}
                            >
                              {payment.status === "paid" ? t.paid : t.pending}
                            </span>
                          </td>

                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {payment.status === "pending" &&
                                !payment._offline && (
                                  <button
                                    type="button"
                                    title={t.completeStatus}
                                    onClick={() =>
                                      handleCompleteStatus(payment.id)
                                    }
                                    className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 transition-all shadow-[0_0_8px_rgba(16,185,129,0.2)] btn-complete"
                                  >
                                    <CheckCheck size={16} />
                                  </button>
                                )}

                              <button
                                type="button"
                                title="Edit"
                                disabled={Boolean(payment._offline)}
                                onClick={() => handleOpenEditModal(payment)}
                                className="p-2 rounded-xl btn-edit border border-blue-500/30 shadow-[0_0_8px_rgba(59,130,246,0.2)]"
                              >
                                <Edit3 size={16} />
                              </button>

                              <button
                                type="button"
                                title="Delete"
                                disabled={Boolean(payment._offline)}
                                onClick={() => handleDelete(payment.id)}
                                className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 transition-all shadow-[0_0_8px_rgba(244,63,94,0.2)]"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
{/* MODALS */}
{isModalOpen &&
  createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center overflow-hidden sm:items-center"
    >
      {/* Overlay wuxuu ka bilaabmayaa dhinaca midig ee sidebar-ka */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in-up lg:left-[240px]"
        onMouseDown={() => setIsModalOpen(false)}
      />

      {/* Modal */}
      <div
        className={`relative z-10 my-auto mx-2 flex max-h-[92dvh] w-full max-w-2xl min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:mx-4 sm:rounded-3xl lg:ml-[240px] lg:translate-x-[12px] ${
          darkMode
            ? "bg-[#111827] border-blue-500/40 shadow-[0_0_30px_rgba(59,130,246,0.3)]"
            : "bg-white border-slate-200"
        }`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-500/15 p-4 pb-3.5 sm:p-6 sm:pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="shrink-0 rounded-xl border border-blue-500/30 bg-blue-500/20 p-2.5">
              <Receipt className="text-blue-400" />
            </div>
           <h2
  className={`truncate text-base font-black sm:text-lg ${
    darkMode ? "text-white" : "text-slate-900"
  }`}
>
  {editingPaymentId ? t.editModalTitle : t.modalTitle}
</h2>
          </div>
           <button
    type="button"
    onClick={() => setIsModalOpen(false)}
    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
      darkMode
        ? "text-white hover:bg-white/10 hover:text-blue-400"
        : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
    }`}
    aria-label="Close modal"
  >
    <X size={20} />
  </button>
        </div>

        <form
          onSubmit={handleSavePayment}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="label">
                {language === "en"
                  ? "Filter by class"
                  : language === "am"
                  ? "በክፍል አጣራ"
                  : "Fasalka ku shaandhee"}
              </label>
              <select
                value={modalClassFilter}
                onChange={(e) => {
                  setModalClassFilter(e.target.value);
                  setFormData((prev) => ({ ...prev, student_id: "" }));
                }}
                className="input"
              >
                <option value="all">
                  {language === "en"
                    ? "All classes"
                    : language === "am"
                    ? "ሁሉም ክፍሎች"
                    : "Dhammaan fasallada"}
                </option>
                {classOptions.map((klass) => (
                  <option key={klass.id} value={klass.id}>
                    {klass.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">{t.studentName}</label>
              <select
                required
                value={formData.student_id}
                onChange={(e) =>
                  setFormData({ ...formData, student_id: e.target.value })
                }
                className="input"
              >
                <option value="">-- {t.selectStudent} --</option>
                {studentsList
                  .filter(
                    (student) =>
                      modalClassFilter === "all" ||
                      String(student.class_id || student.class_name || "") ===
                        modalClassFilter
                  )
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.first_name} {s.last_name}
                      {s.class_name ? ` — ${s.class_name}` : ""} —{" "}
                      {s.admission_number || "No Admission"}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="label">{t.feeType}</label>
              <select
                value={formData.fee_id}
                onChange={(e) => {
                  const fee = feesList.find((f) => f.id === e.target.value);
                  setFormData({
                    ...formData,
                    fee_id: e.target.value,
                    amount_paid: fee
                      ? String(fee.amount)
                      : formData.amount_paid,
                  });
                }}
                className="input"
              >
                <option value="">-- {t.selectFee} --</option>
                {feesList.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fee_name} — {Number(f.amount).toLocaleString()} ETB
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t.amount}</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={formData.amount_paid}
                onChange={(e) =>
                  setFormData({ ...formData, amount_paid: e.target.value })
                }
                className="input"
              />
            </div>

            <div>
              <label className="label">{t.paymentMethod}</label>
              <select
                value={formData.payment_method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment_method: e.target.value,
                  })
                }
                className="input"
              >
                {paymentMethods.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">{t.status}</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as PaymentStatus,
                  })
                }
                className="input"
              >
                <option value="paid">{t.paid}</option>
                <option value="pending">{t.pending}</option>
              </select>
            </div>

            <div>
              <label className="label">{t.date}</label>
              <input
                type="date"
                required
                value={formData.payment_date}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment_date: e.target.value,
                  })
                }
                className="input"
              />
            </div>

            <div>
              <label className="label">{t.transactionReference}</label>
              <input
                value={formData.transaction_reference}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    transaction_reference: e.target.value,
                  })
                }
                className="input"
                placeholder="TXN-2026-0001"
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">{t.notes}</label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="input resize-none"
              />
            </div>
          </div>

          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-500/15 px-4 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-xl bg-slate-500/10 px-5 py-2.5 font-bold text-slate-400 transition hover:bg-slate-500/20"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-save flex items-center gap-2 rounded-xl px-6 py-2.5 font-bold text-white"
            >
              <CheckCircle2 size={17} />
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )}
{/* SETUP MODAL */}
{isSetupModalOpen &&
  createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end justify-center overflow-hidden sm:items-center">

      {/* OVERLAY */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in-up lg:left-[240px]"
        onMouseDown={() => setIsSetupModalOpen(false)}
      />

      {/* MODAL */}
      <div
        className={`relative z-10 my-auto mx-2 flex max-h-[92dvh] w-full max-w-lg min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:mx-4 sm:rounded-3xl lg:ml-[240px] lg:translate-x-[12px] ${
          darkMode
            ? "bg-[#111827] border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
            : "bg-white border-slate-200"
        }`}
        onMouseDown={(e) => e.stopPropagation()}
      >

        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-500/15 p-4 pb-3.5 sm:p-6 sm:pb-4">
          <h2
            className={`flex min-w-0 items-center gap-2 text-base font-black sm:text-lg ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            <Settings className="shrink-0 text-emerald-400" />
            <span className="truncate">{t.setupModalTitle}</span>
          </h2>

          <button
            type="button"
            onClick={() => setIsSetupModalOpen(false)}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
              darkMode
                ? "text-white hover:bg-white/10 hover:text-emerald-400"
                : "text-slate-700 hover:bg-slate-100 hover:text-emerald-600"
            }`}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSaveFeeSetup}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">

            <div>
              <label className="label">{t.feeNameLabel}</label>
              <input
                required
                value={feeSetupData.fee_name}
                onChange={(e) =>
                  setFeeSetupData({
                    ...feeSetupData,
                    fee_name: e.target.value,
                  })
                }
                className="input"
                placeholder="Tuition Fee"
              />
            </div>

            <div>
              <label className="label">{t.amount}</label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={feeSetupData.amount}
                onChange={(e) =>
                  setFeeSetupData({
                    ...feeSetupData,
                    amount: e.target.value,
                  })
                }
                className="input"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label">{t.feeCategory}</label>
                <select
                  value={feeSetupData.fee_category}
                  onChange={(e) =>
                    setFeeSetupData({
                      ...feeSetupData,
                      fee_category: e.target.value,
                    })
                  }
                  className="input"
                >
                  <option>Tuition</option>
                  <option>Registration</option>
                  <option>Transport</option>
                  <option>Uniform</option>
                  <option>Examination</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="label">{t.frequency}</label>
                <select
                  value={feeSetupData.frequency}
                  onChange={(e) =>
                    setFeeSetupData({
                      ...feeSetupData,
                      frequency: e.target.value,
                    })
                  }
                  className="input"
                >
                  <option>Monthly</option>
                  <option>Termly</option>
                  <option>Annually</option>
                  <option>One Time</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">{t.academicYear}</label>
              <input
                required
                value={feeSetupData.academic_year}
                onChange={(e) =>
                  setFeeSetupData({
                    ...feeSetupData,
                    academic_year: e.target.value,
                  })
                }
                className="input"
              />
            </div>

            <div>
              <label className="label">{t.description}</label>
              <textarea
                rows={3}
                value={feeSetupData.description}
                onChange={(e) =>
                  setFeeSetupData({
                    ...feeSetupData,
                    description: e.target.value,
                  })
                }
                className="input resize-none"
              />
            </div>

          </div>

          {/* FOOTER */}
          <div className="flex shrink-0 justify-end gap-3 border-t border-slate-500/15 px-4 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setIsSetupModalOpen(false)}
              className="rounded-xl bg-slate-500/10 px-5 py-2.5 font-bold text-slate-400 transition hover:bg-slate-500/20"
            >
              {t.cancel}
            </button>

            <button
              disabled={loading}
              type="submit"
              className="btn-save rounded-xl px-6 py-2.5 font-bold text-white"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )}

        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
            animation: fadeInUp 0.4s ease-out forwards;
          }

          @keyframes toastSlide {
            0% { opacity: 0; transform: translateY(-20px) scale(0.95); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-toast-slide {
            animation: toastSlide 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }

          @keyframes countPop {
            0% { transform: scale(0.95); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
          .animate-counting {
            animation: countPop 0.5s ease-out forwards;
          }

          @keyframes glow {
            0% { box-shadow: 0 0 8px rgba(59, 130, 246, 0.4); }
            50% { box-shadow: 0 0 22px rgba(59, 130, 246, 0.85); }
            100% { box-shadow: 0 0 8px rgba(59, 130, 246, 0.4); }
          }
          .glowing-blue {
            animation: glow 2.5s infinite ease-in-out;
          }

          .glowing-border {
            box-shadow: 0 0 15px rgba(59, 130, 246, 0.15);
            border-color: rgba(59, 130, 246, 0.35);
          }

          .btn-edit {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            background: rgba(59, 130, 246, 0.15);
            color: #60a5fa;
          }
          .btn-edit:hover {
            background: #3b82f6;
            color: white;
            transform: scale(1.1);
            box-shadow: 0 0 15px rgba(59, 130, 246, 0.6);
          }

          .btn-save {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            background: #3b82f6;
            box-shadow: 0 0 15px rgba(59, 130, 246, 0.3);
          }
          .btn-save:hover {
            background: #2563eb;
            transform: translateY(-2px);
            box-shadow: 0 6px 22px rgba(59, 130, 246, 0.65);
          }

          .btn-complete {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .btn-complete:hover {
            transform: scale(1.1);
            box-shadow: 0 0 15px rgba(16, 185, 129, 0.7);
          }

          .label {
            display: block;
            margin-bottom: 6px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            color: #94a3b8;
          }

          .input {
            width: 100%;
            padding: 11px 13px;
            border-radius: 12px;
            border: 1px solid ${darkMode ? "#334155" : "#e2e8f0"};
            outline: none;
            background: ${darkMode ? "#1f2937" : "#f8fafc"};
            color: ${darkMode ? "#fff" : "#0f172a"};
            font-size: 13px;
            transition: all 0.2s ease;
          }
          .input:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 12px rgba(59,130,246,0.35);
          }
        `}</style>
      </div>
    </div>
  );
}