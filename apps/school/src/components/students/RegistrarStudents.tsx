import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Users,
  UserPlus,
  Search,
  Edit3,
  Eye,
  Loader2,
  GraduationCap,
  ShieldCheck,
  X,
  BookOpen,
  Building2,
  Phone,
  RefreshCw,
  UserRound,
  Save,
  Info,
  CheckCircle2,
  UserX,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { useAuthStore } from "../../lib/authStore";
import { useToast } from "../../components/common/Toast";
import { db } from "../../offline/db";
import { addToSyncQueue, getPendingSyncItems } from "../../offline/syncQueue";
import { syncNowWithRetry } from "../../offline";

type Language = "so" | "en" | "am";
type StudentStatus = "active" | "inactive" | "graduated";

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
  status?: StudentStatus | string | null;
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
  capacity?: number | null;
  max_students?: number | null;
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
  occupation?: string | null;
  address?: string | null;
};

type ParentForm = {
  full_name: string;
  phone: string;
  email: string;
  occupation: string;
  address: string;
};

type StudentForm = {
  first_name: string;
  second_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  phone: string;
  email: string;
  address: string;
  blood_group: string;
  admission_date: string;
  issue_date: string;
  status: StudentStatus;
  school_branch_id: string;
  parent_id: string;
  photo_url: string;
};

type StudentMutation = {
  type: "create" | "update";
  studentId: string;
  studentPayload: Record<string, unknown>;
  classId: string;
  academicYear: string;
  branchId: string;
  photoBlob?: Blob | null;
  photoName?: string | null;
  photoType?: string | null;
};

const translations = {
  so: {
    title: "Diiwaangelinta Ardayda",
    subtitle: "Diiwaangeli oo maamul xogta ardayda",
    search: "Ku raadi magaca, admission-ka ama telefoonka...",
    add: "Arday Cusub Ku Dar",
    edit: "Wax ka Beddel Ardayga",
    view: "Faahfaahinta Ardayga",
    total: "Wadarta Ardayda",
    activeStudents: "Ardayda Firfircoon",
    first: "Magaca Koowaad",
    second: "Magaca Labaad",
    last: "Magaca Aabbaha",
    gender: "Jinsiga",
    genderDistribution: "Qaybinta Jinsiga",
    maleStudents: "Ardayda Lab",
    femaleStudents: "Ardayda Dheddig",
    otherStudents: "Aan la cayimin",
    students: "Arday",
    male: "Lab",
    female: "Dheddig",
    genderUnknown: "—",
    phone: "Telefoonka",
    email: "Email",
    address: "Cinwaanka",
    dob: "Taariikhda Dhalashada",
    admissionDate: "Taariikhda Diiwaangelinta",
    status: "Xaaladda",
    active: "Firfircoon",
    inactive: "Maqan / Ka Tagay",
    graduated: "Qalin-jabiyey",
    branch: "Laanta",
    class: "Fasalka",
    parent: "Waalidka",
    addParent: "Waalid Cusub",
    selectParent: "-- Dooro Waalidka --",
    parentName: "Magaca Waalidka",
    parentPhone: "Telefoonka Waalidka",
    parentEmail: "Email-ka Waalidka",
    occupation: "Shaqada",
    blood: "Blood Group",
    academicYear: "Sanad Dugsiyeedka",
    admission: "Admission ID",
    save: "Keydso",
    saving: "Keydinaya...",
    cancel: "Jooji",
    close: "Xir",
    noStudents: "Arday lama helin.",
    allClasses: "Dhammaan Fasallada",
    allStatus: "Dhammaan Xaaladaha",
    allBranches: "Dhammaan Laamaha",
    online: "Online",
    offline: "Offline",
    cached: "Waxaad arkaysaa xogta kaydsan ee offline-ka.",
    pending: "pending",
    sync: "Sync...",
    missingBranch: "Registrar-kan looma qoondeyn School Branch.",
    accessDenied: "Ma lihid oggolaanshaha Registrar Students.",
    required: "Fadlan buuxi meelaha loo baahan yahay.",
    saved: "Ardayga waa la keydiyey.",
    queued: "Ardayga offline ayaa la keydiyey; marka internet-ku soo noqdo waa la sync-gareyn doonaa.",
    error: "Khalad ayaa dhacay.",
    photo: "Sawirka Ardayga",
    choosePhoto: "Dooro Sawir",
    scope: "Branch Scope",
    currentBranch: "Laanta laguu qoondeeyey oo keliya",
    refresh: "Cusboonaysii",
  },
  en: {
    title: "Student Registration",
    subtitle: "Register and manage student information",
    search: "Search by name, admission number or phone...",
    add: "Add New Student",
    edit: "Edit Student",
    view: "Student Details",
    total: "Total Students",
    activeStudents: "Active Students",
    first: "First Name",
    second: "Second Name",
    last: "Father's Name",
    gender: "Gender",
    genderDistribution: "Gender Distribution",
    maleStudents: "Male Students",
    femaleStudents: "Female Students",
    otherStudents: "Not specified",
    students: "Students",
    male: "Male",
    female: "Female",
    genderUnknown: "—",
    phone: "Phone",
    email: "Email",
    address: "Address",
    dob: "Date of Birth",
    admissionDate: "Admission Date",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    graduated: "Graduated",
    branch: "Branch",
    class: "Class",
    parent: "Parent",
    addParent: "New Parent",
    selectParent: "-- Select Parent --",
    parentName: "Parent Name",
    parentPhone: "Parent Phone",
    parentEmail: "Parent Email",
    occupation: "Occupation",
    blood: "Blood Group",
    academicYear: "Academic Year",
    admission: "Admission ID",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    close: "Close",
    noStudents: "No students found.",
    allClasses: "All Classes",
    allStatus: "All Status",
    allBranches: "All Branches",
    online: "Online",
    offline: "Offline",
    cached: "You are viewing cached offline data.",
    pending: "pending",
    sync: "Sync...",
    missingBranch: "This Registrar has no assigned school branch.",
    accessDenied: "You do not have permission to access Registrar Students.",
    required: "Please complete the required fields.",
    saved: "Student saved successfully.",
    queued: "Student saved offline and queued for synchronization.",
    error: "Something went wrong.",
    photo: "Student Photo",
    choosePhoto: "Choose Photo",
    scope: "Branch Scope",
    currentBranch: "Assigned branch only",
    refresh: "Refresh",
  },
  am: {
    title: "የተማሪ ምዝገባ",
    subtitle: "የተማሪዎችን መረጃ ይመዝግቡ እና ያስተዳድሩ",
    search: "በስም፣ በመግቢያ ቁጥር ወይም በስልክ ይፈልጉ...",
    add: "አዲስ ተማሪ ጨምር",
    edit: "ተማሪ አስተካክል",
    view: "የተማሪ ዝርዝር",
    total: "ጠቅላላ ተማሪዎች",
    activeStudents: "ንቁ ተማሪዎች",
    first: "የመጀመሪያ ስም",
    second: "ሁለተኛ ስም",
    last: "የአባት ስም",
    gender: "ጾታ",
    genderDistribution: "የጾታ ስርጭት",
    maleStudents: "ወንድ ተማሪዎች",
    femaleStudents: "ሴት ተማሪዎች",
    otherStudents: "ያልተገለጸ",
    students: "ተማሪዎች",
    male: "ወንድ",
    female: "ሴት",
    genderUnknown: "—",
    phone: "ስልክ",
    email: "ኢሜይል",
    address: "አድራሻ",
    dob: "የልደት ቀን",
    admissionDate: "የመግቢያ ቀን",
    status: "ሁኔታ",
    active: "ንቁ",
    inactive: "ንቁ ያልሆነ",
    graduated: "ተመርቋል",
    branch: "ቅርንጫፍ",
    class: "ክፍል",
    parent: "ወላጅ",
    addParent: "አዲስ ወላጅ",
    selectParent: "-- ወላጅ ይምረጡ --",
    parentName: "የወላጅ ስም",
    parentPhone: "የወላጅ ስልክ",
    parentEmail: "የወላጅ ኢሜይል",
    occupation: "ሥራ",
    blood: "የደም አይነት",
    academicYear: "የትምህርት ዘመን",
    admission: "የመግቢያ መለያ",
    save: "አስቀምጥ",
    saving: "በማስቀመጥ ላይ...",
    cancel: "ሰርዝ",
    close: "ዝጋ",
    noStudents: "ተማሪዎች አልተገኙም።",
    allClasses: "ሁሉም ክፍሎች",
    allStatus: "ሁሉም ሁኔታዎች",
    allBranches: "ሁሉም ቅርንጫፎች",
    online: "በመስመር",
    offline: "ከመስመር ውጭ",
    cached: "የተቀመጠ የOffline መረጃ እያዩ ነው።",
    pending: "በመጠባበቅ ላይ",
    sync: "በማመሳሰል...",
    missingBranch: "ለዚህ Registrar ቅርንጫፍ አልተመደበም።",
    accessDenied: "ይህን Students page ለመጠቀም ፈቃድ የለዎትም።",
    required: "እባክዎ አስፈላጊ መስኮችን ይሙሉ።",
    saved: "ተማሪው ተቀምጧል።",
    queued: "ተማሪው Offline ተቀምጧል፤ ኢንተርኔት ሲመለስ ይመሳሰላል።",
    error: "ስህተት ተከስቷል።",
    photo: "የተማሪ ፎቶ",
    choosePhoto: "ፎቶ ይምረጡ",
    scope: "የቅርንጫፍ ወሰን",
    currentBranch: "የተመደበው ቅርንጫፍ ብቻ",
    refresh: "አድስ",
  },
} as const;

