import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  Search,
  Eye,
  Loader2,
  GraduationCap,
  ShieldCheck,
  BookOpen,
  X,
  Building2,
  Phone,
  Mail,
  MapPin,
  CalendarDays,
  RefreshCw,
  UserRound,
  Info,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { useAuthStore } from "../../lib/authStore";
import { useToast } from "../../components/common/Toast";
import { db } from "../../offline/db";
import { getPendingSyncItems } from "../../offline/syncQueue";
import { syncNowWithRetry } from "../../offline";

type Language = "so" | "en" | "am";

type Student = {
  id: string;
  school_id: string;
  school_branch_id?: string | null;
  user_id?: string | null;
  parent_id?: string | null;
  admission_number?: string | null;
  first_name?: string | null;
  second_name?: string | null;
  Second_name?: string | null;
  last_name?: string | null;
  gender?: string | null;
  date_of_birth?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  blood_group?: string | null;
  photo_url?: string | null;
  admission_date?: string | null;
  issue_date?: string | null;
  status?: string | null;
  created_at?: string | null;
};

type ClassItem = {
  id: string;
  school_id?: string | null;
  school_branch_id?: string | null;
  class_name?: string | null;
  grade?: string | number | null;
  section?: string | null;
  room?: string | null;
  status?: string | null;
  class_teacher?: string | null;
  teacher_assigned?: boolean;
  teacher_scope_id?: string | null;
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
  occupation?: string | null;
  address?: string | null;
};

type StudentClassRow = {
  student_id?: string | null;
  class_id?: string | null;
  status?: string | null;
  school_branch_id?: string | null;
};

type OfflineStudentRow = {
  id?: string;
  school_id?: string;
  school_branch_id?: string | null;
  branch_id?: string | null;
  data?: Partial<Student>;
  [key: string]: unknown;
};

const translations = {
  so: {
    title: "Ardayda",
    subtitle: "Eeg oo la soco ardayda ku jirta laantaada iyo fasalladaada",
    search: "Ku raadi magaca, admission-ka ama telefoonka...",
    totalStudents: "Wadarta Ardayda",
    activeStudents: "Ardayda Firfircoon",
    classes: "Fasallada",
    students: "Arday",
    admissionId: "Admission ID",
    firstName: "Magaca Koowaad",
    secondName: "Magaca Labaad",
    lastName: "Magaca Aabbaha",
    gender: "Jinsi",
    phone: "Telefoon",
    email: "Email",
    address: "Cinwaan",
    dob: "Taariikhda Dhalashada",
    admissionDate: "Taariikhda Diiwaangelinta",
    status: "Xaalad",
    active: "Firfircoon",
    inactive: "Aan Firfircoonayn",
    graduated: "Qalin-jabiyey",
    allClasses: "Dhammaan Fasallada",
    allStatus: "Dhammaan Xaaladaha",
    male: "Lab",
    female: "Dheddig",
    noStudents: "Arday lama helin",
    loading: "Xogta ardayda ayaa la soo dejinayaa...",
    studentDetails: "Faahfaahinta Ardayga",
    close: "Xir",
    view: "Eeg",
    teacherView: "Teacher View",
    readOnly: "Read-only — macluumaadka ardayda oo keliya",
    online: "Online",
    offline: "Offline",
    cached: "Waxaad arkaysaa xogta kaydsan ee offline-ka.",
    sync: "Sync...",
    pending: "pending",
    refresh: "Cusboonaysii",
    branch: "Laanta",
    class: "Fasal",
    parent: "Waalid",
    school: "School",
    academic: "Macluumaadka Waxbarashada",
    contact: "Macluumaadka Xiriirka",
    studentInfo: "Macluumaadka Ardayga",
    schoolInfo: "Macluumaadka School-ka",
    noClass: "Fasal looma qoondeyn",
    noParent: "Waalid xogtiisa lama helin",
    missingSchool: "School profile lama helin.",
    missingBranch: "Teacher-kan looma qoondeyn School Branch.",
    accessDenied: "Ma lihid oggolaanshaha Teacher Students.",
    error: "Khalad ayaa dhacay.",
    genderUnknown: "—",
    genderDistribution: "Qaybinta Jinsiga",
    assignedClassesOnly: "Kaliya fasallada laguu qoondeeyey",
    maleStudents: "Ardayda Lab",
    femaleStudents: "Ardayda Dheddig",
    otherStudents: "Aan la cayimin",
    noAssignedClasses: "Weli fasal laguu qoondeeyey ma jiro.",
  },
  en: {
    title: "Students",
    subtitle: "View and monitor students in your branch and classes",
    search: "Search by name, admission number or phone...",
    totalStudents: "Total Students",
    activeStudents: "Active Students",
    classes: "Classes",
    students: "Students",
    admissionId: "Admission ID",
    firstName: "First Name",
    secondName: "Second Name",
    lastName: "Father's Name",
    gender: "Gender",
    phone: "Phone",
    email: "Email",
    address: "Address",
    dob: "Date of Birth",
    admissionDate: "Admission Date",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    graduated: "Graduated",
    allClasses: "All Classes",
    allStatus: "All Status",
    male: "Male",
    female: "Female",
    noStudents: "No students found",
    loading: "Loading students...",
    studentDetails: "Student Details",
    close: "Close",
    view: "View",
    teacherView: "Teacher View",
    readOnly: "Read-only — student information only",
    online: "Online",
    offline: "Offline",
    cached: "You are viewing cached offline data.",
    sync: "Sync...",
    pending: "pending",
    refresh: "Refresh",
    branch: "Branch",
    class: "Class",
    parent: "Parent",
    school: "School",
    academic: "Academic Information",
    contact: "Contact Information",
    studentInfo: "Student Information",
    schoolInfo: "School Information",
    noClass: "No class assigned",
    noParent: "Parent information is not available",
    missingSchool: "School profile was not found.",
    missingBranch: "This teacher has no assigned school branch.",
    accessDenied: "You do not have permission to access Teacher Students.",
    error: "Something went wrong.",
    genderUnknown: "—",
    genderDistribution: "Gender Distribution",
    assignedClassesOnly: "Only classes assigned to you",
    maleStudents: "Male Students",
    femaleStudents: "Female Students",
    otherStudents: "Not specified",
    noAssignedClasses: "No classes have been assigned to you yet.",
  },
  am: {
    title: "ተማሪዎች",
    subtitle: "በቅርንጫፍዎ እና በክፍሎችዎ ውስጥ ያሉ ተማሪዎችን ይመልከቱ",
    search: "በስም፣ በመግቢያ ቁጥር ወይም በስልክ ይፈልጉ...",
    totalStudents: "ጠቅላላ ተማሪዎች",
    activeStudents: "ንቁ ተማሪዎች",
    classes: "ክፍሎች",
    students: "ተማሪዎች",
    admissionId: "የመግቢያ ቁጥር",
    firstName: "የመጀመሪያ ስም",
    secondName: "ሁለተኛ ስም",
    lastName: "የአባት ስም",
    gender: "ጾታ",
    phone: "ስልክ",
    email: "ኢሜይል",
    address: "አድራሻ",
    dob: "የትውልድ ቀን",
    admissionDate: "የመግቢያ ቀን",
    status: "ሁኔታ",
    active: "ንቁ",
    inactive: "ንቁ ያልሆነ",
    graduated: "ተመርቋል",
    allClasses: "ሁሉም ክፍሎች",
    allStatus: "ሁሉም ሁኔታዎች",
    male: "ወንድ",
    female: "ሴት",
    noStudents: "ምንም ተማሪ አልተገኘም",
    loading: "ተማሪዎች በመጫን ላይ...",
    studentDetails: "የተማሪ ዝርዝር",
    close: "ዝጋ",
    view: "ይመልከቱ",
    teacherView: "የአስተማሪ እይታ",
    readOnly: "ለንባብ ብቻ — የተማሪ መረጃ",
    online: "Online",
    offline: "Offline",
    cached: "የተቀመጠ የOffline መረጃ እያዩ ነው።",
    sync: "Sync...",
    pending: "በመጠባበቅ ላይ",
    refresh: "አድስ",
    branch: "ቅርንጫፍ",
    class: "ክፍል",
    parent: "ወላጅ",
    school: "ትምህርት ቤት",
    academic: "የትምህርት መረጃ",
    contact: "የመገናኛ መረጃ",
    studentInfo: "የተማሪ መረጃ",
    schoolInfo: "የትምህርት ቤት መረጃ",
    noClass: "ክፍል አልተመደበም",
    noParent: "የወላጅ መረጃ የለም",
    missingSchool: "የትምህርት ቤቱ መረጃ አልተገኘም።",
    missingBranch: "ለዚህ አስተማሪ የትምህርት ቤት ቅርንጫፍ አልተመደበም።",
    accessDenied: "የTeacher Students ፈቃድ የለዎትም።",
    error: "ስህተት ተከስቷል።",
    genderUnknown: "—",
    genderDistribution: "የጾታ ስርጭት",
    assignedClassesOnly: "ለእርስዎ የተመደቡ ክፍሎች ብቻ",
    maleStudents: "ወንድ ተማሪዎች",
    femaleStudents: "ሴት ተማሪዎች",
    otherStudents: "ያልተገለጸ",
    noAssignedClasses: "እስካሁን ምንም ክፍል አልተመደበልዎትም።",
  },
};

