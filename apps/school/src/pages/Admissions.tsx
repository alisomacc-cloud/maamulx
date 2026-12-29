import React, {

  useEffect,
  useMemo,
useState,

} from "react";
import { createPortal } from "react-dom";



import {

  Search,

  IdCard,

  Ticket,

  Printer,

  Users,

  GraduationCap,

  MapPin,

  Building2,

  ChevronDown,

  Check,

  X,

  RefreshCw,

  FileText,

  ShieldCheck,

  UserRound,

  School,

  Eye,

  Settings,

  ExternalLink,

  WifiOff,

  Database

} from "lucide-react";



import { supabase } from "../lib/supabase";

import { useApp } from "../contexts/appContext";

import { getOfflineSchoolSettings } from "../offline/offlineData";



import { CustomLoader } from "../components/common/CustomLoader";

import { NetworkSensor } from "../components/common/NetworkSensor";

import { useToast } from "../components/common/Toast";



import StudentIdCard from "../components/admissions/StudentIdCard";

import ExamTicket from "../components/admissions/ExamTicket";

import AdmissionPrintArea from "../components/admissions/AdmissionPrintArea";



import {

  DocumentType,

  Language,

  School as SchoolType,

  Branch,

  Student,

  StudentClass,

  StudentWithClass,

  SchoolClass,

  Exam,

  AdmissionTranslation,

} from "../components/admissions/admissionTypes";



import "../components/admissions/admissionPrint.css";



/* =========================================================

   OFFLINE STORAGE KEYS & HELPERS

\========================================================= */

const STORAGE_KEYS = {

  SCHOOL: "maamulx_offline_school",

  STUDENTS: "maamulx_offline_students",

  CLASSES: "maamulx_offline_classes",

  BRANCHES: "maamulx_offline_branches",

  EXAMS: "maamulx_offline_exams",

  LAST_SYNC: "maamulx_offline_last_sync",
  ACCESS_PROFILE: "maamulx_offline_admission_access_profile",

};



type AdmissionAccessProfile = {
  school_id: string;
  school_branch_id: string | null;
  role_name: string;
  user_id: string;
  display_name?: string;
};

const normalizeRole = (role?: string | null) =>
  (role || "").toLowerCase().replace(/[\s_-]/g, "");

const isSchoolOwnerRole = (role?: string | null) =>
  ["owner", "schoolowner", "superadmin"].includes(normalizeRole(role));

const saveToOfflineCache = (key: string, data: any) => {

  try {

    localStorage.setItem(key, JSON.stringify(data));

  } catch (e) {

    console.error(`Error saving to offline storage [${key}]:`, e);

  }

};



const getFromOfflineCache = <T,>(key: string): T | null => {

  try {

    const data = localStorage.getItem(key);

    return data ? JSON.parse(data) : null;

  } catch (e) {

    console.error(`Error reading from offline storage [${key}]:`, e);

    return null;

  }

};



/* =========================================================

   TRANSLATIONS

\========================================================= */