type RegistrarStudentTranslations = (typeof translations)[keyof typeof translations];

function browserOnline() {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function fullName(student: Student) {
  return [student.first_name, student.second_name || student.Second_name, student.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
}

function initials(student: Student) {
  const parts = fullName(student).split(" ").filter(Boolean).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase()).join("") || "S";
}

function normalizeGenderKey(gender?: string | null): "male" | "female" | null {
  const normalized = String(gender || "").trim().toLowerCase();
  if (!normalized) return null;
  if (["male", "m", "man", "boy", "lab", "ወንድ"].includes(normalized)) return "male";
  if (["female", "f", "woman", "girl", "dheddig", "ሴት"].includes(normalized)) return "female";
  return null;
}

function formatGender(gender: string | null | undefined, t: RegistrarStudentTranslations) {
  const normalized = normalizeGenderKey(gender);
  if (normalized === "male") return t.male;
  if (normalized === "female") return t.female;
  return t.genderUnknown;
}

function classLabel(item?: ClassItem | null) {
  if (!item) return "—";
  if (item.class_name) return item.class_name;
  if (item.grade && item.section) return `${item.grade}${item.section}`;
  return String(item.grade || item.section || "—");
}

function photoExtension(name?: string | null, type?: string | null) {
  const ext = String(name || "").split(".").pop()?.toLowerCase();
  if (ext && ["jpg", "jpeg", "png", "webp"].includes(ext)) return ext;
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

function createEmptyForm(branchId = ""): StudentForm {
  return {
    first_name: "",
    second_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    email: "",
    address: "",
    blood_group: "",
    admission_date: todayISO(),
    issue_date: todayISO(),
    status: "active",
    school_branch_id: branchId,
    parent_id: "",
    photo_url: "",
  };
}

function createEmptyParent(): ParentForm {
  return { full_name: "", phone: "", email: "", occupation: "", address: "" };
}

function normalizeCachedStudent(row: any): Student | null {
  const data = row?.data ?? row;
  if (!data?.id || !data?.school_id) return null;
  return {
    ...data,
    id: data.id ?? row.id,
    school_id: data.school_id ?? row.school_id,
    school_branch_id:
      data.school_branch_id ??
      data.branch_id ??
      row.school_branch_id ??
      row.branch_id ??
      null,
  };
}

export default function RegistrarStudents() {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();
  const { toast } = useToast();
  const t: RegistrarStudentTranslations =
    translations[(language as Language) || "en"] || translations.en;

  const modalText =
    language === "so"
      ? {
          studentInfo: "Macluumaadka Ardayga",
          contactInfo: "Macluumaadka Xiriirka",
          academicInfo: "Macluumaadka Waxbarashada",
          schoolInfo: "Macluumaadka School-ka",
          details: "Faahfaahinta Ardayga",
          issueDate: "Taariikhda Issue-ka",
          createdAt: "La abuuray",
          noClass: "Fasal looma qoondeyn",
          parentInfo: "Macluumaadka Waalidka",
          newParentHint: "Haddii waalidku uusan list-ka ku jirin, halkan ku dar.",
        }
      : language === "am"
      ? {
          studentInfo: "የተማሪ መረጃ",
          contactInfo: "የመገናኛ መረጃ",
          academicInfo: "የትምህርት መረጃ",
          schoolInfo: "የትምህርት ቤት መረጃ",
          details: "የተማሪ ዝርዝር",
          issueDate: "የIssue ቀን",
          createdAt: "የተፈጠረበት",
          noClass: "ክፍል አልተመደበም",
          parentInfo: "የወላጅ መረጃ",
          newParentHint: "ወላጁ በዝርዝሩ ውስጥ ከሌለ እዚህ ያክሉት።",
        }
      : {
          studentInfo: "Student Information",
          contactInfo: "Contact Information",
          academicInfo: "Academic Information",
          schoolInfo: "School Information",
          details: "Student Details",
          issueDate: "Issue Date",
          createdAt: "Created",
          noClass: "No class assigned",
          parentInfo: "New Parent Information",
          newParentHint: "Use this form when the parent is not in the list.",
        };

  const role = String(
    (profile as any)?.role ??
      (profile as any)?.role_name ??
      (profile as any)?.roleName ??
      (profile as any)?.roles?.name ??
      (profile as any)?.roles?.role ??
      ""
  )
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "_");

  const canAccess = role === "registrar";
  const branchId = profile?.school_branch_id || "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(browserOnline());
  const [pendingMutations, setPendingMutations] = useState(0);
  const [offlineNotice, setOfflineNotice] = useState("");

  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [studentClasses, setStudentClasses] = useState<Record<string, string[]>>({});
  const [classCounts, setClassCounts] = useState<Record<string, number>>({});

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026/2027");
  const [formData, setFormData] = useState<StudentForm>(createEmptyForm(branchId));

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [addNewParent, setAddNewParent] = useState(false);
  const [parentForm, setParentForm] = useState<ParentForm>(createEmptyParent());

  const inputClass = `w-full px-3 py-2.5 rounded-xl border outline-none text-sm ${
    darkMode
      ? "bg-[#1F2937] border-slate-700 text-white placeholder-slate-500"
      : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
  }`;

  const cardClass = `rounded-2xl border backdrop-blur-md shadow-xl ${
    darkMode
      ? "bg-[#111827]/90 border-blue-500/20 text-white"
      : "bg-white/90 border-slate-200 text-slate-900"
  }`;

  const muted = darkMode ? "text-slate-400" : "text-slate-600";

  async function updatePendingCount() {
    if (!profile?.school_id) return;
    try {
      const items = await getPendingSyncItems();
      setPendingMutations(
        items.filter(
          (item: any) => item.schoolId === profile.school_id && item.entity === "students"
        ).length
      );
    } catch {
      setPendingMutations(0);
    }
  }

  async function cacheSnapshot(
    nextStudents: Student[] = students,
    nextClasses: ClassItem[] = classes,
    nextBranches: Branch[] = branches,
    nextParents: Parent[] = parents,
    nextRelations: Record<string, string[]> = studentClasses
  ) {
    if (!profile?.school_id) return;
    try {
      await Promise.all([
        db.students.bulkPut(nextStudents as any[]),
        db.classes.bulkPut(nextClasses as any[]),
        db.branches.bulkPut(nextBranches as any[]),
        db.parents.bulkPut(nextParents as any[]),
        db.studentClasses.bulkPut(
          Object.entries(nextRelations).flatMap(([studentId, classIds]) =>
            classIds.map((classId) => ({
              id: `${studentId}:${classId}`,
              school_id: profile.school_id,
              student_id: studentId,
              class_id: classId,
              school_branch_id: branchId,
              status: "active",
            }))
          ) as any[]
        ),
      ]);
    } catch (error) {
      console.warn("Registrar cache snapshot failed:", error);
    }
  }

  async function loadOffline() {
    if (!profile?.school_id || !branchId) return;
    try {
      const [studentRows, classRows, branchRows, parentRows, relationRows] =
        await Promise.all([
          db.students.where("school_id").equals(profile.school_id).toArray(),
          db.classes.where("school_id").equals(profile.school_id).toArray(),
          db.branches.where("school_id").equals(profile.school_id).toArray(),
          db.parents.where("school_id").equals(profile.school_id).toArray(),
          db.studentClasses.where("school_id").equals(profile.school_id).toArray(),
        ]);

      const cachedStudents = studentRows
        .map(normalizeCachedStudent)
        .filter((s): s is Student => Boolean(s))
        .filter((s) => s.school_branch_id === branchId);

      const cachedClasses = (classRows as any[]).filter(
        (c) => (c.school_branch_id ?? c.branch_id) === branchId && c.status !== "inactive"
      ) as ClassItem[];

      const cachedBranches = (branchRows as any[]).filter(
        (b) => b.id === branchId
      ) as Branch[];
      const studentIds = new Set(cachedStudents.map((s) => s.id));
      const relationMap: Record<string, string[]> = {};

      (relationRows as any[]).forEach((row) => {
        const r = row?.data ?? row;
        if (!studentIds.has(r.student_id) || !r.class_id) return;
        if (!relationMap[r.student_id]) relationMap[r.student_id] = [];
        if (!relationMap[r.student_id].includes(r.class_id)) {
          relationMap[r.student_id].push(r.class_id);
        }
      });

      const parentIds = new Set(cachedStudents.map((s) => s.parent_id).filter(Boolean));
      const cachedParents = (parentRows as any[]).filter((p) =>
        parentIds.has(p.id)
      ) as Parent[];

      const counts: Record<string, number> = {};
      cachedStudents.forEach((s) => {
        if (s.status !== "active") return;
        (relationMap[s.id] || []).forEach((id) => {
          counts[id] = (counts[id] || 0) + 1;
        });
      });

      setStudents(cachedStudents);
      setClasses(cachedClasses);
      setBranches(cachedBranches);
      setParents(cachedParents);
      setStudentClasses(relationMap);
      setClassCounts(counts);
      setOfflineNotice(t.cached);
      await updatePendingCount();
    } catch (error) {
      console.error("Registrar offline load error:", error);
      setOfflineNotice(t.error);
    }
  }

  async function fetchAll() {
    if (!profile?.school_id || !branchId) return;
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

      const [
        studentResult,
        classResult,
        branchResult,
        parentResult,
        relationResult,
        settingsResult,
      ] = await Promise.all([
        supabase
          .from("students")
          .select("*")
          .eq("school_id", profile.school_id)
          .eq("school_branch_id", branchId)
          .order("created_at", { ascending: false }),
        supabase
          .from("classes")
          .select("*")
          .eq("school_id", profile.school_id)
          .eq("school_branch_id", branchId)
          .eq("status", "active")
          .order("class_name", { ascending: true }),
        supabase
          .from("school_branches")
          .select("id, school_id, branch_name, city")
          .eq("school_id", profile.school_id)
          .eq("id", branchId),
        supabase
          .from("parents")
          .select("id, school_id, full_name, phone, email, occupation, address")
          .eq("school_id", profile.school_id),
        supabase
          .from("student_classes")
          .select("student_id, class_id, status, school_branch_id")
          .eq("school_branch_id", branchId),
        supabase
          .from("school_settings")
          .select("academic_year")
          .eq("school_id", profile.school_id)
          .maybeSingle(),
      ]);

      if (studentResult.error) throw studentResult.error;
      if (classResult.error) throw classResult.error;
      if (branchResult.error) throw branchResult.error;
      if (relationResult.error) throw relationResult.error;

      const nextStudents = (studentResult.data || []) as Student[];
      const nextClasses = (classResult.data || []) as ClassItem[];
      const nextBranches = (branchResult.data || []) as Branch[];
      const nextParents = (parentResult.data || []) as Parent[];
      const nextRelations: Record<string, string[]> = {};
      const nextCounts: Record<string, number> = {};

      (relationResult.data || []).forEach((row: any) => {
        if (!row.student_id || !row.class_id) return;
        if (!nextRelations[row.student_id]) nextRelations[row.student_id] = [];
        if (!nextRelations[row.student_id].includes(row.class_id)) {
          nextRelations[row.student_id].push(row.class_id);
        }
        if (row.status === "active") {
          nextCounts[row.class_id] = (nextCounts[row.class_id] || 0) + 1;
        }
      });

      setStudents(nextStudents);
      setClasses(nextClasses);
      setBranches(nextBranches);
      setParents(nextParents);
      setStudentClasses(nextRelations);
      setClassCounts(nextCounts);
      if (settingsResult.data?.academic_year) {
        setAcademicYear(String(settingsResult.data.academic_year));
      }

      await cacheSnapshot(nextStudents, nextClasses, nextBranches, nextParents, nextRelations);
      await updatePendingCount();
    } catch (error: any) {
      console.error("Registrar online load error:", error);
      await loadOffline();
      if (!students.length) toast.error(error?.message || t.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!canAccess || !profile?.school_id || !branchId) {
      setLoading(false);
      return;
    }
    void fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAccess, profile?.school_id, branchId]);

  useEffect(() => {
    const online = () => {
      setIsOnline(true);
      void (async () => {
        setSyncing(true);
        try {
          await syncNowWithRetry(1);
          await fetchAll();
        } finally {
          setSyncing(false);
        }
      })();
    };
    const offline = () => {
      setIsOnline(false);
      void loadOffline();
    };
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.school_id, branchId]);

  async function uploadPhoto(file: Blob, studentId: string, name?: string, type?: string) {
    if (!profile?.school_id) throw new Error("School profile not found.");
    const extension = photoExtension(name, type);
    const path = `${profile.school_id}/${studentId}/${Date.now()}.${extension}`;
    const { error } = await supabase.storage.from("student_img").upload(path, file, {
      cacheControl: "31536000",
      upsert: true,
      contentType: type || "image/jpeg",
    });
    if (error) throw error;
    return supabase.storage.from("student_img").getPublicUrl(path).data.publicUrl;
  }

  async function queueMutation(mutation: StudentMutation) {
    await addToSyncQueue({
      entity: "students",
      recordId: mutation.studentId,
      schoolId: profile?.school_id || "",
      branchId: mutation.branchId,
      operation: mutation.type,
      status: "pending",
      attempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      payload: {
        ...mutation.studentPayload,
        __maamulx_student_mutation: true,
        __mutation_type: mutation.type,
        __class_id: mutation.classId,
        __academic_year: mutation.academicYear,
        __branch_id: mutation.branchId,
        __relation_id: null,
        __photo_blob: mutation.photoBlob || null,
        __photo_name: mutation.photoName || null,
        __photo_type: mutation.photoType || null,
      },
    });
    await updatePendingCount();
  }

  async function queueParent(parent: Parent) {
    await addToSyncQueue({
      entity: "parents",
      recordId: parent.id,
      schoolId: profile?.school_id || "",
      branchId,
      operation: "create",
      status: "pending",
      attempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      payload: parent,
    });
  }

  async function createParentIfNeeded() {
    if (!addNewParent) return formData.parent_id || null;
    const name = parentForm.full_name.trim();
    if (!name) throw new Error(t.parentName);

    const id = crypto.randomUUID();
    const parent: Parent = {
      id,
      school_id: profile!.school_id,
      full_name: name,
      phone: parentForm.phone.trim() || null,
      email: parentForm.email.trim() || null,
      occupation: parentForm.occupation.trim() || null,
      address: parentForm.address.trim() || null,
    };

    if (browserOnline()) {
      const { data, error } = await supabase
        .from("parents")
        .insert({
          id,
          school_id: profile!.school_id,
          user_id: null,
          full_name: parent.full_name,
          phone: parent.phone,
          email: parent.email,
          occupation: parent.occupation,
          address: parent.address,
        })
        .select("id, school_id, full_name, phone, email, occupation, address")
        .single();
      if (error) throw error;
      setParents((prev) => [...prev, data as Parent]);
      return data.id as string;
    }

    await queueParent(parent);
    setParents((prev) => [...prev, parent]);
    return id;
  }

  async function generateAdmissionNumber(
    targetBranch: string,
    targetClass: string,
    year: string
  ) {
    const branch = branches.find((b) => b.id === targetBranch);
    const cls = classes.find((c) => c.id === targetClass);
    const prefix =
      String(branch?.branch_name || "ST")
        .replace(/[^A-Za-z]/g, "")
        .slice(0, 2)
        .toLowerCase() || "st";
    const grade = String(cls?.grade || "10");
    const section = String(cls?.section || "A");
    const firstYear = String(year || "2026/2027").split("/")[0].slice(-2);

    if (!browserOnline() || !profile?.school_id) {
      const used = students
        .map((s) => s.admission_number || "")
        .filter((v) => v.includes(`/${firstYear}`));
      return `${prefix}-${grade}${section}/${String(used.length + 1).padStart(
        3,
        "0"
      )}/${firstYear}`;
    }

    const { count, error } = await supabase
      .from("student_classes")
      .select("id", { count: "exact", head: true })
      .eq("school_branch_id", targetBranch)
      .eq("class_id", targetClass)
      .eq("academic_year", year);
    if (error) throw error;

    return `${prefix}-${grade}${section}/${String((count || 0) + 1).padStart(
      3,
      "0"
    )}/${firstYear}`;
  }

  function openAdd() {
    if (!branchId) {
      toast.error(t.missingBranch);
      return;
    }
    setEditingStudent(null);
    setSelectedClassId("");
    setFormData(createEmptyForm(branchId));
    setPhotoFile(null);
    setPhotoPreview("");
    setAddNewParent(false);
    setParentForm(createEmptyParent());
    setModalOpen(true);
  }

  function openEdit(student: Student) {
    if (student.school_branch_id !== branchId) {
      toast.error(t.missingBranch);
      return;
    }
    const classId = studentClasses[student.id]?.[0] || "";
    setEditingStudent(student);
    setSelectedClassId(classId);
    setFormData({
      first_name: student.first_name || "",
      second_name: student.second_name || student.Second_name || "",
      last_name: student.last_name || "",
      gender: student.gender || "",
      date_of_birth: student.date_of_birth || "",
      phone: student.phone || "",
      email: student.email || "",
      address: student.address || "",
      blood_group: student.blood_group || "",
      admission_date: student.admission_date || todayISO(),
      issue_date: student.issue_date || student.admission_date || todayISO(),
      status: (student.status as StudentStatus) || "active",
      school_branch_id: branchId,
      parent_id: student.parent_id || "",
      photo_url: student.photo_url || "",
    });
    setPhotoFile(null);
    setPhotoPreview(student.photo_url || "");
    setAddNewParent(false);
    setParentForm(createEmptyParent());
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingStudent(null);
    setPhotoFile(null);
    setPhotoPreview("");
    setAddNewParent(false);
  }

  async function handlePhotoChange(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    if (!profile?.school_id || !branchId) {
      toast.error(t.missingBranch);
      return;
    }
    if (!formData.first_name.trim() || !formData.last_name.trim() || !selectedClassId) {
      toast.error(t.required);
      return;
    }

    setSaving(true);
    try {
      const effectiveParentId = await createParentIfNeeded();
      const admissionNumber =
        editingStudent?.admission_number ||
        (await generateAdmissionNumber(branchId, selectedClassId, academicYear));

      if (!browserOnline()) {
        const studentId = editingStudent?.id || crypto.randomUUID();
        const nextStudent: Student = {
          ...(editingStudent || {}),
          id: studentId,
          school_id: profile.school_id,
          school_branch_id: branchId,
          parent_id: effectiveParentId,
          admission_number: admissionNumber,
          first_name: formData.first_name.trim(),
          second_name: formData.second_name.trim() || null,
          last_name: formData.last_name.trim(),
          gender: formData.gender || null,
          date_of_birth: formData.date_of_birth || null,
          phone: formData.phone.trim() || null,
          email: formData.email.trim() || null,
          address: formData.address.trim() || null,
          blood_group: formData.blood_group || null,
          admission_date: formData.admission_date || todayISO(),
          issue_date: formData.issue_date || formData.admission_date || todayISO(),
          status: formData.status,
          photo_url: editingStudent?.photo_url || null,
          created_at: editingStudent?.created_at || new Date().toISOString(),
        };

        const nextStudents = editingStudent
          ? students.map((s) => (s.id === studentId ? nextStudent : s))
          : [...students, nextStudent];
        const nextRelations = { ...studentClasses, [studentId]: [selectedClassId] };
        const nextCounts: Record<string, number> = {};
        nextStudents.forEach((s) => {
          if (s.status !== "active") return;
          (nextRelations[s.id] || []).forEach((id) => {
            nextCounts[id] = (nextCounts[id] || 0) + 1;
          });
        });

        await queueMutation({
          type: editingStudent ? "update" : "create",
          studentId,
          studentPayload: {
            ...nextStudent,
            id: studentId,
            school_id: profile.school_id,
            school_branch_id: branchId,
            photo_url: nextStudent.photo_url,
          },
          classId: selectedClassId,
          academicYear,
          branchId,
          photoBlob: photoFile,
          photoName: photoFile?.name,
          photoType: photoFile?.type,
        });

        setStudents(nextStudents);
        setStudentClasses(nextRelations);
        setClassCounts(nextCounts);
        await cacheSnapshot(nextStudents, classes, branches, parents, nextRelations);
        toast.success(t.queued);
        closeModal();
        return;
      }

      let uploadedPhotoUrl = editingStudent?.photo_url || formData.photo_url || null;
      const studentId = editingStudent?.id || crypto.randomUUID();
      if (photoFile) {
        uploadedPhotoUrl = await uploadPhoto(
          photoFile,
          studentId,
          photoFile.name,
          photoFile.type
        );
      }

      const payload = {
        ...(editingStudent ? {} : { id: studentId }),
        school_id: profile.school_id,
        school_branch_id: branchId,
        parent_id: effectiveParentId,
        admission_number: admissionNumber,
        first_name: formData.first_name.trim(),
        second_name: formData.second_name.trim() || null,
        last_name: formData.last_name.trim(),
        gender: formData.gender || null,
        date_of_birth: formData.date_of_birth || null,
        phone: formData.phone.trim() || null,
        email: formData.email.trim() || null,
        address: formData.address.trim() || null,
        blood_group: formData.blood_group || null,
        admission_date: formData.admission_date || todayISO(),
        issue_date: formData.issue_date || formData.admission_date || todayISO(),
        status: formData.status,
        photo_url: uploadedPhotoUrl,
      };

      let savedStudent: Student;
      if (editingStudent) {
        const { data, error } = await supabase
          .from("students")
          .update(payload)
          .eq("id", editingStudent.id)
          .eq("school_id", profile.school_id)
          .eq("school_branch_id", branchId)
          .select()
          .single();
        if (error) throw error;
        savedStudent = data as Student;

        const { error: relationDeleteError } = await supabase
          .from("student_classes")
          .delete()
          .eq("student_id", editingStudent.id)
          .eq("school_branch_id", branchId);
        if (relationDeleteError) throw relationDeleteError;
      } else {
        const { data, error } = await supabase
          .from("students")
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        savedStudent = data as Student;
      }

      const { error: relationError } = await supabase.from("student_classes").insert({
        student_id: savedStudent.id,
        class_id: selectedClassId,
        academic_year: academicYear,
        school_branch_id: branchId,
        status: "active",
      });
      if (relationError) throw relationError;

      toast.success(t.saved);
      closeModal();
      await fetchAll();
    } catch (error: any) {
      console.error("Registrar save error:", error);
      toast.error(error?.message || t.error);
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((student) => {
      const name = fullName(student).toLowerCase();
      const admission = String(student.admission_number || "").toLowerCase();
      const phone = String(student.phone || "").toLowerCase();
      const matchesSearch =
        !q || name.includes(q) || admission.includes(q) || phone.includes(q);
      const matchesStatus =
        statusFilter === "all" || student.status === statusFilter;
      const matchesClass =
        classFilter === "all" || (studentClasses[student.id] || []).includes(classFilter);
      return matchesSearch && matchesStatus && matchesClass;
    });
  }, [students, searchTerm, statusFilter, classFilter, studentClasses]);

  const activeCount = students.filter((s) => s.status === "active").length;

  const genderCounts = useMemo(() => {
    let male = 0;
    let female = 0;
    let other = 0;

    students.forEach((student) => {
      const normalized = normalizeGenderKey(student.gender);
      if (normalized === "male") {
        male += 1;
      } else if (normalized === "female") {
        female += 1;
      } else {
        other += 1;
      }
    });

    return { male, female, other };
  }, [students]);

  const currentBranch = branches.find((b) => b.id === branchId);
  const availableClasses = classes.filter(
    (c) => !c.school_branch_id || c.school_branch_id === branchId
  );

  function studentClass(student: Student) {
    const id = studentClasses[student.id]?.[0];
    return classes.find((c) => c.id === id) || null;
  }

  function studentParent(student: Student) {
    return parents.find((p) => p.id === student.parent_id) || null;
  }

  if (!canAccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className={`${cardClass} max-w-lg w-full p-8 text-center`}>
          <ShieldCheck className="mx-auto text-rose-500 mb-4" size={42} />
          <h2 className="text-xl font-black">{t.accessDenied}</h2>
        </div>
      </div>
    );
  }

  if (!branchId) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className={`${cardClass} max-w-lg w-full p-8 text-center`}>
          <Building2 className="mx-auto text-amber-500 mb-4" size={42} />
          <h2 className="text-xl font-black">{t.branch}</h2>
          <p className="mt-3 text-sm text-slate-500">{t.missingBranch}</p>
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
        }
      }`}
    >
      <div className="relative z-10 max-w-7xl mx-auto space-y-5">
        {loading ? (
          <PageSkeleton darkMode={darkMode} cardClass={cardClass} />
        ) : (
          <>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                  <h1 className="text-2xl md:text-3xl font-black">{t.title}</h1>
                  <p className="text-sm text-slate-500 mt-1">{t.subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  className={`hidden md:flex items-center gap-2 h-11 px-3 rounded-xl border text-xs font-semibold ${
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
                  onClick={() => void fetchAll()}
                  disabled={loading}
                  className={`h-11 px-4 rounded-xl border flex items-center gap-2 font-semibold ${
                    darkMode
                      ? "border-white/10 hover:bg-white/5"
                      : "border-slate-200 hover:bg-white"
                  }`}
                >
                  <RefreshCw size={17} className={loading ? "animate-spin" : ""} />{" "}
                  {t.refresh}
                </button>

                <button
                  type="button"
                  onClick={openAdd}
                  className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2 font-bold"
                >
                  <UserPlus size={18} /> {t.add}
                </button>
              </div>
            </div>

            <div
              className={`${cardClass} p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4`}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-blue-500" />
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">
                    {t.scope}
                  </div>
                  <div className="font-bold">
                    {currentBranch?.branch_name || branchId}
                  </div>
                </div>
              </div>
              {!isOnline && (
                <div className="text-xs text-amber-500">
                  {offlineNotice || t.cached}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
              <StatCard
                darkMode={darkMode}
                label={t.total}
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

            <div className={`${cardClass} p-4`}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="relative md:col-span-2">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    size={17}
                  />
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`${inputClass} pl-10`}
                    placeholder={t.search}
                  />
                </div>

                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className={inputClass}
                >
                  <option value="all">{t.allClasses}</option>
                  {availableClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {classLabel(c)}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={inputClass}
                >
                  <option value="all">{t.allStatus}</option>
                  <option value="active">{t.active}</option>
                  <option value="inactive">{t.inactive}</option>
                  <option value="graduated">{t.graduated}</option>
                </select>
              </div>
            </div>

            {/* DESKTOP TABLE */}
            <div className={`${cardClass} hidden md:block overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className={darkMode ? "bg-white/5" : "bg-slate-50"}>
                    <tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">{t.admission}</th>
                      <th className="px-4 py-3">{t.first}</th>
                      <th className="px-4 py-3">{t.last}</th>
                      <th className="px-4 py-3">{t.class}</th>
                      <th className="px-4 py-3">{t.parent}</th>
                      <th className="px-4 py-3">{t.phone}</th>
                      <th className="px-4 py-3">{t.status}</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-500/10">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-16 text-center text-slate-500">
                          {t.noStudents}
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => {
                        const cls = studentClass(student);
                        const parent = studentParent(student);
                        return (
                          <tr
                            key={student.id}
                            className={
                              darkMode ? "hover:bg-blue-500/5" : "hover:bg-slate-50"
                            }
                          >
                            <td className="px-4 py-3 font-mono font-bold text-blue-500">
                              {student.admission_number || "—"}
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {student.first_name || "—"}
                            </td>
                            <td className="px-4 py-3">{student.last_name || "—"}</td>
                            <td className="px-4 py-3">{classLabel(cls)}</td>
                            <td className="px-4 py-3">
                              {parent?.full_name || "—"}
                            </td>
                            <td className="px-4 py-3">{student.phone || "—"}</td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                                  student.status === "active"
                                    ? "bg-emerald-500/10 text-emerald-400"
                                    : "bg-rose-500/10 text-rose-400"
                                }`}
                              >
                                {student.status === "active"
                                  ? t.active
                                  : student.status === "graduated"
                                  ? t.graduated
                                  : t.inactive}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setViewingStudent(student)}
                                  className="p-2 rounded-lg bg-slate-500/10 text-slate-400 hover:bg-slate-500/20"
                                  aria-label={t.view}
                                >
                                  <Eye size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEdit(student)}
                                  className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                                  aria-label={t.edit}
                                >
                                  <Edit3 size={16} />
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

            {/* MOBILE VIEW */}
            <div className="md:hidden space-y-3">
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
                        <StudentAvatar student={student} />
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

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`px-2 py-1 rounded-full text-[10px] font-semibold border ${
                                student.status === "active"
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : student.status === "graduated"
                                  ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                              }`}
                            >
                              {student.status === "active"
                                ? t.active
                                : student.status === "graduated"
                                ? t.graduated
                                : t.inactive}
                            </span>

                            <button
                              type="button"
                              onClick={() => setViewingStudent(student)}
                              title={t.view}
                              aria-label={t.view}
                              className="p-2 rounded-xl bg-slate-500/10 text-slate-400 hover:bg-slate-500/20 transition shrink-0"
                            >
                              <Eye size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEdit(student)}
                              title={t.edit}
                              aria-label={t.edit}
                              className="p-2 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition shrink-0"
                            >
                              <Edit3 size={15} />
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
                          {classLabel(studentClass(student))}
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

      {/* ADD / EDIT MODAL */}
      {modalOpen && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={closeModal}
          />

          <div
            className={`relative my-auto w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden z-10 transition-all duration-300 lg:translate-x-24 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_40px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            <div className="sticky top-0 z-20 px-6 py-5 border-b border-inherit bg-inherit flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-black">
                  {editingStudent ? t.edit : t.add}
                </h2>
                <p
                  className={`text-xs mt-1 ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {editingStudent ? fullName(editingStudent) : t.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="h-9 w-9 rounded-xl hover:bg-slate-500/10 flex items-center justify-center transition"
              >
                <X size={19} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6">
              <form
                onSubmit={handleSave}
                id="registrar-student-form"
                className="space-y-7"
              >
                <FormSection icon={<UserRound size={18} />} title={t.photo}>
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <div className="h-32 w-32 rounded-2xl overflow-hidden border border-blue-500/20 bg-blue-500/5 flex items-center justify-center shrink-0">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Student preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound className="text-blue-500" size={38} />
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="inline-flex h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold items-center justify-center cursor-pointer transition">
                        {t.choosePhoto}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) =>
                            void handlePhotoChange(e.target.files?.[0])
                          }
                        />
                      </label>
                      <p className="text-xs text-slate-500">
                        JPG, PNG or WebP • maximum 5MB
                      </p>
                      {photoPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoFile(null);
                            setPhotoPreview("");
                            setFormData((prev) => ({ ...prev, photo_url: "" }));
                          }}
                          className="text-xs font-semibold text-red-500 hover:underline"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>
                </FormSection>

                <FormSection icon={<UserRound size={18} />} title={modalText.studentInfo}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label={t.first} required darkMode={darkMode}>
                      <input
                        required
                        value={formData.first_name}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, first_name: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.second} darkMode={darkMode}>
                      <input
                        value={formData.second_name}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, second_name: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.last} required darkMode={darkMode}>
                      <input
                        required
                        value={formData.last_name}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, last_name: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.gender} darkMode={darkMode}>
                      <select
                        value={formData.gender}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, gender: e.target.value }))
                        }
                        className={inputClass}
                      >
                        <option value="">—</option>
                        <option value="male">{t.male}</option>
                        <option value="female">{t.female}</option>
                      </select>
                    </Field>
                    <Field label={t.dob} darkMode={darkMode}>
                      <input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            date_of_birth: e.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.blood} darkMode={darkMode}>
                      <select
                        value={formData.blood_group}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, blood_group: e.target.value }))
                        }
                        className={inputClass}
                      >
                        <option value="">—</option>
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                          (g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          )
                        )}
                      </select>
                    </Field>
                  </div>
                </FormSection>

                <FormSection icon={<Phone size={18} />} title={modalText.contactInfo}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label={t.phone} darkMode={darkMode}>
                      <input
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, phone: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.email} darkMode={darkMode}>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, email: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>

                    <div className="md:col-span-2 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <Field label={t.parent} darkMode={darkMode}>
                            <select
                              value={formData.parent_id}
                              disabled={addNewParent}
                              onChange={(e) =>
                                setFormData((p) => ({
                                  ...p,
                                  parent_id: e.target.value,
                                }))
                              }
                              className={`${inputClass} disabled:opacity-60`}
                            >
                              <option value="">{t.selectParent}</option>
                              {parents.map((parent) => (
                                <option key={parent.id} value={parent.id}>
                                  {parent.full_name}
                                  {parent.phone ? ` — ${parent.phone}` : ""}
                                </option>
                              ))}
                            </select>
                          </Field>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !addNewParent;
                            setAddNewParent(next);
                            if (next) setFormData((p) => ({ ...p, parent_id: "" }));
                            else setParentForm(createEmptyParent());
                          }}
                          className={`h-11 px-4 rounded-xl border flex items-center gap-2 font-semibold transition ${
                            addNewParent
                              ? "bg-blue-600 text-white border-blue-600"
                              : darkMode
                              ? "border-white/10 hover:bg-white/5"
                              : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <UserPlus size={17} /> {t.addParent}
                        </button>
                      </div>

                      {addNewParent && (
                        <div
                          className={`rounded-2xl border p-4 space-y-4 ${
                            darkMode
                              ? "border-blue-500/20 bg-blue-500/5"
                              : "border-blue-200 bg-blue-50/50"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <UserRound size={17} className="text-blue-500" />
                            <div>
                              <p className="text-sm font-bold">{modalText.parentInfo}</p>
                              <p
                                className={`text-xs mt-0.5 ${
                                  darkMode ? "text-slate-400" : "text-slate-500"
                                }`}
                              >
                                {modalText.newParentHint}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label={t.parentName} required darkMode={darkMode}>
                              <input
                                value={parentForm.full_name}
                                onChange={(e) =>
                                  setParentForm((p) => ({
                                    ...p,
                                    full_name: e.target.value,
                                  }))
                                }
                                className={inputClass}
                              />
                            </Field>
                            <Field label={t.parentPhone} darkMode={darkMode}>
                              <input
                                value={parentForm.phone}
                                onChange={(e) =>
                                  setParentForm((p) => ({
                                    ...p,
                                    phone: e.target.value,
                                  }))
                                }
                                className={inputClass}
                              />
                            </Field>
                            <Field label={t.parentEmail} darkMode={darkMode}>
                              <input
                                type="email"
                                value={parentForm.email}
                                onChange={(e) =>
                                  setParentForm((p) => ({
                                    ...p,
                                    email: e.target.value,
                                  }))
                                }
                                className={inputClass}
                              />
                            </Field>
                            <Field label={t.occupation} darkMode={darkMode}>
                              <input
                                value={parentForm.occupation}
                                onChange={(e) =>
                                  setParentForm((p) => ({
                                    ...p,
                                    occupation: e.target.value,
                                  }))
                                }
                                className={inputClass}
                              />
                            </Field>
                            <div className="md:col-span-2">
                              <Field label={t.address} darkMode={darkMode}>
                                <textarea
                                  rows={2}
                                  value={parentForm.address}
                                  onChange={(e) =>
                                    setParentForm((p) => ({
                                      ...p,
                                      address: e.target.value,
                                    }))
                                  }
                                  className={`${inputClass} resize-none`}
                                />
                              </Field>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <Field label={t.address} darkMode={darkMode}>
                        <textarea
                          rows={3}
                          value={formData.address}
                          onChange={(e) =>
                            setFormData((p) => ({ ...p, address: e.target.value }))
                          }
                          className={`${inputClass} resize-none`}
                        />
                      </Field>
                    </div>
                  </div>
                </FormSection>

                <FormSection icon={<BookOpen size={18} />} title={modalText.academicInfo}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label={t.branch} required darkMode={darkMode}>
                      <select
                        value={branchId}
                        disabled
                        className={`${inputClass} opacity-70 cursor-not-allowed`}
                      >
                        <option value="">{t.branch}</option>
                        <option value={branchId}>
                          {currentBranch?.branch_name || branchId}
                        </option>
                      </select>
                    </Field>
                    <Field label={t.class} required darkMode={darkMode}>
                      <select
                        required
                        value={selectedClassId}
                        onChange={(e) => setSelectedClassId(e.target.value)}
                        className={inputClass}
                      >
                        <option value="">—</option>
                        {availableClasses.map((c) => (
                          <option key={c.id} value={c.id}>
                            {classLabel(c)} · {classCounts[c.id] || 0}/
                            {c.capacity || c.max_students || 50}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t.admissionDate} darkMode={darkMode}>
                      <input
                        type="date"
                        value={formData.admission_date}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            admission_date: e.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={modalText.issueDate} darkMode={darkMode}>
                      <input
                        type="date"
                        value={formData.issue_date}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, issue_date: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.academicYear} darkMode={darkMode}>
                      <input
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className={inputClass}
                      />
                    </Field>
                    <Field label={t.status} darkMode={darkMode}>
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            status: e.target.value as StudentStatus,
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="active">{t.active}</option>
                        <option value="inactive">{t.inactive}</option>
                        <option value="graduated">{t.graduated}</option>
                      </select>
                    </Field>

                    {editingStudent?.admission_number && (
                      <div className="md:col-span-2 rounded-2xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 flex items-start gap-3">
                        <div className="h-9 w-9 shrink-0 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                          <Info size={17} />
                        </div>
                        <div>
                          <p className="text-sm font-bold">{t.admission}</p>
                          <div
                            className={`mt-2 inline-flex rounded-lg border px-3 py-2 font-mono text-xs font-black ${
                              darkMode
                                ? "border-blue-400/20 bg-blue-400/5 text-blue-300"
                                : "border-blue-200 bg-white text-blue-700"
                            }`}
                          >
                            {editingStudent.admission_number}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </FormSection>
              </form>
            </div>

            <div className="sticky bottom-0 z-20 px-6 py-4 border-t border-inherit bg-inherit flex flex-col-reverse sm:flex-row sm:justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className={`h-11 px-5 rounded-xl border font-semibold ${
                  darkMode
                    ? "border-white/10 hover:bg-white/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                form="registrar-student-form"
                disabled={saving}
                className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2"
              >
                {saving ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* VIEW MODAL */}
      {viewingStudent && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setViewingStudent(null)}
          />

          <div
            className={`relative my-auto w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl border overflow-hidden z-10 transition-all duration-300 lg:translate-x-24 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_40px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            <div className="sticky top-0 z-20 px-6 py-5 border-b border-inherit bg-inherit flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-black">{modalText.details}</h2>
                <p
                  className={`text-sm mt-1 ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {fullName(viewingStudent)}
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

            <div className="overflow-y-auto flex-1 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <StudentAvatar student={viewingStudent} size="lg" />
                <div className="flex-1">
                  <h3 className="text-2xl font-black">{fullName(viewingStudent)}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="rounded-full bg-blue-500/10 text-blue-500 px-3 py-1 text-xs font-bold">
                      {viewingStudent.admission_number || "—"}
                    </span>
                    <StatusBadge status={viewingStudent.status} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoCard
                  icon={<UserRound size={17} />}
                  title={modalText.studentInfo}
                  darkMode={darkMode}
                >
                  <InfoRow label={t.first} value={viewingStudent.first_name || "—"} />
                  <InfoRow
                    label={t.second}
                    value={
                      viewingStudent.second_name || viewingStudent.Second_name || "—"
                    }
                  />
                  <InfoRow label={t.last} value={viewingStudent.last_name || "—"} />
                  <InfoRow
                    label={t.gender}
                    value={formatGender(viewingStudent.gender, t)}
                  />
                  <InfoRow
                    label={t.dob}
                    value={viewingStudent.date_of_birth || "—"}
                  />
                  <InfoRow
                    label={t.blood}
                    value={viewingStudent.blood_group || "—"}
                  />
                </InfoCard>

                <InfoCard
                  icon={<Phone size={17} />}
                  title={modalText.contactInfo}
                  darkMode={darkMode}
                >
                  <InfoRow label={t.phone} value={viewingStudent.phone || "—"} />
                  <InfoRow label={t.email} value={viewingStudent.email || "—"} />
                  <InfoRow
                    label={t.parent}
                    value={studentParent(viewingStudent)?.full_name || "—"}
                  />
                  <InfoRow
                    label={t.address}
                    value={viewingStudent.address || "—"}
                  />
                </InfoCard>

                <InfoCard
                  icon={<BookOpen size={17} />}
                  title={modalText.academicInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.class}
                    value={classLabel(studentClass(viewingStudent)) || modalText.noClass}
                  />
                  <InfoRow
                    label={t.branch}
                    value={currentBranch?.branch_name || "—"}
                  />
                  <InfoRow
                    label={t.admissionDate}
                    value={viewingStudent.admission_date || "—"}
                  />
                  <InfoRow
                    label={modalText.issueDate}
                    value={viewingStudent.issue_date || "—"}
                  />
                  <InfoRow
                    label={t.academicYear}
                    value={academicYear || "—"}
                  />
                </InfoCard>

                <InfoCard
                  icon={<Building2 size={17} />}
                  title={modalText.schoolInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.branch}
                    value={currentBranch?.branch_name || "—"}
                  />
                  <InfoRow
                    label={modalText.createdAt}
                    value={
                      viewingStudent.created_at
                        ? new Date(viewingStudent.created_at).toLocaleString()
                        : "—"
                    }
                  />
                  <InfoRow
                    label={t.admission}
                    value={viewingStudent.admission_number || "—"}
                  />
                </InfoCard>
              </div>
            </div>

            <div className="sticky bottom-0 z-20 px-6 py-4 border-t border-inherit bg-inherit flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const target = viewingStudent;
                  setViewingStudent(null);
                  openEdit(target);
                }}
                className="h-11 px-5 rounded-xl bg-blue-600 text-white font-bold flex items-center gap-2 hover:bg-blue-700 transition"
              >
                <Edit3 size={17} /> {t.edit}
              </button>
              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                className={`h-11 px-5 rounded-xl border font-semibold ${
                  darkMode
                    ? "border-white/10 hover:bg-white/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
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

function SkeletonBlock({
  className = "",
  darkMode,
}: {
  className?: string;
  darkMode: boolean;
}) {
  return (
    <div
      className={`animate-pulse rounded-xl ${
        darkMode ? "bg-slate-800/80" : "bg-slate-200/80"
      } ${className}`}
    />
  );
}

function PageSkeleton({
  darkMode,
  cardClass,
}: {
  darkMode: boolean;
  cardClass: string;
}) {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading">
      {/* HEADER SKELETON */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-12 w-12 rounded-2xl shrink-0" darkMode={darkMode} />
          <div className="space-y-2">
            <SkeletonBlock className="h-7 w-52 sm:w-64" darkMode={darkMode} />
            <SkeletonBlock className="h-4 w-40 sm:w-56" darkMode={darkMode} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-11 w-24 rounded-xl" darkMode={darkMode} />
          <SkeletonBlock className="h-11 w-28 rounded-xl" darkMode={darkMode} />
          <SkeletonBlock className="h-11 w-40 rounded-xl" darkMode={darkMode} />
        </div>
      </div>

      {/* BRANCH BAR SKELETON */}
      <div className={`${cardClass} p-4 flex items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-9 w-9 rounded-xl shrink-0" darkMode={darkMode} />
          <div className="space-y-1.5">
            <SkeletonBlock className="h-3 w-20" darkMode={darkMode} />
            <SkeletonBlock className="h-4 w-36" darkMode={darkMode} />
          </div>
        </div>
        <SkeletonBlock className="h-4 w-28 hidden sm:block" darkMode={darkMode} />
      </div>

      {/* STATS GRID SKELETON */}
      <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        <div className={`${cardClass} p-4 sm:p-6 flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonBlock className="h-3 w-24" darkMode={darkMode} />
            <SkeletonBlock className="h-7 w-16" darkMode={darkMode} />
          </div>
          <SkeletonBlock className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} p-4 sm:p-6 flex items-center justify-between gap-3`}>
          <div className="space-y-2.5 flex-1">
            <SkeletonBlock className="h-3 w-28" darkMode={darkMode} />
            <SkeletonBlock className="h-7 w-16" darkMode={darkMode} />
          </div>
          <SkeletonBlock className="h-12 w-12 rounded-xl shrink-0" darkMode={darkMode} />
        </div>

        <div className={`${cardClass} col-span-2 xl:col-span-1 p-4 flex items-center gap-4`}>
          <SkeletonBlock className="h-16 w-16 rounded-full shrink-0" darkMode={darkMode} />
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-32" darkMode={darkMode} />
            <SkeletonBlock className="h-3 w-full" darkMode={darkMode} />
            <SkeletonBlock className="h-3 w-5/6" darkMode={darkMode} />
          </div>
        </div>
      </div>

      {/* FILTER BAR SKELETON */}
      <div className={`${cardClass} p-4`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <SkeletonBlock className="h-11 md:col-span-2" darkMode={darkMode} />
          <SkeletonBlock className="h-11" darkMode={darkMode} />
          <SkeletonBlock className="h-11" darkMode={darkMode} />
        </div>
      </div>

      {/* DESKTOP TABLE SKELETON */}
      <div className={`${cardClass} hidden md:block overflow-hidden`}>
        <div className="px-4 py-3.5 border-b border-slate-500/10 grid grid-cols-8 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <SkeletonBlock key={`head-${idx}`} className="h-3.5 w-full" darkMode={darkMode} />
          ))}
        </div>
        <div className="divide-y divide-slate-500/10">
          {Array.from({ length: 6 }).map((_, rowIdx) => (
            <div key={`row-${rowIdx}`} className="px-4 py-4 grid grid-cols-8 gap-4 items-center">
              <SkeletonBlock className="h-4 w-24" darkMode={darkMode} />
              <SkeletonBlock className="h-4 w-20" darkMode={darkMode} />
              <SkeletonBlock className="h-4 w-20" darkMode={darkMode} />
              <SkeletonBlock className="h-4 w-16" darkMode={darkMode} />
              <SkeletonBlock className="h-4 w-28" darkMode={darkMode} />
              <SkeletonBlock className="h-4 w-24" darkMode={darkMode} />
              <SkeletonBlock className="h-6 w-16 rounded-full" darkMode={darkMode} />
              <div className="flex justify-end gap-2">
                <SkeletonBlock className="h-8 w-8 rounded-lg" darkMode={darkMode} />
                <SkeletonBlock className="h-8 w-8 rounded-lg" darkMode={darkMode} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MOBILE CARDS SKELETON */}
      <div className="md:hidden space-y-3">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={`mob-${idx}`} className={`${cardClass} p-4 space-y-4`}>
            <div className="flex items-start gap-3">
              <SkeletonBlock className="h-11 w-11 rounded-2xl shrink-0" darkMode={darkMode} />
              <div className="flex-1 space-y-1.5">
                <SkeletonBlock className="h-4 w-36" darkMode={darkMode} />
                <SkeletonBlock className="h-3 w-24" darkMode={darkMode} />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <SkeletonBlock className="h-6 w-14 rounded-full" darkMode={darkMode} />
                <SkeletonBlock className="h-8 w-8 rounded-xl" darkMode={darkMode} />
                <SkeletonBlock className="h-8 w-8 rounded-xl" darkMode={darkMode} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <SkeletonBlock className="h-14 rounded-xl" darkMode={darkMode} />
              <SkeletonBlock className="h-14 rounded-xl" darkMode={darkMode} />
              <SkeletonBlock className="h-14 rounded-xl" darkMode={darkMode} />
            </div>
          </div>
        ))}
      </div>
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
  const sizeClass = size === "lg" ? "w-20 h-20 text-xl" : "w-11 h-11 text-sm";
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
      className={`${sizeClass} rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-black shrink-0 border border-blue-500/10`}
    >
      {initials(student)}
    </div>
  );
}

