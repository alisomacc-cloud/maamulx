import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Search,
  Receipt,
  Wallet,
  TrendingDown,
  Pencil,
  Trash2,
  X,
  Building2,
  RefreshCw,
  CalendarDays,
  Filter,
  Clock,
  AlertCircle,
  WifiOff,
  Tag,
  Save,
  CreditCard,
} from "lucide-react";

import { supabase } from "../lib/supabase";
import { useApp } from "../contexts/appContext";
import { useAuthStore } from "../lib/authStore";
import { addToSyncQueue } from "../offline/syncQueue";

import { NetworkSensor } from "../components/common/NetworkSensor";
import CalendarDatePicker from "../components/CalendarDatePicker";

/* =========================================================
   TYPES
========================================================= */

type ExpenseStatus = "paid" | "pending" | "cancelled";

interface ExpenseCategory {
  id: string;
  school_id: string;
  name: string;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
  offline?: boolean;
}

interface Expense {
  id: string;
  school_id: string;
  school_branch_id: string | null;
  category_id: string | null;
  expense_title: string;
  description?: string | null;
  amount: number;
  expense_date: string;
  payment_method: string;
  transaction_reference?: string | null;
  status: ExpenseStatus;
  receipt_url?: string | null;
  recorded_by?: string | null;
  created_at?: string;
  category?: ExpenseCategory | null;
  offline?: boolean;
}

interface Branch {
  id: string;
  branch_name: string;
}

interface StaffProfile {
  id: string;
  first_name?: string | null;
  second_name?: string | null;
  last_name?: string | null;
  job_title?: string | null;
  salary: number;
  salary_currency?: string | null;
  school_branch_id?: string | null;
  employee_number?: string | null;
  staff_role?: string | null;
  status?: string | null;
  is_archived?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const EXPENSE_CACHE_KEY = "maamulx_school_expenses_cache_v1";
const CATEGORY_CACHE_KEY = "maamulx_school_expense_categories_cache_v1";

const DEFAULT_CATEGORIES = [
  "Salaries",
  "Stationery",
  "Electricity",
  "Water",
  "Rent",
  "Repairs",
  "Transport",
  "Internet",
  "Cleaning",
  "Other",
];

const PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "Mobile Banking",
  "eBirr",
  "Other",
];

const today = () => new Date().toISOString().slice(0, 10);
const getLocalToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-ET", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const makeId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

/* =========================================================
   COMPONENT
========================================================= */