function browserOnline() {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function normalizeGenderKey(gender?: string | null): "male" | "female" | null {
  const normalized = String(gender || "").trim().toLowerCase();
  if (!normalized) return null;
  if (["male", "m", "man", "boy", "lab", "ወንድ"].includes(normalized)) {
    return "male";
  }
  if (["female", "f", "woman", "girl", "dheddig", "ሴት"].includes(normalized)) {
    return "female";
  }
  return null;
}

function normalizeStudent(row: OfflineStudentRow | Student): Student | null {
  const source = (row as OfflineStudentRow)?.data ?? row;
  if (!source?.id || !source?.school_id) return null;
  return {
    ...(source as Student),
    id: String(source.id),
    school_id: String(source.school_id),
    school_branch_id:
      (source as Student).school_branch_id ??
      (source as OfflineStudentRow).branch_id ??
      (source as OfflineStudentRow).school_branch_id ??
      null,
    gender:
      (source as Student).gender ??
      ((source as Record<string, unknown>).sex as string | null | undefined) ??
      null,
  };
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

function fullName(student?: Student | null) {
  if (!student) return "—";
  return (
    [
      student.first_name,
      student.second_name || student.Second_name,
      student.last_name,
    ]
      .filter(Boolean)
      .join(" ") || "—"
  );
}

function initials(student?: Student | null) {
  const name = fullName(student)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2);
  return name.map((part) => part[0]?.toUpperCase()).join("") || "S";
}

export default function TeacherStudents() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();
  const { toast } = useToast();

  const t = translations[(language as Language) || "so"] || translations.so;

  const rawRole =
    (profile as any)?.role ??
    (profile as any)?.role_name ??
    (profile as any)?.roleName ??
    (profile as any)?.roles?.name ??
    (profile as any)?.roles?.role ??
    "";

  const role = String(rawRole)
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, "_");

  const canAccess = role === "teacher";
  const schoolId = profile?.school_id || "";
  const branchId = profile?.school_branch_id || "";

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [classesList, setClassesList] = useState<ClassItem[]>([]);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [parentsList, setParentsList] = useState<Parent[]>([]);
  const [studentClassesMap, setStudentClassesMap] = useState<
    Record<string, string[]>
  >({});
  const [assignedClassIds, setAssignedClassIds] = useState<string[]>([]);
  const [teacherId, setTeacherId] = useState(
    String((profile as any)?.teacher_id || (profile as any)?.teacherId || "")
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedClassFilter, setSelectedClassFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isOnline, setIsOnline] = useState(browserOnline());
  const [syncing, setSyncing] = useState(false);
  const [pendingMutations, setPendingMutations] = useState(0);
  const [offlineNotice, setOfflineNotice] = useState("");
  const [academicYear, setAcademicYear] = useState("");

  useEffect(() => {
    if (!selectedStudent) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedStudent(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedStudent]);

  const genderCounts = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;
    students.forEach((student) => {
      const normalized = normalizeGenderKey(student.gender);
      if (normalized === "male") male += 1;
      else if (normalized === "female") female += 1;
      else other += 1;
    });
    return { male, female, other };
  }, [students]);

  const cardClass = `relative rounded-2xl p-4 sm:p-6 backdrop-blur-md border shadow-xl transition-all duration-300 ${
    darkMode
      ? "bg-[#111827]/90 border-blue-500/20 text-white"
      : "bg-white/90 border-slate-200 text-slate-900"
  }`;

  const inputClass = `w-full px-3 py-2.5 rounded-xl border outline-none text-xs sm:text-sm transition ${
    darkMode
      ? "bg-[#1F2937] border-slate-700 text-white placeholder-slate-500"
      : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
  }`;

  const muted = darkMode ? "text-slate-400" : "text-slate-600";

  async function updatePendingCount() {
    if (!schoolId) return;
    try {
      const items = await getPendingSyncItems();
      setPendingMutations(
        items.filter(
          (item: any) => item.schoolId === schoolId && item.entity === "students"
        ).length
      );
    } catch {
      setPendingMutations(0);
    }
  }

  function getCachedTeacherId() {
    if (teacherId) return teacherId;
    if (typeof localStorage === "undefined" || !profile?.id) return "";
    return localStorage.getItem(`maamulx:teacher-id:${profile.id}`) || "";
  }

  async function saveOfflineSnapshot(
    nextStudents: Student[],
    nextClasses: ClassItem[],
    nextBranch: Branch | null,
    nextParents: Parent[],
    nextRelations: Record<string, string[]>,
    scopedTeacherId: string,
    scopedClassIds: string[]
  ) {
    if (!schoolId) return;
    try {
      await Promise.all([
        db.students.bulkPut(nextStudents as any[]),
        db.classes.bulkPut(
          nextClasses.map((item) => ({
            ...item,
            teacher_assigned: scopedClassIds.includes(item.id),
            teacher_scope_id: scopedTeacherId || null,
          })) as any[]
        ),
        db.branches.bulkPut(nextBranch ? ([nextBranch] as any[]) : []),
        db.parents.bulkPut(nextParents as any[]),
        db.studentClasses.bulkPut(
          Object.entries(nextRelations).flatMap(([studentId, classIds]) =>
            classIds.map((classId) => ({
              id: `${studentId}:${classId}`,
              school_id: schoolId,
              student_id: studentId,
              class_id: classId,
              school_branch_id: branchId,
              status: "active",
            }))
          ) as any[]
        ),
      ]);
    } catch (error) {
      console.warn("Teacher student cache snapshot failed:", error);
    }
  }

  async function loadOffline() {
    if (!schoolId || !branchId) return false;
    try {
      const [studentRows, classRows, branchRows, parentRows, relationRows] =
        await Promise.all([
          db.students.where("school_id").equals(schoolId).toArray(),
          db.classes.where("school_id").equals(schoolId).toArray(),
          db.branches.where("school_id").equals(schoolId).toArray(),
          db.parents.where("school_id").equals(schoolId).toArray(),
          db.studentClasses.where("school_id").equals(schoolId).toArray(),
        ]);

      const cachedStudents = (studentRows as any[])
        .map((row) => normalizeStudent(row))
        .filter((student): student is Student => Boolean(student))
        .filter((student) => student.school_branch_id === branchId);

      const cachedTeacherId = getCachedTeacherId();
      const cachedClasses = (classRows as any[]).filter(
        (item) =>
          (item.school_branch_id ?? item.branch_id) === branchId &&
          item.status !== "inactive" &&
          item.teacher_assigned === true &&
          (!cachedTeacherId || item.teacher_scope_id === cachedTeacherId)
      ) as ClassItem[];

      const cachedAssignedIds = cachedClasses.map((item) => item.id);
      setAssignedClassIds(cachedAssignedIds);

      const cachedBranch =
        ((branchRows as any[]).find((item) => item.id === branchId) as Branch) ||
        null;

      const studentIds = new Set(cachedStudents.map((student) => student.id));
      const relationMap: Record<string, string[]> = {};

      (relationRows as any[]).forEach((row) => {
        const relation = row?.data ?? row;
        if (
          !studentIds.has(relation.student_id) ||
          !relation.class_id ||
          !cachedAssignedIds.includes(String(relation.class_id))
        ) {
          return;
        }

        if (!relationMap[relation.student_id]) {
          relationMap[relation.student_id] = [];
        }
        if (!relationMap[relation.student_id].includes(relation.class_id)) {
          relationMap[relation.student_id].push(relation.class_id);
        }
      });

      const parentIds = new Set(
        cachedStudents.map((student) => student.parent_id).filter(Boolean)
      );

      const cachedParents = (parentRows as any[]).filter((parent) =>
        parentIds.has(parent.id)
      ) as Parent[];

      const assignedStudentIds = new Set(Object.keys(relationMap));
      const assignedCachedStudents = cachedStudents.filter((student) =>
        assignedStudentIds.has(student.id)
      );

      setStudents(assignedCachedStudents);
      setClassesList(cachedClasses);
      setBranch(cachedBranch);
      setParentsList(cachedParents);
      setStudentClassesMap(relationMap);
      setOfflineNotice(t.cached);
      await updatePendingCount();

      return cachedStudents.length > 0 || cachedClasses.length > 0;
    } catch (error) {
      console.error("Teacher offline load error:", error);
      return false;
    }
  }

  async function loadData() {
    if (!schoolId) {
      setLoading(false);
      return;
    }

    if (!branchId) {
      setStudents([]);
      setClassesList([]);
      setBranch(null);
      setParentsList([]);
      setStudentClassesMap({});
      setAssignedClassIds([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setOfflineNotice("");

    if (!browserOnline()) {
      setIsOnline(false);
      await loadOffline();
      setLoading(false);
      return;
    }

    try {
      setIsOnline(true);
      setSyncing(true);
      try {
        await syncNowWithRetry(1);
      } finally {
        setSyncing(false);
      }

      await updatePendingCount();

      const teacherResult = await supabase
        .from("teachers")
        .select("id")
        .eq("school_id", schoolId)
        .eq("user_id", (profile as any)?.id || "")
        .maybeSingle();

      if (teacherResult.error) throw teacherResult.error;

      const resolvedTeacherId =
        teacherResult.data?.id ||
        String((profile as any)?.teacher_id || (profile as any)?.teacherId || "");

      setTeacherId(resolvedTeacherId);

      if (
        resolvedTeacherId &&
        typeof localStorage !== "undefined" &&
        profile?.id
      ) {
        localStorage.setItem(
          `maamulx:teacher-id:${profile.id}`,
          resolvedTeacherId
        );
      }

      const [
        studentResult,
        classResult,
        branchResult,
        parentResult,
        relationResult,
        settingsResult,
        teacherAssignmentResult,
      ] = await Promise.all([
        supabase
          .from("students")
          .select("*")
          .eq("school_id", schoolId)
          .eq("school_branch_id", branchId)
          .order("created_at", { ascending: false }),
        supabase
          .from("classes")
          .select("*")
          .eq("school_id", schoolId)
          .eq("school_branch_id", branchId)
          .eq("status", "active")
          .order("class_name", { ascending: true }),
        supabase
          .from("school_branches")
          .select("id, school_id, branch_name, city")
          .eq("school_id", schoolId)
          .eq("id", branchId)
          .maybeSingle(),
        supabase
          .from("parents")
          .select("id, school_id, full_name, phone, email, occupation, address")
          .eq("school_id", schoolId),
        supabase
          .from("student_classes")
          .select("student_id, class_id, status, school_branch_id")
          .eq("school_branch_id", branchId),
        supabase
          .from("school_settings")
          .select("academic_year")
          .eq("school_id", schoolId)
          .maybeSingle(),
        resolvedTeacherId
          ? supabase
              .from("teacher_assignments")
              .select("class_id, teacher_id")
              .eq("teacher_id", resolvedTeacherId)
          : Promise.resolve({ data: [], error: null } as any),
      ]);

      if (studentResult.error) throw studentResult.error;
      if (classResult.error) throw classResult.error;
      if (branchResult.error) throw branchResult.error;
      if (relationResult.error) throw relationResult.error;
      if (teacherAssignmentResult.error) throw teacherAssignmentResult.error;

      const allClasses = (classResult.data || []) as (ClassItem & {
        class_teacher?: string | null;
      })[];

      const assignedClassIdsFromAssignments = (teacherAssignmentResult.data || [])
        .map((row: any) => row.class_id)
        .filter((id: string): id is string => Boolean(id));

      const classTeacherIds = resolvedTeacherId
        ? allClasses
            .filter((item) => item.class_teacher === resolvedTeacherId)
            .map((item) => item.id)
        : [];

      const nextAssignedClassIds = Array.from(
        new Set([...assignedClassIdsFromAssignments, ...classTeacherIds])
      );

      const nextClasses = allClasses.filter((item) =>
        nextAssignedClassIds.includes(item.id)
      ) as ClassItem[];

      const allowedClassIds = new Set(nextAssignedClassIds);

      const nextStudents = ((studentResult.data || []) as Student[])
        .map((row) => normalizeStudent(row))
        .filter((student): student is Student => Boolean(student))
        .filter((student) => student.school_branch_id === branchId);

      const nextBranch = (branchResult.data || null) as Branch | null;
      const nextParents = (parentResult.data || []) as Parent[];

      const nextRelations: Record<string, string[]> = {};
      (relationResult.data || []).forEach((row: StudentClassRow) => {
        if (
          !row.student_id ||
          !row.class_id ||
          row.status === "inactive" ||
          !allowedClassIds.has(row.class_id)
        ) {
          return;
        }
        if (!nextRelations[row.student_id]) {
          nextRelations[row.student_id] = [];
        }
        if (!nextRelations[row.student_id].includes(row.class_id)) {
          nextRelations[row.student_id].push(row.class_id);
        }
      });

      const assignedStudentIds = new Set(Object.keys(nextRelations));
      const assignedStudents = nextStudents.filter((student) =>
        assignedStudentIds.has(student.id)
      );

      setAssignedClassIds(nextAssignedClassIds);
      setStudents(assignedStudents);
      setClassesList(nextClasses);
      setBranch(nextBranch);
      setParentsList(nextParents);
      setStudentClassesMap(nextRelations);

      if (settingsResult.data?.academic_year) {
        setAcademicYear(String(settingsResult.data.academic_year));
      }

      await saveOfflineSnapshot(
        assignedStudents,
        nextClasses,
        nextBranch,
        nextParents,
        nextRelations,
        resolvedTeacherId,
        nextAssignedClassIds
      );

      await updatePendingCount();
    } catch (error: any) {
      console.error("Teacher Students online load error:", error);
      const loaded = await loadOffline();
      if (!loaded) {
        toast.error(error?.message || t.error);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!canAccess || !schoolId || !branchId) {
      setLoading(false);
      return;
    }
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAccess, schoolId, branchId]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void (async () => {
        setSyncing(true);
        try {
          await syncNowWithRetry(1);
          await loadData();
        } finally {
          setSyncing(false);
        }
      })();
    };

    const handleOffline = () => {
      setIsOnline(false);
      void loadOffline();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, branchId]);

  const getStudentClasses = (studentId: string) => {
    const ids = studentClassesMap[studentId] || [];
    return classesList.filter((classItem) => ids.includes(classItem.id));
  };

  const getStudentClassNames = (studentId: string) => {
    const assigned = getStudentClasses(studentId);
    if (!assigned.length) return t.noClass;
    return assigned
      .map((classItem) =>
        classItem.section
          ? `${classItem.class_name || ""} ${classItem.section}`.trim()
          : classItem.class_name || "—"
      )
      .join(", ");
  };

  const getParent = (parentId?: string | null) =>
    parentsList.find((parent) => parent.id === parentId) || null;

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return students.filter((student) => {
      const name = fullName(student).toLowerCase();
      const admission = String(student.admission_number || "").toLowerCase();
      const phone = String(student.phone || "").toLowerCase();
      const matchesSearch =
        !query ||
        name.includes(query) ||
        admission.includes(query) ||
        phone.includes(query);

      const matchesStatus =
        statusFilter === "all" || String(student.status || "") === statusFilter;

      const classIds = studentClassesMap[student.id] || [];
      const matchesClass =
        selectedClassFilter === "all" ||
        classIds.includes(selectedClassFilter);

      return matchesSearch && matchesStatus && matchesClass;
    });
  }, [
    students,
    searchTerm,
    statusFilter,
    selectedClassFilter,
    studentClassesMap,
  ]);

  const activeCount = students.filter(
    (student) => student.status === "active"
  ).length;

  const assignedClassCount = useMemo(() => {
    const ids = new Set<string>();
    Object.values(studentClassesMap).forEach((classIds: string[]) => {
      classIds.forEach((id) => ids.add(id));
    });
    return ids.size;
  }, [studentClassesMap]);

  const selectedParent = selectedStudent
    ? getParent(selectedStudent.parent_id)
    : null;

  if (!canAccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div
          className={`w-full max-w-lg rounded-3xl border p-8 text-center shadow-2xl ${
            darkMode
              ? "bg-[#111827]/90 border-slate-700 text-white"
              : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-rose-500/10 flex items-center justify-center">
            <ShieldCheck className="text-rose-500" size={30} />
          </div>
          <h2 className="text-xl font-black">{t.accessDenied}</h2>
          <p className={`text-sm mt-2 ${muted}`}>{t.readOnly}</p>
        </div>
      </div>
    );
  }

  if (!branchId) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div
          className={`w-full max-w-lg rounded-3xl border p-8 text-center shadow-2xl ${
            darkMode
              ? "bg-[#111827]/90 border-amber-500/20 text-white"
              : "bg-white border-amber-200 text-slate-900"
          }`}
        >
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-amber-500/10 flex items-center justify-center">
            <Building2 className="text-amber-500" size={30} />
          </div>
          <h2 className="text-xl font-black">{t.branch}</h2>
          <p className={`text-sm mt-2 ${muted}`}>{t.missingBranch}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-3 sm:p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
        darkMode
           ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30"
            : "bg-blue-10 border-blue-200"
      }`}
    >
      {/* BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode ? (
          <>
            <div
              className="absolute rounded-full blur-[35px]"
              style={{
                bottom: "-500px",
                left: "-150px",
                width: "650px",
                height: "650px",
                background:
                  "radial-gradient(circle, rgba(59,130,246,.55) 0%, rgba(29,78,216,.25) 45%, transparent 75%)",
              }}
            />
            <div
              className="absolute rounded-full blur-[45px]"
              style={{
                top: "10%",
                right: "-150px",
                width: "450px",
                height: "450px",
                background:
                  "radial-gradient(circle, rgba(59,130,246,.25) 0%, rgba(139,92,246,.1) 55%, transparent 75%)",
              }}
            />
          </>
        ) : (
          <>
            <div className="absolute top-[15%] -left-[100px] w-[280px] h-[280px] rounded-full bg-blue-100 opacity-70 blur-[8px]" />
            <div className="absolute top-[20%] -right-[100px] w-[260px] h-[260px] rounded-full bg-blue-100 opacity-70 blur-[8px]" />
          </>
        )}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(${
              darkMode ? "rgba(255,255,255,.06)" : "rgba(15,23,42,.035)"
            } 1.3px, transparent 1.3px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {loading ? (
          <TeacherPageSkeleton darkMode={darkMode} cardClass={cardClass} />
        ) : (
          <>
            {/* HEADER */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                      darkMode
                        ? "border-transparent bg-slate-800/50"
                        : "border-slate-200 bg-white shadow-sm"
                    }`}
                  >
                    <GraduationCap className="h-7 w-7 text-blue-500" />
                  </div>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                      {t.title}
                    </h1>
                    <p className={`text-xs sm:text-sm mt-1 ${muted}`}>
                      {t.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className={`flex items-center gap-2 h-11 px-3 rounded-xl border text-xs font-semibold ${
                    isOnline
                      ? darkMode
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : darkMode
                      ? "border-amber-500/20 bg-amber-500/10 text-amber-300"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                  title={
                    isOnline
                      ? "Online"
                      : "Offline — cached data is available and changes are queued"
                  }
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOnline ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  />
                  <span>{isOnline ? "Online" : "Offline"}</span>
                  {pendingMutations > 0 && (
                    <span className="rounded-full px-1.5 py-0.5 bg-blue-600 text-white">
                      {syncing ? "Sync..." : `${pendingMutations} pending`}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void loadData()}
                  disabled={loading}
                  className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition disabled:opacity-50 ${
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
                  <BookOpen size={15} />
                  {t.teacherView}
                </div>
              </div>
            </div>

            {offlineNotice && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
                  darkMode
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                <Info size={16} />
                {offlineNotice}
              </div>
            )}

            {/* STATS */}
            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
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
                icon={<ShieldCheck size={22} />}
                iconClass="bg-emerald-500/10 text-emerald-400"
                loading={false}
              />
              <div className="col-span-2 sm:col-span-1 xl:col-span-1 h-full">
                <div className="h-full [&>div]:h-full">
                  <StatCard
                    darkMode={darkMode}
                    label={t.classes}
                    value={String(assignedClassCount)}
                    icon={<BookOpen size={22} />}
                    iconClass="bg-purple-500/10 text-purple-400"
                    loading={false}
                  />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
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

            {assignedClassIds.length === 0 && (
              <div
                className={`rounded-2xl border px-4 py-3 text-xs ${
                  darkMode
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-200"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                {t.noAssignedClasses}
              </div>
            )}

            {/* FILTERS */}
            <div className={`${cardClass} space-y-3 p-3 sm:p-4`}>
              <div className="flex flex-col sm:flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder={t.search}
                    className={`${inputClass} pl-10`}
                  />
                </div>

                <select
                  value={selectedClassFilter}
                  onChange={(event) => setSelectedClassFilter(event.target.value)}
                  className={`${inputClass} md:w-[220px] cursor-pointer`}
                >
                  <option value="all">{t.allClasses || "Dhammaan Fasalladaada"}</option>
                  {classesList.map((classItem) => (
                    <option key={classItem.id} value={classItem.id}>
                      {classItem.class_name || "—"}
                      {classItem.section ? ` - ${classItem.section}` : ""}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={`${inputClass} md:w-[180px] cursor-pointer`}
                >
                  <option value="all">{t.allStatus}</option>
                  <option value="active">{t.active}</option>
                  <option value="inactive">{t.inactive}</option>
                  <option value="graduated">{t.graduated}</option>
                </select>
              </div>

              <div className={`flex items-center gap-2 text-[11px] ${muted}`}>
                <CheckCircle2 size={14} className="text-blue-500" />
                <span>{t.readOnly}</span>
              </div>
            </div>

            {/* TABLE — FITS THE AVAILABLE SCREEN WIDTH */}
            <div className={`${cardClass} hidden min-w-0 overflow-hidden lg:block`}>
              <table className="w-full table-fixed text-left border-collapse text-xs">
                  <thead>
                    <tr
                      className={`border-b text-[11px] uppercase tracking-wider ${
                        darkMode
                          ? "border-slate-800 text-slate-400"
                          : "border-slate-200 text-slate-500"
                      }`}
                    >
                      <th className="w-[13%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.admissionId}</th>
                      <th className="w-[11%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.firstName}</th>
                      <th className="w-[11%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.secondName}</th>
                      <th className="w-[11%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.lastName}</th>
                      <th className="w-[16%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.class}</th>
                      <th className="w-[9%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.gender}</th>
                      <th className="w-[12%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.phone}</th>
                      <th className="w-[11%] py-3 px-2 lg:px-3 whitespace-normal break-words">{t.status}</th>
                      <th className="w-[6%] py-3 px-2 lg:px-3 text-right whitespace-normal break-words">{t.view}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y text-xs sm:text-sm ${
                      darkMode ? "divide-slate-800/50" : "divide-slate-200"
                    }`}
                  >
                    {filteredStudents.length ? (
                      filteredStudents.map((student) => (
                        <tr
                          key={student.id}
                          className={`transition ${
                            darkMode ? "hover:bg-blue-500/5" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="min-w-0 py-3 px-2 lg:px-3 break-words">
                            <span className="font-mono font-bold text-blue-500 break-all">
                              {student.admission_number || "N/A"}
                            </span>
                          </td>
                          <td className="min-w-0 py-3 px-2 lg:px-3 font-bold break-words">
                            {student.first_name || "N/A"}
                          </td>
                          <td className={`min-w-0 py-3 px-2 lg:px-3 ${muted} break-words`}>
                            {student.second_name || student.Second_name || "-"}
                          </td>
                          <td className="min-w-0 py-3 px-2 lg:px-3 font-bold break-words">
                            {student.last_name || "N/A"}
                          </td>
                          <td className={`py-3 px-4 ${muted}`}>
                            <div className="flex min-w-0 items-start gap-1.5">
                              <BookOpen size={14} className="mt-0.5 shrink-0 text-blue-400" />
                              <span className="min-w-0 break-words">{getStudentClassNames(student.id)}</span>
                            </div>
                          </td>
                          <td className={`min-w-0 py-3 px-2 lg:px-3 font-medium ${muted} break-words`}>
                            {formatGender(student.gender, t)}
                          </td>
                          <td className={`py-3 px-4 ${muted}`}>
                            {student.phone || "-"}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={student.status} t={t} />
                          </td>
                          <td className="min-w-0 py-3 px-2 lg:px-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(student)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition font-semibold"
                            >
                              <Eye size={15} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="py-14 text-center text-slate-400">
                          {t.noStudents}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
            </div>

            {/* TABLET + MOBILE CARDS */}
            <div className="lg:hidden space-y-3">
              {filteredStudents.length === 0 ? (
                <div
                  className={`${cardClass} py-14 flex flex-col items-center gap-3 text-slate-400`}
                >
                  <Users size={38} />
                  <span>{t.noStudents}</span>
                </div>
              ) : (
                filteredStudents.map((student) => (
                  <div
                    key={`mobile-${student.id}`}
                    className={`${cardClass} p-4 overflow-hidden`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="shrink-0">
                        <StudentAvatar student={student} size="md" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h3
                              className="font-bold truncate"
                              title={fullName(student)}
                            >
                              {fullName(student) || "N/A"}
                            </h3>
                            <p className="text-[11px] text-blue-500 font-mono font-bold mt-0.5 truncate">
                              {student.admission_number || "N/A"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <StatusBadge status={student.status} t={t} compact />
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(student)}
                              title={t.view}
                              aria-label={t.view}
                              className="p-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition shrink-0"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div
                        className={`min-w-0 rounded-xl p-2 sm:p-3 border ${
                          darkMode
                            ? "bg-white/[0.03] border-slate-700/70"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-1 text-blue-500 mb-1.5">
                          <BookOpen size={13} />
                          <span className={`text-[10px] font-semibold ${muted}`}>
                            {t.class}
                          </span>
                        </div>
                        <p className="text-xs font-semibold break-words">
                          {getStudentClassNames(student.id) || "—"}
                        </p>
                      </div>

                      <div
                        className={`min-w-0 rounded-xl p-2 sm:p-3 border ${
                          darkMode
                            ? "bg-white/[0.03] border-slate-700/70"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-1 text-blue-500 mb-1.5">
                          <Users size={13} />
                          <span className={`text-[10px] font-semibold ${muted}`}>
                            {t.gender}
                          </span>
                        </div>
                        <p className="text-xs font-semibold break-words">
                          {formatGender(student.gender, t)}
                        </p>
                      </div>

                      <div
                        className={`min-w-0 rounded-xl p-2 sm:p-3 border ${
                          darkMode
                            ? "bg-white/[0.03] border-slate-700/70"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <div className="flex items-center gap-1 text-blue-500 mb-1.5">
                          <Phone size={13} />
                          <span className={`text-[10px] font-semibold ${muted}`}>
                            {t.phone}
                          </span>
                        </div>
                        <p className="text-xs font-semibold break-words">
                          {student.phone || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>

      {/* VIEW MODAL — POPUP */}
      {selectedStudent &&
        createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.studentDetails}
          className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedStudent(null)}
          />
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative z-10 my-auto w-full max-w-3xl lg:translate-x-24 max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden transition-all duration-200 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_45px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            {/* MODAL HEADER */}
            <div
              className={`sticky top-0 z-20 px-4 sm:px-6 py-4 border-b shrink-0 bg-inherit ${
                darkMode ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <StudentAvatar student={selectedStudent} size="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-xl truncate">
                        {fullName(selectedStudent)}
                      </h3>
                      <StatusBadge status={selectedStudent.status} t={t} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="font-mono text-xs text-blue-400">
                        {selectedStudent.admission_number || "N/A"}
                      </span>
                      <span className={`text-xs ${muted}`}>•</span>
                      <span className={`text-xs ${muted}`}>
                        {getStudentClassNames(selectedStudent.id)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className={`p-2 rounded-xl transition shrink-0 ${
                    darkMode ? "hover:bg-white/10" : "hover:bg-slate-100"
                  }`}
                  aria-label={t.close}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* MODAL BODY */}
            <div className="overflow-y-auto flex-1 p-3 sm:p-6 space-y-4 sm:space-y-5">
              <InfoSection title={t.studentInfo} darkMode={darkMode}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <InfoRow
                    label={t.firstName}
                    value={selectedStudent.first_name}
                  />
                  <InfoRow
                    label={t.secondName}
                    value={
                      selectedStudent.second_name || selectedStudent.Second_name
                    }
                  />
                  <InfoRow
                    label={t.lastName}
                    value={selectedStudent.last_name}
                  />
                  <InfoRow
                    label={t.gender}
                    value={formatGender(selectedStudent.gender, t)}
                  />
                  <InfoRow
                    label={t.dob}
                    value={formatDate(selectedStudent.date_of_birth)}
                  />
                  <InfoRow
                    label={t.admissionId}
                    value={selectedStudent.admission_number}
                  />
                </div>
              </InfoSection>

              <InfoSection title={t.contact} darkMode={darkMode}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow
                    label={t.phone}
                    value={selectedStudent.phone}
                    icon={<Phone size={15} />}
                  />
                  <InfoRow
                    label={t.email}
                    value={selectedStudent.email}
                    icon={<Mail size={15} />}
                  />
                  <InfoRow
                    label={t.address}
                    value={selectedStudent.address}
                    icon={<MapPin size={15} />}
                  />
                  <InfoRow
                    label={t.parent}
                    value={selectedParent?.full_name || t.noParent}
                    icon={<UserRound size={15} />}
                  />
                </div>
              </InfoSection>

              <InfoSection title={t.academic} darkMode={darkMode}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <InfoRow
                    label={t.class}
                    value={getStudentClassNames(selectedStudent.id)}
                    icon={<BookOpen size={15} />}
                  />
                  <InfoRow
                    label={t.branch}
                    value={branch?.branch_name || branchId}
                    icon={<Building2 size={15} />}
                  />
                  <InfoRow
                    label={t.admissionDate}
                    value={formatDate(selectedStudent.admission_date)}
                    icon={<CalendarDays size={15} />}
                  />
                  <InfoRow
                    label="Academic Year"
                    value={academicYear || "—"}
                    icon={<CalendarDays size={15} />}
                  />
                </div>
              </InfoSection>

              <InfoSection title={t.schoolInfo} darkMode={darkMode}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow label={t.school} value={schoolId} />
                  <InfoRow
                    label={t.branch}
                    value={branch?.branch_name || branchId}
                  />
                  <InfoRow
                    label={t.status}
                    value={statusLabel(selectedStudent.status, t)}
                  />
                  <InfoRow
                    label="Blood Group"
                    value={selectedStudent.blood_group}
                  />
                </div>
              </InfoSection>
            </div>

            {/* MODAL FOOTER */}
            <div
              className={`sticky bottom-0 z-20 px-4 sm:px-6 py-3 sm:py-4 border-t flex items-center justify-between gap-3 shrink-0 bg-inherit ${
                darkMode ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <div className={`hidden sm:flex items-center gap-2 text-xs ${muted}`}>
                <ShieldCheck size={15} className="text-blue-500" />
                {t.readOnly}
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="ml-auto px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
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

function TeacherPageSkeleton({
  darkMode,
  cardClass,
}: {
  darkMode: boolean;
  cardClass: string;
}) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading students">
      {/* HEADER SKELETON */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <SkeletonPulse className="h-12 w-12 rounded-2xl shrink-0" darkMode={darkMode} />
          <div className="space-y-2">
            <SkeletonPulse className="h-7 w-40 sm:w-52" darkMode={darkMode} />
            <SkeletonPulse className="h-4 w-56 sm:w-72" darkMode={darkMode} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SkeletonPulse className="h-11 w-24 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-28 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-32 rounded-xl" darkMode={darkMode} />
        </div>
      </div>

      {/* 4-CARD STATS SKELETON */}
      <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        <div className={`${cardClass} flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
            <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonPulse className="h-3 w-28" darkMode={darkMode} />
            <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} col-span-2 sm:col-span-1 xl:col-span-1 flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonPulse className="h-3 w-20" darkMode={darkMode} />
            <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
          </div>
          <SkeletonPulse className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} col-span-2 sm:col-span-1 flex items-center gap-3`}>
          <SkeletonPulse className="h-16 w-16 rounded-full shrink-0" darkMode={darkMode} />
          <div className="flex-1 space-y-2">
            <SkeletonPulse className="h-4 w-28" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-full" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-4/5" darkMode={darkMode} />
          </div>
        </div>
      </div>

      {/* FILTER BAR SKELETON */}
      <div className={`${cardClass} space-y-3 p-3 sm:p-4`}>
        <div className="flex flex-col md:flex-row gap-3">
          <SkeletonPulse className="h-11 flex-1" darkMode={darkMode} />
          <SkeletonPulse className="h-11 md:w-[220px]" darkMode={darkMode} />
          <SkeletonPulse className="h-11 md:w-[180px]" darkMode={darkMode} />
        </div>
        <SkeletonPulse className="h-3.5 w-48" darkMode={darkMode} />
      </div>

      {/* DESKTOP TABLE SKELETON */}
      <div className={`${cardClass} hidden md:block`}>
        <div className="pb-3.5 border-b border-slate-500/10 grid grid-cols-9 gap-4">
          {Array.from({ length: 9 }).map((_, idx) => (
            <SkeletonPulse key={`th-${idx}`} className="h-3.5 w-full" darkMode={darkMode} />
          ))}
        </div>
        <div className="divide-y divide-slate-500/10">
          {Array.from({ length: 6 }).map((_, rowIdx) => (
            <div key={`tr-${rowIdx}`} className="py-4 grid grid-cols-9 gap-4 items-center">
              <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-14" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
              <SkeletonPulse className="h-6 w-16 rounded-full" darkMode={darkMode} />
              <div className="flex justify-end">
                <SkeletonPulse className="h-8 w-10 rounded-lg" darkMode={darkMode} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE CARDS SKELETON */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={`mcard-${idx}`} className={`${cardClass} p-4 space-y-4`}>
            <div className="flex items-start gap-3">
              <SkeletonPulse className="h-11 w-11 rounded-2xl shrink-0" darkMode={darkMode} />
              <div className="flex-1 space-y-1.5">
                <SkeletonPulse className="h-4 w-36" darkMode={darkMode} />
                <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <SkeletonPulse className="h-6 w-14 rounded-full" darkMode={darkMode} />
                <SkeletonPulse className="h-9 w-9 rounded-xl" darkMode={darkMode} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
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
  t: (typeof translations)[Language];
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
          <p
            className={`text-[11px] mt-1 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            {t.assignedClassesOnly}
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
              <span className="text-[8px] uppercase tracking-wider text-slate-400">
                {t.students}
              </span>
            </div>
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <GenderLegend
              label={t.maleStudents}
              count={male}
              percent={malePct}
              dotClass="bg-blue-500"
              darkMode={darkMode}
            />
            <GenderLegend
              label={t.femaleStudents}
              count={female}
              percent={femalePct}
              dotClass="bg-pink-500"
              darkMode={darkMode}
            />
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
    <div className="flex items-center gap-2 text-xs">
      <span className={`w-2.5 h-2.5 rounded-full ${dotClass}`} />
      <span className={darkMode ? "text-slate-300" : "text-slate-600"}>
        {label}
      </span>
      <span className="font-black ml-auto">{count}</span>
      <span className="text-[10px] text-slate-400 w-10 text-right">
        {percent.toFixed(0)}%
      </span>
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
      className={`relative rounded-2xl p-4 sm:p-6 backdrop-blur-md border shadow-xl flex items-center justify-between ${
        darkMode
          ? "bg-[#111827]/90 border-blue-500/20 text-white"
          : "bg-white/90 border-slate-200 text-slate-900"
      }`}
    >
      <div>
        <p
          className={`text-xs uppercase tracking-wider font-semibold ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {label}
        </p>
        <h3 className="text-2xl font-black mt-1">
          {loading ? (
            <Loader2 className="animate-spin text-blue-500" size={22} />
          ) : (
            value
          )}
        </h3>
      </div>
      <div className={`p-3 rounded-xl ${iconClass}`}>{icon}</div>
    </div>
  );
}

function StudentAvatar({
  student,
  size = "md",
}: {
  student: Student;
  size?: "md" | "lg";
}) {
  const sizeClass = size === "lg" ? "w-16 h-16" : "w-11 h-11";
  const textClass = size === "lg" ? "text-lg" : "text-sm";

  if (student.photo_url) {
    return (
      <img
        src={student.photo_url}
        alt={fullName(student)}
        className={`${sizeClass} rounded-2xl object-cover border border-blue-500/20 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-black ${textClass} shrink-0 border border-blue-500/10`}
    >
      {initials(student)}
    </div>
  );
}

function StatusBadge({
  status,
  t,
  compact = false,
}: {
  status?: string | null;
  t: (typeof translations)["so"];
  compact?: boolean;
}) {
  const active = status === "active";
  const graduated = status === "graduated";
  const label = statusLabel(status, t);

  return (
    <span
      className={`${
        compact ? "px-2 py-1" : "px-2.5 py-1"
      } inline-flex items-center rounded-full text-[10px] font-semibold border ${
        active
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
          : graduated
          ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
      }`}
    >
      {label}
    </span>
  );
}

function statusLabel(
  status: string | null | undefined,
  t: (typeof translations)["so"]
) {
  if (status === "active") return t.active;
  if (status === "graduated") return t.graduated;
  return t.inactive;
}

function formatGender(
  gender: string | null | undefined,
  t: (typeof translations)[Language]
) {
  const normalized = normalizeGenderKey(gender);
  if (normalized === "male") return t.male;
  if (normalized === "female") return t.female;
  return t.genderUnknown;
}

function InfoSection({
  title,
  darkMode,
  children,
}: {
  title: string;
  darkMode: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-2xl border p-4 ${
        darkMode
          ? "border-slate-800 bg-[#0B1120]/60"
          : "border-slate-200 bg-slate-50/70"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-5 rounded-full bg-blue-600" />
        <h4 className="font-black text-sm">{title}</h4>
      </div>
      {children}
    </section>
  );
}

function InfoRow({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | null;
  icon?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-1.5 text-sm font-semibold break-words">
        {value || "—"}
      </p>
    </div>
  );
}