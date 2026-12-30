import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Plus,
  UserPlus,
  RefreshCw,
  Edit3,
  Trash2,
  Eye,
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  Building2,
  BookOpen,
  Phone,
  X,
  Save,
  Filter,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MoreHorizontal,
  UserRound,
  Info,
} from "lucide-react";

import { supabase } from "../../lib/supabase";
import { useApp } from "../../contexts/appContext";
import { useAuthStore } from "../../lib/authStore";
import { useToast } from "../../components/common/Toast";
import { db } from "../../offline/db";
import { addToSyncQueue, getPendingSyncItems } from "../../offline/syncQueue";
import { syncNowWithRetry } from "../../offline";

/* =========================================================
   CENTRAL OFFLINE FOUNDATION
   This page uses the shared MaamulX offline DB + sync queue.
========================================================= */

function isBrowserOnline() {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function getPhotoExtension(name?: string | null, type?: string | null) {
  const fromName = String(name || "").split(".").pop()?.toLowerCase();
  if (fromName && ["jpg", "jpeg", "png", "webp"].includes(fromName)) {
    return fromName;
  }
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

/* =========================================================
   TYPES
========================================================= */

type StudentStatus = "active" | "graduated" | "inactive";
type CalendarType = "gregorian" | "ethiopian";

interface Student {
  id: string;
  school_id: string;
  user_id?: string | null;
  parent_id?: string | null;

  admission_number?: string | null;

  first_name: string;
  second_name?: string | null;
  last_name: string;

  gender?: string | null;
  date_of_birth?: string | null;

  email?: string | null;
  phone?: string | null;
  address?: string | null;
  blood_group?: string | null;
  photo_url?: string | null;

  admission_date?: string | null;
  issue_date?: string | null;

  status?: StudentStatus | string | null;
  created_at?: string | null;

  school_branch_id?: string | null;
}

interface SchoolBranch {
  id: string;
  school_id: string;
  branch_name: string;
  branch_code?: string | null;
  phone?: string | null;
  email?: string | null;
  status?: string | null;
  city?: string | null;
}

interface ParentOption {
  id: string;
  full_name: string;
  phone?: string | null;
  email?: string | null;
}

interface ParentForm {
  full_name: string;
  phone: string;
  email: string;
  occupation: string;
  address: string;
}

interface SchoolClass {
  id: string;
  school_id: string;
  class_name: string;
  grade?: string | null;
  section?: string | null;
  room?: string | null;
  capacity?: number | null;
  class_teacher?: string | null;
  school_branch_id?: string | null;
  status?: string | null;
}

interface StudentForm {
  first_name: string;
  second_name: string;
  last_name: string;
  gender: string;
  date_of_birth: string;
  email: string;
  phone: string;
  address: string;
  blood_group: string;
  admission_date: string;
  status: StudentStatus;
  school_branch_id: string;
  issue_date: string;
  parent_id: string;
  photo_url: string;
}

interface OwnerManagerStudentsProps {
  className?: string;
}

/* =========================================================
   ROLE NORMALIZATION
========================================================= */

function normalizeRole(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function isOwnerRole(role: unknown): boolean {
  const normalized = normalizeRole(role);

  return [
    "owner",
    "school owner",
    "school_owner",
    "school- owner",
    "school owwner",
    "school_owwner",
    "school-owwner",
  ].includes(normalized);
}

function isManagerRole(role: unknown): boolean {
  const normalized = normalizeRole(role);

  return [
    "manager",
    "school manager",
    "school_manager",
    "school-manager",
  ].includes(normalized);
}

/* =========================================================
   TRANSLATIONS
========================================================= */

const translations = {
  so: {
    title: "Maamulka Ardayda",
    subtitle:
      "Diiwaangeli, maamul, raadi oo la soco ardayda dugsiga",

    addStudent: "Arday Cusub",
    choosePhoto: "Dooro Sawir",
    refresh: "Cusboonaysii",
    search: "Raadi arday...",

    total: "Wadarta Ardayda",
    active: "Ardayda Firfircoon",
    inactive: "Ardayda Aan Firfircoonayn",
    graduated: "Ardayda Qalin-jabisay",
    genderDistribution: "Qaybinta Jinsiga",
    maleStudents: "Ardayda Lab",
    femaleStudents: "Ardayda Dheddig",

    branch: "Laanta",
    allBranches: "Dhammaan Laamaha",

    class: "Fasal",
    allClasses: "Dhammaan Fasallada",

    status: "Xaaladda",
    allStatuses: "Dhammaan Xaaladaha",

    admissionNumber: "Lambarka Diiwaangelinta",
    name: "Magaca",
    phone: "Telefoon",
    gender: "Jinsi",
    className: "Fasal",
    actions: "Ficillo",

    male: "Lab",
    female: "Dheddig",

    activeStatus: "Firfircoon",
    inactiveStatus: "Aan Firfircoonayn",
    graduatedStatus: "Qalin-jabiyey",

    addTitle: "Diiwaangeli Arday Cusub",
    editTitle: "Wax ka beddel Ardayga",
    detailsTitle: "Faahfaahinta Ardayga",

    firstName: "Magaca Koowaad",
    secondName: "Magaca Dhexe",
    lastName: "Magaca Aabbaha",

    dob: "Taariikhda Dhalashada",
    email: "Email",
    address: "Cinwaan",
    bloodGroup: "Blood Group",
    admissionDate: "Taariikhda Diiwaangelinta",
    calendar: "Calendar",
    gregorian: "Gregorian",
    ethiopian: "Ethiopian",
    idReminder: "Student ID-ga automatic ayaa loo generate-gareyn doonaa iyadoo la raacayo Calendar-ka School Settings: /26 (Gregorian) ama /19 (Ethiopian).",

    selectBranch: "Dooro Laanta",
    selectClass: "Dooro Fasalka",

    save: "Keydi",
    saving: "Waa la keydinayaa...",
    cancel: "Jooji",
    edit: "Wax ka beddel",
    view: "Eeg",
    delete: "Tirtir",

    confirmDelete:
      "Ma hubtaa inaad rabto inaad archive-gareyso ardaygan? Xogtiisa iyo taariikhdiisa lama tirtirayo.",

    created: "Ardayga si guul leh ayaa loo diiwaangeliyey.",
    updated: "Xogta ardayga waa la cusboonaysiiyey.",
    deleted: "Ardayga waa la tirtiray.",

    required:
      "Fadlan buuxi meelaha muhiimka ah.",

    noStudents:
      "Lama helin arday ku habboon raadintaada.",

    loading: "Xogta ardayda waa la soo shubayaa...",

    accessDenied:
      "Kaliya School Owner iyo Manager ayaa geli kara Student Management.",

    missingSchool:
      "School ID lagama helin profile-kaaga.",

    errorLoading:
      "Waxaa dhacay qalad markii xogta ardayda la soo shubayay.",

    errorSaving:
      "Waxaa dhacay qalad markii ardayga la keydinayay.",

    errorDeleting:
      "Waxaa dhacay qalad markii ardayga la tirtirayay.",

    capacityFull:
      "Fasalkan boos kama bannaana.",

    branchScope:
      "Scope-kaaga",

    allSchool:
      "Dhammaan School-ka",

    currentBranch:
      "Laanta aad ku xiran tahay",

    owner:
      "School Owner",

    manager:
      "Manager",

    close: "Xir",

    noClass:
      "Fasal looma qoondeyn",

    studentInfo:
      "Macluumaadka Ardayga",

    academicInfo:
      "Macluumaadka Waxbarashada",

    contactInfo:
      "Macluumaadka Xiriirka",

    schoolInfo:
      "Macluumaadka School-ka",

    admission: "Admission",

    createdAt: "La abuuray",
  },

  en: {
    title: "Student Management",
    subtitle:
      "Register, manage, search and monitor school students",

    addStudent: "Add Student",
    choosePhoto: "Choose Photo",
    refresh: "Refresh",
    search: "Search students...",

    total: "Total Students",
    active: "Active Students",
    inactive: "Inactive Students",
    graduated: "Graduated",
    genderDistribution: "Gender Distribution",
    maleStudents: "Male Students",
    femaleStudents: "Female Students",

    branch: "Branch",
    allBranches: "All Branches",

    class: "Class",
    allClasses: "All Classes",

    status: "Status",
    allStatuses: "All Statuses",

    admissionNumber: "Admission Number",
    name: "Name",
    phone: "Phone",
    gender: "Gender",
    className: "Class",
    actions: "Actions",

    male: "Male",
    female: "Female",

    activeStatus: "Active",
    inactiveStatus: "Inactive",
    graduatedStatus: "Graduated",

    addTitle: "Register New Student",
    editTitle: "Edit Student",
    detailsTitle: "Student Details",

    firstName: "First Name",
    secondName: "Second Name",
    lastName: "Father's Name",

    dob: "Date of Birth",
    email: "Email",
    address: "Address",
    bloodGroup: "Blood Group",
    admissionDate: "Admission Date",
    calendar: "Calendar",
    gregorian: "Gregorian",
    ethiopian: "Ethiopian",
    idReminder: "The Student ID will be generated automatically using the calendar configured in School Settings: /26 (Gregorian) or /19 (Ethiopian).",

    selectBranch: "Select Branch",
    selectClass: "Select Class",

    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    edit: "Edit",
    view: "View",
    delete: "Delete",

    confirmDelete:
      "Are you sure you want to archive this student? Their records and history will be preserved.",

    created: "Student registered successfully.",
    updated: "Student updated successfully.",
    deleted: "Student deleted successfully.",

    required:
      "Please complete the required fields.",

    noStudents:
      "No students match your search.",

    loading: "Loading students...",

    accessDenied:
      "Only School Owner and Manager can access Student Management.",

    missingSchool:
      "School ID was not found in your profile.",

    errorLoading:
      "An error occurred while loading student data.",

    errorSaving:
      "An error occurred while saving the student.",

    errorDeleting:
      "An error occurred while deleting the student.",

    capacityFull:
      "This class has no available capacity.",

    branchScope:
      "Your scope",

    allSchool:
      "Entire School",

    currentBranch:
      "Your assigned branch",

    owner:
      "School Owner",

    manager:
      "Manager",

    close: "Close",

    noClass:
      "No class assigned",

    studentInfo:
      "Student Information",

    academicInfo:
      "Academic Information",

    contactInfo:
      "Contact Information",

    schoolInfo:
      "School Information",

    admission: "Admission",

    createdAt: "Created",
  },

  am: {
    title: "የተማሪዎች አስተዳደር",
    subtitle:
      "ተማሪዎችን ይመዝግቡ፣ ያስተዳድሩ እና ይከታተሉ",

    addStudent: "ተማሪ ጨምር",
    refresh: "አድስ",
    search: "ተማሪዎችን ፈልግ...",

    total: "ጠቅላላ ተማሪዎች",
    active: "ንቁ ተማሪዎች",
    inactive: "ንቁ ያልሆኑ",
    graduated: "የተመረቁ",
    genderDistribution: "የጾታ ስርጭት",
    choosePhoto: "ፎቶ ይምረጡ",
    maleStudents: "ወንድ ተማሪዎች",
    femaleStudents: "ሴት ተማሪዎች",

    branch: "ቅርንጫፍ",
    allBranches: "ሁሉም ቅርንጫፎች",

    class: "ክፍል",
    allClasses: "ሁሉም ክፍሎች",

    status: "ሁኔታ",
    allStatuses: "ሁሉም ሁኔታዎች",

    admissionNumber: "የመግቢያ ቁጥር",
    name: "ስም",
    phone: "ስልክ",
    gender: "ጾታ",
    className: "ክፍል",
    actions: "ድርጊቶች",

    male: "ወንድ",
    female: "ሴት",

    activeStatus: "ንቁ",
    inactiveStatus: "ንቁ ያልሆነ",
    graduatedStatus: "ተመራቂ",

    addTitle: "አዲስ ተማሪ መዝግብ",
    editTitle: "ተማሪ አስተካክል",
    detailsTitle: "የተማሪ መረጃ",

    firstName: "የመጀመሪያ ስም",
    secondName: "ሁለተኛ ስም",
    lastName: "የአባት ስም",

    dob: "የትውልድ ቀን",
    email: "ኢሜይል",
    address: "አድራሻ",
    bloodGroup: "የደም አይነት",
    admissionDate: "የመግቢያ ቀን",
    calendar: "የቀን መቁጠሪያ",
    gregorian: "Gregorian",
    ethiopian: "Ethiopian",
    idReminder: "የተማሪ ID በSchool Settings ውስጥ በተዋቀረው የቀን መቁጠሪያ መሠረት በራስ-ሰር ይፈጠራል፤ /26 (Gregorian) ወይም /19 (Ethiopian)።",

    selectBranch: "ቅርንጫፍ ይምረጡ",
    selectClass: "ክፍል ይምረጡ",

    save: "አስቀምጥ",
    saving: "በማስቀመጥ ላይ...",
    cancel: "ሰርዝ",
    edit: "አስተካክል",
    view: "ይመልከቱ",
    delete: "ሰርዝ",

    confirmDelete:
      "ይህን ተማሪ ማህደር ውስጥ ማስቀመጥ እርግጠኛ ነዎት? መረጃው አይሰረዝም።",

    created: "ተማሪው በተሳካ ሁኔታ ተመዝግቧል።",
    updated: "የተማሪው መረጃ ተዘምኗል።",
    deleted: "ተማሪው ተሰርዟል።",

    required:
      "እባክዎ አስፈላጊ መረጃዎችን ይሙሉ።",

    noStudents:
      "የፍለጋዎን መስፈርት የሚያሟሉ ተማሪዎች የሉም።",

    loading:
      "የተማሪዎች መረጃ በመጫን ላይ...",

    accessDenied:
      "School Owner እና Manager ብቻ የተማሪዎችን ገጽ ማግኘት ይችላሉ።",

    missingSchool:
      "School ID ከprofile ውስጥ አልተገኘም።",

    errorLoading:
      "የተማሪዎች መረጃን በመጫን ላይ ስህተት ተፈጥሯል።",

    errorSaving:
      "ተማሪውን በማስቀመጥ ላይ ስህተት ተፈጥሯል።",

    errorDeleting:
      "ተማሪውን በመሰረዝ ላይ ስህተት ተፈጥሯል።",

    capacityFull:
      "Kani keessatti iddoo duwwaan hin jiru.",

    branchScope: "የእርስዎ ወሰን",

    allSchool: "ሁሉም ትምህርት ቤት",

    currentBranch: "የእርስዎ ቅርንጫፍ",

    owner: "School Owner",
    manager: "Manager",

    close: "ዝጋ",

    noClass: "ክፍል አልተመደበም",

    studentInfo: "የተማሪ መረጃ",

    academicInfo: "የትምህርት መረጃ",

    contactInfo: "የመገናኛ መረጃ",

    schoolInfo: "የትምህርት ቤት መረጃ",

    admission: "መግቢያ",

    createdAt: "የተፈጠረበት",
  },
};

/* =========================================================
   HELPERS
========================================================= */

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function toTitleCaseWords(value: string) {
  return value.toLocaleLowerCase().replace(/(^|\s)(\p{L})/gu, (_match, space, letter) => `${space}${letter.toLocaleUpperCase()}`);
}

function fullStudentName(student: Student) {
  return [
    student.first_name,
    student.second_name,
    student.last_name,
  ]
    .filter(Boolean)
    .join(" ");
}

function formatDate(value?: string | null) {
  if (!value) return "—";

  try {
    return new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function getInitials(student: Student) {
  const first = student.first_name?.charAt(0) || "";
  const last = student.last_name?.charAt(0) || "";

  return `${first}${last}`.toUpperCase();
}

function normalizeCalendarType(value: unknown): CalendarType {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  return ["gregorian", "gre", "gr"].includes(normalized)
    ? "gregorian"
    : "ethiopian";
}

function getCurrentIdYear(calendarType: CalendarType, dateValue = new Date()) {
  if (calendarType === "gregorian") {
    return String(dateValue.getFullYear()).slice(-2);
  }

  const gregorianYear = dateValue.getFullYear();
  const nextGregorianYear = gregorianYear + 1;
  const newYearDay = isGregorianLeapYear(nextGregorianYear) ? 12 : 11;
  const month = dateValue.getMonth() + 1;
  const day = dateValue.getDate();
  const beforeNewYear = month < 9 || (month === 9 && day < newYearDay);
  const ethiopianYear = gregorianYear - 7 - (beforeNewYear ? 1 : 0);

  return String(ethiopianYear).slice(-2);
}

function isGregorianLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function getStudentIdYear(calendarType: CalendarType, dateValue = new Date()) {
  return getCurrentIdYear(calendarType, dateValue);
}

function cleanIdPart(value?: string | null) {
  return String(value || "")
    .trim()
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
}

function makePrefix(value?: string | null, fallback = "SC") {
  const clean = cleanIdPart(value);
  return clean.slice(0, 2) || fallback;
}

function buildStudentIdPrefix(
  schoolNameValue: string,
  branchesValue: SchoolBranch[],
  branch: SchoolBranch | null | undefined,
  selectedClass: SchoolClass | null | undefined
) {
  const schoolPrefix = makePrefix(schoolNameValue, "SC");
  const branchCode = cleanIdPart(branch?.branch_code);
  const branchPrefix = branchCode || makePrefix(branch?.branch_name, "BR");

  const rawGrade = cleanIdPart(selectedClass?.grade);
  const rawSection = cleanIdPart(selectedClass?.section);
  const rawClassName = cleanIdPart(selectedClass?.class_name);

  const nameMatch = rawClassName.match(/^(\d+)([A-Z]+)$/);

  const gradeDigits =
    (rawGrade ? rawGrade.replace(/\D/g, "") : "") ||
    (nameMatch ? nameMatch[1] : rawClassName.replace(/\D/g, "")) ||
    "01";

  const paddedGrade = gradeDigits.padStart(2, "0");

  const sectionPart =
    rawSection ||
    (nameMatch ? nameMatch[2] : rawClassName.replace(/\d/g, "")) ||
    "A";

  const gradeSection = `${paddedGrade}${sectionPart}`;

  const hasMultipleBranches = branchesValue.length > 1;
  return hasMultipleBranches && branchPrefix
    ? `${schoolPrefix}-${branchPrefix}-${gradeSection}`
    : `${schoolPrefix}-${gradeSection}`;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseAnyPrefixSequence(admissionNumber: unknown) {
  const value = String(admissionNumber || "").trim();
  const match = value.match(/\/(\d{3})\/\d{2}$/);
  return match ? Number(match[1]) : 0;
}

function formatStudentAdmissionNumber(prefix: string, sequence: number, year: string) {
  return `${prefix}/${String(sequence).padStart(3, "0")}/${year}`;
}

function getStudentIdPreviewFallback(
  schoolNameValue: string,
  branchesValue: SchoolBranch[],
  branch: SchoolBranch | null | undefined,
  selectedClass: SchoolClass | null | undefined,
  calendarType: CalendarType
) {
  const prefix = buildStudentIdPrefix(
    schoolNameValue,
    branchesValue,
    branch,
    selectedClass
  );
  return formatStudentAdmissionNumber(prefix, 1, getStudentIdYear(calendarType));
}

function createEmptyForm(branchId = ""): StudentForm {
  return {
    first_name: "",
    second_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    email: "",
    phone: "",
    address: "",
    blood_group: "",
    admission_date: todayISO(),
    status: "active",
    school_branch_id: branchId,
    issue_date: todayISO(),
    parent_id: "",
    photo_url: "",
  };
}

function createEmptyParentForm(): ParentForm {
  return {
    full_name: "",
    phone: "",
    email: "",
    occupation: "",
    address: "",
  };
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function OwnerManagerStudents({
  className = "",
}: OwnerManagerStudentsProps) {
  const { darkMode, language } = useApp();
  const { profile } = useAuthStore();

  const t =
    translations[
      language as keyof typeof translations
    ] || translations.so;

  /* =========================================================
     ROLE
  ========================================================= */

  const rawRole =
    (profile as any)?.role ||
    (profile as any)?.role_name ||
    (profile as any)?.roleName ||
    (profile as any)?.roles?.name ||
    (profile as any)?.roles?.role ||
    "";

  const owner = isOwnerRole(rawRole);
  const manager = isManagerRole(rawRole);

  const canAccess = owner || manager;

  /* =========================================================
     STATE
  ========================================================= */

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isOnline, setIsOnline] = useState(isBrowserOnline());
  const [syncing, setSyncing] = useState(false);
  const [pendingMutations, setPendingMutations] = useState(0);

  const [error, setError] = useState("");

  const [students, setStudents] = useState<Student[]>([]);
  const [branches, setBranches] = useState<SchoolBranch[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [parents, setParents] = useState<ParentOption[]>([]);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [schoolName, setSchoolName] = useState("");
  const [schoolCalendarType, setSchoolCalendarType] = useState<CalendarType>("ethiopian");
  const [schoolAcademicYear, setSchoolAcademicYear] = useState<string | null>(null);
  const [admissionNumberPreview, setAdmissionNumberPreview] = useState("—");
  const previewRequestRef = useRef(0);
  const { toast } = useToast();

  const [studentClassMap, setStudentClassMap] = useState<
    Record<string, string[]>
  >({});

  const [classEnrollmentCounts, setClassEnrollmentCounts] =
    useState<Record<string, number>>({});

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [editingStudent, setEditingStudent] =
    useState<Student | null>(null);

  const [viewingStudent, setViewingStudent] =
    useState<Student | null>(null);

  const [selectedClassId, setSelectedClassId] =
    useState("");

  const [formData, setFormData] = useState<StudentForm>(
    createEmptyForm()
  );

  const [addNewParent, setAddNewParent] = useState(false);
  const [parentForm, setParentForm] = useState<ParentForm>(
    createEmptyParentForm()
  );

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  /* =========================================================
     THEME
  ========================================================= */

  const cardBg = darkMode
    ? "bg-[#0b1728] border-white/10"
    : "bg-white border-slate-200";

  const muted = darkMode
    ? "text-slate-400"
    : "text-slate-500";

  const inputClass = darkMode
    ? "bg-[#091423] border-white/10 text-white placeholder:text-slate-500 focus:border-blue-500"
    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500";

  /* =========================================================
     LOAD DATA / OFFLINE CACHE / SYNC
  ========================================================= */

  useEffect(() => {
    if (!canAccess || !profile?.school_id) {
      setLoading(false);
      return;
    }

    void loadAll();

    const handleOnline = async () => {
      setIsOnline(true);
      setSyncing(true);
      try {
        await syncNowWithRetry();
      } finally {
        setSyncing(false);
      }
      await loadAll();
    };

    const handleOffline = () => {
      setIsOnline(false);
      void loadOfflineCache();
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [
    canAccess,
    profile?.school_id,
    profile?.school_branch_id,
  ]);

  async function updatePendingCount() {
    if (!profile?.school_id) return;
    const items = await getPendingSyncItems();
    const count = items.filter(
      (item) => item.schoolId === profile.school_id && item.entity === "students"
    ).length;
    setPendingMutations(count);
  }

  async function saveOfflineCache(patch: {
    schoolName?: string;
    schoolCalendarType?: CalendarType;
    schoolAcademicYear?: string | null;
    students?: Student[];
    branches?: SchoolBranch[];
    classes?: SchoolClass[];
    parents?: ParentOption[];
    studentClassMap?: Record<string, string[]>;
    classEnrollmentCounts?: Record<string, number>;
  }) {
    if (!profile?.school_id) return;

    const schoolId = profile.school_id;
    const now = new Date().toISOString();

    if (patch.students) {
      await db.students.where("school_id").equals(schoolId).delete();
      await db.students.bulkPut(
        patch.students.map((student) => ({
          ...student,
          cached_at: now,
          updated_at: (student as any).updated_at || student.created_at || now,
        })) as any
      );
    }

    if (patch.branches) {
      await db.branches.where("school_id").equals(schoolId).delete();
      await db.branches.bulkPut(
        patch.branches.map((branch) => ({
          ...branch,
          cached_at: now,
          updated_at: now,
        })) as any
      );
    }

    if (patch.classes) {
      await db.classes.where("school_id").equals(schoolId).delete();
      await db.classes.bulkPut(
        patch.classes.map((item) => ({
          ...item,
          cached_at: now,
          updated_at: now,
        })) as any
      );
    }

    if (patch.parents) {
      await db.parents.where("school_id").equals(schoolId).delete();
      await db.parents.bulkPut(
        patch.parents.map((parent) => ({
          ...parent,
          cached_at: now,
          updated_at: now,
        })) as any
      );
    }

    if (patch.studentClassMap) {
      await db.studentClasses.where("school_id").equals(schoolId).delete();
      const relationRows = Object.entries(patch.studentClassMap).flatMap(
        ([studentId, classIds]) =>
          classIds.map((classId) => ({
            id: `${studentId}:${classId}`,
            student_id: studentId,
            class_id: classId,
            school_id: schoolId,
            branch_id: null,
            academic_year: patch.schoolAcademicYear || null,
            status: "active",
            created_at: now,
            updated_at: now,
            cached_at: now,
          }))
      );
      if (relationRows.length) await db.studentClasses.bulkPut(relationRows as any);
    }

    if (patch.schoolName) {
      const currentSchool = await db.schools.get(schoolId);
      await db.schools.put({
        ...(currentSchool || {}),
        id: schoolId,
        school_name: patch.schoolName,
        updated_at: now,
        cached_at: now,
      } as any);
    }

    if (patch.schoolCalendarType || patch.schoolAcademicYear) {
      const currentSettings = await db.schoolSettings.get(schoolId);
      await db.schoolSettings.put({
        ...(currentSettings || {}),
        id: schoolId,
        school_id: schoolId,
        calendar_type: patch.schoolCalendarType || currentSettings?.calendar_type || "ethiopian",
        calendar_system: patch.schoolCalendarType || currentSettings?.calendar_system || "ethiopian",
        academic_year: patch.schoolAcademicYear ?? currentSettings?.academic_year ?? null,
        updated_at: now,
        cached_at: now,
      } as any);
    }
  }

  async function loadOfflineCache() {
    if (!profile?.school_id) return false;

    try {
      const schoolId = profile.school_id;
      const [cachedStudents, cachedBranches, cachedClasses, cachedParents, cachedRelations, cachedSchool, cachedSettings] =
        await Promise.all([
          db.students.where("school_id").equals(schoolId).toArray(),
          db.branches.where("school_id").equals(schoolId).toArray(),
          db.classes.where("school_id").equals(schoolId).toArray(),
          db.parents.where("school_id").equals(schoolId).toArray(),
          db.studentClasses.where("school_id").equals(schoolId).toArray(),
          db.schools.get(schoolId),
          db.schoolSettings.get(schoolId),
        ]);

      if (!cachedStudents.length && !cachedBranches.length && !cachedClasses.length) {
        setError(
          language === "so"
            ? "Internet ma jiro, xog hore oo la keydiyeyna lama helin."
            : language === "am"
            ? "ኢንተርኔት የለም፤ የተቀመጠ መረጃም አልተገኘም።"
            : "You are offline and no previously cached student data was found."
        );
        return false;
      }

      const relationMap: Record<string, string[]> = {};
      cachedRelations.forEach((relation) => {
        if (!relationMap[relation.student_id]) relationMap[relation.student_id] = [];
        if (relation.class_id) relationMap[relation.student_id].push(relation.class_id);
      });

      setSchoolName(
        String((cachedSchool as any)?.school_name || (cachedSchool as any)?.name || "")
      );
      setSchoolCalendarType(
        normalizeCalendarType(
          (cachedSettings as any)?.calendar_type ||
          (cachedSettings as any)?.calendar_system ||
          "ethiopian"
        )
      );
      setSchoolAcademicYear(
        (cachedSettings as any)?.academic_year ? String((cachedSettings as any).academic_year) : null
      );
      setStudents(cachedStudents as Student[]);
      setBranches(cachedBranches as SchoolBranch[]);
      setClasses(cachedClasses as SchoolClass[]);
      setParents(cachedParents as unknown as ParentOption[]);
      setStudentClassMap(relationMap);
      setClassEnrollmentCounts(recalculateCounts(relationMap, cachedStudents as Student[]));
      await updatePendingCount();
      return true;
    } catch (err) {
      console.error("OFFLINE CACHE LOAD ERROR:", err);
      return false;
    }
  }

  async function loadAll() {
    if (!profile?.school_id) return;

    setLoading(true);
    setError("");

    if (!isBrowserOnline()) {
      await loadOfflineCache();
      setLoading(false);
      return;
    }

    try {
      setSyncing(true);
      try {
        await syncNowWithRetry();
      } finally {
        setSyncing(false);
      }

      const pendingAfterSync = (await getPendingSyncItems()).some(
        (item) => item.schoolId === profile.school_id && item.entity === "students"
      );
      if (pendingAfterSync) {
        await loadOfflineCache();
        setLoading(false);
        return;
      }

      const [
        schoolResult,
        settingsResult,
        branchResult,
        classResult,
        parentResult,
        studentResult,
        relationResult,
      ] = await Promise.all([
        fetchSchool(),
        fetchSchoolSettings(),
        fetchBranches(),
        fetchClasses(),
        fetchParents(),
        fetchStudents(),
        fetchStudentClassRelations(),
      ]);

      await saveOfflineCache({
        schoolName: schoolResult || "",
        schoolCalendarType: settingsResult?.calendarType || "ethiopian",
        schoolAcademicYear: settingsResult?.academicYear || null,
        branches: branchResult || [],
        classes: classResult || [],
        parents: parentResult || [],
        students: studentResult || [],
        studentClassMap: relationResult?.map || {},
        classEnrollmentCounts: relationResult?.counts || {},
      });

      await updatePendingCount();
    } catch (err: any) {
      console.error("STUDENTS ONLINE LOAD ERROR:", err);
      const loaded = await loadOfflineCache();
      if (!loaded) setError(err?.message || t.errorLoading);
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     SCHOOL
  ========================================================= */

  async function fetchSchool() {
    if (!profile?.school_id) return;

    const { data, error } = await supabase
      .from("schools")
      .select("*")
      .eq("id", profile.school_id)
      .maybeSingle();

    if (error) throw error;

    const schoolTitle = String(data?.school_name || data?.name || "");
    setSchoolName(schoolTitle);
    return schoolTitle;
  }

  async function fetchSchoolSettings() {
    if (!profile?.school_id) return null;

    const { data, error } = await supabase
      .from("school_settings")
      .select("calendar_system, calendar_type, academic_year")
      .eq("school_id", profile.school_id)
      .maybeSingle();

    if (error) throw error;

    const calendarType = normalizeCalendarType(
      data?.calendar_type || data?.calendar_system
    );
    const academicYear = data?.academic_year ? String(data.academic_year).trim() : null;

    if (!academicYear) {
      throw new Error("School academic year is not configured in school_settings.");
    }

    setSchoolCalendarType(calendarType);
    setSchoolAcademicYear(academicYear);

    return { calendarType, academicYear };
  }

  /* =========================================================
     BRANCHES
  ========================================================= */

  async function fetchBranches() {
    if (!profile?.school_id) return;

    const { data, error } = await supabase
      .from("school_branches")
      .select(
        `
        id,
        school_id,
        branch_name,
        branch_code,
        phone,
        email,
        status,
        city
        `
      )
      .eq("school_id", profile.school_id)
      .order("branch_name", {
        ascending: true,
      });

    if (error) throw error;

    const scopedBranches = manager
      ? (data || []).filter(
          (branch) => branch.id === profile.school_branch_id
        )
      : (data || []);

    setBranches(scopedBranches);

    return scopedBranches as SchoolBranch[];
  }

  /* =========================================================
     CLASSES
  ========================================================= */

  async function fetchClasses() {
    if (!profile?.school_id) {
      setClasses([]);
      return;
    }

    if (
      manager &&
      !profile.school_branch_id
    ) {
      setClasses([]);
      return;
    }

    let query = supabase
      .from("classes")
      .select(`
        id,
        school_id,
        class_name,
        grade,
        section,
        room,
        capacity,
        class_teacher,
        school_branch_id,
        status
      `)
      .eq(
        "school_id",
        profile.school_id
      )
      .eq(
        "status",
        "active"
      )
      .order(
        "class_name",
        {
          ascending: true,
        }
      );

    if (manager) {
      query = query.eq(
        "school_branch_id",
        profile.school_branch_id
      );
    }

    const {
      data,
      error,
    } = await query;

    if (error) {
      console.error(
        "FETCH CLASSES ERROR:",
        error
      );
      throw error;
    }

    setClasses(data || []);
    return (data || []) as SchoolClass[];
  }

  /* =========================================================
     PARENTS / GUARDIANS
  ========================================================= */

  async function fetchParents() {
    if (!profile?.school_id) {
      setParents([]);
      return;
    }

    const { data, error } = await supabase
      .from("parents")
      .select("id, full_name, phone, email")
      .eq("school_id", profile.school_id)
      .order("full_name", { ascending: true });

    if (error) {
      console.warn("FETCH PARENTS WARNING:", error);
      setParents([]);
      return;
    }

    const result = (data || []) as ParentOption[];
    setParents(result);
    return result;
  }

  /* =========================================================
     STUDENTS
  ========================================================= */

  async function fetchStudents() {
    if (!profile?.school_id) {
      setStudents([]);
      return;
    }

    if (
      manager &&
      !profile.school_branch_id
    ) {
      setStudents([]);
      return;
    }

    let query = supabase
      .from("students")
      .select("*")
      .eq(
        "school_id",
        profile.school_id
      );

    if (manager) {
      query = query.eq(
        "school_branch_id",
        profile.school_branch_id
      );
    }

    const {
      data,
      error,
    } = await query;

    if (error) {
      console.error(
        "FETCH STUDENTS ERROR:",
        error
      );
      throw error;
    }

    const result = (data || []) as Student[];
    setStudents(result);
    return result;
  }

  /* =========================================================
     STUDENT CLASS RELATIONS
  ========================================================= */

  async function fetchStudentClassRelations() {
    if (!profile?.school_id) return;

    const { data: schoolStudents, error: studentError } =
      await supabase
        .from("students")
        .select("id")
        .eq("school_id", profile.school_id);

    if (studentError) throw studentError;

    const ids =
      schoolStudents?.map((s) => s.id) || [];

    if (ids.length === 0) {
      setStudentClassMap({});
      setClassEnrollmentCounts({});
      return { map: {}, counts: {} };
    }

    const { data, error } = await supabase
      .from("student_classes")
      .select(
        `
        student_id,
        class_id,
        status
        `
      )
      .in("student_id", ids);

    if (error) throw error;

    const map: Record<string, string[]> = {};
    const counts: Record<string, number> = {};

    (data || []).forEach((row: any) => {
      if (!map[row.student_id]) {
        map[row.student_id] = [];
      }

      map[row.student_id].push(row.class_id);

      if (
        !row.status ||
        row.status === "active"
      ) {
        counts[row.class_id] =
          (counts[row.class_id] || 0) + 1;
      }
    });

    setStudentClassMap(map);
    setClassEnrollmentCounts(counts);
    return { map, counts };
  }

  /* =========================================================
     LOOKUPS
  ========================================================= */

  const branchById = useMemo(() => {
    return Object.fromEntries(
      branches.map((branch) => [
        branch.id,
        branch,
      ])
    );
  }, [branches]);

  const classById = useMemo(() => {
    return Object.fromEntries(
      classes.map((cls) => [
        cls.id,
        cls,
      ])
    );
  }, [classes]);

  function getStudentClass(student: Student) {
    const ids =
      studentClassMap[student.id] || [];

    if (!ids.length) return null;

    return classById[ids[0]] || null;
  }

  /* =========================================================
     FILTERING
  ========================================================= */

  const filteredStudents = useMemo(() => {
    const query =
      searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const name =
        fullStudentName(student).toLowerCase();

      const admission =
        String(
          student.admission_number || ""
        ).toLowerCase();

      const phone =
        String(
          student.phone || ""
        ).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        admission.includes(query) ||
        student.id.toLowerCase().includes(query) ||
        phone.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        student.status === statusFilter;

      const matchesBranch =
        branchFilter === "all" ||
        student.school_branch_id === branchFilter;

      const studentClasses =
        studentClassMap[student.id] || [];

      const matchesClass =
        classFilter === "all" ||
        studentClasses.includes(classFilter);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesBranch &&
        matchesClass
      );
    });
  }, [
    students,
    searchTerm,
    statusFilter,
    branchFilter,
    classFilter,
    studentClassMap,
  ]);

  /* =========================================================
     STATISTICS
  ========================================================= */

  const statistics = useMemo(() => {
    return {
      total: students.length,

      active: students.filter(
        (s) => s.status === "active"
      ).length,

      inactive: students.filter(
        (s) => s.status === "inactive"
      ).length,

      graduated: students.filter(
        (s) => s.status === "graduated"
      ).length,
    };
  }, [students]);

  const genderCounts = useMemo(() => {
    let male = 0;
    let female = 0;

    students.forEach((student) => {
      const gender = String(student.gender || "").trim().toLowerCase();
      if (["male", "m", "ወንድ", "lab"].includes(gender)) {
        male += 1;
      } else if (["female", "f", "ሴት", "dheddig"].includes(gender)) {
        female += 1;
      }
    });

    return { male, female };
  }, [students]);

  /* =========================================================
     MODAL
  ========================================================= */

  function openAddModal() {
    const defaultBranch =
      profile?.school_branch_id ||
      (owner
        ? branches[0]?.id || ""
        : "");

    setEditingStudent(null);
    setPhotoFile(null);
    setPhotoPreview("");
    setSelectedClassId("");
    setFormData(createEmptyForm(defaultBranch));
    setAddNewParent(false);
    setParentForm(createEmptyParentForm());
    setModalOpen(true);
  }

  function openEditModal(student: Student) {
    setEditingStudent(student);

    const studentClasses =
      studentClassMap[student.id] || [];

    setSelectedClassId(
      studentClasses[0] || ""
    );

    setFormData({
      first_name: toTitleCaseWords(student.first_name || ""),
      second_name: toTitleCaseWords(student.second_name || ""),
      last_name: toTitleCaseWords(student.last_name || ""),
      gender: student.gender || "",
      date_of_birth: student.date_of_birth || "",
      email: student.email || "",
      phone: student.phone || "",
      address: toTitleCaseWords(student.address || ""),
      blood_group: student.blood_group || "",
      admission_date: student.admission_date || todayISO(),
      issue_date:
        student.issue_date ||
        student.admission_date ||
        todayISO(),
      status: (student.status as StudentStatus) || "active",
      school_branch_id:
        student.school_branch_id ||
        profile?.school_branch_id ||
        "",
      parent_id: student.parent_id || "",
      photo_url: student.photo_url || "",
    });

    setPhotoFile(null);
    setPhotoPreview(student.photo_url || "");
    setAddNewParent(false);
    setParentForm(createEmptyParentForm());
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingStudent(null);
    setSelectedClassId("");
    setAddNewParent(false);
    setParentForm(createEmptyParentForm());

    setFormData(
      createEmptyForm(
        profile?.school_branch_id || ""
      )
    );
  }

  function openDetails(student: Student) {
    setViewingStudent(student);
    setDetailsOpen(true);
  }

  /* =========================================================
     VALIDATION
  ========================================================= */

  function validateForm() {
    if (!formData.first_name.trim()) {
      return false;
    }

    if (!formData.last_name.trim()) {
      return false;
    }

    if (!formData.school_branch_id) {
      return false;
    }

    if (!selectedClassId) {
      return false;
    }

    if (addNewParent && !parentForm.full_name.trim()) {
      return false;
    }

    return true;
  }

  /* =========================================================
     ADMISSION NUMBER
  ========================================================= */

  async function getAuthoritativeCalendarType(): Promise<CalendarType> {
    if (!profile?.school_id) {
      throw new Error(t.missingSchool);
    }

    if (!isBrowserOnline()) {
      return schoolCalendarType;
    }

    const { data, error } = await supabase
      .from("school_settings")
      .select("calendar_system, calendar_type")
      .eq("school_id", profile.school_id)
      .maybeSingle();

    if (error) throw error;
    const rawCalendar = data?.calendar_type || data?.calendar_system;
    const calendarType = normalizeCalendarType(rawCalendar);
    setSchoolCalendarType(calendarType);
    return calendarType;
  }

  async function getNextAdmissionSequence(
    branchId: string,
    classId: string,
    excludeStudentId?: string
  ) {
    const branch = branchById[branchId];
    const selectedClass = classById[classId];

    if (!branch) throw new Error("Branch information is missing.");
    if (!selectedClass) throw new Error("Class information is missing.");

    const calendarType = await getAuthoritativeCalendarType();
    const year = getStudentIdYear(calendarType);
    const idPrefix = buildStudentIdPrefix(
      schoolName,
      branches,
      branch,
      selectedClass
    );

    if (!isBrowserOnline()) {
      let maxSequence = 0;

      for (const student of students) {
        if (excludeStudentId && student.id === excludeStudentId) continue;
        if (student.school_branch_id !== branchId) continue;

        const classIds = studentClassMap[student.id] || [];
        if (!classIds.includes(classId)) continue;

        const sequence = parseAnyPrefixSequence(student.admission_number);
        maxSequence = Math.max(maxSequence, sequence);
      }

      return {
        sequence: maxSequence + 1,
        prefix: idPrefix,
        year,
        calendarType,
      };
    }

    const { data: classRelations, error: relationError } = await supabase
      .from("student_classes")
      .select("student_id")
      .eq("school_branch_id", branchId)
      .eq("class_id", classId);

    if (relationError) throw relationError;

    const classStudentIds = Array.from(
      new Set(
        (classRelations || [])
          .map((row: any) => String(row.student_id || ""))
          .filter(Boolean)
      )
    );

    if (classStudentIds.length === 0) {
      return { sequence: 1, prefix: idPrefix, year, calendarType };
    }

    const { data: classStudents, error: studentsError } = await supabase
      .from("students")
      .select("id, admission_number, status")
      .eq("school_id", profile?.school_id || "")
      .eq("school_branch_id", branchId)
      .in("id", classStudentIds);

    if (studentsError) throw studentsError;

    let maxSequence = 0;
    for (const row of classStudents || []) {
      if (excludeStudentId && row.id === excludeStudentId) continue;
      if (row.status === "inactive") continue;

      const sequence = parseAnyPrefixSequence(row.admission_number);
      maxSequence = Math.max(maxSequence, sequence);
    }

    return {
      sequence: maxSequence + 1,
      prefix: idPrefix,
      year,
      calendarType,
    };
  }

  async function generateAdmissionNumber(
    branchId: string,
    classId: string,
    _academicYear?: string | null,
    excludeStudentId?: string
  ) {
    const result = await getNextAdmissionSequence(
      branchId,
      classId,
      excludeStudentId
    );
    return formatStudentAdmissionNumber(result.prefix, result.sequence, result.year);
  }

  function generateOfflineAdmissionNumber(
    branchId: string,
    classId: string,
    _academicYear?: string | null,
    excludeStudentId?: string
  ) {
    const branch = branchById[branchId];
    const selectedClass = classById[classId];
    if (!branch || !selectedClass) {
      throw new Error("Branch/Class information is missing.");
    }

    const year = getStudentIdYear(schoolCalendarType);
    const idPrefix = buildStudentIdPrefix(
      schoolName,
      branches,
      branch,
      selectedClass
    );

    let maxSequence = 0;
    for (const student of students) {
      if (excludeStudentId && student.id === excludeStudentId) continue;
      if (student.school_branch_id !== branchId) continue;

      const classIds = studentClassMap[student.id] || [];
      if (!classIds.includes(classId)) continue;

      const sequence = parseAnyPrefixSequence(student.admission_number);
      maxSequence = Math.max(maxSequence, sequence);
    }

    return formatStudentAdmissionNumber(idPrefix, maxSequence + 1, year);
  }

  useEffect(() => {
    let cancelled = false;
    const requestId = ++previewRequestRef.current;

    async function updateAdmissionPreview() {
      if (!formData.school_branch_id || !selectedClassId) {
        setAdmissionNumberPreview("—");
        return;
      }

      try {
        const result = isBrowserOnline()
          ? await getNextAdmissionSequence(
              formData.school_branch_id,
              selectedClassId,
              editingStudent?.id
            )
          : null;

        if (cancelled || requestId !== previewRequestRef.current) return;

        if (result) {
          setAdmissionNumberPreview(
            formatStudentAdmissionNumber(result.prefix, result.sequence, result.year)
          );
        } else {
          setAdmissionNumberPreview(
            generateOfflineAdmissionNumber(
              formData.school_branch_id,
              selectedClassId,
              schoolAcademicYear,
              editingStudent?.id
            )
          );
        }
      } catch (error) {
        console.error("ADMISSION PREVIEW ERROR:", error);
        if (cancelled || requestId !== previewRequestRef.current) return;
        setAdmissionNumberPreview(
          getStudentIdPreviewFallback(
            schoolName,
            branches,
            branchById[formData.school_branch_id],
            classById[selectedClassId],
            schoolCalendarType
          )
        );
      }
    }

    updateAdmissionPreview();
    return () => {
      cancelled = true;
    };
  }, [
    formData.school_branch_id,
    selectedClassId,
    editingStudent?.id,
    students,
    branches,
    classes,
    schoolName,
    schoolCalendarType,
    schoolAcademicYear,
  ]);

  /* =========================================================
     STUDENT PHOTO UPLOAD
     Bucket: student_img (public)
  ========================================================= */

  async function uploadStudentPhoto(
    file: Blob,
    studentId: string,
    originalName = "student.jpg",
    contentType = "image/jpeg"
  ) {
    if (!profile?.school_id) throw new Error(t.missingSchool);

    const extension = getPhotoExtension(originalName, contentType);
    const path = `${profile.school_id}/${studentId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("student_img")
      .upload(path, file, {
        cacheControl: "31536000",
        upsert: true,
        contentType: contentType || "image/jpeg",
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from("student_img")
      .getPublicUrl(path);

    return publicUrlData.publicUrl;
  }

  async function queueStudentMutation(mutation: {
    school_id: string;
    type: "create" | "update" | "archive";
    studentId: string;
    studentPayload: Record<string, any>;
    classId?: string | null;
    academicYear?: string | null;
    branchId?: string | null;
    relationId?: string | null;
    photoBlob?: Blob | null;
    photoName?: string | null;
    photoType?: string | null;
    createdAt?: number;
  }) {
    await addToSyncQueue({
      entity: "students",
      recordId: mutation.studentId,
      schoolId: mutation.school_id,
      branchId: mutation.branchId || null,
      operation: mutation.type === "archive" ? "update" : mutation.type,
      status: "pending",
      attempts: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      payload: {
        ...mutation.studentPayload,
        __maamulx_student_mutation: true,
        __mutation_type: mutation.type,
        __class_id: mutation.classId || null,
        __academic_year: mutation.academicYear || null,
        __branch_id: mutation.branchId || null,
        __relation_id: mutation.relationId || null,
        __photo_blob: mutation.photoBlob || null,
        __photo_name: mutation.photoName || null,
        __photo_type: mutation.photoType || null,
      },
    });
    await updatePendingCount();
  }

  function recalculateCounts(
    relationMap: Record<string, string[]>,
    activeStudents: Student[]
  ) {
    const counts: Record<string, number> = {};

    activeStudents.forEach((student) => {
      if (student.status !== "active") return;

      const classIds = relationMap[student.id] || [];
      classIds.forEach((classId) => {
        counts[classId] = (counts[classId] || 0) + 1;
      });
    });

    return counts;
  }

  async function persistLocalSnapshot(
    nextStudents: Student[],
    nextMap: Record<string, string[]>,
    nextCounts?: Record<string, number>,
    parentsOverride?: ParentOption[]
  ) {
    await saveOfflineCache({
      schoolName,
      students: nextStudents,
      branches,
      classes,
      parents: parentsOverride || parents,
      studentClassMap: nextMap,
      classEnrollmentCounts:
        nextCounts || recalculateCounts(nextMap, nextStudents),
    });
  }

  async function createParentForStudent() {
    if (!profile?.school_id || !addNewParent) {
      return { id: formData.parent_id || null, option: null as ParentOption | null };
    }

    const fullName = parentForm.full_name.trim();
    if (!fullName) {
      throw new Error(
        language === "so"
          ? "Fadlan geli magaca waalidka."
          : language === "am"
          ? "እባክዎ የወላጅ ሙሉ ስም ያስገቡ።"
          : "Please enter the parent's full name."
      );
    }

    const parentId = crypto.randomUUID();
    const parentPayload = {
      id: parentId,
      school_id: profile.school_id,
      user_id: null,
      full_name: fullName,
      phone: parentForm.phone.trim() || null,
      email: parentForm.email.trim() || null,
      occupation: parentForm.occupation.trim() || null,
      address: parentForm.address.trim() || null,
      created_at: new Date().toISOString(),
    };

    if (!isBrowserOnline()) {
      await db.parents.put(parentPayload as any);
      await addToSyncQueue({
        entity: "parents",
        recordId: parentId,
        schoolId: profile.school_id,
        branchId: null,
        operation: "create",
        status: "pending",
        attempts: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        payload: parentPayload,
      });

      const nextParent: ParentOption = {
        id: parentId,
        full_name: parentPayload.full_name,
        phone: parentPayload.phone,
        email: parentPayload.email,
      };

      setParents((prev) =>
        [...prev, nextParent].sort((a, b) =>
          a.full_name.localeCompare(b.full_name)
        )
      );

      await saveOfflineCache({
        schoolName,
        students,
        branches,
        classes,
        parents: [...parents, nextParent].sort((a, b) =>
          a.full_name.localeCompare(b.full_name)
        ),
        studentClassMap,
        classEnrollmentCounts,
      });

      await updatePendingCount();
      return { id: parentId, option: nextParent };
    }

    const { data, error } = await supabase
      .from("parents")
      .insert(parentPayload)
      .select("id, full_name, phone, email")
      .single();

    if (error) throw error;

    const createdParent = data as ParentOption;
    setParents((prev) =>
      [...prev, createdParent].sort((a, b) =>
        a.full_name.localeCompare(b.full_name)
      )
    );

    return { id: createdParent.id, option: createdParent };
  }

  /* =========================================================
     SAVE STUDENT
  ========================================================= */

  async function handleSave(
    event: React.FormEvent
  ) {
    event.preventDefault();

    if (saving) return;

    if (!profile?.school_id) {
      setError(t.missingSchool);
      return;
    }

    if (!validateForm()) {
      setError(t.required);
      return;
    }

    if (
      manager &&
      !profile.school_branch_id
    ) {
      setError(
        "Manager is not assigned to a school branch."
      );
      return;
    }

    const effectiveBranchId = manager
      ? profile.school_branch_id
      : formData.school_branch_id;

    if (!effectiveBranchId) {
      setError(t.selectBranch);
      return;
    }

    setSaving(true);
    setError("");

    let effectiveParentId = formData.parent_id || null;
    let parentSnapshot = parents;

    if (!isBrowserOnline()) {
      try {
        const academicYear = schoolAcademicYear;
        if (addNewParent) {
          const createdParent = await createParentForStudent();
          effectiveParentId = createdParent.id;
          if (createdParent.option) {
            parentSnapshot = [...parents, createdParent.option].sort((a, b) =>
              a.full_name.localeCompare(b.full_name)
            );
          }
        }

        if (editingStudent) {
          if (
            manager &&
            editingStudent.school_branch_id !== profile.school_branch_id
          ) {
            setError(
              "Manager cannot edit a student from another branch."
            );
            return;
          }

          const originalBranchId = editingStudent.school_branch_id || null;
          const branchChanged = originalBranchId !== effectiveBranchId;
          const currentClassIds = studentClassMap[editingStudent.id] || [];
          const currentClassId = currentClassIds[0] || null;
          const classChanged = currentClassId !== selectedClassId;

          const shouldRegenerateAdmissionNumber =
            branchChanged || classChanged;
          const offlineAdmissionNumber = shouldRegenerateAdmissionNumber
            ? generateOfflineAdmissionNumber(
                effectiveBranchId,
                selectedClassId,
                schoolAcademicYear,
                editingStudent.id
              )
            : editingStudent.admission_number || null;

          const nextStudent: Student = {
            ...editingStudent,
            admission_number: offlineAdmissionNumber,
            first_name: formData.first_name.trim(),
            second_name: formData.second_name.trim() || null,
            last_name: formData.last_name.trim(),
            gender: formData.gender || null,
            date_of_birth: formData.date_of_birth || null,
            email: formData.email.trim() || null,
            phone: formData.phone.trim() || null,
            address: formData.address.trim() || null,
            blood_group: formData.blood_group || null,
            admission_date: formData.admission_date || null,
            issue_date:
              formData.issue_date ||
              formData.admission_date ||
              null,
            parent_id: effectiveParentId,
            status: formData.status,
            school_branch_id: effectiveBranchId,
            photo_url: photoFile
              ? editingStudent.photo_url || null
              : formData.photo_url || null,
          };

          const studentPayload: Record<string, any> = {
            first_name: nextStudent.first_name,
            second_name: nextStudent.second_name,
            last_name: nextStudent.last_name,
            gender: nextStudent.gender,
            date_of_birth: nextStudent.date_of_birth,
            email: nextStudent.email,
            phone: nextStudent.phone,
            address: nextStudent.address,
            blood_group: nextStudent.blood_group,
            admission_date: nextStudent.admission_date,
            issue_date: nextStudent.issue_date,
            parent_id: nextStudent.parent_id,
            status: nextStudent.status,
            admission_number: nextStudent.admission_number,
            school_branch_id: nextStudent.school_branch_id,
          };

          if (
            !photoFile &&
            formData.photo_url !== editingStudent.photo_url
          ) {
            studentPayload.photo_url = nextStudent.photo_url;
          }

          const nextMap = {
            ...studentClassMap,
            [editingStudent.id]: [selectedClassId],
          };

          const nextStudents = students.map((student) =>
            student.id === editingStudent.id
              ? nextStudent
              : student
          );

          await queueStudentMutation({
            school_id: profile.school_id,
            type: "update",
            studentId: editingStudent.id,
            studentPayload,
            classId: selectedClassId,
            academicYear,
            branchId: effectiveBranchId,
            relationId: null,
            photoBlob: photoFile || null,
            photoName: photoFile?.name || null,
            photoType: photoFile?.type || null,
            createdAt: Date.now(),
          });

          const nextCounts = recalculateCounts(
            nextMap,
            nextStudents
          );

          setStudents(nextStudents);
          setStudentClassMap(nextMap);
          setClassEnrollmentCounts(nextCounts);

          await persistLocalSnapshot(
            nextStudents,
            nextMap,
            nextCounts,
            parentSnapshot
          );

          toast.success(
            language === "so"
              ? "Ardayga waa la keydiyey offline. Marka internet-ku soo noqdo si automatic ah ayaa loo sync-gareyn doonaa."
              : language === "am"
              ? "ተማሪው ከመስመር ውጭ ተቀምጧል፤ ኢንተርኔት ሲመለስ በራስ-ሰር ይሰማራል።"
              : "Student saved offline. It will sync automatically when internet returns."
          );
        } else {
          const admissionNumber = generateOfflineAdmissionNumber(
            effectiveBranchId,
            selectedClassId,
            schoolAcademicYear
          );

          const newStudentId = crypto.randomUUID();

          const nextStudent: Student = {
            id: newStudentId,
            school_id: profile.school_id,
            user_id: null,
            parent_id: effectiveParentId,
            admission_number: admissionNumber,
            first_name: formData.first_name.trim(),
            second_name: formData.second_name.trim() || null,
            last_name: formData.last_name.trim(),
            gender: formData.gender || null,
            date_of_birth: formData.date_of_birth || null,
            email: formData.email.trim() || null,
            phone: formData.phone.trim() || null,
            address: formData.address.trim() || null,
            blood_group: formData.blood_group || null,
            photo_url: null,
            admission_date: formData.admission_date || todayISO(),
            issue_date:
              formData.issue_date ||
              formData.admission_date ||
              todayISO(),
            status: formData.status,
            created_at: new Date().toISOString(),
            school_branch_id: effectiveBranchId,
          };

          const studentPayload: Record<string, any> = {
            id: newStudentId,
            school_id: profile.school_id,
            school_branch_id: effectiveBranchId,
            first_name: nextStudent.first_name,
            second_name: nextStudent.second_name,
            last_name: nextStudent.last_name,
            gender: nextStudent.gender,
            date_of_birth: nextStudent.date_of_birth,
            email: nextStudent.email,
            phone: nextStudent.phone,
            address: nextStudent.address,
            blood_group: nextStudent.blood_group,
            admission_date: nextStudent.admission_date,
            issue_date: nextStudent.issue_date,
            parent_id: nextStudent.parent_id,
            photo_url: null,
            status: nextStudent.status,
            admission_number: admissionNumber,
          };

          const nextStudents = [...students, nextStudent];
          const nextMap = {
            ...studentClassMap,
            [newStudentId]: [selectedClassId],
          };
          const nextCounts = recalculateCounts(
            nextMap,
            nextStudents
          );

          await queueStudentMutation({
            school_id: profile.school_id,
            type: "create",
            studentId: newStudentId,
            studentPayload,
            classId: selectedClassId,
            academicYear,
            branchId: effectiveBranchId,
            relationId: null,
            photoBlob: photoFile || null,
            photoName: photoFile?.name || null,
            photoType: photoFile?.type || null,
            createdAt: Date.now(),
          });

          setStudents(nextStudents);
          setStudentClassMap(nextMap);
          setClassEnrollmentCounts(nextCounts);

          await persistLocalSnapshot(
            nextStudents,
            nextMap,
            nextCounts,
            parentSnapshot
          );

          toast.success(
            language === "so"
              ? "Ardayga waa la keydiyey offline. Marka internet-ku soo noqdo si automatic ah ayaa loo sync-gareyn doonaa."
              : language === "am"
              ? "ተማሪው ከመስመር ውጭ ተቀምጧል፤ ኢንተርኔት ሲመለስ በራስ-ሰር ይሰማራል።"
              : "Student saved offline. It will sync automatically when internet returns."
          );
        }

        closeModal();
        return;
      } catch (offlineError: any) {
        console.error("OFFLINE STUDENT SAVE ERROR:", offlineError);
        setError(
          offlineError?.message ||
            t.errorSaving
        );
        return;
      } finally {
        setSaving(false);
      }
    }

    try {
      if (addNewParent) {
        const createdParent = await createParentForStudent();
        effectiveParentId = createdParent.id;
        if (createdParent.option) {
          parentSnapshot = [...parents, createdParent.option].sort((a, b) =>
            a.full_name.localeCompare(b.full_name)
          );
        }
      }

      if (editingStudent) {
        if (
          manager &&
          editingStudent.school_branch_id !==
            profile.school_branch_id
        ) {
          setError(
            "Manager cannot edit a student from another branch."
          );
          return;
        }

        const originalBranchId = editingStudent.school_branch_id || null;
        const branchChanged = originalBranchId !== effectiveBranchId;
        const currentClassIds = studentClassMap[editingStudent.id] || [];
        const currentClassId = currentClassIds[0] || null;
        const classChanged = currentClassId !== selectedClassId;

        const shouldRegenerateAdmissionNumber =
          branchChanged || classChanged;

        const admissionNumber = shouldRegenerateAdmissionNumber
          ? await generateAdmissionNumber(
              effectiveBranchId,
              selectedClassId,
              schoolAcademicYear,
              editingStudent.id
            )
          : editingStudent.admission_number || null;

        if (!admissionNumber) {
          throw new Error("Student admission number could not be determined.");
        }

        const studentPayload = {
          first_name: formData.first_name.trim(),
          second_name: formData.second_name.trim() || null,
          last_name: formData.last_name.trim(),
          gender: formData.gender || null,
          date_of_birth: formData.date_of_birth || null,
          email: formData.email.trim() || null,
          phone: formData.phone.trim() || null,
          address: formData.address.trim() || null,
          blood_group: formData.blood_group || null,
          admission_date: formData.admission_date || null,
          issue_date:
            formData.issue_date || formData.admission_date || null,
          parent_id: effectiveParentId,
          status: formData.status,
          admission_number: admissionNumber,
          school_branch_id: effectiveBranchId,
        };

        let updateQuery = supabase
          .from("students")
          .update(studentPayload)
          .eq(
            "id",
            editingStudent.id
          )
          .eq(
            "school_id",
            profile.school_id
          );

        if (manager) {
          updateQuery = updateQuery.eq(
            "school_branch_id",
            profile.school_branch_id
          );
        }

        const {
          error: studentUpdateError,
        } = await updateQuery;

        if (studentUpdateError) {
          throw studentUpdateError;
        }

        let activeRelationQuery = supabase
          .from("student_classes")
          .select("id")
          .eq("student_id", editingStudent.id)
          .eq("status", "active")
          .limit(1);

        if (manager) {
          activeRelationQuery = activeRelationQuery.eq(
            "school_branch_id",
            profile.school_branch_id
          );
        }

        const { data: activeRelation, error: activeRelationError } =
          await activeRelationQuery.maybeSingle();

        if (activeRelationError) throw activeRelationError;

        const academicYear = schoolAcademicYear;

        if (activeRelation?.id) {
          const { error: classUpdateError } = await supabase
            .from("student_classes")
            .update({
              class_id: selectedClassId,
              academic_year: academicYear,
              school_branch_id: effectiveBranchId,
              status: "active",
            })
            .eq("id", activeRelation.id);

          if (classUpdateError) throw classUpdateError;
        } else {
          const { error: classInsertError } = await supabase
            .from("student_classes")
            .insert({
              student_id: editingStudent.id,
              class_id: selectedClassId,
              academic_year: academicYear,
              school_branch_id: effectiveBranchId,
              status: "active",
            });

          if (classInsertError) throw classInsertError;
        }

        if (photoFile) {
          const photoUrl = await uploadStudentPhoto(photoFile, editingStudent.id);
          const { error: photoUpdateError } = await supabase
            .from("students")
            .update({ photo_url: photoUrl })
            .eq("id", editingStudent.id)
            .eq("school_id", profile.school_id);
          if (photoUpdateError) throw photoUpdateError;
        } else if (formData.photo_url !== editingStudent.photo_url) {
          const { error: photoUpdateError } = await supabase
            .from("students")
            .update({ photo_url: formData.photo_url || null })
            .eq("id", editingStudent.id)
            .eq("school_id", profile.school_id);
          if (photoUpdateError) throw photoUpdateError;
        }

        toast.success(t.updated);
      } else {
        const admissionNumber =
          await generateAdmissionNumber(
            effectiveBranchId,
            selectedClassId,
            schoolAcademicYear
          );

        const newStudentId = crypto.randomUUID();

        let uploadedPhotoUrl: string | null = formData.photo_url || null;
        if (photoFile) {
          uploadedPhotoUrl = await uploadStudentPhoto(photoFile, newStudentId);
        }

        const studentPayload = {
          id: newStudentId,
          school_id: profile.school_id,
          school_branch_id: effectiveBranchId,
          first_name: formData.first_name.trim(),
          second_name: formData.second_name.trim() || null,
          last_name: formData.last_name.trim(),
          gender: formData.gender || null,
          date_of_birth: formData.date_of_birth || null,
          email: formData.email.trim() || null,
          phone: formData.phone.trim() || null,
          address: formData.address.trim() || null,
          blood_group: formData.blood_group || null,
          admission_date: formData.admission_date || todayISO(),
          issue_date:
            formData.issue_date ||
            formData.admission_date ||
            todayISO(),
          parent_id: effectiveParentId,
          photo_url: uploadedPhotoUrl,
          status: formData.status,
          admission_number: admissionNumber,
        };

        const {
          data: newStudent,
          error: studentError,
        } = await supabase
          .from("students")
          .insert(studentPayload)
          .select()
          .single();

        if (studentError) {
          throw studentError;
        }

        if (!newStudent) {
          throw new Error(
            "Student was not created."
          );
        }

        const {
          error: classError,
        } = await supabase
          .from("student_classes")
          .insert({
            student_id: newStudent.id,
            class_id: selectedClassId,
            academic_year: schoolAcademicYear,
            school_branch_id: effectiveBranchId,
            status: "active",
          });

        if (classError) {
          throw classError;
        }

        toast.success(t.created);
      }

      closeModal();
      await loadAll();
    } catch (err: any) {
      console.error(
        "STUDENT SAVE ERROR:",
        err
      );

      const message = err?.message || t.errorSaving;
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  /* =========================================================
     DELETE LOGIC (Modal Confirmation)
  ========================================================= */

  function promptDelete(student: Student) {
    setStudentToDelete(student);
    setDeleteModalOpen(true);
  }

  async function confirmDelete() {
    if (!studentToDelete || deleting) return;

    if (!profile?.school_id) {
      setError(t.missingSchool);
      return;
    }

    if (
      manager &&
      studentToDelete.school_branch_id !== profile.school_branch_id
    ) {
      setError("Manager cannot delete a student from another branch.");
      return;
    }

    setDeleting(true);
    setError("");

    try {
      if (!isBrowserOnline()) {
        const nextStudents = students.filter(
          (student) => student.id !== studentToDelete.id
        );
        const nextMap = { ...studentClassMap };
        delete nextMap[studentToDelete.id];
        const nextCounts = recalculateCounts(nextMap, nextStudents);

        await queueStudentMutation({
          school_id: profile.school_id,
          type: "archive",
          studentId: studentToDelete.id,
          studentPayload: { status: "inactive" },
          classId: null,
          academicYear: schoolAcademicYear,
          branchId: studentToDelete.school_branch_id || null,
          relationId: null,
          photoBlob: null,
          photoName: null,
          photoType: null,
          createdAt: Date.now(),
        });

        setStudents(nextStudents);
        setStudentClassMap(nextMap);
        setClassEnrollmentCounts(nextCounts);
        await persistLocalSnapshot(nextStudents, nextMap, nextCounts);

        toast.success(
          language === "so"
            ? "Ardayga offline ayaa loo archive-gareeyey; internet-ka marka uu soo noqdo ayaa la sync-gareyn doonaa."
            : "Student archived offline and queued for synchronization."
        );

        setDeleteModalOpen(false);
        setStudentToDelete(null);
        return;
      }

      let studentQuery = supabase
        .from("students")
        .update({ status: "inactive" })
        .eq("id", studentToDelete.id)
        .eq("school_id", profile.school_id);

      if (manager) {
        studentQuery = studentQuery.eq(
          "school_branch_id",
          profile.school_branch_id
        );
      }

      const { error: updateError } = await studentQuery;
      if (updateError) throw updateError;

      toast.success(
        language === "so"
          ? "Ardayga waa la archive-gareeyey."
          : "Student archived successfully."
      );

      setDeleteModalOpen(false);
      setStudentToDelete(null);
      await loadAll();
    } catch (err: any) {
      console.error("STUDENT ARCHIVE ERROR:", err);
      setError(err?.message || t.errorDeleting);
    } finally {
      setDeleting(false);
    }
  }

  /* =========================================================
     AVAILABLE CLASSES
  ========================================================= */

  const availableClasses = useMemo(() => {
    return classes.filter((cls) => {
      const matchesBranch =
        !formData.school_branch_id ||
        !cls.school_branch_id ||
        cls.school_branch_id ===
          formData.school_branch_id;

      const currentCount =
        classEnrollmentCounts[cls.id] || 0;

      const capacity =
        cls.capacity || 40;

      const currentStudentClass =
        editingStudent &&
        (
          studentClassMap[
            editingStudent.id
          ] || []
        ).includes(cls.id);

      return (
        matchesBranch &&
        (
          currentCount < capacity ||
          currentStudentClass
        )
      );
    });
  }, [
    classes,
    formData.school_branch_id,
    classEnrollmentCounts,
    editingStudent,
    studentClassMap,
  ]);

  /* =========================================================
     ACCESS DENIED
  ========================================================= */

  if (!canAccess) {
    return (
      <div
        className={`min-h-[500px] rounded-3xl border p-8 flex items-center justify-center ${cardBg} ${className}`}
      >
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
            <ShieldCheck
              className="text-red-500"
              size={30}
            />
          </div>

          <h2 className="text-xl font-bold">
            Access Denied
          </h2>

          <p
            className={`mt-2 text-sm ${muted}`}
          >
            {t.accessDenied}
          </p>

          <div
            className={`mt-6 rounded-2xl border p-4 text-left ${
              darkMode
                ? "border-white/10 bg-white/[0.03]"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="text-xs uppercase tracking-wider text-slate-500">
              Detected role
            </div>

            <div className="mt-1 font-semibold">
              {String(rawRole || "unknown")}
            </div>

            <div className="mt-4 text-xs uppercase tracking-wider text-slate-500">
              School
            </div>

            <div className="mt-1 font-mono text-xs">
              {profile?.school_id || "—"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN RENDER
  ========================================================= */

  return (
    <div className={`mt-0 p-3 sm:p-4 lg:p-5 rounded-3xl border shadow-sm relative overflow-hidden ${className} ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>

      <div className="p-0 space-y-4">
        {loading ? (
          <OwnerManagerPageSkeleton darkMode={darkMode} cardBg={cardBg} />
        ) : (
          <>
            {/* HEADER */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                      darkMode
                        ? "border-transparent bg-slate-800/50"
                        : "border-slate-200 bg-white shadow-sm"
                    }`}
                  >
                    <GraduationCap className="h-6 w-6 text-blue-500" />
                  </div>

                  <div>
                    <h1 className="text-2xl md:text-3xl font-black tracking-tight">
                      {t.title}
                    </h1>

                    <p
                      className={`text-sm mt-1 ${muted}`}
                    >
                      {t.subtitle}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 items-center gap-2 w-full lg:w-auto">
  <div
    className={`flex min-w-0 items-center justify-center sm:justify-start gap-1.5 h-11 px-2 sm:px-3 rounded-xl border text-[10px] sm:text-xs font-semibold ${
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
      className={`h-2 w-2 shrink-0 rounded-full ${
        isOnline ? "bg-emerald-500" : "bg-amber-500"
      }`}
    />
    <span className="truncate">
      {isOnline ? "Online" : "Offline"}
    </span>
    {pendingMutations > 0 && (
      <span className="hidden sm:inline rounded-full px-1.5 py-0.5 bg-blue-600 text-white">
        {syncing ? "Sync..." : `${pendingMutations} pending`}
      </span>
    )}
  </div>

  <button
    type="button"
    onClick={loadAll}
    disabled={loading}
    className={`h-11 min-w-0 w-full px-2 sm:px-4 rounded-xl border flex items-center justify-center gap-1.5 text-[11px] sm:text-sm font-semibold transition ${
      darkMode
        ? "border-white/10 hover:bg-white/5"
        : "border-slate-200 hover:bg-slate-50"
    }`}
  >
    <RefreshCw
      size={16}
      className={`shrink-0 ${loading ? "animate-spin" : ""}`}
    />

    <span className="truncate">
      {t.refresh}
    </span>
  </button>

  <button
    type="button"
    onClick={openAddModal}
    className="h-11 min-w-0 w-full px-2 sm:px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-1.5 text-[11px] sm:text-sm font-bold shadow-lg shadow-blue-600/20"
  >
    <Plus size={16} className="shrink-0" />
    <span className="truncate">{t.addStudent}</span>
  </button>
</div>
            </div>

            {/* SCOPE */}
            <div
              className={`rounded-2xl border p-4 ${cardBg}`}
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <ShieldCheck
                      size={19}
                      className="text-blue-500"
                    />
                  </div>

                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t.branchScope}
                    </div>

                    <div className="font-semibold mt-0.5">
                      {owner
                        ? t.allSchool
                        : t.currentBranch}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">
                    Role
                  </span>

                  <span className="rounded-full bg-blue-500/10 text-blue-500 px-3 py-1 text-xs font-bold">
                    {owner
                      ? t.owner
                      : t.manager}
                  </span>

                  {profile?.school_branch_id && (
                    <span className="rounded-full bg-emerald-500/10 text-emerald-500 px-3 py-1 text-xs font-semibold">
                      {
                        branchById[
                          profile.school_branch_id
                        ]?.branch_name
                      }
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 flex items-start gap-3">
                <AlertCircle
                  size={19}
                  className="text-red-500 mt-0.5 shrink-0"
                />

                <div className="flex-1">
                  <div className="font-semibold text-red-500">
                    Error
                  </div>

                  <div className="text-sm mt-1 text-red-400">
                    {error}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setError("")}
                  className="text-red-400 hover:text-red-300"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {/* STATISTICS */}
            <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 sm:gap-4">
              <StatCard
                icon={<Users size={20} />}
                label={t.total}
                value={statistics.total}
                darkMode={darkMode}
              />

              <StatCard
                icon={<UserCheck size={20} />}
                label={t.active}
                value={statistics.active}
                darkMode={darkMode}
                positive
              />

              <StatCard
                icon={<UserX size={20} />}
                label={t.inactive}
                value={statistics.inactive}
                darkMode={darkMode}
              />

              <StatCard
                icon={<GraduationCap size={20} />}
                label={t.graduated}
                value={statistics.graduated}
                darkMode={darkMode}
              />

              <div className="col-span-2 xl:col-span-1">
                <GenderDistributionCard
                  darkMode={darkMode}
                  male={genderCounts.male}
                  female={genderCounts.female}
                  total={students.length}
                  t={t}
                />
              </div>
            </div>

            {/* FILTER BAR */}
            <div
              className={`rounded-2xl border p-4 ${cardBg}`}
            >
              <div className="flex items-center gap-2 mb-4">
                <Filter
                  size={17}
                  className="text-blue-500"
                />

                <h3 className="font-bold">
                  Filters
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={searchTerm}
                    onChange={(e) =>
                      setSearchTerm(
                        e.target.value
                      )
                    }
                    placeholder={t.search}
                    className={`w-full h-11 rounded-xl border pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                  />
                </div>

                <select
                  value={branchFilter}
                  onChange={(e) =>
                    setBranchFilter(
                      e.target.value
                    )
                  }
                  className={`h-11 rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                >
                  {owner && (
                    <option value="all">{t.allBranches}</option>
                  )}

                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.branch_name}
                    </option>
                  ))}
                </select>

                <select
                  value={classFilter}
                  onChange={(e) =>
                    setClassFilter(
                      e.target.value
                    )
                  }
                  className={`h-11 rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                >
                  <option value="all">
                    {t.allClasses}
                  </option>

                  {classes.map((cls) => (
                    <option
                      key={cls.id}
                      value={cls.id}
                    >
                      {cls.class_name}
                      {cls.section
                        ? ` - ${cls.section}`
                        : ""}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value
                    )
                  }
                  className={`h-11 rounded-xl border px-3 outline-none focus:ring-2 focus:ring-blue-500/20 ${inputClass}`}
                >
                  <option value="all">
                    {t.allStatuses}
                  </option>

                  <option value="active">
                    {t.activeStatus}
                  </option>

                  <option value="inactive">
                    {t.inactiveStatus}
                  </option>

                  <option value="graduated">
                    {t.graduatedStatus}
                  </option>
                </select>
              </div>
            </div>

            {/* TABLE */}
            <div
              className={`rounded-2xl border overflow-hidden ${cardBg}`}
            >
              <div className="px-5 py-4 border-b border-inherit flex items-center justify-between">
                <div>
                  <h2 className="font-bold">
                    {t.title}
                  </h2>

                  <p
                    className={`text-xs mt-1 ${muted}`}
                  >
                    {filteredStudents.length}{" "}
                    {t.total.toLowerCase()}
                  </p>
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center px-5">
                  <div className="h-14 w-14 rounded-2xl bg-slate-500/10 flex items-center justify-center">
                    <Users
                      size={25}
                      className="text-slate-400"
                    />
                  </div>

                  <h3 className="font-bold mt-4">
                    {t.noStudents}
                  </h3>
                </div>
              ) : (
                <>
                  <div className="md:hidden p-3 space-y-3">
                    {filteredStudents.map((student) => {
                      const studentClass = getStudentClass(student);
                      const branch = student.school_branch_id
                        ? branchById[student.school_branch_id]
                        : null;

                      return (
                        <div
                          key={student.id}
                          className={`rounded-2xl border p-3 ${
                            darkMode
                              ? "border-white/10 bg-white/[0.02]"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {student.photo_url ? (
                              <img
                                src={student.photo_url}
                                alt=""
                                className="h-11 w-11 rounded-xl object-cover shrink-0"
                              />
                            ) : (
                              <div className="h-11 w-11 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-sm shrink-0">
                                {getInitials(student)}
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-sm truncate">
                                {fullStudentName(student)}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                                {student.admission_number || "—"}
                              </div>
                            </div>
                            <StatusBadge status={student.status} />
                          </div>

                          <div className={`grid grid-cols-2 gap-x-3 gap-y-2 mt-3 pt-3 border-t text-xs ${
                            darkMode ? "border-white/10" : "border-slate-100"
                          }`}>
                            <div className="min-w-0">
                              <div className="text-slate-500 mb-0.5">{t.className}</div>
                              <div className="font-medium truncate">
                                {studentClass?.class_name || t.noClass}
                              </div>
                            </div>
                            <div className="min-w-0">
                              <div className="text-slate-500 mb-0.5">{t.branch}</div>
                              <div className="font-medium truncate">{branch?.branch_name || "—"}</div>
                            </div>
                            <div className="min-w-0">
                              <div className="text-slate-500 mb-0.5">{t.phone}</div>
                              <div className="font-medium truncate">{student.phone || "—"}</div>
                            </div>
                            <div className="min-w-0">
                              <div className="text-slate-500 mb-0.5">{t.gender}</div>
                              <div className="font-medium truncate">{student.gender || "—"}</div>
                            </div>
                          </div>

                          <div className={`flex items-center justify-end gap-1 mt-2 pt-2 border-t ${
                            darkMode ? "border-white/10" : "border-slate-100"
                          }`}>
                            <ActionButton title={t.view} onClick={() => openDetails(student)}>
                              <Eye size={16} />
                            </ActionButton>
                            <ActionButton title={t.edit} onClick={() => openEditModal(student)}>
                              <Edit3 size={16} />
                            </ActionButton>
                            <ActionButton title={t.delete} danger onClick={() => promptDelete(student)}>
                              <Trash2 size={16} />
                            </ActionButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                      <thead
                        className={
                          darkMode
                            ? "bg-white/[0.03]"
                            : "bg-slate-50"
                        }
                      >
                        <tr>
                          <Th>{t.name}</Th>
                          <Th>{t.admissionNumber}</Th>
                          <Th>{t.branch}</Th>
                          <Th>{t.className}</Th>
                          <Th>{t.phone}</Th>
                          <Th>{t.status}</Th>
                          <Th>{t.actions}</Th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredStudents.map(
                          (student) => {
                            const studentClass =
                              getStudentClass(
                                student
                              );

                            const branch =
                              student.school_branch_id
                                ? branchById[
                                    student.school_branch_id
                                  ]
                                : null;

                            return (
                              <tr
                                key={student.id}
                                className={`border-t ${
                                  darkMode
                                    ? "border-white/5 hover:bg-white/[0.02]"
                                    : "border-slate-100 hover:bg-slate-50"
                                }`}
                              >
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-3">
                                    {student.photo_url ? (
                                      <img
                                        src={
                                          student.photo_url
                                        }
                                        alt=""
                                        className="h-10 w-10 rounded-xl object-cover"
                                      />
                                    ) : (
                                      <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold text-sm">
                                        {getInitials(
                                          student
                                        )}
                                      </div>
                                    )}

                                    <div>
                                      <div className="font-semibold">
                                        {fullStudentName(
                                          student
                                        )}
                                      </div>

                                      <div className="text-xs text-slate-500 mt-0.5">
                                        {student.gender ||
                                          "—"}
                                      </div>
                                    </div>
                                  </div>
                                </td>

                                <td className="px-5 py-4">
                                  <span className="font-mono text-xs font-semibold">
                                    {student.admission_number ||
                                      "—"}
                                  </span>
                                </td>

                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-2">
                                    <Building2
                                      size={15}
                                      className="text-slate-400"
                                    />

                                    <span className="text-sm">
                                      {branch?.branch_name ||
                                        "—"}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-5 py-4">
                                  {studentClass ? (
                                    <div>
                                      <div className="font-medium text-sm">
                                        {
                                          studentClass.class_name
                                        }
                                      </div>

                                      <div className="text-xs text-slate-500">
                                        {studentClass.grade ||
                                          ""}
                                        {studentClass.section
                                          ? ` • ${studentClass.section}`
                                          : ""}
                                      </div>
                                    </div>
                                  ) : (
                                    <span className="text-xs text-slate-500">
                                      {t.noClass}
                                    </span>
                                  )}
                                </td>

                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-2">
                                    <Phone
                                      size={14}
                                      className="text-slate-400"
                                    />

                                    <span className="text-sm">
                                      {student.phone ||
                                        "—"}
                                    </span>
                                  </div>
                                </td>

                                <td className="px-5 py-4">
                                  <StatusBadge
                                    status={
                                      student.status
                                    }
                                  />
                                </td>

                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-1">
                                    <ActionButton
                                      title={t.view}
                                      onClick={() =>
                                        openDetails(
                                          student
                                        )
                                      }
                                    >
                                      <Eye size={16} />
                                    </ActionButton>

                                    <ActionButton
                                      title={t.edit}
                                      onClick={() =>
                                        openEditModal(
                                          student
                                        )
                                      }
                                    >
                                      <Edit3 size={16} />
                                    </ActionButton>

                                    <ActionButton
                                      title={t.delete}
                                      danger
                                      onClick={() => promptDelete(student)}
                                    >
                                      <Trash2 size={16} />
                                    </ActionButton>
                                  </div>
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* =====================================================
          CONFIRMATION DELETE POPUP
      ===================================================== */}
      {deleteModalOpen && studentToDelete && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => {
              if (!deleting) {
                setDeleteModalOpen(false);
                setStudentToDelete(null);
              }
            }}
          />

          <div
            className={`relative w-full max-w-md lg:translate-x-24 rounded-3xl border p-6 shadow-2xl z-10 transition-all ${cardBg}`}
          >
            <div className="flex flex-col items-center text-center">
              <div className="h-14 w-14 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 mb-4">
                <AlertCircle size={32} />
              </div>

              <h3 className="text-xl font-bold">Ma hubtaa inaad tirtirto?</h3>

              <p className={`text-sm mt-2 ${muted}`}>
                Ma hubtaa inaad si dhab ah u tirtirto ardayga{" "}
                <span className="font-bold text-red-500">
                  {fullStudentName(studentToDelete)}
                </span>
                ? Tallaabadan dib looma soo celin karo.
              </p>

              <div className="flex items-center gap-3 w-full mt-6">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => {
                    setDeleteModalOpen(false);
                    setStudentToDelete(null);
                  }}
                  className={`flex-1 h-11 rounded-xl border font-semibold transition ${
                    darkMode
                      ? "border-white/10 hover:bg-white/5"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {t.cancel}
                </button>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDelete}
                  className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition"
                >
                  {deleting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Trash2 size={18} />
                  )}
                  {deleting ? "Waa la tirtirayaa..." : t.delete}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* =====================================================
          ADD / EDIT MODAL
      ===================================================== */}
      {modalOpen && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={closeModal}
          />

          <div
            className={`relative w-full max-w-4xl lg:translate-x-24 max-h-[85vh] flex flex-col rounded-3xl border overflow-hidden z-10 transition-all duration-300 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_40px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            <div className="sticky top-0 z-20 px-6 py-5 border-b border-inherit bg-inherit flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-black">
                  {editingStudent
                    ? t.editTitle
                    : t.addTitle}
                </h2>
                <p className={`text-xs mt-1 ${muted}`}>
                  {editingStudent
                    ? fullStudentName(editingStudent)
                    : t.subtitle}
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
                id="student-form"
                className="space-y-7"
              >
                <FormSection
                  icon={<UserRound size={18} />}
                  title="Student Photo"
                >
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <div className="h-32 w-32 rounded-2xl overflow-hidden border border-blue-500/20 bg-blue-500/5 flex items-center justify-center shrink-0">
                      {photoPreview ? (
                        <img src={photoPreview} alt="Student preview" className="h-full w-full object-cover" />
                      ) : (
                        <UserRound className="text-blue-500" size={38} />
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="inline-flex h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/25 transition-all duration-200">
                        <UserRound size={16} />
                        {t.choosePhoto}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            if (!file) return;
                            if (file.size > 5 * 1024 * 1024) {
                              setError("Student photo must be 5MB or smaller.");
                              return;
                            }
                            setPhotoFile(file);
                            setPhotoPreview(URL.createObjectURL(file));
                            setError("");
                          }}
                        />
                      </label>
                      <p className="text-xs text-slate-500">JPG, PNG or WebP • maximum 5MB</p>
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

                <FormSection
                  icon={<UserRound size={18} />}
                  title={t.studentInfo}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field
                      label={t.firstName}
                      required
                      darkMode={darkMode}
                    >
                      <input
                        value={formData.first_name}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            first_name: toTitleCaseWords(e.target.value),
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.secondName}
                      darkMode={darkMode}
                    >
                      <input
                        value={formData.second_name}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            second_name: toTitleCaseWords(e.target.value),
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.lastName}
                      required
                      darkMode={darkMode}
                    >
                      <input
                        value={formData.last_name}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            last_name: toTitleCaseWords(e.target.value),
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.gender}
                      darkMode={darkMode}
                    >
                      <select
                        value={formData.gender}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            gender: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      >
                        <option value="">—</option>
                        <option value="Male">{t.male}</option>
                        <option value="Female">{t.female}</option>
                      </select>
                    </Field>

                    <Field
                      label={t.dob}
                      darkMode={darkMode}
                    >
                      <input
                        type="date"
                        value={formData.date_of_birth}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            date_of_birth: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.bloodGroup}
                      darkMode={darkMode}
                    >
                      <select
                        value={formData.blood_group}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            blood_group: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      >
                        <option value="">—</option>
                        {[
                          "A+",
                          "A-",
                          "B+",
                          "B-",
                          "AB+",
                          "AB-",
                          "O+",
                          "O-",
                        ].map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </FormSection>

                <FormSection
                  icon={<Phone size={18} />}
                  title={t.contactInfo}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label={t.phone}
                      darkMode={darkMode}
                    >
                      <input
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            phone: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.email}
                      darkMode={darkMode}
                    >
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <div className="md:col-span-2 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                        <div className="flex-1">
                          <Field
                            label="Parent / Guardian"
                            darkMode={darkMode}
                          >
                            <select
                              value={formData.parent_id}
                              disabled={addNewParent}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  parent_id: e.target.value,
                                }))
                              }
                              className={`w-full h-11 rounded-xl border px-3 outline-none disabled:opacity-60 ${inputClass}`}
                            >
                              <option value="">No parent linked</option>
                              {parents.map((parent) => (
                                <option key={parent.id} value={parent.id}>
                                  {parent.full_name}{parent.phone ? ` — ${parent.phone}` : ""}
                                </option>
                              ))}
                            </select>
                          </Field>
                        </div>

                        <label
                          className={`min-h-11 w-full sm:w-auto px-4 py-2 rounded-xl border inline-flex items-center justify-center gap-2 cursor-pointer select-none transition-all duration-200 font-semibold shadow-sm hover:-translate-y-0.5 hover:shadow-md ${
                            addNewParent
                              ? "border-blue-500 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-600/20"
                              : darkMode
                              ? "border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/15 text-blue-300"
                              : "border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={addNewParent}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setAddNewParent(checked);
                              if (checked) {
                                setFormData((prev) => ({ ...prev, parent_id: "" }));
                              } else {
                                setParentForm(createEmptyParentForm());
                              }
                            }}
                            className="sr-only"
                          />
                          <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${addNewParent ? "bg-white/20" : darkMode ? "bg-blue-500/15" : "bg-white"}`}>
                            <UserPlus size={17} strokeWidth={2.5} />
                          </span>
                          <span className="text-sm font-semibold">
                            {language === "so"
                              ? "Ku dar waalid cusub"
                              : language === "am"
                              ? "አዲስ ወላጅ ጨምር"
                              : "Add new parent"}
                          </span>
                        </label>
                      </div>

                      {addNewParent && (
                        <div className={`rounded-2xl border p-4 space-y-4 transition-all duration-300 ${
                          darkMode
                            ? "border-blue-500/20 bg-blue-500/5"
                            : "border-blue-200 bg-blue-50/50"
                        }`}>
                          <div className="flex items-center gap-2">
                            <UserRound size={17} className="text-blue-500" />
                            <div>
                              <p className="text-sm font-bold">
                                {language === "so" ? "Macluumaadka Waalidka" : language === "am" ? "የወላጅ መረጃ" : "New Parent Information"}
                              </p>
                              <p className={`text-xs mt-0.5 ${muted}`}>
                                {language === "so" ? "Haddii waalidku uusan list-ka ku jirin, halkan ku dar." : language === "am" ? "ወላጁ በዝርዝሩ ውስጥ ከሌለ እዚህ ያክሉት።" : "Use this form when the parent is not in the list."}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Field label="Full Name" required darkMode={darkMode}>
                              <input
                                value={parentForm.full_name}
                                onChange={(e) => setParentForm((prev) => ({ ...prev, full_name: toTitleCaseWords(e.target.value) }))}
                                className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                                placeholder="Parent full name"
                              />
                            </Field>

                            <Field label={t.phone} darkMode={darkMode}>
                              <input
                                value={parentForm.phone}
                                onChange={(e) => setParentForm((prev) => ({ ...prev, phone: e.target.value }))}
                                className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                                placeholder="09..."
                              />
                            </Field>

                            <Field label={t.email} darkMode={darkMode}>
                              <input
                                type="email"
                                value={parentForm.email}
                                onChange={(e) => setParentForm((prev) => ({ ...prev, email: e.target.value }))}
                                className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                                placeholder="parent@example.com"
                              />
                            </Field>

                            <Field label="Occupation" darkMode={darkMode}>
                              <input
                                value={parentForm.occupation}
                                onChange={(e) => setParentForm((prev) => ({ ...prev, occupation: toTitleCaseWords(e.target.value) }))}
                                className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                              />
                            </Field>

                            <div className="md:col-span-2">
                              <Field label={t.address} darkMode={darkMode}>
                                <textarea
                                  value={parentForm.address}
                                  onChange={(e) => setParentForm((prev) => ({ ...prev, address: toTitleCaseWords(e.target.value) }))}
                                  rows={2}
                                  className={`w-full rounded-xl border px-3 py-3 outline-none resize-none ${inputClass}`}
                                />
                              </Field>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <Field
                        label={t.address}
                        darkMode={darkMode}
                      >
                        <textarea
                          value={formData.address}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              address: toTitleCaseWords(e.target.value),
                            }))
                          }
                          rows={3}
                          className={`w-full rounded-xl border px-3 py-3 outline-none resize-none ${inputClass}`}
                        />
                      </Field>
                    </div>
                  </div>
                </FormSection>

                <FormSection
                  icon={<BookOpen size={18} />}
                  title={t.academicInfo}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field
                      label={t.branch}
                      required
                      darkMode={darkMode}
                    >
                      <select
                        value={formData.school_branch_id}
                        disabled={manager && !!profile?.school_branch_id}
                        onChange={(e) => {
                          const nextBranchId = e.target.value;

                          setFormData((prev) => ({
                            ...prev,
                            school_branch_id: nextBranchId,
                          }));

                          if (nextBranchId !== formData.school_branch_id) {
                            setSelectedClassId("");
                          }
                        }}
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      >
                        <option value="">{t.selectBranch}</option>
                        {branches.map((branch) => (
                          <option key={branch.id} value={branch.id}>
                            {branch.branch_name}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field
                      label={t.class}
                      required
                      darkMode={darkMode}
                    >
                      <select
                        value={selectedClassId}
                        onChange={(e) =>
                          setSelectedClassId(e.target.value)
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      >
                        <option value="">{t.selectClass}</option>
                        {availableClasses.map((cls) => {
                          const count =
                            classEnrollmentCounts[cls.id] || 0;
                          const capacity = cls.capacity || 40;
                          return (
                            <option key={cls.id} value={cls.id}>
                              {cls.class_name}
                              {cls.section ? ` - ${cls.section}` : ""} (
                              {count}/{capacity})
                            </option>
                          );
                        })}
                      </select>
                    </Field>

                    <Field
                      label={t.admissionDate}
                      darkMode={darkMode}
                    >
                      <input
                        type="date"
                        value={formData.admission_date}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            admission_date: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <div className="md:col-span-2 rounded-2xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 flex items-start gap-3">
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                        <Info size={17} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">Calendar: {schoolCalendarType === "gregorian" ? t.gregorian : t.ethiopian} · Academic Year: {schoolAcademicYear || "—"}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {schoolCalendarType === "gregorian"
                            ? "Gregorian selected → ID ends with the current Gregorian year, e.g. /26."
                            : "Ethiopian selected → ID ends with the current Ethiopian year, e.g. /19."}
                        </p>
                        <div className={`mt-2 inline-flex max-w-full items-center rounded-lg border px-3 py-2 font-mono text-xs font-black ${
                          darkMode
                            ? "border-blue-400/20 bg-blue-400/5 text-blue-300"
                            : "border-blue-200 bg-white text-blue-700"
                        }`}>
                          {admissionNumberPreview}
                        </div>
                      </div>
                    </div>

                    <Field
                      label="Issue Date"
                      darkMode={darkMode}
                    >
                      <input
                        type="date"
                        value={formData.issue_date}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            issue_date: e.target.value,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      />
                    </Field>

                    <Field
                      label={t.status}
                      darkMode={darkMode}
                    >
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            status: e.target.value as StudentStatus,
                          }))
                        }
                        className={`w-full h-11 rounded-xl border px-3 outline-none ${inputClass}`}
                      >
                        <option value="active">{t.activeStatus}</option>
                        <option value="inactive">
                          {t.inactiveStatus}
                        </option>
                        <option value="graduated">
                          {t.graduatedStatus}
                        </option>
                      </select>
                    </Field>
                  </div>
                </FormSection>

                {error && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                    {error}
                  </div>
                )}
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
                form="student-form"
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

      {/* =====================================================
          DETAILS MODAL
      ===================================================== */}
      {detailsOpen && viewingStudent && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setDetailsOpen(false)}
          />

          <div
            className={`relative w-full max-w-3xl lg:translate-x-24 max-h-[85vh] flex flex-col rounded-3xl border overflow-hidden z-10 transition-all duration-300 ${
              darkMode
                ? "border-blue-500/30 bg-[#0b1728] shadow-[0_0_40px_rgba(59,130,246,0.3)] text-white"
                : "border-slate-200 bg-white shadow-2xl text-slate-900"
            }`}
          >
            <div className="sticky top-0 z-20 px-6 py-5 border-b border-inherit bg-inherit flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-black">{t.detailsTitle}</h2>
                <p className={`text-sm mt-1 ${muted}`}>
                  {fullStudentName(viewingStudent)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
                className="h-9 w-9 rounded-xl hover:bg-slate-500/10 flex items-center justify-center transition"
              >
                <X size={19} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {viewingStudent.photo_url ? (
                  <img
                    src={viewingStudent.photo_url}
                    alt=""
                    className="h-20 w-20 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center text-xl font-black">
                    {getInitials(viewingStudent)}
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="text-2xl font-black">
                    {fullStudentName(viewingStudent)}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="rounded-full bg-blue-500/10 text-blue-500 px-3 py-1 text-xs font-bold">
                      {viewingStudent.admission_number ||
                        "No admission number"}
                    </span>
                    <StatusBadge status={viewingStudent.status} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InfoCard
                  icon={<UserRound size={17} />}
                  title={t.studentInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.gender}
                    value={viewingStudent.gender || "—"}
                  />
                  <InfoRow
                    label={t.dob}
                    value={formatDate(viewingStudent.date_of_birth)}
                  />
                  <InfoRow
                    label={t.bloodGroup}
                    value={viewingStudent.blood_group || "—"}
                  />
                </InfoCard>

                <InfoCard
                  icon={<Phone size={17} />}
                  title={t.contactInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.phone}
                    value={viewingStudent.phone || "—"}
                  />
                  <InfoRow
                    label={t.email}
                    value={viewingStudent.email || "—"}
                  />
                  <InfoRow
                    label={t.address}
                    value={viewingStudent.address || "—"}
                  />
                </InfoCard>

                <InfoCard
                  icon={<BookOpen size={17} />}
                  title={t.academicInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.class}
                    value={
                      getStudentClass(viewingStudent)?.class_name ||
                      t.noClass
                    }
                  />
                  <InfoRow
                    label={t.admissionDate}
                    value={formatDate(viewingStudent.admission_date)}
                  />
                  <InfoRow
                    label="Issue Date"
                    value={formatDate(viewingStudent.issue_date)}
                  />
                </InfoCard>

                <InfoCard
                  icon={<Building2 size={17} />}
                  title={t.schoolInfo}
                  darkMode={darkMode}
                >
                  <InfoRow
                    label={t.branch}
                    value={
                      branchById[
                        viewingStudent.school_branch_id || ""
                      ]?.branch_name || "—"
                    }
                  />
                  <InfoRow
                    label={t.createdAt}
                    value={formatDate(viewingStudent.created_at)}
                  />
                </InfoCard>
              </div>
            </div>

            <div className="sticky bottom-0 z-20 px-6 py-4 border-t border-inherit bg-inherit flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDetailsOpen(false);
                  openEditModal(viewingStudent);
                }}
                className="h-11 px-5 rounded-xl bg-blue-600 text-white font-bold flex items-center gap-2 hover:bg-blue-700 transition"
              >
                <Edit3 size={17} />
                {t.edit}
              </button>

              <button
                type="button"
                onClick={() => setDetailsOpen(false)}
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

      {deleting && (
        <div className="fixed inset-0 z-[200] bg-black/20 flex items-end justify-center pointer-events-none">
          <div className="mb-8 rounded-2xl bg-slate-900 text-white px-5 py-3 shadow-2xl flex items-center gap-3">
            <Loader2
              size={17}
              className="animate-spin"
            />

            <span className="text-sm font-semibold">
              Processing...
            </span>
          </div>
        </div>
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

function OwnerManagerPageSkeleton({
  darkMode,
  cardBg,
}: {
  darkMode: boolean;
  cardBg: string;
}) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading student management">
      {/* HEADER SKELETON */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <SkeletonPulse className="h-12 w-12 rounded-2xl shrink-0" darkMode={darkMode} />
          <div className="space-y-2">
            <SkeletonPulse className="h-7 w-52 sm:w-64" darkMode={darkMode} />
            <SkeletonPulse className="h-4 w-64 sm:w-80" darkMode={darkMode} />
          </div>
        </div>

        <div className="grid grid-cols-3 items-center gap-2 w-full lg:w-auto">
          <SkeletonPulse className="h-11 w-full lg:w-24 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-full lg:w-28 rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-full lg:w-36 rounded-xl" darkMode={darkMode} />
        </div>
      </div>

      {/* SCOPE BAR SKELETON */}
      <div className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 ${cardBg}`}>
        <div className="flex items-center gap-3">
          <SkeletonPulse className="h-10 w-10 rounded-xl shrink-0" darkMode={darkMode} />
          <div className="space-y-1.5">
            <SkeletonPulse className="h-3 w-20" darkMode={darkMode} />
            <SkeletonPulse className="h-4 w-36" darkMode={darkMode} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SkeletonPulse className="h-6 w-24 rounded-full" darkMode={darkMode} />
          <SkeletonPulse className="h-6 w-28 rounded-full" darkMode={darkMode} />
        </div>
      </div>

      {/* 5-CARD STATISTICS SKELETON */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3 sm:gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={`omstat-${idx}`} className={`rounded-2xl border p-3 sm:p-5 ${cardBg}`}>
            <div className="flex items-start justify-between">
              <SkeletonPulse className="h-10 w-10 rounded-xl" darkMode={darkMode} />
              <SkeletonPulse className="h-4 w-5 rounded-md" darkMode={darkMode} />
            </div>
            <div className="mt-3 sm:mt-5 space-y-2">
              <SkeletonPulse className="h-7 w-14" darkMode={darkMode} />
              <SkeletonPulse className="h-3.5 w-24" darkMode={darkMode} />
            </div>
          </div>
        ))}

        <div className={`col-span-2 xl:col-span-1 rounded-2xl border p-4 flex items-center gap-3 ${cardBg}`}>
          <SkeletonPulse className="h-16 w-16 rounded-full shrink-0" darkMode={darkMode} />
          <div className="flex-1 space-y-2">
            <SkeletonPulse className="h-4 w-28" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-full" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-4/5" darkMode={darkMode} />
          </div>
        </div>
      </div>

      {/* FILTER BAR SKELETON */}
      <div className={`rounded-2xl border p-4 space-y-4 ${cardBg}`}>
        <div className="flex items-center gap-2">
          <SkeletonPulse className="h-4 w-4 rounded" darkMode={darkMode} />
          <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <SkeletonPulse className="h-11 w-full rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-full rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-full rounded-xl" darkMode={darkMode} />
          <SkeletonPulse className="h-11 w-full rounded-xl" darkMode={darkMode} />
        </div>
      </div>

      {/* TABLE & CARDS SKELETON */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        <div className="px-5 py-4 border-b border-inherit flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonPulse className="h-4 w-36" darkMode={darkMode} />
            <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
          </div>
        </div>

        <div className="md:hidden p-3 space-y-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={`omcard-${idx}`}
              className={`rounded-2xl border p-3 space-y-3 ${
                darkMode ? "border-white/10 bg-white/[0.02]" : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <SkeletonPulse className="h-11 w-11 rounded-xl shrink-0" darkMode={darkMode} />
                <div className="flex-1 space-y-1.5">
                  <SkeletonPulse className="h-4 w-32" darkMode={darkMode} />
                  <SkeletonPulse className="h-3 w-24" darkMode={darkMode} />
                </div>
                <SkeletonPulse className="h-6 w-16 rounded-full" darkMode={darkMode} />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-500/10">
                <SkeletonPulse className="h-9 rounded-lg" darkMode={darkMode} />
                <SkeletonPulse className="h-9 rounded-lg" darkMode={darkMode} />
                <SkeletonPulse className="h-9 rounded-lg" darkMode={darkMode} />
                <SkeletonPulse className="h-9 rounded-lg" darkMode={darkMode} />
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block p-4">
          <div className="pb-3.5 border-b border-slate-500/10 grid grid-cols-7 gap-4">
            {Array.from({ length: 7 }).map((_, idx) => (
              <SkeletonPulse key={`omth-${idx}`} className="h-3.5 w-full" darkMode={darkMode} />
            ))}
          </div>
          <div className="divide-y divide-slate-500/10">
            {Array.from({ length: 6 }).map((_, rowIdx) => (
              <div key={`omtr-${rowIdx}`} className="py-4 grid grid-cols-7 gap-4 items-center">
                <div className="flex items-center gap-3">
                  <SkeletonPulse className="h-10 w-10 rounded-xl shrink-0" darkMode={darkMode} />
                  <div className="space-y-1.5 flex-1">
                    <SkeletonPulse className="h-4 w-28" darkMode={darkMode} />
                    <SkeletonPulse className="h-3 w-16" darkMode={darkMode} />
                  </div>
                </div>
                <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
                <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
                <div className="space-y-1.5">
                  <SkeletonPulse className="h-4 w-20" darkMode={darkMode} />
                  <SkeletonPulse className="h-3 w-14" darkMode={darkMode} />
                </div>
                <SkeletonPulse className="h-4 w-24" darkMode={darkMode} />
                <SkeletonPulse className="h-6 w-16 rounded-full" darkMode={darkMode} />
                <div className="flex items-center gap-1.5">
                  <SkeletonPulse className="h-8 w-8 rounded-lg" darkMode={darkMode} />
                  <SkeletonPulse className="h-8 w-8 rounded-lg" darkMode={darkMode} />
                  <SkeletonPulse className="h-8 w-8 rounded-lg" darkMode={darkMode} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   GENDER DISTRIBUTION CARD
========================================================= */

type OwnerManagerTranslations = (typeof translations)[keyof typeof translations];

function GenderDistributionCard({
  darkMode,
  male,
  female,
  total,
  t,
}: {
  darkMode: boolean;
  male: number;
  female: number;
  total: number;
  t: OwnerManagerTranslations;
}) {
  const malePct = total ? (male / total) * 100 : 0;
  const femalePct = total ? (female / total) * 100 : 0;
  const maleEnd = malePct;
  const femaleEnd = malePct + femalePct;
  const background = total
    ? `conic-gradient(#3b82f6 0% ${maleEnd}%, #ec4899 ${maleEnd}% ${femaleEnd}%, #94a3b8 ${femaleEnd}% 100%)`
    : `conic-gradient(${darkMode ? "#334155" : "#cbd5e1"} 0% 100%)`;

  return (
    <div className={`h-full min-w-0 rounded-2xl p-4 border backdrop-blur-md shadow-xl transition ${darkMode ? "bg-[#111827]/90 border-blue-500/20 text-white" : "bg-white/90 border-slate-200 text-slate-900 shadow-lg"}`}>
      <div className="h-full flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm font-black">{t.genderDistribution}</h3>
          <p className={`text-[11px] mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{t.total}</p>
        </div>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-16 h-16 rounded-full relative shrink-0" style={{ background }} aria-label={`${t.maleStudents}: ${male}, ${t.femaleStudents}: ${female}`}>
            <div className={`absolute inset-[8px] rounded-full flex flex-col items-center justify-center ${darkMode ? "bg-[#111827]" : "bg-white"}`}>
              <span className="text-sm font-black">{total}</span>
              <span className="text-[8px] uppercase tracking-wider text-slate-400">{"Students"}</span>
            </div>
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <GenderLegend label={t.maleStudents} count={male} percent={malePct} dotClass="bg-blue-500" darkMode={darkMode} />
            <GenderLegend label={t.femaleStudents} count={female} percent={femalePct} dotClass="bg-pink-500" darkMode={darkMode} />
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
    <div className="flex items-center gap-1.5 min-w-0 text-[10px]">
      <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
      <span className={`truncate flex-1 ${darkMode ? "text-slate-300" : "text-slate-600"}`}>{label}</span>
      <span className="font-bold tabular-nums">{count}</span>
      <span className="text-slate-400 w-8 text-right tabular-nums">{percent.toFixed(0)}%</span>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon,
  label,
  value,
  darkMode,
  positive,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  darkMode: boolean;
  positive?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-3 sm:p-5 ${
        darkMode
          ? "bg-[#0b1728] border-white/10"
          : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between">
        <div
          className={`h-10 w-10 rounded-xl flex items-center justify-center ${
            positive
              ? "bg-emerald-500/10 text-emerald-500"
              : "bg-blue-500/10 text-blue-500"
          }`}
        >
          {icon}
        </div>

        <MoreHorizontal
          size={18}
          className="text-slate-400"
        />
      </div>

      <div className="mt-3 sm:mt-5">
        <div className="text-2xl font-black">
          {value.toLocaleString()}
        </div>

        <div className="text-xs text-slate-500 mt-1">
          {label}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   TABLE HEADER
========================================================= */

function Th({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="px-1.5 sm:px-2 md:px-3 py-2 sm:py-3 text-left text-[9px] sm:text-[10px] md:text-[11px] font-bold uppercase tracking-wide text-slate-500 break-words">
      {children}
    </th>
  );
}

/* =========================================================
   ACTION BUTTON
========================================================= */

function ActionButton({
  children,
  onClick,
  title,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`h-9 w-9 rounded-lg flex items-center justify-center transition ${
        danger
          ? "text-red-500 hover:bg-red-500/10"
          : "text-slate-400 hover:text-blue-500 hover:bg-blue-500/10"
      }`}
    >
      {children}
    </button>
  );
}

/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
}: {
  status?: string | null;
}) {
  const normalized =
    String(status || "")
      .toLowerCase();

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

/* =========================================================
   FORM SECTION
========================================================= */

function FormSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center gap-2 mb-4">
        <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
          {icon}
        </div>

        <h3 className="font-bold">
          {title}
        </h3>
      </div>

      {children}
    </section>
  );
}

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  children,
  required,
  darkMode,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
  darkMode: boolean;
}) {
  return (
    <label className="block">
      <span
        className={`block text-xs font-semibold mb-2 ${
          darkMode
            ? "text-slate-300"
            : "text-slate-600"
        }`}
      >
        {label}

        {required && (
          <span className="text-red-500 ml-1">
            *
          </span>
        )}
      </span>

      {children}
    </label>
  );
}

/* =========================================================
   INFO CARD
========================================================= */

function InfoCard({
  icon,
  title,
  children,
  darkMode,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  darkMode: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        darkMode
          ? "border-white/10 bg-white/[0.02]"
          : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="text-blue-500">
          {icon}
        </div>

        <h3 className="font-bold">
          {title}
        </h3>
      </div>

      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

/* =========================================================
   INFO ROW
========================================================= */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-xs text-slate-500">
        {label}
      </span>

      <span className="text-sm font-medium text-right break-all">
        {value}
      </span>
    </div>
  );
}