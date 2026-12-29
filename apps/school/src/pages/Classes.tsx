import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookMarked, BookOpen, Building2, Check, Edit3, Filter, Layers, Loader2, PlusCircle, Presentation, RefreshCw, Search, ShieldCheck, Trash2, Users, WifiOff, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useApp } from '../contexts/appContext';
import { useAuthStore } from '../lib/authStore';
import { NetworkSensor } from '../components/common/NetworkSensor';

type Role = 'owner' | 'manager' | 'registrar' | '';
type ClassStatus = 'active' | 'inactive';
type ActiveTab = 'classes' | 'grade_subjects';
type SchoolBranch = { id: string; branch_name: string; branch_code?: string | null };
type SchoolClass = { id: string; school_id: string; school_branch_id: string | null; class_name: string; grade: string | null; capacity: number | null; status: ClassStatus; created_at?: string; [key: string]: unknown };
type SubjectItem = { id: string; subject_name: string; subject_code?: string | null };
type TeacherItem = { id: string; first_name?: string | null; last_name?: string | null; full_name?: string | null; teacher_name?: string | null };
type TeacherAssignmentItem = { teacher_id: string; subject_id: string; class_id: string };
type GradeSubjectRow = { id?: string; school_id: string; grade: string; subject_id: string };
type FormData = { class_name: string; grade: string; capacity: string; status: ClassStatus };
type Mutation =
  | { id: string; type: 'insert'; payload: Record<string, unknown>; localClassId: string; queuedAt: number }
  | { id: string; type: 'update'; classId: string; payload: Record<string, unknown>; queuedAt: number }
  | { id: string; type: 'delete'; classId: string; schoolId: string; branchId: string | null; queuedAt: number };

const translations = {
  so: {
    title:'Maamulka Fasallada',
    subtitle:'Abuur, wax ka beddel, oo la soco fasallada iyo heerarka dugsiga',
    tabClasses:'Fasallada',
    tabGradeSubjects:'Grade Subjects',
    search:'Ku raadi magaca fasalka ama heerka...',
    add:'Fasal Cusub Ku Dar',
    total:'Wadarta Fasallada',
    activeTotal:'Fasallada Shaqeeya',
    name:'Magaca Fasalka',
    grade:'Heerka / Sannadka',
    capacity:'Tirada Ardayda Qaadaysa',
    status:'Xaaladda',
    actions:'Ficillada',
    save:'Keydso',
    cancel:'Jooji',
    active:'Shaqeynaya',
    inactive:'Aan shaqaynayn',
    create:'Diiwaangelinta Fasal Cusub',
    edit:'Wax ka beddel Fasalka',
    confirmDelete:'Tirtir',
    deleteTitle: 'Tirtiridda Fasalka',
    deleteHint: 'Xogtan dib loo soo celin karo ma ahan. Ma hubtaa inaad tirtirto fasalkan?',
    noClasses:'Wax fasal ah lama helin.',
    offline:'Offline ayaad ku jirtaa. Xogta la kaydiyey ayaa la isticmaalayaa.',
    online:'Online',
    refresh:'Refresh',
    refreshing:'Waa la cusboonaysiinayaa...',
    access:'Kaliya Owner, Manager, iyo Registrar ayaa geli kara boggan.',
    missingSchool:'Xogta dugsiga lama helin. Fadlan mar kale gal.',
    missingBranch:'Akoonkaagu ma laha laan loo xilsaaray.',
    branchScope:'Waxaad arkaysaa fasallada laanta laguu xilsaaray.',
    schoolScope:'Waxaad arkaysaa fasallada dugsigaaga.',
    saveError:'Fasalka lama kaydin karin.',
    deleteError:'Fasalka lama tirtiri karin.',
    classNameRequired:'Fadlan geli magaca fasalka.',
    pending:'Isbeddello sugaya isku-waafajin',
    all:'Dhammaan',
    restricted:'Gelitaanka waa la xaddiday',
    branch:'Laanta',
    allBranches:'Dhammaan Laamaha',
    chooseBranch:'Dooro laanta fasalka',
    allGrades:'Dhammaan Heerarka',
    gradeLabel:'Heerka Grade',
    selectGrade:'Dooro Grade',
    noGrades:'Wax Grade ah lagama helin fasallada. Marka hore abuur fasal leh Grade.',
    noSubjectsTitle:'Wax maaddo (Subjects) ah lama helin dugsiga',
    noSubjectsHint:'Haddii maaddada aad rabto aysan ku jirin liiska, fadlan ka soo dar bogga Course / Subjects ka dibna halkan ku match-garee Grade-ka.',
    matchedSubjects:'Maaddooyinka u diyaarsan Grade-ka',
    saveGradeSubjects:'Keydi Maaddooyinka Grade-ka',
    gradeSubjectsSaved:'Maaddooyinka Grade-ka waa la keydiyey!',
    gradeSubjectsError:'Maaddooyinka Grade-ka lama kaydin karin.',
    searchSubject:'Raadi maaddo...',
    classesInGrade:'Fasallada Grade-kan',
  },
  en: {
    title:'Class Management',
    subtitle:'Create, update, and monitor school classes and grade levels',
    tabClasses:'Classes',
    tabGradeSubjects:'Grade Subjects',
    search:'Search by class name or grade level...',
    add:'Add New Class',
    total:'Total Classes',
    activeTotal:'Active Classes',
    name:'Class Name',
    grade:'Grade Level',
    capacity:'Student Capacity',
    status:'Status',
    actions:'Actions',
    save:'Save',
    cancel:'Cancel',
    active:'Active',
    inactive:'Inactive',
    create:'Register New Class',
    edit:'Edit Class',
    confirmDelete:'Delete',
    deleteTitle: 'Delete Class',
    deleteHint: 'This action cannot be undone. Are you sure you want to delete this class?',
    noClasses:'No classes found.',
    offline:'You are offline. Showing saved data.',
    online:'Online',
    refresh:'Refresh',
    refreshing:'Refreshing...',
    access:'Only Owner, Manager, and Registrar can access this page.',
    missingSchool:'School information is missing. Please sign in again.',
    missingBranch:'Your account has no assigned branch.',
    branchScope:'Showing classes for your assigned branch.',
    schoolScope:'Showing classes for your school.',
    saveError:'Could not save the class.',
    deleteError:'Could not delete the class.',
    classNameRequired:'Please enter a class name.',
    pending:'Changes waiting to sync',
    all:'All',
    restricted:'Access restricted',
    branch:'Branch',
    allBranches:'All Branches',
    chooseBranch:'Choose class branch',
    allGrades:'All Grade Levels',
    gradeLabel:'Grade Level',
    selectGrade:'Select Grade',
    noGrades:'No grade levels found on classes yet. Create a class with a grade first.',
    noSubjectsTitle:'No subjects found for this school',
    noSubjectsHint:'If the subject you need is missing, please add it from the Course / Subjects page first, then match it to this grade here.',
    matchedSubjects:'Subjects matched to grade',
    saveGradeSubjects:'Save Grade Subjects',
    gradeSubjectsSaved:'Grade subjects saved successfully!',
    gradeSubjectsError:'Could not save grade subjects.',
    searchSubject:'Search subjects...',
    classesInGrade:'Classes in this grade',
  },
  am: {
    title:'የክፍል አስተዳደር',
    subtitle:'የትምህርት ቤት ክፍሎችን እና ደረጃዎችን ይፍጠሩ፣ ያዘምኑ እና ይቆጣጠሩ',
    tabClasses:'ክፍሎች',
    tabGradeSubjects:'የደረጃ ትምህርቶች',
    search:'በክፍል ስም ወይም ደረጃ ይፈልጉ...',
    add:'አዲስ ክፍል ጨምር',
    total:'ጠቅላላ ክፍሎች',
    activeTotal:'ንቁ ክፍሎች',
    name:'የክፍል ስም',
    grade:'የደረጃ መጠን',
    capacity:'የተማሪዎች አቅም',
    status:'ሁኔታ',
    actions:'ድርጊቶች',
    save:'አስቀምጥ',
    cancel:'ሰርዝ',
    active:'ንቁ',
    inactive:'የቦዘነ',
    create:'አዲስ ክፍል መመዝገቢያ',
    edit:'ክፍል አርትዕ',
    confirmDelete:'ሰርዝ',
    deleteTitle: 'ክፍል ሰርዝ',
    deleteHint: 'ይህ ድርጊት አይመለስም። እርግጠኛ ነዎት መሰረዝ ይፈልጋሉ?',
    noClasses:'ምንም ክፍል አልተገኘም።',
    offline:'ከመስመር ውጭ ነዎት። የተቀመጠ ውሂብ እየታየ ነው።',
    online:'Online',
    refresh:'አድስ',
    refreshing:'በማደስ ላይ...',
    access:'ይህን ገጽ Owner፣ Manager እና Registrar ብቻ ማየት ይችላሉ።',
    missingSchool:'የትምህርት ቤት መረጃ የለም።',
    missingBranch:'ለመለያዎ ቅርንጫፍ አልተመደበም።',
    branchScope:'ለእርስዎ የተመደበው ቅርንጫፍ ክፍሎች ብቻ እያዩ ነው።',
    schoolScope:'የትምህርት ቤትዎን ክፍሎች እያዩ ነው።',
    saveError:'ክፍሉን ማስቀመጥ አልተቻለም።',
    deleteError:'ክፍሉን መሰረዝ አልተቻለም።',
    classNameRequired:'እባክዎ የክፍል ስም ያስገቡ።',
    pending:'ለማመሳሰል የሚጠብቁ ለውጦች',
    all:'ሁሉም',
    restricted:'መግቢያ ተገድቧል',
    branch:'ቅርንጫፍ',
    allBranches:'ሁሉም ቅርንጫፎች',
    chooseBranch:'የክፍሉን ቅርንጫፍ ይምረጡ',
    allGrades:'ሁሉም ደረጃዎች',
    gradeLabel:'ደረጃ',
    selectGrade:'ደረጃ ይምረጡ',
    noGrades:'እስካሁን በክፍሎች ላይ ምንም ደረጃ አልተገኘም። መጀመሪያ ደረጃ ያለው ክፍል ይፍጠሩ።',
    noSubjectsTitle:'ለዚህ ትምህርት ቤት ምንም ትምህርት አልተገኘም',
    noSubjectsHint:'የሚፈልጉት ትምህርት ከሌለ እባክዎ መጀመሪያ ከ Course / Subjects ገጽ ይጨምሩት እና ከዚያ እዚህ ከደረጃው ጋር ያዛምዱ።',
    matchedSubjects:'ከደረጃው ጋር የተዛመዱ ትምህርቶች',
    saveGradeSubjects:'የደረጃ ትምህርቶችን አስቀምጥ',
    gradeSubjectsSaved:'የደረጃ ትምህርቶች ተቀምጠዋል!',
    gradeSubjectsError:'የደረጃ ትምህርቶችን ማስቀመጥ አልተቻለም።',
    searchSubject:'ትምህርት ፈልግ...',
    classesInGrade:'በዚህ ደረጃ ያሉ ክፍሎች',
  }
} as const;