function FormSection({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
          {icon}
        </div>
        <h3 className="font-bold">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
  required,
  darkMode,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
  darkMode: boolean;
}) {
  return (
    <label className="block">
      <span
        className={`block text-xs font-semibold mb-2 ${
          darkMode ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </span>
      {children}
    </label>
  );
}

function InfoCard({
  icon,
  title,
  children,
  darkMode,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  darkMode: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        darkMode ? "border-white/10 bg-white/[0.02]" : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="text-blue-500">{icon}</div>
        <h3 className="font-bold">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-sm font-medium text-right break-all">{value}</span>
    </div>
  );
}

function StatusBadge({ status }: { status?: string | null }) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-500 px-2.5 py-1 text-[11px] font-bold">
        <CheckCircle2 size={12} />
        Active
      </span>
    );
  }
  if (normalized === "graduated") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 text-blue-500 px-2.5 py-1 text-[11px] font-bold">
        <GraduationCap size={12} />
        Graduated
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 text-slate-500 px-2.5 py-1 text-[11px] font-bold">
      <UserX size={12} />
      Inactive
    </span>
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
  t: RegistrarStudentTranslations;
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
            {t.total}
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
    <div className="flex items-center gap-2 text-xs min-w-0">
      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotClass}`} />
      <span className={`truncate ${darkMode ? "text-slate-300" : "text-slate-600"}`}>
        {label}
      </span>
      <span className="font-black ml-auto">{count}</span>
      <span className="text-[10px] text-slate-400 w-8 text-right shrink-0">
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
      className={`relative h-full rounded-2xl p-4 sm:p-6 backdrop-blur-md border shadow-xl flex items-center justify-between gap-3 ${
        darkMode
          ? "bg-[#111827]/90 border-blue-500/20 text-white"
          : "bg-white/90 border-slate-200 text-slate-900"
      }`}
    >
      <div className="min-w-0">
        <p
          className={`text-xs uppercase tracking-wider font-semibold ${
            darkMode ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {label}
        </p>
        <h3 className="text-2xl font-black mt-1 min-h-8 flex items-center">
          {loading ? (
            <Loader2 className="animate-spin text-blue-500" size={22} />
          ) : (
            value
          )}
        </h3>
      </div>
      <div className={`p-3 rounded-xl shrink-0 ${iconClass}`}>{icon}</div>
    </div>
  );
}