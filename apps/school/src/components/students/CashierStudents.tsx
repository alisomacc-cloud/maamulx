import { createPortal } from "react-dom";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  Users,
  Search,
  GraduationCap,
  WalletCards,
  UserRound,
  X,
  Wallet,
  Building2,
  BookOpen,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  UserRoundCheck,
  CreditCard,
  History,
  Dot,
  WifiOff,
  RefreshCw,
  AlertTriangle,
  Loader2,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { useAuthStore } from "../../lib/authStore";

import { db } from "../../offline/db";
import { getOfflineStudents } from "../../offline/offlineData";
import { syncNowWithRetry } from "../../offline";

/* =========================================================
   TYPES
========================================================= */

type Student = {
  id: string;
  school_id: string;
  school_branch_id?: string | null;

  admission_number?: string | null;
  parent_id?: string | null;

  first_name?: string | null;
  second_name?: string | null;
  Second_name?: string | null;
  last_name?: string | null;

  gender?: string | null;
  date_of_birth?: string | null;

  phone?: string | null;
  email?: string | null;
  address?: string | null;

  photo_url?: string | null;

  status?: string | null;

  admission_date?: string | null;
  created_at?: string | null;
};

type SchoolClass = {
  id: string;
  school_id?: string | null;
  school_branch_id?: string | null;

  class_name?: string | null;
  grade?: string | null;
  section?: string | null;

  room?: string | null;
  capacity?: number | null;

  status?: string | null;
};

type Branch = {
  id: string;
  school_id?: string | null;
  branch_name?: string | null;
  city?: string | null;
};

type Parent = {
  id: string;
  school_id?: string | null;

  full_name?: string | null;
  phone?: string | null;
  email?: string | null;
};

type StudentClassRelation = {
  id?: string;
  student_id: string;
  class_id: string;
  academic_year?: string | null;
  school_branch_id?: string | null;
  status?: string | null;
};

type SchoolFee = {
  id: string;

  school_id?: string | null;
  school_branch_id?: string | null;

  class_id?: string | null;

  fee_name?: string | null;
  name?: string | null;

  amount?: number | null;

  academic_year?: string | null;

  due_date?: string | null;

  is_active?: boolean | null;
};

type StudentPayment = {
  id: string;

  student_id?: string | null;
  fee_id?: string | null;

  amount_paid?: number | null;

  payment_method?: string | null;

  payment_date?: string | null;
  payment_date_actual?: string | null;

  receipt_number?: string | null;
  transaction_reference?: string | null;

  status?: string | null;
};

type StudentFinance = {
  totalFees: number;
  totalPaid: number;
  balance: number;
};

type StudentClassMap = Record<string, string[]>;

type StudentParentMap = Record<string, string>;

type OfflineStudentRow = {
  id?: string;
  school_id?: string;

  branch_id?: string | null;
  school_branch_id?: string | null;

  first_name?: string | null;
  second_name?: string | null;
  last_name?: string | null;

  admission_number?: string | null;

  data?: Student;
};

/* =========================================================
   TRANSLATIONS
========================================================= */

const translations = {
  so: {
    title: "Ardayda",

    subtitle:
      "Xogta aasaasiga ah ee ardayda iyo macluumaadka lacag-bixinta",

    totalStudents: "Wadarta Ardayda",
    activeStudents: "Ardayda Firfircoon",

    search: "Raadi arday...",

    allClasses: "Dhammaan Fasallada",
    allStatus: "Dhammaan Xaaladaha",

    active: "Firfircoon",
    inactive: "Maqan",

    admissionId: "Admission ID",
    firstName: "Magaca Koowaad",
    secondName: "Magaca Labaad",
    lastName: "Magaca Aabbaha",

    student: "Arday",
    class: "Fasalka",
    branch: "Laanta",
    parent: "Waalidka",

    phone: "Telefoon",
    email: "Email",
    gender: "Jinsi",
    genderDistribution: "Qaybinta Jinsiga",
    maleStudents: "Ardayda Lab",
    femaleStudents: "Ardayda Dheddig",
    otherStudents: "Aan la cayimin",
    students: "Arday",

    status: "Xaaladda",
    actions: "Ficillada",

    view: "Eeg",

    studentDetails: "Faahfaahinta Ardayga",

    paymentInfo: "Macluumaadka Lacag-bixinta",

    paymentHistory: "Taariikhda Lacag-bixinta",

    totalFees: "Wadarta Lacagaha",
    totalPaid: "Wadarta La Bixiyay",
    balance: "Haraaga",

    receipt: "Receipt",
    amount: "Lacagta",
    method: "Habka",
    date: "Taariikhda",

    noPayments: "Lacag-bixin lama helin",

    noStudents: "Arday lama helin",

    loading: "Soo dejinaya...",

    activeStatus: "Firfircoon",
    inactiveStatus: "Maqan",

    close: "Xir",

    offline: "Offline",
    online: "Online",
    CashierView: "Aragtida Cashier",

    refresh: "Cusboonaysii",

    branchRequired:
      "Cashier-kan looma qoondeyn School Branch. Ardayda lama soo bandhigi karo.",

    branchRequiredTitle:
      "Branch ayaa loo baahan yahay",

    offlineData:
      "Waxaad hadda arkaysaa xogta kaydsan ee offline-ka.",

    noOfflineData:
      "Xogta ardayda offline lagama helin.",

    parentNotAvailable:
      "Waalid xogtiisa lama helin.",

    classNotAvailable:
      "Fasal lama qoondeyn.",

    financeUnavailable:
      "Macluumaadka lacag-bixinta lama heli karo offline.",

    readOnly:
      "Students page-kan waa read-only. Lacag-bixinta waxaa laga maamulaa Fees & Payments.",
  },

  en: {
    title: "Students",

    subtitle:
      "View student information and financial payment information",

    totalStudents: "Total Students",
    activeStudents: "Active Students",

    search: "Search students...",

    allClasses: "All Classes",
    allStatus: "All Status",

    active: "Active",
    inactive: "Inactive",

    admissionId: "Admission ID",
    firstName: "First Name",
    secondName: "Second Name",
    lastName: "Father's Name",

    student: "Student",
    class: "Class",
    branch: "Branch",
    parent: "Parent",

    phone: "Phone",
    email: "Email",
    gender: "Gender",
    genderDistribution: "Gender Distribution",
    maleStudents: "Male Students",
    femaleStudents: "Female Students",
    otherStudents: "Not specified",
    students: "Students",

    status: "Status",
    actions: "Actions",

    view: "View",

    studentDetails: "Student Details",

    paymentInfo: "Payment Information",

    paymentHistory: "Payment History",

    totalFees: "Total Fees",
    totalPaid: "Total Paid",
    balance: "Balance",

    receipt: "Receipt",
    amount: "Amount",
    method: "Method",
    date: "Date",

    noPayments: "No payments found",

    noStudents: "No students found",

    loading: "Loading...",

    activeStatus: "Active",
    inactiveStatus: "Inactive",

    close: "Close",

    offline: "Offline",
    online: "Online",
    CashierView: "Cashier View",

    refresh: "Refresh",

    branchRequired:
      "This cashier has no assigned school branch. Students cannot be displayed.",

    branchRequiredTitle:
      "Branch assignment required",

    offlineData:
      "You are currently viewing cached offline data.",

    noOfflineData:
      "No offline student data was found.",

    parentNotAvailable:
      "Parent information is not available.",

    classNotAvailable:
      "No class assigned.",

    financeUnavailable:
      "Financial information is not available offline.",

    readOnly:
      "This Students page is read-only. Payments are managed from Fees & Payments.",
  },

  am: {
    title: "ተማሪዎች",

    subtitle:
      "የተማሪዎችን መረጃ እና የክፍያ መረጃ ይመልከቱ",

    totalStudents: "ጠቅላላ ተማሪዎች",
    activeStudents: "ንቁ ተማሪዎች",

    search: "ተማሪ ይፈልጉ...",

    allClasses: "ሁሉም ክፍሎች",
    allStatus: "ሁሉም ሁኔታዎች",

    active: "ንቁ",
    inactive: "የሌለ",

    admissionId: "የመግቢያ መለያ",
    firstName: "የመጀመሪያ ስም",
    secondName: "ሁለተኛ ስም",
    lastName: "የአባት ስም",

    student: "ተማሪ",
    class: "ክፍል",
    branch: "ቅርንጫፍ",
    parent: "ወላጅ",

    phone: "ስልክ",
    email: "ኢሜይል",
    gender: "ጾታ",
    genderDistribution: "የጾታ ስርጭት",
    maleStudents: "ወንድ ተማሪዎች",
    femaleStudents: "ሴት ተማሪዎች",
    otherStudents: "ያልተገለጸ",
    students: "ተማሪዎች",

    status: "ሁኔታ",
    actions: "ድርጊቶች",

    view: "ይመልከቱ",

    studentDetails: "የተማሪ መረጃ",

    paymentInfo: "የክፍያ መረጃ",

    paymentHistory: "የክፍያ ታሪክ",

    totalFees: "ጠቅላላ ክፍያ",
    totalPaid: "የተከፈለ",
    balance: "ቀሪ",

    receipt: "ደረሰኝ",
    amount: "መጠን",
    method: "ዘዴ",
    date: "ቀን",

    noPayments: "ምንም ክፍያ አልተገኘም",

    noStudents: "ተማሪ አልተገኘም",

    loading: "በመጫን ላይ...",

    activeStatus: "ንቁ",
    inactiveStatus: "የሌለ",

    close: "ዝጋ",

    offline: "ከመስመር ውጭ",
    online: "በመስመር",
    CashierView: "የካሸር እይታ",

    refresh: "አድስ",

    branchRequired:
      "ለዚህ Cashier የትምህርት ቤት ቅርንጫፍ አልተመደበም።",

    branchRequiredTitle:
      "የቅርንጫፍ ምደባ ያስፈልጋል",

    offlineData:
      "አሁን የተቀመጠ የOffline መረጃ እያዩ ነው።",

    noOfflineData:
      "የOffline ተማሪ መረጃ አልተገኘም።",

    parentNotAvailable:
      "የወላጅ መረጃ አልተገኘም።",

    classNotAvailable:
      "ክፍል አልተመደበም።",

    financeUnavailable:
      "የፋይናንስ መረጃ Offline ላይ አይገኝም።",

    readOnly:
      "ይህ Students page ለማንበብ ብቻ ነው። ክፍያዎች ከ Fees & Payments ይመራሉ።",
  },
};