type Lang = keyof typeof translations;
const CACHE = 'maamulx_classes_cache_v3';
const GRADE_SUBJECTS_CACHE = 'maamulx_grade_subjects_cache_v1';
const SUBJECTS_CACHE = 'maamulx_school_subjects_cache_v1';
const PROFILE_CACHE = 'maamulx_classes_profile_v1';
const SHARED_PROFILE_CACHE = 'maamulx_teacher_assignments_profile_v1';
const BRANCH_CACHE = 'maamulx_school_branches_cache_v1';
const QUEUE = 'maamulx_classes_queue_v2';
const initialForm: FormData = { class_name:'', grade:'', capacity:'', status:'active' };

const normalizeRole = (v: unknown) => String(v ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
const canonicalRole = (v: unknown): Role => {
  const r = normalizeRole(v);
  if (['owner','school owner','schoolowner','school admin','school administrator','super admin','superadmin'].includes(r)) return 'owner';
  if (['manager','school manager','branch manager','school branch manager'].includes(r)) return 'manager';
  if (['registrar','school registrar','admission registrar','admissions registrar'].includes(r)) return 'registrar';
  return '';
};
const normGrade = (g: unknown) => String(g ?? '').trim().toLowerCase();

const readStore = <T,>(key: string, fallback: T): T => { try { if (typeof localStorage === 'undefined') return fallback; const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const writeStore = (key: string, value: unknown) => { try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn('Classes cache could not be saved:', e); } };
const makeId = () => typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function Classes() {
  const { darkMode, language } = useApp();
  const dark = darkMode;
  const muted = dark ? "text-slate-400" : "text-slate-500";
  const { profile } = useAuthStore();
  const [sessionProfile, setSessionProfile] = useState<Record<string, any> | null>(() =>
    (profile as Record<string, any> | null) || readStore<Record<string, any> | null>(PROFILE_CACHE, null)
  );
  const lang: Lang = language === 'en' || language === 'am' ? language : 'so';
  const t = translations[lang];
  const activeProfile = sessionProfile || (profile as Record<string, any> | null);
  const schoolId = String(activeProfile?.school_id ?? activeProfile?.business_school_id ?? '');
  const branchId = String(activeProfile?.school_branch_id || activeProfile?.branch_id || '');
  const [role, setRole] = useState<Role>('');
  const [roleLoading, setRoleLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [refreshing, setRefreshing] = useState(false);
  const syncingRef = useRef(false);
  const [notice, setNotice] = useState<{text:string; kind:'success'|'error'|'info'} | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('classes');
  const [classesList, setClassesList] = useState<SchoolClass[]>([]);
  const [branches, setBranches] = useState<SchoolBranch[]>(() => readStore<SchoolBranch[]>(`${BRANCH_CACHE}_${schoolId}`, []));
  const [subjectsList, setSubjectsList] = useState<SubjectItem[]>(() => readStore<SubjectItem[]>(`${SUBJECTS_CACHE}_${schoolId}`, []));
  const [gradeSubjects, setGradeSubjects] = useState<GradeSubjectRow[]>(() => readStore<GradeSubjectRow[]>(`${GRADE_SUBJECTS_CACHE}_${schoolId}`, []));
  const [teachersList, setTeachersList] = useState<TeacherItem[]>(() => readStore<TeacherItem[]>(`maamulx_classes_teachers_${schoolId}`, []));
  const [teacherAssignmentsList, setTeacherAssignmentsList] = useState<TeacherAssignmentItem[]>(() => readStore<TeacherAssignmentItem[]>(`maamulx_classes_teacher_assignments_${schoolId}`, []));
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('all');
  const [formBranchId, setFormBranchId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | null>(null);
  const [formData, setFormData] = useState<FormData>(initialForm);
  const [saving, setSaving] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Grade Subjects Tab State
  const [selectedMatchGrade, setSelectedMatchGrade] = useState<string>('');
  const [draftGradeSubjectIds, setDraftGradeSubjectIds] = useState<string[]>([]);
  const [gradeSubjectSearch, setGradeSubjectSearch] = useState('');
  const [savingGradeSubjects, setSavingGradeSubjects] = useState(false);

  // Delete Target Portal Modal State
  const [deleteTarget, setDeleteTarget] = useState<SchoolClass | null>(null);
  const [deleting, setDeleting] = useState(false);

  const allowed = role === 'owner' || role === 'manager' || role === 'registrar';
  const branchScoped = role === 'manager' || role === 'registrar';
  const cacheKey = `${CACHE}_${schoolId}_${branchScoped ? branchId : (selectedBranchId === 'all' ? 'all' : selectedBranchId)}`;
  const queueKey = `${QUEUE}_${schoolId}`;

  const pageClass = `relative min-h-screen px-2 pt-0 pb-2 sm:px-4 sm:pt-1 sm:pb-4 transition-colors duration-300 overflow-x-hidden font-sans ${darkMode ? 'bg-[#0B1120] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'}`;
  const cardClass = `rounded-2xl border p-4 sm:p-5 backdrop-blur-md transition-all ${darkMode ? 'bg-[#111827]/95 border-blue-500/25 shadow-[0_0_25px_-5px_rgba(59,130,246,.12)]' : 'bg-white/95 border-blue-100 shadow-[0_10px_30px_-10px_rgba(15,23,42,.10)]'}`;
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white placeholder:text-slate-500' : 'bg-white border-slate-200 text-slate-900 placeholder:text-slate-400'}`;
  const filterSelectClass = `rounded-xl border px-3 py-2.5 text-sm outline-none cursor-pointer focus:ring-2 focus:ring-blue-500/30 ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`;

  const getQueue = useCallback(() => {
    const queue = readStore<Mutation[]>(queueKey, []);
    setPendingCount(queue.length);
    return queue;
  }, [queueKey]);

  const inScope = useCallback((item: SchoolClass) => {
    if (item.school_id !== schoolId) return false;
    if (branchScoped) return Boolean(branchId) && item.school_branch_id === branchId;
    return role === 'owner' && selectedBranchId !== 'all' ? item.school_branch_id === selectedBranchId : true;
  }, [schoolId, branchScoped, branchId, role, selectedBranchId]);

  const saveCache = useCallback((rows: SchoolClass[]) => {
    writeStore(cacheKey, rows);
    setClassesList(rows);
  }, [cacheKey]);

  const resolveRole = useCallback(async () => {
    setRoleLoading(true);
    try {
      const readCachedProfile = () => {
        const classProfile = readStore<Record<string, any> | null>(PROFILE_CACHE, null);
        const sharedProfile = readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null);
        return [sharedProfile, classProfile].find((item) => item && (
          item.role_name || item.role?.name || typeof item.role === 'string' || item.user_role || item.role_key
        )) || sharedProfile || classProfile;
      };

      const { data: sessionData } = await supabase.auth.getSession();
      let authUser = sessionData?.session?.user ?? null;
      const cachedProfile = readCachedProfile();

      if (!authUser && typeof navigator !== 'undefined' && navigator.onLine) {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (!userError) authUser = userData?.user ?? null;
      }

      if (!authUser && typeof navigator !== 'undefined' && !navigator.onLine && cachedProfile?.authUserId) {
        authUser = { id: cachedProfile.authUserId } as any;
      }
      if (!authUser) {
        setSessionProfile(null);
        setRole('');
        return;
      }

      let mergedProfile: Record<string, any> | null = null;
      const storeProfile = profile as Record<string, any> | null;
      if (storeProfile && (!storeProfile.id || storeProfile.id === authUser.id) &&
          (storeProfile.school_id || storeProfile.business_school_id || storeProfile.school_branch_id || storeProfile.branch_id)) {
        mergedProfile = { ...storeProfile, id: authUser.id, authUserId: authUser.id };
      }

      if (typeof navigator === 'undefined' || navigator.onLine) {
        try {
          const [profileResult, userResult] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
            supabase.from('users').select('*').eq('id', authUser.id).maybeSingle(),
          ]);
          const profileRow = profileResult.data as Record<string, any> | null;
          const userRow = userResult.data as Record<string, any> | null;
          if (profileRow || userRow) {
            mergedProfile = { ...(mergedProfile || {}), ...(userRow || {}), ...(profileRow || {}), id: authUser.id, authUserId: authUser.id };
          }
        } catch (profileError) {
          console.warn('Classes profile lookup unavailable; using the matching cached profile.', profileError);
        }
      } else {
        mergedProfile = cachedProfile?.authUserId === authUser.id ? cachedProfile : mergedProfile;
      }

      if (!mergedProfile && cachedProfile?.authUserId === authUser.id) mergedProfile = cachedProfile;
      if (!mergedProfile || (mergedProfile.authUserId && mergedProfile.authUserId !== authUser.id)) {
        setSessionProfile(null);
        setRole('');
        return;
      }

      let roleValue: unknown = mergedProfile.role_name || mergedProfile.role?.name ||
        (typeof mergedProfile.role === 'string' ? mergedProfile.role : '') ||
        mergedProfile.role_key || mergedProfile.user_role || '';
      let resolved = canonicalRole(roleValue);

      if (!resolved && mergedProfile.role_id && typeof navigator !== 'undefined' && navigator.onLine) {
        try {
          const { data: roleRow, error: roleError } = await supabase
            .from('roles').select('*').eq('id', mergedProfile.role_id).maybeSingle();
          if (!roleError && roleRow) {
            roleValue = roleRow.name || roleRow.role || roleRow.title || '';
            resolved = canonicalRole(roleValue);
          }
        } catch (roleError) {
          console.warn('Classes role lookup unavailable; using cached role fields.', roleError);
        }
      }

      if (resolved) mergedProfile = { ...mergedProfile, role_name: resolved, authUserId: authUser.id };
      setSessionProfile(mergedProfile);
      writeStore(PROFILE_CACHE, mergedProfile);
      writeStore(SHARED_PROFILE_CACHE, mergedProfile);
      setRole(resolved);
    } catch (error) {
      console.error('Unable to resolve Classes session/profile:', error);
      const classProfile = readStore<Record<string, any> | null>(PROFILE_CACHE, null);
      const sharedProfile = readStore<Record<string, any> | null>(SHARED_PROFILE_CACHE, null);
      const storeProfile = profile as Record<string, any> | null;
      const fallbackProfile = [sharedProfile, classProfile, storeProfile].find((item) => item && (
        item.role_name || item.role?.name || typeof item.role === 'string' || item.user_role || item.role_key
      )) || sharedProfile || classProfile || storeProfile;
      if (fallbackProfile) {
        setSessionProfile(fallbackProfile);
        setRole(canonicalRole(fallbackProfile.role_name || fallbackProfile.role?.name || fallbackProfile.role || fallbackProfile.user_role || fallbackProfile.role_key));
      } else {
        setSessionProfile(null);
        setRole('');
      }
    } finally {
      setRoleLoading(false);
    }
  }, [profile]);

  const fetchClasses = useCallback(async () => {
    if (!schoolId || !allowed) { setClassesList([]); setLoading(false); return; }
    if (branchScoped && !branchId) { setClassesList([]); setLoading(false); setNotice({text:t.missingBranch,kind:'error'}); return; }
    const cachedBranches = readStore<SchoolBranch[]>(`${BRANCH_CACHE}_${schoolId}`, []);
    if (cachedBranches.length) setBranches(cachedBranches);
    const cachedSubjects = readStore<SubjectItem[]>(`${SUBJECTS_CACHE}_${schoolId}`, []);
    if (cachedSubjects.length) setSubjectsList(cachedSubjects);
    const cachedGradeSubjects = readStore<GradeSubjectRow[]>(`${GRADE_SUBJECTS_CACHE}_${schoolId}`, []);
    if (cachedGradeSubjects.length) setGradeSubjects(cachedGradeSubjects);

    const cachedFirst = readStore<SchoolClass[]>(cacheKey, []).filter(inScope);
    if (cachedFirst.length) setClassesList(cachedFirst);
    setLoading(cachedFirst.length === 0);
    try {
      const [branchResult, subjectResult, gradeSubjectResult, teachersResult, teacherAssignmentsResult] = await Promise.all([
        supabase.from('school_branches').select('id,branch_name,branch_code').eq('school_id', schoolId).order('branch_name'),
        supabase.from('subjects').select('id,subject_name,subject_code').eq('school_id', schoolId).order('subject_name'),
        supabase.from('grade_subjects').select('id,school_id,grade,subject_id').eq('school_id', schoolId),
        supabase.from('teachers').select('id,first_name,last_name').eq('school_id', schoolId),
        supabase.from('teacher_assignments').select('teacher_id,subject_id,class_id').eq('school_id', schoolId),
      ]);

      if (branchResult.error && branchResult.error.code !== '42P01') throw branchResult.error;
      if (subjectResult.error && subjectResult.error.code !== '42P01') throw subjectResult.error;
      if (gradeSubjectResult.error && gradeSubjectResult.error.code !== '42P01') throw gradeSubjectResult.error;
      // Teacher/assignment tables may not exist in older school installations;
      // in that case the subject checklist still loads and shows no teacher assigned.
      if (teachersResult.error && teachersResult.error.code !== '42P01') console.warn('Classes teachers lookup failed:', teachersResult.error);
      if (teacherAssignmentsResult.error && teacherAssignmentsResult.error.code !== '42P01') console.warn('Classes teacher assignments lookup failed:', teacherAssignmentsResult.error);

      const branchRows = (branchResult.data || []) as SchoolBranch[];
      const subjectRows = (subjectResult.data || []) as SubjectItem[];
      const gsRows = (gradeSubjectResult.data || []) as GradeSubjectRow[];
      const teacherRows = (teachersResult.data || []) as TeacherItem[];
      const assignmentRows = (teacherAssignmentsResult.data || []) as TeacherAssignmentItem[];

      setBranches(branchRows);
      setSubjectsList(subjectRows);
      setGradeSubjects(gsRows);
      setTeachersList(teacherRows);
      setTeacherAssignmentsList(assignmentRows);
      writeStore(`maamulx_classes_teachers_${schoolId}`, teacherRows);
      writeStore(`maamulx_classes_teacher_assignments_${schoolId}`, assignmentRows);
      writeStore(`${BRANCH_CACHE}_${schoolId}`, branchRows);
      writeStore(`${SUBJECTS_CACHE}_${schoolId}`, subjectRows);
      writeStore(`${GRADE_SUBJECTS_CACHE}_${schoolId}`, gsRows);

      let query = supabase.from('classes').select('*').eq('school_id', schoolId).order('created_at', {ascending:false});
      if (branchScoped) query = query.eq('school_branch_id', branchId);
      else if (role === 'owner' && selectedBranchId !== 'all') query = query.eq('school_branch_id', selectedBranchId);
      const { data, error } = await query;
      if (error) throw error;
      saveCache(((data || []) as SchoolClass[]).filter(inScope));
      setNotice(null);
    } catch (error) {
      console.error('Fetching classes failed:', error);
      const cached = readStore<SchoolClass[]>(cacheKey, []).filter(inScope);
      setClassesList(cached);
      setNotice({text:isOnline ? t.saveError : t.offline,kind:isOnline ? 'error' : 'info'});
    } finally { setLoading(false); getQueue(); }
  }, [schoolId, allowed, branchScoped, branchId, role, selectedBranchId, t, saveCache, inScope, cacheKey, isOnline, getQueue]);

  const syncPendingChanges = useCallback(async () => {
    if (!isOnline || !schoolId || !allowed || syncingRef.current) return;
    const pending = readStore<Mutation[]>(queueKey, []);
    if (!pending.length) { setPendingCount(0); return; }
    syncingRef.current = true;
    const remaining: Mutation[] = [];
    const localToRemote = new Map<string, string>();
    try {
      for (const mutation of pending) {
        try {
          if (mutation.type === 'insert') {
            const { data, error } = await supabase.from('classes').insert([mutation.payload]).select('*').single();
            if (error) throw error;
            if (data && mutation.localClassId) {
              localToRemote.set(mutation.localClassId, String((data as SchoolClass).id));
              setClassesList(current => current.map(row => row.id === mutation.localClassId ? data as SchoolClass : row));
            }
          } else if (mutation.type === 'update') {
            const targetId = localToRemote.get(mutation.classId) || mutation.classId;
            if (targetId.startsWith('local-')) throw new Error('Queued local class insert has not synced yet.');
            let query = supabase.from('classes').update(mutation.payload).eq('id', targetId).eq('school_id', schoolId);
            if (branchScoped) query = query.eq('school_branch_id', branchId);
            const { error } = await query;
            if (error) throw error;
          } else {
            const targetId = localToRemote.get(mutation.classId) || mutation.classId;
            if (targetId.startsWith('local-')) {
              setClassesList(current => current.filter(row => row.id !== targetId));
            } else {
              let query = supabase.from('classes').delete().eq('id', targetId).eq('school_id', mutation.schoolId);
              if (mutation.branchId) query = query.eq('school_branch_id', mutation.branchId);
              const { error } = await query;
              if (error) throw error;
            }
          }
        } catch (error) {
          console.warn('A queued Classes change could not sync yet:', error);
          remaining.push(mutation);
        }
      }
      writeStore(queueKey, remaining);
      setPendingCount(remaining.length);
      if (remaining.length < pending.length) {
        setNotice({ text: remaining.length ? t.pending : (lang === 'so' ? 'Isbeddelladii offline waa la isku waafajiyey.' : lang === 'am' ? 'የከመስመር ውጭ ለውጦች ተመሳስለዋል።' : 'Offline changes synced successfully.'), kind: remaining.length ? 'info' : 'success' });
        await fetchClasses();
      }
    } finally {
      syncingRef.current = false;
    }
  }, [isOnline, schoolId, allowed, queueKey, branchScoped, branchId, t.pending, lang, fetchClasses]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchClasses();
    setRefreshing(false);
  };

  useEffect(() => { void resolveRole(); }, [resolveRole]);
  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener('online', online);
    window.addEventListener('offline', offline);
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offline); };
  }, []);
  useEffect(() => {
    if (roleLoading) return;
    if (!schoolId || !allowed || (branchScoped && !branchId)) { setClassesList([]); setLoading(false); return; }
    void fetchClasses();
  }, [roleLoading, schoolId, allowed, branchScoped, branchId, fetchClasses]);

  useEffect(() => {
    if (isOnline && !roleLoading && allowed && schoolId) void syncPendingChanges();
  }, [isOnline, roleLoading, allowed, schoolId, syncPendingChanges]);

  const gradeOptions = useMemo(() => {
    const uniqueGrades = new Set<string>();
    classesList.forEach(cls => {
      if (cls.grade) uniqueGrades.add(String(cls.grade).trim());
    });
    return Array.from(uniqueGrades).sort();
  }, [classesList]);

  useEffect(() => {
    if (!gradeOptions.length) {
      setSelectedMatchGrade('');
      setDraftGradeSubjectIds([]);
      return;
    }
    if (!selectedMatchGrade || !gradeOptions.some(g => normGrade(g) === normGrade(selectedMatchGrade))) {
      setSelectedMatchGrade(gradeOptions[0]);
    }
  }, [gradeOptions, selectedMatchGrade]);

  useEffect(() => {
    if (!selectedMatchGrade) {
      setDraftGradeSubjectIds([]);
      return;
    }
    const existingIds = gradeSubjects
      .filter(r => normGrade(r.grade) === normGrade(selectedMatchGrade))
      .map(r => r.subject_id);
    setDraftGradeSubjectIds(Array.from(new Set(existingIds)));
  }, [selectedMatchGrade, gradeSubjects]);

  const subjectCountByGrade = useMemo(() => {
    const map = new Map<string, number>();
    gradeSubjects.forEach(row => {
      const key = normGrade(row.grade);
      if (!key) return;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return map;
  }, [gradeSubjects]);

  const classesInSelectedMatchGrade = useMemo(() => {
    if (!selectedMatchGrade) return [];
    return classesList.filter(c => normGrade(c.grade) === normGrade(selectedMatchGrade));
  }, [classesList, selectedMatchGrade]);

  const teacherNamesBySubject = useMemo(() => {
    const selectedClassIds = new Set(classesInSelectedMatchGrade.map(cls => cls.id));
    const teacherById = new Map(teachersList.map(teacher => {
      const name = String(teacher.full_name || teacher.teacher_name || `${teacher.first_name || ''} ${teacher.last_name || ''}`).trim();
      return [teacher.id, name || 'Macallin aan magaciisa la helin'] as const;
    }));
    const namesBySubject = new Map<string, Set<string>>();
    teacherAssignmentsList.forEach(assignment => {
      if (!selectedClassIds.has(assignment.class_id)) return;
      const teacherName = teacherById.get(assignment.teacher_id);
      if (!teacherName) return;
      const names = namesBySubject.get(assignment.subject_id) || new Set<string>();
      names.add(teacherName);
      namesBySubject.set(assignment.subject_id, names);
    });
    return new Map(Array.from(namesBySubject.entries()).map(([subjectId, names]) => [subjectId, Array.from(names).sort().join(', ')]));
  }, [classesInSelectedMatchGrade, teachersList, teacherAssignmentsList]);

  const filteredMatchSubjects = useMemo(() => {
    const q = gradeSubjectSearch.trim().toLowerCase();
    if (!q) return subjectsList;
    return subjectsList.filter(
      s =>
        String(s.subject_name || '').toLowerCase().includes(q) ||
        String(s.subject_code || '').toLowerCase().includes(q)
    );
  }, [subjectsList, gradeSubjectSearch]);

  const filteredClasses = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return classesList.filter(item => {
      const matchesSearch = String(item.class_name || '').toLowerCase().includes(term) || String(item.grade || '').toLowerCase().includes(term);
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesGrade = selectedGradeFilter === 'all' || normGrade(item.grade) === normGrade(selectedGradeFilter);
      const matchesBranch = selectedBranchId === 'all' || item.school_branch_id === selectedBranchId;
      return matchesSearch && matchesStatus && matchesGrade && matchesBranch;
    });
  }, [classesList, searchTerm, statusFilter, selectedGradeFilter, selectedBranchId]);

  const activeCount = classesList.filter(item => item.status === 'active').length;
  const openNew = () => { setEditingClass(null); setFormData(initialForm); setFormBranchId(role === 'owner' ? (selectedBranchId !== 'all' ? selectedBranchId : '') : branchId); setIsModalOpen(true); };
  const handleEdit = (item: SchoolClass) => {
    if (!inScope(item)) { setNotice({text:t.access,kind:'error'}); return; }
    setEditingClass(item);
    setFormBranchId(item.school_branch_id || '');
    setFormData({class_name:item.class_name || '',grade:item.grade || '',capacity:String(item.capacity ?? ''),status:item.status || 'active'});
    setIsModalOpen(true);
  };

  const openGradeSubjectsForGrade = (gradeVal: string) => {
    setSelectedMatchGrade(gradeVal);
    setActiveTab('grade_subjects');
  };

  const toggleDraftGradeSubject = (subjectId: string) => {
    setDraftGradeSubjectIds(prev =>
      prev.includes(subjectId) ? prev.filter(id => id !== subjectId) : [...prev, subjectId]
    );
  };

  const handleSaveGradeSubjects = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedMatchGrade || !schoolId) return;

    setSavingGradeSubjects(true);
    try {
      const nextRowsForGrade: GradeSubjectRow[] = draftGradeSubjectIds.map(subId => ({
        school_id: schoolId,
        grade: selectedMatchGrade,
        subject_id: subId,
      }));

      const updatedAll = [
        ...gradeSubjects.filter(r => normGrade(r.grade) !== normGrade(selectedMatchGrade)),
        ...nextRowsForGrade,
      ];

      if (isOnline) {
        const { error: delError } = await supabase
          .from('grade_subjects')
          .delete()
          .eq('school_id', schoolId)
          .ilike('grade', selectedMatchGrade);
        if (delError) throw delError;

        if (nextRowsForGrade.length > 0) {
          const { error: insError } = await supabase
            .from('grade_subjects')
            .insert(nextRowsForGrade);
          if (insError) throw insError;
        }
      }

      setGradeSubjects(updatedAll);
      writeStore(`${GRADE_SUBJECTS_CACHE}_${schoolId}`, updatedAll);
      setNotice({ text: t.gradeSubjectsSaved, kind: 'success' });
      if (isOnline) await fetchClasses();
    } catch (err) {
      console.error('Saving grade subjects failed:', err);
      setNotice({ text: t.gradeSubjectsError, kind: 'error' });
    } finally {
      setSavingGradeSubjects(false);
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!schoolId || !allowed || (branchScoped && !branchId)) {
      setNotice({text:!schoolId ? t.missingSchool : !allowed ? t.access : t.missingBranch,kind:'error'}); return;
    }
    const className = formData.class_name.trim();
    if (!className) { setNotice({text:t.classNameRequired,kind:'error'}); return; }
    const targetBranchId = branchScoped ? branchId : (role === 'owner' ? (formBranchId || (selectedBranchId !== 'all' ? selectedBranchId : editingClass?.school_branch_id || '')) : (editingClass?.school_branch_id || branchId));
    if (!targetBranchId) { setNotice({text:t.chooseBranch,kind:'error'}); return; }
    const payload: Record<string, unknown> = {
      school_id:schoolId,
      school_branch_id:targetBranchId,
      class_name:className,
      grade:formData.grade.trim() || null,
      capacity:Number(formData.capacity) > 0 ? Number(formData.capacity) : 40,
      status:formData.status,
    };
    setSaving(true);
    try {
      if (editingClass) {
        if (!inScope(editingClass)) throw new Error('Class is outside assigned branch scope.');
        const updated = {...editingClass,...payload} as SchoolClass;
        if (isOnline) {
          let updateQuery = supabase.from('classes').update(payload).eq('id',editingClass.id).eq('school_id',schoolId);
          if (branchScoped) updateQuery = updateQuery.eq('school_branch_id', branchId);
          else if (role === 'owner' && selectedBranchId !== 'all') updateQuery = updateQuery.eq('school_branch_id', selectedBranchId);
          const {error} = await updateQuery;
          if (error) throw error;
        } else {
          const queue = getQueue();
          queue.push({id:makeId(),type:'update',classId:editingClass.id,payload,queuedAt:Date.now()});
          writeStore(queueKey,queue); setPendingCount(queue.length);
        }
        saveCache(classesList.map(item => item.id === editingClass.id ? updated : item));
        setNotice({text:isOnline ? (lang === 'so' ? 'Xogta fasalka waa la cusboonaysiiyey!' : lang === 'am' ? 'የክፍሉ መረጃ ተዘምኗል!' : 'Class details updated!') : t.pending,kind:'success'});
      } else {
        const localRow = {id:makeId(),...payload,created_at:new Date().toISOString()} as SchoolClass;
        if (isOnline) {
          const {data,error} = await supabase.from('classes').insert([payload]).select('*').single();
          if (error) throw error;
          saveCache([data as SchoolClass,...classesList]);
        } else {
          saveCache([localRow,...classesList]);
          const queue = getQueue();
          queue.push({id:makeId(),type:'insert',payload,localClassId:localRow.id,queuedAt:Date.now()});
          writeStore(queueKey,queue); setPendingCount(queue.length);
        }
        setNotice({text:isOnline ? (lang === 'so' ? 'Fasalka si guul leh ayaa loo abuuray!' : lang === 'am' ? 'ክፍሉ በተሳካ ሁኔታ ተፈጥሯል!' : 'Class created successfully!') : t.pending,kind:'success'});
      }
      setIsModalOpen(false); setEditingClass(null); setFormData(initialForm);
      if (isOnline) await fetchClasses();
    } catch (error) {
      console.error('Saving class failed:',error);
      setNotice({text:t.saveError,kind:'error'});
    } finally { setSaving(false); }
  };

  const confirmDeleteClass = async () => {
    if (!deleteTarget) return;
    const item = deleteTarget;
    if (!inScope(item)) { setNotice({text:t.access,kind:'error'}); setDeleteTarget(null); return; }
    
    setDeleting(true);
    const previous = classesList;
    const next = classesList.filter(row => row.id !== item.id);
    saveCache(next);

    if (!isOnline) {
      const queue = getQueue();
      queue.push({id:makeId(),type:'delete',classId:item.id,schoolId,branchId:branchScoped ? branchId : item.school_branch_id,queuedAt:Date.now()});
      writeStore(queueKey,queue); 
      setPendingCount(queue.length); 
      setNotice({text:t.pending,kind:'success'}); 
      setDeleting(false);
      setDeleteTarget(null);
      return;
    }

    try {
      let query = supabase.from('classes').delete().eq('id',item.id).eq('school_id',schoolId);
      if (branchScoped) query = query.eq('school_branch_id',branchId);
      const {error} = await query;
      if (error) throw error;
      setNotice({text:lang === 'so' ? 'Fasalka waa la tirtiray!' : lang === 'am' ? 'ክፍሉ ተሰርዟል!' : 'Class deleted successfully!',kind:'success'});
      await fetchClasses();
    } catch (error) {
      console.error('Deleting class failed:',error); 
      saveCache(previous); 
      setNotice({text:t.deleteError,kind:'error'});
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (roleLoading || loading) return (
    <div className={pageClass}><NetworkSensor/><div className={`rounded-3xl border p-6 space-y-6 animate-pulse ${darkMode?'bg-[#101827] border-blue-500/20':'bg-white border-slate-200'}`}>
      <div className="flex gap-4 items-center"><div className={`w-14 h-14 rounded-2xl ${darkMode?'bg-white/10':'bg-slate-200'}`}/><div className="space-y-2"><div className={`h-7 w-48 rounded ${darkMode?'bg-white/10':'bg-slate-200'}`}/><div className={`h-4 w-64 rounded ${darkMode?'bg-white/5':'bg-slate-100'}`}/></div></div>
      <div className="grid sm:grid-cols-2 gap-4">{[1,2].map(n=><div key={n} className={`h-28 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div><div className={`h-16 rounded-2xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>{[1,2,3,4,5].map(n=><div key={n} className={`h-12 rounded-xl ${darkMode?'bg-white/5':'bg-slate-100'}`}/>)}</div></div>
  );

  if (!schoolId || !allowed || (branchScoped && !branchId)) return (
    <div className={`${pageClass} flex items-center justify-center`}><NetworkSensor/><div className={`${cardClass} max-w-lg text-center`}><ShieldCheck size={40} className="mx-auto mb-4 text-blue-500"/><h2 className="text-xl font-bold mb-2">{!schoolId?t.missingSchool:!allowed?t.restricted:t.missingBranch}</h2><p className="text-sm opacity-75">{!schoolId?t.missingSchool:!allowed?t.access:t.missingBranch}</p></div></div>
  );

  return (
    <div className={pageClass}>
      <NetworkSensor />
      {/* Ambient background layers */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {darkMode && <>
          <div className="absolute rounded-full filter blur-[24px] animate-pulse" style={{bottom:'-720px',left:'-150px',width:'750px',height:'750px',background:'radial-gradient(circle at 50% 50%, rgba(191, 219, 254, 1) 0%, rgba(59, 130, 246, 0.95) 25%, rgba(29, 78, 216, 0.5) 50%, rgba(11, 17, 32, 0) 75%)',boxShadow:'inset -15px 15px 50px rgba(255, 255, 255, 0.8), 0 0 80px rgba(59, 130, 246, 0.6)'}} />
          <div className="absolute top-[20%] right-[-100px] w-[400px] h-[400px] rounded-full filter blur-[40px] opacity-40" style={{background:'radial-gradient(circle, rgba(59, 130, 246, 0.8) 0%, rgba(139, 92, 246, 0.2) 60%, transparent 100%)',boxShadow:'0 0 100px rgba(59, 130, 246, 0.4)'}} />
        </>}
        {!darkMode && <>
          <div className="absolute top-[15%] -left-[100px] w-[260px] h-[260px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
          <div className="absolute top-[18%] -right-[80px] w-[220px] h-[220px] rounded-full bg-[#DBEAFE] opacity-80 blur-[4px] shadow-[0_0_30px_rgba(59,130,246,0.2)]" />
        </>}
        <div className="absolute inset-0" style={{background:`radial-gradient(ellipse 900px 300px at 10% 85%, rgba(59, 130, 246, ${darkMode ? '0.22' : '0.08'}), transparent)`}} />
        <div className="absolute inset-0" style={{backgroundImage:`radial-gradient(${darkMode ? 'rgba(255, 255, 255, 0.07)' : 'rgba(15, 23, 42, 0.035)'} 1.4px, transparent 1.4px)`,backgroundSize:'28px 28px'}} />
        <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none"><defs><linearGradient id="waveRibbonGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2"/><stop offset="35%" stopColor="#60A5FA" stopOpacity="1"/><stop offset="70%" stopColor="#3B82F6" stopOpacity="0.8"/><stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.2"/></linearGradient><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={darkMode ? '6' : '2'} result="blur"/><feComposite in="SourceGraphic" in2="blur" operator="over"/></filter></defs><g filter="url(#glow)" style={{stroke:'url(#waveRibbonGrad)',strokeWidth:darkMode?'2px':'1.2px',fill:'none',opacity:darkMode?0.95:0.65}}><path d="M-50 820 C 300 820, 550 880, 850 840 C 1150 800, 1350 550, 1500 380"/><path d="M-50 805 C 300 805, 550 870, 850 825 C 1150 780, 1350 535, 1500 365" opacity="0.7"/><path d="M-50 790 C 300 790, 550 860, 850 810 C 1150 760, 1350 520, 1500 350" opacity="0.4"/></g></svg>
      </div>

      <div className={`w-full max-w-none px-3 pt-1 pb-3 sm:px-5 sm:pt-2 sm:pb-5 lg:px-6 lg:pb-6 rounded-2xl sm:rounded-3xl border shadow-sm relative overflow-hidden ${
        darkMode ? "bg-gradient-to-r from-blue-0/950 via-[#0B1120] to-[#0B1120] border-blue-500/30" : "bg-blue-10 border-blue-200"
      }`}>
        <div className="relative z-10 space-y-5">
          
          {/* Header Section */}
          <div className="mt-1 sm:mt-2 flex min-w-0 flex-col gap-3 sm:gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <div className={`h-10 w-10 sm:h-12 sm:w-12 flex shrink-0 items-center justify-center rounded-2xl ${darkMode ? 'bg-blue-500/15 text-blue-300 border border-blue-400/20' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                <Presentation size={21}/>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight break-words">{t.title}</h1>
                <p className={`text-[11px] sm:text-sm mt-0.5 leading-relaxed ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{t.subtitle}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:flex-wrap lg:flex-nowrap">
              <div className={`col-span-2 sm:col-span-1 inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl px-3 py-2 text-xs font-bold border ${isOnline ? (darkMode ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-400' : 'border-amber-200 bg-amber-50 text-amber-700')}`}>
                <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                {isOnline ? t.online : 'Offline'}
              </div>

              <button 
                onClick={handleRefresh} 
                disabled={refreshing}
                className={`inline-flex min-w-0 items-center justify-center gap-2 rounded-xl px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold border cursor-pointer transition ${darkMode ? 'border-slate-700 bg-[#1E293B] text-slate-200 hover:bg-slate-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                <RefreshCw size={16} className={refreshing ? 'animate-spin text-blue-400' : ''}/>
                <span>{refreshing ? t.refreshing : t.refresh}</span>
              </button>

              <button 
                onClick={openNew} 
                className="flex min-w-0 items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 transition cursor-pointer"
              >
                <PlusCircle size={18}/>
                <span>{t.add}</span>
              </button>
            </div>
          </div>

          {/* Scope Info Banner */}
          <div className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 p-3 rounded-2xl border ${darkMode ? 'border-slate-800 bg-[#0F172A]/70 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
            <div className="flex items-center gap-2 text-xs font-medium">
              <ShieldCheck size={16} className="text-blue-500" />
              <span>{branchScoped ? `${t.branchScope} (${branches.find(b=>b.id===branchId)?.branch_name || 'Assigned Branch'})` : t.schoolScope}</span>
            </div>
            {role !== 'owner' && (
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Building2 size={15} className="text-blue-400" />
                <span>{branches.find(b=>b.id===branchId)?.branch_name || 'Assigned Branch'}</span>
              </div>
            )}
          </div>

          {/* Main Page Tabs: Classes vs Grade Subjects */}
          <div className={`flex flex-wrap gap-2 border-b pb-2 ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
            <button
              type="button"
              onClick={() => setActiveTab('classes')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'classes'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : (darkMode ? 'bg-slate-900/70 text-slate-300 hover:bg-slate-800' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200')
              }`}
            >
              <Layers size={16} />
              <span>{t.tabClasses}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('grade_subjects')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === 'grade_subjects'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : (darkMode ? 'bg-slate-900/70 text-slate-300 hover:bg-slate-800' : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200')
              }`}
            >
              <BookMarked size={16} />
              <span>{t.tabGradeSubjects}</span>
            </button>
          </div>

          {!isOnline && (
            <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${darkMode?'border-amber-500/25 bg-amber-500/10 text-amber-200':'border-amber-200 bg-amber-50 text-amber-800'}`}>
              <WifiOff size={18}/>
              <div>{t.offline}{pendingCount>0&&<p className="mt-1 text-xs">{t.pending}</p>}</div>
            </div>
          )}

          {notice && (
            <div className={`flex justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${notice.kind==='success'?(darkMode?'border-emerald-500/25 bg-emerald-500/10 text-emerald-300':'border-emerald-200 bg-emerald-50 text-emerald-700'):notice.kind==='error'?(darkMode?'border-rose-500/25 bg-rose-500/10 text-rose-300':'border-rose-200 bg-rose-50 text-rose-700'):(darkMode?'border-blue-500/25 bg-blue-500/10 text-blue-200':'border-blue-200 bg-blue-50 text-blue-700')}`}>
              <span>{notice.text}</span>
              <button onClick={()=>setNotice(null)} aria-label="Close message"><X size={16}/></button>
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div className={`${cardClass} flex min-w-0 items-center justify-between gap-2 !p-3 sm:!p-4 lg:!p-5`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.total}</p>
                <h3 className="text-xl sm:text-2xl font-black mt-1">{classesList.length}</h3>
              </div>
              <div className={`shrink-0 p-2 sm:p-3 rounded-xl border ${darkMode?'bg-blue-500/10 border-blue-500/20 text-blue-300':'bg-blue-50 border-blue-100 text-blue-600'}`}>
                <BookOpen size={22}/>
              </div>
            </div>

            <div className={`${cardClass} flex min-w-0 items-center justify-between gap-2 !p-3 sm:!p-4 lg:!p-5`}>
              <div>
                <p className={`text-xs uppercase tracking-wider font-semibold ${darkMode?'text-slate-400':'text-slate-500'}`}>{t.activeTotal}</p>
                <h3 className="text-xl sm:text-2xl font-black mt-1">{activeCount}</h3>
              </div>
              <div className={`shrink-0 p-2 sm:p-3 rounded-xl border ${darkMode?'bg-emerald-500/10 border-emerald-500/20 text-emerald-300':'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                <ShieldCheck size={22}/>
              </div>
            </div>
          </div>

          {activeTab === 'classes' ? (
            <>
              {/* Filters Bar Section */}
              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3 font-bold text-xs uppercase tracking-wider text-blue-400">
                  <Filter size={15} />
                  <span>Filters</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                  <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${darkMode ? 'bg-[#0F172A] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                    <Search size={18} className="text-slate-400 shrink-0" />
                    <input 
                      value={searchTerm} 
                      onChange={e => setSearchTerm(e.target.value)} 
                      placeholder={t.search} 
                      className="w-full bg-transparent outline-none text-xs sm:text-sm placeholder:text-slate-500"
                    />
                  </div>

                  {role === 'owner' ? (
                    <select 
                      value={selectedBranchId} 
                      onChange={e => setSelectedBranchId(e.target.value)} 
                      className={filterSelectClass}
                    >
                      <option value="all">{t.allBranches}</option>
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>{b.branch_name || b.branch_code || b.id}</option>
                      ))}
                    </select>
                  ) : (
                    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold ${darkMode ? 'border-slate-800 bg-[#0F172A] text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                      <Building2 size={16} className="text-blue-500 shrink-0" />
                      <span className="truncate">{branches.find(b=>b.id===branchId)?.branch_name || 'Assigned Branch'}</span>
                    </div>
                  )}

                  <select 
                    value={selectedGradeFilter} 
                    onChange={e => setSelectedGradeFilter(e.target.value)} 
                    className={filterSelectClass}
                  >
                    <option value="all">{t.allGrades}</option>
                    {gradeOptions.map((g, idx) => (
                      <option key={idx} value={g}>{g}</option>
                    ))}
                  </select>

                  <select 
                    value={statusFilter} 
                    onChange={e => setStatusFilter(e.target.value)} 
                    className={filterSelectClass}
                  >
                    <option value="all">{t.all}</option>
                    <option value="active">{t.active}</option>
                    <option value="inactive">{t.inactive}</option>
                  </select>
                </div>
              </div>
              
              {/* Main Classes Data Table */}
              <div className={cardClass}>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Layers size={19} className="text-blue-500"/>
                    <h2 className="font-bold">{t.title}</h2>
                  </div>
                  <span className={`text-xs ${darkMode?'text-slate-400':'text-slate-500'}`}>{filteredClasses.length} / {classesList.length}</span>
                </div>

                {/* Mobile-friendly class cards */}
                <div className="grid grid-cols-1 gap-3 sm:hidden">
                  {filteredClasses.length ? filteredClasses.map(item => {
                    const gradeKey = normGrade(item.grade);
                    const subCount = gradeKey ? (subjectCountByGrade.get(gradeKey) || 0) : 0;
                    return (
                      <div
                        key={item.id}
                        className={`min-w-0 rounded-xl border p-3 ${darkMode ? 'border-slate-700/80 bg-slate-900/60' : 'border-slate-200 bg-slate-50/80'}`}
                      >
                        <div className="flex min-w-0 items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={`break-words text-sm font-bold ${darkMode ? 'text-slate-100' : 'text-slate-800'}`}>{item.class_name}</p>
                            <p className={`mt-1 text-xs ${muted}`}>{t.grade}: <span className="font-semibold">{item.grade || '—'}</span></p>
                          </div>
                          <span className={`inline-flex shrink-0 rounded-full border px-2 py-1 text-[10px] font-semibold ${item.status === 'active' ? (darkMode ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700') : (darkMode ? 'border-rose-500/20 bg-rose-500/10 text-rose-300' : 'border-rose-200 bg-rose-50 text-rose-700')}`}>
                            {item.status === 'active' ? t.active : t.inactive}
                          </span>
                        </div>
                        <div className={`mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                          <div className="min-w-0">
                            <p className={muted}>{t.capacity}</p>
                            <p className={`mt-0.5 font-semibold ${darkMode ? 'text-slate-200' : 'text-slate-700'}`}>{item.capacity ?? '—'}</p>
                          </div>
                          <div className="min-w-0">
                            <p className={muted}>{t.tabGradeSubjects}</p>
                            {item.grade ? (
                              <button
                                type="button"
                                onClick={() => openGradeSubjectsForGrade(String(item.grade).trim())}
                                className={`mt-0.5 inline-flex max-w-full items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold ${subCount > 0 ? (darkMode ? 'border-blue-500/30 bg-blue-500/10 text-blue-300' : 'border-blue-200 bg-blue-50 text-blue-700') : (darkMode ? 'border-slate-700 bg-slate-800/60 text-slate-300' : 'border-slate-200 bg-white text-slate-700')}`}
                              >
                                <BookMarked size={12} />
                                <span>{subCount}</span>
                              </button>
                            ) : <span className={`mt-0.5 block ${muted}`}>—</span>}
                          </div>
                        </div>
                        <div className="mt-3 flex justify-end gap-2">
                          <button type="button" onClick={() => handleEdit(item)} title="Edit" aria-label="Edit class" className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${darkMode ? 'bg-blue-500/10 text-blue-300' : 'bg-blue-50 text-blue-700'}`}>
                            <Edit3 size={16} />
                          </button>
                          <button type="button" onClick={() => setDeleteTarget(item)} title="Delete" aria-label="Delete class" className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${darkMode ? 'bg-rose-500/10 text-rose-300' : 'bg-rose-50 text-rose-700'}`}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  }) : (
                    <div className={`rounded-xl border px-4 py-10 text-center text-sm ${darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                      <Users size={26} className="mx-auto mb-2 opacity-50" />
                      {t.noClasses}
                    </div>
                  )}
                </div>

                {/* Full data table on tablet and desktop */}
                <div className="hidden overflow-x-auto sm:block">
                  <table className="w-full min-w-[780px] text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-xs uppercase tracking-wider ${darkMode?'border-slate-800 text-slate-400':'border-slate-200 text-slate-500'}`}>
                        <th className="py-3 px-4">{t.name}</th>
                        <th className="py-3 px-4">{t.grade}</th>
                        <th className="py-3 px-4">{t.tabGradeSubjects}</th>
                        <th className="py-3 px-4">{t.capacity}</th>
                        <th className="py-3 px-4">{t.status}</th>
                        <th className="py-3 px-4 text-right">{t.actions}</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y text-sm ${darkMode?'divide-slate-800/70':'divide-slate-100'}`}>
                      {filteredClasses.length ? filteredClasses.map(item => {
                        const gradeKey = normGrade(item.grade);
                        const subCount = gradeKey ? (subjectCountByGrade.get(gradeKey) || 0) : 0;
                        return (
                          <tr key={item.id} className={darkMode ? 'hover:bg-blue-500/5' : 'hover:bg-blue-50/70'}>
                            <td className={`py-3 px-4 font-bold ${darkMode?'text-slate-100':'text-slate-800'}`}>{item.class_name}</td>
                            <td className={`py-3 px-4 ${darkMode?'text-slate-300':'text-slate-600'}`}>{item.grade || '—'}</td>
                            <td className="py-3 px-4">
                              {item.grade ? (
                                <button
                                  type="button"
                                  onClick={() => openGradeSubjectsForGrade(String(item.grade).trim())}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer transition ${
                                    subCount > 0
                                      ? (darkMode ? 'border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20' : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100')
                                      : (darkMode ? 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100')
                                  }`}
                                >
                                  <BookMarked size={13} />
                                  <span>{subCount} {t.tabGradeSubjects}</span>
                                </button>
                              ) : (
                                <span className={`text-xs ${muted}`}>—</span>
                              )}
                            </td>
                            <td className={`py-3 px-4 ${darkMode?'text-slate-300':'text-slate-600'}`}>{item.capacity ?? '—'}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${item.status==='active'?(darkMode?'bg-emerald-500/10 text-emerald-300 border-emerald-500/20':'bg-emerald-50 text-emerald-700 border-emerald-200'):(darkMode?'bg-rose-500/10 text-rose-300 border-rose-500/20':'bg-rose-50 text-rose-700 border-rose-200')}`}>
                                {item.status==='active'?t.active:t.inactive}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button onClick={()=>handleEdit(item)} title="Edit" className={`p-2 rounded-lg mr-1 cursor-pointer transition ${darkMode?'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20':'bg-blue-50 text-blue-700 hover:bg-blue-100'}`}>
                                <Edit3 size={16}/>
                              </button>
                              <button onClick={()=>setDeleteTarget(item)} title="Delete" className={`p-2 rounded-lg cursor-pointer transition ${darkMode?'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20':'bg-rose-50 text-rose-700 hover:bg-rose-100'}`}>
                                <Trash2 size={16}/>
                              </button>
                            </td>
                          </tr>
                        );
                      }) : (
                        <tr>
                          <td colSpan={6} className={`py-12 text-center ${darkMode?'text-slate-400':'text-slate-500'}`}>
                            <Users size={28} className="mx-auto mb-2 opacity-50"/>
                            {t.noClasses}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* GRADE SUBJECTS TAB */
            <div className={cardClass}>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-inherit pb-4 mb-5">
                <div>
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <BookMarked size={20} className="text-blue-500" />
                    <span>{t.tabGradeSubjects}</span>
                  </h2>
                  <p className={`text-xs mt-1 ${muted}`}>{t.noSubjectsHint}</p>
                </div>
              </div>

              {gradeOptions.length === 0 ? (
                <div className={`rounded-xl border border-dashed p-8 text-center ${darkMode ? 'border-slate-700' : 'border-slate-200'}`}>
                  <Layers className={`mx-auto mb-2 h-8 w-8 ${muted}`} />
                  <p className={`text-sm ${muted}`}>{t.noGrades}</p>
                </div>
              ) : (
                <form onSubmit={handleSaveGradeSubjects} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">{t.selectGrade}</label>
                      <select
                        value={selectedMatchGrade}
                        onChange={e => setSelectedMatchGrade(e.target.value)}
                        className={inputClass}
                      >
                        {gradeOptions.map(g => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                      <p className={`text-xs mt-1.5 ${muted}`}>
                        {t.classesInGrade}: <span className="font-semibold">{classesInSelectedMatchGrade.map(c => c.class_name).join(', ') || '—'}</span>
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">{t.searchSubject}</label>
                      <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border ${darkMode ? 'bg-[#1F2937] border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
                        <Search size={16} className="text-slate-400 shrink-0" />
                        <input
                          value={gradeSubjectSearch}
                          onChange={e => setGradeSubjectSearch(e.target.value)}
                          placeholder={t.searchSubject}
                          className="w-full bg-transparent outline-none text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {subjectsList.length === 0 ? (
                    <div className={`rounded-xl border p-6 text-center space-y-2 ${darkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-200' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                      <BookOpen className="mx-auto h-7 w-7 text-amber-500" />
                      <h3 className="text-sm font-bold">{t.noSubjectsTitle}</h3>
                      <p className="text-xs max-w-xl mx-auto">{t.noSubjectsHint}</p>
                    </div>
                  ) : (
                    <>
                      <div className={`rounded-xl border px-4 py-3 text-xs ${darkMode ? 'border-blue-500/20 bg-blue-500/10 text-blue-200' : 'border-blue-200 bg-blue-50 text-blue-800'}`}>
                        {t.noSubjectsHint}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {filteredMatchSubjects.map(sub => {
                          const checked = draftGradeSubjectIds.includes(sub.id);
                          return (
                            <label
                              key={sub.id}
                              onClick={() => toggleDraftGradeSubject(sub.id)}
                              className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition ${
                                checked
                                  ? (darkMode ? 'border-blue-500/50 bg-blue-500/15' : 'border-blue-400 bg-blue-50')
                                  : (darkMode ? 'border-slate-800 bg-[#0F172A]/60 hover:bg-slate-800/60' : 'border-slate-200 bg-white hover:bg-slate-50')
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${checked ? 'border-blue-600 bg-blue-600 text-white' : (darkMode ? 'border-slate-600' : 'border-slate-300')}`}>
                                  {checked && <Check size={13} />}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold truncate">{sub.subject_name}</p>
                                  {sub.subject_code && <p className={`text-xs ${muted}`}>{sub.subject_code}</p>}
                                  <p className={`text-xs mt-1 ${teacherNamesBySubject.get(sub.id) ? 'text-blue-500' : muted}`}>
                                    {teacherNamesBySubject.get(sub.id) || (lang === 'so' ? 'Macallin lama qoondeyn' : lang === 'am' ? 'መምህር አልተመደበም' : 'No teacher assigned')}
                                  </p>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </>
                  )}

                  <div className={`flex flex-wrap items-center justify-between gap-3 pt-4 border-t ${darkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className={`text-xs font-semibold ${muted}`}>
                      {t.matchedSubjects}: <strong className="text-blue-500">{draftGradeSubjectIds.length}</strong> / {subjectsList.length}
                    </span>
                    <button
                      type="submit"
                      disabled={savingGradeSubjects || !selectedMatchGrade}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
                    >
                      {savingGradeSubjects && <Loader2 size={16} className="animate-spin" />}
                      <span>{t.saveGradeSubjects}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Class Modal (Create / Edit) */}
      {isModalOpen && createPortal(
        <div
          className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-md sm:p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget && !saving) setIsModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="class-modal-title"
            className={`flex w-full max-w-2xl max-h-[calc(100dvh-1rem)] min-h-0 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:max-h-[calc(100dvh-2rem)] ${darkMode?'bg-[#111827] border-blue-500/30 text-white shadow-[0_0_35px_rgba(37,99,235,.15)]':'bg-white border-slate-200 text-slate-900 shadow-[0_20px_60px_rgba(15,23,42,.18)]'}`}
          >
            <div className={`sticky top-0 z-10 flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3 sm:px-6 sm:py-4 ${darkMode ? 'border-slate-800 bg-[#111827]' : 'border-slate-100 bg-white'}`}>
              <div>
                <div className="text-xs font-bold tracking-widest uppercase text-blue-500">MaamulX</div>
                <h3 id="class-modal-title" className="mt-1 text-base font-bold sm:text-lg">{editingClass?t.edit:t.create}</h3>
              </div>
              <button type="button" onClick={()=>setIsModalOpen(false)} className={`shrink-0 rounded-xl p-2 ${darkMode?'text-slate-400 hover:bg-slate-800':'text-slate-500 hover:bg-slate-100'}`}>
                <X size={20}/>
              </button>
            </div>
            
            <form onSubmit={handleSave} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {role === 'owner' && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">{t.branch}</label>
                  <select required value={formBranchId} onChange={e=>setFormBranchId(e.target.value)} className={inputClass}>
                    <option value="">{t.chooseBranch}</option>
                    {branches.map(b=><option key={b.id} value={b.id}>{b.branch_name || b.branch_code || b.id}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.name}</label>
                <input
                  required
                  value={formData.class_name}
                  onChange={e=>setFormData(p=>({...p,class_name:e.target.value.replace(/(^|[\s-]|\d)([a-z])/gi, (_match, prefix, letter) => prefix + letter.toUpperCase())}))}
                  className={inputClass}
                  placeholder="Ex: 7A or 8A"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.grade}</label>
                <input value={formData.grade} onChange={e=>setFormData(p=>({...p,grade:e.target.value}))} className={inputClass} placeholder="Ex: 7 or 8"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.capacity}</label>
                <input type="number" min="1" value={formData.capacity} onChange={e=>setFormData(p=>({...p,capacity:e.target.value}))} className={inputClass} placeholder="40"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">{t.status}</label>
                <select value={formData.status} onChange={e=>setFormData(p=>({...p,status:e.target.value as ClassStatus}))} className={inputClass}>
                  <option value="active">{t.active}</option>
                  <option value="inactive">{t.inactive}</option>
                </select>
              </div>

              <div className={`rounded-xl px-3 py-2 text-xs ${darkMode?'bg-blue-500/10 text-blue-200':'bg-blue-50 text-blue-800'}`}>
                {branchScoped?t.branchScope:t.schoolScope}
              </div>

              <div className={`sticky bottom-0 -mx-4 -mb-4 mt-2 flex shrink-0 flex-col-reverse gap-2 border-t px-4 py-3 sm:-mx-6 sm:-mb-5 sm:flex-row sm:justify-end sm:gap-3 sm:px-6 sm:py-4 ${darkMode?'border-slate-800 bg-[#111827]':'border-slate-100 bg-white'}`}>
                <button type="button" onClick={()=>setIsModalOpen(false)} className={`px-4 py-2.5 rounded-xl text-sm font-semibold ${darkMode?'bg-slate-800 text-slate-300 hover:bg-slate-700':'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {t.cancel}
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-60 cursor-pointer">
                  {saving&&<Loader2 size={16} className="animate-spin"/>}
                  {saving?t.refreshing:t.save}
                </button>
              </div>
            </form>
          </section>
        </div>,
        document.body
      )}

      {/* Delete Confirmation Portal Modal */}
      {deleteTarget && createPortal(
        <div className="fixed inset-0 z-[40] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-2 backdrop-blur-md sm:p-4" onMouseDown={e=>{if(e.target===e.currentTarget&&!deleting)setDeleteTarget(null);}}>
          <section role="dialog" aria-modal="true" className={`w-full max-w-md rounded-2xl border p-4 shadow-2xl sm:p-5 ${dark?'border-rose-500/30 bg-[#101827] text-slate-100':'border-slate-200 bg-white text-slate-900'}`}>
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Trash2 size={22}/>
            </div>
            <h2 className="text-lg font-black">{t.deleteTitle}</h2>
            <p className={`mt-2 text-sm ${muted}`}>{t.deleteHint}</p>
            <p className="mt-2 text-sm font-semibold">{deleteTarget.class_name} {deleteTarget.grade ? `(${deleteTarget.grade})` : ''}</p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button disabled={deleting} onClick={()=>setDeleteTarget(null)} className={`rounded-xl border px-4 py-2.5 text-sm font-semibold ${dark?'border-slate-700 hover:bg-slate-800':'border-slate-200 hover:bg-slate-50'}`}>
                {t.cancel}
              </button>
              <button disabled={deleting} onClick={()=>void confirmDeleteClass()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-500 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 cursor-pointer">
                {deleting ? <Loader2 size={16} className="animate-spin"/> : <Trash2 size={16} />}
                {t.confirmDelete}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  );
}