const translations: Record<Language, AdmissionTranslation> = {

  so: {

    documentCenter: "Xarunta Dukumentiyada",

    title: "Xarunta Admission-ka",

    subtitle: "Samee Student ID Cards iyo Examination Tickets si rasmi ah.",

    students: "Arday",

    classes: "Fasal",

    selected: "La doortay",

    studentIdCards: "Student ID Cards",

    studentIdDescription: "Samee kaararka aqoonsiga rasmiga ah ee ardayda",

    examTickets: "Examination Tickets",

    examTicketDescription: "Samee tikidhada gelitaanka imtixaanka",

    search: "Ku raadi magaca ardayga ama Student ID...",

    allClasses: "Dhammaan Fasallada",

    allBranches: "Dhammaan Branch-yada",

    selectExam: "Dooro Imtixaan",

    selectAll: "Dhammaan Dooro",

    clear: "Nadiifi",

    printIdCards: "Daabac ID Cards",

    printExamTickets: "Daabac Exam Tickets",

    studentList: "Ardayda",

    studentsFound: "arday ayaa la helay",

    ready: "Diyaar u ah samaynta dukumentiga",

    student: "Arday",

    studentId: "Student ID",

    class: "Fasal",

    branch: "Branch",

    action: "Ficil",

    preview: "Eeg",

    noStudents: "Arday lama helin",

    noStudentsDescription: "Beddel raadinta ama filter-ka aad isticmaashay.",

    officialDocument: "Dukumenti Rasmi ah",

    studentIdCard: "STUDENT ID CARD",

    academicYear: "Sanad Dugsiyeed",

    dateOfBirth: "Taariikhda Dhalashada",

    section: "Qaybta",

    gender: "Jinsi",

    issueDate: "Taariikhda La Bixiyay",

    scanVerify: "SCAN SI LOO HUBIYO",

    officialIdentification: "Aqoonsiga Rasmiga ah ee Ardayga",

    generatedBy: "Kaarkan waxaa lagu sameeyay laguna maamulaa MaamulX School ERP.",

    principal: "Maamule / Principal",

    poweredBy: "Waxaa awood u siinaya MaamulX",

    schoolErp: "School ERP System",

    candidate: "Musharrax",

    examination: "Imtixaan",

    examinationEntry: "Examination Entry Ticket",

    ticketNumber: "Ticket Number",

    examDate: "Taariikhda Imtixaanka",

    subject: "Maaddo",

    room: "Qolka",

    duration: "Muddada",

    examinationTime: "Waqtiga Imtixaanka",

    verifyTicket: "Hubi Ticket-ka",

    instructions: "Tilmaamaha Imtixaanka",

    studentSignature: "Saxiixa Ardayga",

    principalOfficer: "Principal / Authorized Officer",

    close: "Xir",

    print: "Daabac",

    tryAgain: "Mar kale isku day",

    logoMissing: "Logo-ga dugsiga lama gelin",

    logoMissingDescription: "Fadlan Settings-ka ka geli logo-ga rasmiga ah ee dugsiga si uu ID Card-ka uga muuqdo.",

    openSettings: "Fur Settings",

    errorTitle: "Admission Center lama soo gelin karin",

    selectStudentFirst: "Fadlan dooro ugu yaraan hal arday.",

    selectExamFirst: "Fadlan marka hore dooro imtixaan.",

    mainBranch: "Main Branch",

    notAssigned: "Lama qoondeyn",

    roomNotAssigned: "Lama qoondeyn",

    allSubjects: "Dhammaan Maaddooyinka",

    loadingTitle: "Admission Center",

    loadingDescription: "Xogta ardayda ayaa la diyaarinayaa...",

  },

  en: {

    documentCenter: "Document Center",

    title: "Admission Center",

    subtitle: "Generate official Student ID Cards and Examination Tickets.",

    students: "Students",

    classes: "Classes",

    selected: "Selected",

    studentIdCards: "Student ID Cards",

    studentIdDescription: "Generate official school identification cards",

    examTickets: "Examination Tickets",

    examTicketDescription: "Generate student examination entry tickets",

    search: "Search student name or Student ID...",

    allClasses: "All Classes",

    allBranches: "All Branches",

    selectExam: "Select Examination",

    selectAll: "Select All",

    clear: "Clear",

    printIdCards: "Print ID Cards",

    printExamTickets: "Print Exam Tickets",

    studentList: "Students",

    studentsFound: "students found",

    ready: "Ready for document generation",

    student: "Student",

    studentId: "Student ID",

    class: "Class",

    branch: "Branch",

    action: "Action",

    preview: "Preview",

    noStudents: "No students found",

    noStudentsDescription: "Try changing your search or filters.",

    officialDocument: "Official Document",

    studentIdCard: "STUDENT ID CARD",

    academicYear: "Academic Year",

    dateOfBirth: "Date of Birth",

    section: "Section",

    gender: "Gender",

    issueDate: "Issue Date",

    scanVerify: "SCAN TO VERIFY",

    officialIdentification: "Official Student Identification",

    generatedBy: "This card is generated and managed through MaamulX School ERP.",

    principal: "Principal",

    poweredBy: "Powered by MaamulX",

    schoolErp: "School ERP System",

    candidate: "Candidate",

    examination: "Examination",

    examinationEntry: "Examination Entry Ticket",

    ticketNumber: "Ticket Number",

    examDate: "Exam Date",

    subject: "Subject",

    room: "Room",

    duration: "Duration",

    examinationTime: "Examination Time",

    verifyTicket: "Verify Ticket",

    instructions: "Examination Instructions",

    studentSignature: "Student Signature",

    principalOfficer: "Principal / Authorized Officer",

    close: "Close",

    print: "Print",

    tryAgain: "Try Again",

    logoMissing: "School logo is missing",

    logoMissingDescription: "Please add the official school logo from Settings so it appears on the ID Card.",

    openSettings: "Open Settings",

    errorTitle: "Unable to load Admission Center",

    selectStudentFirst: "Please select at least one student.",

    selectExamFirst: "Please select an examination first.",

    mainBranch: "Main Branch",

    notAssigned: "Not assigned",

    roomNotAssigned: "To be assigned",

    allSubjects: "All Subjects",

    loadingTitle: "Admission Center",

    loadingDescription: "Preparing student data...",

  },

  am: {

    documentCenter: "የሰነድ ማዕከል",

    title: "የAdmission ማዕከል",

    subtitle: "የተማሪ ID Card እና የፈተና መግቢያ ቲኬት ይፍጠሩ።",

    students: "ተማሪዎች",

    classes: "ክፍሎች",

    selected: "የተመረጡ",

    studentIdCards: "የተማሪ ID Cards",

    studentIdDescription: "የትምህርት ቤቱን ኦፊሴላዊ መታወቂያ ካርድ ይፍጠሩ",

    examTickets: "የፈተና ቲኬቶች",

    examTicketDescription: "የተማሪዎችን የፈተና መግቢያ ቲኬት ይፍጠሩ",

    search: "በተማሪ ስም ወይም Student ID ይፈልጉ...",

    allClasses: "ሁሉም ክፍሎች",

    allBranches: "ሁሉም Branches",

    selectExam: "ፈተና ይምረጡ",

    selectAll: "ሁሉንም ምረጥ",

    clear: "አጽዳ",

    printIdCards: "ID Cards አትም",

    printExamTickets: "Exam Tickets አትም",

    studentList: "ተማሪዎች",

    studentsFound: "ተማሪዎች ተገኝተዋል",

    ready: "ለሰነድ ማመንጨት ዝግጁ",

    student: "ተማሪ",

    studentId: "የተማሪ ID",

    class: "ክፍል",

    branch: "Branch",

    action: "ተግባር",

    preview: "ቅድመ እይታ",

    noStudents: "ተማሪ አልተገኘም",

    noStudentsDescription: "የፍለጋ ወይም filter መስፈርቱን ይቀይሩ።",

    officialDocument: "ኦፊሴላዊ ሰነድ",

    studentIdCard: "የተማሪ ID CARD",

    academicYear: "የትምህርት ዓመት",

    dateOfBirth: "የትውልድ ቀን",

    section: "ክፍል",

    gender: "ፆታ",

    issueDate: "የተሰጠበት ቀን",

    scanVerify: "ለማረጋገጥ ይስካን",

    officialIdentification: "ኦፊሴላዊ የተማሪ መታወቂያ",

    generatedBy: "ይህ ካርድ በMaamulX School ERP የተፈጠረና የሚተዳደር ነው።",

    principal: "ዋና አስተዳዳሪ",

    poweredBy: "Powered by MaamulX",

    schoolErp: "School ERP System",

    candidate: "ተፈታኝ",

    examination: "ፈተና",

    examinationEntry: "የፈተና መግቢያ ቲኬት",

    ticketNumber: "የቲኬት ቁጥር",

    examDate: "የፈተና ቀን",

    subject: "ትምህርት",

    room: "ክፍል",

    duration: "ቆይታ",

    examinationTime: "የፈተና ሰዓት",

    verifyTicket: "ቲኬት አረጋግጥ",

    instructions: "የፈተና መመሪያዎች",

    studentSignature: "የተማሪ ፊርማ",

    principalOfficer: "ዋና አስተዳዳሪ / የተፈቀደ ባለሥልጣን",

    close: "ዝጋ",

    print: "አትም",

    tryAgain: "እንደገና ይሞክሩ",

    logoMissing: "የትምህርት ቤቱ logo የለም",

    logoMissingDescription: "እባክዎ Settings ውስጥ የትምህርት ቤቱን ኦፊሴላዊ logo ያስገቡ።",

    openSettings: "Settings ክፈት",

    errorTitle: "Admission Center መጫን አልተቻለም",

    selectStudentFirst: "እባክዎ ቢያንስ አንድ ተማሪ ይምረጡ።",

    selectExamFirst: "እባክዎ መጀመሪያ ፈተና ይምረጡ።",

    mainBranch: "Main Branch",

    notAssigned: "አልተመደበም",

    roomNotAssigned: "አልተመደበም",

    allSubjects: "ሁሉም ትምህርቶች",

    loadingTitle: "Admission Center",

    loadingDescription: "የተማሪ መረጃ በመዘጋጀት ላይ...",

  },

};



/* =========================================================

   HELPERS

\========================================================= */



const formatDate = (date?: string | null, language: Language = "en") => {

  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString(language === "am" ? "am-ET" : "en-GB", {

    day: "2-digit",

    month: "short",

    year: "numeric",

  });

};



const fullStudentName = (student: Student) =>

  [student.first_name, student.second_name, student.last_name]

    .filter(Boolean)

    .join(" ");



/* =========================================================

   MAIN COMPONENT

\========================================================= */