/* =========================================================
   HELPERS
========================================================= */

function getFullName(student: Student) {
  return [
    student.first_name,
    student.second_name || student.Second_name,
    student.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function getClassDisplay(cls?: SchoolClass | null) {
  if (!cls) return "—";

  if (cls.class_name) {
    return cls.class_name;
  }

  if (cls.grade && cls.section) {
    return `${cls.grade}${cls.section}`;
  }

  return cls.grade || cls.section || "—";
}

function formatMoney(value: number) {
  return `${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value)} ETB`;
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString();
}

/* =========================================================
   OFFLINE NORMALIZATION
========================================================= */

function normalizeOfflineStudent(
  row: OfflineStudentRow
): Student | null {
  const data = row.data;

  if (data) {
    return {
      ...data,

      id: data.id || row.id || "",
      school_id: data.school_id || row.school_id || "",
      school_branch_id:
        data.school_branch_id ??
        (data as any).branch_id ??
        row.school_branch_id ??
        row.branch_id ??
        null,
    };
  }

  if (!row.id || !row.school_id) {
    return null;
  }

  return {
    id: row.id,
    school_id: row.school_id,

    school_branch_id:
      row.school_branch_id ??
      row.branch_id ??
      null,

    first_name: row.first_name,
    last_name: row.last_name,
    admission_number: row.admission_number,
  };
}

/* =========================================================
   COMPONENT
========================================================= */

export default function CashierStudents() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();

  const t =
    translations[
      language as keyof typeof translations
    ] || translations.so;

  /* =======================================================
     STATE
  ======================================================= */

  const [loading, setLoading] =
    useState(true);

  const [students, setStudents] =
    useState<Student[]>([]);

  const [classesList, setClassesList] =
    useState<SchoolClass[]>([]);

  const [branchesList, setBranchesList] =
    useState<Branch[]>([]);

  const [parentsList, setParentsList] =
    useState<Parent[]>([]);

  const [studentClassesMap, setStudentClassesMap] =
    useState<StudentClassMap>({});

  const [studentParentsMap, setStudentParentsMap] =
    useState<StudentParentMap>({});

  const [feesList, setFeesList] =
    useState<SchoolFee[]>([]);

  const [payments, setPayments] =
    useState<StudentPayment[]>([]);

  const [searchTerm, setSearchTerm] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [selectedClassFilter, setSelectedClassFilter] =
    useState("all");

  const [viewingStudent, setViewingStudent] =
    useState<Student | null>(null);

  const [isOnline, setIsOnline] =
    useState(
      typeof navigator === "undefined"
        ? true
        : navigator.onLine
    );

  const [syncing, setSyncing] =
    useState(false);

  const [offlineNotice, setOfflineNotice] =
    useState("");

  /* =======================================================
     LOAD
  ======================================================= */

  useEffect(() => {
    if (!profile?.school_id) {
      setLoading(false);
      return;
    }

    void loadData();
  }, [
    profile?.school_id,
    profile?.school_branch_id,
  ]);

  /* =======================================================
     ONLINE / OFFLINE SENSOR
  ======================================================= */

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);

      void handleReconnect();
    };

    const handleOffline = () => {
      setIsOnline(false);

      void loadOffline();
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, [
    profile?.school_id,
    profile?.school_branch_id,
  ]);

  /* =======================================================
     LOAD DATA
  ======================================================= */

  async function loadData() {
    if (!profile?.school_id) return;

    setLoading(true);
    setOfflineNotice("");

    if (!profile.school_branch_id) {
      setStudents([]);
      setClassesList([]);
      setBranchesList([]);
      setParentsList([]);
      setStudentClassesMap({});
      setStudentParentsMap({});
      setFeesList([]);
      setPayments([]);

      setLoading(false);

      return;
    }

    try {
      if (!navigator.onLine) {
        setIsOnline(false);

        await loadOffline();

        return;
      }

      setIsOnline(true);

      await fetchStudents();

      await Promise.all([
        fetchClasses(),
        fetchBranch(),
        fetchParents(),
        fetchStudentClasses(),
        fetchFees(),
        fetchPayments(),
      ]);
    } catch (error) {
      console.error(
        "CashierStudents load error:",
        error
      );

      await loadOffline();
    } finally {
      setLoading(false);
    }
  }

  /* =======================================================
     STUDENTS - ONLINE
  ======================================================= */

  async function fetchStudents() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setStudents([]);
      return;
    }

    const { data, error } = await supabase
      .from("students")
      .select(`
        id,
        school_id,
        school_branch_id,
        admission_number,
        first_name,
        second_name,
        last_name,
        gender,
        date_of_birth,
        phone,
        email,
        address,
        photo_url,
        status,
        admission_date,
        created_at,
        parent_id
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "school_branch_id",
        profile.school_branch_id
      )
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      throw error;
    }

    setStudents(
      (data || []) as Student[]
    );
  }

  /* =======================================================
     CLASSES - ONLINE
  ======================================================= */

  async function fetchClasses() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setClassesList([]);
      return;
    }

    const { data, error } = await supabase
      .from("classes")
      .select(`
        id,
        school_id,
        school_branch_id,
        class_name,
        grade,
        section,
        room,
        capacity,
        status
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "school_branch_id",
        profile.school_branch_id
      )
      .eq("status", "active")
      .order("class_name", {
        ascending: true,
      });

    if (error) {
      console.warn("Cashier Students: classes error:", error);
      setClassesList([]);
      return;
    }

    setClassesList(
      (data || []) as SchoolClass[]
    );
  }

  /* =======================================================
     BRANCH - ONLINE
  ======================================================= */

  async function fetchBranch() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setBranchesList([]);
      return;
    }

    const { data, error } = await supabase
      .from("school_branches")
      .select(`
        id,
        school_id,
        branch_name,
        city
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "id",
        profile.school_branch_id
      );

    if (error) {
      console.warn("Cashier Students: branch error:", error);
      setBranchesList([]);
      return;
    }

    setBranchesList(
      (data || []) as Branch[]
    );
  }

  /* =======================================================
     PARENTS - ONLINE
  ======================================================= */

  async function fetchParents() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setParentsList([]);
      setStudentParentsMap({});
      return;
    }

    const { data: studentRows, error: studentError } =
      await supabase
        .from("students")
        .select(`
          id,
          parent_id
        `)
        .eq(
          "school_id",
          profile.school_id
        )
        .eq(
          "school_branch_id",
          profile.school_branch_id
        );

    if (studentError) {
      console.warn("Cashier Students: parent student lookup error:", studentError);
      setParentsList([]);
      setStudentParentsMap({});
      return;
    }

    const parentIds = Array.from(
      new Set(
        (studentRows || [])
          .map((row) => row.parent_id)
          .filter(Boolean)
      )
    );

    if (!parentIds.length) {
      setParentsList([]);
      setStudentParentsMap({});
      return;
    }

    const { data, error } = await supabase
      .from("parents")
      .select(`
        id,
        school_id,
        full_name,
        phone,
        email
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .in("id", parentIds);

    if (error) {
      console.warn("Cashier Students: parents error:", error);
      setParentsList([]);
      setStudentParentsMap({});
      return;
    }

    setParentsList(
      (data || []) as Parent[]
    );

    const parentMap: StudentParentMap =
      {};

    (studentRows || []).forEach((row) => {
      if (row.parent_id) {
        parentMap[row.id] =
          row.parent_id;
      }
    });

    setStudentParentsMap(parentMap);
  }

  /* =======================================================
     STUDENT CLASSES - ONLINE
  ======================================================= */

  async function fetchStudentClasses() {
    if (!profile?.school_id || !profile.school_branch_id) {
      setStudentClassesMap({});
      return;
    }

    const { data: branchStudents, error: studentsError } =
      await supabase
        .from("students")
        .select("id")
        .eq("school_id", profile.school_id)
        .eq("school_branch_id", profile.school_branch_id);

    if (studentsError) {
      console.warn("Cashier Students: student lookup for classes failed:", studentsError);
      setStudentClassesMap({});
      return;
    }

    const studentIds = (branchStudents || [])
      .map((row) => row.id)
      .filter(Boolean);

    if (!studentIds.length) {
      setStudentClassesMap({});
      return;
    }

    const { data, error } = await supabase
      .from("student_classes")
      .select("id, student_id, class_id, academic_year, school_branch_id, status")
      .in("student_id", studentIds);

    if (error) {
      console.warn("Cashier Students: student_classes error:", error);
      setStudentClassesMap({});
      return;
    }

    const mapping: StudentClassMap = {};

    ((data || []) as StudentClassRelation[]).forEach((item) => {
      if (!item.student_id || !item.class_id) return;

      if (!mapping[item.student_id]) {
        mapping[item.student_id] = [];
      }

      if (!mapping[item.student_id].includes(item.class_id)) {
        mapping[item.student_id].push(item.class_id);
      }
    });

    setStudentClassesMap(mapping);
  }

  /* =======================================================
     FEES - ONLINE
  ======================================================= */

  async function fetchFees() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setFeesList([]);
      return;
    }

    const { data, error } = await supabase
      .from("school_fees")
      .select(`
        id,
        school_id,
        school_branch_id,
        class_id,
        fee_name,
        name,
        amount,
        academic_year,
        due_date,
        is_active
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "school_branch_id",
        profile.school_branch_id
      );

    if (error) {
      console.warn(
        "Cashier Students: school_fees error:",
        error
      );

      setFeesList([]);

      return;
    }

    setFeesList(
      (data || []) as SchoolFee[]
    );
  }

  /* =======================================================
     PAYMENTS - ONLINE
  ======================================================= */

  async function fetchPayments() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      setPayments([]);
      return;
    }

    const { data, error } = await supabase
      .from("student_payments")
      .select(`
        id,
        student_id,
        fee_id,
        amount_paid,
        payment_method,
        payment_date,
        payment_date_actual,
        receipt_number,
        transaction_reference,
        status
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "school_branch_id",
        profile.school_branch_id
      )
      .order("payment_date", {
        ascending: false,
      });

    if (error) {
      console.warn(
        "Cashier Students: student_payments error:",
        error
      );

      setPayments([]);

      return;
    }

    setPayments(
      (data || []) as StudentPayment[]
    );
  }

  /* =======================================================
     OFFLINE
  ======================================================= */

  async function loadOffline() {
    if (!profile?.school_id) {
      return;
    }

    if (!profile.school_branch_id) {
      setStudents([]);
      setClassesList([]);
      setBranchesList([]);
      setParentsList([]);
      setStudentClassesMap({});
      setStudentParentsMap({});
      setFeesList([]);
      setPayments([]);

      setOfflineNotice(
        t.branchRequired
      );

      return;
    }

    try {
      const cachedRows =
        (await getOfflineStudents(
          profile.school_id
        )) as unknown as OfflineStudentRow[];

      const normalized =
        cachedRows
          .map(normalizeOfflineStudent)
          .filter(
            (
              student
            ): student is Student =>
              Boolean(student)
          )
          .filter(
            (student) =>
              student.school_id ===
                profile.school_id &&
              student.school_branch_id ===
                profile.school_branch_id
          );

      setStudents(normalized);

      try {
        const cachedClasses =
          await db.classes.toArray();

        const normalizedClasses =
          cachedClasses
            .map((row: any) => {
              const data = row?.data ?? row;
              return {
                ...data,
                id: data?.id ?? row?.id,
                school_id: data?.school_id ?? row?.school_id,
                school_branch_id:
                  data?.school_branch_id ??
                  data?.branch_id ??
                  row?.school_branch_id ??
                  row?.branch_id ??
                  null,
              };
            })
            .filter(
              (row: any) =>
                String(row?.school_id ?? "") ===
                  String(profile.school_id) &&
                String(row?.school_branch_id ?? "") ===
                  String(profile.school_branch_id)
            );

        setClassesList(
          normalizedClasses as SchoolClass[]
        );
      } catch (error) {
        console.warn(
          "Offline classes unavailable:",
          error
        );

        setClassesList([]);
      }

      try {
        const cachedRelations =
          await db.studentClasses.toArray();

        const mapping: StudentClassMap =
          {};

        const branchStudentIds = new Set(
          normalized.map((student) => student.id)
        );

        cachedRelations.forEach(
          (row: any) => {
            const relation = row?.data ?? row;
            const studentId = relation?.student_id;
            const classId = relation?.class_id;

            if (
              !studentId ||
              !classId ||
              !branchStudentIds.has(studentId) ||
              String(relation?.school_id ?? row?.school_id ?? profile.school_id) !==
                String(profile.school_id)
            ) {
              return;
            }

            if (!mapping[studentId]) {
              mapping[studentId] = [];
            }

            if (!mapping[studentId].includes(classId)) {
              mapping[studentId].push(classId);
            }
          }
        );

        setStudentClassesMap(
          mapping
        );
      } catch (error) {
        console.warn(
          "Offline student classes unavailable:",
          error
        );

        setStudentClassesMap({});
      }

      try {
        const cachedBranches =
          await db.branches.toArray();

        const normalizedBranches = cachedBranches
          .map((row: any) => row?.data ?? row)
          .filter(
            (row: any) =>
              String(row?.school_id ?? "") ===
                String(profile.school_id) &&
              String(row?.id ?? "") ===
                String(profile.school_branch_id)
          );

        setBranchesList(normalizedBranches as Branch[]);
      } catch (error) {
        console.warn("Offline branch unavailable:", error);
        setBranchesList([]);
      }

      try {
        const cachedParents =
          await db.parents.toArray();

        const branchParentIds = new Set(
          normalized
            .map((student) => (student as any).parent_id)
            .filter(Boolean)
            .map(String)
        );

        const normalizedParents =
          cachedParents
            .map((row: any) => {
              const data = row?.data ?? row;
              return { ...data, id: data?.id ?? row?.id };
            })
            .filter(
              (row: any) =>
                String(row?.school_id ?? "") ===
                  String(profile.school_id) &&
                branchParentIds.has(String(row?.id ?? ""))
            );

        setParentsList(
          normalizedParents as Parent[]
        );

        const parentMap: StudentParentMap =
          {};

        normalized.forEach(
          (student) => {
            if (
              (student as any).parent_id
            ) {
              parentMap[
                student.id
              ] =
                (student as any)
                  .parent_id;
            }
          }
        );

        setStudentParentsMap(
          parentMap
        );
      } catch (error) {
        console.warn(
          "Offline parents unavailable:",
          error
        );

        setParentsList([]);
        setStudentParentsMap({});
      }

      setFeesList([]);
      setPayments([]);

      if (normalized.length) {
        setOfflineNotice(
          t.offlineData
        );
      } else {
        setOfflineNotice(
          t.noOfflineData
        );
      }
    } catch (error) {
      console.error(
        "Cashier offline load error:",
        error
      );

      setStudents([]);
      setOfflineNotice(
        t.noOfflineData
      );
    }
  }

  /* =======================================================
     RECONNECT
  ======================================================= */

  async function handleReconnect() {
    if (
      !profile?.school_id ||
      !profile.school_branch_id
    ) {
      return;
    }

    setSyncing(true);

    try {
      await syncNowWithRetry(1);

      await loadData();
    } catch (error) {
      console.warn(
        "Cashier reconnect sync failed:",
        error
      );
    } finally {
      setSyncing(false);
    }
  }

  /* =======================================================
     CLASS
  ======================================================= */

  function getStudentClass(
    studentId: string
  ) {
    const classIds =
      studentClassesMap[studentId] || [];

    if (!classIds.length) return null;

    return (
      classesList.find((cls) =>
        classIds.includes(cls.id)
      ) || null
    );
  }

  /* =======================================================
     PARENT
  ======================================================= */

  function getStudentParent(
    studentId: string
  ) {
    const parentId =
      studentParentsMap[
        studentId
      ];

    if (!parentId) {
      return null;
    }

    return (
      parentsList.find(
        (parent) =>
          parent.id === parentId
      ) || null
    );
  }

  /* =======================================================
     BRANCH
  ======================================================= */

  function getStudentBranch(
    branchId?: string | null
  ) {
    if (!branchId) {
      return null;
    }

    return (
      branchesList.find(
        (branch) =>
          branch.id === branchId
      ) || null
    );
  }

  /* =======================================================
     FINANCE
  ======================================================= */

  function getStudentFinance(
    student: Student
  ): StudentFinance {
    const classIds =
      studentClassesMap[
        student.id
      ] || [];

    const applicableFees =
      feesList.filter((fee) => {
        const active =
          fee.is_active !== false;

        if (!active) {
          return false;
        }

        if (fee.class_id) {
          return classIds.includes(
            fee.class_id
          );
        }

        return true;
      });

    const totalFees =
      applicableFees.reduce(
        (sum, fee) =>
          sum +
          Number(
            fee.amount || 0
          ),
        0
      );

    const totalPaid =
      payments
        .filter(
          (payment) =>
            payment.student_id ===
            student.id &&
            payment.status !==
              "pending"
        )
        .reduce(
          (sum, payment) =>
            sum +
            Number(
              payment.amount_paid ||
                0
            ),
          0
        );

    return {
      totalFees,
      totalPaid,
      balance: Math.max(
        totalFees -
          totalPaid,
        0
      ),
    };
  }

  /* =======================================================
     STUDENT PAYMENTS
  ======================================================= */

  function getStudentPayments(
    studentId: string
  ) {
    return payments
      .filter(
        (payment) =>
          payment.student_id ===
          studentId
      )
      .sort(
        (a, b) =>
          new Date(
            b.payment_date ||
              b.payment_date_actual ||
              0
          ).getTime() -
          new Date(
            a.payment_date ||
              a.payment_date_actual ||
              0
          ).getTime()
      );
  }

  /* =======================================================
     FILTERED STUDENTS
  ======================================================= */

  const filteredStudents =
    useMemo(() => {
      const query =
        searchTerm
          .toLowerCase()
          .trim();

      return students.filter(
        (student) => {
          const fullName =
            getFullName(
              student
            ).toLowerCase();

          const admissionNumber =
            student.admission_number
              ?.toLowerCase() ||
            "";

          const phone =
            student.phone
              ?.toLowerCase() ||
            "";

          const matchesSearch =
            !query ||
            fullName.includes(
              query
            ) ||
            admissionNumber.includes(
              query
            ) ||
            phone.includes(
              query
            );

          const matchesStatus =
            statusFilter ===
              "all" ||
            student.status ===
              statusFilter;

          const classIds =
            studentClassesMap[
              student.id
            ] || [];

          const matchesClass =
            selectedClassFilter ===
              "all" ||
            classIds.includes(
              selectedClassFilter
            );

          return (
            matchesSearch &&
            matchesStatus &&
            matchesClass
          );
        }
      );
    }, [
      students,
      searchTerm,
      statusFilter,
      selectedClassFilter,
      studentClassesMap,
    ]);

  /* =======================================================
     COUNTS
  ======================================================= */

  const activeCount =
    students.filter(
      (student) =>
        student.status ===
        "active"
    ).length;

  const genderCounts = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;

    students.forEach((student) => {
      const gender = String(student.gender || "").trim().toLowerCase();

      if (["male", "m", "ወንድ", "lab"].includes(gender)) {
        male += 1;
      } else if (["female", "f", "ሴት", "dheddig"].includes(gender)) {
        female += 1;
      } else {
        other += 1;
      }
    });

    return { male, female, other };
  }, [students]);

  /* =======================================================
     CARD CLASS
  ======================================================= */

  const cardClass = `
    relative rounded-2xl
    border backdrop-blur-md
    shadow-xl
    ${
      darkMode
        ? "bg-[#111827]/90 border-blue-500/20 text-white"
        : "bg-white/90 border-slate-200 text-slate-900"
    }
  `;

  /* =======================================================
     NO BRANCH SCREEN
  ======================================================= */

  if (
    profile?.school_id &&
    !profile.school_branch_id
  ) {
    return (
      <div
        className={`
          min-h-[70vh]
          p-6
          rounded-3xl
          border
          shadow-sm
          ${
            darkMode
              ? "bg-[#0B1120] border-blue-500/20 text-white"
              : "bg-blue-50 border-blue-200 text-slate-900"
          }
        `}
      >
        <div className="max-w-2xl mx-auto pt-20">
          <div
            className={`
              rounded-3xl
              border
              p-8
              text-center
              ${
                darkMode
                  ? "bg-[#111827] border-amber-500/20"
                  : "bg-white border-amber-200"
              }
            `}
          >
            <div
              className="
                mx-auto
                w-16
                h-16
                rounded-2xl
                bg-amber-500/10
                border
                border-amber-500/20
                flex
                items-center
                justify-center
                mb-5
              "
            >
              <AlertTriangle
                size={30}
                className="text-amber-500"
              />
            </div>

            <h2 className="text-xl font-black">
              {t.branchRequiredTitle}
            </h2>

            <p className="mt-3 text-sm text-slate-400">
              {t.branchRequired}
            </p>

            <div className="mt-6 text-xs text-slate-500">
              Cashier → Users →{" "}
              <span className="font-semibold">
                school_branch_id
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className={`
        p-3 sm:p-6
        rounded-3xl
        border
        shadow-sm
        relative
        overflow-hidden
        ${
          darkMode
             ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
            : "bg-blue-10 border-blue-200"
        }
      `}
    >
      {/* BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {darkMode ? (
          <>
            <div
              className="
                absolute
                -bottom-80
                -left-40
                w-[650px]
                h-[650px]
                rounded-full
                blur-[40px]
                opacity-50
              "
              style={{
                background:
                  "radial-gradient(circle, rgba(59,130,246,.7), transparent 70%)",
              }}
            />

            <div
              className="
                absolute
                top-[15%]
                -right-40
                w-[450px]
                h-[450px]
                rounded-full
                blur-[60px]
                opacity-30
              "
              style={{
                background:
                  "radial-gradient(circle, rgba(37,99,235,.8), transparent 70%)",
              }}
            />
          </>
        ) : (
          <>
            <div className="absolute top-20 -left-32 w-72 h-72 rounded-full bg-blue-100 blur-3xl opacity-70" />

            <div className="absolute top-40 -right-32 w-72 h-72 rounded-full bg-blue-100 blur-3xl opacity-60" />
          </>
        )}

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `radial-gradient(
              ${
                darkMode
                  ? "rgba(255,255,255,.06)"
                  : "rgba(15,23,42,.035)"
              }
              1px,
              transparent 1px
            )`,
            backgroundSize:
              "28px 28px",
          }}
        />
      </div>

      {/* MAIN */}
      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {loading ? (
          <CashierPageSkeleton darkMode={darkMode} cardClass={cardClass} />
        ) : (
          <>
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                      darkMode
                        ? "border-transparent bg-slate-800/50"
                        : "border-slate-200 bg-white shadow-sm"
                    }`}
                  >
                    <GraduationCap className="h-7 w-7 text-blue-500" />
                  </div>

                  <h1 className="text-2xl md:text-3xl font-black">
                    {t.title}
                  </h1>
                </div>

                <p
                  className={`
                    text-sm
                    mt-2
                    ${
                      darkMode
                        ? "text-slate-400"
                        : "text-slate-600"
                    }
                  `}
                >
                  {t.subtitle}
                </p>
              </div>

              {/* HEADER ACTIONS */}
              <div className="flex items-center gap-2">
                <div
                  className={`
                    inline-flex
                    items-center
                    gap-2
                    px-3
                    py-2
                    rounded-xl
                    border
                    text-xs
                    font-semibold
                    ${
                      isOnline
                        ? darkMode
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-emerald-50 border-emerald-200 text-emerald-600"
                        : darkMode
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                        : "bg-amber-50 border-amber-200 text-amber-600"
                    }
                  `}
                >
                  <Dot
                    size={22}
                    strokeWidth={4}
                    className={isOnline ? "text-emerald-500" : "text-amber-500"}
                    aria-hidden="true"
                  />

                  {isOnline
                    ? t.online
                    : t.offline}
                  {syncing && (
                    <span className="text-[10px] opacity-80">...</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void loadData()}
                  disabled={loading}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition disabled:opacity-50 ${
                    darkMode
                      ? "bg-white/5 border-slate-700 hover:bg-white/10"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                  {t.refresh}
                </button>

                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
                    darkMode
                      ? "bg-blue-500/10 border-blue-500/20 text-blue-300"
                      : "bg-blue-50 border-blue-200 text-blue-700"
                  }`}
                >
                  <Wallet size={15} />
                  {t.CashierView}
                </div>
              </div>
            </div>

            {/* READ ONLY NOTICE */}
            <div
              className={`
                flex
                items-start
                gap-3
                p-3.5
                rounded-xl
                border
                ${
                  darkMode
                    ? "bg-blue-500/5 border-blue-500/20"
                    : "bg-blue-50 border-blue-200"
                }
              `}
            >
              <AlertCircle
                size={18}
                className="text-blue-500 mt-0.5 shrink-0"
              />

              <p className="text-xs text-slate-400">
                {t.readOnly}
              </p>
            </div>

            {/* OFFLINE NOTICE */}
            {offlineNotice && (
              <div
                className={`
                  flex
                  items-center
                  gap-3
                  p-3.5
                  rounded-xl
                  border
                  ${
                    darkMode
                      ? "bg-amber-500/5 border-amber-500/20 text-amber-300"
                      : "bg-amber-50 border-amber-200 text-amber-700"
                  }
                `}
              >
                {!isOnline ? (
                  <WifiOff
                    size={17}
                    className="shrink-0"
                  />
                ) : (
                  <DatabaseIcon />
                )}

                <p className="text-xs">
                  {offlineNotice}
                </p>
              </div>
            )}

            {/* STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
              <StatCard
                darkMode={darkMode}
                label={t.totalStudents}
                value={String(students.length)}
                icon={<Users size={22} />}
                iconClass="bg-blue-500/10 text-blue-400"
                loading={false}
              />

              <StatCard
                darkMode={darkMode}
                label={t.activeStudents}
                value={String(activeCount)}
                icon={<CheckCircle2 size={22} />}
                iconClass="bg-emerald-500/10 text-emerald-400"
                loading={false}
              />

              <div className="col-span-2 xl:col-span-1">
                <GenderDistributionCard
                  darkMode={darkMode}
                  male={genderCounts.male}
                  female={genderCounts.female}
                  other={genderCounts.other}
                  total={students.length}
                  t={t}
                />
              </div>
            </div>

            {/* FILTERS */}
            <div
              className={`${cardClass} p-4 flex flex-col lg:flex-row gap-3`}
            >
              <div className="flex items-center gap-3 flex-1">
                <Search
                  size={18}
                  className="text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) =>
                    setSearchTerm(
                      e.target.value
                    )
                  }
                  placeholder={t.search}
                  className={`
                    w-full
                    bg-transparent
                    outline-none
                    text-sm
                    ${
                      darkMode
                        ? "text-white placeholder-slate-500"
                        : "text-slate-800 placeholder-slate-400"
                    }
                  `}
                />
              </div>

              <select
                value={
                  selectedClassFilter
                }
                onChange={(e) =>
                  setSelectedClassFilter(
                    e.target.value
                  )
                }
                className={`
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  text-sm
                  outline-none
                  ${
                    darkMode
                      ? "bg-[#1F2937] border-slate-700 text-white"
                      : "bg-slate-50 border-slate-300 text-slate-800"
                  }
                `}
              >
                <option value="all">
                  {t.allClasses}
                </option>

                {classesList.map(
                  (cls) => (
                    <option
                      key={cls.id}
                      value={cls.id}
                    >
                      {getClassDisplay(
                        cls
                      )}
                    </option>
                  )
                )}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
                className={`
                  px-3
                  py-2.5
                  rounded-xl
                  border
                  text-sm
                  outline-none
                  ${
                    darkMode
                      ? "bg-[#1F2937] border-slate-700 text-white"
                      : "bg-slate-50 border-slate-300 text-slate-800"
                  }
                `}
              >
                <option value="all">
                  {t.allStatus}
                </option>

                <option value="active">
                  {t.active}
                </option>

                <option value="inactive">
                  {t.inactive}
                </option>
              </select>
            </div>

            {/* DESKTOP TABLE */}
            <div className={`${cardClass} hidden md:block overflow-hidden`}>
              <div className="w-full overflow-x-auto">
                <table className="w-full table-fixed">
                  <colgroup>
                    <col className="w-[13%]" />
                    <col className="w-[22%]" />
                    <col className="w-[14%]" />
                    <col className="w-[18%]" />
                    <col className="w-[13%]" />
                    <col className="w-[10%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <thead>
                    <tr className={`border-b text-[10px] lg:text-xs uppercase tracking-wider ${darkMode ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.admissionId}</th>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.student}</th>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.class}</th>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.parent}</th>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.balance}</th>
                      <th className="px-3 lg:px-4 py-4 text-left">{t.status}</th>
                      <th className="px-3 lg:px-4 py-4 text-right">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y text-xs lg:text-sm ${darkMode ? "divide-slate-800/50" : "divide-slate-200"}`}>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center">
                          <div className="flex flex-col items-center gap-3 text-slate-400">
                            <Users size={38} /><span>{t.noStudents}</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => {
                        const cls = getStudentClass(student.id);
                        const parent = getStudentParent(student.id);
                        const finance = getStudentFinance(student);
                        return (
                          <tr key={student.id} className={`transition ${darkMode ? "hover:bg-blue-500/5" : "hover:bg-slate-50"}`}>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              <span className="font-mono font-bold text-blue-500 truncate block">{student.admission_number || "N/A"}</span>
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 overflow-hidden">
                                  {student.photo_url ? (
                                    <img src={student.photo_url} alt={getFullName(student)} className="w-full h-full object-cover" />
                                  ) : (
                                    <UserRound size={17} className="text-blue-500" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className={`font-bold truncate ${darkMode ? "text-slate-200" : "text-slate-800"}`} title={getFullName(student)}>
                                    {getFullName(student) || "N/A"}
                                  </p>
                                  <p className="text-[11px] text-slate-400 truncate">{student.phone || "—"}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              {cls ? (
                                <span className="inline-flex max-w-full items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-[11px] font-semibold" title={getClassDisplay(cls)}>
                                  <BookOpen size={12} className="shrink-0" />
                                  <span className="truncate">{getClassDisplay(cls)}</span>
                                </span>
                              ) : (
                                <span className="text-slate-400 text-xs">{t.classNotAvailable}</span>
                              )}
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              {parent ? (
                                <div className="min-w-0">
                                  <p className="font-semibold truncate" title={parent.full_name || ""}>{parent.full_name || "—"}</p>
                                  {parent.phone && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{parent.phone}</p>}
                                </div>
                              ) : <span className="text-slate-400 text-xs">—</span>}
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              {!isOnline && feesList.length === 0 ? (
                                <span className="text-xs text-slate-500">—</span>
                              ) : (
                                <span className={`font-bold whitespace-nowrap ${finance.balance > 0 ? "text-amber-500" : "text-emerald-500"}`}>
                                  {formatMoney(finance.balance)}
                                </span>
                              )}
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap ${student.status === "active" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"}`}>
                                {student.status === "active" ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                                {student.status === "active" ? t.activeStatus : t.inactiveStatus}
                              </span>
                            </td>
                            <td className="px-3 lg:px-4 py-3.5 align-middle">
                              <div className="flex justify-end">
                                <button type="button" onClick={() => setViewingStudent(student)} title={t.view} className="p-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition">
                                  <UserRound size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE CARDS */}
            <div className="md:hidden space-y-3">
              {filteredStudents.length === 0 ? (
                <div className={`${cardClass} py-16 flex flex-col items-center gap-3 text-slate-400`}>
                  <Users size={38} /><span>{t.noStudents}</span>
                </div>
              ) : (
                filteredStudents.map((student) => {
                  const cls = getStudentClass(student.id);
                  const parent = getStudentParent(student.id);
                  const finance = getStudentFinance(student);
                  return (
                    <div key={student.id} className={`${cardClass} p-4 overflow-hidden`}>
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 overflow-hidden">
                          {student.photo_url ? (
                            <img src={student.photo_url} alt={getFullName(student)} className="w-full h-full object-cover" />
                          ) : <UserRound size={20} className="text-blue-500" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-bold truncate" title={getFullName(student)}>{getFullName(student) || "N/A"}</h3>
                              <p className="text-[11px] text-blue-500 font-mono font-bold mt-0.5 truncate">{student.admission_number || "N/A"}</p>
                            </div>
                            <button type="button" onClick={() => setViewingStudent(student)} title={t.view} className="p-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition shrink-0">
                              <UserRound size={16} />
                            </button>
                          </div>
                          <div className="mt-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${student.status === "active" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border border-rose-500/20"}`}>
                              {student.status === "active" ? <CheckCircle2 size={11} /> : <AlertCircle size={11} />}
                              {student.status === "active" ? t.activeStatus : t.inactiveStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <MobileInfo icon={<BookOpen size={14} />} label={t.class} value={getClassDisplay(cls)} darkMode={darkMode} />
                        <MobileInfo icon={<UserRoundCheck size={14} />} label={t.parent} value={parent?.full_name || "—"} darkMode={darkMode} />
                        <MobileInfo icon={<Phone size={14} />} label={t.phone} value={student.phone || "—"} darkMode={darkMode} />
                        <MobileInfo
                          icon={<WalletCards size={14} />}
                          label={t.balance}
                          value={!isOnline && feesList.length === 0 ? "—" : formatMoney(finance.balance)}
                          darkMode={darkMode}
                          valueClassName={finance.balance > 0 ? "text-amber-500" : "text-emerald-500"}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>

      {/* ===================================================
          STUDENT DETAILS MODAL
      =================================================== */}

      {viewingStudent && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setViewingStudent(null)}
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-3xl lg:translate-x-24 max-h-[85vh] flex flex-col rounded-3xl border overflow-hidden z-10 transition-all duration-300 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_40px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-20 px-6 py-5 border-b border-inherit bg-inherit flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-black">
                  {t.studentDetails}
                </h2>
                <p className={`text-sm mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {getFullName(viewingStudent)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                className="h-9 w-9 rounded-xl hover:bg-slate-500/10 flex items-center justify-center transition"
              >
                <X size={19} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-6 scrollbar-thin">

            {/* STUDENT PROFILE */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="
                  w-16
                  h-16
                  rounded-2xl
                  bg-blue-500/10
                  border
                  border-blue-500/20
                  flex
                  items-center
                  justify-center
                  overflow-hidden
                "
              >
                {viewingStudent.photo_url ? (
                  <img
                    src={
                      viewingStudent.photo_url
                    }
                    alt={getFullName(
                      viewingStudent
                    )}
                    className="
                      w-full
                      h-full
                      object-cover
                    "
                  />
                ) : (
                  <GraduationCap
                    size={30}
                    className="text-blue-500"
                  />
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-lg font-bold truncate">
                  {getFullName(
                    viewingStudent
                  ) || "—"}
                </h3>

                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`
                      inline-flex
                      items-center
                      gap-1.5
                      px-2.5
                      py-1
                      rounded-full
                      text-[11px]
                      font-semibold
                      ${
                        viewingStudent.status ===
                        "active"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-rose-500/10 text-rose-500"
                      }
                    `}
                  >
                    {viewingStudent.status ===
                    "active" ? (
                      <CheckCircle2
                        size={12}
                      />
                    ) : (
                      <AlertCircle
                        size={12}
                      />
                    )}

                    {viewingStudent.status ===
                    "active"
                      ? t.activeStatus
                      : t.inactiveStatus}
                  </span>

                  {!isOnline && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-500">
                      <WifiOff
                        size={11}
                      />

                      {t.offline}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* BASIC DETAILS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DetailItem
                icon={
                  <UserRound
                    size={16}
                  />
                }
                label={t.admissionId}
                value={
                  viewingStudent.admission_number ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <BookOpen
                    size={16}
                  />
                }
                label={t.class}
                value={getClassDisplay(
                  getStudentClass(
                    viewingStudent.id
                  )
                )}
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <Building2
                    size={16}
                  />
                }
                label={t.branch}
                value={
                  getStudentBranch(
                    viewingStudent.school_branch_id
                  )
                    ?.branch_name ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <UserRoundCheck
                    size={16}
                  />
                }
                label={t.parent}
                value={
                  getStudentParent(
                    viewingStudent.id
                  )
                    ?.full_name ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <Phone
                    size={16}
                  />
                }
                label={t.phone}
                value={
                  viewingStudent.phone ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <Mail
                    size={16}
                  />
                }
                label={t.email}
                value={
                  viewingStudent.email ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <UserRound
                    size={16}
                  />
                }
                label={t.gender}
                value={
                  viewingStudent.gender ||
                  "—"
                }
                darkMode={
                  darkMode
                }
              />

              <DetailItem
                icon={
                  <GraduationCap
                    size={16}
                  />
                }
                label={t.class}
                value={getClassDisplay(
                  getStudentClass(
                    viewingStudent.id
                  )
                )}
                darkMode={
                  darkMode
                }
              />
            </div>

            {/* PARENT CARD */}
            <div
              className={`
                mt-5
                p-4
                rounded-xl
                border
                ${
                  darkMode
                    ? "bg-[#111827]/80 border-white/10 backdrop-blur-md"
                    : "bg-white/80 border-slate-200 backdrop-blur-md"
                }
              `}
            >
              <div className="flex items-center gap-2 mb-3">
                <UserRoundCheck
                  size={18}
                  className="text-blue-500"
                />

                <h3 className="font-bold text-sm">
                  {t.parent}
                </h3>
              </div>

              {getStudentParent(
                viewingStudent.id
              ) ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FinanceMini
                    label={t.parent}
                    value={
                      getStudentParent(
                        viewingStudent.id
                      )
                        ?.full_name ||
                      "—"
                    }
                    darkMode={
                      darkMode
                    }
                  />

                  <FinanceMini
                    label={t.phone}
                    value={
                      getStudentParent(
                        viewingStudent.id
                      )
                        ?.phone ||
                      "—"
                    }
                    darkMode={
                      darkMode
                    }
                  />

                  <FinanceMini
                    label={t.email}
                    value={
                      getStudentParent(
                        viewingStudent.id
                      )
                        ?.email ||
                      "—"
                    }
                    darkMode={
                      darkMode
                    }
                  />
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {t.parentNotAvailable}
                </p>
              )}
            </div>

            {/* FINANCIAL SUMMARY */}
            <div
              className={`
                mt-5
                p-4
                rounded-xl
                border
                ${
                  darkMode
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : "bg-emerald-50 border-emerald-200"
                }
              `}
            >
              <div className="flex items-center gap-2 mb-4">
                <WalletCards
                  size={18}
                  className="text-emerald-500"
                />

                <h3 className="font-bold text-sm">
                  {t.paymentInfo}
                </h3>
              </div>

              {isOnline ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <FinanceMini
                    label={t.totalFees}
                    value={formatMoney(
                      getStudentFinance(
                        viewingStudent
                      ).totalFees
                    )}
                    darkMode={
                      darkMode
                    }
                  />

                  <FinanceMini
                    label={t.totalPaid}
                    value={formatMoney(
                      getStudentFinance(
                        viewingStudent
                      ).totalPaid
                    )}
                    darkMode={
                      darkMode
                    }
                  />

                  <FinanceMini
                    label={t.balance}
                    value={formatMoney(
                      getStudentFinance(
                        viewingStudent
                      ).balance
                    )}
                    darkMode={
                      darkMode
                    }
                  />
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {t.financeUnavailable}
                </p>
              )}
            </div>

            {/* PAYMENT HISTORY */}
            <div
              className={`
                mt-5
                p-4
                rounded-xl
                border
                ${
                  darkMode
                    ? "bg-[#111827]/80 border-white/10 backdrop-blur-md"
                    : "bg-white/80 border-slate-200 backdrop-blur-md"
                }
              `}
            >
              <div className="flex items-center gap-2 mb-4">
                <History
                  size={18}
                  className="text-blue-500"
                />

                <h3 className="font-bold text-sm">
                  {t.paymentHistory}
                </h3>
              </div>

              {isOnline ? (
                getStudentPayments(
                  viewingStudent.id
                ).length ? (
                  <div className="space-y-2">
                    {getStudentPayments(
                      viewingStudent.id
                    ).map(
                      (
                        payment
                      ) => (
                        <div
                          key={
                            payment.id
                          }
                          className={`
                            flex
                            items-center
                            justify-between
                            gap-3
                            p-3
                            rounded-xl
                            border
                            ${
                              darkMode
                                ? "bg-[#111827] border-slate-800"
                                : "bg-white border-slate-200"
                            }
                          `}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="
                                w-9
                                h-9
                                rounded-lg
                                bg-emerald-500/10
                                flex
                                items-center
                                justify-center
                                shrink-0
                              "
                            >
                              <CreditCard
                                size={
                                  16
                                }
                                className="text-emerald-500"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold truncate">
                                {payment.receipt_number ||
                                  payment.transaction_reference ||
                                  "—"}
                              </p>

                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {formatDate(
                                  payment.payment_date ||
                                    payment.payment_date_actual
                                )}
                                {" • "}
                                {payment.payment_method ||
                                  "—"}
                              </p>
                            </div>
                          </div>

                          <span className="font-black text-emerald-500 whitespace-nowrap">
                            {formatMoney(
                              Number(
                                payment.amount_paid ||
                                  0
                              )
                            )}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="text-center py-5">
                    <History
                      size={28}
                      className="mx-auto text-slate-500 mb-2"
                    />

                    <p className="text-xs text-slate-400">
                      {t.noPayments}
                    </p>
                  </div>
                )
              ) : (
                <p className="text-xs text-slate-400">
                  {t.financeUnavailable}
                </p>
              )}
            </div>

            </div>

            {/* CLOSE */}
            <div className={`flex justify-end p-4 border-t shrink-0 ${darkMode ? "border-slate-800 bg-[#111827]" : "border-slate-200 bg-white"}`}>
              <button
                type="button"
                onClick={() =>
                  setViewingStudent(
                    null
                  )
                }
                className="
                  px-5
                  py-2.5
                  rounded-xl
                  bg-blue-600
                  hover:bg-blue-500
                  text-white
                  text-sm
                  font-bold
                  transition
                "
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/* =========================================================
   SKELETON LOADING
========================================================= */

function SkeletonPulse({
  className = "",
  darkMode,
}: {
  className?: string;
  darkMode: boolean;
}) {
  return (
    <div
      className={`animate-pulse rounded-xl ${
        darkMode ? "bg-slate-800/85" : "bg-slate-200/85"
      } ${className}`}
    />
  );
}

function CashierPageSkeleton({
  darkMode,
  cardClass,
}: {
  darkMode: boolean;
  cardClass: string;
}) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading students">
      {/* HEADER SKELETON */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <SkeletonPulse className="h-12 w-12 rounded-2xl shrink-0" darkMode={darkMode} />
            <SkeletonPulse className="h-8 w-44" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-4 w-64 sm:w-80" darkMode={darkMode} />
        </div>

        <div className="flex items-center gap-2">
          <SkeletonPulse className="h-10 w-24 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-10 w-28 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-10 w-32 rounded-xl" darkMode={darkMode} />
        </div>
      </div>

      {/* READ ONLY NOTICE SKELETON */}
      <SkeletonPulse className="h-12 w-full rounded-xl" darkMode={darkMode} />

      {/* 3-CARD STATS SKELETON */}
      <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        <div className={`${cardClass} p-4 sm:p-6 flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
            <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} p-4 sm:p-6 flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonPulse className="h-3 w-28" darkMode={darkMode} />
            <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} col-span-2 xl:col-span-1 p-4 flex items-center gap-3`}>
          <SkeletonPulse className="h-16 w-16 rounded-full shrink-0" darkMode={darkMode} />
          <div className="flex-1 space-y-2">
            <SkeletonPulse className="h-4 w-28" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-full" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-4/5" darkMode={darkMode} />
          </div>
        </div>
      </div>

      {/* FILTER BAR SKELETON */}
      <div className={`${cardClass} p-4 flex flex-col lg:flex-row gap-3`}>
        <SkeletonPulse className="h-10 flex-1" darkMode={darkMode} />
        <SkeletonPulse className="h-10 lg:w-44" darkMode={darkMode} />
        <SkeletonPulse className="h-10 lg:w-44" darkMode={darkMode} />
      </div>

      {/* DESKTOP TABLE SKELETON */}
      <div className={`${cardClass} hidden md:block overflow-hidden p-4`}>
        <div className="pb-3.5 border-b border-slate-500/10 grid grid-cols-7 gap-4">
          {Array.from({ length: 7 }).map((_, idx) => (
            <SkeletonPulse key={`cth-${idx}`} className="h-3.5 w-full" darkMode={darkMode} />
          ))}
        </div>
        <div className="divide-y divide-slate-500/10">
          {Array.from({ length: 6 }).map((_, rowIdx) => (
            <div key={`ctr-${rowIdx}`} className="py-4 grid grid-cols-7 gap-4 items-center">
              <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
              <div className="flex items-center gap-2.5">
                <SkeletonPulse className="h-9 w-9 rounded-xl shrink-0" darkMode={darkMode} />
                <div className="space-y-1.5 flex-1">
                  <SkeletonPulse className="h-4 w-28" darkMode={darkMode} />
                  <SkeletonPulse className="h-3 w-20" darkMode={darkMode} />
                </div>
              </div>
              <SkeletonPulse className="h-6 w-20 rounded-lg" darkMode={darkMode} />
              <div className="space-y-1.5">
                <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
                <SkeletonPulse className="h-3 w-20" darkMode={darkMode} />
              </div>
              <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
              <SkeletonPulse className="h-6 w-16 rounded-full" darkMode={darkMode} />
              <div className="flex justify-end">
                <SkeletonPulse className="h-8 w-8 rounded-lg" darkMode={darkMode} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE CARDS SKELETON */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={`cmcard-${idx}`} className={`${cardClass} p-4 space-y-4`}>
            <div className="flex items-start gap-3">
              <SkeletonPulse className="h-12 w-12 rounded-2xl shrink-0" darkMode={darkMode} />
              <div className="flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5 flex-1">
                    <SkeletonPulse className="h-4 w-32" darkMode={darkMode} />
                    <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
                  </div>
                  <SkeletonPulse className="h-9 w-9 rounded-xl shrink-0" darkMode={darkMode} />
                </div>
                <SkeletonPulse className="h-6 w-16 rounded-full" darkMode={darkMode} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <SkeletonPulse className="h-14 rounded-xl" darkMode={darkMode} />
              <SkeletonPulse className="h-14 rounded-xl" darkMode={darkMode} />
              <SkeletonPulse className="h-14 rounded-xl" darkMode={darkMode} />
              <SkeletonPulse className="h-14 rounded-xl" darkMode={darkMode} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MOBILE INFO
========================================================= */

function MobileInfo({
  icon,
  label,
  value,
  darkMode,
  valueClassName = "",
}: {
  icon: ReactNode;
  label: string;
  value: string;
  darkMode: boolean;
  valueClassName?: string;
}) {
  return (
    <div
      className={`
        min-w-0 p-3 rounded-xl border
        ${
          darkMode
            ? "bg-[#0B1120] border-slate-800"
            : "bg-slate-50 border-slate-200"
        }
      `}
    >
      <div className="flex items-center gap-1.5 text-slate-400 mb-1">
        <span className="text-blue-500 shrink-0">{icon}</span>
        <span className="text-[9px] uppercase tracking-wide font-semibold truncate">
          {label}
        </span>
      </div>
      <p
        className={`text-xs font-bold truncate ${
          valueClassName || (darkMode ? "text-slate-200" : "text-slate-800")
        }`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   FINANCE MINI
========================================================= */

function FinanceMini({
  label,
  value,
  darkMode,
}: {
  label: string;
  value: string;
  darkMode: boolean;
}) {
  return (
    <div
      className={`
        p-3
        rounded-lg
        border
        ${
          darkMode
            ? "bg-[#0B1120] border-slate-800"
            : "bg-white border-slate-200"
        }
      `}
    >
      <p className="text-[9px] uppercase tracking-wide text-slate-400 truncate">
        {label}
      </p>

      <p className="text-xs font-black mt-1 truncate">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

function DetailItem({
  icon,
  label,
  value,
  darkMode,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  darkMode: boolean;
}) {
  return (
    <div
      className={`
        p-3
        rounded-xl
        border
        ${
          darkMode
            ? "bg-[#0B1120] border-slate-800"
            : "bg-slate-50 border-slate-200"
        }
      `}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-blue-500">
          {icon}
        </span>

        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
          {label}
        </span>
      </div>

      <p className="text-sm font-semibold truncate">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   GENDER DISTRIBUTION + STAT CARDS
========================================================= */

type StudentTranslations = (typeof translations)[keyof typeof translations];

function GenderDistributionCard({
  darkMode,
  male,
  female,
  other,
  total,
  t,
}: {
  darkMode: boolean;
  male: number;
  female: number;
  other: number;
  total: number;
  t: StudentTranslations;
}) {
  const malePct = total ? (male / total) * 100 : 0;
  const femalePct = total ? (female / total) * 100 : 0;
  const maleEnd = malePct;
  const femaleEnd = malePct + femalePct;

  const background = total
    ? `conic-gradient(#3b82f6 0% ${maleEnd}%, #ec4899 ${maleEnd}% ${femaleEnd}%, #94a3b8 ${femaleEnd}% 100%)`
    : `conic-gradient(${darkMode ? "#334155" : "#cbd5e1"} 0% 100%)`;

  return (
    <div
      className={`h-full min-w-0 rounded-2xl p-4 border backdrop-blur-md transition ${
        darkMode
          ? "bg-[#111827]/90 border-blue-500/20 text-white shadow-xl"
          : "bg-white/90 border-slate-200 text-slate-900 shadow-lg"
      }`}
    >
      <div className="h-full flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm font-black">{t.genderDistribution}</h3>
          <p className={`text-[11px] mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            {t.totalStudents}
          </p>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-16 h-16 rounded-full relative shrink-0"
            style={{ background }}
            aria-label={`${t.maleStudents}: ${male}, ${t.femaleStudents}: ${female}`}
          >
            <div
              className={`absolute inset-[8px] rounded-full flex flex-col items-center justify-center ${
                darkMode ? "bg-[#111827]" : "bg-white"
              }`}
            >
              <span className="text-sm font-black">{total}</span>
              <span className="text-[8px] uppercase tracking-wider text-slate-400">{t.students}</span>
            </div>
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <GenderLegend label={t.maleStudents} count={male} percent={malePct} dotClass="bg-blue-500" darkMode={darkMode} />
            <GenderLegend label={t.femaleStudents} count={female} percent={femalePct} dotClass="bg-pink-500" darkMode={darkMode} />
            {other > 0 && (
              <GenderLegend
                label={t.otherStudents}
                count={other}
                percent={total ? (other / total) * 100 : 0}
                dotClass="bg-slate-400"
                darkMode={darkMode}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function GenderLegend({
  label,
  count,
  percent,
  dotClass,
  darkMode,
}: {
  label: string;
  count: number;
  percent: number;
  dotClass: string;
  darkMode: boolean;
}) {
  return (
    <div className="flex items-center gap-2 text-xs min-w-0">
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotClass}`} />
      <span className={`truncate ${darkMode ? "text-slate-300" : "text-slate-600"}`}>{label}</span>
      <span className="font-black ml-auto">{count}</span>
      <span className="text-[10px] text-slate-400 w-8 text-right shrink-0">{percent.toFixed(0)}%</span>
    </div>
  );
}

function StatCard({
  darkMode,
  label,
  value,
  icon,
  iconClass,
  loading,
}: {
  darkMode: boolean;
  label: string;
  value: string;
  icon: ReactNode;
  iconClass: string;
  loading: boolean;
}) {
  return (
    <div
      className={`relative h-full rounded-2xl p-4 sm:p-6 backdrop-blur-md border shadow-xl flex items-center justify-between gap-3 ${
        darkMode
          ? "bg-[#111827]/90 border-blue-500/20 text-white"
          : "bg-white/90 border-slate-200 text-slate-900"
      }`}
    >
      <div className="min-w-0">
        <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
          {label}
        </p>
        <h3 className="text-2xl font-black mt-1 min-h-8 flex items-center">
          {loading ? <Loader2 className="animate-spin text-blue-500" size={22} /> : value}
        </h3>
      </div>
      <div className={`p-3 rounded-xl shrink-0 ${iconClass}`}>{icon}</div>
    </div>
  );
}

/* =========================================================
   SMALL DATABASE ICON
========================================================= */

function DatabaseIcon() {
  return (
    <div className="w-4 h-4 rounded border border-amber-500/50 flex items-center justify-center shrink-0">
      <div className="w-2 h-1 rounded-full bg-amber-500/70" />
    </div>
  );
}