export function ExpensePage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  const { darkMode, language } = useApp();
  const isDark = Boolean(darkMode);
  const { profile } = useAuthStore();

  const t = (so: string, en: string, am: string) => {
    if (language === "am") return am;
    if (language === "en") return en;
    return so;
  };

  /* -------------------------------------------------------
     USER / ROLE SCOPE
  ------------------------------------------------------- */

  const user = profile as any;

  const userId = user?.id || null;
  const schoolId = user?.school_id || null;

  const profileRole = Array.isArray(user?.roles)
    ? user.roles[0]?.name
    : user?.roles?.name || user?.role?.name || user?.role_name;

  const roleName = String(profileRole || "")
    .toLowerCase()
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  const isOwner = roleName === "owner" || roleName === "school owner";

  const isCashier = roleName === "cashier";
  const isManager = roleName === "manager";

  const managerCapabilities = user?.manager_capabilities || {};

  const hasCashierCapability = managerCapabilities.cashier === true;

  const canAccess = isOwner || isCashier || (isManager && hasCashierCapability);

  const assignedBranchId = user?.school_branch_id || null;

  /* -------------------------------------------------------
     STATE
  ------------------------------------------------------- */

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);

  const [saving, setSaving] = useState(false);
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [calendarType, setCalendarType] = useState<"ethiopian" | "gregorian">(
    "ethiopian"
  );

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSalaryBatchModal, setShowSalaryBatchModal] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<
    Record<string, boolean>
  >({});
  const [salaryMonth, setSalaryMonth] = useState(() =>
    getLocalToday().slice(0, 7)
  );
  const [salaryUndoId, setSalaryUndoId] = useState<string | null>(null);
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<
    Record<string, boolean>
  >({});
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    tone: "warning" | "danger";
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  const [form, setForm] = useState({
    expense_title: "",
    category_id: "",
    amount: "",
    expense_date: today(),
    payment_method: "Cash",
    transaction_reference: "",
    description: "",
    status: "paid" as ExpenseStatus,
    school_branch_id: "",
  });

  const [error, setError] = useState("");

  // A staff member is hidden from this month's batch list once a paid salary
  // expense exists. transaction_reference is the durable staff/month key;
  // the title check also recognizes salary records created by older versions.
  const paidSalaryStaffIds = useMemo(() => {
    const paidIds = new Set<string>();
    const paidLegacyTitles = expenses
      .filter((expense) => expense.status === "paid")
      .filter(
        (expense) =>
          expense.expense_title?.startsWith("Staff Salary:") &&
          expense.expense_title?.includes(`(${salaryMonth})`)
      )
      .map((expense) => expense.expense_title.toLowerCase());

    expenses.forEach((expense) => {
      if (expense.status !== "paid") return;
      const ref = String(expense.transaction_reference || "");
      const prefix = `STAFF-SALARY:${salaryMonth}:`;
      if (ref.startsWith(prefix)) paidIds.add(ref.slice(prefix.length));
    });

    staffList.forEach((staff) => {
      const fullName = [staff.first_name, staff.second_name, staff.last_name]
        .filter(Boolean)
        .join(" ")
        .trim()
        .toLowerCase();
      const legacyTitle = `staff salary: ${fullName} (${salaryMonth})`.toLowerCase();
      const legacyShortName = [staff.first_name, staff.last_name]
        .filter(Boolean)
        .join(" ")
        .trim()
        .toLowerCase();
      const legacyShortTitle = `staff salary: ${legacyShortName} (${salaryMonth})`;
      if (
        paidLegacyTitles.includes(legacyTitle) ||
        paidLegacyTitles.includes(legacyShortTitle)
      ) {
        paidIds.add(staff.id);
      }
    });

    return paidIds;
  }, [expenses, salaryMonth, staffList]);

  const eligibleSalaryStaff = useMemo(
    () => staffList.filter((staff) => !paidSalaryStaffIds.has(staff.id)),
    [staffList, paidSalaryStaffIds]
  );

  const paidSalaryExpenses = useMemo(() => {
    const monthStart = `${salaryMonth}-01`;
    const [year, month] = salaryMonth.split("-").map(Number);
    const nextMonth = `${new Date(year, month, 1).getFullYear()}-${String(
      new Date(year, month, 1).getMonth() + 1
    ).padStart(2, "0")}-01`;

    return expenses.filter((expense) => {
      if (expense.status !== "paid") return false;
      const reference = String(expense.transaction_reference || "");
      const isReferenceSalary = reference.startsWith(
        `STAFF-SALARY:${salaryMonth}:`
      );
      const title = String(expense.expense_title || "").toLowerCase();
      const isLegacySalary =
        title.startsWith("staff salary:") && title.includes(`(${salaryMonth})`);
      const inMonth =
        expense.expense_date >= monthStart && expense.expense_date < nextMonth;
      return isReferenceSalary || (isLegacySalary && inMonth);
    });
  }, [expenses, salaryMonth]);

  useEffect(() => {
    const next: Record<string, boolean> = {};
    eligibleSalaryStaff.forEach((staff) => {
      next[staff.id] = true;
    });
    setSelectedStaffIds(next);
  }, [eligibleSalaryStaff]);

  /* -------------------------------------------------------
     THEME
  ------------------------------------------------------- */

  const pageBg = isDark ? "bg-slate-950" : "bg-slate-50";
  const panelBg = isDark
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200";
  const textMain = isDark ? "text-white" : "text-slate-900";
  const textMuted = isDark ? "text-slate-400" : "text-slate-500";
  const inputClass = isDark
    ? "bg-slate-950 border-slate-700 text-white placeholder:text-slate-500"
    : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400";

  /* -------------------------------------------------------
     CACHE
  ------------------------------------------------------- */

  const readCache = useCallback(() => {
    if (!schoolId) return;

    try {
      const expenseRaw = localStorage.getItem(EXPENSE_CACHE_KEY);
      const categoryRaw = localStorage.getItem(CATEGORY_CACHE_KEY);

      if (expenseRaw) {
        const parsed = JSON.parse(expenseRaw);
        const scoped = Array.isArray(parsed)
          ? parsed.filter((x: Expense) => x.school_id === schoolId)
          : [];
        setExpenses(scoped);
      }

      if (categoryRaw) {
        const parsed = JSON.parse(categoryRaw);
        const scoped = Array.isArray(parsed)
          ? parsed.filter((x: ExpenseCategory) => x.school_id === schoolId)
          : [];
        setCategories(scoped);
      }
    } catch (err) {
      console.error("Expense cache read error:", err);
    }
  }, [schoolId]);

  const saveExpenseCache = useCallback(
    (items: Expense[]) => {
      if (!schoolId) return;

      try {
        const oldRaw = localStorage.getItem(EXPENSE_CACHE_KEY);
        const oldItems = oldRaw ? JSON.parse(oldRaw) : [];

        const otherSchools = Array.isArray(oldItems)
          ? oldItems.filter((x: Expense) => x.school_id !== schoolId)
          : [];

        localStorage.setItem(
          EXPENSE_CACHE_KEY,
          JSON.stringify([...otherSchools, ...items])
        );
      } catch (err) {
        console.error("Expense cache save error:", err);
      }
    },
    [schoolId]
  );

  const saveCategoryCache = useCallback(
    (items: ExpenseCategory[]) => {
      if (!schoolId) return;

      try {
        const oldRaw = localStorage.getItem(CATEGORY_CACHE_KEY);
        const oldItems = oldRaw ? JSON.parse(oldRaw) : [];

        const otherSchools = Array.isArray(oldItems)
          ? oldItems.filter((x: ExpenseCategory) => x.school_id !== schoolId)
          : [];

        localStorage.setItem(
          CATEGORY_CACHE_KEY,
          JSON.stringify([...otherSchools, ...items])
        );
      } catch (err) {
        console.error("Category cache save error:", err);
      }
    },
    [schoolId]
  );

  /* -------------------------------------------------------
     NETWORK STATUS
  ------------------------------------------------------- */

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  /* -------------------------------------------------------
     FETCH DATA
  ------------------------------------------------------- */

  const fetchData = useCallback(async () => {
    if (!schoolId) {
      setLoading(false);
      setAuthLoading(false);
      return;
    }

    if (!navigator.onLine) {
      readCache();
      setLoading(false);
      setAuthLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data: settingsData, error: settingsError } = await supabase
        .from("school_settings")
        .select("calendar_system, calendar_type")
        .eq("school_id", schoolId)
        .maybeSingle();

      if (settingsError) {
        console.warn("Could not load school calendar settings:", settingsError);
      }

      const configuredCalendar = String(
        settingsData?.calendar_system || settingsData?.calendar_type || ""
      ).toLowerCase();
      const resolvedCalendarType: "ethiopian" | "gregorian" =
        configuredCalendar.includes("gregorian") ||
        configuredCalendar.includes("gre")
          ? "gregorian"
          : "ethiopian";
      setCalendarType(resolvedCalendarType);

      let expenseQuery = supabase
        .from("school_expenses")
        .select("*")
        .eq("school_id", schoolId)
        .order("expense_date", { ascending: false });

      const categoryQuery = supabase
        .from("expense_categories")
        .select("*")
        .eq("school_id", schoolId)
        .order("name");

      const branchQuery = supabase
        .from("school_branches")
        .select("id, branch_name")
        .eq("school_id", schoolId)
        .order("branch_name");

      if (!isOwner && assignedBranchId) {
        expenseQuery = expenseQuery.or(
          `school_branch_id.eq.${assignedBranchId},school_branch_id.is.null`
        );
      }

      const [expenseResult, categoryResult, branchResult, staffResponse] =
        await Promise.all([
          expenseQuery,
          categoryQuery,
          branchQuery,
          supabase.functions.invoke("create-school-staff", {
            body: {
              action: "list_staff",
              school_id: schoolId,
              role: isOwner ? "owner" : roleName,
              school_branch_id: !isOwner ? assignedBranchId : null,
            },
          }),
        ]);

      if (expenseResult.error) throw expenseResult.error;
      if (categoryResult.error) throw categoryResult.error;
      if (branchResult.error) throw branchResult.error;
      if (staffResponse.error) throw staffResponse.error;
      if (!staffResponse.data?.success) {
        throw new Error(
          staffResponse.data?.message ||
            "Unable to load staff from Staff Management."
        );
      }

      const fetchedExpenses = (expenseResult.data || []) as Expense[];
      const fetchedCategories = (categoryResult.data || []) as ExpenseCategory[];
      const fetchedStaff = ((staffResponse.data?.profiles ||
        []) as StaffProfile[])
        .filter(
          (staff) =>
            !staff.is_archived &&
            String(staff.status || "").toLowerCase() === "active" &&
            (isOwner ||
              !assignedBranchId ||
              staff.school_branch_id === assignedBranchId)
        )
        .sort((a, b) =>
          String(a.first_name || "").localeCompare(String(b.first_name || ""))
        );

      setExpenses(fetchedExpenses);
      setCategories(fetchedCategories);
      setBranches((branchResult.data || []) as Branch[]);
      setStaffList(fetchedStaff);

      saveExpenseCache(fetchedExpenses);
      saveCategoryCache(fetchedCategories);
    } catch (err: any) {
      console.error("Expense fetch error:", err);

      readCache();

      setError(
        t(
          "Xogta internet-ka lagama soo qaadi karin. Cache ayaa la isticmaalayaa.",
          "Could not fetch online data. Cached data is being used.",
          "መረጃው ከኢንተርኔት ማምጣት አልተቻለም። የተቀመጠው መረጃ እየተጠቀመ ነው።"
        )
      );
    } finally {
      setLoading(false);
      setAuthLoading(false);
    }
  }, [
    schoolId,
    isOwner,
    assignedBranchId,
    readCache,
    saveExpenseCache,
    saveCategoryCache,
    language,
    roleName,
  ]);

  useEffect(() => {
    readCache();
    fetchData();
  }, [readCache, fetchData]);

  /* -------------------------------------------------------
     BATCH APPROVE STAFF SALARIES
  ------------------------------------------------------- */

  const handleBatchApproveSalaries = async () => {
    if (!schoolId || !userId) {
      setError("User ama School ID lama helin.");
      return;
    }

    const selectedStaff = eligibleSalaryStaff.filter(
      (staff) => selectedStaffIds[staff.id] && Number(staff.salary) > 0
    );

    if (selectedStaff.length === 0) {
      setError(
        t(
          "Fadlan xulo ugu yaraan hal staff oo aan bishan mushahar qaadan.",
          "Select at least one unpaid staff member with a valid salary.",
          "እባክዎ በዚህ ወር ያልተከፈለውን ቢያንስ አንድ ሰራተኛ ይምረጡ።"
        )
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      if (online && navigator.onLine) {
        const monthStart = `${salaryMonth}-01`;
        const [year, month] = salaryMonth.split("-").map(Number);
        const nextMonthDate = new Date(year, month, 1);
        const nextMonth = `${nextMonthDate.getFullYear()}-${String(
          nextMonthDate.getMonth() + 1
        ).padStart(2, "0")}-01`;
        const { data: monthExpenses, error: monthExpenseError } = await supabase
          .from("school_expenses")
          .select("*")
          .eq("school_id", schoolId)
          .eq("status", "paid")
          .gte("expense_date", monthStart)
          .lt("expense_date", nextMonth);

        if (monthExpenseError) throw monthExpenseError;

        const freshMonthExpenses = (monthExpenses || []) as Expense[];
        const mergedExpenses = [
          ...freshMonthExpenses,
          ...expenses.filter(
            (expense) => !freshMonthExpenses.some((fresh) => fresh.id === expense.id)
          ),
        ];
        setExpenses(mergedExpenses);
        saveExpenseCache(mergedExpenses);

        const alreadyPaid = new Set<string>();
        freshMonthExpenses.forEach((expense) => {
          const ref = String(expense.transaction_reference || "");
          const prefix = `STAFF-SALARY:${salaryMonth}:`;
          if (expense.status === "paid" && ref.startsWith(prefix)) {
            alreadyPaid.add(ref.slice(prefix.length));
          }
        });
        selectedStaff.forEach((staff) => {
          const fullName = [staff.first_name, staff.second_name, staff.last_name]
            .filter(Boolean)
            .join(" ")
            .trim()
            .toLowerCase();
          const legacyTitle = `staff salary: ${fullName} (${salaryMonth})`;
          if (
            freshMonthExpenses.some(
              (expense) =>
                expense.status === "paid" &&
                String(expense.expense_title || "").toLowerCase() ===
                  legacyTitle
            )
          ) {
            alreadyPaid.add(staff.id);
          }
        });

        if (alreadyPaid.size > 0) {
          setError(
            t(
              "Qaar ka mid ah staff-ka waxaa mushaharkooda la bixiyey intii aad modal-ka ku jirtay. Liiska waa la cusboonaysiiyey; fadlan dib u eeg.",
              "Some selected staff were paid while this modal was open. The list has been refreshed; review it before continuing.",
              "ይህ መስኮት ክፍት ሳለ ለአንዳንድ ሰራተኞች ተከፍሏል። ዝርዝሩ ታድሷል፤ እንደገና ይመልከቱ።"
            )
          );
          return;
        }
      }

      let salaryCategory = categories.find(
        (category) =>
          category.is_active && /salary|salaries|mushahar/i.test(category.name)
      );

      if (!salaryCategory) {
        const categoryPayload = {
          school_id: schoolId,
          name: "Staff Salaries",
          description: "Monthly salaries paid to school staff",
          is_active: true,
          created_by: userId,
        };

        if (online && navigator.onLine) {
          const { data: createdCategory, error: categoryError } = await supabase
            .from("expense_categories")
            .insert(categoryPayload)
            .select()
            .single();
          if (categoryError) throw categoryError;
          salaryCategory = createdCategory as ExpenseCategory;
        } else {
          salaryCategory = {
            id: makeId(),
            ...categoryPayload,
            created_at: new Date().toISOString(),
            offline: true,
          } as ExpenseCategory;
          await addToSyncQueue({
            entity: "expense_categories",
            recordId: salaryCategory.id,
            schoolId,
            branchId: assignedBranchId || null,
            operation: "create",
            payload: { id: salaryCategory.id, ...categoryPayload },
          });
        }

        const updatedCategories = [...categories, salaryCategory];
        setCategories(updatedCategories);
        saveCategoryCache(updatedCategories);
      }

      const categoryId = salaryCategory?.id;
      if (!categoryId)
        throw new Error("Salary expense category could not be prepared.");

      const newExpenses = selectedStaff.map((staff) => {
        const staffName = [staff.first_name, staff.second_name, staff.last_name]
          .filter(Boolean)
          .join(" ")
          .trim();
        return {
          school_id: schoolId,
          school_branch_id: staff.school_branch_id || assignedBranchId || null,
          category_id: categoryId,
          expense_title: `Staff Salary: ${staffName} (${salaryMonth})`,
          description: `Monthly staff salary payment for ${staffName}; salary month ${salaryMonth}.`,
          amount: Number(staff.salary),
          expense_date: `${salaryMonth}-01`,
          payment_method: "Cash",
          transaction_reference: `STAFF-SALARY:${salaryMonth}:${staff.id}`,
          status: "paid" as ExpenseStatus,
          recorded_by: userId,
          updated_at: new Date().toISOString(),
        };
      });

      if (online && navigator.onLine) {
        const { data, error: insertError } = await supabase
          .from("school_expenses")
          .insert(newExpenses)
          .select();

        if (insertError) throw insertError;

        const updated = [...((data || []) as Expense[]), ...expenses];
        setExpenses(updated);
        saveExpenseCache(updated);
      } else {
        const offlineExpenses: Expense[] = newExpenses.map((item) => ({
          id: makeId(),
          ...item,
          created_at: new Date().toISOString(),
          offline: true,
        }));

        for (const expense of offlineExpenses) {
          await addToSyncQueue({
            entity: "school_expenses",
            recordId: expense.id,
            schoolId,
            branchId: expense.school_branch_id,
            operation: "create",
            payload: expense,
          });
        }

        const updated = [...offlineExpenses, ...expenses];
        setExpenses(updated);
        saveExpenseCache(updated);
      }

      setShowSalaryBatchModal(false);
    } catch (err: any) {
      console.error("Batch salary approval error:", err);
      setError(err?.message || "Mushaaraadka lama ansixin karin.");
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------------------------------
     UNDO AN ACCIDENTAL SALARY PAYMENT
  ------------------------------------------------------- */

  const undoSalaryPayment = async (expense: Expense) => {
    if (!schoolId || !userId || expense.status !== "paid") return;

    setConfirmDialog({
      title: t(
        "Ka noqo bixinta mushaharka",
        "Undo salary payment",
        "የደመወዝ ክፍያን መመለስ"
      ),
      message: t(
        `Ma hubtaa inaad ka noqonayso ${expense.expense_title}? Lacagta waxaa laga jarayaa wadarta Paid, diiwaankana Cancelled ayaa laga dhigayaa.`,
        `Reverse ${expense.expense_title}? Its amount will be removed from Total Paid and the record will be marked Cancelled.`,
        `${expense.expense_title} ክፍያን መመለስ ይፈልጋሉ? መጠኑ ከጠቅላላ የተከፈለ ይቀነሳል፣ መዝገቡም Cancelled ይሆናል።`
      ),
      confirmLabel: t("Haa, ka noqo", "Yes, reverse payment", "አዎ፣ መልስ"),
      tone: "warning",
      onConfirm: async () => {
        setConfirmDialog(null);
        await performUndoSalaryPayment(expense);
      },
    });
  };

  const performUndoSalaryPayment = async (expense: Expense) => {
    setSalaryUndoId(expense.id);
    setError("");
    try {
      const auditNote = `Payment reversed by ${userId} on ${new Date().toISOString()}. Original salary month: ${salaryMonth}.`;
      const nextDescription = [expense.description, auditNote]
        .filter(Boolean)
        .join("\n\n");
      const payload = {
        status: "cancelled" as ExpenseStatus,
        description: nextDescription,
        updated_at: new Date().toISOString(),
      };

      if (expense.offline || !navigator.onLine) {
        await addToSyncQueue({
          entity: "school_expenses",
          recordId: expense.id,
          schoolId,
          branchId: expense.school_branch_id,
          operation: "update",
          payload: { ...expense, ...payload, offline: true },
        });
      } else {
        const { error: updateError } = await supabase
          .from("school_expenses")
          .update(payload)
          .eq("id", expense.id)
          .eq("school_id", schoolId);
        if (updateError) throw updateError;
      }

      const updated = expenses.map((item) =>
        item.id === expense.id
          ? { ...item, ...payload, offline: expense.offline || false }
          : item
      );
      setExpenses(updated);
      saveExpenseCache(updated);
    } catch (err: any) {
      console.error("Undo salary payment error:", err);
      setError(
        err?.message ||
          t(
            "Ka noqoshada mushaharka way fashilantay.",
            "Could not reverse salary payment.",
            "የደመወዝ ክፍያውን መመለስ አልተቻለም።"
          )
      );
    } finally {
      setSalaryUndoId(null);
    }
  };

  /* -------------------------------------------------------
     FILTERED DATA
  ------------------------------------------------------- */

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        expense.expense_title.toLowerCase().includes(searchText) ||
        String(expense.transaction_reference || "")
          .toLowerCase()
          .includes(searchText) ||
        String(expense.description || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "all" || expense.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || expense.category_id === categoryFilter;

      const matchesBranch =
        branchFilter === "all" || expense.school_branch_id === branchFilter;

      const matchesFrom = !dateFrom || expense.expense_date >= dateFrom;

      const matchesTo = !dateTo || expense.expense_date <= dateTo;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesBranch &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [
    expenses,
    search,
    statusFilter,
    categoryFilter,
    branchFilter,
    dateFrom,
    dateTo,
  ]);

  /* -------------------------------------------------------
     SUMMARY
  ------------------------------------------------------- */

  const totalPaid = filteredExpenses
    .filter((x) => x.status === "paid")
    .reduce((sum, x) => sum + Number(x.amount || 0), 0);

  const totalPending = filteredExpenses
    .filter((x) => x.status === "pending")
    .reduce((sum, x) => sum + Number(x.amount || 0), 0);

  const totalCancelled = filteredExpenses
    .filter((x) => x.status === "cancelled")
    .reduce((sum, x) => sum + Number(x.amount || 0), 0);

  const transactionCount = filteredExpenses.filter(
    (x) => x.status !== "cancelled"
  ).length;

  /* -------------------------------------------------------
     FORM HELPERS
  ------------------------------------------------------- */

  const resetForm = () => {
    setForm({
      expense_title: "",
      category_id: "",
      amount: "",
      expense_date: today(),
      payment_method: "Cash",
      transaction_reference: "",
      description: "",
      status: "paid",
      school_branch_id: isOwner ? "" : String(assignedBranchId || ""),
    });
    setEditingExpense(null);
    setError("");
  };

  const openNewExpense = () => {
    resetForm();
    setShowExpenseModal(true);
  };

  const openEditExpense = (expense: Expense) => {
    setEditingExpense(expense);

    setForm({
      expense_title: expense.expense_title || "",
      category_id: expense.category_id || "",
      amount: String(expense.amount || ""),
      expense_date: expense.expense_date || today(),
      payment_method: expense.payment_method || "Cash",
      transaction_reference: expense.transaction_reference || "",
      description: expense.description || "",
      status: expense.status,
      school_branch_id: expense.school_branch_id || "",
    });

    setError("");
    setShowExpenseModal(true);
  };

  /* -------------------------------------------------------
     SAVE EXPENSE
  ------------------------------------------------------- */

  const saveExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!schoolId || !userId) {
      setError("User ama School ID lama helin.");
      return;
    }

    const amount = Number(form.amount);

    if (!form.expense_title.trim()) {
      setError(
        t(
          "Fadlan geli magaca kharashka.",
          "Enter expense title.",
          "የወጪውን ስም ያስገቡ።"
        )
      );
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError(
        t(
          "Lacag sax ah geli.",
          "Enter a valid amount.",
          "ትክክለኛ መጠን ያስገቡ።"
        )
      );
      return;
    }

    if (!form.expense_date) {
      setError(t("Taariikh dooro.", "Select a date.", "ቀን ይምረጡ።"));
      return;
    }

    const branchId = isOwner
      ? form.school_branch_id || null
      : assignedBranchId || null;

    const payload = {
      school_id: schoolId,
      school_branch_id: branchId,
      category_id: form.category_id || null,
      expense_title: form.expense_title.trim(),
      description: form.description.trim() || null,
      amount,
      expense_date: form.expense_date,
      payment_method: form.payment_method,
      transaction_reference: form.transaction_reference.trim() || null,
      status: form.status,
      recorded_by: userId,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);
    setError("");

    try {
      if (online && navigator.onLine) {
        if (editingExpense && !editingExpense.offline) {
          const { error: updateError } = await supabase
            .from("school_expenses")
            .update(payload)
            .eq("id", editingExpense.id)
            .eq("school_id", schoolId);

          if (updateError) throw updateError;

          const updated = expenses.map((item) =>
            item.id === editingExpense.id
              ? { ...item, ...payload, offline: false }
              : item
          );

          setExpenses(updated);
          saveExpenseCache(updated);
        } else if (editingExpense?.offline) {
          const updatedPayload = {
            ...editingExpense,
            ...payload,
            offline: true,
          };

          await addToSyncQueue({
            entity: "school_expenses",
            recordId: editingExpense.id,
            schoolId,
            branchId,
            operation: "update",
            payload: updatedPayload,
          });

          const updated = expenses.map((item) =>
            item.id === editingExpense.id ? updatedPayload : item
          );

          setExpenses(updated);
          saveExpenseCache(updated);
        } else {
          const { data, error: insertError } = await supabase
            .from("school_expenses")
            .insert(payload)
            .select()
            .single();

          if (insertError) throw insertError;

          const updated = [data as Expense, ...expenses];
          setExpenses(updated);
          saveExpenseCache(updated);
        }
      } else {
        const id = editingExpense?.id || makeId();

        const offlineExpense: Expense = {
          id,
          ...payload,
          created_at: editingExpense?.created_at || new Date().toISOString(),
          offline: true,
        };

        await addToSyncQueue({
          entity: "school_expenses",
          recordId: id,
          schoolId,
          branchId,
          operation: editingExpense ? "update" : "create",
          payload: offlineExpense,
        });

        const updated = editingExpense
          ? expenses.map((item) => (item.id === id ? offlineExpense : item))
          : [offlineExpense, ...expenses];

        setExpenses(updated);
        saveExpenseCache(updated);
      }

      setShowExpenseModal(false);
      resetForm();
    } catch (err: any) {
      console.error("Save expense error:", err);
      setError(
        err?.message ||
          t(
            "Kharashka lama kaydin.",
            "Could not save expense.",
            "ወጪውን ማስቀመጥ አልተቻለም።"
          )
      );
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------------------------------
     DELETE EXPENSE
  ------------------------------------------------------- */

  const deleteExpense = async (expense: Expense) => {
    setConfirmDialog({
      title: t("Tirtir kharashka", "Delete expense", "ወጪን ሰርዝ"),
      message: t(
        "Ma hubtaa inaad tirtirayso kharashkan?",
        "Are you sure you want to delete this expense?",
        "ይህን ወጪ ማጥፋት እርግጠኛ ነዎት?"
      ),
      confirmLabel: t("Haa, tirtir", "Delete", "ሰርዝ"),
      tone: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        await deleteExpenses([expense]);
      },
    });
  };

  const deleteExpenses = async (items: Expense[]) => {
    if (!items.length || !schoolId) return;
    setSaving(true);
    setError("");
    try {
      const onlineItems = items.filter(
        (item) => !item.offline && navigator.onLine
      );
      const offlineItems = items.filter(
        (item) => item.offline || !navigator.onLine
      );

      for (const expense of offlineItems) {
        await addToSyncQueue({
          entity: "school_expenses",
          recordId: expense.id,
          schoolId,
          branchId: expense.school_branch_id,
          operation: "delete",
          payload: { id: expense.id, school_id: schoolId },
        });
      }

      if (onlineItems.length) {
        const ids = onlineItems.map((item) => item.id);
        const { error: deleteError } = await supabase
          .from("school_expenses")
          .delete()
          .eq("school_id", schoolId)
          .in("id", ids);
        if (deleteError) throw deleteError;
      }

      const removedIds = new Set(items.map((item) => item.id));
      const updated = expenses.filter((item) => !removedIds.has(item.id));
      setExpenses(updated);
      saveExpenseCache(updated);
      setSelectedExpenseIds((prev) => {
        const next = { ...prev };
        removedIds.forEach((id) => delete next[id]);
        return next;
      });
    } catch (err: any) {
      console.error("Delete expenses error:", err);
      setError(err?.message || "Expense could not be deleted.");
    } finally {
      setSaving(false);
    }
  };

  const selectedExpenses = filteredExpenses.filter(
    (expense) => selectedExpenseIds[expense.id]
  );
  const allFilteredExpensesSelected =
    filteredExpenses.length > 0 &&
    filteredExpenses.every((expense) => selectedExpenseIds[expense.id]);

  const confirmDeleteSelectedExpenses = () => {
    if (!selectedExpenses.length) return;
    setConfirmDialog({
      title: t(
        "Tirtir kharashaadka la doortay",
        "Delete selected expenses",
        "የተመረጡ ወጪዎችን ሰርዝ"
      ),
      message: t(
        `Ma hubtaa inaad tirtirayso ${selectedExpenses.length} kharash? Hawshan dib looma celin karo.`,
        `Delete ${selectedExpenses.length} selected expense record(s)? This action cannot be undone.`,
        `${selectedExpenses.length} የተመረጡ ወጪዎችን መሰረዝ ይፈልጋሉ? ይህ ተግባር መመለስ አይቻልም።`
      ),
      confirmLabel: t("Dhammaan tirtir", "Delete selected", "የተመረጡትን ሰርዝ"),
      tone: "danger",
      onConfirm: async () => {
        setConfirmDialog(null);
        await deleteExpenses(selectedExpenses);
      },
    });
  };

  /* -------------------------------------------------------
     CREATE CATEGORY
  ------------------------------------------------------- */

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!schoolId || !userId || !categoryName.trim()) return;

    setSaving(true);
    setError("");

    const category: ExpenseCategory = {
      id: makeId(),
      school_id: schoolId,
      name: categoryName.trim(),
      description: categoryDescription.trim() || null,
      is_active: true,
      created_at: new Date().toISOString(),
      offline: !navigator.onLine,
    };

    try {
      if (navigator.onLine) {
        const { data, error: insertError } = await supabase
          .from("expense_categories")
          .insert({
            school_id: schoolId,
            name: category.name,
            description: category.description,
            is_active: true,
            created_by: userId,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        const updated = [...categories, data as ExpenseCategory];
        setCategories(updated);
        saveCategoryCache(updated);
      } else {
        await addToSyncQueue({
          entity: "expense_categories",
          recordId: category.id,
          schoolId,
          branchId: assignedBranchId || null,
          operation: "create",
          payload: {
            id: category.id,
            school_id: schoolId,
            name: category.name,
            description: category.description,
            is_active: true,
            created_by: userId,
          },
        });

        const updated = [...categories, category];
        setCategories(updated);
        saveCategoryCache(updated);
      }

      setCategoryName("");
      setCategoryDescription("");
      setShowCategoryModal(false);
    } catch (err: any) {
      console.error("Create category error:", err);
      setError(err?.message || "Category could not be created.");
    } finally {
      setSaving(false);
    }
  };

  /* -------------------------------------------------------
     CSV EXPORT
  ------------------------------------------------------- */

  const exportCSV = () => {
    const headers = [
      "Expense",
      "Category",
      "Branch",
      "Amount",
      "Date",
      "Payment Method",
      "Reference",
      "Status",
      "Description",
    ];

    const rows = filteredExpenses.map((expense) => {
      const category = categories.find((x) => x.id === expense.category_id);

      const branch = branches.find((x) => x.id === expense.school_branch_id);

      return [
        expense.expense_title,
        category?.name || "Uncategorized",
        branch?.branch_name || "School-wide",
        expense.amount,
        expense.expense_date,
        expense.payment_method,
        expense.transaction_reference || "",
        expense.status,
        expense.description || "",
      ];
    });

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `maamulx-expenses-${today()}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  /* -------------------------------------------------------
     HELPERS
  ------------------------------------------------------- */

  const categoryLabel = (id: string | null) =>
    categories.find((x) => x.id === id)?.name || "Uncategorized";

  const branchLabel = (id: string | null) =>
    branches.find((x) => x.id === id)?.branch_name ||
    t("Dugsiga oo dhan", "School-wide", "ሙሉ ትምህርት ቤት");

  const statusLabel = (status: ExpenseStatus) => {
    if (status === "paid") return t("La bixiyey", "Paid", "ተከፍሏል");
    if (status === "pending") return t("Sugaya", "Pending", "በመጠባበቅ ላይ");
    return t("La joojiyey", "Cancelled", "ተሰርዟል");
  };

  const statusClass = (status: ExpenseStatus) => {
    if (status === "paid") {
      return isDark
        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
        : "bg-emerald-50 text-emerald-700 border border-emerald-200";
    }

    if (status === "pending") {
      return isDark
        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
        : "bg-amber-50 text-amber-700 border border-amber-200";
    }

    return isDark
      ? "bg-slate-700/60 text-slate-300 border border-slate-600/40"
      : "bg-slate-100 text-slate-600 border border-slate-200";
  };

  if (authLoading || loading) {
    return (
      <div
        className={`min-h-screen overflow-x-hidden ${
          isDark ? "bg-[#0B0F19] text-white" : "bg-slate-50 text-slate-900"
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
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl ${
                    isDark ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div className="space-y-2 min-w-0">
                  <div
                    className={`h-6 sm:h-7 w-44 sm:w-48 rounded-lg ${
                      isDark ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`h-3.5 sm:h-4 w-56 sm:w-72 rounded-md ${
                      isDark ? "bg-white/5" : "bg-slate-100"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3">
                <div
                  className={`h-10 sm:h-11 w-full sm:w-28 rounded-xl ${
                    isDark ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div
                  className={`h-10 sm:h-11 w-full sm:w-32 rounded-xl ${
                    isDark ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={`rounded-2xl border p-3.5 sm:p-5 ${
                    isDark
                      ? "border-white/10 bg-[#151A24]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div
                    className={`mb-3 sm:mb-4 h-9 w-9 sm:h-10 sm:w-10 rounded-xl ${
                      isDark ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`h-3 w-20 rounded ${
                      isDark ? "bg-white/10" : "bg-slate-200"
                    }`}
                  />
                  <div
                    className={`mt-2 h-6 sm:h-7 w-24 sm:w-20 rounded-lg ${
                      isDark ? "bg-white/15" : "bg-slate-300"
                    }`}
                  />
                </div>
              ))}
            </div>

            <div
              className={`h-12 sm:h-14 rounded-2xl border p-1.5 ${
                isDark
                  ? "border-white/10 bg-[#151A24]"
                  : "border-slate-200 bg-white"
              }`}
            />

            <div
              className={`rounded-2xl border p-4 sm:p-6 ${
                isDark
                  ? "border-white/10 bg-[#151A24]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="space-y-3 sm:space-y-4">
                <div
                  className={`h-10 sm:h-11 w-full rounded-xl ${
                    isDark ? "bg-white/10" : "bg-slate-200"
                  }`}
                />
                <div className="space-y-2.5 sm:space-y-3 pt-1 sm:pt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-14 sm:h-16 w-full rounded-xl ${
                        isDark ? "bg-white/5" : "bg-slate-100"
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

  /* -------------------------------------------------------
     ACCESS CHECK
  ------------------------------------------------------- */

  if (!canAccess) {
    return (
      <div className={`min-h-screen ${pageBg} p-4 sm:p-6`}>
        <div className={`rounded-2xl border p-5 sm:p-6 ${panelBg}`}>
          <p className={textMain}>
            You do not have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (!schoolId) {
    return (
      <div className={`min-h-screen ${pageBg} p-4 sm:p-6`}>
        <div className={`rounded-2xl border p-5 sm:p-6 ${panelBg}`}>
          <p className={textMain}>School ID lagama helin profile-ka user-ka.</p>
        </div>
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
<div
  className={`relative min-h-screen w-full min-w-0 transition-colors duration-300 overflow-x-hidden font-sans ${
    darkMode ? "bg-[#0B1120] text-[#F8FAFC]" : "bg-[#F8FAFC] text-[#0F172A]"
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

<div
    className={`w-full max-w-none min-w-0 mx-0 px-3 py-4 sm:p-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden ${
      darkMode
        ? "bg-[#0B1120]/95 border-blue-500/30"
        : "bg-white border-blue-200"
    }`}
  >
    <div className="w-full max-w-none min-w-0 space-y-4 sm:space-y-6 relative z-10">
      {/* Haddii aad rabto inaan saxo card-ka Exam Management iyo Filters-ka gudaha ku jira, ii soo dir qaybta xigta */}
          {/* HEADER */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-700/20 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`h-11 w-11 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${
                  isDark
                    ? "bg-blue-500/15 text-blue-300 border border-blue-400/20"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}
              >
                <CreditCard size={22} />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className={`text-xl sm:text-3xl font-black truncate ${textMain}`}>
                    {t(
                      "Maamulka Kharashaadka",
                      "Expense Management",
                      "የወጪ አስተዳደር"
                    )}
                  </h1>
                </div>

                <p className={`text-xs sm:text-sm mt-0.5 line-clamp-2 ${textMuted}`}>
                  {t(
                    "Diiwaangeli lana soco kharashaadka dugsiga.",
                    "Record and track school expenses.",
                    "የትምህርት ቤቱን ወጪዎች ይመዝግቡ እና ይከታተሉ።"
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                  online
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-400"
                }`}
              >
                {online ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                ) : (
                  <WifiOff size={13} />
                )}
                {online ? "Online" : "Offline"}
              </span>

              <button
                type="button"
                onClick={fetchData}
                disabled={loading}
                className="flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all active:scale-[0.98] disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                <span>{t("Cusboonaysii", "Refresh", "አድስ")}</span>
              </button>

              <button
                type="button"
                onClick={openNewExpense}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all active:scale-[0.98]"
              >
                <Plus size={17} />
                <span>{t("Kudar Kharash", "Add Expense", "ወጪ ጨምር")}</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs sm:text-sm text-red-500">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                className="ml-auto shrink-0"
                aria-label="Close error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* SUMMARY CARDS: 2 columns on mobile, 4 on xl */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <div className={`min-w-0 rounded-2xl border p-3.5 sm:p-5 ${panelBg}`}>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] sm:text-sm truncate ${textMuted}`}>
                    {t("Wadarta La Bixiyey", "Total Paid", "ጠቅላላ የተከፈለ")}
                  </p>
                  <h2
                    className={`mt-1.5 sm:mt-2 text-sm sm:text-2xl font-bold break-all sm:break-normal ${textMain}`}
                  >
                    ETB {money(totalPaid)}
                  </h2>
                </div>
                <div className="rounded-xl bg-blue-500/10 p-2 sm:p-3 text-blue-500 shrink-0">
                  <Wallet size={18} className="sm:w-[23px] sm:h-[23px]" />
                </div>
              </div>
            </div>

            <div className={`min-w-0 rounded-2xl border p-3.5 sm:p-5 ${panelBg}`}>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] sm:text-sm truncate ${textMuted}`}>
                    {t("Kharash Sugaya", "Pending Expenses", "በመጠባበቅ ላይ ያሉ")}
                  </p>
                  <h2
                    className={`mt-1.5 sm:mt-2 text-sm sm:text-2xl font-bold break-all sm:break-normal ${textMain}`}
                  >
                    ETB {money(totalPending)}
                  </h2>
                </div>
                <div className="rounded-xl bg-amber-500/10 p-2 sm:p-3 text-amber-500 shrink-0">
                  <Clock size={18} className="sm:w-[23px] sm:h-[23px]" />
                </div>
              </div>
            </div>

            <div className={`min-w-0 rounded-2xl border p-3.5 sm:p-5 ${panelBg}`}>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] sm:text-sm truncate ${textMuted}`}>
                    {t("Tirada Kharashaadka", "Transactions", "የግብይት ብዛት")}
                  </p>
                  <h2
                    className={`mt-1.5 sm:mt-2 text-base sm:text-2xl font-bold ${textMain}`}
                  >
                    {transactionCount}
                  </h2>
                </div>
                <div className="rounded-xl bg-violet-500/10 p-2 sm:p-3 text-violet-500 shrink-0">
                  <Receipt size={18} className="sm:w-[23px] sm:h-[23px]" />
                </div>
              </div>
            </div>

            <div className={`min-w-0 rounded-2xl border p-3.5 sm:p-5 ${panelBg}`}>
              <div className="flex items-start justify-between gap-1.5">
                <div className="min-w-0 flex-1">
                  <p className={`text-[10px] sm:text-sm truncate ${textMuted}`}>
                    {t("La Joojiyey", "Cancelled", "የተሰረዙ")}
                  </p>
                  <h2
                    className={`mt-1.5 sm:mt-2 text-sm sm:text-2xl font-bold break-all sm:break-normal ${textMain}`}
                  >
                    ETB {money(totalCancelled)}
                  </h2>
                </div>
                <div className="rounded-xl bg-red-500/10 p-2 sm:p-3 text-red-500 shrink-0">
                  <TrendingDown
                    size={18}
                    className="sm:w-[23px] sm:h-[23px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* FILTERS */}
          <div
            className={`rounded-2xl sm:rounded-3xl border p-3.5 sm:p-6 backdrop-blur-md transition-all shadow-xl ${
              isDark
                ? "bg-slate-900/90 border-slate-800/80 shadow-black/40"
                : "bg-white/95 border-slate-200 shadow-slate-100"
            }`}
          >
            {/* Header & Quick Action Buttons */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-4 pb-3.5 border-b border-inherit">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`p-2 sm:p-2.5 rounded-2xl shrink-0 ${
                    isDark
                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      : "bg-blue-50 text-blue-600 border border-blue-100"
                  }`}
                >
                  <Filter size={18} />
                </div>
                <div className="min-w-0">
                  <h3 className={`text-sm sm:text-base font-bold truncate ${textMain}`}>
                    {t(
                      "Raadi oo kala shaandhee",
                      "Search and Filter",
                      "ፈልግ እና አጣራ"
                    )}
                  </h3>
                  <p className={`text-xs truncate ${textMuted}`}>
                    {t(
                      "Kala shaandhee kharashaadka adigoo isticmaalaya miirayaasha hoose",
                      "Filter expenses seamlessly using controls below",
                      "ከዚህ በታች ያሉትን ማጣሪያዎች በመጠቀም ወጪዎችን ያጣሩ"
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSalaryBatchModal(true)}
                  className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all active:scale-[0.98]"
                >
                  <Wallet size={15} className="shrink-0" />
                  <span className="truncate">
                    {t(
                      "Bixi Mushaaraadka",
                      "Batch Staff Salaries",
                      "የሰራተኞች ደመወዝ ክፈል"
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className={`flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl border font-bold text-xs transition-all active:scale-[0.98] ${
                    isDark
                      ? "bg-slate-800/60 border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-slate-600"
                      : "bg-slate-100/80 border-slate-200 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Tag size={15} className="text-blue-500 shrink-0" />
                  <span className="truncate">
                    {t("Categories", "Categories", "ምድቦች")}
                  </span>
                </button>
              </div>
            </div>

            {/* Top Row: Search, Status, Category, Branch */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-3">
              {/* Search Bar */}
              <div className="relative">
                <Search
                  size={16}
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${textMuted}`}
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t(
                    "Raadi kharash...",
                    "Search expenses...",
                    "ወጪ ፈልግ..."
                  )}
                  className={`w-full rounded-xl sm:rounded-2xl border py-2.5 sm:py-3 pl-10 pr-3.5 text-xs sm:text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
              >
                <option value="all">
                  {t(
                    "Dhammaan xaaladaha",
                    "All Statuses",
                    "ሁሉም ሁኔታዎች"
                  )}
                </option>
                <option value="paid">
                  {t("La bixiyey (Paid)", "Paid", "ተከፍሏል")}
                </option>
                <option value="pending">
                  {t("Sugaya (Pending)", "Pending", "በመጠባበቅ ላይ")}
                </option>
                <option value="cancelled">
                  {t("La joojiyey (Cancelled)", "Cancelled", "ተሰርዟል")}
                </option>
              </select>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
              >
                <option value="all">
                  {t("Dhammaan categories", "All Categories", "ሁሉም ምድቦች")}
                </option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {/* Branch Filter */}
              {["owner", "school owner"].includes(roleName) ? (
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className={`w-full rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold outline-none transition-all ${
                    darkMode
                      ? "bg-[#111827] border-blue-500/30 text-white"
                      : "bg-white border-slate-300 text-slate-800"
                  }`}
                >
                  <option value="all">
                    {t(
                      "Dhammaan branches",
                      "All Branches",
                      "ሁሉም ቅርንጫፎች"
                    )}
                  </option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.branch_name}
                    </option>
                  ))}
                </select>
              ) : (
                <div
                  className={`flex items-center gap-2 rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold ${
                    darkMode
                      ? "bg-[#111827] border-blue-500/30 text-slate-200"
                      : "bg-white border-slate-300 text-slate-700"
                  }`}
                >
                  <Building2 size={15} className="text-blue-400 shrink-0" />
                  <span className="truncate">
                    {branches.find((branch) => branch.id === assignedBranchId)
                      ?.branch_name ||
                      t(
                        "Laanta loo qoondeeyey",
                        "Assigned Branch",
                        "የተመደበ ቅርንጫፍ"
                      )}
                  </span>
                </div>
              )}
            </div>

            {/* Calendar filters */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 min-w-0">
                <span className={`block text-[11px] sm:text-xs font-bold ${textMuted}`}>
                  {t("Laga bilaabo:", "From Date:", "ከቀን:")} ·{" "}
                  {calendarType === "ethiopian"
                    ? t(
                        "Kalandarka Itoobiya",
                        "Ethiopian Calendar",
                        "የኢትዮጵያ ቀን መቁጠሪያ"
                      )
                    : t(
                        "Kalandarka Miilaadiga",
                        "Gregorian Calendar",
                        "የግሪጎሪያን ቀን መቁጠሪያ"
                      )}
                </span>
                <CalendarDatePicker
                  value={dateFrom}
                  calendarType={calendarType}
                  inputClass={`w-full rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                  dark={isDark}
                  placeholder={
                    calendarType === "ethiopian"
                      ? "Select Ethiopian date"
                      : "Select Gregorian date"
                  }
                  ariaLabel="Select expense start date"
                  maxValue={dateTo || undefined}
                  onChange={setDateFrom}
                />
              </label>

              <label className="space-y-1.5 min-w-0">
                <span className={`block text-[11px] sm:text-xs font-bold ${textMuted}`}>
                  {t("Ilaa:", "To Date:", "እስከ ቀን:")} ·{" "}
                  {calendarType === "ethiopian"
                    ? t(
                        "Kalandarka Itoobiya",
                        "Ethiopian Calendar",
                        "የኢትዮጵያ ቀን መቁጠሪያ"
                      )
                    : t(
                        "Kalandarka Miilaadiga",
                        "Gregorian Calendar",
                        "የግሪጎሪያን ቀን መቁጠሪያ"
                      )}
                </span>
                <CalendarDatePicker
                  value={dateTo}
                  calendarType={calendarType}
                  inputClass={`w-full rounded-xl sm:rounded-2xl border px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm outline-none transition-all focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                  dark={isDark}
                  placeholder={
                    calendarType === "ethiopian"
                      ? "Select Ethiopian date"
                      : "Select Gregorian date"
                  }
                  ariaLabel="Select expense end date"
                  minValue={dateFrom || undefined}
                  onChange={setDateTo}
                />
              </label>
            </div>

            {/* Footer Bar: Clear Filters & Export CSV */}
            <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-inherit/50">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                  setBranchFilter("all");
                  setDateFrom("");
                  setDateTo("");
                }}
                className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${textMuted} hover:bg-slate-500/10 hover:text-red-500`}
              >
                {t("Nadiifi filters-ka", "Clear Filters", "ማጣሪያዎችን አጽዳ")}
              </button>

              <button
                type="button"
                onClick={exportCSV}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600/10 border border-emerald-500/30 px-3.5 sm:px-4 py-2 text-xs font-bold text-emerald-500 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
              >
                <Receipt size={14} />
                <span>{t("Soo dejiso CSV", "Export CSV", "CSV አውርድ")}</span>
              </button>
            </div>
          </div>

          {/* EXPENSE RECORDS: MOBILE CARDS (< md) + DESKTOP TABLE (>= md) */}
          <div className={`overflow-hidden rounded-2xl border ${panelBg}`}>
            <div className="flex items-center justify-between gap-2 border-b border-inherit p-3.5 sm:p-4">
              <div className="min-w-0">
                <h3 className={`text-sm sm:text-base font-semibold truncate ${textMain}`}>
                  {t(
                    "Liiska Kharashaadka",
                    "Expense Records",
                    "የወጪ መዝገቦች"
                  )}
                </h3>
                <p className={`mt-0.5 text-xs ${textMuted}`}>
                  {filteredExpenses.length}{" "}
                  {t("records", "records", "መዝገቦች")}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {selectedExpenses.length > 0 && (
                  <button
                    type="button"
                    onClick={confirmDeleteSelectedExpenses}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    <span>
                      {t("Tirtir", "Delete", "ሰርዝ")} ({selectedExpenses.length})
                    </span>
                  </button>
                )}
                <CalendarDays size={18} className={textMuted} />
              </div>
            </div>

            {loading ? (
              <div className={`p-10 sm:p-12 text-center text-xs sm:text-sm ${textMuted}`}>
                <RefreshCw className="mx-auto mb-3 animate-spin" size={24} />
                {t(
                  "Xogta waa la soo qaadayaa...",
                  "Loading expenses...",
                  "መረጃ በመጫን ላይ..."
                )}
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="p-10 sm:p-12 text-center">
                <Receipt className={`mx-auto mb-3 ${textMuted}`} size={34} />
                <p className={`text-sm font-medium ${textMain}`}>
                  {t(
                    "Kharash lama helin",
                    "No expenses found",
                    "ምንም ወጪ አልተገኘም"
                  )}
                </p>
                <p className={`mt-1 text-xs sm:text-sm ${textMuted}`}>
                  {t(
                    "Ku dar kharashka ugu horreeya.",
                    "Add your first expense.",
                    "የመጀመሪያ ወጪዎን ይጨምሩ።"
                  )}
                </p>
              </div>
            ) : (
              <>
                {/* MOBILE CARDS VIEW */}
                <div className="space-y-3 p-3 md:hidden">
                  {filteredExpenses.map((expense, index) => (
                    <div
                      key={expense.id}
                      className={`rounded-2xl border p-3.5 space-y-3 ${
                        isDark
                          ? "border-slate-800 bg-slate-950/60"
                          : "border-slate-200 bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            aria-label={`Select ${expense.expense_title}`}
                            checked={Boolean(selectedExpenseIds[expense.id])}
                            onChange={(event) =>
                              setSelectedExpenseIds((prev) => ({
                                ...prev,
                                [expense.id]: event.target.checked,
                              }))
                            }
                            className="mt-1 h-4 w-4 shrink-0 rounded accent-blue-600"
                          />
                          <div className="min-w-0">
                            <div className={`text-sm font-bold truncate ${textMain}`}>
                              #{index + 1} · {expense.expense_title}
                            </div>
                            {expense.description && (
                              <p className={`mt-0.5 text-xs line-clamp-2 ${textMuted}`}>
                                {expense.description}
                              </p>
                            )}
                            {expense.offline && (
                              <span className="mt-1 inline-flex rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                                Offline / Pending Sync
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold shrink-0 ${statusClass(
                            expense.status
                          )}`}
                        >
                          {statusLabel(expense.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 border-y border-inherit py-2.5 text-xs">
                        <div className="min-w-0">
                          <p className={`text-[10px] uppercase ${textMuted}`}>
                            {t("Category", "Category", "ምድብ")}
                          </p>
                          <p className={`mt-0.5 font-semibold truncate ${textMain}`}>
                            {categoryLabel(expense.category_id)}
                          </p>
                        </div>

                        <div className="text-right min-w-0">
                          <p className={`text-[10px] uppercase ${textMuted}`}>
                            {t("Lacagta", "Amount", "መጠን")}
                          </p>
                          <p className={`mt-0.5 font-black text-blue-400 truncate`}>
                            ETB {money(expense.amount)}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className={`text-[10px] uppercase ${textMuted}`}>
                            {t("Branch", "Branch", "ቅርንጫፍ")}
                          </p>
                          <p className={`mt-0.5 truncate ${textMuted}`}>
                            {branchLabel(expense.school_branch_id)}
                          </p>
                        </div>

                        <div className="text-right min-w-0">
                          <p className={`text-[10px] uppercase ${textMuted}`}>
                            {t("Taariikh · Habka", "Date · Method", "ቀን · ዘዴ")}
                          </p>
                          <p className={`mt-0.5 truncate ${textMuted}`}>
                            {expense.expense_date} · {expense.payment_method}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditExpense(expense)}
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                            isDark
                              ? "border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                              : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                          }`}
                          title="Edit expense"
                        >
                          <Pencil size={14} />
                          <span>{t("Wax ka beddel", "Edit", "አስተካክል")}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteExpense(expense)}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/20"
                          title="Delete expense"
                        >
                          <Trash2 size={14} />
                          <span>{t("Tirtir", "Delete", "ሰርዝ")}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* DESKTOP TABLE VIEW */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-sm">
                    <thead className={isDark ? "bg-slate-950/70" : "bg-slate-50"}>
                      <tr className={textMuted}>
                        <th className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            aria-label="Select all filtered expenses"
                            checked={allFilteredExpensesSelected}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              setSelectedExpenseIds((prev) => {
                                const next = { ...prev };
                                filteredExpenses.forEach((expense) => {
                                  if (checked) next[expense.id] = true;
                                  else delete next[expense.id];
                                });
                                return next;
                              });
                            }}
                            className="h-4 w-4 rounded accent-blue-600"
                          />
                        </th>
                        <th className="px-4 py-3 font-medium">#</th>
                        <th className="px-4 py-3 font-medium">
                          {t("Kharashka", "Expense", "ወጪ")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Category", "Category", "ምድብ")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Branch", "Branch", "ቅርንጫፍ")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Lacagta", "Amount", "መጠን")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Taariikh", "Date", "ቀን")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Habka", "Method", "ዘዴ")}
                        </th>
                        <th className="px-4 py-3 font-medium">
                          {t("Xaalad", "Status", "ሁኔታ")}
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                          {t("Actions", "Actions", "ተግባሮች")}
                        </th>
                      </tr>
                    </thead>

                    <tbody
                      className={`divide-y ${
                        isDark ? "divide-slate-800" : "divide-slate-100"
                      }`}
                    >
                      {filteredExpenses.map((expense, index) => (
                        <tr
                          key={expense.id}
                          className={
                            isDark
                              ? "hover:bg-slate-800/40"
                              : "hover:bg-slate-50"
                          }
                        >
                          <td className="px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              aria-label={`Select ${expense.expense_title}`}
                              checked={Boolean(selectedExpenseIds[expense.id])}
                              onChange={(event) =>
                                setSelectedExpenseIds((prev) => ({
                                  ...prev,
                                  [expense.id]: event.target.checked,
                                }))
                              }
                              className="h-4 w-4 rounded accent-blue-600"
                            />
                          </td>
                          <td className={`px-4 py-3 ${textMuted}`}>
                            {index + 1}
                          </td>

                          <td className="px-4 py-3">
                            <div className={`font-medium ${textMain}`}>
                              {expense.expense_title}
                            </div>
                            {expense.description && (
                              <div
                                className={`mt-1 max-w-[220px] truncate text-xs ${textMuted}`}
                              >
                                {expense.description}
                              </div>
                            )}
                            {expense.offline && (
                              <span className="mt-1 inline-flex rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-500">
                                Offline / Pending Sync
                              </span>
                            )}
                          </td>

                          <td className={`px-4 py-3 ${textMuted}`}>
                            {categoryLabel(expense.category_id)}
                          </td>

                          <td className={`px-4 py-3 ${textMuted}`}>
                            {branchLabel(expense.school_branch_id)}
                          </td>

                          <td className={`px-4 py-3 font-semibold ${textMain}`}>
                            ETB {money(expense.amount)}
                          </td>

                          <td className={`px-4 py-3 ${textMuted}`}>
                            {expense.expense_date}
                          </td>

                          <td className={`px-4 py-3 ${textMuted}`}>
                            {expense.payment_method}
                          </td>

                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                                expense.status
                              )}`}
                            >
                              {statusLabel(expense.status)}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditExpense(expense)}
                                className={`rounded-lg p-2 ${textMuted} hover:bg-blue-500/10 hover:text-blue-500`}
                                title="Edit expense"
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => deleteExpense(expense)}
                                className={`rounded-lg p-2 ${textMuted} hover:bg-red-500/10 hover:text-red-500`}
                                title="Delete expense"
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

          {/* WARNING / CONFIRMATION MODAL */}
          {confirmDialog && createPortal(
            <div className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden p-3 sm:p-4 lg:pl-64">
              <div className="absolute inset-0 bg-black/65 backdrop-blur-sm lg:left-64" />
              <div
                className={`relative z-10 w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl ${panelBg} ${
                  confirmDialog.tone === "danger"
                    ? "border-red-500/40"
                    : "border-amber-500/40"
                }`}
              >
                <div
                  className={`flex items-center gap-3 border-b border-inherit p-4 sm:p-5 ${
                    confirmDialog.tone === "danger"
                      ? "bg-red-500/5"
                      : "bg-amber-500/5"
                  }`}
                >
                  <div
                    className={`rounded-xl p-2.5 shrink-0 ${
                      confirmDialog.tone === "danger"
                        ? "bg-red-500/10 text-red-500"
                        : "bg-amber-500/10 text-amber-500"
                    }`}
                  >
                    <AlertCircle size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className={`text-sm sm:text-base font-bold ${textMain}`}>
                      {confirmDialog.title}
                    </h3>
                    <p className={`mt-0.5 text-xs ${textMuted}`}>
                      {t(
                        "Fadlan hubi ka hor intaadan sii wadin.",
                        "Please review before continuing.",
                        "ከመቀጠልዎ በፊት ያረጋግጡ።"
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className={`rounded-lg p-2 shrink-0 ${textMuted} hover:bg-slate-500/10`}
                    aria-label="Close warning"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className={`p-4 sm:p-5 text-xs sm:text-sm leading-6 ${textMain}`}>
                  {confirmDialog.message}
                </div>
                <div className="flex justify-end gap-2 border-t border-inherit p-3.5 sm:p-4">
                  <button
                    type="button"
                    onClick={() => setConfirmDialog(null)}
                    className={`rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold ${panelBg} ${textMain}`}
                  >
                    {t("Ka noqo", "Cancel", "ተወው")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void confirmDialog.onConfirm()}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold text-white ${
                      confirmDialog.tone === "danger"
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-amber-600 hover:bg-amber-700"
                    }`}
                  >
                    {confirmDialog.confirmLabel}
                  </button>
                </div>
              </div>
            </div>
            ,
            document.body
          )}

          {/* BATCH SALARY APPROVAL MODAL */}
          {showSalaryBatchModal && createPortal(
            <div className="fixed inset-0 z-[99999] flex items-end justify-center overflow-hidden p-2 sm:items-center sm:p-6 lg:pl-64">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm lg:left-64" />
              <div
                className={`relative z-10 flex flex-col max-h-[92vh] sm:max-h-[85vh] w-full max-w-3xl rounded-2xl sm:rounded-3xl border overflow-hidden ${panelBg} ${
                  isDark
                    ? "border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.35)]"
                    : "border-slate-300 shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-inherit p-4 sm:p-5 shrink-0">
                  <div className="min-w-0">
                    <h2 className={`text-base sm:text-lg font-bold ${textMain}`}>
                      {t(
                        "Bixinta Mushaaraadka Staff-ka (Batch Approval)",
                        "Batch Approve Staff Salaries",
                        "የሰራተኞች ደመወዝ በአንድ ጊዜ ማጽደቅ"
                      )}
                    </h2>
                    <p className={`mt-1 text-xs ${textMuted}`}>
                      {t(
                        "Kaliya staff-ka aan mushaharka qaadan bishan ayaa liiska ku jira. Ka reeb qofka aan hadda la siinayn.",
                        "Only staff not yet paid for this month appear here. Uncheck anyone not being paid now.",
                        "በዚህ ወር ያልተከፈላቸው ሰራተኞች ብቻ እዚህ ይታያሉ። አሁን የማይከፈላቸውን ይተዉ።"
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSalaryBatchModal(false)}
                    className={`rounded-lg p-2 shrink-0 ${textMuted} hover:bg-slate-500/10`}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(130px,auto)_minmax(220px,320px)] sm:items-center">
                    <label className={`text-xs sm:text-sm font-medium ${textMain}`}>
                      {t("Bisha Mushaarka:", "Salary Month:", "የደመወዝ ወር:")}
                    </label>
                    <div className="min-w-0">
                      <CalendarDatePicker
                        value={(() => {
                          const localToday = getLocalToday();

                          if (localToday.slice(0, 7) === salaryMonth) {
                            return localToday;
                          }

                          const [year, month] = salaryMonth
                            .split("-")
                            .map(Number);
                          const currentDay = Number(localToday.slice(8, 10));
                          const lastDay = new Date(year, month, 0).getDate();
                          const safeDay = Math.min(currentDay, lastDay);

                          return `${salaryMonth}-${String(safeDay).padStart(
                            2,
                            "0"
                          )}`;
                        })()}
                        calendarType={calendarType}
                        inputClass={`w-full rounded-xl border px-3 py-2 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        dark={isDark}
                        placeholder={
                          calendarType === "ethiopian"
                            ? "Select Ethiopian month"
                            : "Select Gregorian month"
                        }
                        ariaLabel={t(
                          "Dooro bisha mushaarka",
                          "Select salary month",
                          "የደመወዝ ወር ይምረጡ"
                        )}
                        onChange={(value) => {
                          if (value) setSalaryMonth(value.slice(0, 7));
                        }}
                      />
                      <p className={`mt-1 text-[11px] ${textMuted}`}>
                        {calendarType === "ethiopian"
                          ? t(
                              "Kalandarka Itoobiya",
                              "Ethiopian calendar",
                              "የኢትዮጵያ ቀን መቁጠሪያ"
                            )
                          : t(
                              "Kalandarka Miilaadiga",
                              "Gregorian calendar",
                              "የግሪጎሪያን ቀን መቁጠሪያ"
                            )}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`border rounded-xl overflow-x-auto ${
                      isDark ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
                      <thead
                        className={isDark ? "bg-slate-950" : "bg-slate-50"}
                      >
                        <tr className={textMuted}>
                          <th className="p-3 w-10 text-center">
                            <input
                              type="checkbox"
                              checked={
                                eligibleSalaryStaff.length > 0 &&
                                eligibleSalaryStaff.every(
                                  (s) => selectedStaffIds[s.id]
                                )
                              }
                              onChange={(e) => {
                                const val = e.target.checked;
                                const updated: Record<string, boolean> = {};
                                eligibleSalaryStaff.forEach((s) => {
                                  updated[s.id] = val;
                                });
                                setSelectedStaffIds(updated);
                              }}
                              className="rounded accent-blue-600"
                            />
                          </th>
                          <th className="p-3 font-medium">
                            {t(
                              "Magaca Staff-ka",
                              "Staff Name",
                              "የሰራተኛ ስም"
                            )}
                          </th>
                          <th className="p-3 font-medium">
                            {t("Shaqada", "Job Title", "ስራ መደብ")}
                          </th>
                          <th className="p-3 font-medium text-right">
                            {t("Mushaarka", "Salary", "ደመወዝ")}
                          </th>
                        </tr>
                      </thead>
                      <tbody
                        className={`divide-y ${
                          isDark ? "divide-slate-800" : "divide-slate-100"
                        }`}
                      >
                        {eligibleSalaryStaff.length === 0 ? (
                          <tr>
                            <td
                              colSpan={4}
                              className={`p-6 text-center ${textMuted}`}
                            >
                              {staffList.length === 0
                                ? t(
                                    "Staff lama helin.",
                                    "No active staff found.",
                                    "ምንም ንቁ ሰራተኛ አልተገኘም።"
                                  )
                                : t(
                                    "Dhammaan staff-ka mushaharkooda bishan waa la bixiyey.",
                                    "All active staff have already been paid for this month.",
                                    "ለዚህ ወር ለሁሉም ንቁ ሰራተኞች ተከፍሏል።"
                                  )}
                            </td>
                          </tr>
                        ) : (
                          eligibleSalaryStaff.map((staff) => (
                            <tr
                              key={staff.id}
                              className={
                                isDark
                                  ? "hover:bg-slate-800/40"
                                  : "hover:bg-slate-50"
                              }
                            >
                              <td className="p-3 text-center">
                                <input
                                  type="checkbox"
                                  checked={Boolean(selectedStaffIds[staff.id])}
                                  onChange={(e) => {
                                    setSelectedStaffIds({
                                      ...selectedStaffIds,
                                      [staff.id]: e.target.checked,
                                    });
                                  }}
                                  className="rounded accent-blue-600"
                                />
                              </td>
                              <td className={`p-3 font-medium ${textMain}`}>
                                {[
                                  staff.first_name,
                                  staff.second_name,
                                  staff.last_name,
                                ]
                                  .filter(Boolean)
                                  .join(" ")}
                              </td>
                              <td className={`p-3 ${textMuted}`}>
                                {staff.job_title || "-"}
                              </td>
                              <td
                                className={`p-3 text-right font-semibold ${textMain}`}
                              >
                                {staff.salary_currency || "ETB"}{" "}
                                {money(staff.salary)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <section
                    className={`rounded-xl border overflow-hidden ${
                      isDark ? "border-slate-800" : "border-slate-200"
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 p-3 ${
                        isDark ? "bg-slate-950/70" : "bg-slate-50"
                      }`}
                    >
                      <div>
                        <h3 className={`text-xs sm:text-sm font-bold ${textMain}`}>
                          {t(
                            "Mushaarka hore loo bixiyey",
                            "Already paid salaries",
                            "ቀደም ሲል የተከፈሉ ደመወዞች"
                          )}
                        </h3>
                        <p className={`text-[11px] sm:text-xs ${textMuted}`}>
                          {t(
                            "Haddii qof si qalad ah loo Paid gareeyey, ka noqo halkan.",
                            "If a payment was recorded by mistake, reverse it here.",
                            "ክፍያ በስህተት ከተመዘገበ ከዚህ ይመልሱት።"
                          )}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isDark
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {paidSalaryExpenses.length} Paid
                      </span>
                    </div>
                    {paidSalaryExpenses.length === 0 ? (
                      <p className={`p-4 text-center text-xs ${textMuted}`}>
                        {t(
                          "Weli mushahar Paid ah bishan lama diiwaangelin.",
                          "No paid salary records for this month yet.",
                          "ለዚህ ወር እስካሁን የተከፈለ ደመወዝ የለም።"
                        )}
                      </p>
                    ) : (
                      <div className="max-h-52 overflow-y-auto divide-y divide-inherit">
                        {paidSalaryExpenses.map((expense) => (
                          <div
                            key={expense.id}
                            className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <p
                                className={`truncate text-xs sm:text-sm font-semibold ${textMain}`}
                              >
                                {expense.expense_title}
                              </p>
                              <p className={`mt-0.5 text-[11px] sm:text-xs ${textMuted}`}>
                                {expense.expense_date} ·{" "}
                                {categoryLabel(expense.category_id)} ·{" "}
                                {expense.payment_method}
                              </p>
                              <p className={`text-xs sm:text-sm font-bold ${textMain}`}>
                                ETB {money(expense.amount)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => undoSalaryPayment(expense)}
                              disabled={Boolean(salaryUndoId) || saving}
                              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-600 hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {salaryUndoId === expense.id ? (
                                <RefreshCw size={14} className="animate-spin" />
                              ) : (
                                <RefreshCw size={14} />
                              )}
                              {t("Ka noqo Paid", "Undo Payment", "ክፍያውን መልስ")}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {error && (
                    <div className="rounded-xl bg-red-500/10 p-3 text-xs sm:text-sm text-red-500">
                      {error}
                    </div>
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-inherit p-4 shrink-0 bg-inherit">
                  <button
                    type="button"
                    onClick={() => setShowSalaryBatchModal(false)}
                    className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${panelBg} ${textMain}`}
                  >
                    {t("Ka noqo", "Cancel", "ተወው")}
                  </button>
                  <button
                    type="button"
                    onClick={handleBatchApproveSalaries}
                    disabled={
                      saving ||
                      eligibleSalaryStaff.filter(
                        (s) => selectedStaffIds[s.id] && Number(s.salary) > 0
                      ).length === 0
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  >
                    {saving && <RefreshCw size={16} className="animate-spin" />}
                    {t(
                      "Approve & Pay (Xulo)",
                      "Approve Selected",
                      "የተመረጡትን አጽድቅ"
                    )}
                  </button>
                </div>
              </div>
            </div>
            ,
            document.body
          )}

          {/* EXPENSE MODAL */}
          {showExpenseModal && createPortal(
            <div className="fixed inset-0 z-[99999] flex items-end justify-center overflow-hidden p-2 sm:items-center sm:p-5 lg:pl-64">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm lg:left-64" />
              <div
                className={`relative z-10 flex flex-col max-h-[92vh] sm:max-h-[85vh] w-full max-w-2xl rounded-2xl sm:rounded-3xl border overflow-hidden ${panelBg} ${
                  isDark
                    ? "border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.35)]"
                    : "border-slate-300 shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-inherit p-4 sm:p-5 shrink-0">
                  <div className="min-w-0">
                    <h2 className={`text-base sm:text-lg font-bold ${textMain}`}>
                      {editingExpense
                        ? t(
                            "Wax ka beddel kharashka",
                            "Edit Expense",
                            "ወጪን አስተካክል"
                          )
                        : t(
                            "Diiwaangeli kharash cusub",
                            "Record New Expense",
                            "አዲስ ወጪ መዝግብ"
                          )}
                    </h2>
                    <p className={`mt-0.5 text-xs ${textMuted}`}>
                      {t(
                        "Geli xogta kharashka dugsiga.",
                        "Enter school expense details.",
                        "የትምህርት ቤቱን የወጪ ዝርዝር ያስገቡ።"
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowExpenseModal(false);
                      resetForm();
                    }}
                    className={`rounded-lg p-2 shrink-0 ${textMuted} hover:bg-slate-500/10`}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form
                  onSubmit={saveExpense}
                  id="expenseForm"
                  className="flex flex-col overflow-hidden flex-1"
                >
                  <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t("Magaca kharashka", "Expense Title", "የወጪ ስም")} *
                        </label>
                        <input
                          required
                          value={form.expense_title}
                          onChange={(e) =>
                            setForm({ ...form, expense_title: e.target.value })
                          }
                          placeholder={t(
                            "Tusaale: Mushaharka macallimiinta",
                            "e.g. Teachers' salaries",
                            "ለምሳሌ የመምህራን ደመወዝ"
                          )}
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        />
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t("Category", "Category", "ምድብ")}
                        </label>
                        <select
                          value={form.category_id}
                          onChange={(e) =>
                            setForm({ ...form, category_id: e.target.value })
                          }
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        >
                          <option value="">
                            {t(
                              "Dooro category",
                              "Select category",
                              "ምድብ ይምረጡ"
                            )}
                          </option>
                          {categories
                            .filter((x) => x.is_active)
                            .map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t("Lacagta (ETB)", "Amount (ETB)", "መጠን (ETB)")} *
                        </label>
                        <input
                          required
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={form.amount}
                          onChange={(e) =>
                            setForm({ ...form, amount: e.target.value })
                          }
                          placeholder="0.00"
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        />
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t("Taariikhda", "Expense Date", "የወጪ ቀን")} *
                        </label>
                        <CalendarDatePicker
                          value={form.expense_date}
                          calendarType={calendarType}
                          inputClass={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                          dark={isDark}
                          placeholder={
                            calendarType === "ethiopian"
                              ? "Select Ethiopian date"
                              : "Select Gregorian date"
                          }
                          ariaLabel="Select expense date"
                          onChange={(value) =>
                            setForm((previous) => ({
                              ...previous,
                              expense_date: value,
                            }))
                          }
                        />
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t(
                            "Habka lacag bixinta",
                            "Payment Method",
                            "የክፍያ ዘዴ"
                          )}
                        </label>
                        <select
                          value={form.payment_method}
                          onChange={(e) =>
                            setForm({ ...form, payment_method: e.target.value })
                          }
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        >
                          {PAYMENT_METHODS.map((method) => (
                            <option key={method} value={method}>
                              {method}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t("Xaaladda", "Status", "ሁኔታ")}
                        </label>
                        <select
                          value={form.status}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              status: e.target.value as ExpenseStatus,
                            })
                          }
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        >
                          <option value="paid">
                            {t("La bixiyey", "Paid", "ተከፍሏል")}
                          </option>
                          <option value="pending">
                            {t("Sugaya", "Pending", "በመጠባበቅ ላይ")}
                          </option>
                          <option value="cancelled">
                            {t("La joojiyey", "Cancelled", "ተሰርዟል")}
                          </option>
                        </select>
                      </div>

                      {isOwner && (
                        <div>
                          <label
                            className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                          >
                            {t("Branch", "Branch", "ቅርንጫፍ")}
                          </label>
                          <select
                            value={form.school_branch_id}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                school_branch_id: e.target.value,
                              })
                            }
                            className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                          >
                            <option value="">
                              {t(
                                "Dugsiga oo dhan",
                                "School-wide",
                                "ሙሉ ትምህርት ቤት"
                              )}
                            </option>
                            {branches.map((branch) => (
                              <option key={branch.id} value={branch.id}>
                                {branch.branch_name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div>
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t(
                            "Transaction Reference",
                            "Transaction Reference",
                            "የግብይት ማጣቀሻ"
                          )}
                        </label>
                        <input
                          value={form.transaction_reference}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              transaction_reference: e.target.value,
                            })
                          }
                          placeholder="Reference number"
                          className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                        >
                          {t(
                            "Faahfaahin",
                            "Description / Notes",
                            "መግለጫ"
                          )}
                        </label>
                        <textarea
                          rows={3}
                          value={form.description}
                          onChange={(e) =>
                            setForm({ ...form, description: e.target.value })
                          }
                          placeholder={t(
                            "Faahfaahin dheeraad ah...",
                            "Additional details...",
                            "ተጨማሪ ዝርዝር..."
                          )}
                          className={`w-full resize-none rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="rounded-xl bg-red-500/10 p-3 text-xs sm:text-sm text-red-500">
                        {error}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col-reverse justify-end gap-2 border-t border-inherit p-4 sm:flex-row shrink-0 bg-inherit">
                    <button
                      type="button"
                      onClick={() => {
                        setShowExpenseModal(false);
                        resetForm();
                      }}
                      className={`rounded-xl border px-5 py-2.5 text-xs sm:text-sm font-medium ${panelBg} ${textMain}`}
                    >
                      {t("Ka noqo", "Cancel", "ተወው")}
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {saving ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      {editingExpense
                        ? t(
                            "Kaydi isbeddelka",
                            "Save Changes",
                            "ለውጦችን አስቀምጥ"
                          )
                        : t("Kaydi kharashka", "Save Expense", "ወጪውን አስቀምጥ")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            ,
            document.body
          )}

          {/* CATEGORY MODAL */}
          {showCategoryModal && createPortal(
            <div className="fixed inset-0 z-[99999] flex items-end justify-center overflow-hidden p-2 sm:items-center sm:p-5 lg:pl-64">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm lg:left-64" />
              <div
                className={`relative z-10 flex flex-col max-h-[92vh] sm:max-h-[85vh] w-full max-w-lg rounded-2xl sm:rounded-3xl border overflow-hidden ${panelBg} ${
                  isDark
                    ? "border-blue-500 shadow-[0_0_25px_rgba(59,130,246,0.35)]"
                    : "border-slate-300 shadow-[0_10px_30px_rgba(0,0,0,0.15)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 border-b border-inherit p-4 sm:p-5 shrink-0">
                  <div className="min-w-0">
                    <h2 className={`text-base sm:text-lg font-bold ${textMain}`}>
                      {t("Expense Categories", "Expense Categories", "የወጪ ምድቦች")}
                    </h2>
                    <p className={`mt-0.5 text-xs ${textMuted}`}>
                      {t(
                        "Ku dar categories cusub dugsiga.",
                        "Add custom school expense categories.",
                        "አዲስ የወጪ ምድቦችን ይጨምሩ።"
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className={`rounded-lg p-2 shrink-0 ${textMuted} hover:bg-slate-500/10`}
                  >
                    <X size={20} />
                  </button>
                </div>

                <form
                  onSubmit={createCategory}
                  className="flex flex-col overflow-hidden flex-1"
                >
                  <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
                    <div>
                      <label
                        className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                      >
                        {t(
                          "Magaca category-ga",
                          "Category Name",
                          "የምድብ ስም"
                        )}{" "}
                        *
                      </label>
                      <input
                        required
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        placeholder="e.g. Security"
                        className={`w-full rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                      />
                    </div>

                    <div>
                      <label
                        className={`mb-1.5 block text-xs sm:text-sm font-medium ${textMain}`}
                      >
                        {t("Faahfaahin", "Description", "መግለጫ")}
                      </label>
                      <textarea
                        rows={2}
                        value={categoryDescription}
                        onChange={(e) => setCategoryDescription(e.target.value)}
                        className={`w-full resize-none rounded-xl border px-3 py-2.5 text-xs sm:text-sm outline-none focus:border-blue-500 ${inputClass}`}
                      />
                    </div>

                    <div>
                      <p className={`mb-2 text-xs font-semibold ${textMuted}`}>
                        {t(
                          "Categories-ka caadiga ah",
                          "Suggested Categories",
                          "የተለመዱ ምድቦች"
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {DEFAULT_CATEGORIES.map((name) => (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setCategoryName(name)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs ${panelBg} ${textMuted} hover:border-blue-500 hover:text-blue-500`}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div
                      className={`space-y-2 rounded-xl border p-3 ${
                        isDark ? "border-slate-800" : "border-slate-200"
                      }`}
                    >
                      <p className={`text-xs font-semibold ${textMuted}`}>
                        {t(
                          "Categories-ka jira",
                          "Existing Categories",
                          "ያሉ ምድቦች"
                        )}
                      </p>

                      {categories.length === 0 ? (
                        <p className={`text-xs ${textMuted}`}>
                          {t(
                            "Weli category ma jiro.",
                            "No categories yet.",
                            "እስካሁን ምድብ የለም።"
                          )}
                        </p>
                      ) : (
                        categories.map((category) => (
                          <div
                            key={category.id}
                            className="flex items-center justify-between text-xs sm:text-sm py-1 border-b border-inherit last:border-0"
                          >
                            <span className={textMain}>{category.name}</span>
                            <span className={`text-xs ${textMuted}`}>
                              {category.is_active ? "Active" : "Inactive"}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 border-t border-inherit p-4 shrink-0 bg-inherit">
                    <button
                      type="button"
                      onClick={() => setShowCategoryModal(false)}
                      className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium ${panelBg} ${textMain}`}
                    >
                      {t("Xir", "Close", "ዝጋ")}
                    </button>
                    <button
                      type="submit"
                      disabled={saving || !categoryName.trim()}
                      className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white disabled:opacity-50"
                    >
                      <Plus size={16} />
                      {t("Ku dar category", "Add Category", "ምድብ ጨምር")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
            ,
            document.body
          )}
        </div>
      </div>
    </div>
  );
}

export default ExpensePage;