const Admissions: React.FC = () => {

  const { darkMode, language } = useApp();

  const { toast } = useToast();



  const currentLanguage: Language =

    language === "am" || language === "en" || language === "so"

      ? language

      : "so";



  const t = translations[currentLanguage];



  const [documentType, setDocumentType] = useState<DocumentType>("id");

  const [school, setSchool] = useState<SchoolType | null>(null);

  const [students, setStudents] = useState<StudentWithClass[]>([]);

  const [classes, setClasses] = useState<SchoolClass[]>([]);

  const [branches, setBranches] = useState<Branch[]>([]);

  const [exams, setExams] = useState<Exam[]>([]);

  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  const [selectedExam, setSelectedExam] = useState("");

  const [search, setSearch] = useState("");

  const [classFilter, setClassFilter] = useState("");

  const [branchFilter, setBranchFilter] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [previewStudent, setPreviewStudent] = useState<StudentWithClass | null>(null);

  const [showPreview, setShowPreview] = useState(false);

  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [accessProfile, setAccessProfile] = useState<AdmissionAccessProfile | null>(null);
  const isSchoolOwner = isSchoolOwnerRole(accessProfile?.role_name);
  const isManager = normalizeRole(accessProfile?.role_name) === "manager";
  const idCardSchool = school
    ? {
        ...school,
        // Only a manager's own name is printed as the card signatory.
        // Owner/registrar/other roles leave this line blank.
        principal_name: isManager ? (accessProfile?.display_name || "") : "",
      }
    : null;



  /* =======================================================

     LOAD SCHOOL (ONLINE + OFFLINE CACHE)

  \======================================================= */



  const loadSchool = async (): Promise<SchoolType> => {

    if (!navigator.onLine) {

      const cachedAccess = getFromOfflineCache<AdmissionAccessProfile>(STORAGE_KEYS.ACCESS_PROFILE);
      if (!cachedAccess) throw new Error("Offline access profile lama helin. Fadlan internet-ka ku xidh si loo xaqiijiyo role-kaaga iyo branch-kaaga.");
      setAccessProfile(cachedAccess);
      const cachedSchool = getFromOfflineCache<SchoolType & { id_card_settings?: Record<string, any>; exam_ticket_settings?: Record<string, any>; calendar_system?: string }>(STORAGE_KEYS.SCHOOL);



      if (cachedSchool) {

        // The school profile and ID-card design are cached separately.

        // Merge them so StudentIdCard receives the same colors offline.

        try {

          const cachedSettings = await getOfflineSchoolSettings(cachedSchool.id);

          const idCardSettings = (cachedSettings as any)?.id_card_settings;

          const examTicketSettings = (cachedSettings as any)?.exam_ticket_settings;

          const cachedLogoUrl = (cachedSettings as any)?.logo_url;



          if (idCardSettings) {

            const schoolWithSettings = {

              ...cachedSchool,

              id_card_settings: idCardSettings,

              exam_ticket_settings: examTicketSettings || (cachedSchool as any)?.exam_ticket_settings || {},

              logo_url: (cachedSchool as any)?.logo_url || cachedLogoUrl || "",

            } as SchoolType;



            setSchool(schoolWithSettings);

            saveToOfflineCache(STORAGE_KEYS.SCHOOL, schoolWithSettings);

            return schoolWithSettings;

          }

        } catch (settingsError) {

          console.warn("Unable to load cached ID card settings:", settingsError);

        }



        setSchool(cachedSchool as SchoolType);

        return cachedSchool as SchoolType;

      }



      throw new Error("Wax internet ah ma jiro, laguma helin xogta dugsiga cache-ka.");

    }



    const {

      data: { user },

      error: userError,

    } = await supabase.auth.getUser();



    if (userError || !user) throw new Error("Unable to identify current user.");



    const { data: userProfile, error: profileError } = await supabase

      .from("users")

      .select("school_id, school_branch_id, role_id, roles(name)")

      .eq("id", user.id)

      .single();



    if (profileError || !userProfile?.school_id) {

      throw new Error("Your account is not connected to a school.");

    }

    const roleRelation = (userProfile as any).roles;
    const roleName = Array.isArray(roleRelation) ? roleRelation[0]?.name : roleRelation?.name;
    if (!roleName) throw new Error("Role-ka account-kaaga lama xaqiijin karo.");
    const userMetadata = (user.user_metadata || {}) as Record<string, any>;
    const metadataName = [
      userMetadata.first_name,
      userMetadata.second_name,
      userMetadata.last_name,
    ].filter(Boolean).join(" ").trim();
    const displayName =
      metadataName ||
      String(userMetadata.full_name || userMetadata.name || "").trim();

    const access: AdmissionAccessProfile = {
      school_id: userProfile.school_id,
      school_branch_id: (userProfile as any).school_branch_id || null,
      role_name: roleName,
      user_id: user.id,
      display_name: displayName,
    };
    if (!isSchoolOwnerRole(roleName) && !["manager", "registrar"].includes(normalizeRole(roleName))) {
      throw new Error("Admission Center waxaa geli kara School Owner, Manager, ama Registrar oo keliya.");
    }
    if (!isSchoolOwnerRole(roleName) && !access.school_branch_id) {
      throw new Error("Account-kaaga looma qoondeyn branch. Fadlan la xiriir School Owner-ka.");
    }
    setAccessProfile(access);
    saveToOfflineCache(STORAGE_KEYS.ACCESS_PROFILE, access);



    const [schoolResponse, settingsResponse] = await Promise.all([

      supabase

        .from("schools")

        .select(`

          id, school_name, school_code, principal_name,

          logo_url, website, address, city, country, academic_year

        `)

        .eq("id", userProfile.school_id)

        .single(),



      supabase

        .from("school_settings")

        .select("id_card_settings, exam_ticket_settings, logo_url, calendar_system")

        .eq("school_id", userProfile.school_id)

        .maybeSingle(),

    ]);



    if (schoolResponse.error) throw schoolResponse.error;



    // school_settings owns the ID-card design. Merge it into the

    // school object because StudentIdCard reads school.id_card_settings.

    const schoolData = {

      ...(schoolResponse.data as SchoolType),

      logo_url:

        (schoolResponse.data as any)?.logo_url ||

        (settingsResponse.data as any)?.logo_url ||

        "",

      id_card_settings: {

        ...(settingsResponse.data as any)?.id_card_settings,

      },

      exam_ticket_settings: {

        ...(settingsResponse.data as any)?.exam_ticket_settings,

      },

      calendar_system: (settingsResponse.data as any)?.calendar_system || "ethiopian",

    } as SchoolType;



    if (settingsResponse.error) {

      console.warn("Unable to load school ID-card settings:", settingsResponse.error);

    }



    setSchool(schoolData);

    saveToOfflineCache(STORAGE_KEYS.SCHOOL, schoolData);

    return schoolData;

  };



  /* =======================================================

     LOAD ALL ADMISSION DATA (ONLINE WITH CACHE FALLBACK)

  \======================================================= */



  const loadAdmissionData = async (schoolId: string) => {
    const access = getFromOfflineCache<AdmissionAccessProfile>(STORAGE_KEYS.ACCESS_PROFILE);
    if (!access || access.school_id !== schoolId) throw new Error("Xogta role-ka iyo branch-ka lama xaqiijin.");
    const ownerAccess = isSchoolOwnerRole(access.role_name);
    const assignedBranchId = access.school_branch_id;
    if (!ownerAccess && !assignedBranchId) throw new Error("Account-kaaga looma qoondeyn branch.");

    if (!navigator.onLine) {

      const cachedStudents = getFromOfflineCache<StudentWithClass[]>(STORAGE_KEYS.STUDENTS);

      const cachedClasses = getFromOfflineCache<SchoolClass[]>(STORAGE_KEYS.CLASSES);

      const cachedBranches = getFromOfflineCache<Branch[]>(STORAGE_KEYS.BRANCHES);

      const cachedExams = getFromOfflineCache<Exam[]>(STORAGE_KEYS.EXAMS);



      if (cachedStudents && cachedClasses) {
        const scopedStudents = ownerAccess ? cachedStudents : cachedStudents.filter((s) => s.school_branch_id === assignedBranchId);
        const scopedClasses = ownerAccess ? cachedClasses : cachedClasses.filter((c) => c.school_branch_id === assignedBranchId);
        const scopedBranches = ownerAccess ? (cachedBranches || []) : (cachedBranches || []).filter((b) => b.id === assignedBranchId);
        setStudents(scopedStudents);
        setClasses(scopedClasses);
        setBranches(scopedBranches);
        setExams(ownerAccess ? (cachedExams || []) : (cachedExams || []).filter((e: any) => !e.school_branch_id || e.school_branch_id === assignedBranchId));
        if (!ownerAccess && assignedBranchId) setBranchFilter(assignedBranchId);

        toast.info("Waxaad ku jirtaa Offline Mode. Xogta waxaa ka soo liiskay xasuusta aaladaada.");

        return;

      }

    }



const [

  studentsResponse,

  classesResponse,

  studentClassesResponse,

  branchesResponse,

  examsResponse,

] = await Promise.all([

  supabase.from("students").select(`

    id,

    school_id,

    school_branch_id,

    admission_number,

    first_name,

    second_name,

    last_name,

    gender,

    date_of_birth,

    issue_date,

    photo_url,

    admission_date,

    created_at,

    status

  `).eq("school_id", schoolId).eq("status", "active").order("first_name"),



  supabase.from("classes").select(`

    id, school_id, class_name, grade, section, room, capacity,

    class_teacher, school_branch_id, status

  `).eq("school_id", schoolId).order("grade"),



  // Soo qaad dhammaan xiriirada fasallada (ama ka saar eq("status", "active") haddii xogtu hore noqoto)

  supabase.from("student_classes").select(`

    id, student_id, class_id, academic_year, school_branch_id, status, assigned_at

  `),



  supabase.from("school_branches").select(`

    id, branch_name, branch_code, address, city

  `).eq("school_id", schoolId).eq("status", "active").order("branch_name"),



  supabase.from("exams").select(`*`).eq("school_id", schoolId).order("exam_date", { ascending: false }),

]);



    if (studentsResponse.error) throw studentsResponse.error;

    if (classesResponse.error) throw classesResponse.error;

    if (studentClassesResponse.error) throw studentClassesResponse.error;

    if (branchesResponse.error) throw branchesResponse.error;

    if (examsResponse.error) throw examsResponse.error;



    const studentsData = (studentsResponse.data || []) as Student[];

    const classesData = (classesResponse.data || []) as SchoolClass[];

    const studentClassesData = (studentClassesResponse.data || []) as StudentClass[];

    const branchesData = (branchesResponse.data || []) as Branch[];

    const examsData = (examsResponse.data || []) as Exam[];

    const scopedStudentsData = ownerAccess ? studentsData : studentsData.filter((s) => s.school_branch_id === assignedBranchId);
    const scopedClassesData = ownerAccess ? classesData : classesData.filter((c) => c.school_branch_id === assignedBranchId);
    const scopedBranchesData = ownerAccess ? branchesData : branchesData.filter((b) => b.id === assignedBranchId);
    const scopedStudentIds = new Set(scopedStudentsData.map((s) => s.id));
    const scopedStudentClassesData = studentClassesData.filter((r) => scopedStudentIds.has(r.student_id) && (ownerAccess || r.school_branch_id === assignedBranchId));
    const scopedExamsData = ownerAccess ? examsData : examsData.filter((e: any) => !e.school_branch_id || e.school_branch_id === assignedBranchId);



    const classMap = new Map<string, SchoolClass>(scopedClassesData.map((item) => [item.id, item]));

    const branchMap = new Map<string, Branch>(scopedBranchesData.map((item) => [item.id, item]));

    const studentClassMap = new Map<string, StudentClass>();



    scopedStudentClassesData.forEach((relation) => {

      const existing = studentClassMap.get(relation.student_id);

      if (

        !existing ||

        new Date(relation.assigned_at || 0).getTime() > new Date(existing.assigned_at || 0).getTime()

      ) {

        studentClassMap.set(relation.student_id, relation);

      }

    });



    const enrichedStudents: StudentWithClass[] = scopedStudentsData.map((student) => {

      const relation = studentClassMap.get(student.id);

      return {

        ...student,

        classInfo: relation ? classMap.get(relation.class_id) || null : null,

        branchInfo: student.school_branch_id ? branchMap.get(student.school_branch_id) || null : null,

      };

    });



    setStudents(enrichedStudents);

    setClasses(scopedClassesData);
    setBranches(scopedBranchesData);
    setExams(scopedExamsData);
    setSelectedStudents((current) => current.filter((id) => scopedStudentIds.has(id)));
    if (!ownerAccess && assignedBranchId) setBranchFilter(assignedBranchId);



    saveToOfflineCache(STORAGE_KEYS.STUDENTS, enrichedStudents);

    saveToOfflineCache(STORAGE_KEYS.CLASSES, scopedClassesData);

    saveToOfflineCache(STORAGE_KEYS.BRANCHES, scopedBranchesData);

    saveToOfflineCache(STORAGE_KEYS.EXAMS, scopedExamsData);

    saveToOfflineCache(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());

  };



  /* =======================================================

     INITIALIZE

  \======================================================= */



  const initialize = async () => {

    try {

      setLoading(true);

      setError("");



      const currentSchool = await loadSchool();

      await loadAdmissionData(currentSchool.id);

    } catch (err: any) {

      console.error("Admission Center initialization error:", err);



      const cachedStudents = getFromOfflineCache<StudentWithClass[]>(STORAGE_KEYS.STUDENTS);
      const cachedSchool = getFromOfflineCache<SchoolType>(STORAGE_KEYS.SCHOOL);
      const cachedAccess = getFromOfflineCache<AdmissionAccessProfile>(STORAGE_KEYS.ACCESS_PROFILE);

      if (cachedStudents && cachedSchool && cachedAccess) {
        const cachedOwner = isSchoolOwnerRole(cachedAccess.role_name);
        const branchId = cachedAccess.school_branch_id;
        const cachedClasses = getFromOfflineCache<SchoolClass[]>(STORAGE_KEYS.CLASSES) || [];
        const cachedBranches = getFromOfflineCache<Branch[]>(STORAGE_KEYS.BRANCHES) || [];
        const cachedExams = getFromOfflineCache<Exam[]>(STORAGE_KEYS.EXAMS) || [];
        setSchool(cachedSchool);
        setAccessProfile(cachedAccess);
        setStudents(cachedOwner ? cachedStudents : cachedStudents.filter((student) => student.school_branch_id === branchId));
        setClasses(cachedOwner ? cachedClasses : cachedClasses.filter((item) => item.school_branch_id === branchId));
        setBranches(cachedOwner ? cachedBranches : cachedBranches.filter((branch) => branch.id === branchId));
        setExams(cachedOwner ? cachedExams : cachedExams.filter((exam: any) => !exam.school_branch_id || exam.school_branch_id === branchId));
        if (!cachedOwner && branchId) setBranchFilter(branchId);

        toast.info("Net-ka waa go'an yahay. Waxaa la soo raray xogtiagii offline-ka.");

      } else {

        setError(err?.message || "Dhib ayaa ka dhacay soo rarida Admission Center.");

        toast.error("Error ayaa dhacay inta xogta la soo rarayay");

      }

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    initialize();



    const handleOnline = () => {

      setIsOffline(false);

      toast.success("Internet-ku waa soo laabtay! Dub la midabaysasho (Syncing)...");

      initialize();

    };



    const handleOffline = () => {

      setIsOffline(true);

      toast.warning("Internet-ku waa go'ay! Waxaad ku jirtaa xaalad Offline ah.");

    };



    window.addEventListener("online", handleOnline);

    window.addEventListener("offline", handleOffline);



    return () => {

      window.removeEventListener("online", handleOnline);

      window.removeEventListener("offline", handleOffline);

    };

  }, []);



  /* =======================================================

     FILTER STUDENTS

  \======================================================= */



  const filteredStudents = useMemo(() => {

    const normalizedSearch = search.trim().toLowerCase();



    return students.filter((student) => {
      if (accessProfile && !isSchoolOwnerRole(accessProfile.role_name) && student.school_branch_id !== accessProfile.school_branch_id) return false;

      const name = fullStudentName(student).toLowerCase();

      const admissionNumber = student.admission_number?.toLowerCase() || "";



      const matchesSearch =

        !normalizedSearch ||

        name.includes(normalizedSearch) ||

        admissionNumber.includes(normalizedSearch);



      const matchesClass = !classFilter || student.classInfo?.id === classFilter;

      const matchesBranch = !branchFilter || student.school_branch_id === branchFilter;



      return matchesSearch && matchesClass && matchesBranch;

    });

  }, [students, search, classFilter, branchFilter, accessProfile]);



  /* =======================================================

     SELECTION & PREVIEW

  \======================================================= */



  const toggleStudent = (studentId: string) => {

    setSelectedStudents((current) =>

      current.includes(studentId)

        ? current.filter((id) => id !== studentId)

        : [...current, studentId]

    );

  };



  const toggleAll = () => {

    const visibleIds = filteredStudents.map((student) => student.id);

    if (!visibleIds.length) return;



    const allSelected = visibleIds.every((id) => selectedStudents.includes(id));



    if (allSelected) {

      setSelectedStudents((current) => current.filter((id) => !visibleIds.includes(id)));

    } else {

      setSelectedStudents((current) => [...new Set([...current, ...visibleIds])]);

    }

  };



  const currentExam = useMemo(

    () => exams.find((exam) => exam.id === selectedExam) || null,

    [exams, selectedExam]

  );



  const selectedStudentObjects = useMemo(

    () => students.filter((student) => selectedStudents.includes(student.id)),

    [students, selectedStudents]

  );



  const printDocuments = () => {

    if (!selectedStudents.length) {

      toast.error(t.selectStudentFirst);

      return;

    }



    if (documentType === "exam" && !currentExam) {

      toast.error(t.selectExamFirst);

      return;

    }



    window.print();

  };



  const openPreview = (student: StudentWithClass) => {

    if (documentType === "exam" && !currentExam) {

      toast.error(t.selectExamFirst);

      return;

    }



    setPreviewStudent(student);

    setShowPreview(true);

  };

  /* =======================================================

     LOADING & ERROR RENDER

  \======================================================= */

if (loading) {

    return (

      <div className={`min-h-screen ${darkMode ? "bg-[#0B1120] text-white" : "bg-[#F1F5F9] text-slate-900"}`}>

        <NetworkSensor />

        <div className={`p-6 rounded-3xl border shadow-sm relative overflow-hidden ${

          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
     
        }`}>

          <div className="mx-auto w-full max-w-none space-y-6 animate-pulse">

            {/* Header Skeleton */}

            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

              <div className="flex items-center gap-3">

                <div className={`h-16 w-16 rounded-2xl ${darkMode ? "bg-white/10" : "bg-slate-200"}`} />

                <div className="space-y-2">

                  <div className={`h-7 w-48 rounded-lg ${darkMode ? "bg-white/10" : "bg-slate-200"}`} />

                  <div className={`h-4 w-72 rounded-md ${darkMode ? "bg-white/5" : "bg-slate-100"}`} />

                </div>

              </div>

              <div className="grid grid-cols-3 gap-3">

                {Array.from({ length: 3 }).map((_, i) => (

                  <div key={i} className={`h-14 w-24 rounded-2xl ${darkMode ? "bg-white/10" : "bg-slate-200"}`} />

                ))}

              </div>

            </div>



            {/* Document Type Buttons Skeleton */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {Array.from({ length: 2 }).map((_, i) => (

                <div key={i} className={`h-24 rounded-2xl border ${darkMode ? "border-slate-800 bg-[#111827]" : "border-slate-200 bg-white"}`} />

              ))}

            </div>



            {/* Filters Bar Skeleton */}

            <div className={`h-24 rounded-3xl border p-5 ${darkMode ? "border-slate-800 bg-[#111827]" : "border-slate-200 bg-white"}`} />



            {/* Table Skeleton */}

            <div className={`rounded-3xl border p-6 ${darkMode ? "border-slate-800 bg-[#111827]" : "border-slate-200 bg-white"}`}>

              <div className="space-y-4">

                <div className={`h-6 w-40 rounded ${darkMode ? "bg-white/10" : "bg-slate-200"}`} />

                <div className="space-y-3 pt-2">

                  {Array.from({ length: 5 }).map((_, i) => (

                    <div key={i} className={`h-16 w-full rounded-xl ${darkMode ? "bg-white/5" : "bg-slate-100"}`} />

                  ))}

                </div>

              </div>

            </div>



          </div>

        </div>

      </div>

    );

  }
  if (error) {

    return (

      <div className={`min-h-screen flex items-center justify-center p-6 ${darkMode ? "bg-[#0B1120] text-white" : "bg-[#F1F5F9] text-slate-900"}`}>

        <div className={`w-full max-w-md rounded-3xl p-8 text-center border shadow-2xl ${darkMode ? "bg-[#111827] border-red-500/20" : "bg-white border-red-200"}`}>

          <div className="mx-auto w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center">

            <X className="w-8 h-8 text-red-500" />

          </div>



          <h2 className="mt-5 text-xl font-black">{t.errorTitle}</h2>

          <p className={`mt-2 text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>{error}</p>



          <button

            onClick={initialize}

            className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"

          >

            <RefreshCw className="w-4 h-4" />

            {t.tryAgain}

          </button>

        </div>

      </div>

    );

  }



  const pageClass = darkMode ? "bg-[#0B1120] text-slate-100" : "bg-[#F1F5F9] text-slate-900";

  const cardClass = darkMode

    ? "bg-[#111827]/95 border-blue-500/20 shadow-[0_0_30px_-10px_rgba(59,130,246,0.25)]"

    : "bg-white border-slate-200 shadow-[0_12px_35px_-18px_rgba(15,23,42,0.35)]";



  const inputClass = darkMode

    ? "bg-[#0F172A] border-slate-700 text-white placeholder:text-slate-500"

    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400";



  return (

    <>

      <NetworkSensor />



      <div id="admission-page" className={`min-h-screen transition-colors duration-300 ${pageClass}`}>

        <div className="fixed inset-0 pointer-events-none overflow-hidden">

          <div className={`absolute -top-40 -right-40 w-[420px] h-[420px] rounded-full blur-[100px] ${darkMode ? "bg-blue-600/10" : "bg-blue-200/30"}`} />

          <div className={`absolute top-[55%] -left-40 w-[420px] h-[420px] rounded-full blur-[110px] ${darkMode ? "bg-cyan-500/10" : "bg-cyan-100/40"}`} />

        </div>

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
 <div className={`p-6 rounded-3xl border shadow-sm relative overflow-hidden ${
          darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
        }`}>

          <div className={`relative overflow-hidden rounded-[28px] border ${cardClass}`}>

            <div className="absolute inset-0 bg-blue-600 " />

            <div className="relative p-6 md:p-8 text-white">

              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-7">

                <div className="flex items-start gap-4">

                  <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/20 flex items-center justify-center">

                    <IdCard className="w-8 h-8" />

                  </div>
 
                  <div>

                    <div className="flex flex-wrap items-center gap-2">

                      <span className="text-blue-100 text-sm font-bold">MaamulX School ERP</span>

                      <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] uppercase tracking-widest">

                        {t.documentCenter}

                      </span>

                    </div>

                    <h1 className="text-2xl md:text-3xl font-black mt-1">{t.title}</h1>

                    <p className="text-blue-100 text-sm md:text-base mt-1">{t.subtitle}</p>

                  </div>

                </div>



                <div className="grid grid-cols-3 gap-3">

                  <StatBox label={t.students} value={students.length} />

                  <StatBox label={t.classes} value={classes.length} />

                  <StatBox label={t.selected} value={selectedStudents.length} />

                </div>

              </div>

            </div>

          </div>



          {!school?.logo_url && (

            <div className={`mt-5 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center gap-4 ${darkMode ? "bg-amber-500/10 border-amber-500/20" : "bg-amber-50 border-amber-200"}`}>

              <div className="w-11 h-11 shrink-0 rounded-xl bg-amber-500/10 flex items-center justify-center">

                <School className="w-5 h-5 text-amber-600" />

              </div>

              <div className="flex-1">

                <p className="font-black">{t.logoMissing}</p>

                <p className={`text-sm mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>

                  {t.logoMissingDescription}

                </p>

              </div>

              <a

                href="/settings"

                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm"

              >

                <Settings className="w-4 h-4" />

                {t.openSettings}

                <ExternalLink className="w-3.5 h-3.5" />

              </a>

            </div>

          )}



          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">

            <button

              onClick={() => setDocumentType("id")}

              className={`relative overflow-hidden rounded-2xl border p-5 text-left transition-all ${

                documentType === "id"

                  ? darkMode ? "bg-blue-500/10 border-blue-500" : "bg-white border-blue-500 shadow-lg shadow-blue-500/10"

                  : darkMode ? "bg-[#111827]/80 border-slate-800" : "bg-white border-slate-200"

              }`}

            >

              <div className="flex items-center gap-4">

                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${documentType === "id" ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600"}`}>

                  <IdCard className="w-6 h-6" />

                </div>

                <div className="min-w-0">

                  <p className="font-black">{t.studentIdCards}</p>

                  <p className="text-sm mt-0.5 text-slate-500">{t.studentIdDescription}</p>

                </div>

                {documentType === "id" && (

                  <div className="ml-auto w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center">

                    <Check className="w-4 h-4" />

                  </div>

                )}

              </div>

            </button>



            <button

              onClick={() => setDocumentType("exam")}

              className={`relative overflow-hidden rounded-2xl border p-5 text-left transition-all ${

                documentType === "exam"

                  ? darkMode ? "bg-blue-500/10 border-blue-500" : "bg-white border-blue-500 shadow-lg shadow-blue-500/10"

                  : darkMode ? "bg-[#111827]/80 border-slate-800" : "bg-white border-slate-200"

              }`}

            >

              <div className="flex items-center gap-4">

                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${documentType === "exam" ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-600"}`}>

                  <Ticket className="w-6 h-6" />

                </div>

                <div className="min-w-0">

                  <p className="font-black">{t.examTickets}</p>

                  <p className="text-sm mt-0.5 text-slate-500">{t.examTicketDescription}</p>

                </div>

                {documentType === "exam" && (

                  <div className="ml-auto w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center">

                    <Check className="w-4 h-4" />

                  </div>

                )}

              </div>

            </button>

          </div>



          <div className={`mt-5 rounded-3xl border overflow-hidden ${cardClass}`}>

            <div className="p-5">

              <div className="flex flex-col xl:flex-row gap-4">

                <div className="relative flex-1">

                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                  <input

                    value={search}

                    onChange={(e) => setSearch(e.target.value)}

                    placeholder={t.search}

                    className={`w-full h-12 pl-12 pr-4 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${inputClass}`}

                  />

                </div>



                <div className="relative min-w-[210px]">

                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />

                  <select

                    value={classFilter}

                    onChange={(e) => setClassFilter(e.target.value)}

                    className={`appearance-none w-full h-12 pl-12 pr-10 rounded-xl border ${inputClass}`}

                  >

                    <option value="">{t.allClasses}</option>

                    {classes.map((item) => (

                      <option key={item.id} value={item.id}>

                        {item.class_name}

                      </option>

                    ))}

                  </select>

                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

                </div>



                {isSchoolOwner ? (
                  <div className="relative min-w-[210px]">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className={`appearance-none w-full h-12 pl-12 pr-10 rounded-xl border ${inputClass}`}
                    >
                      <option value="">{t.allBranches}</option>
                      {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.branch_name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                ) : (
                  <div className={`relative min-w-[210px] h-12 px-4 flex items-center gap-3 rounded-xl border ${inputClass}`}>
                    <Building2 className="w-5 h-5 text-slate-400 shrink-0" />
                    <span className="truncate font-semibold">
                      {branches.find((branch) => branch.id === accessProfile?.school_branch_id)?.branch_name || "Assigned Branch"}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-blue-500 ml-auto shrink-0" />
                  </div>
                )}



                {documentType === "exam" && (

                  <div className="relative min-w-[270px]">

                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />

                    <select

                      value={selectedExam}

                      onChange={(e) => setSelectedExam(e.target.value)}

                      className={`appearance-none w-full h-12 pl-12 pr-10 rounded-xl border ${inputClass}`}

                    >

                      <option value="">{t.selectExam}</option>

                      {exams.map((exam) => (

                        <option key={exam.id} value={exam.id}>

                          {exam.exam_name || exam.exam_type || t.examination}

                          {exam.exam_date ? ` — ${formatDate(exam.exam_date, currentLanguage)}` : ""}

                        </option>

                      ))}

                    </select>

                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

                  </div>

                )}

              </div>



              <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div className="flex items-center gap-3">

                  <button

                    onClick={toggleAll}

                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-sm ${

                      darkMode ? "border-slate-700 hover:bg-slate-800" : "border-slate-200 hover:bg-slate-50"

                    }`}

                  >

                    <Users className="w-4 h-4" />

                    {t.selectAll}

                  </button>



                  {selectedStudents.length > 0 && (

                    <button

                      onClick={() => setSelectedStudents([])}

                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-slate-400 hover:text-red-500 transition-colors"

                    >

                      <X className="w-4 h-4" />

                      {t.clear}

                    </button>

                  )}

                </div>



                <button

                  onClick={printDocuments}

                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black shadow-lg"

                >

                  <Printer className="w-4 h-4" />

                  {documentType === "id" ? t.printIdCards : t.printExamTickets}

                </button>

              </div>

            </div>

          </div>



          <div className={`mt-5 mb-10 rounded-3xl border overflow-hidden ${cardClass}`}>

            <div className={`px-5 py-4 border-b flex items-center justify-between ${darkMode ? "border-slate-800" : "border-slate-100"}`}>

              <div>

                <h2 className="font-black">{t.studentList}</h2>

                <p className={`text-sm mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>

                  {filteredStudents.length} {t.studentsFound}

                </p>

              </div>



              <div className={`hidden sm:flex items-center gap-2 text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>

                <ShieldCheck className="w-4 h-4 text-blue-500" />

                {t.ready}

              </div>

            </div>



            {filteredStudents.length === 0 ? (

              <div className="py-20 text-center">

                <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center ${darkMode ? "bg-slate-800" : "bg-slate-100"}`}>

                  <UserRound className="w-7 h-7 text-slate-400" />

                </div>

                <h3 className="mt-4 font-black">{t.noStudents}</h3>

                <p className={`text-sm mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{t.noStudentsDescription}</p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full">

                  <thead>

                    <tr className={darkMode ? "bg-[#0F172A] border-b border-slate-800" : "bg-slate-50 border-b border-slate-100"}>

                      <th className="px-5 py-4 w-12">

                        <button

                          onClick={toggleAll}

                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${

                            filteredStudents.length > 0 &&

                            filteredStudents.every((student) => selectedStudents.includes(student.id))

                              ? "bg-blue-600 border-blue-600 text-white"

                              : darkMode ? "border-slate-600 bg-slate-800" : "border-slate-300"

                          }`}

                        >

                          {filteredStudents.length > 0 &&

                            filteredStudents.every((student) => selectedStudents.includes(student.id)) && (

                              <Check className="w-3.5 h-3.5" />

                            )}

                        </button>

                      </th>

                      <TableHead darkMode={darkMode}>{t.student}</TableHead>

                      <TableHead darkMode={darkMode}>{t.studentId}</TableHead>

                      <TableHead darkMode={darkMode}>{t.class}</TableHead>

                      <TableHead darkMode={darkMode}>{t.branch}</TableHead>

                      <TableHead darkMode={darkMode} right>{t.action}</TableHead>

                    </tr>

                  </thead>



                  <tbody className={`divide-y transition-colors ${darkMode ? "divide-slate-800/60" : "divide-slate-100"}`}>

                    {filteredStudents.map((student) => {

                      const selected = selectedStudents.includes(student.id);



                      return (

                        <tr

                          key={student.id}

                          className={`transition-colors duration-150 ${

                            selected

                              ? darkMode

                                ? "bg-blue-900/30 text-white"

                                : "bg-blue-50/70 text-slate-900"

                              : darkMode

                              ? "hover:bg-slate-800/60 text-slate-200 hover:text-white"

                              : "hover:bg-slate-50 text-slate-900"

                          }`}

                        >

                          <td className="px-5 py-4">

                            <button

                              onClick={() => toggleStudent(student.id)}

                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${

                                selected

                                  ? "bg-blue-600 border-blue-600 text-white"

                                  : darkMode

                                  ? "border-slate-600 bg-slate-800"

                                  : "border-slate-300"

                              }`}

                            >

                              {selected && <Check className="w-3.5 h-3.5" />}

                            </button>

                          </td>



                          <td className="px-5 py-4">

                            <div className="flex items-center gap-3">

                              {student.photo_url ? (

                                <img

                                  src={student.photo_url}

                                  alt={fullStudentName(student)}

                                  className={`w-11 h-11 rounded-xl object-cover border ${darkMode ? "border-slate-700" : "border-slate-200"}`}

                                />

                              ) : (

                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${darkMode ? "bg-blue-500/20 text-blue-400" : "bg-blue-50 text-blue-600"}`}>

                                  <UserRound className="w-5 h-5" />

                                </div>

                              )}

                              <div>

                                <p className="font-black">{fullStudentName(student)}</p>

                                <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>{student.gender || t.student}</p>

                              </div>

                            </div>

                          </td>



                          <td className="px-5 py-4">

                            <span className="font-mono text-sm font-black text-blue-500">

                              {student.admission_number || student.id.slice(0, 10).toUpperCase()}

                            </span>

                          </td>



                          <td className="px-5 py-4">

                            <p className="text-sm font-bold">{student.classInfo?.class_name || t.notAssigned}</p>

                            {student.classInfo?.room && (

                              <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>Room {student.classInfo.room}</p>

                            )}

                          </td>



                          <td className="px-5 py-4">

                            <div className="flex items-center gap-2 text-sm font-semibold">

                              <MapPin className="w-4 h-4 text-slate-400" />

                              {student.branchInfo?.branch_name || t.mainBranch}

                            </div>

                          </td>



                          <td className="px-5 py-4 text-right">

                            <button

                              onClick={() => openPreview(student)}

                              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-bold text-sm transition-all ${

                                darkMode

                                  ? "border-slate-700 bg-slate-800/80 hover:border-blue-500 hover:text-blue-400 text-slate-200"

                                  : "border-slate-200 bg-white hover:border-blue-400 hover:text-blue-600 text-slate-700"

                              }`}

                            >

                              <Eye className="w-4 h-4" />

                              {t.preview}

                            </button>

                          </td>

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            )}

          </div>

        </div>

      </div>





{/* =========================================================

    PRINT RENDERING



    STUDENT ID CARD:

    Uses the exact StudentIdCard component for Preview + Print.



    EXAM TICKET:

    Uses the exact ExamTicket component for Preview + Print.



    This guarantees that what the user sees in Preview is

    exactly what goes to the printer.

\========================================================= */}



{school && documentType === "exam" && selectedStudentObjects.length > 0 && (

  <div

    id="mx-exam-ticket-print-area"

    aria-hidden="true"

  >

    {selectedStudentObjects.map((student) => (

      <div

        key={`print-exam-ticket-${student.id}`}

        className="mx-exam-ticket-print-item"

      >

        <ExamTicket

          student={student}

          school={school}

          exam={currentExam}

          qrData={[

            "MAAMULX-EXAM-TICKET",

            school.school_code || school.id,

            student.admission_number || student.id,

            currentExam?.exam_code || currentExam?.id || "",

            currentExam?.exam_name || "",

          ].join("|")}

          t={t}

          language={currentLanguage}

        />

      </div>

    ))}

  </div>

)}







{school && documentType === "id" && (

  <div id="mx-id-card-print-area" aria-hidden="true">

    {selectedStudentObjects.map((student) => (

      <div

        key={`print-id-card-${student.id}`}

        className="mx-id-card-print-item"

      >

        <StudentIdCard

          student={student}

          school={idCardSchool || school}

          classInfo={student.classInfo} // <--- Halkan ayaad ku daraysaa

          qrData={[

            "MAAMULX-STUDENT-ID",

            school.school_code || school.id,

            student.admission_number || student.id,

            fullStudentName(student),

          ].join("|")}

          t={t}

          language={currentLanguage}

        />

      </div>

    ))}

  </div>

)}



<style>{`

  /* =====================================================

     SCREEN

     \===================================================== */



  \#mx-id-card-print-area,

  \#mx-exam-ticket-print-area {

    display: none;

  }



  /* =====================================================

     PRINT / PDF

     \===================================================== */



  @media print {



    /* =====================================================

       HIDE NORMAL ADMISSION PAGE

       \===================================================== */



    body > * {

      visibility: hidden !important;

    }



    /* =====================================================

       \==================== ID CARD ========================

       \===================================================== */



    \#mx-id-card-print-area,

    \#mx-id-card-print-area * {

      visibility: visible !important;

    }



    \#mx-id-card-print-area {

      display: ${

        documentType === "id" && selectedStudentObjects.length

          ? "flex"

          : "none"

      } !important;



      flex-direction: column;

      align-items: center;

      justify-content: flex-start;



      width: 100% !important;

      height: auto !important;



      position: fixed !important;

      inset: 0 auto auto 0 !important;

      left: 0 !important;

      top: 0 !important;

      z-index: 2147483000 !important;



      margin: 0 !important;

      padding: 0 !important;



      background: #ffffff !important;

      gap: 0 !important;



      overflow: visible !important;



      -webkit-print-color-adjust: exact !important;

      print-color-adjust: exact !important;

    }



    /* -----------------------------------------------------

       EACH ID CARD PRINT ITEM

       86mm x 141mm

       \----------------------------------------------------- */



    \#mx-id-card-print-area .mx-id-card-print-item {

      position: relative !important;



      width: 86mm !important;

      min-width: 86mm !important;

      max-width: 86mm !important;



      height: 141mm !important;

      min-height: 141mm !important;

      max-height: 141mm !important;



      margin: 0 !important;

      padding: 0 !important;



      display: block !important;

      overflow: visible !important;



      box-sizing: border-box !important;



      break-inside: avoid !important;

      page-break-inside: avoid !important;



      -webkit-print-color-adjust: exact !important;

      print-color-adjust: exact !important;

    }



    /* -----------------------------------------------------

       EXACT ID CARD SCALING

       430px x 705px

       \----------------------------------------------------- */



    \#mx-id-card-print-area

      .mx-id-card-print-item

      .mx-student-id-card {



      width: 430px !important;

      min-width: 430px !important;

      max-width: 430px !important;



      height: 705px !important;

      min-height: 705px !important;

      max-height: 705px !important;



      margin: 0 !important;

      padding: 0 !important;



      box-sizing: border-box !important;



      /*

       * 86mm / 430px ≈ 0.758

       */

      zoom: 1 !important;

      transform: scale(0.758) !important;

      transform-origin: top left !important;



      position: relative !important;



      overflow: hidden !important;



      -webkit-print-color-adjust: exact !important;

      print-color-adjust: exact !important;

    }



    /* -----------------------------------------------------

       ID CARD SVG BACKGROUND

       \----------------------------------------------------- */



    \#mx-id-card-print-area

      .mx-student-id-card

      .mx-card-bg,



    \#mx-id-card-print-area

      svg.mx-card-bg {



      position: absolute !important;



      top: 0 !important;

      left: 0 !important;



      width: 430px !important;

      height: 705px !important;



      overflow: hidden !important;



      pointer-events: none !important;

    }



    /* -----------------------------------------------------

       ID CARD PAGE BREAK

       \----------------------------------------------------- */



    \#mx-id-card-print-area

      .mx-id-card-print-item

      \+ .mx-id-card-print-item {



      break-before: page !important;

      page-break-before: always !important;

    }





    /* =====================================================

       \================== EXAM TICKET =====================

       \===================================================== */



    /*

     * The ExamTicket component itself is rendered here.

     * No AdmissionPrintArea is needed.

     */



    \#mx-exam-ticket-print-area,

    \#mx-exam-ticket-print-area * {

      visibility: visible !important;

    }



    \#mx-exam-ticket-print-area {

      display: ${

        documentType === "exam" && selectedStudentObjects.length

          ? "flex"

          : "none"

      } !important;



      flex-direction: column;

      align-items: flex-start;

      justify-content: flex-start;



      position: absolute !important;



      top: 0 !important;

      left: 0 !important;



      width: 148mm !important;

      min-width: 148mm !important;

      max-width: 148mm !important;



      height: auto !important;



      margin: 0 !important;

      padding: 0 !important;



      background: #ffffff !important;



      gap: 0 !important;



      overflow: visible !important;



      -webkit-print-color-adjust: exact !important;

      print-color-adjust: exact !important;

    }



    /* -----------------------------------------------------

       EACH EXAM TICKET

       EXACT A5

       148mm x 210mm

       \----------------------------------------------------- */



    \#mx-exam-ticket-print-area

      .mx-exam-ticket-print-item {



      position: relative !important;



      width: 148mm !important;

      min-width: 148mm !important;

      max-width: 148mm !important;



      height: 210mm !important;

      min-height: 210mm !important;

      max-height: 210mm !important;



      margin: 0 !important;

      padding: 0 !important;



      display: block !important;



      overflow: hidden !important;



      box-sizing: border-box !important;



      break-inside: avoid !important;

      page-break-inside: avoid !important;



      -webkit-print-color-adjust: exact !important;

      print-color-adjust: exact !important;

    }



    /*

     * Force the actual ExamTicket component

     * to occupy the complete A5 page.

     *

     * This assumes the root component has:

     * className="exam-ticket"

     */



    \#mx-exam-ticket-print-area

      .mx-exam-ticket-print-item

      .exam-ticket {



      width: 148mm !important;

      min-width: 148mm !important;

      max-width: 148mm !important;

`}</style>







{/* FULL PREVIEW MODAL */}
{showPreview && previewStudent && school &&
  createPortal(
    <div
      className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-md sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setShowPreview(false);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-preview-title"
        className={`my-auto flex max-h-[96dvh] w-full max-w-4xl min-w-0 flex-col overflow-hidden rounded-2xl border shadow-2xl transition-transform sm:max-h-[95vh] sm:rounded-3xl lg:translate-x-[100px] ${
          darkMode
            ? "border-blue-500/20 bg-[#111827] text-white shadow-blue-950/40"
            : "border-slate-200 bg-white text-slate-900 shadow-slate-950/20"
        }`}
      >
        {/* HEADER */}
        <header
          className={`relative flex shrink-0 items-center justify-between gap-3 overflow-hidden border-b px-3 py-3 sm:px-5 sm:py-4 ${
            darkMode
              ? "border-slate-800 bg-gradient-to-r from-blue-950/50 to-[#111827]"
              : "border-slate-200 bg-gradient-to-r from-blue-50 to-white"
          }`}
        >
          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative min-w-0">
            <h3
              id="document-preview-title"
              className="truncate text-base font-black sm:text-lg"
            >
              {documentType === "id"
                ? t.studentIdCards
                : t.examTickets}
              {" — Live Preview"}
            </h3>

            <p
              className={`mt-1 truncate text-xs ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {fullStudentName(previewStudent)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPreview(false)}
            aria-label="Close preview"
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
              darkMode
                ? "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            <X size={19} />
          </button>
        </header>

        {/* BODY */}
        <div
          className={`min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-5 ${
            darkMode ? "bg-[#0B1120]" : "bg-slate-100"
          }`}
        >
          <div className="flex min-h-full min-w-0 items-center justify-center py-5 sm:py-7">
            {documentType === "id" ? (
              <StudentIdCard
                student={previewStudent}
                school={idCardSchool || school}
                classInfo={previewStudent.classInfo}
                qrData={[
                  "MAAMULX-STUDENT-ID",
                  school.school_code || school.id,
                  previewStudent.admission_number || previewStudent.id,
                  fullStudentName(previewStudent),
                ].join("|")}
                t={t}
                language={currentLanguage}
              />
            ) : (
              <ExamTicket
                student={previewStudent}
                school={school}
                exam={currentExam}
                qrData={[
                  "MAAMULX-EXAM-TICKET",
                  school.school_code || school.id,
                  previewStudent.admission_number || previewStudent.id,
                  currentExam?.exam_code || currentExam?.id || "",
                  currentExam?.exam_name || "",
                ].join("|")}
                t={t}
                language={currentLanguage}
              />
            )}
          </div>
        </div>

        {/* FOOTER */}
        <footer
          className={`flex shrink-0 items-center justify-between gap-3 border-t px-3 py-3 sm:px-5 ${
            darkMode
              ? "border-slate-800 bg-[#111827]"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          <p
            className={`hidden text-[11px] sm:block ${
              darkMode ? "text-slate-500" : "text-slate-400"
            }`}
          >
            {documentType === "id"
              ? t.studentIdCards
              : t.examTickets}
          </p>

          <div className="ml-auto flex w-full items-center justify-end gap-2 sm:w-auto sm:gap-3">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition sm:flex-none sm:px-5 ${
                darkMode
                  ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <X size={16} />
              {t.close}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedStudents([previewStudent.id]);
                setShowPreview(false);

                requestAnimationFrame(() => {
                  requestAnimationFrame(() => {
                    window.print();
                  });
                });
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:brightness-110 sm:flex-none sm:px-5"
            >
              <Printer size={16} />
              {t.print}
            </button>
          </div>
        </footer>
      </section>
    </div>,
    document.body
  )}

    </>

  );

};



/* =========================================================

   STAT BOX & TABLE HEAD

\========================================================= */



const StatBox = ({ label, value }: { label: string; value: number }) => (

  <div className="rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 px-4 py-3 min-w-[90px]">

    <p className="text-xs text-blue-100">{label}</p>

    <p className="text-xl font-black mt-0.5">{value}</p>

  </div>

);



const TableHead = ({ children, right = false, darkMode = false }: { children: React.ReactNode; right?: boolean; darkMode?: boolean }) => (

  <th className={`px-5 py-4 text-xs uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"} ${right ? "text-right" : "text-left"}`}>

    {children}

  </th>

);



export default Admissions;